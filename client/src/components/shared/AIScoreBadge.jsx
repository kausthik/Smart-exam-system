import clsx from 'clsx';

function ScoreRing({ score, label, color }) {
  const pct   = Math.max(0, Math.min(100, score ?? 0));
  const r     = 18;
  const circ  = 2 * Math.PI * r;
  const dash  = (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-12 h-12">
        <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
          <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          <circle
            cx="24" cy="24" r={r} fill="none"
            stroke={color} strokeWidth="4"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
        </svg>
        <span className={clsx('absolute inset-0 flex items-center justify-center text-xs font-bold', color.replace('stroke-', 'text-'))}>
          {pct}
        </span>
      </div>
      <span className="text-[10px] text-[var(--text-3)]">{label}</span>
    </div>
  );
}

export function AIScoreBadge({ grammarScore, conceptScore }) {
  return (
    <div className="flex items-center gap-4">
      <ScoreRing score={grammarScore} label="Grammar"  color="#6c63ff" />
      <ScoreRing score={conceptScore} label="Concept"  color="#22d3a0" />
    </div>
  );
}
