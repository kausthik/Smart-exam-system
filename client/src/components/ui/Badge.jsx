import clsx from 'clsx';

const VARIANTS = {
  default:  'bg-white/5 text-[var(--text-2)]',
  success:  'bg-emerald-500/10 text-emerald-400',
  warning:  'bg-amber-500/10 text-amber-400',
  danger:   'bg-red-500/10 text-red-400',
  info:     'bg-blue-500/10 text-blue-400',
  brand:    'bg-brand-500/10 text-brand-400',
  student:  'bg-emerald-500/10 text-emerald-400',
  teacher:  'bg-amber-500/10 text-amber-400',
  admin:    'bg-red-500/10 text-red-400',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={clsx('badge', VARIANTS[variant], className)}>
      {children}
    </span>
  );
}

/** Role-specific badge with auto colour */
export function RoleBadge({ role }) {
  const labels = { student: 'Student', teacher: 'Teacher', admin: 'Admin' };
  return <Badge variant={role}>{labels[role] ?? role}</Badge>;
}
