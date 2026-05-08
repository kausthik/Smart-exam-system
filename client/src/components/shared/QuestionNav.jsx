import clsx from 'clsx';

/**
 * QuestionNav — sidebar grid of question numbers.
 * Shows: answered (green), current (brand), unanswered (default)
 */
export function QuestionNav({ questions, answers, currentIndex, onJump }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">Questions</p>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[10px] text-[var(--text-3)]">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-brand-500/30 inline-block" /> Current
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-emerald-500/20 inline-block" /> Answered
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-white/5 border border-white/[0.08] inline-block" /> Skipped
        </span>
      </div>

      {/* Grid */}
      <div className="flex flex-wrap gap-2">
        {questions.map((q, i) => {
          const ans = answers[q._id];
          const isAnswered = q.type === 'mcq'
            ? ans?.selectedOptionIndex != null
            : (ans?.answerText ?? '').trim().length > 0;
          const isCurrent = i === currentIndex;

          return (
            <button
              key={q._id}
              onClick={() => onJump(i)}
              className={clsx(
                'w-8 h-8 rounded-lg text-xs font-semibold transition-all duration-150',
                isCurrent
                  ? 'bg-brand-500 text-white shadow-[0_0_12px_rgba(108,99,255,0.4)]'
                  : isAnswered
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                    : 'bg-white/5 text-[var(--text-2)] border border-white/[0.08] hover:bg-white/10'
              )}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Summary */}
      <div className="text-xs text-[var(--text-3)] pt-1 space-y-0.5">
        <p>
          <span className="text-emerald-400 font-medium">
            {Object.values(answers).filter((a) =>
              a.selectedOptionIndex != null || (a.answerText ?? '').trim()
            ).length}
          </span> / {questions.length} answered
        </p>
      </div>
    </div>
  );
}
