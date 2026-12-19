import { describe, expect, it } from "vitest";
import {
  POINT_AMOUNTS,
  PointsAuthorizationError,
  PointsValidationError,
  awardOwnPoints,
  getOwnPointsSummary,
  type AwardOutcome,
  type LedgerEntry,
  type PointsRepository,
} from "./points-service";

const USER = "user-a";
const OTHER = "user-b";
const TODAY = "2026-12-16";

class FakePointsRepository implements PointsRepository {
  entries: LedgerEntry[] = [];
  badgeRows: { badgeId: string; earnedAt: string }[] = [];
  awardCalls = 0;
  badgeCalls = 0;
  private counter = 0;

  async awardOwn(
    userId: string,
    input: Parameters<PointsRepository["awardOwn"]>[1],
  ): Promise<AwardOutcome> {
    this.awardCalls += 1;
    const existing = this.entries.find(
      (entry) =>
        entry.userId === userId &&
        entry.delta > 0 &&
        // idempotency simulated via reference+reason+delta identity in fake:
        entry.reason === input.reason &&
        entry.referenceDate === input.referenceDate &&
        (entry as LedgerEntry & { key?: string }).key === input.idempotencyKey,
    );
    if (existing) {
      return {
        awarded: false,
        entryId: existing.id,
        delta: existing.delta,
        reason: existing.reason as AwardOutcome["reason"],
        referenceDate: existing.referenceDate,
        createdAt: existing.createdAt,
      };
    }
    const amount = POINT_AMOUNTS[input.reason];
    const todayTotal = this.entries
      .filter((e) => e.userId === userId && e.referenceDate === input.referenceDate && e.delta > 0)
      .reduce((sum, e) => sum + e.delta, 0);
    if (todayTotal + amount > 50) {
      return {
        awarded: false,
        entryId: null,
        delta: 0,
        reason: input.reason,
        referenceDate: input.referenceDate as string,
        createdAt: "2026-12-16T12:00:00.000Z",
      };
    }
    this.counter += 1;
    const entry = {
      id: `ledger-${this.counter}`,
      userId,
      delta: amount,
      reason: input.reason,
      referenceDate: input.referenceDate,
      createdAt: "2026-12-16T12:00:00.000Z",
      key: input.idempotencyKey,
    } as LedgerEntry & { key: string };
    this.entries.push(entry);
    return {
      awarded: true,
      entryId: entry.id,
      delta: entry.delta,
      reason: entry.reason as AwardOutcome["reason"],
      referenceDate: entry.referenceDate,
      createdAt: entry.createdAt,
    };
  }

  async awardBadgesOwn() {
    this.badgeCalls += 1;
    if (this.badgeRows.length === 0) {
      this.badgeRows.push({ badgeId: "first-steps", earnedAt: "2026-12-16T12:00:00.000Z" });
      return ["first-steps"];
    }
    return [];
  }

  async getBalanceOwn(userId: string) {
    return this.entries
      .filter((e) => e.userId === userId)
      .reduce((sum, e) => sum + e.delta, 0);
  }

  async getTotalsOwn(userId: string) {
    const own = this.entries.filter((e) => e.userId === userId);
    return {
      earned: own.filter((e) => e.delta > 0).reduce((sum, e) => sum + e.delta, 0),
      spent: own.filter((e) => e.delta < 0).reduce((sum, e) => sum - e.delta, 0),
    };
  }

  async listOwn(userId: string, limit: number) {
    return this.entries.filter((e) => e.userId === userId).slice(0, limit);
  }

  async listBadgesOwn() {
    return this.badgeRows;
  }
}

const checkinInput = {
  reason: "daily_checkin",
  referenceDate: TODAY,
  idempotencyKey: `checkin:${TODAY}`,
};

