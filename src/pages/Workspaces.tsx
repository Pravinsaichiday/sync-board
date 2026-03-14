import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Layers, Users, ChevronRight, LogOut, KeyRound, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const Workspaces = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);

  // Create workspace state
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Join workspace state
  const [joinCode, setJoinCode] = useState('');
  const [joinPassword, setJoinPassword] = useState('');

  // Fetch workspaces
  const { data: workspaces = [], isLoading } = useQuery({
    queryKey: ['workspaces'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspaces')
        .select(`
          *,
          workspace_members(id, user_id, role),
          boards(id)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Create workspace
  const createMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from('workspaces')
        .insert({ name: newName, description: newDesc, created_by: user!.id })
        .select('*, workspace_members(id, user_id, role), boards(id)')
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      toast.success('Workspace created!', {
        description: `Join Code: ${data.join_code} | Password: ${data.join_password}`,
        duration: 10000,
      });
      setNewName('');
      setNewDesc('');
      setDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Join workspace
  const joinMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('join_workspace', {
        _join_code: joinCode,
        _join_password: joinPassword,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      toast.success('Joined workspace!');
      setJoinCode('');
      setJoinPassword('');
      setDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const initials = profile?.display_name
    ? profile.display_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="border-b border-border/50 glass">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Layers className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">SyncBoard</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium text-xs">
                {initials}
              </div>
              <span className="hidden sm:inline">{profile?.display_name || user?.email}</span>
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Workspaces</h1>
              <p className="text-muted-foreground mt-1">Select a workspace or create a new one</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" /> New Workspace
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create or Join Workspace</DialogTitle>
                </DialogHeader>
                <Tabs defaultValue="create">
                  <TabsList className="w-full">
                    <TabsTrigger value="create" className="flex-1">Create New</TabsTrigger>
                    <TabsTrigger value="join" className="flex-1">Join Existing</TabsTrigger>
                  </TabsList>
                  <TabsContent value="create" className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Workspace Name</Label>
                      <Input placeholder="My Workspace" value={newName} onChange={e => setNewName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea placeholder="What's this workspace for?" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => createMutation.mutate()}
                      disabled={!newName.trim() || createMutation.isPending}
                    >
                      {createMutation.isPending ? 'Creating...' : 'Create Workspace'}
                    </Button>
                  </TabsContent>
                  <TabsContent value="join" className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Workspace Code</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Enter code" className="pl-10" value={joinCode} onChange={e => setJoinCode(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input type="password" placeholder="Enter password" value={joinPassword} onChange={e => setJoinPassword(e.target.value)} />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => joinMutation.mutate()}
                      disabled={!joinCode.trim() || !joinPassword.trim() || joinMutation.isPending}
                    >
                      {joinMutation.isPending ? 'Joining...' : 'Join Workspace'}
                    </Button>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : workspaces.length === 0 ? (
            <div className="text-center py-20">
              <Layers className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No workspaces yet</h3>
              <p className="text-muted-foreground mb-6">Create a new workspace or join an existing one to get started.</p>
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" /> Create Workspace
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workspaces.map((ws: any, i: number) => (
                <motion.div
                  key={ws.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                >
                  <Link to={`/workspace/${ws.id}`}>
                    <div className="glass-hover rounded-xl p-6 group cursor-pointer">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Layers className="w-6 h-6 text-primary" />
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">{ws.name}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{ws.description || 'No description'}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {ws.workspace_members?.length || 0} members
                        </span>
                        <span>{ws.boards?.length || 0} boards</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Workspaces;
