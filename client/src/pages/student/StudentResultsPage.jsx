import { useNavigate } from 'react-router-dom';
import { Trophy, Clock, FileText, CheckCircle, Hourglass, ChevronRight } from 'lucide-react';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import clsx from 'clsx';

const STATUS_META = {
  submitted:          { label: 'Awaiting AI eval',   variant: 'default',  icon: Hourglass   },
  'ai-evaluated':     { label: 'Pending review',     variant: 'info',     icon: Hourglass   },
  'teacher-reviewed': { label: 'Under review',       variant: 'warning',  icon: Hourglass   },
  published:          { label: 'Result published',   variant: 'success',  icon: CheckCircle },
};

const GRADE_COLOR = {
  'A+': 'text-emerald-400 bg-emerald-500/10',
  A:    'text-emerald-400 bg-emerald-500/10',
  B:    'text-blue-400    bg-blue-500/10',
  C:    'text-amber-400   bg-amber-500/10',
  D:    'text-orange-400  bg-orange-500/10',
  F:    'text-red-400     bg-red-500/10',
};

export function StudentResultsPage() {
  const navigate = useNavigate();
  const { useMySubmissions } = useSubmission();
  const { data: submissions, isLoading } = useMySubmissions();

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        title="My Results"
        subtitle="All your exam submissions"
        action={
          <Button variant="ghost" size="sm" onClick={() => navigate('/student/analytics')}>
            View analytics
          </Button>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/5 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/5 rounded w-1/3" />
                <div className="h-3 bg-white/5 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : !submissions?.length ? (
        <EmptyState
          icon={FileText}
          title="No submissions yet"
          description="You haven't submitted any exams. Head to My Exams to get started."
          action={{ label: 'Browse exams', onClick: () => navigate('/student/exams') }}
        />
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => {
            const meta       = STATUS_META[sub.status] ?? STATUS_META['submitted'];
            const Icon       = meta.icon;
            const isPublished = sub.status === 'published';
            const gradeClass = GRADE_COLOR[sub.grade] ?? 'text-[var(--text)] bg-white/5';

            return (
              <div
                key={sub._id}
                onClick={() => isPublished && navigate(`/student/results/${sub._id}`)}
                className={clsx(
                  'card p-5 flex items-center gap-4 transition-colors',
                  isPublished && 'cursor-pointer hover:border-white/[0.18]'
                )}
              >
                {/* Grade / status icon */}
                <div className={clsx(
                  'w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 text-center',
                  isPublished ? gradeClass : 'bg-white/5'
                )}>
                  {isPublished ? (
                    <>
                      <p className="text-base font-bold leading-none">{sub.grade}</p>
                      <p className="text-[10px] opacity-60 mt-0.5">{sub.percentage}%</p>
                    </>
                  ) : (
                    <Icon size={18} className="text-[var(--text-3)]" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {sub.exam?.title ?? 'Exam'}
                    </p>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--text-2)] flex-wrap">
                    <span>{sub.exam?.subject}</span>
                    {sub.timeTakenMinutes && (
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {sub.timeTakenMinutes}m
                      </span>
                    )}
                    {isPublished && (
                      <span className="font-medium text-[var(--text)]">
                        {sub.totalScore} / {sub.exam?.totalMarks} marks
                      </span>
                    )}
                    {sub.submittedAt && (
                      <span className="text-[var(--text-3)]">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side */}
                <div className="shrink-0 flex items-center gap-3">
                  {isPublished && (
                    <>
                      <div className="text-right">
                        <p className={clsx(
                          'text-xs font-medium',
                          sub.isPassed ? 'text-emerald-400' : 'text-red-400'
                        )}>
                          {sub.isPassed ? '✓ Passed' : '✗ Failed'}
                        </p>
                        <p className="text-[10px] text-[var(--text-3)] mt-0.5">
                          Min {sub.exam?.passingMarks}
                        </p>
                      </div>
                      <ChevronRight size={14} className="text-[var(--text-3)]" />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
