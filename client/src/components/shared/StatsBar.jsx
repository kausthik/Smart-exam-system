import clsx from 'clsx';

/**
 * StatsBar — renders a row of stat cards.
 * items: [{ label, value, icon: LucideComponent, color, bg }]
 */
export function StatsBar({ items }) {
  return (
    <div className={`grid gap-4 grid-cols-2 lg:grid-cols-${Math.min(items.length, 5)}`}>
      {items.map(({ label, value, icon: Icon, color, bg }) => (
        <div key={label} className="card p-5">
          <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center mb-3', bg)}>
            <Icon size={17} className={color} />
          </div>
          <p className="text-2xl font-semibold text-[var(--text)] tabular-nums">{value ?? '—'}</p>
          <p className="text-xs text-[var(--text-2)] mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}
