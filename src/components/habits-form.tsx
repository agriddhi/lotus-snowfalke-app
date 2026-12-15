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

/**
 * Habit tracker — local-device slice (Phase 3).
 * Habits + completions save only to this browser's localStorage.
 * No streaks, scores, reminders, sync, or points in this milestone;
 * an unchecked day is just an empty dot, never a loss or warning.
 */
function newHabitId(): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `habit-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

export function HabitsForm() {
  const [habits, setHabits] = useState<Habit[]>([]);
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
        setHabits(parseHabits(window.localStorage.getItem(HABITS_STORAGE_KEY)));
      } catch {
        setHabits([]);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next: Habit[]) {
    setHabits(next);
    try {
      window.localStorage.setItem(HABITS_STORAGE_KEY, serializeHabits(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateHabitName(newName);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    persist([
      ...habits,
      buildHabit(newHabitId(), newName, new Date().toISOString()),
    ]);
    setNewName("");
    setError(null);
    setStatus("Habit added on this device ♡");
  }

  function handleToggle(habit: Habit) {
    if (!todayKey) return;
    persist(
      habits.map((entry) =>
        entry.id === habit.id ? toggleHabitCompletion(entry, todayKey) : entry,
      ),
    );
    setError(null);
    setStatus(null);
  }

  function handleSaveEdit(id: string) {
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
    setError(null);
    setStatus("Habit renamed on this device ♡");
  }

  function handleDelete(id: string) {
    persist(habits.filter((entry) => entry.id !== id));
    setConfirmDeleteId(null);
    if (editingId === id) setEditingId(null);
    setStatus("Habit deleted from this device.");
  }

  return (
    <>
      <form className="panel profile-form" onSubmit={handleCreate} noValidate>
        <h2>New habit</h2>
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
