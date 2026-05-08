/**
 * DonutChart — pure SVG donut.
 * segments: [{ label, value, color }]
 */
export function DonutChart({ segments = [], size = 100, label, sublabel }) {
  const total = segments.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  const r     = 36;
  const cx    = size / 2;
  const cy    = size / 2;
  const circ  = 2 * Math.PI * r;
  let offset  = 0;

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {segments.map(({ label: segLabel, value, color }) => {
          const dash  = (value / total) * circ;
          const gap   = circ - dash;
          const arc   = (
            <circle
              key={segLabel}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-offset}
              style={{ transform: 'rotate(-90deg)', transformOrigin: `${cx}px ${cy}px` }}
            />
          );
          offset += dash;
          return arc;
        })}
        {/* Centre label */}
        {label && (
          <>
            <text x={cx} y={cy - 4} textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize="14" fontWeight="700">
              {label}
            </text>
            {sublabel && (
              <text x={cx} y={cy + 12} textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="9">
                {sublabel}
              </text>
            )}
          </>
        )}
      </svg>
      {/* Legend */}
      <div className="space-y-1.5">
        {segments.map(({ label: segLabel, value, color }) => (
          <div key={segLabel} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
            <span className="text-xs text-[var(--text-2)]">{segLabel}</span>
            <span className="text-xs font-semibold text-[var(--text)] ml-auto">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
