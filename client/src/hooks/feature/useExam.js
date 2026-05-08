import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { examService } from '@/services/exam.service';
import { queryKeys } from '@/api/queryKeys';

/**
 * useExam — all exam data + mutations for teacher views.
 * Components never call examService directly.
 */
export function useExam() {
  const qc = useQueryClient();

  /* ── Queries ── */
  const useMyExams = (params) =>
    useQuery({
      queryKey: queryKeys.exams.all(params),
      queryFn: () => examService.getMyExams(params).then((r) => r.data),
    });

  const useExamById = (id) =>
    useQuery({
      queryKey: queryKeys.exams.detail(id),
      queryFn: () => examService.getById(id).then((r) => r.data.exam),
      enabled: !!id,
    });

  const useExamStats = () =>
    useQuery({
      queryKey: ['exam-stats'],
      queryFn: () => examService.getStats().then((r) => r.data.stats),
    });

  /* ── Mutations ── */
  const createExam = useMutation({
    mutationFn: (data) => examService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.exams.all() });
      qc.invalidateQueries({ queryKey: ['exam-stats'] });
      toast.success('Exam created!');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed to create exam'),
  });

  const updateExam = useMutation({
    mutationFn: ({ id, data }) => examService.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.exams.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.exams.all() });
      toast.success('Exam updated!');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed to update exam'),
  });

  const deleteExam = useMutation({
    mutationFn: (id) => examService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.exams.all() });
      qc.invalidateQueries({ queryKey: ['exam-stats'] });
      toast.success('Exam deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed to delete exam'),
  });

  const publishExam = useMutation({
    mutationFn: (id) => examService.publish(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.exams.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.exams.all() });
      qc.invalidateQueries({ queryKey: ['exam-stats'] });
      toast.success('Exam published!');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed to publish'),
  });

  return { useMyExams, useExamById, useExamStats, createExam, updateExam, deleteExam, publishExam };
}
