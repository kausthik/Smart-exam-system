import api from '@/api/axios';

/**
 * AI evaluation HTTP calls.
 * Only called from hooks/feature/useAIEval.js — never from components.
 */
export const aiService = {
  evaluate:      (submissionId) => api.post(`/ai/evaluate/${submissionId}`),
  batchEvaluate: (examId)       => api.post(`/ai/evaluate/batch/${examId}`),
  getStatus:     (examId)       => api.get(`/ai/status/${examId}`),
};
