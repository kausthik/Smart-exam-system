import { useNavigate } from 'react-router-dom';
import { Bot, Users, CheckCircle, Clock, ChevronRight, Zap } from 'lucide-react';
import { useExam } from '@/hooks/feature/useExam';
import { useAIEval } from '@/hooks/feature/useAIEval';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import clsx from 'clsx';

function ExamReviewRow({ exam, onBatchEval, batchLoading }) {
  const navigate = useNavigate();
  const { useEvalStatus } = useAIEval();
  const { data: status } = useEvalStatus(exam._id);
  console.log("status", data);

  const total       = status?.total ?? 0;
  const pending     = status?.submitted ?? 0;
  const aiDone      = status?.aiEvaluated ?? 0;
  const reviewed    = status?.teacherReviewed ?? 0;
  const published   = status?.published ?? 0;

  return (
    <div className="card p-5 flex items-center gap-4 hover:border-white/[0.14] transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <p className="text-sm font-semibold text-[var(--text)]">{exam.title}</p>
          <Badge variant="default">{exam.subject}</Badge>
        </div>


        <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-[var(--text-3)]">
          <span className="flex items-center gap-1">
            <Users size={11} /> {total} submitted
          </span>
          {pending > 0 && (
            <span className="flex items-center gap-1 text-amber-400">
              <Clock size={11} /> {pending} awaiting AI
            </span>
          )}
          {aiDone > 0 && (
            <span className="flex items-center gap-1 text-brand-400">
              <Bot size={11} /> {aiDone} AI evaluated
            </span>
          )}
          {reviewed > 0 && (
            <span className="flex items-center gap-1 text-blue-400">
              <CheckCircle size={11} /> {reviewed} reviewed
            </span>
          )}
          {published > 0 && (
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle size={11} /> {published} published
            </span>
          )}
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <div className="mt-3 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${(published / total) * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {pending > 0 && (
          <Button
            variant="ghost" size="sm"
            onClick={() => onBatchEval(exam._id)}
            loading={batchLoading}
          >
            <Zap size={13} /> Run AI ({pending})
          </Button>
        )}
        <Button
          variant="ghost" size="sm"
          onClick={() => navigate(`/teacher/review/${exam._id}`)}
          disabled={total === 0}
        >
          Review <ChevronRight size={13} />
        </Button>
      </div>
    </div>
  );
}

export function TeacherReviewPage() {
  const { useMyExams } = useExam();
  const { batchEvaluate } = useAIEval();
  const { data, isLoading } = useMyExams({ status: 'active,completed,published' });

  // Get exams that have submissions
  const exams = data?.exams ?? [];

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        title="Review Dashboard"
        subtitle="AI evaluates answers — you have the final say"
      />

      <div className="flex items-start gap-4 bg-brand-500/5 border border-brand-500/15 rounded-xl p-4">
        <Bot size={18} className="text-brand-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-[var(--text)]">How it works</p>
          <p className="text-sm text-[var(--text-2)] mt-0.5">
            Run AI evaluation on submitted exams. The AI analyses each subjective answer against the model answer and keywords, then suggests marks and comments. You review, adjust if needed, and publish to students.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex gap-4">
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/5 rounded w-1/3" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : exams.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No exams to review"
          description="Publish exams and wait for student submissions to appear here."
        />
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => (
            <ExamReviewRow
              key={exam._id}
              exam={exam}
              onBatchEval={(id) => batchEvaluate.mutate(id)}
              batchLoading={batchEvaluate.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
