import { useState, useCallback } from 'react';
import { Plus, BookOpen, AlignLeft, Save, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Card, CardHeader } from '@/components/ui/Card';
import { MCQQuestionEditor } from './MCQQuestionEditor';
import { SubjectiveQuestionEditor } from './SubjectiveQuestionEditor';
import { examSchema, validateMCQCorrectOptions } from '@/validators/exam.validator';

const BLANK_MCQ = () => ({
  type: 'mcq',
  text: '',
  marks: 1,
  options: [
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
});

const BLANK_SUBJECTIVE = () => ({
  type: 'subjective',
  text: '',
  marks: 5,
  modelAnswer: '',
  keywords: [],
});

const DEFAULT_FORM = {
  title: '', subject: '', description: '', instructions: '',
  durationMinutes: 60, passingMarks: 0,
  scheduledAt: '', shuffleQuestions: false, showResultImmediately: false,
};

export function ExamBuilderForm({ initialData, onSubmit, onSaveDraft, submitting }) {
  const [form, setForm] = useState(() => initialData
    ? { ...DEFAULT_FORM, ...initialData }
    : DEFAULT_FORM
  );
  const [questions, setQuestions] = useState(initialData?.questions ?? []);
  const [errors, setErrors] = useState({});
  const [questionErrors, setQuestionErrors] = useState({});

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const addQuestion = (type) => {
    setQuestions((qs) => [...qs, type === 'mcq' ? BLANK_MCQ() : BLANK_SUBJECTIVE()]);
  };

  const updateQuestion = useCallback((i, q) => {
    setQuestions((qs) => qs.map((old, idx) => idx === i ? q : old));
    if (questionErrors[`questions.${i}`]) {
      setQuestionErrors((e) => ({ ...e, [`questions.${i}`]: '' }));
    }
  }, [questionErrors]);

  const removeQuestion = (i) => setQuestions((qs) => qs.filter((_, idx) => idx !== i));

  const validate = () => {
    const result = examSchema.safeParse({ ...form, questions });
    let fieldErrors = {};

    if (!result.success) {
      result.error.errors.forEach((e) => {
        fieldErrors[e.path.join('.')] = e.message;
      });
    }

    const mcqErrors = validateMCQCorrectOptions(questions);
    Object.assign(fieldErrors, mcqErrors);

    if (Object.keys(fieldErrors).length > 0) {
      // Separate top-level vs question errors
      const qErrors = {}, fErrors = {};
      Object.entries(fieldErrors).forEach(([k, v]) => {
        if (k.startsWith('questions.')) qErrors[k] = v;
        else fErrors[k] = v;
      });
      setErrors(fErrors);
      setQuestionErrors(qErrors);
      toast.error('Please fix the errors before submitting');
      return false;
    }
    setErrors({});
    setQuestionErrors({});
    return true;
  };

  const handleSubmit = (asDraft = false) => {
    if (!asDraft && !validate()) return;
    const payload = { ...form, questions, status: asDraft ? 'draft' : undefined };
    if (asDraft) onSaveDraft?.(payload);
    else onSubmit(payload);
  };

  // Totals
  const totalMarks = questions.reduce((s, q) => s + (parseFloat(q.marks) || 0), 0);
  const mcqCount   = questions.filter((q) => q.type === 'mcq').length;
  const subCount   = questions.filter((q) => q.type === 'subjective').length;

  return (
    <div className="space-y-6">
      {/* ── Section 1: Exam details ── */}
      <Card>
        <CardHeader title="Exam details" subtitle="Basic information about the exam" />
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Title"
              name="title"
              placeholder="e.g. Mid-Semester Examination"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              error={errors.title}
            />
            <Input
              label="Subject"
              name="subject"
              placeholder="e.g. Data Structures"
              value={form.subject}
              onChange={(e) => setField('subject', e.target.value)}
              error={errors.subject}
            />
          </div>
          <Textarea
            label="Description (optional)"
            rows={2}
            placeholder="Brief description shown to students…"
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
          />
          <Textarea
            label="Instructions (optional)"
            rows={2}
            placeholder="Rules and guidelines for students…"
            value={form.instructions}
            onChange={(e) => setField('instructions', e.target.value)}
          />
        </div>
      </Card>

      {/* ── Section 2: Config ── */}
      <Card>
        <CardHeader title="Configuration" subtitle="Timing, scoring, and settings" />
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Duration (minutes)"
              name="durationMinutes"
              type="number"
              min="5" max="300"
              value={form.durationMinutes}
              onChange={(e) => setField('durationMinutes', e.target.value)}
              error={errors.durationMinutes}
            />
            <Input
              label="Passing marks"
              name="passingMarks"
              type="number"
              min="0"
              step="0.5"
              value={form.passingMarks}
              onChange={(e) => setField('passingMarks', e.target.value)}
              error={errors.passingMarks}
            />
            <Input
              label="Schedule date/time (optional)"
              name="scheduledAt"
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(e) => setField('scheduledAt', e.target.value)}
            />
          </div>
          <div className="space-y-3 pt-1">
            <Toggle
              label="Shuffle questions"
              name="shuffleQuestions"
              description="Randomise question order for each student"
              checked={form.shuffleQuestions}
              onChange={(e) => setField('shuffleQuestions', e.target.checked)}
            />
            <Toggle
              label="Show result immediately"
              name="showResultImmediately"
              description="Students see MCQ score right after submission"
              checked={form.showResultImmediately}
              onChange={(e) => setField('showResultImmediately', e.target.checked)}
            />
          </div>
        </div>
      </Card>

      {/* ── Section 3: Questions ── */}
      <Card padding={false}>
        <div className="px-6 py-5 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">Questions</h2>
            <p className="text-sm text-[var(--text-2)] mt-0.5">
              {questions.length} question{questions.length !== 1 ? 's' : ''} · {mcqCount} MCQ · {subCount} Subjective · <span className="text-brand-400">{totalMarks} total marks</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => addQuestion('mcq')}>
              <BookOpen size={14} /> MCQ
            </Button>
            <Button variant="ghost" size="sm" onClick={() => addQuestion('subjective')}>
              <AlignLeft size={14} /> Subjective
            </Button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {questions.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-white/[0.06] rounded-xl">
              <p className="text-[var(--text-3)] text-sm">No questions yet.</p>
              <p className="text-[var(--text-3)] text-xs mt-1">Use the buttons above to add MCQ or subjective questions.</p>
            </div>
          )}

          {questions.map((q, i) =>
            q.type === 'mcq' ? (
              <MCQQuestionEditor
                key={i}
                question={q}
                index={i}
                onChange={(updated) => updateQuestion(i, updated)}
                onRemove={() => removeQuestion(i)}
                error={questionErrors[`questions.${i}`]}
              />
            ) : (
              <SubjectiveQuestionEditor
                key={i}
                question={q}
                index={i}
                onChange={(updated) => updateQuestion(i, updated)}
                onRemove={() => removeQuestion(i)}
                error={questionErrors[`questions.${i}`]}
              />
            )
          )}

          {questions.length > 0 && (
            <div className="flex gap-3 pt-2 border-t border-white/[0.06]">
              <Button variant="ghost" onClick={() => addQuestion('mcq')}>
                <Plus size={14} /> Add MCQ
              </Button>
              <Button variant="ghost" onClick={() => addQuestion('subjective')}>
                <Plus size={14} /> Add Subjective
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* ── Actions ── */}
      <div className="flex items-center justify-between pt-2">
        <div className="text-sm text-[var(--text-3)]">
          Total: <span className="text-[var(--text)]">{totalMarks} marks</span> ·
          Passing: <span className="text-[var(--text)]">{form.passingMarks || 0} marks</span>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => handleSubmit(true)} loading={submitting}>
            <Save size={14} /> Save draft
          </Button>
          <Button onClick={() => handleSubmit(false)} loading={submitting}>
            <Send size={14} /> Create & publish later
          </Button>
        </div>
      </div>
    </div>
  );
}
