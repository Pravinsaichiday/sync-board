import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { List, Card } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2, X, Check } from 'lucide-react';
import BoardCard from './BoardCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface BoardColumnProps {
  list: List;
  onCardClick: (card: Card) => void;
  onAddCard: (title: string) => void;
  onEditList: (name: string) => void;
  onDeleteList: () => void;
}

const statusDotColors: Record<string, string> = {
  Backlog: 'bg-muted-foreground',
  'In Progress': 'bg-primary',
  Review: 'bg-warning',
  Done: 'bg-success',
};

const BoardColumn = ({ list, onCardClick, onAddCard, onEditList, onDeleteList }: BoardColumnProps) => {
  const { setNodeRef } = useDroppable({ id: list.id });

  const [addingCard, setAddingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);

  const handleAddCard = () => {
    if (!cardTitle.trim()) return;
    onAddCard(cardTitle.trim());
    setCardTitle('');
    setAddingCard(false);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle.trim() !== list.title) {
      onEditList(editTitle.trim());
    }
    setEditingTitle(false);
  };

  return (
    <div className="flex-shrink-0 w-[280px]">
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={`w-2 h-2 rounded-full ${statusDotColors[list.title] || 'bg-muted-foreground'}`} />
        {editingTitle ? (
          <div className="flex items-center gap-1 flex-1">
            <Input
              autoFocus
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              className="h-6 text-sm py-0 px-1.5"
              onKeyDown={e => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') { setEditingTitle(false); setEditTitle(list.title); }
              }}
            />
            <Button variant="ghost" size="icon" className="w-5 h-5" onClick={handleSaveTitle}>
              <Check className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="icon" className="w-5 h-5" onClick={() => { setEditingTitle(false); setEditTitle(list.title); }}>
              <X className="w-3 h-3" />
            </Button>
          </div>
        ) : (
          <>
            <span className="text-sm font-medium text-foreground">{list.title}</span>
            <span className="text-xs text-muted-foreground">{list.cards.length}</span>
            <div className="ml-auto flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 text-muted-foreground hover:text-foreground"
                onClick={() => setAddingCard(true)}
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-6 h-6 text-muted-foreground hover:text-foreground">
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => { setEditTitle(list.title); setEditingTitle(true); }}>
                    <Pencil className="w-3.5 h-3.5 mr-2" /> Rename list
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={onDeleteList}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete list
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        )}
      </div>

      {/* Cards */}
      <div ref={setNodeRef} className="space-y-2 min-h-[60px] rounded-lg p-1">
        <SortableContext items={list.cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {list.cards.map(card => (
            <BoardCard key={card.id} card={card} onClick={() => onCardClick(card)} />
          ))}
        </SortableContext>
      </div>

      {/* Add card inline */}
      {addingCard ? (
        <div className="mt-2 space-y-2 p-1">
          <Input
            autoFocus
            placeholder="Card title..."
            value={cardTitle}
            onChange={e => setCardTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleAddCard();
              if (e.key === 'Escape') { setAddingCard(false); setCardTitle(''); }
            }}
            className="h-8 text-sm"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAddCard} disabled={!cardTitle.trim()} className="flex-1 h-7 text-xs">
              Add card
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setAddingCard(false); setCardTitle(''); }} className="h-7 text-xs">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          className="w-full mt-2 text-muted-foreground hover:text-foreground justify-start gap-2 text-sm h-8"
          onClick={() => setAddingCard(true)}
        >
          <Plus className="w-3.5 h-3.5" /> Add a card
        </Button>
      )}
    </div>
  );
};

export default BoardColumn;
