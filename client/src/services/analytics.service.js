import api from '@/api/axios';

export const analyticsService = {
  getTeacher:  ()               => api.get('/analytics/teacher'),
  getStudent:  ()               => api.get('/analytics/student'),
  getAdmin:    ()               => api.get('/analytics/admin'),
  getResult:   (submissionId)   => api.get(`/analytics/result/${submissionId}`),
};
