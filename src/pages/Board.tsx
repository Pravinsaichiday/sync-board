import { useState, useCallback, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  DndContext, DragEndEvent, DragOverEvent, PointerSensor,
  useSensor, useSensors, closestCorners, DragOverlay, DragStartEvent
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { ArrowLeft, Layers, Star, Plus, Users } from 'lucide-react';
import PresenceAvatars from '@/components/PresenceAvatars';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import BoardColumn from '@/components/BoardColumn';
import BoardCard from '@/components/BoardCard';
import CardDetailModal from '@/components/CardDetailModal';
import { List, Card } from '@/types';

const Board = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [lists, setLists] = useState<List[]>([]);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [addingList, setAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // UUID validation helper
  const isValidUUID = (id: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  // Fetch board
  const { data: board, isLoading: boardLoading } = useQuery({
    queryKey: ['board', boardId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('boards')
        .select('*')
        .eq('id', boardId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!boardId && isValidUUID(boardId),
  });

  // Fetch workspace members for presence
  const { data: workspaceMembers = [] } = useQuery({
    queryKey: ['workspace-members', board?.workspace_id],
    queryFn: async () => {
      const { data: members, error } = await supabase
        .from('workspace_members')
        .select('user_id')
        .eq('workspace_id', board!.workspace_id);
      if (error) throw error;
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name')
        .in('user_id', members.map((m: any) => m.user_id));
      return (profiles || []).map((p: any) => ({ id: p.user_id, display_name: p.display_name, isOnline: true }));
    },
    enabled: !!board?.workspace_id,
  });

  // Fetch lists + cards
  const { data: rawLists = [], isLoading: listsLoading } = useQuery({
    queryKey: ['lists', boardId],
    queryFn: async () => {
      const { data: listsData, error: listsError } = await supabase
        .from('lists')
        .select('*')
        .eq('board_id', boardId!)
        .order('position');
      if (listsError) throw listsError;

      if (!listsData || listsData.length === 0) return [];

      const { data: cardsData, error: cardsError } = await supabase
        .from('cards')
        .select('*')
        .in('list_id', listsData.map(l => l.id))
        .order('position');
      if (cardsError) throw cardsError;

      return listsData.map(l => ({
        id: l.id,
        title: l.name,
        boardId: l.board_id,
        position: l.position,
        cards: (cardsData || [])
          .filter(c => c.list_id === l.id)
          .map(c => ({
            id: c.id,
            title: c.title,
            description: c.description || '',
            listId: c.list_id,
            position: c.position,
            labels: [],
            checklist: [],
            activity: [],
            assignees: [],
            dueDate: c.due_date || undefined,
          })) as Card[],
      })) as List[];
    },
    enabled: !!boardId && isValidUUID(boardId),
  });

  useEffect(() => {
    if (rawLists.length > 0) setLists(rawLists);
  }, [rawLists]);

  // Realtime subscription
  useEffect(() => {
    if (!boardId) return;
    const channel = supabase
      .channel(`board-${boardId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lists', filter: `board_id=eq.${boardId}` }, () => {
        queryClient.invalidateQueries({ queryKey: ['lists', boardId] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cards' }, () => {
        queryClient.invalidateQueries({ queryKey: ['lists', boardId] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [boardId, queryClient]);

  // Add list
  const addListMutation = useMutation({
    mutationFn: async () => {
      const position = lists.length;
      const { data, error } = await supabase
        .from('lists')
        .insert({ name: newListName.trim(), board_id: boardId!, position })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists', boardId] });
      setNewListName('');
      setAddingList(false);
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Add card (called from BoardColumn)
  const addCardMutation = useMutation({
    mutationFn: async ({ listId, title }: { listId: string; title: string }) => {
      const list = lists.find(l => l.id === listId);
      const position = list?.cards.length || 0;
      const { error } = await supabase
        .from('cards')
        .insert({ title, list_id: listId, position, created_by: user!.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] }),
    onError: (err: any) => toast.error(err.message),
  });

  // Edit list name
  const editListMutation = useMutation({
    mutationFn: async ({ listId, name }: { listId: string; name: string }) => {
      const { error } = await supabase.from('lists').update({ name }).eq('id', listId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] }),
    onError: (err: any) => toast.error(err.message),
  });

  // Delete list
  const deleteListMutation = useMutation({
    mutationFn: async (listId: string) => {
      const { error } = await supabase.from('lists').delete().eq('id', listId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists', boardId] });
      toast.success('List deleted');
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Toggle star
  const starMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('boards')
        .update({ is_starred: !board?.is_starred })
        .eq('id', boardId!);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['board', boardId] }),
  });

  // Persist card move
  const moveCardMutation = useMutation({
    mutationFn: async ({ cardId, listId, position }: { cardId: string; listId: string; position: number }) => {
      const { error } = await supabase.from('cards').update({ list_id: listId, position }).eq('id', cardId);
      if (error) throw error;
    },
  });

  const handleDragStart = (event: DragStartEvent) => {
    const card = lists.flatMap(l => l.cards).find(c => c.id === event.active.id);
    if (card) setActiveCard(card);
  };

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;
    const sourceList = lists.find(l => l.cards.some(c => c.id === activeId));
    const destList = lists.find(l => l.id === overId || l.cards.some(c => c.id === overId));
    if (!sourceList || !destList || sourceList.id === destList.id) return;
    setLists(prev => prev.map(list => {
      if (list.id === sourceList.id) return { ...list, cards: list.cards.filter(c => c.id !== activeId) };
      if (list.id === destList.id) {
        const card = sourceList.cards.find(c => c.id === activeId);
        if (!card) return list;
        const overIndex = list.cards.findIndex(c => c.id === overId);
        const newCards = [...list.cards];
        if (overIndex >= 0) newCards.splice(overIndex, 0, { ...card, listId: list.id });
        else newCards.push({ ...card, listId: list.id });
        return { ...list, cards: newCards };
      }
      return list;
    }));
  }, [lists]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeId = active.id as string;
    const overId = over.id as string;

    setLists(prev => {
      const updated = prev.map(list => {
        const oldIndex = list.cards.findIndex(c => c.id === activeId);
        const newIndex = list.cards.findIndex(c => c.id === overId);
        if (oldIndex === -1 || newIndex === -1) return list;
        return { ...list, cards: arrayMove(list.cards, oldIndex, newIndex) };
      });

      // Persist
      const destList = updated.find(l => l.cards.some(c => c.id === activeId));
      if (destList) {
        const position = destList.cards.findIndex(c => c.id === activeId);
        moveCardMutation.mutate({ cardId: activeId, listId: destList.id, position });
      }
      return updated;
    });
  }, []);

  if (boardLoading || listsLoading) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!board || (boardId && !isValidUUID(boardId))) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground text-lg">Board not found</p>
        <p className="text-sm text-muted-foreground/60">This board may have been deleted or the link is invalid.</p>
        <Button variant="outline" onClick={() => navigate('/workspaces')} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Workspaces
        </Button>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Board nav */}
      <nav className="border-b border-border/50 glass flex-shrink-0">
        <div className="px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={`/workspace/${board.workspace_id}`}>
              <Button variant="ghost" size="icon" className="w-8 h-8">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/" className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
            </Link>
            <span className="font-semibold text-foreground">{board.name}</span>
            <Button
              variant="ghost"
              size="icon"
              className={`w-8 h-8 ${board.is_starred ? 'text-warning' : 'text-muted-foreground'}`}
              onClick={() => starMutation.mutate()}
            >
              <Star className={`w-4 h-4 ${board.is_starred ? 'fill-warning' : ''}`} />
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 border border-success/20">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              <span className="text-xs text-success">Live</span>
            </div>
            <PresenceAvatars members={workspaceMembers} max={4} />
          </div>
        </div>
      </nav>

      {/* Board content */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 h-full items-start">
            <SortableContext items={lists.map(l => l.id)} strategy={horizontalListSortingStrategy}>
              {lists.map(list => (
                <BoardColumn
                  key={list.id}
                  list={list}
                  onCardClick={setSelectedCard}
                  onAddCard={(title) => addCardMutation.mutate({ listId: list.id, title })}
                  onEditList={(name) => editListMutation.mutate({ listId: list.id, name })}
                  onDeleteList={() => deleteListMutation.mutate(list.id)}
                />
              ))}
            </SortableContext>

            {/* Add list */}
            {addingList ? (
              <div className="flex-shrink-0 w-[280px] glass rounded-xl p-3 space-y-2">
                <Input
                  autoFocus
                  placeholder="List name..."
                  value={newListName}
                  onChange={e => setNewListName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newListName.trim()) addListMutation.mutate();
                    if (e.key === 'Escape') { setAddingList(false); setNewListName(''); }
                  }}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => addListMutation.mutate()}
                    disabled={!newListName.trim() || addListMutation.isPending}
                    className="flex-1"
                  >
                    Add List
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { setAddingList(false); setNewListName(''); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                className="flex-shrink-0 w-[280px] h-10 border border-dashed border-border/50 text-muted-foreground hover:text-foreground hover:border-border justify-start gap-2"
                onClick={() => setAddingList(true)}
              >
                <Plus className="w-4 h-4" /> Add another list
              </Button>
            )}
          </div>

          <DragOverlay>
            {activeCard && (
              <div className="rotate-3 opacity-90">
                <BoardCard card={activeCard} onClick={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {selectedCard && (
        <CardDetailModal card={selectedCard} onClose={() => setSelectedCard(null)} />
      )}
    </div>
  );
};

export default Board;
