import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useExam } from '@/hooks/feature/useExam';
import { ExamBuilderForm } from '@/components/forms/ExamBuilderForm';
import { Button } from '@/components/ui/Button';

export function CreateExamPage() {
  const navigate = useNavigate();
  const { createExam } = useExam();

  const handleSubmit = async (payload) => {
    await createExam.mutateAsync(payload);
    navigate('/teacher/exams');
  };

  const handleSaveDraft = async (payload) => {
    await createExam.mutateAsync({ ...payload, status: 'draft' });
    navigate('/teacher/exams');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 fade-up">
      {/* Back nav */}
      <Button variant="ghost" size="sm" onClick={() => navigate('/teacher/exams')}>
        <ArrowLeft size={14} /> Back to exams
      </Button>

      <div>
        <h1 className="text-xl font-semibold text-[var(--text)]">Create new exam</h1>
        <p className="text-sm text-[var(--text-2)] mt-0.5">
          Add questions, configure settings, then publish when ready.
        </p>
      </div>

      <ExamBuilderForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        submitting={createExam.isPending}
      />
    </div>
  );
}
