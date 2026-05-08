import api from '@/api/axios';

/**
 * All exam-related HTTP calls.
 * Never import this directly in components — use hooks/feature/useExam.js
 */
export const examService = {
  getMyExams:  (params)   => api.get('/exams/my', { params }),
  getStats:    ()         => api.get('/exams/stats'),
  create:      (data)     => api.post('/exams', data),
  update:      (id, data) => api.put(`/exams/${id}`, data),
  remove:      (id)       => api.delete(`/exams/${id}`),
  publish:     (id)       => api.patch(`/exams/${id}/publish`),

  getPublished: ()        => api.get('/exams/published'),

  getById:     (id)       => api.get(`/exams/${id}`),

  getAll:      (params)   => api.get('/exams', { params }),
};