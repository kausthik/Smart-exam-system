import { Trash2, Plus, CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import clsx from 'clsx';

export function MCQQuestionEditor({ question, index, onChange, onRemove, error }) {
  const update = (field, value) => onChange({ ...question, [field]: value });

  const updateOption = (i, field, value) => {
    const opts = question.options.map((o, idx) => idx === i ? { ...o, [field]: value } : o);
    onChange({ ...question, options: opts });
  };

  const setCorrect = (i) => {
    const opts = question.options.map((o, idx) => ({ ...o, isCorrect: idx === i }));
    onChange({ ...question, options: opts });
  };

  const addOption = () => {
    if (question.options.length >= 6) return;
    onChange({ ...question, options: [...question.options, { text: '', isCorrect: false }] });
  };

  const removeOption = (i) => {
    if (question.options.length <= 2) return;
    onChange({ ...question, options: question.options.filter((_, idx) => idx !== i) });
  };

  return (
    <div className={clsx(
      'bg-[var(--surface-2)] border rounded-xl p-5 space-y-4',
      error ? 'border-red-500/40' : 'border-white/[0.06]'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-brand-500/15 text-brand-400 text-xs font-semibold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-xs font-medium text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md">MCQ</span>
        </div>
        <button onClick={onRemove} className="text-[var(--text-3)] hover:text-red-400 transition-colors p-1">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Question text */}
      <Textarea
        label="Question"
        rows={2}
        placeholder="Enter your question here…"
        value={question.text}
        onChange={(e) => update('text', e.target.value)}
      />

      {/* Options */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          Options <span className="text-[var(--text-3)] normal-case">(click circle to mark correct)</span>
        </p>
        {question.options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCorrect(i)}
              className={clsx(
                'shrink-0 transition-colors',
                opt.isCorrect ? 'text-emerald-400' : 'text-[var(--text-3)] hover:text-[var(--text-2)]'
              )}
            >
              {opt.isCorrect ? <CheckCircle2 size={18} /> : <Circle size={18} />}
            </button>
            <input
              type="text"
              value={opt.text}
              onChange={(e) => updateOption(i, 'text', e.target.value)}
              placeholder={`Option ${i + 1}`}
              className={clsx(
                'input-base flex-1 py-2 text-sm',
                opt.isCorrect && 'border-emerald-500/30 bg-emerald-500/5'
              )}
            />
            <button
              type="button"
              onClick={() => removeOption(i)}
              disabled={question.options.length <= 2}
              className="text-[var(--text-3)] hover:text-red-400 disabled:opacity-30 transition-colors p-1"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        {question.options.length < 6 && (
          <button
            type="button"
            onClick={addOption}
            className="flex items-center gap-1.5 text-xs text-[var(--text-3)] hover:text-[var(--text-2)] mt-1 transition-colors"
          >
            <Plus size={12} /> Add option
          </button>
        )}
      </div>

      {/* Marks */}
      <div className="w-32">
        <Input
          label="Marks"
          type="number"
          min="0.5"
          step="0.5"
          value={question.marks}
          onChange={(e) => update('marks', parseFloat(e.target.value) || 1)}
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
