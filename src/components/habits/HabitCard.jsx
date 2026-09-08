import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { navigate } from "../../lib/router.js";
import { todayISO } from "../../lib/dates.js";
import { completionStats, streaks } from "../../lib/analytics/stats.js";
import { habitHealth } from "../../lib/analytics/health.js";
import { humanFrequency, isPlannedOn } from "../../lib/analytics/schedule.js";
import DotField from "../primitives/DotField.jsx";
import { CheckIcon, MoreIcon } from "../icons.jsx";
import MinimumSheet from "./MinimumSheet.jsx";
import AutopsySheet from "./AutopsySheet.jsx";
import HabitMenuSheet from "./HabitMenuSheet.jsx";

const HEALTH_PILL_CLASS = {
  HEALTHY: "pill-healthy",
  NEEDS_ATTENTION: "pill-attention",
  AT_RISK: "pill-risk",
  NEW: "pill-neutral",
};

export default function HabitCard({ habit }) {
  const { toggleDoneToday, logHabit, deleteHabit } = useAtomic();
  const [sheet, setSheet] = useState(null); // 'menu' | 'minimum' | 'autopsy' | null

  const today = todayISO();
  const dueToday = isPlannedOn(habit, today);
  const todayLog = habit.logs[today];
  const isDone = todayLog?.status === "done";

  const health = habitHealth(habit);
  const { current: streakCount } = streaks(habit);
  const { plannedCount, doneCount } = completionStats(habit, 14);

  function handlePickSize(size) {
    toggleAsDoneWithSize(size);
    setSheet(null);
  }

  function toggleAsDoneWithSize(size) {
    logHabit(habit.id, today, { status: "done", size, time: null, reason: null });
  }

  function handleMissedSubmit(reason) {
    logHabit(habit.id, today, { status: "missed", size: null, reason });
    setSheet(null);
  }

  return (
    <div className="card habit-card">
      <button
        type="button"
        className={`habit-check ${isDone ? "done" : ""}`}
        aria-pressed={isDone}
        aria-label={isDone ? `Undo ${habit.name}` : `Mark ${habit.name} done`}
        onClick={() => toggleDoneToday(habit.id)}
      >
        {isDone && <CheckIcon width={18} height={18} />}
      </button>

      <div className="habit-main">
        <div className="habit-name-row">
          <span className="text-body" style={{ fontWeight: 600 }}>
            {habit.name}
          </span>
          {!dueToday && <span className="pill pill-neutral">Rest day</span>}
        </div>
        <div className="habit-meta">
          <span className="pill pill-neutral">{humanFrequency(habit.frequency)}</span>
          <span className={`pill ${HEALTH_PILL_CLASS[health.status]}`}>{health.label}</span>
          {streakCount > 0 && <span className="text-small text-muted">{streakCount}-day streak</span>}
        </div>
        {plannedCount > 0 && (
          <div style={{ marginTop: "var(--space-2)" }}>
            <DotField total={plannedCount} filled={doneCount} />
          </div>
        )}
      </div>

      <button className="icon-btn" aria-label="Habit options" onClick={() => setSheet("menu")}>
        <MoreIcon width={18} height={18} />
      </button>

      {sheet === "menu" && (
        <HabitMenuSheet
          habit={habit}
          onClose={() => setSheet(null)}
          onLogSmaller={() => setSheet("minimum")}
          onMarkMissed={() => setSheet("autopsy")}
          onViewDetail={() => navigate("habits", { id: habit.id })}
          onDelete={() => {
            deleteHabit(habit.id);
            setSheet(null);
          }}
        />
      )}
      {sheet === "minimum" && <MinimumSheet habit={habit} onPick={handlePickSize} onClose={() => setSheet(null)} />}
      {sheet === "autopsy" && <AutopsySheet habit={habit} onSubmit={handleMissedSubmit} onClose={() => setSheet(null)} />}
    </div>
  );
}
