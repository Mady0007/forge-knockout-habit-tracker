// Tiny inline trend line — no charting library, just a polyline. Used for
// lifestyle metrics over the last N days.
export default function Sparkline({ values, width = 120, height = 32, color = "var(--accent)" }) {
  const present = values.filter((v) => v != null);
  if (present.length < 2) {
    return <span className="text-faint text-small">Not enough data yet</span>;
  }

  const min = Math.min(...present);
  const max = Math.max(...present);
  const range = max - min || 1;
  const step = width / (values.length - 1);

  const points = values
    .map((v, i) => {
      if (v == null) return null;
      const x = i * step;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .filter(Boolean)
    .join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
