import { useAtomic } from "../store/AtomicContext.jsx";
import { todayISO } from "../lib/dates.js";
import { isPlannedOn } from "../lib/analytics/schedule.js";
import DoItNowCard from "../components/home/DoItNowCard.jsx";
import RecoveryBanner from "../components/home/RecoveryBanner.jsx";
import ScoreCard from "../components/insights/ScoreCard.jsx";
import HabitCard from "../components/habits/HabitCard.jsx";
import LevelProgress from "../components/gamification/LevelProgress.jsx";
import LevelUpBanner from "../components/gamification/LevelUpBanner.jsx";
import { AtomIcon } from "../components/icons.jsx";

export default function HomePage() {
  const { habits, settings } = useAtomic();
  const today = todayISO();
  const dueToday = habits.filter((h) => !h.archived && isPlannedOn(h, today));

  return (
    <div>
      <div className="section">
        <p className="text-small text-muted">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-title">Today</h1>
      </div>

      {settings.sampleDataActive && (
        <div className="banner">Sample data — this is a demo dataset, not your own history.</div>
      )}

      <LevelUpBanner />
      <DoItNowCard />
      <RecoveryBanner habits={habits} />
      <ScoreCard compact />
      <LevelProgress compact />

      <div className="section">
        <h2 className="text-heading section-title">Due today</h2>
        {dueToday.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <AtomIcon width={28} height={28} style={{ color: "var(--text-faint)" }} />
            </div>
            <p className="text-body">Nothing scheduled today</p>
            <p className="text-small">Add a habit to start building your routine.</p>
          </div>
        ) : (
          <div className="stack">
            {dueToday.map((habit) => (
              <HabitCard key={habit.id} habit={habit} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
