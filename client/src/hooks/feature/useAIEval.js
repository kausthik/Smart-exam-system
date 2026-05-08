import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { aiService } from '@/services/ai.service';
import { queryKeys } from '@/api/queryKeys';

export function useAIEval() {
  const qc = useQueryClient();

  const useEvalStatus = (examId) =>
    useQuery({
      queryKey: ['ai-status', examId],
      queryFn:  () => aiService.getStatus(examId).then((r) => r.data.status),
      enabled:  !!examId,
      refetchInterval: (data) => {
        // Auto-refetch while there are still submitted (unevaluated) answers
        return data?.submitted > 0 ? 5000 : false;
      },
    });

  const evaluate = useMutation({
    mutationFn: (submissionId) => aiService.evaluate(submissionId),
    onSuccess: (_, submissionId) => {
      qc.invalidateQueries({ queryKey: queryKeys.submissions.detail(submissionId) });
      qc.invalidateQueries({ queryKey: queryKeys.submissions.all() });
      toast.success('AI evaluation complete');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'AI evaluation failed'),
  });

  const batchEvaluate = useMutation({
    mutationFn: (examId) => aiService.batchEvaluate(examId),
    onSuccess: (res, examId) => {
      const { success, failed } = res.data.results;
      qc.invalidateQueries({ queryKey: ['ai-status', examId] });
      qc.invalidateQueries({ queryKey: queryKeys.submissions.byExam(examId) });
      if (failed === 0) toast.success(`AI evaluated ${success} submission${success !== 1 ? 's' : ''}`);
      else toast(`AI evaluated ${success}, failed ${failed}`, { icon: '⚠️' });
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Batch evaluation failed'),
  });

  return { useEvalStatus, evaluate, batchEvaluate };
}
