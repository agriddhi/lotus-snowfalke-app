"use client";

import { useEffect, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  HABIT_CATEGORIES,
  HABIT_FREQUENCIES,
  HABITS_STORAGE_KEY,
  buildHabit,
  completionsInLastNDays,
  datesLastNDays,
  habitConsistency,
  isCompletedOn,
  isScheduledOn,
  normalizeScheduledDays,
  parseHabits,
  serializeHabits,
  toggleHabitCompletion,
  validateHabitName,
  validateHabitOptions,
  type Habit,
  type HabitCategory,
  type HabitFrequency,
} from "@/lib/habits";
import { buildMonthGrid, monthKey } from "@/lib/journal";

export type HabitOptionsDraft = {
  category: HabitCategory;
  frequency: HabitFrequency;
  scheduledDays: number[];
  reminderTime: string | null;
};

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function frequencySummary(habit: Habit): string {
  if (habit.frequency === "daily") return "Every day";
  if (habit.frequency === "weekdays") return "Weekdays";
  return habit.scheduledDays.map((day) => WEEKDAY_LABELS[day]).join(" · ") || "Weekly";
}

function categoryLabel(category: HabitCategory): string {
  return HABIT_CATEGORIES.find((entry) => entry.id === category)?.label ?? category;
}

type HabitsFormProps = {
  /** Cloud copies (signed-in server load); merged over local by id. */
  syncedHabits?: Habit[];
  /** When present, saves also sync privately to the signed-in account. */
  onSyncCreate?: (name: string, options: HabitOptionsDraft) => Promise<Habit>;
  onSyncUpdate?: (id: string, input: { name: string } & HabitOptionsDraft) => Promise<Habit>;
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
  onSyncUpdate,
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
  const [newCategory, setNewCategory] = useState<HabitCategory>("personal-care");
  const [newFrequency, setNewFrequency] = useState<HabitFrequency>("daily");
  const [newScheduledDays, setNewScheduledDays] = useState<number[]>([]);
  const [newReminderTime, setNewReminderTime] = useState("");
  const [view, setView] = useState<"daily" | "weekly" | "monthly">("daily");
  const [calendarCursor, setCalendarCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<HabitCategory>("personal-care");
  const [editFrequency, setEditFrequency] = useState<HabitFrequency>("daily");
  const [editScheduledDays, setEditScheduledDays] = useState<number[]>([]);
  const [editReminderTime, setEditReminderTime] = useState("");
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
      const now = new Date();
      setCalendarCursor({ year: now.getFullYear(), month: now.getMonth() });
      setCurrentMonthKey(monthKey(now.getFullYear(), now.getMonth()));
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

  function optionsDraft(
    category: HabitCategory,
    frequency: HabitFrequency,
    scheduledDays: number[],
    reminderTime: string,
  ): HabitOptionsDraft {
    return {
      category,
      frequency,
      scheduledDays: normalizeScheduledDays(frequency, scheduledDays),
      reminderTime: reminderTime || null,
    };
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const options = optionsDraft(newCategory, newFrequency, newScheduledDays, newReminderTime);
    const problem =
      validateHabitName(newName) ??
      validateHabitOptions({
        category: options.category,
        frequency: options.frequency,
        scheduledDays: options.scheduledDays,
        reminderTime: options.reminderTime,
      });
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const localHabit = buildHabit(newHabitId(), newName, new Date().toISOString(), options);
    persist([...habits, localHabit]);
    setNewName("");
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(localHabit.name, options);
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
        const created = await onSyncCreate(toggled.name, {
          category: toggled.category,
          frequency: toggled.frequency,
          scheduledDays: toggled.scheduledDays,
          reminderTime: toggled.reminderTime,
        });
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

  function shiftCalendar(delta: number) {
    if (!calendarCursor) return;
    const next = new Date(calendarCursor.year, calendarCursor.month + delta, 1);
    setCalendarCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  async function handleSaveEdit(id: string) {
    const options = optionsDraft(
      editCategory,
      editFrequency,
      editScheduledDays,
      editReminderTime,
    );
    const problem =
      validateHabitName(editName) ??
      validateHabitOptions({
        category: options.category,
        frequency: options.frequency,
        scheduledDays: options.scheduledDays,
        reminderTime: options.reminderTime,
      });
    if (problem) {
      setError(problem);
      return;
    }
    const input = { name: editName.trim(), ...options };
    persist(
      habits.map((entry) => (entry.id === id ? { ...entry, ...input } : entry)),
    );
    setEditingId(null);
    if (syncedIds.includes(id) && onSyncUpdate) {
      try {
        const saved = await onSyncUpdate(id, input);
        persist(habits.map((entry) => (entry.id === id ? saved : entry)));
        setError(null);
        setStatus("Habit updated on this device and synced ♡");
      } catch {
        setError(
          "Saved on this device, but account sync failed. Check your connection and save again to retry.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Habit updated on this device ♡");
  }

  function toggleScheduledDay(
    days: number[],
    day: number,
    setter: (next: number[]) => void,
  ) {
    setter(
      days.includes(day)
        ? days.filter((item) => item !== day)
        : [...days, day].sort(),
    );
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

  const completionsByDay = new Map<string, number>();
  for (const habit of habits) {
    for (const day of habit.completions) {
      completionsByDay.set(day, (completionsByDay.get(day) ?? 0) + 1);
    }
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
        <div className="profile-form-field">
          <label htmlFor="habit-category">Category</label>
          <select
            id="habit-category"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value as HabitCategory)}
          >
            {HABIT_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
        <div className="profile-form-field">
          <label htmlFor="habit-frequency">Frequency</label>
          <select
            id="habit-frequency"
            value={newFrequency}
            onChange={(event) => setNewFrequency(event.target.value as HabitFrequency)}
          >
            {HABIT_FREQUENCIES.map((frequency) => (
              <option key={frequency.id} value={frequency.id}>
                {frequency.label}
              </option>
            ))}
          </select>
        </div>
        {newFrequency === "weekly" ? (
          <fieldset className="profile-form-privacy">
            <legend>Scheduled days</legend>
            <div className="checkin-mood-options">
              {WEEKDAY_LABELS.map((label, day) => (
                <button
                  key={label}
                  type="button"
                  className="mood-option mood-option--energy"
                  aria-pressed={newScheduledDays.includes(day)}
                  aria-label={`Toggle ${label}`}
                  onClick={() =>
                    toggleScheduledDay(newScheduledDays, day, setNewScheduledDays)
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}
        <div className="profile-form-field">
          <label htmlFor="habit-reminder">Reminder time (optional)</label>
          <input
            id="habit-reminder"
            type="time"
            value={newReminderTime}
            onChange={(event) => setNewReminderTime(event.target.value)}
          />
          <p className="motion-note">
            Saved with this habit on this device; your check-in reminder is
            the one that fires notifications in Settings.
          </p>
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
          <>
          <div className="theme-options segmented-control habit-view-toggle" role="group" aria-label="Habit view">
            {(["daily", "weekly", "monthly"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                onClick={() => setView(mode)}
              >
                {mode === "daily" ? "Daily" : mode === "weekly" ? "Weekly" : "Monthly"}
              </button>
            ))}
          </div>

          {view === "monthly" && calendarCursor ? (
            <div className="monthly-calendar">
              <div className="calendar-head">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftCalendar(-1)}
                >
                  ‹
                </button>
                <h3 className="calendar-title">
                  {new Date(calendarCursor.year, calendarCursor.month, 1).toLocaleString(
                    undefined,
                    { month: "long", year: "numeric" },
                  )}
                </h3>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={monthKey(calendarCursor.year, calendarCursor.month) >= currentMonthKey}
                  onClick={() => shiftCalendar(1)}
                >
                  ›
                </button>
              </div>
              <div className="calendar-grid" aria-hidden="true">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
                  <span key={label} className="calendar-weekday">
                    {label}
                  </span>
                ))}
                {buildMonthGrid(calendarCursor.year, calendarCursor.month)
                  .flat()
                  .map((day, index) => {
                    if (day === null) {
                      return <span key={`pad-${index}`} className="calendar-day calendar-empty" />;
                    }
                    const key = `${monthKey(calendarCursor.year, calendarCursor.month)}-${String(day).padStart(2, "0")}`;
                    return (
                      <span
                        key={key}
                        className={
                          completionsByDay.has(key)
                            ? "calendar-day calendar-day--has-entry"
                            : "calendar-day"
                        }
                      >
                        {day}
                      </span>
                    );
                  })}
              </div>
              <p className="sr-only">
                Days with habit completions in this month:{" "}
                {[...completionsByDay.keys()]
                  .filter((day) => day.startsWith(monthKey(calendarCursor.year, calendarCursor.month)))
                  .join(", ") || "none"}
              </p>
              <p className="motion-note">
                Highlighted days have at least one habit completed.
              </p>
            </div>
          ) : null}

          <div className="stack-list">
            {habits.map((habit) => {
              const doneToday = todayKey ? isCompletedOn(habit, todayKey) : false;
              const last7Count = todayKey
                ? completionsInLastNDays(habit, todayKey, 7)
                : 0;
              const consistency = todayKey
                ? habitConsistency(habit, todayKey, 28)
                : { scheduled: 0, done: 0, percent: null };
              const heatDays = todayKey ? datesLastNDays(todayKey, 35) : [];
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
                      <div className="profile-form-field">
                        <label htmlFor={`habit-edit-category-${habit.id}`}>Category</label>
                        <select
                          id={`habit-edit-category-${habit.id}`}
                          value={editCategory}
                          onChange={(event) =>
                            setEditCategory(event.target.value as HabitCategory)
                          }
                        >
                          {HABIT_CATEGORIES.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="profile-form-field">
                        <label htmlFor={`habit-edit-frequency-${habit.id}`}>Frequency</label>
                        <select
                          id={`habit-edit-frequency-${habit.id}`}
                          value={editFrequency}
                          onChange={(event) =>
                            setEditFrequency(event.target.value as HabitFrequency)
                          }
                        >
                          {HABIT_FREQUENCIES.map((frequency) => (
                            <option key={frequency.id} value={frequency.id}>
                              {frequency.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {editFrequency === "weekly" ? (
                        <fieldset className="profile-form-privacy">
                          <legend>Scheduled days</legend>
                          <div className="checkin-mood-options">
                            {WEEKDAY_LABELS.map((label, day) => (
                              <button
                                key={label}
                                type="button"
                                className="mood-option mood-option--energy"
                                aria-pressed={editScheduledDays.includes(day)}
                                aria-label={`Toggle ${label}`}
                                onClick={() =>
                                  toggleScheduledDay(
                                    editScheduledDays,
                                    day,
                                    setEditScheduledDays,
                                  )
                                }
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                      ) : null}
                      <div className="profile-form-field">
                        <label htmlFor={`habit-edit-reminder-${habit.id}`}>
                          Reminder time (optional)
                        </label>
                        <input
                          id={`habit-edit-reminder-${habit.id}`}
                          type="time"
                          value={editReminderTime}
                          onChange={(event) => setEditReminderTime(event.target.value)}
                        />
                      </div>
                      <div className="inline-actions">
                        <button type="button" onClick={() => void handleSaveEdit(habit.id)}>
                          Save changes
                        </button>
                        <button type="button" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3>{habit.name}</h3>
                      <p className="tag-row">
                        <span className="status-chip">
                          {categoryLabel(habit.category)}
                        </span>
                        <span className="status-chip">
                          {frequencySummary(habit)}
                        </span>
                        {habit.reminderTime ? (
                          <span className="status-chip">
                            ⏰ {habit.reminderTime}
                          </span>
                        ) : null}
                      </p>
                      <p className="habit-week" aria-hidden="true">
                        {last7.map((day) => {
                          const done = habit.completions.includes(day);
                          const scheduled = isScheduledOn(habit, day);
                          return (
                            <span
                              key={day}
                              className={
                                done
                                  ? "habit-dot habit-dot--done"
                                  : scheduled
                                    ? "habit-dot habit-dot--missed"
                                    : "habit-dot habit-dot--off"
                              }
                            >
                              {done ? "✓" : Number(day.slice(8))}
                            </span>
                          );
                        })}
                        <span className="motion-note">
                          {last7Count} of last 7 days · {habit.completions.length}{" "}
                          check-ins on this device
                        </span>
                      </p>
                      <p className="sr-only">
                        {last7Count} completions in the last 7 days, of{" "}
                        {consistency.scheduled} scheduled days in the last 28.
                      </p>
                      <p className="motion-note">
                        Last 28 days: {consistency.done}/
                        {consistency.scheduled} scheduled done
                        {consistency.percent !== null
                          ? ` (${consistency.percent}%)`
                          : ""}
                      </p>
                      {view === "weekly" ? (
                        <div className="heatmap-grid" aria-hidden="true">
                          {heatDays.map((day) => {
                            const done = habit.completions.includes(day);
                            const scheduled = isScheduledOn(habit, day);
                            return (
                              <span
                                key={day}
                                className={
                                  done
                                    ? "heatmap-day heatmap-day--done"
                                    : scheduled
                                      ? "heatmap-day heatmap-day--missed"
                                      : "heatmap-day heatmap-day--off"
                                }
                              >
                                {done ? "✓" : scheduled ? "·" : ""}
                              </span>
                            );
                          })}
                        </div>
                      ) : null}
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
                              setEditCategory(habit.category);
                              setEditFrequency(habit.frequency);
                              setEditScheduledDays(habit.scheduledDays);
                              setEditReminderTime(habit.reminderTime ?? "");
                              setConfirmDeleteId(null);
                              setError(null);
                            }}
                          >
                            Edit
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
          </>
        )}
      </section>
    </>
  );
}
