import { useState } from "react";
import { useAtomic } from "../store/AtomicContext.jsx";
import DailyLogForm from "../components/lifestyle/DailyLogForm.jsx";
import ReductionCard from "../components/lifestyle/ReductionCard.jsx";
import ReductionForm from "../components/lifestyle/ReductionForm.jsx";
import Sparkline from "../components/primitives/Sparkline.jsx";
import { lastNDays, formatShort } from "../lib/dates.js";
import { PlusIcon, LeafIcon } from "../components/icons.jsx";

export default function LifestylePage() {
  const { lifestyle, reductions } = useAtomic();
  const [showReductionForm, setShowReductionForm] = useState(false);

  const last14 = lastNDays(14);
  const sleepSeries = last14.map((d) => (lifestyle[d]?.sleep?.durationMin != null ? lifestyle[d].sleep.durationMin / 60 : null));
  const moodSeries = last14.map((d) => lifestyle[d]?.mood ?? null);

  return (
    <div>
      <h1 className="text-title section">Lifestyle</h1>

      <div className="section">
        <DailyLogForm />
      </div>

      <div className="section">
        <h2 className="text-heading section-title">Last 14 days</h2>
        <div className="card row" style={{ justifyContent: "space-between" }}>
          <div>
            <p className="text-small text-muted">Sleep</p>
            <Sparkline values={sleepSeries} />
          </div>
          <div>
            <p className="text-small text-muted">Mood</p>
            <Sparkline values={moodSeries} color="var(--success)" />
          </div>
        </div>
      </div>

      <div className="section">
        <div className="row-between section-title">
          <h2 className="text-heading">Reduction goals</h2>
          <button className="btn btn-sm btn-secondary" onClick={() => setShowReductionForm(true)}>
            <PlusIcon width={14} height={14} /> New
          </button>
        </div>
        {reductions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <LeafIcon width={26} height={26} style={{ color: "var(--text-faint)" }} />
            </div>
            <p className="text-body">No reduction goals yet</p>
            <p className="text-small">Track something you want less of — smoking, screen time, anything.</p>
          </div>
        ) : (
          <div className="stack">
            {reductions.map((r) => (
              <ReductionCard key={r.id} reduction={r} />
            ))}
          </div>
        )}
      </div>

      {showReductionForm && <ReductionForm onClose={() => setShowReductionForm(false)} />}
    </div>
  );
}
