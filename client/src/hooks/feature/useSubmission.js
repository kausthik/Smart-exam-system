import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { submissionService } from '@/services/submission.service';
import { queryKeys } from '@/api/queryKeys';

/**
 * useSubmission — all submission data + mutations.
 * Components never call submissionService directly.
 */
export function useSubmission() {
  const qc = useQueryClient();

  /* ── Queries ── */

  const useMySubmissions = () =>
    useQuery({
      queryKey: queryKeys.submissions.all(),
      queryFn:  () => submissionService.getMySubmissions().then((r) => r.data.submissions),
    });

  const useMyExamSubmission = (examId) =>
    useQuery({
      queryKey: queryKeys.submissions.byExam(examId),
      queryFn:  () => submissionService.getMyExamSubmission(examId).then((r) => r.data.submission),
      enabled:  !!examId,
    });

  const useSubmissionById = (id) =>
    useQuery({
      queryKey: queryKeys.submissions.detail(id),
      queryFn:  () => submissionService.getById(id).then((r) => r.data.submission),
      enabled:  !!id,
    });

  const useExamSubmissions = (examId) =>
    useQuery({
      queryKey: queryKeys.submissions.byExam(examId),
      queryFn:  () => submissionService.getExamSubmissions(examId).then((r) => r.data.submissions),
      enabled:  !!examId,
    });

  /* ── Mutations ── */

  const startExam = useMutation({
    mutationFn: (examId) => submissionService.start(examId),
    onError: (e) => toast.error(e.response?.data?.message ?? 'Could not start exam'),
  });

  const saveDraft = useMutation({
    mutationFn: ({ id, answers }) => submissionService.saveDraft(id, answers),
    // Silent — auto-save should not toast
  });

  const submitExam = useMutation({
    mutationFn: ({ id, answers }) => submissionService.submit(id, answers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.submissions.all() });
      toast.success('Exam submitted!');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Submission failed'),
  });

  return {
    useMySubmissions,
    useMyExamSubmission,
    useSubmissionById,
    useExamSubmissions,
    startExam,
    saveDraft,
    submitExam,
  };
}
