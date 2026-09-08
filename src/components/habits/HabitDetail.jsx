import { useState } from "react";
import { useAtomic } from "../../store/AtomicContext.jsx";
import { navigate } from "../../lib/router.js";
import { completionStats, streaks, weekdayBreakdown } from "../../lib/analytics/stats.js";
import { habitHealth, adaptiveSuggestion } from "../../lib/analytics/health.js";
import { autopsyInsights } from "../../lib/analytics/autopsy.js";
import { humanFrequency } from "../../lib/analytics/schedule.js";
import { SIZE_ORDER, SIZE_META } from "../../lib/minimumTemplates.js";
import ProgressRing from "../primitives/ProgressRing.jsx";
import { ChevronRight } from "../icons.jsx";

const HEALTH_PILL_CLASS = { HEALTHY: "pill-healthy", NEEDS_ATTENTION: "pill-attention", AT_RISK: "pill-risk", NEW: "pill-neutral" };

export default function HabitDetail({ habit }) {
  const { updateHabit } = useAtomic();
  const [minimums, setMinimums] = useState(habit.minimums);
  const [editingMinimums, setEditingMinimums] = useState(false);

  const health = habitHealth(habit);
  const suggestion = adaptiveSuggestion(habit);
  const { current, best } = streaks(habit);
  const stats30 = completionStats(habit, 30);
  const insights = autopsyInsights(habit);
  const weekdays = weekdayBreakdown(habit, 60).filter((w) => w.planned > 0);

  function saveMinimums() {
    updateHabit(habit.id, { minimums });
    setEditingMinimums(false);
  }

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: "var(--space-4)" }} onClick={() => navigate("habits")}>
        ← Back to habits
      </button>

      <div className="row-between section">
        <div>
          <h1 className="text-title">{habit.name}</h1>
          <p className="text-small text-muted">{humanFrequency(habit.frequency)} · {habit.preferredTime}</p>
        </div>
        <span className={`pill ${HEALTH_PILL_CLASS[health.status]}`}>{health.label}</span>
      </div>

      <div className="card section" style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
        <ProgressRing value={stats30.rate} size={72} stroke={7}>
          <span className="text-heading">{stats30.rate != null ? `${Math.round(stats30.rate * 100)}%` : "—"}</span>
        </ProgressRing>
        <div>
          <p className="text-small text-muted">{health.detail}</p>
          <p className="text-small text-muted" style={{ marginTop: 4 }}>
            Current streak: {current} · Best: {best}
          </p>
        </div>
      </div>

      {suggestion && (
        <div className="banner section">
          <span style={{ flex: 1 }}>{suggestion.message}</span>
        </div>
      )}

      <div className="section">
        <h2 className="text-heading section-title">Habit Autopsy</h2>
        <div className="card">
          <div className="stack">
            {insights.map((insight, i) => (
              <div key={i}>
                <p className="text-body">{insight.text}</p>
                {insight.evidence && <p className="correlation-evidence">{insight.evidence}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {weekdays.length >= 3 && (
        <div className="section">
          <h2 className="text-heading section-title">By day of week (last 60 days)</h2>
          <div className="card row" style={{ justifyContent: "space-between" }}>
            {weekdays.map((w) => (
              <div key={w.weekday} style={{ textAlign: "center" }}>
                <ProgressRing value={w.rate} size={40} stroke={4}>
                  <span className="text-micro" style={{ fontSize: "0.6rem" }}>
                    {w.rate != null ? Math.round(w.rate * 100) : "-"}
                  </span>
                </ProgressRing>
                <p className="text-micro" style={{ marginTop: 4 }}>
                  {w.weekday.slice(0, 3)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="section">
        <div className="row-between section-title">
          <h2 className="text-heading">Atomic Minimum ladder</h2>
          {!editingMinimums && (
            <button className="btn btn-ghost btn-sm" onClick={() => setEditingMinimums(true)}>
              Edit
            </button>
          )}
        </div>
        <div className="card stack">
          {SIZE_ORDER.map((size) => (
            <div key={size} className="row">
              <span className="text-small text-muted" style={{ width: 90, flexShrink: 0 }}>
                {SIZE_META[size].title}
              </span>
              {editingMinimums ? (
                <input
                  type="text"
                  value={minimums[size]?.label || ""}
                  onChange={(e) => setMinimums((prev) => ({ ...prev, [size]: { ...prev[size], label: e.target.value } }))}
                />
              ) : (
                <span className="text-body">{habit.minimums[size]?.label}</span>
              )}
            </div>
          ))}
          {editingMinimums && (
            <button className="btn btn-primary btn-sm" onClick={saveMinimums}>
              Save ladder
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
