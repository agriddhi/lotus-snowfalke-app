/**
 * Goals & tasks (Milestone 5, local-device slice).
 * Versioned safe localStorage following the journal/habits pattern.
 * A goal has a description, category, optional target date, priority,
 * checkable milestones, and tasks. One-off tasks complete once;
 * recurring tasks complete per local date (completions list).
 * Cloud persistence (tables + RLS) is a later increment — this
 * slice is explicitly device-only, labeled in the UI.
 */

export const GOALS_STORAGE_KIND = "lotus-goals";
export const GOALS_STORAGE_VERSION = 1;
export const GOALS_STORAGE_KEY = "lotus-goals-v1";

export const GOAL_TITLE_MAX = 80;
export const GOAL_DESCRIPTION_MAX = 500;
export const TASK_TITLE_MAX = 120;

export const GOAL_CATEGORIES = [
  { id: "learning", label: "Learning" },
  { id: "health", label: "Health" },
  { id: "career", label: "Career & study" },
  { id: "personal", label: "Personal" },
  { id: "creativity", label: "Creativity" },
  { id: "wellbeing", label: "Wellbeing" },
] as const;
export type GoalCategory = (typeof GOAL_CATEGORIES)[number]["id"];
export const DEFAULT_GOAL_CATEGORY: GoalCategory = "personal";

export const GOAL_PRIORITIES = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
] as const;
export type GoalPriority = (typeof GOAL_PRIORITIES)[number]["id"];

export type TaskRecurrence = "none" | "daily" | "weekly";

export type GoalTask = {
  id: string;
  title: string;
  dueDate: string | null; // local YYYY-MM-DD
  recurring: TaskRecurrence;
  completions: string[]; // sorted unique local date keys
};

export type GoalMilestone = {
  id: string;
  title: string;
  done: boolean;
};

export type Goal = {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  targetDate: string | null;
  priority: GoalPriority;
  milestones: GoalMilestone[];
  tasks: GoalTask[];
  createdAt: string; // ISO timestamp
};

