import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bot, Send, CheckCircle, User, Zap } from 'lucide-react';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { useAIEval } from '@/hooks/feature/useAIEval';
import { useReview } from '@/hooks/feature/useReview';
import { SubjectiveReviewCard } from '@/components/shared/SubjectiveReviewCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import clsx from 'clsx';

const STATUS_LABEL = {
  submitted:          { label: 'Awaiting AI',      variant: 'default'  },
  'ai-evaluated':     { label: 'AI evaluated',     variant: 'info'     },
  'teacher-reviewed': { label: 'Reviewed',         variant: 'warning'  },
  published:          { label: 'Published',        variant: 'success'  },
};

export function SubmissionReviewPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const { useSubmissionById } = useSubmission();
  const { evaluate } = useAIEval();
  const { reviewSubmission, publishOne } = useReview();

  const { data: submission, isLoading } = useSubmissionById(submissionId);
  const [pendingOverrides, setPendingOverrides] = useState({});
  const [teacherNote, setTeacherNote] = useState('');
  const [showPublish, setShowPublish] = useState(false);

  const exam    = submission?.exam;
  const student = submission?.student;

  const questionMap = new Map(
    (exam?.questions ?? []).map((q) => [q._id?.toString(), q])
  );

  const subjectiveAnswers = (submission?.answers ?? []).filter(
    (a) => a.questionType === 'subjective'
  );
  const mcqAnswers = (submission?.answers ?? []).filter(
    (a) => a.questionType === 'mcq'
  );

  const handleAnswerUpdate = useCallback((questionId, updates) => {
    setPendingOverrides((prev) => ({
      ...prev,
      [questionId]: { ...(prev[questionId] ?? {}), ...updates },
    }));
  }, []);

  const handleSaveReview = async () => {
    const answers = Object.entries(pendingOverrides).map(([questionId, data]) => ({
      questionId,
      ...data,
    }));
    await reviewSubmission.mutateAsync({
      submissionId,
      data: { answers, teacherNote },
    });
    setPendingOverrides({});
  };

  const handlePublish = async () => {
    // Save any pending overrides first
    if (Object.keys(pendingOverrides).length > 0) await handleSaveReview();
    await publishOne.mutateAsync(submissionId);
    setShowPublish(false);
    navigate(-1);
  };

  if (isLoading) return <LoadingState />;
  if (!submission) return (
    <div className="text-center py-16">
      <p className="text-[var(--text-2)]">Submission not found.</p>
    </div>
  );

  const status      = STATUS_LABEL[submission.status] ?? STATUS_LABEL['submitted'];
  const hasPending  = Object.keys(pendingOverrides).length > 0;
  const canPublish  = ['ai-evaluated', 'teacher-reviewed'].includes(submission.status);
  const needsAI     = submission.status === 'submitted' && subjectiveAnswers.length > 0;

  // Compute live totals
  const mcqTotal = mcqAnswers.reduce((s, a) => s + (a.marksAwarded ?? 0), 0);
  const subjTotal = subjectiveAnswers.reduce((s, a) => {
    const override = pendingOverrides[a.questionId]?.marksAwarded;
    return s + (override != null ? override : (a.marksAwarded ?? 0));
  }, 0);
  const liveTotal = mcqTotal + subjTotal;
  const livePct   = exam?.totalMarks > 0 ? Math.round((liveTotal / exam.totalMarks) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5 fade-up">
      {/* Back */}
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft size={14} /> Back
      </Button>

      {/* Header */}
      <div className="card p-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
          <h1 className="text-lg font-semibold text-[var(--text)]">{exam?.title}</h1>
          <p className="text-sm text-[var(--text-2)] mt-0.5">{exam?.subject}</p>

          {student && (
            <div className="flex items-center gap-2 mt-3 text-xs text-[var(--text-2)]">
              <User size={12} />
              <span className="font-medium text-[var(--text)]">{student.name}</span>
              {student.rollNumber && <span>· {student.rollNumber}</span>}
              {student.department && <span>· {student.department}</span>}
            </div>
          )}
        </div>

        {/* Live score panel */}
        <div className="text-right shrink-0">
          <p className="text-3xl font-bold text-[var(--text)] tabular-nums">
            {liveTotal}
            <span className="text-base font-normal text-[var(--text-3)]"> / {exam?.totalMarks}</span>
          </p>
          <p className="text-sm text-[var(--text-2)]">{livePct}%</p>
          <p className={clsx(
            'text-xs mt-1 font-medium',
            liveTotal >= (exam?.passingMarks ?? 0) ? 'text-emerald-400' : 'text-red-400'
          )}>
            {liveTotal >= (exam?.passingMarks ?? 0) ? 'Pass' : 'Fail'} · min {exam?.passingMarks}
          </p>
        </div>
      </div>

      {/* Run AI banner */}
      {needsAI && (
        <div className="flex items-center justify-between gap-4 bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Bot size={16} className="text-amber-400 shrink-0" />
            <p className="text-sm text-[var(--text-2)]">
              AI evaluation hasn't run yet. Run it to get suggested marks for subjective answers.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => evaluate.mutate(submissionId)}
            loading={evaluate.isPending}
          >
            <Zap size={13} /> Run AI
          </Button>
        </div>
      )}

      {/* MCQ summary */}
      {mcqAnswers.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-[var(--text)] mb-3">
            MCQ — auto graded
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Correct',   value: mcqAnswers.filter((a) => a.isCorrect).length,  color: 'text-emerald-400' },
              { label: 'Incorrect', value: mcqAnswers.filter((a) => !a.isCorrect).length, color: 'text-red-400' },
              { label: 'MCQ marks', value: mcqTotal,                                       color: 'text-brand-400' },
              { label: 'Max MCQ',   value: mcqAnswers.reduce((s, a) => {
                const q = questionMap.get(a.questionId?.toString());
                return s + (q?.marks ?? 0);
              }, 0), color: 'text-[var(--text-2)]' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/[0.03] rounded-xl p-3 text-center">
                <p className={clsx('text-xl font-bold', color)}>{value}</p>
                <p className="text-xs text-[var(--text-3)] mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subjective answers */}
      {subjectiveAnswers.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Subjective answers — {subjectiveAnswers.length} question{subjectiveAnswers.length !== 1 ? 's' : ''}
          </h2>
          {subjectiveAnswers.map((answer, i) => {
            const question = questionMap.get(answer.questionId?.toString());
            // Merge pending overrides into answer for display
            const merged = { ...answer, ...(pendingOverrides[answer.questionId] ?? {}) };
            return (
              <SubjectiveReviewCard
                key={answer.questionId}
                answer={merged}
                question={question}
                index={i}
                onUpdate={handleAnswerUpdate}
              />
            );
          })}
        </div>
      )}

      {/* Teacher overall note */}
      <div className="card p-5 space-y-3">
        <label className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          Overall teacher note (visible to student)
        </label>
        <textarea
          value={teacherNote || submission.teacherNote || ''}
          onChange={(e) => setTeacherNote(e.target.value)}
          rows={3}
          placeholder="General feedback for the student (optional)…"
          className="input-base resize-none text-sm w-full"
        />
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between gap-4 sticky bottom-4 bg-[var(--surface)] border border-white/[0.1] rounded-2xl px-5 py-3 shadow-2xl">
        <p className="text-sm text-[var(--text-2)]">
          {hasPending
            ? <span className="text-amber-400">Unsaved changes</span>
            : submission.status === 'teacher-reviewed'
              ? <span className="text-emerald-400 flex items-center gap-1"><CheckCircle size={13} /> All changes saved</span>
              : <span>Review answers and save</span>
          }
        </p>
        <div className="flex gap-3">
          {(subjectiveAnswers.length > 0 || hasPending) && (
            <Button
              variant="ghost"
              onClick={handleSaveReview}
              loading={reviewSubmission.isPending}
              disabled={!hasPending && submission.status === 'teacher-reviewed'}
            >
              Save review
            </Button>
          )}
          {canPublish && (
            <Button onClick={() => setShowPublish(true)}>
              <Send size={14} /> Publish result
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showPublish}
        onClose={() => setShowPublish(false)}
        onConfirm={handlePublish}
        loading={publishOne.isPending || reviewSubmission.isPending}
        title="Publish result"
        message={`This will make the result visible to ${student?.name ?? 'the student'}. Final score: ${liveTotal} / ${exam?.totalMarks} (${livePct}%). This cannot be undone.`}
        confirmLabel="Publish"
        variant="primary"
      />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="max-w-4xl mx-auto space-y-4 fade-up">
      {[120, 200, 300, 300].map((h, i) => (
        <div key={i} className="card p-5 animate-pulse">
          <div style={{ height: h }} className="bg-white/5 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
