/**
 * Pure SVG charts — zero external dependencies.
 * Recharts is available but overkill for sparklines.
 */

/** Sparkline line chart */
export function Sparkline({ data = [], color = '#6c63ff', height = 48, width = 120 }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pad = 4;
  const w = width - pad * 2;
  const h = height - pad * 2;

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * w;
    const y = pad + h - ((v - min) / range) * h;
    return `${x},${y}`;
  });

  const areaPoints = [
    `${pad},${height - pad}`,
    ...points,
    `${width - pad},${height - pad}`,
  ].join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polygon points={areaPoints} fill={color} fillOpacity="0.08" />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last point dot */}
      {points.length > 0 && (() => {
        const last = points[points.length - 1].split(',');
        return <circle cx={last[0]} cy={last[1]} r="2.5" fill={color} />;
      })()}
    </svg>
  );
}

/** Horizontal bar chart */
export function BarChart({ bars = [], height = 160, showLabels = true }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const barW = 28;
  const gap  = 16;
  const padX = 8;
  const padY = 20;
  const chartH = height - padY;
  const totalW = bars.length * (barW + gap) - gap + padX * 2;

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${totalW} ${height}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {bars.map((bar, i) => {
        const x    = padX + i * (barW + gap);
        const barH = Math.max(2, ((bar.value) / max) * chartH);
        const y    = padY + chartH - barH;
        return (
          <g key={bar.label}>
            <rect
              x={x} y={y}
              width={barW} height={barH}
              rx="5"
              fill={bar.color ?? '#6c63ff'}
              fillOpacity="0.8"
            />
            {showLabels && (
              <>
                <text
                  x={x + barW / 2} y={y - 5}
                  textAnchor="middle"
                  fontSize="9"
                  fill="rgba(255,255,255,0.5)"
                >
                  {bar.value}
                </text>
                <text
                  x={x + barW / 2} y={height - 2}
                  textAnchor="middle"
                  fontSize="9"
                  fill="rgba(255,255,255,0.35)"
                >
                  {bar.label}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Donut chart */
export function DonutChart({ segments = [], size = 96, thickness = 14 }) {
  const r     = (size - thickness) / 2;
  const circ  = 2 * Math.PI * r;
  const cx    = size / 2;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      {/* Background ring */}
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={thickness} />
      {segments.map((seg, i) => {
        const dash  = (seg.value / total) * circ;
        const gap   = circ - dash;
        const el = (
          <circle
            key={i}
            cx={cx} cy={cx} r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={thickness}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

/** Line chart with axes — for trend data */
export function LineChart({ points = [], color = '#6c63ff', xKey = 'date', yKey = 'value', height = 120 }) {
  if (points.length < 2) {
    return (
      <div className="flex items-center justify-center h-24 text-xs text-[var(--text-3)]">
        Not enough data yet
      </div>
    );
  }

  const values = points.map((p) => Number(p[yKey]) || 0);
  const max    = Math.max(...values, 1);
  const min    = 0;
  const range  = max - min || 1;

  const padL = 32; const padR = 8; const padT = 12; const padB = 24;
  const W = 400; const H = height;
  const cW = W - padL - padR;
  const cH = H - padT - padB;

  const toX = (i) => padL + (i / (points.length - 1)) * cW;
  const toY = (v) => padT + cH - ((v - min) / range) * cH;

  const linePoints = points.map((p, i) => `${toX(i)},${toY(Number(p[yKey]) || 0)}`).join(' ');
  const areaPoints = [
    `${padL},${padT + cH}`,
    ...points.map((p, i) => `${toX(i)},${toY(Number(p[yKey]) || 0)}`),
    `${padL + cW},${padT + cH}`,
  ].join(' ');

  // Y-axis labels (3 ticks)
  const yTicks = [max, Math.round(max / 2), 0];

  // X-axis: show first, middle, last
  const xIndices = [0, Math.floor(points.length / 2), points.length - 1];

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      {/* Grid lines */}
      {yTicks.map((tick) => (
        <line
          key={tick}
          x1={padL} y1={toY(tick)} x2={padL + cW} y2={toY(tick)}
          stroke="rgba(255,255,255,0.05)" strokeWidth="1"
        />
      ))}
      {/* Y-axis labels */}
      {yTicks.map((tick) => (
        <text key={tick} x={padL - 4} y={toY(tick) + 4} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.3)">
          {tick}
        </text>
      ))}
      {/* Area fill */}
      <polygon points={areaPoints} fill={color} fillOpacity="0.06" />
      {/* Line */}
      <polyline points={linePoints} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Data points */}
      {points.map((p, i) => (
        <circle key={i} cx={toX(i)} cy={toY(Number(p[yKey]) || 0)} r="3" fill={color} />
      ))}
      {/* X-axis labels */}
      {xIndices.map((i) => (
        <text
          key={i}
          x={toX(i)} y={H - 6}
          textAnchor="middle" fontSize="9"
          fill="rgba(255,255,255,0.3)"
        >
          {String(points[i]?.[xKey] ?? '').slice(5)} {/* MM-DD */}
        </text>
      ))}
    </svg>
  );
}
