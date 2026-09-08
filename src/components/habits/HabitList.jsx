import HabitCard from "./HabitCard.jsx";
import { AtomIcon } from "../icons.jsx";

export default function HabitList({ habits }) {
  const active = habits.filter((h) => !h.archived);

  if (active.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <AtomIcon width={32} height={32} style={{ color: "var(--text-faint)" }} />
        </div>
        <p className="text-body">No habits yet</p>
        <p className="text-small">Add your first atomic habit to get started.</p>
      </div>
    );
  }

  return (
    <div className="stack">
      {active.map((habit) => (
        <HabitCard key={habit.id} habit={habit} />
      ))}
    </div>
  );
}
