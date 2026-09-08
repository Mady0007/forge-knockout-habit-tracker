import { SIZE_ORDER, SIZE_META } from "../../lib/minimumTemplates.js";
import { CloseIcon, CheckIcon } from "../icons.jsx";

const SIZE_COLOR = {
  full: "var(--size-full)",
  busy: "var(--size-busy)",
  low: "var(--size-low)",
  emergency: "var(--size-emergency)",
};

// The flagship "Atomic Minimum" picker — every habit has four honest sizes,
// and choosing the smallest one is presented as a real win, not a fallback.
export default function MinimumSheet({ habit, onPick, onClose }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">What size today?</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-4)" }}>
          Success doesn't require the maximum version of "{habit.name}". Any size counts.
        </p>
        {SIZE_ORDER.map((size) => {
          const meta = habit.minimums?.[size];
          if (!meta) return null;
          return (
            <button key={size} className="size-option" onClick={() => onPick(size)}>
              <span className="size-dot" style={{ background: SIZE_COLOR[size] }} />
              <span style={{ flex: 1 }}>
                <span className="text-body" style={{ fontWeight: 600, display: "block" }}>
                  {SIZE_META[size].title}
                </span>
                <span className="text-small text-muted">{meta.label}</span>
              </span>
              <CheckIcon width={16} height={16} style={{ color: "var(--text-faint)" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
