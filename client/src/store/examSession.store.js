import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * examSession store — keeps live exam state across page refreshes.
 * Cleared on submit or explicit reset.
 */
export const useExamSessionStore = create(
  persist(
    (set, get) => ({
      submissionId: null,
      examId:       null,
      examData:     null,       // full exam object (questions etc)
      answers:      {},         // { [questionId]: { selectedOptionIndex?, answerText? } }
      startedAt:    null,
      currentIndex: 0,
      isSubmitted:  false,

      init: (submissionId, examId, examData, startedAt) =>
        set({ submissionId, examId, examData, startedAt, answers: {}, currentIndex: 0, isSubmitted: false }),

      /** Resume from existing submission (already has answers) */
      resume: (submission, examData) =>
        set({
          submissionId: submission._id,
          examId:       submission.exam._id ?? submission.exam,
          examData,
          startedAt:    new Date(submission.startedAt).getTime(),
          answers:      Object.fromEntries(
            (submission.answers ?? []).map((a) => [
              a.questionId,
              a.questionType === 'mcq'
                ? { selectedOptionIndex: a.selectedOptionIndex }
                : { answerText: a.answerText ?? '' },
            ])
          ),
          currentIndex: 0,
          isSubmitted: false,
        }),

      setAnswer: (questionId, value) =>
        set((s) => ({ answers: { ...s.answers, [questionId]: value } })),

      setCurrentIndex: (i) => set({ currentIndex: i }),

      markSubmitted: () => set({ isSubmitted: true }),

      /** Clear everything after submit */
      reset: () =>
        set({
          submissionId: null, examId: null, examData: null,
          answers: {}, startedAt: null, currentIndex: 0, isSubmitted: false,
        }),

      /** Seconds elapsed since exam started */
      secondsElapsed: () => {
        const { startedAt } = get();
        if (!startedAt) return 0;
        return Math.floor((Date.now() - startedAt) / 1000);
      },
    }),
    {
      name: 'ef_exam_session',
      partialize: (s) => ({
        submissionId: s.submissionId,
        examId:       s.examId,
        examData:     s.examData,
        answers:      s.answers,
        startedAt:    s.startedAt,
        currentIndex: s.currentIndex,
        isSubmitted:  s.isSubmitted,
      }),
    }
  )
);
