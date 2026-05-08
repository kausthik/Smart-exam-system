import clsx from 'clsx';

export function Select({ label, name, error, options = [], className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          {label}
        </label>
      )}
      <select
        id={name}
        name={name}
        className={clsx(
          'input-base appearance-none cursor-pointer',
          error && 'border-red-500/60 focus:border-red-500',
          className
        )}
        {...props}
      >
        {options.map(({ value, label }) => (
          <option key={value} value={value} className="bg-[#1a1d27]">
            {label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
