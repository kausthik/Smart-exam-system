import api from '@/api/axios';

/**
 * Teacher review HTTP calls.
 * Only called from hooks/feature/useReview.js
 */
export const reviewService = {
  reviewSubmission: (submissionId, data) => api.post(`/review/${submissionId}`, data),
  publishOne:       (submissionId)       => api.post(`/review/${submissionId}/publish`),
  publishAll:       (examId)             => api.post(`/review/exam/${examId}/publish-all`),
};
