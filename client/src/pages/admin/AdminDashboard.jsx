import { useAnalytics } from '@/hooks/feature/useAnalytics';
import { StatsBar } from '@/components/shared/StatsBar';
import { Card } from '@/components/ui/Card';
import { Users, BookOpen, FileText, CheckCircle, GraduationCap, Activity } from 'lucide-react';

export function AdminDashboard() {
  const { useAdminAnalytics } = useAnalytics();
  const { data, isLoading } = useAdminAnalytics();

  const statItems = [
    { label: 'Total users',  value: data?.totalUsers,       icon: Users,         color: 'text-brand-400',   bg: 'bg-brand-500/10'   },
    { label: 'Students',     value: data?.students,         icon: GraduationCap, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Teachers',     value: data?.teachers,         icon: BookOpen,      color: 'text-amber-400',   bg: 'bg-amber-500/10'   },
    { label: 'Total exams',  value: data?.totalExams,       icon: FileText,      color: 'text-blue-400',    bg: 'bg-blue-500/10'    },
    { label: 'Submissions',  value: data?.totalSubmissions, icon: Activity,      color: 'text-purple-400',  bg: 'bg-purple-500/10'  },
    { label: 'Published',    value: data?.published,        icon: CheckCircle,   color: 'text-teal-400',    bg: 'bg-teal-500/10'    },
  ];

  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">Admin Panel</h1>
        <p className="text-sm text-[var(--text-2)] mt-1">Platform-wide overview</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {statItems.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                <Icon size={17} className={color} />
              </div>
              <p className="text-2xl font-semibold text-[var(--text)] tabular-nums">{value ?? '—'}</p>
              <p className="text-xs text-[var(--text-2)] mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      <Card>
        <p className="text-sm text-[var(--text-2)] text-center py-6">
          User management · Exam moderation · Full audit logs — coming soon 🚀
        </p>
      </Card>
    </div>
  );
}
