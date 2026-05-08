import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useExam } from '@/hooks/feature/useExam';
import { ExamBuilderForm } from '@/components/forms/ExamBuilderForm';
import { Button } from '@/components/ui/Button';

export function EditExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { useExamById, updateExam } = useExam();
  const { data: exam, isLoading, isError } = useExamById(id);

  const handleSubmit = async (payload) => {
    await updateExam.mutateAsync({ id, data: payload });
    navigate('/teacher/exams');
  };

  const handleSaveDraft = async (payload) => {
    await updateExam.mutateAsync({ id, data: { ...payload, status: 'draft' } });
    navigate('/teacher/exams');
  };

  if (isLoading) return <LoadingState />;
  if (isError || !exam) return (
    <div className="text-center py-16">
      <p className="text-[var(--text-2)] text-sm">Exam not found.</p>
      <Button variant="ghost" className="mt-4" onClick={() => navigate('/teacher/exams')}>
        <ArrowLeft size={14} /> Back
      </Button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5 fade-up">
      <Button variant="ghost" size="sm" onClick={() => navigate('/teacher/exams')}>
        <ArrowLeft size={14} /> Back to exams
      </Button>

      <div>
        <h1 className="text-xl font-semibold text-[var(--text)]">Edit exam</h1>
        <p className="text-sm text-[var(--text-2)] mt-0.5">{exam.title}</p>
      </div>

      <ExamBuilderForm
        initialData={exam}
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        submitting={updateExam.isPending}
      />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="max-w-4xl mx-auto space-y-4 fade-up">
      {[200, 160, 320].map((h, i) => (
        <div key={i} className="card p-6 animate-pulse">
          <div className="h-4 bg-white/5 rounded w-1/4 mb-4" />
          <div style={{ height: h }} className="bg-white/5 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
