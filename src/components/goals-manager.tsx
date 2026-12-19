"use client";

import { useEffect, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  GOAL_CATEGORIES,
  GOAL_PRIORITIES,
  GOALS_STORAGE_KEY,
  buildGoal,
  buildMilestone,
  buildTask,
  goalTaskProgress,
  isTaskComplete,
  parseGoals,
  serializeGoals,
  toggleTaskCompletion,
  validateGoalDraft,
  type Goal,
  type GoalCategory,
  type GoalPriority,
  type TaskRecurrence,
} from "@/lib/goals";
import { buildMonthGrid, monthKey } from "@/lib/journal";

function newId(prefix: string): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

type TaskDraft = { title: string; dueDate: string; recurring: TaskRecurrence };

const EMPTY_TASK_DRAFT: TaskDraft = { title: "", dueDate: "", recurring: "none" };

/**
 * Goals & tasks — local-device slice (Milestone 5).
 * Goals break into checkable milestones and tasks (one-off or
 * recurring with per-day completions). Everything persists only
 * in this browser in this milestone; the page copy says so and
 * cloud persistence is a later increment. No scores or penalties —
 * progress bars only ever show what is already done.
 */
export function GoalsManager() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GoalCategory>("personal");
  const [targetDate, setTargetDate] = useState("");
  const [priority, setPriority] = useState<GoalPriority>("medium");
  const [taskDrafts, setTaskDrafts] = useState<Record<string, TaskDraft>>({});
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteGoalId, setConfirmDeleteGoalId] = useState<string | null>(null);
  const [calendarCursor, setCalendarCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setTodayKey(checkInDateKey());
      try {
        setGoals(parseGoals(window.localStorage.getItem(GOALS_STORAGE_KEY)));
      } catch {
        setGoals([]);
      }
      const now = new Date();
      setCalendarCursor({ year: now.getFullYear(), month: now.getMonth() });
      setCurrentMonthKey(monthKey(now.getFullYear(), now.getMonth()));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next: Goal[]) {
    setGoals(next);
    try {
      window.localStorage.setItem(GOALS_STORAGE_KEY, serializeGoals(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function updateGoal(goalId: string, update: (goal: Goal) => Goal) {
    persist(goals.map((goal) => (goal.id === goalId ? update(goal) : goal)));
  }

  function handleCreateGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = {
      title,
      description,
      category,
      targetDate: targetDate || null,
      priority,
    };
    const problem = validateGoalDraft(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    persist([buildGoal(newId("goal"), draft, new Date().toISOString()), ...goals]);
    setTitle("");
    setDescription("");
    setTargetDate("");
    setError(null);
    setStatus("Goal created on this device ♡ Add its first task below.");
  }

  function taskDraftFor(goalId: string): TaskDraft {
    return taskDrafts[goalId] ?? EMPTY_TASK_DRAFT;
  }

  function setTaskDraft(goalId: string, patch: Partial<TaskDraft>) {
    setTaskDrafts((current) => ({
      ...current,
      [goalId]: { ...taskDraftFor(goalId), ...patch },
    }));
  }

  function handleAddTask(goalId: string) {
    const draft = taskDraftFor(goalId);
    if (!draft.title.trim()) {
      setError("Give the task a short title first.");
      return;
    }
    if (draft.title.trim().length > 120) {
      setError("Keep the task title under 120 characters.");
      return;
    }
    updateGoal(goalId, (goal) => ({
      ...goal,
      tasks: [
        ...goal.tasks,
        buildTask(newId("task"), draft.title, {
          dueDate: draft.dueDate || null,
          recurring: draft.recurring,
        }),
      ],
    }));
    setTaskDrafts((current) => ({ ...current, [goalId]: EMPTY_TASK_DRAFT }));
    setError(null);
  }

  function handleAddMilestone(goalId: string) {
    const milestoneTitle = (milestoneDrafts[goalId] ?? "").trim();
    if (!milestoneTitle) {
      setError("Write the milestone first.");
      return;
    }
    updateGoal(goalId, (goal) => ({
      ...goal,
      milestones: [...goal.milestones, buildMilestone(newId("milestone"), milestoneTitle)],
    }));
    setMilestoneDrafts((current) => ({ ...current, [goalId]: "" }));
    setError(null);
  }

  function shiftCalendar(delta: number) {
    if (!calendarCursor) return;
    const next = new Date(calendarCursor.year, calendarCursor.month + delta, 1);
    setCalendarCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  if (!loaded || !todayKey) {
    return (
      <section className="panel" aria-labelledby="goals-loading-heading">
        <h2 id="goals-loading-heading">Goals &amp; Tasks</h2>
        <p role="status" aria-live="polite">
          Loading your goals on this device…
        </p>
      </section>
    );
  }

  const dueDays = new Set<string>();
  for (const goal of goals) {
    if (goal.targetDate) dueDays.add(goal.targetDate);
    for (const task of goal.tasks) {
      if (task.dueDate) dueDays.add(task.dueDate);
      for (const day of task.completions) dueDays.add(day);
    }
  }
  const milestonesDone = goals.reduce(
    (sum, goal) => sum + goal.milestones.filter((m) => m.done).length,
    0,
  );
  const milestonesTotal = goals.reduce((sum, goal) => sum + goal.milestones.length, 0);

  return (
    <>
      <form className="panel profile-form" onSubmit={handleCreateGoal} noValidate>
        <h2>New goal</h2>
        <div className="profile-form-field">
          <label htmlFor="goal-title">Goal title</label>
          <input
            id="goal-title"
            type="text"
            value={title}
            maxLength={80}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Read 12 books this year"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="goal-description">Description (optional)</label>
          <textarea
            id="goal-description"
            rows={3}
            maxLength={500}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Why it matters, in your words…"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="goal-category">Category</label>
          <select
            id="goal-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as GoalCategory)}
          >
            {GOAL_CATEGORIES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>
        <div className="profile-form-field">
          <label htmlFor="goal-target-date">Target date (optional)</label>
          <input
            id="goal-target-date"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="goal-priority">Priority</label>
          <select
            id="goal-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as GoalPriority)}
          >
            {GOAL_PRIORITIES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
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
          <button type="submit" className="account-link--primary">
            Create goal ◎
          </button>
        </div>
      </form>

      {calendarCursor ? (
        <section className="panel" aria-labelledby="goals-calendar-heading">
          <div className="calendar-head">
            <button type="button" aria-label="Previous month" onClick={() => shiftCalendar(-1)}>
              ‹
            </button>
            <h2 id="goals-calendar-heading" className="calendar-title">
              {new Date(calendarCursor.year, calendarCursor.month, 1).toLocaleString(
                undefined,
                { month: "long", year: "numeric" },
              )}
            </h2>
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
                      dueDays.has(key)
                        ? "calendar-day calendar-day--has-entry"
                        : "calendar-day"
                    }
                  >
                    {day}
                  </span>
                );
              })}
          </div>
          <p className="motion-note">
            Highlighted days have a goal target, a task due date, or a
            completed task.
          </p>
        </section>
      ) : null}

      <section className="panel" aria-labelledby="goals-list-heading">
        <h2 id="goals-list-heading">Your goals on this device</h2>
        {goals.length === 0 ? (
          <p className="motion-note">
            No goals yet — create one above when you&apos;re ready. Breaking
            it into milestones and tiny tasks makes it feel doable.
          </p>
        ) : (
          <>
            <p className="motion-note" role="status">
              Milestones reached: {milestonesDone} of {milestonesTotal}
            </p>
            <div className="stack-list">
              {goals.map((goal) => {
                const progress = goalTaskProgress(goal, todayKey);
                const draft = taskDraftFor(goal.id);
                return (
                  <article className="empty-state" key={goal.id}>
                    <h3>{goal.title}</h3>
                    <p className="tag-row">
                      <span className="status-chip">
                        {GOAL_CATEGORIES.find((c) => c.id === goal.category)?.label ??
                          goal.category}
                      </span>
                      <span className="status-chip">
                        Priority: {goal.priority}
                      </span>
                      {goal.targetDate ? (
                        <span className="status-chip">Target {goal.targetDate}</span>
                      ) : null}
                    </p>
                    {goal.description ? <p>{goal.description}</p> : null}

                    <p className="motion-note">
                      Tasks: {progress.done}/{progress.total} done
                      {goal.tasks.length > 0 ? ` (${progress.percent}%)` : ""}
                    </p>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-valuenow={progress.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progress on ${goal.title}`}
                    >
                      <div
                        className="progress-fill"
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>

                    {goal.milestones.length > 0 ? (
                      <ul className="checkin-history">
                        {goal.milestones.map((milestone) => (
                          <li key={milestone.id}>
                            <button
                              type="button"
                              className="text-button"
                              aria-pressed={milestone.done}
                              aria-label={`${milestone.done ? "Mark milestone not done" : "Mark milestone done"}: ${milestone.title}`}
                              onClick={() =>
                                updateGoal(goal.id, (current) => ({
                                  ...current,
                                  milestones: current.milestones.map((m) =>
                                    m.id === milestone.id ? { ...m, done: !m.done } : m,
                                  ),
                                }))
                              }
                            >
                              {milestone.done ? "✅" : "○"}
                            </button>{" "}
                            {milestone.title}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="inline-actions">
                      <input
                        aria-label={`New milestone for ${goal.title}`}
                        type="text"
                        value={milestoneDrafts[goal.id] ?? ""}
                        maxLength={120}
                        placeholder="Add a milestone…"
                        onChange={(event) =>
                          setMilestoneDrafts((current) => ({
                            ...current,
                            [goal.id]: event.target.value,
                          }))
                        }
                      />
                      <button type="button" onClick={() => handleAddMilestone(goal.id)}>
                        Add milestone
                      </button>
                    </div>

                    {goal.tasks.length > 0 ? (
                      <ul className="checkin-history">
                        {goal.tasks.map((task) => {
                          const done = isTaskComplete(task, todayKey);
                          return (
                            <li key={task.id} className="task-row">
                              <button
                                type="button"
                                className="text-button"
                                aria-pressed={done}
                                aria-label={`${done ? "Undo" : "Complete"} task: ${task.title}`}
                                onClick={() =>
                                  updateGoal(goal.id, (current) => ({
                                    ...current,
                                    tasks: current.tasks.map((entry) =>
                                      entry.id === task.id
                                        ? toggleTaskCompletion(entry, todayKey)
                                        : entry,
                                    ),
                                  }))
                                }
                              >
                                {done ? "✅" : "○"}
                              </button>{" "}
                              <span>
                                {task.title}
                                {task.dueDate ? ` · due ${task.dueDate}` : ""}
                                {task.recurring !== "none"
                                  ? ` · ${task.recurring} (${task.completions.length} completions)`
                                  : ""}
                              </span>{" "}
                              <button
                                type="button"
                                className="text-button"
                                aria-label={`Delete task: ${task.title}`}
                                onClick={() =>
                                  updateGoal(goal.id, (current) => ({
                                    ...current,
                                    tasks: current.tasks.filter((entry) => entry.id !== task.id),
                                  }))
                                }
                              >
                                ✕
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                    <div className="inline-actions">
                      <input
                        aria-label={`New task for ${goal.title}`}
                        type="text"
                        value={draft.title}
                        maxLength={120}
                        placeholder="Add a small next task…"
                        onChange={(event) =>
                          setTaskDraft(goal.id, { title: event.target.value })
                        }
                      />
                      <input
                        aria-label={`Due date for task in ${goal.title}`}
                        type="date"
                        value={draft.dueDate}
                        onChange={(event) =>
                          setTaskDraft(goal.id, { dueDate: event.target.value })
                        }
                      />
                      <select
                        aria-label={`Recurrence for task in ${goal.title}`}
                        value={draft.recurring}
                        onChange={(event) =>
                          setTaskDraft(goal.id, {
                            recurring: event.target.value as TaskRecurrence,
                          })
                        }
                      >
                        <option value="none">One-off</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                      <button type="button" onClick={() => handleAddTask(goal.id)}>
                        Add task
                      </button>
                    </div>

                    {confirmDeleteGoalId === goal.id ? (
                      <>
                        <p role="alert">
                          Delete this goal and all its tasks/milestones from
                          this device?
                        </p>
                        <div className="inline-actions">
                          <button
                            type="button"
                            onClick={() => {
                              persist(goals.filter((entry) => entry.id !== goal.id));
                              setConfirmDeleteGoalId(null);
                              setStatus("Goal deleted from this device.");
                            }}
                          >
                            Yes, delete goal
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteGoalId(null)}
                          >
                            Keep it
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="inline-actions">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGoalId(goal.id)}
                        >
                          Delete goal
                        </button>
                      </div>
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
