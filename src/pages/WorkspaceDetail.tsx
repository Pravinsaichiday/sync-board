import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Plus, ArrowLeft, Users, Layers, Copy, Check, Eye, EyeOff, Star, StarOff, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

const BOARD_GRADIENTS = [
  'linear-gradient(135deg, hsl(var(--primary) / 0.8), hsl(var(--info) / 0.6))',
  'linear-gradient(135deg, hsl(var(--success) / 0.7), hsl(var(--primary) / 0.5))',
  'linear-gradient(135deg, hsl(var(--warning) / 0.7), hsl(var(--label-orange) / 0.6))',
  'linear-gradient(135deg, hsl(var(--info) / 0.7), hsl(var(--label-purple) / 0.6))',
  'linear-gradient(135deg, hsl(var(--label-pink) / 0.7), hsl(var(--primary) / 0.5))',
];

const WorkspaceDetail = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [boardDialogOpen, setBoardDialogOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  // Fetch workspace with members and boards
  const { data: workspace, isLoading } = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspaces')
        .select(`
          *,
          workspace_members(id, user_id, role),
          boards(*)
        `)
        .eq('id', workspaceId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  // Fetch profiles for members
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles', workspace?.workspace_members],
    queryFn: async () => {
      const userIds = workspace!.workspace_members.map((m: any) => m.user_id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', userIds);
      if (error) throw error;
      return data;
    },
    enabled: !!workspace?.workspace_members?.length,
  });

  const profileMap = Object.fromEntries(profiles.map((p: any) => [p.user_id, p]));

  // Create board
  const createBoardMutation = useMutation({
    mutationFn: async () => {
      const bg = BOARD_GRADIENTS[selectedGradient];
      const { data, error } = await supabase
        .from('boards')
        .insert({
          name: newBoardName.trim(),
          workspace_id: workspaceId!,
          created_by: user!.id,
          description: '',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (board) => {
      queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
      toast.success('Board created!');
      setNewBoardName('');
      setBoardDialogOpen(false);
      navigate(`/board/${board.id}`);
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Toggle star
  const starMutation = useMutation({
    mutationFn: async ({ boardId, starred }: { boardId: string; starred: boolean }) => {
      const { error } = await supabase
        .from('boards')
        .update({ is_starred: starred })
        .eq('id', boardId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] }),
  });

  // Delete board
  const deleteBoardMutation = useMutation({
    mutationFn: async (boardId: string) => {
      const { error } = await supabase.from('boards').delete().eq('id', boardId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
      toast.success('Board deleted');
    },
    onError: (err: any) => toast.error(err.message),
  });

  const copyToClipboard = async (text: string, type: 'code' | 'pass') => {
    await navigator.clipboard.writeText(text);
    if (type === 'code') { setCopiedCode(true); setTimeout(() => setCopiedCode(false), 2000); }
    else { setCopiedPass(true); setTimeout(() => setCopiedPass(false), 2000); }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Workspace not found</p>
      </div>
    );
  }

  const isOwner = workspace.created_by === user?.id;
  const boards = workspace.boards || [];
  const members = workspace.workspace_members || [];

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 glass">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-4">
          <Link to="/workspaces">
            <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Layers className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">{workspace.name}</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

          {/* Join Credentials (owner only) */}
          {isOwner && (
            <div className="glass rounded-xl p-5 mb-8 border border-border/50">
              <p className="text-sm font-medium text-foreground mb-3">Workspace Credentials</p>
              <p className="text-xs text-muted-foreground mb-4">Share these with team members so they can join.</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 flex items-center gap-2 bg-surface rounded-lg px-3 py-2">
                  <span className="text-xs text-muted-foreground w-10 shrink-0">Code</span>
                  <span className="font-mono text-sm text-foreground flex-1">{workspace.join_code}</span>
                  <Button variant="ghost" size="icon" className="w-6 h-6 shrink-0" onClick={() => copyToClipboard(workspace.join_code, 'code')}>
                    {copiedCode ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
                <div className="flex-1 flex items-center gap-2 bg-surface rounded-lg px-3 py-2">
                  <span className="text-xs text-muted-foreground w-14 shrink-0">Password</span>
                  <span className="font-mono text-sm text-foreground flex-1">{showPassword ? workspace.join_password : '••••••••'}</span>
                  <Button variant="ghost" size="icon" className="w-6 h-6 shrink-0" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="w-6 h-6 shrink-0" onClick={() => copyToClipboard(workspace.join_password, 'pass')}>
                    {copiedPass ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Members */}
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" /> Members ({members.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {members.map((m: any) => {
                const profile = profileMap[m.user_id];
                const name = profile?.display_name || m.user_id.slice(0, 8);
                const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
                return (
                  <div key={m.id} className="glass rounded-lg p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium text-sm shrink-0">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{name}</p>
                      {m.user_id === user?.id && (
                        <p className="text-xs text-muted-foreground">You</p>
                      )}
                    </div>
                    <Badge variant={m.role === 'owner' ? 'default' : 'secondary'} className="text-xs capitalize shrink-0">
                      {m.role}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Boards */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Boards ({boards.length})</h2>
            <Dialog open={boardDialogOpen} onOpenChange={setBoardDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2"><Plus className="w-4 h-4" /> New Board</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Board</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Board Name</Label>
                    <Input
                      placeholder="e.g. Sprint Planning"
                      value={newBoardName}
                      onChange={e => setNewBoardName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && newBoardName.trim() && createBoardMutation.mutate()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Background</Label>
                    <div className="flex gap-2">
                      {BOARD_GRADIENTS.map((g, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedGradient(i)}
                          className={`w-10 h-10 rounded-lg border-2 transition-all ${selectedGradient === i ? 'border-foreground scale-110' : 'border-transparent'}`}
                          style={{ background: g }}
                        />
                      ))}
                    </div>
                  </div>
                  {/* Preview */}
                  <div className="h-20 rounded-lg" style={{ background: BOARD_GRADIENTS[selectedGradient] }} />
                  <Button
                    className="w-full"
                    onClick={() => createBoardMutation.mutate()}
                    disabled={!newBoardName.trim() || createBoardMutation.isPending}
                  >
                    {createBoardMutation.isPending ? 'Creating...' : 'Create Board'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {boards.length === 0 ? (
            <div className="text-center py-16 glass rounded-xl">
              <Layers className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No boards yet. Create your first board!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {boards.map((board: any, i: number) => (
                <motion.div
                  key={board.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="group rounded-xl overflow-hidden border border-border/50 hover:border-border transition-colors"
                >
                  <Link to={`/board/${board.id}`}>
                    <div
                      className="h-24 relative"
                      style={{ background: BOARD_GRADIENTS[i % BOARD_GRADIENTS.length] }}
                    >
                      {board.is_starred && (
                        <div className="absolute top-2 left-2">
                          <Star className="w-4 h-4 text-warning fill-warning" />
                        </div>
                      )}
                    </div>
                    <div className="bg-card p-4">
                      <h3 className="font-medium text-foreground">{board.name}</h3>
                      {board.description && (
                        <p className="text-xs text-muted-foreground mt-1 truncate">{board.description}</p>
                      )}
                    </div>
                  </Link>
                  {isOwner && (
                    <div className="bg-card px-4 pb-3 flex items-center gap-2 border-t border-border/30 pt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground gap-1"
                        onClick={() => starMutation.mutate({ boardId: board.id, starred: !board.is_starred })}
                      >
                        {board.is_starred ? <StarOff className="w-3 h-3" /> : <Star className="w-3 h-3" />}
                        {board.is_starred ? 'Unstar' : 'Star'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-destructive gap-1 ml-auto"
                        onClick={() => deleteBoardMutation.mutate(board.id)}
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </Button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default WorkspaceDetail;
