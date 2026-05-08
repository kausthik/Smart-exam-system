import { useNavigate } from 'react-router-dom';
import { FileText, CheckSquare, Clock, TrendingUp, Play } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { StatsBar } from '@/components/shared/StatsBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function StudentDashboard() {
  const { user } = useAuthStore();
  const navigate  = useNavigate();
  const { useMySubmissions } = useSubmission();
  const { data: submissions = [], isLoading } = useMySubmissions();

  const submitted  = submissions.filter((s) => s.status !== 'in-progress').length;
  const pending    = submissions.filter((s) => ['submitted','ai-evaluated','teacher-reviewed'].includes(s.status)).length;
  const published  = submissions.filter((s) => s.status === 'published');
  const avgScore   = published.length
    ? Math.round(published.reduce((s, sub) => s + (sub.percentage ?? 0), 0) / published.length)
    : null;

  const statItems = [
    { label: 'Exams taken',     value: submitted,           icon: FileText,    color: 'text-brand-400',   bg: 'bg-brand-500/10' },
    { label: 'Results pending', value: pending,             icon: Clock,       color: 'text-amber-400',   bg: 'bg-amber-500/10' },
    { label: 'Results out',     value: published.length,   icon: CheckSquare, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Avg score',       value: avgScore != null ? `${avgScore}%` : '—', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  ];

  return (
    <div className="space-y-6 fade-up">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">
            Hey, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[var(--text-2)] mt-1">
            {[user?.department, user?.semester && `Semester ${user.semester}`, user?.rollNumber]
              .filter(Boolean).join(' · ')}
          </p>
        </div>
        <Button onClick={() => navigate('/student/exams')}>
          <Play size={14} /> Take an exam
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="w-9 h-9 bg-white/5 rounded-xl mb-3" />
              <div className="h-7 w-12 bg-white/5 rounded mb-1" />
              <div className="h-3 w-20 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <StatsBar items={statItems} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card hover onClick={() => navigate('/student/exams')} className="group">
          <div className="flex items-center gap-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
              <Play size={18} className="text-brand-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Browse exams</p>
              <p className="text-xs text-[var(--text-2)]">Find and take published exams</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/student/results')} className="group">
          <div className="flex items-center gap-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
              <CheckSquare size={18} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">My results</p>
              <p className="text-xs text-[var(--text-2)]">View scores and feedback</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
