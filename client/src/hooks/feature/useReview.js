import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { reviewService } from '@/services/review.service';
import { queryKeys } from '@/api/queryKeys';

export function useReview() {
  const qc = useQueryClient();

  const reviewSubmission = useMutation({
    mutationFn: ({ submissionId, data }) => reviewService.reviewSubmission(submissionId, data),
    onSuccess: (res, { submissionId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.submissions.detail(submissionId) });
      qc.invalidateQueries({ queryKey: queryKeys.submissions.all() });
      toast.success('Review saved');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Failed to save review'),
  });

  const publishOne = useMutation({
    mutationFn: (submissionId) => reviewService.publishOne(submissionId),
    onSuccess: (_, submissionId) => {
      qc.invalidateQueries({ queryKey: queryKeys.submissions.detail(submissionId) });
      qc.invalidateQueries({ queryKey: queryKeys.submissions.all() });
      toast.success('Result published to student');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Publish failed'),
  });

  const publishAll = useMutation({
    mutationFn: (examId) => reviewService.publishAll(examId),
    onSuccess: (res, examId) => {
      qc.invalidateQueries({ queryKey: queryKeys.submissions.byExam(examId) });
      toast.success(`Published ${res.data.published} results`);
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Publish all failed'),
  });

  return { reviewSubmission, publishOne, publishAll };
}
