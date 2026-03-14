import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Tag, CheckSquare, MessageSquare, Calendar, Users } from 'lucide-react';
import { Card } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';

const labelColorMap: Record<string, string> = {
  red: 'bg-label-red',
  orange: 'bg-label-orange',
  yellow: 'bg-label-yellow',
  green: 'bg-label-green',
  blue: 'bg-label-blue',
  purple: 'bg-label-purple',
  pink: 'bg-label-pink',
};

interface CardDetailModalProps {
  card: Card | null;
  onClose: () => void;
}

const CardDetailModal = ({ card, onClose }: CardDetailModalProps) => {
  const [title, setTitle] = useState(card?.title || '');
  const [description, setDescription] = useState(card?.description || '');

  if (!card) return null;

  const completedChecks = card.checklist.filter(c => c.completed).length;
  const totalChecks = card.checklist.length;
  const progress = totalChecks > 0 ? (completedChecks / totalChecks) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-start justify-center pt-16 pb-8 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <motion.div
          className="relative z-10 w-full max-w-2xl glass rounded-xl overflow-hidden max-h-[calc(100vh-8rem)] flex flex-col"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="flex items-start gap-4 p-6 pb-4">
            <div className="flex-1">
              <Input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="text-xl font-semibold bg-transparent border-none px-0 h-auto focus-visible:ring-0 text-foreground"
              />
              {card.labels.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {card.labels.map(l => (
                    <span key={l.id} className={`${labelColorMap[l.color]} px-2.5 py-0.5 rounded-full text-xs font-medium text-foreground`}>
                      {l.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
            {/* Assignees */}
            {card.assignees.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4" /> Assignees
                </h3>
                <div className="flex flex-wrap gap-2">
                  {card.assignees.map(u => (
                    <div key={u.id} className="flex items-center gap-2 bg-surface rounded-full pl-1 pr-3 py-1">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] text-primary font-medium">
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-xs text-foreground">{u.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4" /> Description
              </h3>
              <Textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add a description..."
                className="min-h-[100px] bg-surface border-border/30 resize-none"
              />
            </div>

            {/* Checklist */}
            {totalChecks > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
                  <CheckSquare className="w-4 h-4" /> Checklist
                </h3>
                <div className="flex items-center gap-3 mb-3">
                  <Progress value={progress} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                </div>
                <div className="space-y-2">
                  {card.checklist.map(item => (
                    <label key={item.id} className="flex items-center gap-3 py-1.5 px-2 rounded-md hover:bg-surface-hover cursor-pointer transition-colors">
                      <Checkbox checked={item.completed} />
                      <span className={`text-sm ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Activity */}
            {card.activity.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4" /> Activity
                </h3>
                <div className="space-y-3">
                  {card.activity.map(a => (
                    <div key={a.id} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[9px] text-primary font-medium mt-0.5">
                        {a.user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">{a.user.name}</span>{' '}
                          <span className="text-muted-foreground">{a.action}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(a.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CardDetailModal;