describe("awardOwnPoints", () => {
  it("awards once, evaluates badges, and returns the server balance", async () => {
    const repo = new FakePointsRepository();
    const result = await awardOwnPoints(USER, checkinInput, repo);
    expect(result).toEqual({
      awarded: true,
      amount: 10,
      balance: 10,
      newBadges: ["first-steps"],
    });
  });

  it("replaying the same idempotency key never double-awards or re-evaluates badges", async () => {
    const repo = new FakePointsRepository();
    await awardOwnPoints(USER, checkinInput, repo);
    const replay = await awardOwnPoints(USER, checkinInput, repo);
    expect(replay.awarded).toBe(false);
    expect(replay.amount).toBe(0);
    expect(replay.balance).toBe(10);
    expect(repo.badgeCalls).toBe(1);
    expect(repo.entries).toHaveLength(1);
  });

  it("enforces the daily cap through the repository outcome", async () => {
    const repo = new FakePointsRepository();
    for (let i = 0; i < 11; i += 1) {
      await awardOwnPoints(
        USER,
        {
          reason: "habit_completion",
          referenceDate: TODAY,
          idempotencyKey: `habit:h${i}:${TODAY}`,
        },
        repo,
      );
    }
    expect(await repo.getBalanceOwn(USER)).toBe(50);
  });

  it("validates auth, reason, date, and key without touching the repository", async () => {
    const repo = new FakePointsRepository();
    await expect(awardOwnPoints("", checkinInput, repo)).rejects.toBeInstanceOf(
      PointsAuthorizationError,
    );
    for (const bad of [
      { ...checkinInput, reason: "lottery" },
      { ...checkinInput, referenceDate: "2026-02-31" },
      { ...checkinInput, referenceDate: "16/12/2026" },
      { ...checkinInput, idempotencyKey: "has spaces!" },
      { ...checkinInput, idempotencyKey: "" },
      { ...checkinInput, idempotencyKey: "x".repeat(121) },
    ]) {
      await expect(awardOwnPoints(USER, bad, repo)).rejects.toBeInstanceOf(
        PointsValidationError,
      );
    }
    expect(repo.awardCalls).toBe(0);
  });
});

describe("getOwnPointsSummary", () => {
  it("returns balance, recent entries without userId, and badge statuses", async () => {
    const repo = new FakePointsRepository();
    await awardOwnPoints(USER, checkinInput, repo);
    const summary = await getOwnPointsSummary(USER, repo);
    expect(summary.balance).toBe(10);
    expect(summary.totalEarned).toBe(10);
    expect(summary.totalSpent).toBe(0);
    expect(summary.recent).toHaveLength(1);
    expect(summary.recent[0]).not.toHaveProperty("userId");
    expect(summary.badges).toHaveLength(6);
    expect(summary.badges.find((b) => b.id === "first-steps")?.earnedAt).toBeTruthy();
    expect(summary.badges.find((b) => b.id === "storyteller")?.earnedAt).toBeNull();
  });

  it("rejects foreign ledger rows from a broken repository", async () => {
    const repo = new FakePointsRepository();
    repo.entries.push({
      id: "foreign-1",
      userId: OTHER,
      delta: 10,
      reason: "daily_checkin",
      referenceDate: TODAY,
      createdAt: "2026-12-16T12:00:00.000Z",
    });
    // Simulate a broken repository that returns another user's row.
    repo.listOwn = async () => [...repo.entries];
    await expect(getOwnPointsSummary(USER, repo)).rejects.toBeInstanceOf(
      PointsAuthorizationError,
    );
  });

  it("drops unknown badge ids from broken repositories", async () => {
    const repo = new FakePointsRepository();
    repo.badgeRows.push({ badgeId: "not-a-badge", earnedAt: "2026-12-16T12:00:00.000Z" });
    const summary = await getOwnPointsSummary(USER, repo);
    expect(summary.badges.map((b) => b.id)).not.toContain("not-a-badge");
    expect(summary.badges).toHaveLength(6);
  });
});