export type GoalDraft = {
  title: string;
  description?: string;
  category?: GoalCategory;
  targetDate?: string | null;
  priority?: GoalPriority;
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_KEY_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function isGoalCategory(value: unknown): value is GoalCategory {
  return (
    typeof value === "string" &&
    GOAL_CATEGORIES.some((category) => category.id === value)
  );
}

export function isGoalPriority(value: unknown): value is GoalPriority {
  return (
    typeof value === "string" &&
    GOAL_PRIORITIES.some((priority) => priority.id === value)
  );
}

export function validateGoalDraft(draft: GoalDraft): string | null {
  if (draft.title.trim().length === 0) {
    return "Give your goal a short title first.";
  }
  if (draft.title.trim().length > GOAL_TITLE_MAX) {
    return `Keep the goal title under ${GOAL_TITLE_MAX} characters.`;
  }
  if ((draft.description ?? "").trim().length > GOAL_DESCRIPTION_MAX) {
    return `Keep the description under ${GOAL_DESCRIPTION_MAX} characters.`;
  }
  if (draft.targetDate !== undefined && draft.targetDate !== null) {
    if (!isDateKey(draft.targetDate)) {
      return "Target date must be a valid date (YYYY-MM-DD).";
    }
  }
  return null;
}

export function buildGoal(id: string, draft: GoalDraft, createdAt: string): Goal {
  return {
    id,
    title: draft.title.trim(),
    description: (draft.description ?? "").trim(),
    category: draft.category ?? DEFAULT_GOAL_CATEGORY,
    targetDate: draft.targetDate ?? null,
    priority: draft.priority ?? "medium",
    milestones: [],
    tasks: [],
    createdAt,
  };
}

export function buildTask(
  id: string,
  title: string,
  options: { dueDate?: string | null; recurring?: TaskRecurrence } = {},
): GoalTask {
  return {
    id,
    title: title.trim(),
    dueDate: options.dueDate ?? null,
    recurring: options.recurring ?? "none",
    completions: [],
  };
}

export function buildMilestone(id: string, title: string): GoalMilestone {
  return { id, title: title.trim(), done: false };
}

/** One-off tasks are done once completed at all; recurring tasks are done on a given date. */
export function isTaskDoneOn(task: GoalTask, dateKey: string): boolean {
  return task.completions.includes(dateKey);
}

export function isTaskComplete(task: GoalTask, todayKey: string): boolean {
  return task.recurring === "none"
    ? task.completions.length > 0
    : task.completions.includes(todayKey);
}

/** Toggle a task for a date (one-off: today stands in for its single completion). Pure. */
export function toggleTaskCompletion(task: GoalTask, dateKey: string): GoalTask {
  if (!isDateKey(dateKey)) return task;
  const completions = task.completions.includes(dateKey)
    ? task.completions.filter((day) => day !== dateKey)
    : [...task.completions, dateKey].sort();
  return { ...task, completions: [...new Set(completions)] };
}

export function goalTaskProgress(goal: Goal, todayKey: string): { done: number; total: number; percent: number } {
  const done = goal.tasks.filter((task) => isTaskComplete(task, todayKey)).length;
  const total = goal.tasks.length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export function serializeGoals(goals: Goal[]): string {
  return JSON.stringify({
    kind: GOALS_STORAGE_KIND,
    version: GOALS_STORAGE_VERSION,
    goals,
  });
}

function isValidTask(value: unknown): value is GoalTask {
  if (typeof value !== "object" || value === null) return false;
  const task = value as Partial<GoalTask>;
  return (
    typeof task.id === "string" &&
    task.id.length > 0 &&
    typeof task.title === "string" &&
    task.title.trim().length > 0 &&
    task.title.length <= TASK_TITLE_MAX &&
    (task.dueDate === null || task.dueDate === undefined || isDateKey(task.dueDate)) &&
    (task.recurring === "none" || task.recurring === "daily" || task.recurring === "weekly") &&
    Array.isArray(task.completions) &&
    task.completions.every((day) => typeof day === "string" && isDateKey(day))
  );
}

function normalizeTask(task: GoalTask): GoalTask {
  return {
    ...task,
    title: task.title.trim(),
    dueDate: task.dueDate ?? null,
    recurring: task.recurring ?? "none",
    completions: [...new Set(task.completions)].sort(),
  };
}

function isValidMilestone(value: unknown): value is GoalMilestone {
  if (typeof value !== "object" || value === null) return false;
  const milestone = value as Partial<GoalMilestone>;
  return (
    typeof milestone.id === "string" &&
    milestone.id.length > 0 &&
    typeof milestone.title === "string" &&
    milestone.title.trim().length > 0 &&
    milestone.title.length <= TASK_TITLE_MAX &&
    typeof milestone.done === "boolean"
  );
}

function isValidGoal(value: unknown): value is Goal {
  if (typeof value !== "object" || value === null) return false;
  const goal = value as Partial<Goal>;
  return (
    typeof goal.id === "string" &&
    goal.id.length > 0 &&
    goal.id.length <= 100 &&
    typeof goal.title === "string" &&
    goal.title.trim().length > 0 &&
    goal.title.length <= GOAL_TITLE_MAX &&
    (goal.description === undefined ||
      (typeof goal.description === "string" &&
        goal.description.length <= GOAL_DESCRIPTION_MAX)) &&
    (goal.category === undefined || isGoalCategory(goal.category)) &&
    (goal.targetDate === undefined ||
      goal.targetDate === null ||
      isDateKey(goal.targetDate)) &&
    (goal.priority === undefined || isGoalPriority(goal.priority)) &&
    typeof goal.createdAt === "string" &&
    !Number.isNaN(Date.parse(goal.createdAt)) &&
    Array.isArray(goal.milestones) &&
    goal.milestones.every(isValidMilestone) &&
    Array.isArray(goal.tasks) &&
    goal.tasks.every(isValidTask)
  );
}

function withGoalDefaults(goal: Goal): Goal {
  return {
    ...goal,
    description: goal.description ?? "",
    category: goal.category ?? DEFAULT_GOAL_CATEGORY,
    targetDate: goal.targetDate ?? null,
    priority: goal.priority ?? "medium",
    milestones: goal.milestones.map((m) => ({ ...m, title: m.title.trim() })),
    tasks: goal.tasks.map(normalizeTask),
  };
}

/** Safe parse: invalid goals dropped, nested tasks/milestones normalized. Never throws. */
export function parseGoals(raw: string | null): Goal[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== GOALS_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== GOALS_STORAGE_VERSION
    ) {
      return [];
    }
    const goals = (parsed as { goals?: unknown }).goals;
    if (!Array.isArray(goals)) return [];
    return goals
      .filter(isValidGoal)
      .map(withGoalDefaults)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}
