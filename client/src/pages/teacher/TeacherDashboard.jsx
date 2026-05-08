import { BookOpen, Clock, Users, CheckSquare, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useExam } from '@/hooks/feature/useExam';
import { StatsBar } from '@/components/shared/StatsBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function TeacherDashboard() {
  const { user } = useAuthStore();
  const { useExamStats } = useExam();
  const { data: stats, isLoading } = useExamStats();
  const navigate = useNavigate();

  const statItems = [
    { label: 'Total exams',  value: stats?.total,     icon: BookOpen,    color: 'text-brand-400',       bg: 'bg-brand-500/10' },
    { label: 'Draft',        value: stats?.draft,     icon: Clock,       color: 'text-[var(--text-2)]', bg: 'bg-white/5' },
    { label: 'Published',    value: stats?.published, icon: CheckSquare, color: 'text-blue-400',        bg: 'bg-blue-500/10' },
    { label: 'Active now',   value: stats?.active,    icon: Users,       color: 'text-emerald-400',     bg: 'bg-emerald-500/10' },
    { label: 'Completed',    value: stats?.completed, icon: CheckSquare, color: 'text-amber-400',       bg: 'bg-amber-500/10' },
  ];

  return (
    <div className="space-y-6 fade-up">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">
            Good to see you, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[var(--text-2)] mt-1">
            {user?.employeeId ? `Employee ID: ${user.employeeId}` : 'Teacher Dashboard'}
          </p>
        </div>
        <Button onClick={() => navigate('/teacher/exams/new')}>
          <Plus size={15} /> New exam
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="w-9 h-9 rounded-xl bg-white/5 mb-3" />
              <div className="h-7 w-12 bg-white/5 rounded mb-1" />
              <div className="h-3 w-20 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <StatsBar items={statItems} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card hover onClick={() => navigate('/teacher/exams/new')} className="border-dashed border-white/[0.1] hover:border-brand-500/40 group">
          <div className="flex items-center gap-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
              <Plus size={18} className="text-brand-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Create new exam</p>
              <p className="text-xs text-[var(--text-2)]">Build MCQ & subjective questions</p>
            </div>
          </div>
        </Card>
        <Card hover onClick={() => navigate('/teacher/exams')} className="group">
          <div className="flex items-center gap-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
              <BookOpen size={18} className="text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Manage exams</p>
              <p className="text-xs text-[var(--text-2)]">View, edit, publish your exams</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <p className="text-sm text-[var(--text-2)] text-center py-6">
          Review dashboard coming in Phase 6 · Analytics in Phase 8 🚀
        </p>
      </Card>
    </div>
  );
}
