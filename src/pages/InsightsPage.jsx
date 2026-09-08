import { useAtomic } from "../store/AtomicContext.jsx";
import { getAllCorrelations } from "../lib/analytics/correlation.js";
import { weeklyReflection } from "../lib/analytics/reflection.js";
import ScoreCard from "../components/insights/ScoreCard.jsx";
import CorrelationList from "../components/insights/CorrelationList.jsx";
import WeeklyReflectionCard from "../components/insights/WeeklyReflectionCard.jsx";

export default function InsightsPage() {
  const { habits, lifestyle } = useAtomic();
  const correlations = getAllCorrelations(habits, lifestyle);
  const reflection = weeklyReflection(habits, lifestyle);

  return (
    <div>
      <h1 className="text-title section">Insights</h1>

      <ScoreCard />

      <div className="section">
        <h2 className="text-heading section-title">Weekly reflection</h2>
        <WeeklyReflectionCard reflection={reflection} />
      </div>

      <div className="section">
        <h2 className="text-heading section-title">Lifestyle correlations</h2>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
          Associations found in your own data — never a diagnosis, never a proven cause.
        </p>
        <CorrelationList correlations={correlations} />
      </div>
    </div>
  );
}
