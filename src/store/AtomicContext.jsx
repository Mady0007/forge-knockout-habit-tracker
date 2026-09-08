import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from "react";
import * as storage from "../lib/storage.js";
import { generateSampleData } from "../lib/sampleData.js";
import { todayISO } from "../lib/dates.js";
import { computeAtomicPoints, getLevelInfo } from "../lib/analytics/gamification.js";

const AtomicContext = createContext(null);

export function AtomicProvider({ children }) {
  const [habits, setHabits] = useState(() => storage.loadHabits());
  const [lifestyle, setLifestyle] = useState(() => storage.loadLifestyle());
  const [reductions, setReductions] = useState(() => storage.loadReductions());
  const [goals, setGoals] = useState(() => storage.loadGoals());
  const [challenges, setChallenges] = useState(() => storage.loadChallenges());
  const [settings, setSettings] = useState(() => storage.loadSettings());
  const [undoBuffer, setUndoBuffer] = useState(null); // { habit, index }
  const undoTimer = useRef(null);

  useEffect(() => {
    storage.saveHabits(habits);
  }, [habits]);
  useEffect(() => {
    storage.saveLifestyle(lifestyle);
  }, [lifestyle]);
  useEffect(() => {
    storage.saveReductions(reductions);
  }, [reductions]);
  useEffect(() => {
    storage.saveGoals(goals);
  }, [goals]);
  useEffect(() => {
    storage.saveChallenges(challenges);
  }, [challenges]);
  useEffect(() => {
    storage.saveSettings(settings);
  }, [settings]);

  // ---- Habits -------------------------------------------------------------
  const addHabit = useCallback((fields) => {
    const habit = storage.makeHabit(fields);
    setHabits((prev) => [...prev, habit]);
    return habit;
  }, []);

  const updateHabit = useCallback((id, patch) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const deleteHabit = useCallback(
    (id) => {
      setHabits((prev) => {
        const index = prev.findIndex((h) => h.id === id);
        if (index === -1) return prev;
        setUndoBuffer({ habit: prev[index], index });
        clearTimeout(undoTimer.current);
        undoTimer.current = setTimeout(() => setUndoBuffer(null), 6000);
        return prev.filter((h) => h.id !== id);
      });
    },
    [],
  );

  const undoDelete = useCallback(() => {
    if (!undoBuffer) return;
    setHabits((prev) => {
      const next = [...prev];
      next.splice(Math.min(undoBuffer.index, next.length), 0, undoBuffer.habit);
      return next;
    });
    setUndoBuffer(null);
    clearTimeout(undoTimer.current);
  }, [undoBuffer]);

  const logHabit = useCallback((habitId, date, entry) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const logs = { ...h.logs };
        if (entry === null) {
          delete logs[date];
        } else {
          logs[date] = { status: null, size: null, time: null, reason: null, note: "", ...logs[date], ...entry };
        }
        return { ...h, logs };
      }),
    );
  }, []);

  // Fast-path tap: toggle today's "done" at full size, matching the original
  // scaffold's one-tap feel for the common case.
  const toggleDoneToday = useCallback((habitId, size = "full") => {
    const today = todayISO();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const isDone = h.logs[today]?.status === "done";
        const logs = { ...h.logs };
        if (isDone) {
          delete logs[today];
        } else {
          logs[today] = { status: "done", size, time: null, reason: null, note: "" };
        }
        return { ...h, logs };
      }),
    );
  }, []);

  // ---- Lifestyle ------------------------------------------------------------
  const saveLifestyleEntry = useCallback((date, partial) => {
    setLifestyle((prev) => ({ ...prev, [date]: { ...prev[date], ...partial } }));
  }, []);

  // ---- Reductions -----------------------------------------------------------
  const addReduction = useCallback((fields) => {
    const reduction = storage.makeReduction(fields);
    setReductions((prev) => [...prev, reduction]);
    return reduction;
  }, []);

  const logReductionEntry = useCallback((reductionId, date, quantity) => {
    setReductions((prev) =>
      prev.map((r) => {
        if (r.id !== reductionId) return r;
        const entries = r.entries.filter((e) => e.date !== date);
        if (quantity > 0) entries.push({ date, quantity });
        return { ...r, entries };
      }),
    );
  }, []);

  const deleteReduction = useCallback((id) => {
    setReductions((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // ---- Goals ------------------------------------------------------------
  const addGoal = useCallback((text) => {
    const goal = storage.makeGoal(text);
    setGoals((prev) => [...prev, goal]);
    return goal;
  }, []);

  const linkHabitsToGoal = useCallback((goalId, habitIds) => {
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, habitIds: [...new Set([...g.habitIds, ...habitIds])] } : g)));
  }, []);

  // ---- Challenges ------------------------------------------------------------
  const addChallenge = useCallback((fields) => {
    const challenge = storage.makeChallenge(fields);
    setChallenges((prev) => [...prev, challenge]);
    return challenge;
  }, []);

  const addChallengeParticipant = useCallback((challengeId, name) => {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id !== challengeId) return c;
        if (c.participants.some((p) => p.name === name)) return c;
        return { ...c, participants: [...c.participants, { name, entries: [] }] };
      }),
    );
  }, []);

  const logChallengeProgress = useCallback((challengeId, participantName, date) => {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id !== challengeId) return c;
        const participants = c.participants.map((p) => {
          if (p.name !== participantName) return p;
          const entries = p.entries.includes(date) ? p.entries.filter((d) => d !== date) : [...p.entries, date];
          return { ...p, entries };
        });
        return { ...c, participants };
      }),
    );
  }, []);

  const deleteChallenge = useCallback((id) => {
    setChallenges((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // ---- Sample data ------------------------------------------------------------
  const loadSampleData = useCallback(() => {
    const sample = generateSampleData();
    setHabits(sample.habits);
    setLifestyle(sample.lifestyle);
    setReductions(sample.reductions);
    setGoals(sample.goals);
    setChallenges([]);
    setSettings((prev) => ({ ...prev, sampleDataActive: true }));
  }, []);

  const clearSampleData = useCallback(() => {
    setHabits([]);
    setLifestyle({});
    setReductions([]);
    setGoals([]);
    setChallenges([]);
    setSettings((prev) => ({ ...prev, sampleDataActive: false }));
  }, []);

  // ---- Export / import ------------------------------------------------------------
  const exportData = useCallback(() => storage.exportAllData(), []);
  const importData = useCallback((data) => {
    storage.importAllData(data);
    setHabits(storage.loadHabits());
    setLifestyle(storage.loadLifestyle());
    setReductions(storage.loadReductions());
    setGoals(storage.loadGoals());
    setChallenges(storage.loadChallenges());
    setSettings(storage.loadSettings());
  }, []);

  const setEnergyMode = useCallback((mode) => {
    setSettings((prev) => ({ ...prev, energyMode: mode }));
  }, []);

  // ---- Gamification ------------------------------------------------------------
  // Points and level are always derived live from real stored data — never a
  // separate counter that could drift out of sync with what actually happened.
  const levelInfo = useMemo(() => {
    const points = computeAtomicPoints({ habits, lifestyle, reductions, challenges });
    return getLevelInfo(points);
  }, [habits, lifestyle, reductions, challenges]);

  const justLeveledUp = levelInfo.index > (settings.lastSeenLevel ?? 0);

  const acknowledgeLevelUp = useCallback(() => {
    setSettings((prev) => ({ ...prev, lastSeenLevel: levelInfo.index }));
  }, [levelInfo.index]);

  const value = useMemo(
    () => ({
      habits,
      lifestyle,
      reductions,
      goals,
      challenges,
      settings,
      levelInfo,
      justLeveledUp,
      acknowledgeLevelUp,
      undoBuffer,
      addHabit,
      updateHabit,
      deleteHabit,
      undoDelete,
      logHabit,
      toggleDoneToday,
      saveLifestyleEntry,
      addReduction,
      logReductionEntry,
      deleteReduction,
      addGoal,
      linkHabitsToGoal,
      addChallenge,
      addChallengeParticipant,
      logChallengeProgress,
      deleteChallenge,
      loadSampleData,
      clearSampleData,
      exportData,
      importData,
      setEnergyMode,
    }),
    [
      habits,
      lifestyle,
      reductions,
      goals,
      challenges,
      settings,
      levelInfo,
      justLeveledUp,
      acknowledgeLevelUp,
      undoBuffer,
      addHabit,
      updateHabit,
      deleteHabit,
      undoDelete,
      logHabit,
      toggleDoneToday,
      saveLifestyleEntry,
      addReduction,
      logReductionEntry,
      deleteReduction,
      addGoal,
      linkHabitsToGoal,
      addChallenge,
      addChallengeParticipant,
      logChallengeProgress,
      deleteChallenge,
      loadSampleData,
      clearSampleData,
      exportData,
      importData,
      setEnergyMode,
    ],
  );

  return <AtomicContext.Provider value={value}>{children}</AtomicContext.Provider>;
}

export function useAtomic() {
  const ctx = useContext(AtomicContext);
  if (!ctx) throw new Error("useAtomic must be used within AtomicProvider");
  return ctx;
}
