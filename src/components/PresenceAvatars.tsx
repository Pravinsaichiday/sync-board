interface PresenceMember {
  id: string;
  display_name: string;
  isOnline?: boolean;
}

interface PresenceAvatarsProps {
  members: PresenceMember[];
  max?: number;
}

const PresenceAvatars = ({ members, max = 4 }: PresenceAvatarsProps) => {
  const visible = members.slice(0, max);
  const remaining = members.length - max;

  if (members.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center" style={{ gap: 0 }}>
        {visible.map((m, i) => {
          const initials = m.display_name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          return (
            <div
              key={m.id}
              title={m.display_name}
              className="relative w-7 h-7 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center text-[10px] text-primary font-semibold"
              style={{ marginLeft: i === 0 ? 0 : '-6px', zIndex: visible.length - i }}
            >
              {initials}
              {m.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success border-2 border-background" />
              )}
            </div>
          );
        })}
        {remaining > 0 && (
          <div
            className="relative w-7 h-7 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px] text-muted-foreground font-semibold"
            style={{ marginLeft: '-6px', zIndex: 0 }}
          >
            +{remaining}
          </div>
        )}
      </div>
    </div>
  );
};

export default PresenceAvatars;
