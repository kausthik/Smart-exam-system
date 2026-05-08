import clsx from 'clsx';

export function Toggle({ label, name, checked, onChange, description }) {
  return (
    <label htmlFor={name} className="flex items-center justify-between gap-4 cursor-pointer group">
      <div>
        <p className="text-sm font-medium text-[var(--text)] group-hover:text-[var(--text)]">{label}</p>
        {description && <p className="text-xs text-[var(--text-3)] mt-0.5">{description}</p>}
      </div>
      <div className="relative shrink-0">
        <input
          id={name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div className={clsx(
          'w-10 h-6 rounded-full border transition-colors duration-200',
          'border-white/[0.08] bg-white/5',
          'peer-checked:bg-brand-500 peer-checked:border-brand-500'
        )} />
        <div className={clsx(
          'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white/40 shadow transition-all duration-200',
          'peer-checked:translate-x-4 peer-checked:bg-white'
        )} />
      </div>
    </label>
  );
}
