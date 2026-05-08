import clsx from 'clsx';

/**
 * Input — wraps label + error message + optional icon.
 */
export function Input({
  label,
  name,
  error,
  hint,
  leftIcon: LeftIcon,
  rightElement,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-3)]">
            <LeftIcon size={15} />
          </span>
        )}
        <input
          id={name}
          name={name}
          className={clsx(
            'input-base',
            LeftIcon && 'pl-10',
            rightElement && 'pr-12',
            error && 'border-red-500/60 focus:border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</span>
        )}
      </div>
      {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
      {hint && !error && <p className="text-xs text-[var(--text-3)]">{hint}</p>}
    </div>
  );
}
