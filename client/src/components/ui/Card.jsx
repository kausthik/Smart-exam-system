import clsx from 'clsx';

export function Card({ children, className = '', padding = true, hover = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'card',
        padding && 'p-6',
        hover && 'cursor-pointer hover:border-white/20 transition-colors duration-150',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--text)]">{title}</h2>
        {subtitle && <p className="text-sm text-[var(--text-2)] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
