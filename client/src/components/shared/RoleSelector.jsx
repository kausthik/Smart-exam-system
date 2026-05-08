import { GraduationCap, BookOpen, Shield } from 'lucide-react';
import clsx from 'clsx';

const ROLES = [
  {
    id: 'student',
    label: 'Student',
    icon: GraduationCap,
    description: 'Take exams & view results',
    color: 'text-emerald-400',
    ring: 'ring-emerald-500/40 border-emerald-500/40 bg-emerald-500/5',
  },
  {
    id: 'teacher',
    label: 'Teacher',
    icon: BookOpen,
    description: 'Create & evaluate exams',
    color: 'text-amber-400',
    ring: 'ring-amber-500/40 border-amber-500/40 bg-amber-500/5',
  },
  {
    id: 'admin',
    label: 'Admin',
    icon: Shield,
    description: 'Manage the platform',
    color: 'text-red-400',
    ring: 'ring-red-500/40 border-red-500/40 bg-red-500/5',
  },
];

export function RoleSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {ROLES.map(({ id, label, icon: Icon, description, color, ring }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={clsx(
              'flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-150 text-left',
              active
                ? `${ring} ring-1`
                : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]'
            )}
          >
            <Icon size={20} className={active ? color : 'text-[var(--text-3)]'} />
            <div className="text-center">
              <p className={clsx('text-xs font-semibold', active ? color : 'text-[var(--text-2)]')}>
                {label}
              </p>
              <p className="text-[10px] text-[var(--text-3)] mt-0.5 leading-tight">{description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
