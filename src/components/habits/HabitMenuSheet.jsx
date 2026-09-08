import { CloseIcon, TrashIcon } from "../icons.jsx";

export default function HabitMenuSheet({ habit, onLogSmaller, onMarkMissed, onViewDetail, onDelete, onClose }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="text-heading">{habit.name}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <div className="stack">
          <button className="btn btn-secondary btn-block" onClick={onLogSmaller}>
            Log a smaller version
          </button>
          <button className="btn btn-secondary btn-block" onClick={onMarkMissed}>
            I missed this — why?
          </button>
          <button className="btn btn-secondary btn-block" onClick={onViewDetail}>
            View habit details
          </button>
          <button className="btn btn-danger-ghost btn-block" onClick={onDelete}>
            <TrashIcon width={16} height={16} /> Delete habit
          </button>
        </div>
      </div>
    </div>
  );
}
