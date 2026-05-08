/**
 * SparkLine — pure SVG line chart for trend data.
 * data: [{ date, value }] or [{ date, percentage }]
 */
export function SparkLine({ data = [], height = 60, color = '#6c63ff', valueKey = 'value', showDots = true }) {
  if (data.length < 2) return null;

  const values = data.map((d) => d[valueKey] ?? 0);
  const min    = Math.min(...values);
  const max    = Math.max(...values, min + 1);
  const w      = 300;
  const h      = height;
  const pad    = 6;

  const toX = (i) => pad + (i / (data.length - 1)) * (w - pad * 2);
  const toY = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);

  const points = data.map((d, i) => `${toX(i)},${toY(d[valueKey] ?? 0)}`).join(' ');
  const area   = `M${toX(0)},${h} L${points.split(' ').map((p, i) =>
    i === 0 ? `${toX(0)},${toY(data[0][valueKey])}` : p
  ).join(' L')} L${toX(data.length - 1)},${h} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area fill */}
      <path d={area} fill={`url(#sg-${color.replace('#', '')})`} />
      {/* Line */}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dots */}
      {showDots && data.map((d, i) => (
        <circle
          key={i}
          cx={toX(i)} cy={toY(d[valueKey] ?? 0)}
          r="3" fill={color}
          opacity="0.9"
        />
      ))}
    </svg>
  );
}
