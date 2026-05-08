import clsx from 'clsx';

export function Textarea({ label, name, error, rows = 3, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        rows={rows}
        className={clsx(
          'input-base resize-none',
          error && 'border-red-500/60 focus:border-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
