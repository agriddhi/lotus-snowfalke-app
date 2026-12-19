import { describe, expect, it } from "vitest";
import {
  buildGoal,
  buildMilestone,
  buildTask,
  goalTaskProgress,
  isTaskComplete,
  parseGoals,
  serializeGoals,
  toggleTaskCompletion,
  validateGoalDraft,
} from "./goals";

const NOW = "2026-12-16T10:00:00.000Z";
const TODAY = "2026-12-16";

describe("goal validation + build", () => {
  it("requires a short title; caps description; validates target date", () => {
    expect(validateGoalDraft({ title: "  " })).toMatch(/short title/);
    expect(validateGoalDraft({ title: "x".repeat(81) })).toMatch(/80/);
    expect(
      validateGoalDraft({ title: "Ok", description: "x".repeat(501) }),
    ).toMatch(/500/);
    expect(validateGoalDraft({ title: "Ok", targetDate: "2026-02-31" })).toMatch(
      /valid date/,
    );
    expect(validateGoalDraft({ title: "Ok", targetDate: "2027-01-31" })).toBeNull();
  });

  it("builds with defaults and empty tasks/milestones", () => {
    expect(buildGoal("g1", { title: "  Read more " }, NOW)).toEqual({
      id: "g1",
      title: "Read more",
      description: "",
      category: "personal",
      targetDate: null,
      priority: "medium",
      milestones: [],
      tasks: [],
      createdAt: NOW,
    });
  });
});

describe("tasks + progress", () => {
  it("one-off tasks complete once; recurring complete per day", () => {
    const once = buildTask("t1", "Book flight");
    expect(isTaskComplete(once, TODAY)).toBe(false);
    const done = toggleTaskCompletion(once, TODAY);
    expect(isTaskComplete(done, TODAY)).toBe(true);
    expect(isTaskComplete(done, "2026-12-17")).toBe(true); // one-off stays done

    const daily = buildTask("t2", "Morning pages", { recurring: "daily" });
    const doneToday = toggleTaskCompletion(daily, TODAY);
    expect(isTaskComplete(doneToday, TODAY)).toBe(true);
    expect(isTaskComplete(doneToday, "2026-12-17")).toBe(false);
    expect(toggleTaskCompletion(doneToday, TODAY).completions).toEqual([]);
    expect(toggleTaskCompletion(daily, "2026-02-31")).toEqual(daily);
  });

  it("goal progress counts completed tasks for today", () => {
    const goal = buildGoal("g1", { title: "G" }, NOW);
    goal.tasks = [
      toggleTaskCompletion(buildTask("t1", "One-off"), TODAY),
      buildTask("t2", "Daily", { recurring: "daily" }),
      buildTask("t3", "Later"),
    ];
    goal.milestones = [buildMilestone("m1", "Start")];
    expect(goalTaskProgress(goal, TODAY)).toEqual({ done: 1, total: 3, percent: 33 });
  });
});

describe("goal storage", () => {
  it("round-trips nested goals/tasks/milestones", () => {
    const goal = buildGoal("g1", { title: "Finish book", category: "learning" }, NOW);
    goal.tasks = [toggleTaskCompletion(buildTask("t1", "Chapter 1"), TODAY)];
    goal.milestones = [{ ...buildMilestone("m1", "First chapter"), done: true }];
    expect(parseGoals(serializeGoals([goal]))).toEqual([goal]);
  });

  it("returns [] for corrupt/foreign data and drops invalid goals", () => {
    expect(parseGoals(null)).toEqual([]);
    expect(parseGoals("nope")).toEqual([]);
    const good = buildGoal("g1", { title: "Good" }, NOW);
    const raw = JSON.stringify({
      kind: "lotus-goals",
      version: 1,
      goals: [
        good,
        { ...good, id: "g2", title: "  " },
        { ...good, id: "g3", tasks: [{ id: "t", title: "", dueDate: null, recurring: "none", completions: [] }] },
        { ...good, id: "g4", targetDate: "2026-13-01" },
      ],
    });
    expect(parseGoals(raw)).toEqual([good]);
  });

  it("legacy goals without optional fields parse with defaults", () => {
    const parsed = parseGoals(
      JSON.stringify({
        kind: "lotus-goals",
        version: 1,
        goals: [
          {
            id: "old",
            title: "Legacy",
            // description/category/targetDate/priority intentionally absent
            milestones: [],
            tasks: [],
            createdAt: NOW,
          },
        ],
      }),
    );
    expect(parsed[0]).toMatchObject({
      description: "",
      category: "personal",
      targetDate: null,
      priority: "medium",
    });
  });
});
