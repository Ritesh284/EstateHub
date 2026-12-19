export function HorizontalBarChart({ items = [], emptyText = 'No data available yet.' }) {
  const maxVal = Math.max(...items.map((item) => item.value), 1);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{emptyText}</p>;
  }

  return (
    <div className="bar-chart">
      {items.map((item) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={item.label} className="bar-chart__row">
            <div className="bar-chart__meta">
              <span>{item.label}</span>
              <strong>{item.display ?? item.value}</strong>
            </div>
            <div className="bar-chart__track" aria-hidden="true">
              <div
                className={`bar-chart__fill ${item.colorClass || ''}`}
                style={{ width: `${Math.max(item.value > 0 ? 4 : 0, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DonutChart({ segments = [], centerLabel = 'Total' }) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const size = 148;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const computed = segments.reduce(
    (acc, seg) => {
      const share = total > 0 ? seg.value / total : 0;
      const length = share * circumference;
      const start = acc.offset;
      return {
        offset: start + length,
        items: [...acc.items, { ...seg, length, start }],
      };
    },
    { offset: 0, items: [] }
  ).items;

  return (
    <div className="donut-wrap">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${centerLabel}: ${total}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-secondary)"
          strokeWidth={strokeWidth}
        />
        {total > 0 &&
          computed.map((seg) => (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.length} ${circumference}`}
              strokeDashoffset={-seg.start}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.75rem',
            fontWeight: 600,
            fill: 'var(--text-primary)',
          }}
        >
          {total}
        </text>
        <text
          x="50%"
          y="64%"
          textAnchor="middle"
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fill: 'var(--text-muted)',
          }}
        >
          {centerLabel}
        </text>
      </svg>

      <div className="donut-legend">
        {segments.map((seg) => (
          <div key={seg.label} className="donut-legend__item">
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              <span className="donut-legend__dot" style={{ background: seg.color }} />
              {seg.label}
            </span>
            <strong style={{ color: 'var(--text-primary)' }}>{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
