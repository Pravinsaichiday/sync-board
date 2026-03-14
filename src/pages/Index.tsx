import { motion } from 'framer-motion';
import { ArrowRight, Layers, Users, Zap, Globe, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Zap, title: 'Real-Time Sync', description: 'Instant updates across all connected users. No refresh needed.', route: '/board/b1' },
  { icon: Users, title: 'Team Presence', description: 'See who\'s online and what they\'re working on in real time.', route: '/board/b1' },
  { icon: Layers, title: 'Kanban Boards', description: 'Organize tasks with drag-and-drop boards, lists, and cards.', route: '/board/b1' },
  { icon: Globe, title: 'Collaborative', description: 'Work together seamlessly with role-based permissions.', route: '/workspaces' },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Layers className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">SyncBoard</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-info/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm mb-8">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse_dot" />
              Real-time collaboration
            </div>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Manage projects{' '}
            <span className="text-gradient">together,</span>
            <br />
            in real time
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            SyncBoard is a collaborative Kanban board where teams see changes instantly.
            Drag cards, track progress, and stay in sync — all without refreshing.
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Link to="/signup">
              <Button size="lg" className="gap-2 glow">
                Start for free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Log in
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Board Preview */}
        <motion.div
          className="max-w-5xl mx-auto mt-20 relative"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="glass rounded-xl p-6 glow">
            <div className="flex gap-4 overflow-x-auto pb-2">
              {['Backlog', 'In Progress', 'Review', 'Done'].map((col, i) => (
                <div key={col} className="min-w-[240px] flex-shrink-0">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-muted-foreground' : i === 1 ? 'bg-primary' : i === 2 ? 'bg-warning' : 'bg-success'}`} />
                    <span className="text-sm font-medium text-foreground">{col}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{[2, 3, 1, 1][i]}</span>
                  </div>
                  <div className="space-y-2">
                    {i === 0 && (
                      <>
                        <PreviewCard title="Design auth flow" labels={['Feature', 'Design']} />
                        <PreviewCard title="Set up CI/CD" labels={['Feature']} />
                      </>
                    )}
                    {i === 1 && (
                      <>
                        <PreviewCard title="Implement DnD" labels={['Feature']} />
                        <PreviewCard title="Socket.io sync" labels={['Feature', 'Urgent']} />
                        <PreviewCard title="Fix modal scroll" labels={['Bug']} />
                      </>
                    )}
                    {i === 2 && <PreviewCard title="API documentation" labels={['Done']} />}
                    {i === 3 && <PreviewCard title="Onboarding tutorial" labels={['Design']} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none rounded-xl" />
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="glass-hover rounded-xl p-6 cursor-pointer group relative overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(feature.route)}
              >
                {/* Hover glow effect */}
                <motion.div
                  className="absolute inset-0 bg-primary/5 rounded-xl"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
                <div className="relative z-10">
                  <motion.div
                    className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4"
                    whileHover={{ rotate: 12, scale: 1.15, backgroundColor: 'hsl(var(--primary) / 0.2)' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  >
                    <feature.icon className="w-5 h-5 text-primary" />
                  </motion.div>
                  <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{feature.description}</p>
                  <motion.div
                    className="flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    initial={{ x: -5 }}
                    whileHover={{ x: 0 }}
                  >
                    Try it out <MoveRight className="w-3 h-3" />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Layers className="w-4 h-4" />
            SyncBoard
          </div>
          <p className="text-sm text-muted-foreground">Built for real-time collaboration</p>
        </div>
      </footer>
    </div>
  );
};

const PreviewCard = ({ title, labels }: { title: string; labels: string[] }) => {
  const colorMap: Record<string, string> = {
    Bug: 'bg-label-red',
    Feature: 'bg-label-blue',
    Urgent: 'bg-label-orange',
    Design: 'bg-label-purple',
    Done: 'bg-label-green',
  };
  return (
    <div className="bg-surface rounded-lg p-3 border border-border/30">
      <div className="flex gap-1 mb-2">
        {labels.map(l => (
          <span key={l} className={`${colorMap[l] || 'bg-muted'} h-1.5 w-8 rounded-full`} />
        ))}
      </div>
      <p className="text-sm text-foreground">{title}</p>
    </div>
  );
};

export default Index;
