// The core ATOMIC visual motif: a small ring communicating "how much of the
// system is complete" without a bar chart. Used for the Atomic Score, habit
// completion, and reduction progress.
export default function ProgressRing({ value, size = 88, stroke = 8, color = "var(--accent)", trackColor = "var(--border)", children }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value ?? 0));
  const offset = circumference * (1 - clamped);

  return (
    <div className="score-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
      </svg>
      {children && <div className="score-ring-value">{children}</div>}
    </div>
  );
}
