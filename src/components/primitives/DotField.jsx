// Small-actions-become-a-larger-system, made literal: each dot is one planned
// day, filled dots are completions. Deliberately not a bar chart — this is
// ATOMIC's signature "tiny actions compounding" visual.
export default function DotField({ total, filled, max = 30 }) {
  const count = Math.min(total, max);
  const dots = Array.from({ length: count }, (_, i) => i < filled);
  return (
    <div className="dot-field" aria-hidden="true">
      {dots.map((isFilled, i) => (
        <span key={i} className={isFilled ? "dot filled" : "dot"} />
      ))}
    </div>
  );
}
