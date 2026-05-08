import { useState } from 'react';
import { Bot, User, Edit3, Check, AlertCircle } from 'lucide-react';
import { AIScoreBadge } from './AIScoreBadge';
import clsx from 'clsx';

export function SubjectiveReviewCard({ answer, question, index, onUpdate }) {
  const [editing, setEditing]       = useState(false);
  const [marks, setMarks]           = useState(answer.marksAwarded ?? answer.aiSuggestedMarks ?? 0);
  const [comment, setComment]       = useState(answer.teacherComment ?? '');

  const hasAI = answer.aiSuggestedMarks != null;
  const aiDiffers = hasAI && Number(marks) !== Number(answer.aiSuggestedMarks);

  const save = () => {
    onUpdate(answer.questionId, {
      marksAwarded:   Number(marks),
      teacherComment: comment,
    });
    setEditing(false);
  };

  return (
    <div className={clsx(
      'border rounded-xl overflow-hidden',
      answer.isReviewedByTeacher ? 'border-emerald-500/20' : 'border-white/[0.08]'
    )}>
      {/* Question header */}
      <div className="bg-white/[0.02] px-5 py-3 flex items-center justify-between gap-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 text-xs font-semibold flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <p className="text-sm font-medium text-[var(--text)] line-clamp-2">{question?.text}</p>
        </div>
        <span className="text-xs text-[var(--text-3)] shrink-0">Max: {question?.marks} marks</span>
      </div>

      <div className="p-5 space-y-5">
        {/* Student answer */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <User size={13} className="text-[var(--text-3)]" />
            <span className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">Student's answer</span>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-3">
            {answer.answerText?.trim() ? (
              <p className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-wrap">{answer.answerText}</p>
            ) : (
              <p className="text-sm text-[var(--text-3)] italic">No answer provided</p>
            )}
          </div>
        </div>

        {/* AI evaluation */}
        {hasAI && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Bot size={13} className="text-brand-400" />
              <span className="text-xs font-medium text-brand-400 uppercase tracking-wide">AI evaluation</span>
            </div>
            <div className="bg-brand-500/5 border border-brand-500/15 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm text-[var(--text)] leading-relaxed">{answer.aiComment}</p>
                  {answer.aiKeywordsMatched?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-xs text-[var(--text-3)]">Keywords matched:</span>
                      {answer.aiKeywordsMatched.map((kw) => (
                        <span key={kw} className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-md">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <AIScoreBadge grammarScore={answer.aiGrammarScore} conceptScore={answer.aiConceptScore} />
              </div>
              <div className="flex items-center gap-2 pt-1 border-t border-white/[0.06]">
                <span className="text-xs text-[var(--text-3)]">AI suggested:</span>
                <span className="text-sm font-bold text-brand-400">
                  {answer.aiSuggestedMarks} / {question?.marks}
                </span>
              </div>
            </div>
          </div>
        )}

        {!hasAI && (
          <div className="flex items-center gap-2 text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
            <AlertCircle size={13} />
            AI evaluation not yet run for this answer.
          </div>
        )}

        {/* Teacher marks override */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Edit3 size={13} className="text-[var(--text-3)]" />
              <span className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide">Final marks</span>
              {answer.isReviewedByTeacher && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                  <Check size={10} /> Reviewed
                </span>
              )}
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-xs text-brand-400 hover:text-brand-200 transition-colors"
              >
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-[var(--text-2)]">Marks:</label>
                  <input
                    type="number"
                    min={0}
                    max={question?.marks}
                    step={0.5}
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                    className="input-base w-20 py-1.5 text-sm text-center"
                  />
                  <span className="text-xs text-[var(--text-3)]">/ {question?.marks}</span>
                </div>
                {aiDiffers && (
                  <span className="text-xs text-amber-400">
                    AI suggested {answer.aiSuggestedMarks}
                  </span>
                )}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                placeholder="Add comment for student (optional)…"
                className="input-base text-sm resize-none w-full"
              />
              <div className="flex gap-2">
                <button
                  onClick={save}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 text-white text-xs rounded-lg hover:bg-brand-400 transition-colors"
                >
                  <Check size={12} /> Save
                </button>
                <button
                  onClick={() => { setMarks(answer.marksAwarded ?? answer.aiSuggestedMarks ?? 0); setComment(answer.teacherComment ?? ''); setEditing(false); }}
                  className="px-3 py-1.5 bg-white/5 text-[var(--text-2)] text-xs rounded-lg hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold text-[var(--text)]">{answer.marksAwarded ?? '—'}</span>
              <span className="text-sm text-[var(--text-3)]">/ {question?.marks} marks</span>
              {comment && (
                <p className="text-xs text-[var(--text-2)] italic flex-1 truncate">"{comment}"</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
