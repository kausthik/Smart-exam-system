import clsx from 'clsx';

/**
 * Button — variant-driven, accessible, loading-aware.
 * Variants: 'primary' | 'ghost' | 'danger' | 'link'
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] select-none';

  const variants = {
    primary: 'bg-brand-500 text-white hover:bg-brand-400 shadow-[0_0_20px_rgba(108,99,255,0.2)]',
    ghost:   'bg-white/5 text-[var(--text-2)] border border-white/[0.08] hover:bg-white/10 hover:text-[var(--text)]',
    danger:  'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20',
    link:    'text-brand-400 hover:text-brand-200 underline-offset-4 hover:underline p-0',
  };

  const sizes = {
    sm: 'text-xs px-3 py-2',
    md: 'text-sm px-5 py-3',
    lg: 'text-base px-6 py-3.5',
  };

  return (
    <button
      type={type}
      disabled={loading || props.disabled}
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? <span className="spinner" /> : children}
    </button>
  );
}
