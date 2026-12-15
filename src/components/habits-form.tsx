"use client";

import { useEffect, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  HABITS_STORAGE_KEY,
  buildHabit,
  completionsInLastNDays,
  datesLastNDays,
  isCompletedOn,
  parseHabits,
  serializeHabits,
  toggleHabitCompletion,
  validateHabitName,
  type Habit,
} from "@/lib/habits";

type HabitsFormProps = {
  /** Cloud copies (signed-in server load); merged over local by id. */
  syncedHabits?: Habit[];
  /** When present, saves also sync privately to the signed-in account. */
  onSyncCreate?: (name: string) => Promise<Habit>;
  onSyncRename?: (id: string, name: string) => Promise<Habit>;
  onSyncSetCompletion?: (
    id: string,
    date: string,
    completed: boolean,
  ) => Promise<Habit>;
  onSyncDelete?: (id: string) => Promise<void>;
  syncLabel?: string;
};

/**
 * Habit tracker — local-first with optional account sync.
 * Always saves to this browser's localStorage. When signed in
 * (props supplied by the server page), synced habits also persist
 * to Supabase; a sync failure never loses the on-device save.
 * No streaks, scores, reminders, or points; an unchecked day is
 * just an empty dot, never a loss or warning.
 */
function newHabitId(): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `habit-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

export function HabitsForm({
  syncedHabits = [],
  onSyncCreate,
  onSyncRename,
  onSyncSetCompletion,
  onSyncDelete,
  syncLabel,
}: HabitsFormProps = {}) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [syncedIds, setSyncedIds] = useState<string[]>(
    syncedHabits.map((habit) => habit.id),
  );
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [last7, setLast7] = useState<string[]>([]);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      setLast7(datesLastNDays(key, 7));
      try {
        const local = parseHabits(window.localStorage.getItem(HABITS_STORAGE_KEY));
        // Cloud copies win per-id; cloud-only habits append in creation order.
        const cloudById = new Map(syncedHabits.map((habit) => [habit.id, habit]));
        const merged = local.map((habit) => cloudById.get(habit.id) ?? habit);
        for (const cloud of [...syncedHabits].sort((a, b) =>
          a.createdAt.localeCompare(b.createdAt),
        )) {
          if (!merged.some((habit) => habit.id === cloud.id)) merged.push(cloud);
        }
        setHabits(merged);
        setSyncedIds(syncedHabits.map((habit) => habit.id));
        try {
          window.localStorage.setItem(HABITS_STORAGE_KEY, serializeHabits(merged));
        } catch {
          /* cache write is best-effort */
        }
      } catch {
        setHabits([]);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount; syncedHabits is the initial server-passed cloud snapshot
  }, []);

  function persist(next: Habit[]) {
    setHabits(next);
    try {
      window.localStorage.setItem(HABITS_STORAGE_KEY, serializeHabits(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateHabitName(newName);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const localHabit = buildHabit(newHabitId(), newName, new Date().toISOString());
    persist([...habits, localHabit]);
    setNewName("");
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(localHabit.name);
        persist([saved, ...habits]);
        setSyncedIds((ids) => [...ids, saved.id]);
        setError(null);
        setStatus("Habit added on this device and synced to your account ♡");
      } catch {
        setError(
          "Saved on this device, but account sync failed. Check your connection, then mark it done to retry sync.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Habit added on this device ♡");
  }

  async function handleToggle(habit: Habit) {
    if (!todayKey) return;
    const doneToday = isCompletedOn(habit, todayKey);
    const toggled = toggleHabitCompletion(habit, todayKey);
    let current = habits.map((entry) => (entry.id === habit.id ? toggled : entry));
    persist(current);
    setStatus(null);
    if (!onSyncCreate && !onSyncSetCompletion) {
      setError(null);
      return;
    }
    try {
      let targetId = habit.id;
      if (!syncedIds.includes(targetId) && onSyncCreate) {
        // First sync for a device-only habit: create in cloud, then
        // replay its existing local completions (except today's, below).
        const created = await onSyncCreate(toggled.name);
        targetId = created.id;
        current = current.map((entry) =>
          entry.id === habit.id
            ? { ...created, completions: toggled.completions }
            : entry,
        );
        persist(current);
        setSyncedIds((ids) => [...ids, created.id]);
        if (onSyncSetCompletion) {
          for (const day of toggled.completions.filter((d) => d !== todayKey)) {
            const saved = await onSyncSetCompletion(created.id, day, true);
            current = current.map((entry) => (entry.id === created.id ? saved : entry));
            persist(current);
          }
        }
      }
      if (onSyncSetCompletion && (syncedIds.includes(habit.id) || targetId !== habit.id)) {
        const saved = await onSyncSetCompletion(targetId, todayKey, !doneToday);
        persist(current.map((entry) => (entry.id === targetId ? saved : entry)));
      }
      setError(null);
    } catch {
      setError(
        "Saved on this device, but account sync failed. Check your connection and tap again to retry sync.",
      );
    }
  }

  async function handleSaveEdit(id: string) {
    const problem = validateHabitName(editName);
    if (problem) {
      setError(problem);
      return;
    }
    persist(
      habits.map((entry) =>
        entry.id === id ? { ...entry, name: editName.trim() } : entry,
      ),
    );
    setEditingId(null);
    if (syncedIds.includes(id) && onSyncRename) {
      try {
        const saved = await onSyncRename(id, editName.trim());
        persist(habits.map((entry) => (entry.id === id ? saved : entry)));
        setError(null);
        setStatus("Habit renamed on this device and synced ♡");
      } catch {
        setError(
          "Renamed on this device, but account sync failed. Check your connection and save again to retry.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Habit renamed on this device ♡");
  }

  async function handleDelete(id: string) {
    persist(habits.filter((entry) => entry.id !== id));
    setConfirmDeleteId(null);
    if (editingId === id) setEditingId(null);
    const wasSynced = syncedIds.includes(id);
    setSyncedIds((ids) => ids.filter((syncedId) => syncedId !== id));
    if (wasSynced && onSyncDelete) {
      try {
        await onSyncDelete(id);
        setError(null);
        setStatus("Habit deleted on this device and from your account.");
      } catch {
        setError(
          "Deleted on this device, but account delete failed. Sign in and try deleting again.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Habit deleted from this device.");
  }

  return (
    <>
      <form className="panel profile-form" onSubmit={handleCreate} noValidate>
        <h2>New habit</h2>
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <div className="profile-form-field">
          <label htmlFor="habit-name">Habit name</label>
          <input
            id="habit-name"
            type="text"
            value={newName}
            maxLength={80}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="e.g. Read 20 minutes, Drink water, Evening walk"
          />
        </div>
        {error ? (
          <p className="error-message" role="alert">
            {error}
          </p>
        ) : null}
        {status ? (
          <p className="success-message" role="status">
            {status}
          </p>
        ) : null}
        <div className="inline-actions">
          <button type="submit">Add habit</button>
        </div>
        <p className="motion-note">
          Small and kind beats perfect. You can rename or delete a habit
          anytime below.
        </p>
      </form>

      <section className="panel" aria-labelledby="habits-list-heading">
        <h2 id="habits-list-heading">Your habits on this device</h2>
        {!loaded ? (
          <p role="status" aria-live="polite">
            Loading your habits…
          </p>
        ) : habits.length === 0 ? (
          <p className="motion-note">
            No habits yet — add one above when you&apos;re ready. Missing a
            day never takes anything away here.
          </p>
        ) : (
          <div className="stack-list">
            {habits.map((habit) => {
              const doneToday = todayKey ? isCompletedOn(habit, todayKey) : false;
              const last7Count = todayKey
                ? completionsInLastNDays(habit, todayKey, 7)
                : 0;
              return (
                <article className="empty-state" key={habit.id}>
                  {editingId === habit.id ? (
                    <>
                      <div className="profile-form-field">
                        <label htmlFor={`habit-edit-${habit.id}`}>Habit name</label>
                        <input
                          id={`habit-edit-${habit.id}`}
                          type="text"
                          value={editName}
                          maxLength={80}
                          onChange={(event) => setEditName(event.target.value)}
                        />
                      </div>
                      <div className="inline-actions">
                        <button type="button" onClick={() => handleSaveEdit(habit.id)}>
                          Save name
                        </button>
                        <button type="button" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3>{habit.name}</h3>
                      <p className="habit-week" aria-hidden="true">
                        {last7.map((day) => (
                          <span
                            key={day}
                            className={
                              habit.completions.includes(day)
                                ? "habit-dot habit-dot--done"
                                : "habit-dot"
                            }
                          >
                            {Number(day.slice(8))}
                          </span>
                        ))}
                        <span className="motion-note">
                          {last7Count} of last 7 days · {habit.completions.length}{" "}
                          check-ins on this device
                        </span>
                      </p>
                      <p className="sr-only">
                        {last7Count} completions in the last 7 days.
                      </p>
                      {confirmDeleteId === habit.id ? (
                        <>
                          <p role="alert">
                            Delete this habit and its history from this device?
                          </p>
                          <div className="inline-actions">
                            <button type="button" onClick={() => handleDelete(habit.id)}>
                              Yes, delete it
                            </button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)}>
                              Keep it
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="inline-actions">
                          <button
                            type="button"
                            aria-pressed={doneToday}
                            onClick={() => handleToggle(habit)}
                          >
                            {doneToday ? "Done today ✓ (tap to undo)" : "Mark done today"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(habit.id);
                              setEditName(habit.name);
                              setConfirmDeleteId(null);
                              setError(null);
                            }}
                          >
                            Rename
                          </button>
                          <button type="button" onClick={() => setConfirmDeleteId(habit.id)}>
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
