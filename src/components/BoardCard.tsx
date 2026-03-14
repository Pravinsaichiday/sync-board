import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/types';
import { GripVertical } from 'lucide-react';

interface BoardCardProps {
  card: Card;
  onClick: () => void;
}

const labelColorMap: Record<string, string> = {
  red: 'bg-label-red',
  orange: 'bg-label-orange',
  yellow: 'bg-label-yellow',
  green: 'bg-label-green',
  blue: 'bg-label-blue',
  purple: 'bg-label-purple',
  pink: 'bg-label-pink',
};

const BoardCard = ({ card, onClick }: BoardCardProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const completedChecks = card.checklist.filter(c => c.completed).length;
  const totalChecks = card.checklist.length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-card rounded-lg p-3 border border-border/30 hover:border-border/60 transition-colors cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <div
          {...attributes}
          {...listeners}
          className="opacity-0 group-hover:opacity-100 transition-opacity mt-0.5 cursor-grab active:cursor-grabbing"
          onClick={e => e.stopPropagation()}
        >
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          {card.labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {card.labels.map(l => (
                <span key={l.id} className={`${labelColorMap[l.color] || 'bg-muted'} h-1.5 w-8 rounded-full`} />
              ))}
            </div>
          )}
          <p className="text-sm text-foreground leading-snug">{card.title}</p>
          <div className="flex items-center gap-3 mt-2">
            {totalChecks > 0 && (
              <span className={`text-xs ${completedChecks === totalChecks ? 'text-success' : 'text-muted-foreground'}`}>
                ✓ {completedChecks}/{totalChecks}
              </span>
            )}
            {card.assignees.length > 0 && (
              <div className="flex -space-x-1 ml-auto">
                {card.assignees.slice(0, 3).map(u => (
                  <div key={u.id} className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[8px] text-primary font-medium border border-card">
                    {u.name.split(' ').map(n => n[0]).join('')}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoardCard;
