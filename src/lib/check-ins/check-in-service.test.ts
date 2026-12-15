import { describe, expect, it } from "vitest";
import {
  CheckInAuthorizationError,
  CheckInNotFoundError,
  CheckInValidationError,
  deleteOwnCheckIn,
  getOwnCheckIn,
  listOwnCheckIns,
  saveOwnCheckIn,
  type CheckInRepository,
  type SavedCheckIn,
} from "./check-in-service";

const USER = "user-a";
const OTHER = "user-b";

class FakeCheckInRepository implements CheckInRepository {
  rows = new Map<string, SavedCheckIn>();
  upsertCalls = 0;

  private key(userId: string, date: string) {
    return `${userId}|${date}`;
  }

  async upsertOwn(record: Parameters<CheckInRepository["upsertOwn"]>[0]) {
    this.upsertCalls += 1;
    const key = this.key(record.userId, record.date);
    const existing = this.rows.get(key);
    const saved: SavedCheckIn = {
      ...record,
      id: existing?.id ?? `id-${this.rows.size + 1}`,
      createdAt: existing?.createdAt ?? "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T11:00:00.000Z",
    };
    this.rows.set(key, saved);
    return saved;
  }

  async getOwnByDate(userId: string, date: string) {
    return this.rows.get(this.key(userId, date)) ?? null;
  }

  async listOwn(userId: string, limit: number) {
    return [...this.rows.values()]
      .filter((row) => row.userId === userId)
      .slice(0, limit);
  }

  async deleteOwnByDate(userId: string, date: string) {
    const key = this.key(userId, date);
    const found = this.rows.get(key) ?? null;
    if (found) this.rows.delete(key);
    return found;
  }
}

const validInput = {
  date: "2026-12-16",
  mood: "calm",
  energy: 3,
  kindStep: "  Drink water ",
  note: " Slow morning. ",
};

describe("saveOwnCheckIn", () => {
  it("trims text and saves under the authenticated owner only", async () => {
    const repo = new FakeCheckInRepository();
    const saved = await saveOwnCheckIn(USER, validInput, repo);
    expect(saved).toMatchObject({
      userId: USER,
      date: "2026-12-16",
      mood: "calm",
      kindStep: "Drink water",
      note: "Slow morning.",
    });
    expect(repo.rows.size).toBe(1);
  });

  it("same-day re-save updates the single row (concurrent saves, one winner row)", async () => {
    const repo = new FakeCheckInRepository();
    await Promise.all([
      saveOwnCheckIn(USER, validInput, repo),
      saveOwnCheckIn(USER, { ...validInput, mood: "happy", energy: 5 }, repo),
    ]);
    const listed = await listOwnCheckIns(USER, repo);
    expect(listed).toHaveLength(1);
    expect(listed[0].date).toBe("2026-12-16");
  });

  it("rejects unauthenticated saves without touching the repository", async () => {
    const repo = new FakeCheckInRepository();
    await expect(saveOwnCheckIn("", validInput, repo)).rejects.toBeInstanceOf(
      CheckInAuthorizationError,
    );
    await expect(saveOwnCheckIn(null, validInput, repo)).rejects.toBeInstanceOf(
      CheckInAuthorizationError,
    );
    expect(repo.upsertCalls).toBe(0);
  });

  it("validates date, mood, energy, and text lengths server-side", async () => {
    const repo = new FakeCheckInRepository();
    for (const bad of [
      { ...validInput, date: "2026-02-31" },
      { ...validInput, date: "16/12/2026" },
      { ...validInput, mood: "angry" },
      { ...validInput, energy: 0 },
      { ...validInput, energy: 6 },
      { ...validInput, energy: 2.5 },
      { ...validInput, energy: "3" },
      { ...validInput, kindStep: "x".repeat(121) },
      { ...validInput, note: "x".repeat(1001) },
      { ...validInput, note: 42 },
    ]) {
      await expect(saveOwnCheckIn(USER, bad, repo)).rejects.toBeInstanceOf(
        CheckInValidationError,
      );
    }
    expect(repo.upsertCalls).toBe(0);
  });
});

describe("get/list/delete ownership", () => {
  it("loads own check-in, throws NotFound when absent", async () => {
    const repo = new FakeCheckInRepository();
    await saveOwnCheckIn(USER, validInput, repo);
    expect((await getOwnCheckIn(USER, "2026-12-16", repo)).mood).toBe("calm");
    await expect(getOwnCheckIn(USER, "2026-12-15", repo)).rejects.toBeInstanceOf(
      CheckInNotFoundError,
    );
  });

  it("rejects rows returned for another owner (defense in depth)", async () => {
    const foreign: SavedCheckIn = {
      id: "x",
      userId: OTHER,
      date: "2026-12-16",
      mood: "happy",
      energy: 4,
      kindStep: "",
      note: "",
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    };
    const repo: CheckInRepository = {
      upsertOwn: async () => foreign,
      getOwnByDate: async () => foreign,
      listOwn: async () => [foreign],
      deleteOwnByDate: async () => foreign,
    };
    await expect(getOwnCheckIn(USER, "2026-12-16", repo)).rejects.toBeInstanceOf(
      CheckInAuthorizationError,
    );
    await expect(listOwnCheckIns(USER, repo)).rejects.toBeInstanceOf(
      CheckInAuthorizationError,
    );
    await expect(deleteOwnCheckIn(USER, "2026-12-16", repo)).rejects.toBeInstanceOf(
      CheckInAuthorizationError,
    );
  });

  it("lists newest first and delete removes only the requested day", async () => {
    const repo = new FakeCheckInRepository();
    await saveOwnCheckIn(USER, { ...validInput, date: "2026-12-10" }, repo);
    await saveOwnCheckIn(USER, validInput, repo);
    await saveOwnCheckIn(OTHER, { ...validInput, date: "2026-12-16" }, repo);

    const listed = await listOwnCheckIns(USER, repo);
    expect(listed.map((row) => row.date)).toEqual(["2026-12-16", "2026-12-10"]);

    await deleteOwnCheckIn(USER, "2026-12-16", repo);
    expect((await listOwnCheckIns(USER, repo)).map((row) => row.date)).toEqual([
      "2026-12-10",
    ]);
    // other user's same-day check-in untouched
    expect(await listOwnCheckIns(OTHER, repo)).toHaveLength(1);
    await expect(deleteOwnCheckIn(USER, "2026-12-16", repo)).rejects.toBeInstanceOf(
      CheckInNotFoundError,
    );
  });
});
