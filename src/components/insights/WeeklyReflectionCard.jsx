export default function WeeklyReflectionCard({ reflection }) {
  if (!reflection.sufficient) {
    return (
      <div className="card">
        <p className="text-body text-muted">Not enough data yet — keep tracking for a week to unlock your first reflection.</p>
      </div>
    );
  }

  return (
    <div className="card stack">
      <div>
        <p className="text-small text-muted">This week's completion</p>
        <p className="text-title">{reflection.completionRate != null ? `${Math.round(reflection.completionRate * 100)}%` : "—"}</p>
      </div>

      {reflection.strongestDay && (
        <p className="text-body">
          <strong>{reflection.strongestDay.weekday}</strong> was your strongest day
          {reflection.weakestDay && reflection.weakestDay.weekday !== reflection.strongestDay.weekday && (
            <>
              , <strong>{reflection.weakestDay.weekday}</strong> your toughest.
            </>
          )}
        </p>
      )}

      {reflection.biggestImprovement && (
        <p className="text-body">
          "{reflection.biggestImprovement.habit.name}" improved {Math.round(reflection.biggestImprovement.delta * 100)}% this week — your biggest gain.
        </p>
      )}

      {reflection.improving.length > 0 && (
        <p className="text-small text-muted">
          Improving: {reflection.improving.map((d) => d.habit.name).join(", ")}
        </p>
      )}
      {reflection.declining.length > 0 && (
        <p className="text-small text-muted">
          Slipping: {reflection.declining.map((d) => d.habit.name).join(", ")}
        </p>
      )}

      {reflection.recommendation && (
        <div className="banner" style={{ marginBottom: 0 }}>
          {reflection.recommendation}
        </div>
      )}
    </div>
  );
}
