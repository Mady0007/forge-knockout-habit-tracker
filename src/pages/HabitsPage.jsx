import { useState } from "react";
import { useAtomic } from "../store/AtomicContext.jsx";
import HabitList from "../components/habits/HabitList.jsx";
import HabitDetail from "../components/habits/HabitDetail.jsx";
import AddHabitForm from "../components/habits/AddHabitForm.jsx";
import GoalBuilder from "../components/goals/GoalBuilder.jsx";
import { PlusIcon } from "../components/icons.jsx";

export default function HabitsPage({ params }) {
  const { habits, addHabit, undoBuffer, undoDelete } = useAtomic();
  const [showAdd, setShowAdd] = useState(false);

  if (params?.id) {
    const habit = habits.find((h) => h.id === params.id);
    if (habit) return <HabitDetail habit={habit} />;
  }

  return (
    <div>
      <div className="row-between section">
        <h1 className="text-title">Habits</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
          <PlusIcon width={16} height={16} /> Add
        </button>
      </div>

      {undoBuffer && (
        <div className="banner row-between">
          <span>Deleted "{undoBuffer.habit.name}"</span>
          <button className="btn btn-sm btn-secondary" onClick={undoDelete}>
            Undo
          </button>
        </div>
      )}

      <div className="section">
        <GoalBuilder />
      </div>

      <HabitList habits={habits} />

      {showAdd && (
        <AddHabitForm
          onClose={() => setShowAdd(false)}
          onAdd={(fields) => {
            addHabit(fields);
            setShowAdd(false);
          }}
        />
      )}
    </div>
  );
}
