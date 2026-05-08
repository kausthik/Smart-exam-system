import clsx from 'clsx';

export function Logo({ size = 'md', showText = true }) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' };
  const textSizes = { sm: 'text-base', md: 'text-xl', lg: 'text-2xl' };

  return (
    <div className="flex items-center gap-2.5">
      <div className={clsx(
        sizes[size],
        'rounded-xl bg-brand-500 flex items-center justify-center font-bold text-white tracking-tight',
        'shadow-[0_0_24px_rgba(108,99,255,0.35)]'
      )}>
        EF
      </div>
      {showText && (
        <span className={clsx('font-display text-[var(--text)]', textSizes[size])}>
          ExamFlow <em className="not-italic text-brand-400">AI</em>
        </span>
      )}
    </div>
  );
}
