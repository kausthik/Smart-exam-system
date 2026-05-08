import { useCallback, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Send, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { useExamSessionStore } from '@/store/examSession.store';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { useAutoSave } from '@/hooks/ui/useAutoSave';
import { ExamTimer } from '@/components/shared/ExamTimer';
import { QuestionNav } from '@/components/shared/QuestionNav';
import { MCQQuestion } from '@/components/shared/MCQQuestion';
import { SubjectiveQuestion } from '@/components/shared/SubjectiveQuestion';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export function ExamTakingPage() {
  const navigate = useNavigate();
  const {
    submissionId, examData, answers, startedAt,
    currentIndex, isSubmitted,
    setAnswer, setCurrentIndex, markSubmitted, reset,
  } = useExamSessionStore();

  const { saveDraft, submitExam } = useSubmission();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);

  // Redirect if no active session
  useEffect(() => {
    if (!submissionId || !examData) navigate('/student/exams', { replace: true });
  }, [submissionId, examData, navigate]);

  // Redirect if already submitted
  useEffect(() => {
    if (isSubmitted) navigate('/student/results', { replace: true });
  }, [isSubmitted, navigate]);

  // Block back navigation during exam
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  /* ── Auto-save every 30s ── */
const buildAnswerPayload = useCallback(() => {
  if (!examData) return [];

  return examData.questions.map((q) => {
    const ans = answers[q._id] ?? {};

    if (q.type === 'mcq') {
      return {
        questionId: q._id,
        questionType: q.type,
        selectedOptionIndex: ans.selectedOptionIndex,
      };
    }

    return {
      questionId: q._id,
      questionType: q.type,
      answerText: ans.answerText ?? '',
    };
  });
}, [examData, answers]);

  useAutoSave({
    data:     answers,
    saveFn:   () => saveDraft.mutate({ id: submissionId, answers: buildAnswerPayload() }),
    intervalMs: 30_000,
    paused:   showSubmitModal || timeExpired || isSubmitted,
  });

  if (!examData || !submissionId) return null;

  const questions    = examData.questions ?? [];
  const currentQ     = questions[currentIndex];
  const currentAns   = answers[currentQ?._id] ?? {};
  const answeredCount = questions.filter((q) => {
    const a = answers[q._id];
    return q.type === 'mcq'
      ? a?.selectedOptionIndex != null
      : (a?.answerText ?? '').trim().length > 0;
  }).length;

  /* ── Answer setters ── */
  const setMCQAnswer = (optionIndex) =>
    setAnswer(currentQ._id, { selectedOptionIndex: optionIndex });

  const setSubjectiveAnswer = (text) =>
    setAnswer(currentQ._id, { answerText: text });

  /* ── Navigation ── */
  const goTo     = (i) => setCurrentIndex(Math.max(0, Math.min(questions.length - 1, i)));
  const goPrev   = () => goTo(currentIndex - 1);
  const goNext   = () => goTo(currentIndex + 1);

  /* ── Submit ── */
  const handleSubmit = async () => {
    const payload = buildAnswerPayload();
    await submitExam.mutateAsync({ id: submissionId, answers: payload });
    markSubmitted();
    reset();
    navigate('/student/results');
  };

  const handleTimeExpire = useCallback(() => {
    setTimeExpired(true);
    // Auto-submit on expire
    const payload = buildAnswerPayload();
    submitExam.mutate(
      { id: submissionId, answers: payload },
      {
        onSettled: () => {
          markSubmitted();
          reset();
          navigate('/student/results');
        },
      }
    );
  }, [buildAnswerPayload, submitExam, submissionId, markSubmitted, reset, navigate]);

  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 bg-[var(--surface)] border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Exam info */}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--text)] truncate">{examData.title}</p>
            <p className="text-xs text-[var(--text-2)]">{examData.subject} · {questions.length} questions</p>
          </div>

          {/* Timer + submit */}
          <div className="flex items-center gap-3 shrink-0">
            {timeExpired ? (
              <span className="text-xs font-medium text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg">
                Time's up — submitting…
              </span>
            ) : (
              <ExamTimer
                durationMinutes={examData.durationMinutes}
                startedAt={startedAt}
                onExpire={handleTimeExpire}
                paused={showSubmitModal}
              />
            )}
            <Button size="sm" onClick={() => setShowSubmitModal(true)} disabled={timeExpired || submitExam.isPending}>
              <Send size={13} /> Submit
            </Button>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex gap-6">

        {/* Main question area */}
        <main className="flex-1 min-w-0 space-y-5">

          {/* Question header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--text-3)]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className={clsx(
                'text-xs font-medium px-2 py-0.5 rounded-md',
                currentQ?.type === 'mcq'
                  ? 'bg-brand-500/10 text-brand-400'
                  : 'bg-amber-500/10 text-amber-400'
              )}>
                {currentQ?.type === 'mcq' ? 'MCQ' : 'Subjective'}
              </span>
              <span className="text-xs text-[var(--text-3)]">{currentQ?.marks} mark{currentQ?.marks !== 1 ? 's' : ''}</span>
            </div>

            {/* Progress bar */}
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-300"
                  style={{ width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%` }}
                />
              </div>
              <span className="text-xs text-[var(--text-3)]">{answeredCount}/{questions.length}</span>
            </div>
          </div>

          {/* Question text */}
          <div className="card p-6">
            <p className="text-base text-[var(--text)] leading-relaxed mb-6">{currentQ?.text}</p>

            {currentQ?.type === 'mcq' ? (
              <MCQQuestion
                question={currentQ}
                selectedIndex={currentAns.selectedOptionIndex ?? null}
                onChange={setMCQAnswer}
              />
            ) : (
              <SubjectiveQuestion
                question={currentQ}
                answerText={currentAns.answerText ?? ''}
                onChange={setSubjectiveAnswer}
              />
            )}
          </div>

          {/* Prev / Next */}
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={goPrev} disabled={currentIndex === 0}>
              <ChevronLeft size={15} /> Previous
            </Button>
            {currentIndex < questions.length - 1 ? (
              <Button variant="ghost" onClick={goNext}>
                Next <ChevronRight size={15} />
              </Button>
            ) : (
              <Button onClick={() => setShowSubmitModal(true)}>
                <Send size={14} /> Review & Submit
              </Button>
            )}
          </div>
        </main>

        {/* Sidebar — question navigator */}
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="sticky top-24 card p-4">
            <QuestionNav
              questions={questions}
              answers={answers}
              currentIndex={currentIndex}
              onJump={goTo}
            />
          </div>
        </aside>
      </div>

      {/* ── Submit confirmation modal ── */}
      <Modal
        open={showSubmitModal}
        onClose={() => !submitExam.isPending && setShowSubmitModal(false)}
        title="Submit exam"
        size="sm"
      >
        <div className="space-y-4">
          {unansweredCount > 0 && (
            <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5">
              <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-300">
                You have <strong>{unansweredCount} unanswered question{unansweredCount !== 1 ? 's' : ''}</strong>.
                Unanswered questions receive 0 marks.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-white/5 rounded-xl p-3 text-center">
              <p className="text-2xl font-semibold text-[var(--text)]">{answeredCount}</p>
              <p className="text-xs text-[var(--text-2)] mt-0.5">Answered</p>
            </div>
            <div className="bg-white/5 rounded-xl p-3 text-center">
              <p className="text-2xl font-semibold text-[var(--text)]">{unansweredCount}</p>
              <p className="text-xs text-[var(--text-2)] mt-0.5">Unanswered</p>
            </div>
          </div>

          <p className="text-sm text-[var(--text-2)]">
            Once submitted, you cannot change your answers.
          </p>

          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowSubmitModal(false)} disabled={submitExam.isPending}>
              Go back
            </Button>
            <Button onClick={handleSubmit} loading={submitExam.isPending}>
              <Send size={14} /> Confirm submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
