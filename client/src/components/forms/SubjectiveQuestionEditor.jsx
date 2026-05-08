import { Trash2, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import clsx from 'clsx';

export function SubjectiveQuestionEditor({ question, index, onChange, onRemove, error }) {
  const [keywordInput, setKeywordInput] = useState('');

  const update = (field, value) => onChange({ ...question, [field]: value });

  const addKeyword = () => {
    const kw = keywordInput.trim();
    if (!kw) return;
    const existing = question.keywords ?? [];
    if (!existing.includes(kw)) {
      onChange({ ...question, keywords: [...existing, kw] });
    }
    setKeywordInput('');
  };

  const removeKeyword = (kw) =>
    onChange({ ...question, keywords: (question.keywords ?? []).filter((k) => k !== kw) });

  return (
    <div className={clsx(
      'bg-[var(--surface-2)] border rounded-xl p-5 space-y-4',
      error ? 'border-red-500/40' : 'border-white/[0.06]'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 text-xs font-semibold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">Subjective</span>
          <span className="text-[10px] text-[var(--text-3)] bg-white/5 px-2 py-0.5 rounded-md">AI evaluated</span>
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

      {/* Model answer */}
      <Textarea
        label="Model answer (for AI reference)"
        rows={3}
        placeholder="Write the ideal answer — the AI uses this to evaluate student responses…"
        value={question.modelAnswer ?? ''}
        onChange={(e) => update('modelAnswer', e.target.value)}
      />

      {/* Keywords */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">
          AI hint keywords
          <span className="text-[var(--text-3)] normal-case ml-1">(concepts the AI checks for)</span>
        </label>
        <div className="flex flex-wrap gap-1.5 min-h-[32px]">
          {(question.keywords ?? []).map((kw) => (
            <span key={kw} className="flex items-center gap-1 bg-amber-500/10 text-amber-300 text-xs px-2.5 py-1 rounded-lg">
              {kw}
              <button type="button" onClick={() => removeKeyword(kw)} className="hover:text-red-400 transition-colors">
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword(); } }}
            placeholder="Type a keyword and press Enter"
            className="input-base flex-1 py-2 text-sm"
          />
          <button
            type="button"
            onClick={addKeyword}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/[0.08] text-[var(--text-2)] hover:bg-white/10 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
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
