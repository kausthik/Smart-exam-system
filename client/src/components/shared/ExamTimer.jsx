import { useExamTimer } from '@/hooks/ui/useExamTimer';
import { Clock } from 'lucide-react';
import clsx from 'clsx';

export function ExamTimer({ durationMinutes, startedAt, onExpire, paused }) {
  const { formatted, pct, isWarning, isDanger } = useExamTimer({
    durationMinutes,
    startedAt,
    onExpire,
    paused,
  });

  return (
    <div className={clsx(
      'flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-mono font-semibold transition-colors duration-300',
      isDanger  ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
      : isWarning ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-[var(--surface-2)] border-white/[0.08] text-[var(--text)]'
    )}>
      <Clock size={14} className="shrink-0" />
      {formatted}
    </div>
  );
}
