import clsx from 'clsx';

export function SubjectiveQuestion({ question, answerText, onChange }) {
  const wordCount = (answerText ?? '').trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[var(--text-3)]">
          Write your answer below. AI will evaluate based on concept accuracy and grammar.
        </p>
        <span className="text-xs text-[var(--text-3)] shrink-0 ml-4">
          {wordCount} word{wordCount !== 1 ? 's' : ''}
        </span>
      </div>
      <textarea
        value={answerText ?? ''}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        placeholder="Type your answer here…"
        className={clsx(
          'input-base resize-none text-sm leading-relaxed',
          answerText?.trim() && 'border-amber-500/20 focus:border-amber-500/40'
        )}
      />
      {question.marks && (
        <p className="text-xs text-[var(--text-3)] text-right">{question.marks} marks</p>
      )}
    </div>
  );
}
