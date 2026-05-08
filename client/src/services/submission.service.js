import api from '@/api/axios';

/**
 * All submission-related HTTP calls.
 * Never import directly in components — use hooks/feature/useSubmission.js
 */
export const submissionService = {
  // Student
  start:              (examId)          => api.post('/submissions/start', { examId }),
  saveDraft:          (id, answers)     => api.put(`/submissions/${id}/draft`, { answers }),
  submit:             (id, answers)     => api.put(`/submissions/${id}/submit`, { answers }),
  getMySubmissions:   ()                => api.get('/submissions/mine'),
  getMyExamSubmission:(examId)          => api.get(`/submissions/exam/${examId}/mine`),

  // Shared
  getById:            (id)              => api.get(`/submissions/${id}`),

  // Teacher
  getExamSubmissions: (examId)          => api.get(`/submissions/exam/${examId}`),
};
