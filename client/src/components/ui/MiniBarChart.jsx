/**
 * MiniBarChart — pure SVG, no external charting lib.
 * data: [{ label, value, color? }]
 */
export function MiniBarChart({ data = [], height = 120, title }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const barW = 28;
  const gap  = 10;
  const totalW = data.length * (barW + gap) - gap;
  const padY = 20;

  return (
    <div>
      {title && <p className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wide mb-3">{title}</p>}
      <svg
        width="100%"
        viewBox={`0 0 ${totalW + 2} ${height + padY}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {data.map(({ label, value, color = '#6c63ff' }, i) => {
          const barH = max > 0 ? (value / max) * height : 0;
          const x = i * (barW + gap);
          const y = height - barH;
          return (
            <g key={label}>
              {/* Bar */}
              <rect
                x={x} y={y + padY / 2}
                width={barW} height={Math.max(barH, value > 0 ? 3 : 0)}
                rx="5" fill={color} opacity="0.85"
              />
              {/* Value */}
              {value > 0 && (
                <text
                  x={x + barW / 2} y={y + padY / 2 - 4}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.6)"
                  fontSize="9"
                >
                  {value}
                </text>
              )}
              {/* Label */}
              <text
                x={x + barW / 2} y={height + padY}
                textAnchor="middle"
                fill="rgba(255,255,255,0.35)"
                fontSize="10"
                fontWeight="600"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
