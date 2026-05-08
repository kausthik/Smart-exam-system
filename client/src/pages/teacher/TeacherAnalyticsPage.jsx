import { useAnalytics } from '@/hooks/feature/useAnalytics';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatsBar } from '@/components/shared/StatsBar';
import { Card, CardHeader } from '@/components/ui/Card';
import { MiniBarChart } from '@/components/ui/MiniBarChart';
import { SparkLine } from '@/components/ui/SparkLine';
import { DonutChart } from '@/components/ui/DonutChart';
import { BookOpen, Users, TrendingUp, CheckCircle, BarChart2 } from 'lucide-react';
import clsx from 'clsx';

const GRADE_COLORS = {
  'A+': '#22d3a0', A: '#34d399', B: '#60a5fa',
  C: '#f59e0b', D: '#f97316', F: '#ef4444',
};

export function TeacherAnalyticsPage() {
  const { useTeacherAnalytics } = useAnalytics();
  const { data, isLoading } = useTeacherAnalytics();

  if (isLoading) return <LoadingSkeleton />;

  const { overall, examStats = [], gradeDistribution = {}, trend = [] } = data ?? {};

  const statItems = [
    { label: 'Total exams',    value: overall?.totalExams,       icon: BookOpen,    color: 'text-brand-400',   bg: 'bg-brand-500/10' },
    { label: 'Submissions',   value: overall?.totalSubmissions,  icon: Users,       color: 'text-blue-400',    bg: 'bg-blue-500/10'  },
    { label: 'Avg score',     value: overall?.avgPercentage != null ? `${overall.avgPercentage}%` : '—', icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Passed',        value: overall?.passCount,         icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  const gradeData = Object.entries(gradeDistribution).map(([label, value]) => ({
    label, value, color: GRADE_COLORS[label] ?? '#6c63ff',
  }));

  return (
    <div className="space-y-6 fade-up">
      <PageHeader title="Analytics" subtitle="Performance overview across all your exams" />

      <StatsBar items={statItems} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Grade distribution */}
        <Card>
          <CardHeader title="Grade distribution" subtitle="Across all published results" />
          {gradeData.some((d) => d.value > 0) ? (
            <MiniBarChart data={gradeData} height={110} />
          ) : (
            <p className="text-sm text-[var(--text-3)] text-center py-8">No published results yet</p>
          )}
        </Card>

        {/* Pass / Fail donut */}
        <Card>
          <CardHeader title="Pass / Fail ratio" subtitle="All evaluated submissions" />
          {(overall?.passCount ?? 0) + (overall?.failCount ?? 0) > 0 ? (
            <DonutChart
              size={110}
              label={`${overall?.avgPercentage ?? 0}%`}
              sublabel="avg"
              segments={[
                { label: 'Passed', value: overall?.passCount ?? 0, color: '#22d3a0' },
                { label: 'Failed', value: overall?.failCount ?? 0, color: '#ef4444' },
              ]}
            />
          ) : (
            <p className="text-sm text-[var(--text-3)] text-center py-8">No data yet</p>
          )}
        </Card>
      </div>

      {/* Submission trend */}
      {trend.length >= 2 && (
        <Card>
          <CardHeader title="Submission trend" subtitle="Last 30 days" />
          <SparkLine data={trend} valueKey="count" color="#6c63ff" height={70} />
          <div className="flex items-center justify-between mt-2 text-xs text-[var(--text-3)]">
            <span>{trend[0]?.date}</span>
            <span>{trend[trend.length - 1]?.date}</span>
          </div>
        </Card>
      )}

      {/* Per-exam table */}
      {examStats.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-[var(--text)]">Per-exam breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Exam', 'Subject', 'Submissions', 'Avg score', 'Avg %', 'Pass rate'].map((h) => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-medium text-[var(--text-3)] uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {examStats.map((e) => (
                  <tr key={e.examId} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-3.5 font-medium text-[var(--text)] max-w-[180px] truncate">{e.title}</td>
                    <td className="px-6 py-3.5 text-[var(--text-2)]">{e.subject}</td>
                    <td className="px-6 py-3.5 text-[var(--text-2)] tabular-nums">{e.submissions}</td>
                    <td className="px-6 py-3.5 text-[var(--text-2)] tabular-nums">
                      {e.avgScore != null ? `${e.avgScore}/${e.totalMarks}` : '—'}
                    </td>
                    <td className="px-6 py-3.5 tabular-nums">
                      <span className={clsx(
                        'font-semibold',
                        e.avgPct >= 60 ? 'text-emerald-400' : e.avgPct >= 40 ? 'text-amber-400' : 'text-red-400'
                      )}>
                        {e.submissions > 0 ? `${e.avgPct}%` : '—'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 tabular-nums">
                      <div className="flex items-center gap-2">
                        {e.submissions > 0 ? (
                          <>
                            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden min-w-[60px]">
                              <div
                                className={clsx('h-full rounded-full', e.passRate >= 60 ? 'bg-emerald-500' : 'bg-amber-500')}
                                style={{ width: `${e.passRate}%` }}
                              />
                            </div>
                            <span className={clsx(
                              'text-xs font-medium',
                              e.passRate >= 60 ? 'text-emerald-400' : 'text-amber-400'
                            )}>
                              {e.passRate}%
                            </span>
                          </>
                        ) : '—'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {examStats.length === 0 && !isLoading && (
        <Card>
          <p className="text-sm text-[var(--text-3)] text-center py-10">
            Create and complete exams to see analytics here.
          </p>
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
        <div className="card p-5 animate-pulse h-52" />
        <div className="card p-5 animate-pulse h-52" />
      </div>
      <div className="card p-5 animate-pulse h-64" />
    </div>
  );
}
