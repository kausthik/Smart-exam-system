import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Trophy, Clock, BookOpen, Download } from 'lucide-react';
import { useAnalytics } from '@/hooks/feature/useAnalytics';
import { AIScoreBadge } from '@/components/shared/AIScoreBadge';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import clsx from 'clsx';

const GRADE_COLOR = {
  'A+': 'text-emerald-400', A: 'text-emerald-400',
  B: 'text-blue-400', C: 'text-amber-400',
  D: 'text-orange-400', F: 'text-red-400',
};

export function ResultCardPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const { useResultCard } = useAnalytics();
  const { data, isLoading, isError } = useResultCard(submissionId);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !data) return (
    <div className="text-center py-16">
      <p className="text-[var(--text-2)]">Result not found or not yet published.</p>
      <Button variant="ghost" className="mt-4" onClick={() => navigate('/student/results')}>
        <ArrowLeft size={14} /> Back to results
      </Button>
    </div>
  );

  const { student, exam, result, answers } = data;
  const mcqAnswers  = answers.filter((a) => a.questionType === 'mcq');
  const subjAnswers = answers.filter((a) => a.questionType === 'subjective');

  return (
    <div className="max-w-3xl mx-auto space-y-5 fade-up pb-12">
      <Button variant="ghost" size="sm" onClick={() => navigate('/student/results')}>
        <ArrowLeft size={14} /> Back to results
      </Button>

      {/* ── Result hero card ── */}
      <div className="card p-8 text-center relative overflow-hidden">
        {/* Background glow */}
        <div className={clsx(
          'absolute inset-0 opacity-5',
          result.isPassed ? 'bg-emerald-500' : 'bg-red-500'
        )} />

        <div className="relative">
          <div className={clsx(
            'w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4',
            result.isPassed ? 'bg-emerald-500/15' : 'bg-red-500/15'
          )}>
            {result.isPassed
              ? <Trophy size={28} className="text-emerald-400" />
              : <XCircle  size={28} className="text-red-400"   />
            }
          </div>

          <p className={clsx('text-6xl font-bold font-display mb-1', GRADE_COLOR[result.grade] ?? 'text-[var(--text)]')}>
            {result.grade}
          </p>
          <p className="text-2xl font-semibold text-[var(--text)]">{result.percentage}%</p>
          <p className="text-sm text-[var(--text-2)] mt-1">
            {result.totalScore} / {exam.totalMarks} marks
          </p>

          <div className={clsx(
            'inline-flex items-center gap-2 mt-4 px-4 py-1.5 rounded-xl text-sm font-medium',
            result.isPassed
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-red-500/15 text-red-400'
          )}>
            {result.isPassed ? <CheckCircle size={14} /> : <XCircle size={14} />}
            {result.isPassed ? 'Passed' : 'Failed'} · Min {exam.passingMarks} marks
          </div>
        </div>
      </div>

      {/* ── Exam info strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: BookOpen, label: 'Exam',     value: exam.title    },
          { icon: BookOpen, label: 'Subject',  value: exam.subject  },
          { icon: Clock,    label: 'Time taken', value: result.timeTakenMinutes ? `${result.timeTakenMinutes}m` : '—' },
          { icon: Clock,    label: 'Submitted', value: result.submittedAt ? new Date(result.submittedAt).toLocaleDateString() : '—' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-xs text-[var(--text-3)] mb-1">{label}</p>
            <p className="text-sm font-semibold text-[var(--text)] truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* MCQ score summary */}
      {mcqAnswers.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-[var(--text)] mb-4">
            MCQ — {mcqAnswers.filter((a) => a.isCorrect).length} / {mcqAnswers.length} correct
          </h2>
          <div className="space-y-2">
            {mcqAnswers.map((a, i) => (
              <div key={i} className={clsx(
                'flex items-start gap-3 p-3 rounded-xl border text-sm',
                a.isCorrect
                  ? 'bg-emerald-500/5 border-emerald-500/20'
                  : 'bg-red-500/5 border-red-500/20'
              )}>
                <span className={clsx(
                  'w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                  a.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                )}>
                  {a.isCorrect ? <CheckCircle size={12} /> : <XCircle size={12} />}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--text)] leading-snug">{a.questionText}</p>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {a.options.map((opt, oi) => (
                      <span key={oi} className={clsx(
                        'text-xs px-2 py-0.5 rounded-md',
                        oi === a.selectedOptionIndex && oi === a.correctOptionIndex && 'bg-emerald-500/20 text-emerald-400',
                        oi === a.selectedOptionIndex && oi !== a.correctOptionIndex && 'bg-red-500/20 text-red-400',
                        oi === a.correctOptionIndex  && oi !== a.selectedOptionIndex && 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
                        oi !== a.selectedOptionIndex && oi !== a.correctOptionIndex && 'bg-white/5 text-[var(--text-3)]'
                      )}>
                        {opt}
                        {oi === a.correctOptionIndex && ' ✓'}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[var(--text)] shrink-0">
                  {a.marksAwarded} / {a.marks}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subjective answers */}
      {subjAnswers.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Subjective answers
          </h2>
          {subjAnswers.map((a, i) => (
            <div key={i} className="card p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm font-medium text-[var(--text)]">{a.questionText}</p>
                <span className="text-sm font-bold text-brand-400 shrink-0">
                  {a.marksAwarded} / {a.marks}
                </span>
              </div>

              <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3">
                <p className="text-xs text-[var(--text-3)] mb-1">Your answer</p>
                <p className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-wrap">
                  {a.answerText?.trim() || <em className="text-[var(--text-3)]">No answer written</em>}
                </p>
              </div>

              {(a.aiComment || a.teacherComment) && (
                <div className="bg-brand-500/5 border border-brand-500/15 rounded-xl p-4 space-y-3">
                  <p className="text-xs font-medium text-brand-400 uppercase tracking-wide">Feedback</p>
                  {a.aiComment && (
                    <p className="text-sm text-[var(--text-2)] leading-relaxed">{a.aiComment}</p>
                  )}
                  {a.teacherComment && a.teacherComment !== a.aiComment && (
                    <p className="text-sm text-amber-300 leading-relaxed">
                      <span className="text-xs text-[var(--text-3)] mr-1">Teacher:</span>
                      {a.teacherComment}
                    </p>
                  )}
                  {(a.aiGrammarScore != null || a.aiConceptScore != null) && (
                    <div className="pt-2 border-t border-white/[0.06]">
                      <AIScoreBadge grammarScore={a.aiGrammarScore} conceptScore={a.aiConceptScore} />
                    </div>
                  )}
                  {a.aiKeywordsMatched?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-xs text-[var(--text-3)]">Keywords matched:</span>
                      {a.aiKeywordsMatched.map((kw) => (
                        <span key={kw} className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-md">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Teacher note */}
      {result.teacherNote && (
        <div className="card p-5">
          <p className="text-xs text-[var(--text-3)] uppercase tracking-wide mb-2">Teacher's note</p>
          <p className="text-sm text-[var(--text-2)] leading-relaxed italic">"{result.teacherNote}"</p>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-4 fade-up">
      {[200, 80, 300, 250].map((h, i) => (
        <div key={i} className="card p-5 animate-pulse">
          <div style={{ height: h }} className="bg-white/5 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
