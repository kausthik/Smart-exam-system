/**
 * Centralised query key factory.
 * Import these instead of writing string arrays inline —
 * avoids typos and makes invalidation predictable.
 */
export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'],
  },
  exams: {
    all:    (filters) => ['exams', filters ?? {}],
    detail: (id)      => ['exams', id],
  },
  submissions: {
    all:    (filters) => ['submissions', filters ?? {}],
    detail: (id)      => ['submissions', id],
    byExam: (examId)  => ['submissions', 'exam', examId],
  },
  users: {
    all: (filters) => ['users', filters ?? {}],
  },
};
