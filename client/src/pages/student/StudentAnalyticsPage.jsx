import { useNavigate } from 'react-router-dom';
import { useAnalytics } from '@/hooks/feature/useAnalytics';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatsBar } from '@/components/shared/StatsBar';
import { Card, CardHeader } from '@/components/ui/Card';
import { SparkLine } from '@/components/ui/SparkLine';
import { DonutChart } from '@/components/ui/DonutChart';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TrendingUp, CheckCircle, BookOpen, Award, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

const GRADE_COLOR = {
  'A+': 'text-emerald-400 bg-emerald-500/10',
  A:    'text-emerald-400 bg-emerald-500/10',
  B:    'text-blue-400 bg-blue-500/10',
  C:    'text-amber-400 bg-amber-500/10',
  D:    'text-orange-400 bg-orange-500/10',
  F:    'text-red-400 bg-red-500/10',
};

export function StudentAnalyticsPage() {
  const navigate = useNavigate();
  const { useStudentAnalytics } = useAnalytics();
  const { useMySubmissions } = useSubmission();
  const { data, isLoading } = useStudentAnalytics();
  const { data: submissions = [] } = useMySubmissions();

  if (isLoading) return <LoadingSkeleton />;

  const { overall, subjectBreakdown = [], trend = [] } = data ?? {};
  const published = (submissions ?? []).filter((s) => s.status === 'published');

  if (!overall) {
    return (
      <div className="space-y-5 fade-up">
        <PageHeader title="My Performance" />
        <EmptyState
          icon={TrendingUp}
          title="No results yet"
          description="Complete exams to see your performance analytics here."
          action={{ label: 'Browse exams', onClick: () => navigate('/student/exams') }}
        />
      </div>
    );
  }

  const statItems = [
    { label: 'Exams completed', value: overall.total,         icon: BookOpen,    color: 'text-brand-400',   bg: 'bg-brand-500/10'   },
    { label: 'Passed',          value: overall.passed,        icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Failed',          value: overall.failed,        icon: CheckCircle, color: 'text-red-400',     bg: 'bg-red-500/10'     },
    { label: 'Avg score',       value: `${overall.avgPercentage}%`, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  return (
    <div className="space-y-6 fade-up">
      <PageHeader title="My Performance" subtitle="Your exam analytics and progress" />

      <StatsBar items={statItems} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pass/fail donut */}
        <Card>
          <CardHeader title="Pass / Fail ratio" />
          <DonutChart
            size={110}
            label={`${overall.avgPercentage}%`}
            sublabel="average"
            segments={[
              { label: 'Passed', value: overall.passed, color: '#22d3a0' },
              { label: 'Failed', value: overall.failed, color: '#ef4444' },
            ]}
          />
        </Card>

        {/* Subject breakdown */}
        <Card>
          <CardHeader title="By subject" />
          {subjectBreakdown.length > 0 ? (
            <div className="space-y-3">
              {subjectBreakdown.map((s) => (
                <div key={s.subject}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[var(--text)]">{s.subject}</span>
                    <span className={clsx(
                      'text-xs font-semibold',
                      s.avgPct >= 60 ? 'text-emerald-400' : s.avgPct >= 40 ? 'text-amber-400' : 'text-red-400'
                    )}>
                      {s.avgPct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={clsx(
                        'h-full rounded-full transition-all duration-500',
                        s.avgPct >= 60 ? 'bg-emerald-500' : s.avgPct >= 40 ? 'bg-amber-500' : 'bg-red-500'
                      )}
                      style={{ width: `${s.avgPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[var(--text-3)] mt-1">
                    {s.count} exam{s.count !== 1 ? 's' : ''} · {s.passRate}% pass rate
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-3)] text-center py-6">No subject data yet</p>
          )}
        </Card>
      </div>

      {/* Performance trend */}
      {trend.length >= 2 && (
        <Card>
          <CardHeader title="Score trend" subtitle="Your performance over time" />
          <SparkLine data={trend} valueKey="percentage" color="#6c63ff" height={80} showDots />
          <div className="flex justify-between mt-2 text-xs text-[var(--text-3)]">
            <span>{trend[0]?.title}</span>
            <span>{trend[trend.length - 1]?.title}</span>
          </div>
        </Card>
      )}

      {/* Published results list */}
      {published.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-[var(--text)]">Result history</h2>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {published.map((sub) => (
              <button
                key={sub._id}
                onClick={() => navigate(`/student/results/${sub._id}`)}
                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-white/[0.02] transition-colors text-left"
              >
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold',
                  GRADE_COLOR[sub.grade] ?? 'text-[var(--text)] bg-white/5'
                )}>
                  {sub.grade}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">
                    {sub.exam?.title ?? 'Exam'}
                  </p>
                  <p className="text-xs text-[var(--text-2)] mt-0.5">
                    {sub.exam?.subject} · {sub.percentage}% · {sub.totalScore}/{sub.exam?.totalMarks} marks
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={sub.isPassed ? 'success' : 'danger'}>
                    {sub.isPassed ? 'Pass' : 'Fail'}
                  </Badge>
                  <ChevronRight size={14} className="text-[var(--text-3)]" />
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5 fade-up">
      <div className="h-7 w-48 bg-white/5 rounded animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card p-5 animate-pulse h-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5 animate-pulse h-48" />
        <div className="card p-5 animate-pulse h-48" />
      </div>
    </div>
  );
}
