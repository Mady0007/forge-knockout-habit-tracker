import { useRef, useState } from "react";
import { useAtomic } from "../store/AtomicContext.jsx";
import { useTheme } from "../lib/theme.js";
import { BoltIcon, MoonIcon } from "../components/icons.jsx";
import LevelProgress from "../components/gamification/LevelProgress.jsx";
import MilestoneGrid from "../components/gamification/MilestoneGrid.jsx";

const ENERGY_OPTIONS = [
  { key: "low", label: "Low energy" },
  { key: "normal", label: "Normal" },
  { key: "high", label: "High energy" },
];

export default function ProfilePage() {
  const { settings, setEnergyMode, loadSampleData, clearSampleData, exportData, importData, habits, lifestyle, reductions } = useAtomic();
  const [theme, setTheme] = useTheme();
  const fileInputRef = useRef(null);
  const [message, setMessage] = useState(null);

  function handleExport() {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atomic-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        importData(data);
        setMessage("Data imported.");
      } catch {
        setMessage("That file couldn't be read as ATOMIC data.");
      }
      setTimeout(() => setMessage(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const habitCount = habits.length;
  const lifestyleDays = Object.keys(lifestyle).length;

  return (
    <div>
      <h1 className="text-title section">Profile</h1>

      <LevelProgress />

      <div className="section">
        <h2 className="text-heading section-title">Milestones</h2>
        <MilestoneGrid />
      </div>

      <div className="card section">
        <h2 className="text-heading" style={{ marginBottom: "var(--space-2)" }}>
          <BoltIcon width={16} height={16} style={{ verticalAlign: "-2px" }} /> Energy mode
        </h2>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
          Shapes what "Do It Now" suggests right now.
        </p>
        <div className="chip-row">
          {ENERGY_OPTIONS.map((o) => (
            <button key={o.key} className={`chip ${settings.energyMode === o.key ? "selected" : ""}`} onClick={() => setEnergyMode(o.key)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card section">
        <h2 className="text-heading" style={{ marginBottom: "var(--space-2)" }}>
          <MoonIcon width={16} height={16} style={{ verticalAlign: "-2px" }} /> Appearance
        </h2>
        <div className="chip-row">
          {["system", "light", "dark"].map((t) => (
            <button key={t} className={`chip ${theme === t ? "selected" : ""}`} onClick={() => setTheme(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card section">
        <h2 className="text-heading" style={{ marginBottom: "var(--space-2)" }}>
          Your data
        </h2>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
          {habitCount} habit{habitCount === 1 ? "" : "s"} · {lifestyleDays} day{lifestyleDays === 1 ? "" : "s"} of lifestyle logs · stored only in this browser.
        </p>
        <div className="stack">
          <button className="btn btn-secondary btn-block" onClick={handleExport}>
            Export my data
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => fileInputRef.current?.click()}>
            Import data
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImportFile} />
        </div>
        {message && <p className="text-small" style={{ marginTop: "var(--space-2)" }}>{message}</p>}
      </div>

      <div className="card section">
        <h2 className="text-heading" style={{ marginBottom: "var(--space-2)" }}>
          Demo data
        </h2>
        <p className="text-small text-muted" style={{ marginBottom: "var(--space-3)" }}>
          {settings.sampleDataActive
            ? "Sample data is currently loaded — every insight above is computed live from it."
            : "Load 30 days of realistic sample data to explore Insights and Autopsy before you've built up your own history."}
        </p>
        {settings.sampleDataActive ? (
          <button className="btn btn-danger-ghost btn-block" onClick={clearSampleData}>
            Clear sample data
          </button>
        ) : (
          <button className="btn btn-secondary btn-block" onClick={loadSampleData}>
            Explore with sample data
          </button>
        )}
      </div>

      <p className="text-small text-faint" style={{ textAlign: "center", marginTop: "var(--space-6)" }}>
        ATOMIC · Small actions. Compounding change.
      </p>
    </div>
  );
}
