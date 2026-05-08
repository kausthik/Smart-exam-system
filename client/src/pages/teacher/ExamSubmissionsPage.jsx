import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Clock, ChevronRight, Zap, Send } from 'lucide-react';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { useAIEval } from '@/hooks/feature/useAIEval';
import { useReview } from '@/hooks/feature/useReview';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { Users } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

const STATUS_META = {
  submitted:          { label: 'Awaiting AI',   variant: 'default'  },
  'ai-evaluated':     { label: 'AI done',       variant: 'info'     },
  'teacher-reviewed': { label: 'Reviewed',      variant: 'warning'  },
  published:          { label: 'Published',     variant: 'success'  },
};

export function ExamSubmissionsPage() {
  const { examId } = useParams();
  const navigate   = useNavigate();
  const [publishAll, setPublishAll] = useState(false);

  const { useExamSubmissions } = useSubmission();
  const { batchEvaluate, useEvalStatus } = useAIEval();
  const { publishAll: publishAllMutation } = useReview();

  const { data: submissions = [], isLoading } = useExamSubmissions(examId);
  const { data: evalStatus } = useEvalStatus(examId);

  const pending   = evalStatus?.submitted ?? 0;
  const readyToPublish = (submissions).filter(
    (s) => ['teacher-reviewed', 'ai-evaluated'].includes(s.status)
  ).length;

  return (
    <div className="space-y-5 fade-up">
      <Button variant="ghost" size="sm" onClick={() => navigate('/teacher/review')}>
        <ArrowLeft size={14} /> Back to review
      </Button>

      <PageHeader
        title="Submissions"
        subtitle={`${submissions.length} student${submissions.length !== 1 ? 's' : ''} submitted`}
        action={
          <div className="flex gap-2">
            {pending > 0 && (
              <Button variant="ghost" onClick={() => batchEvaluate.mutate(examId)} loading={batchEvaluate.isPending}>
                <Zap size={14} /> Run AI ({pending})
              </Button>
            )}
            {readyToPublish > 0 && (
              <Button onClick={() => setPublishAll(true)}>
                <Send size={14} /> Publish all ({readyToPublish})
              </Button>
            )}
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-3">
              <div className="w-8 h-8 bg-white/5 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/5 rounded w-1/4" />
                <div className="h-3 bg-white/5 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : submissions.length === 0 ? (
        <EmptyState icon={Users} title="No submissions yet" description="Students haven't submitted this exam yet." />
      ) : (
        <div className="space-y-2">
          {submissions.map((sub) => {
            const meta    = STATUS_META[sub.status] ?? STATUS_META['submitted'];
            const student = sub.student;

            return (
              <button
                key={sub._id}
                onClick={() => navigate(`/teacher/review/submission/${sub._id}`)}
                className="w-full card p-4 flex items-center gap-4 hover:border-white/[0.18] transition-colors text-left"
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-brand-500/15 flex items-center justify-center text-brand-400 text-sm font-semibold shrink-0">
                  {student?.name?.[0]?.toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[var(--text)]">{student?.name}</p>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-[var(--text-3)]">
                    {student?.rollNumber && <span>{student.rollNumber}</span>}
                    {student?.department && <span>{student.department}</span>}
                    {sub.timeTakenMinutes && (
                      <span className="flex items-center gap-1">
                        <Clock size={10} /> {sub.timeTakenMinutes}m
                      </span>
                    )}
                    {sub.submittedAt && (
                      <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="text-right shrink-0">
                  {sub.totalScore != null ? (
                    <>
                      <p className="text-sm font-bold text-[var(--text)]">{sub.totalScore}</p>
                      <p className="text-xs text-[var(--text-3)]">{sub.percentage}%</p>
                    </>
                  ) : (
                    <p className="text-xs text-[var(--text-3)]">—</p>
                  )}
                </div>

                <ChevronRight size={14} className="text-[var(--text-3)] shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={publishAll}
        onClose={() => setPublishAll(false)}
        onConfirm={() => publishAllMutation.mutate(examId, { onSettled: () => setPublishAll(false) })}
        loading={publishAllMutation.isPending}
        title="Publish all results"
        message={`This will publish results for ${readyToPublish} student${readyToPublish !== 1 ? 's' : ''}. Students will immediately be able to see their scores. This cannot be undone.`}
        confirmLabel="Publish all"
        variant="primary"
      />
    </div>
  );
}
