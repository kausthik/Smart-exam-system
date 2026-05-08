import clsx from 'clsx';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function MCQQuestion({ question, selectedIndex, onChange }) {
  return (
    <div className="space-y-3">
      {question.options.map((opt, i) => {
        const selected = selectedIndex === i;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            className={clsx(
              'w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border text-left transition-all duration-150',
              selected
                ? 'bg-brand-500/15 border-brand-500/50 text-[var(--text)]'
                : 'bg-white/[0.02] border-white/[0.08] text-[var(--text-2)] hover:bg-white/[0.05] hover:border-white/[0.14] hover:text-[var(--text)]'
            )}
          >
            <span className={clsx(
              'w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors',
              selected
                ? 'bg-brand-500 text-white'
                : 'bg-white/5 text-[var(--text-3)]'
            )}>
              {LABELS[i]}
            </span>
            <span className="text-sm leading-relaxed">{opt.text}</span>
          </button>
        );
      })}
    </div>
  );
}
