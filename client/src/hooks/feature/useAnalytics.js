import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics.service';

export function useAnalytics() {
  const useTeacherAnalytics = () =>
    useQuery({
      queryKey: ['analytics', 'teacher'],
      queryFn:  () => analyticsService.getTeacher().then((r) => r.data),
      staleTime: 1000 * 60 * 2,
    });

  const useStudentAnalytics = () =>
    useQuery({
      queryKey: ['analytics', 'student'],
      queryFn:  () => analyticsService.getStudent().then((r) => r.data),
      staleTime: 1000 * 60 * 2,
    });

  const useAdminAnalytics = () =>
    useQuery({
      queryKey: ['analytics', 'admin'],
      queryFn:  () => analyticsService.getAdmin().then((r) => r.data),
      staleTime: 1000 * 60,
    });

  const useResultCard = (submissionId) =>
    useQuery({
      queryKey: ['result', submissionId],
      queryFn:  () => analyticsService.getResult(submissionId).then((r) => r.data),
      enabled:  !!submissionId,
      staleTime: Infinity, // published results never change
    });

  return { useTeacherAnalytics, useStudentAnalytics, useAdminAnalytics, useResultCard };
}
