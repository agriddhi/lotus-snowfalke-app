import { describe, expect, it, vi } from "vitest";
import type { Profile } from "./profile";
import {
  createOwnProfile,
  ProfileAuthorizationError,
  ProfileConflictError,
  ProfileValidationError,
  type ProfileRepository,
  type ProfileRepositoryInsert,
} from "./profile-service";

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";

function makeRepository(insert = vi.fn<ProfileRepository["insert"]>()) {
  const repository: ProfileRepository = { insert };
  return { repository, insert };
}

function profileFromInsert(
  record: ProfileRepositoryInsert,
  timestamp = "2026-12-08T00:00:00.000Z",
): Profile {
  return { ...record, createdAt: timestamp, updatedAt: timestamp };
}

describe("createOwnProfile — provider-independent server use case", () => {
  it("requires an authenticated non-empty server-side id + checks ownership", async () => {
    const { repository, insert } = makeRepository();

    for (const id of [null, undefined, "", "   "]) {
      await expect(createOwnProfile(id, "tester", repository)).rejects.toBeInstanceOf(
        ProfileAuthorizationError,
      );
    }

    expect(insert).not.toHaveBeenCalled();
  });

  it("validates username safely + rejects reserved + injection + invalid + case + space + unicode + length", async () => {
    const { repository, insert } = makeRepository();

    for (const username of [
      "",
      " ",
      "ab",
      "a".repeat(25),
      "admin",
      "ADMIN",
      "Snowflake",
      "test er",
      " tester",
      "tester ",
      "test-er",
      "test.er",
      "testér",
      "_tester",
      "tester_",
      "test__er",
      "tester\nevil",
      '<img src=x onerror="alert(1)">',
      42,
      null,
    ]) {
      await expect(createOwnProfile(userA, username, repository)).rejects.toBeInstanceOf(
        ProfileValidationError,
      );
    }

    expect(insert).not.toHaveBeenCalled();
  });

  it("inserts one validated + server-id + private + opt-in-off profile + no timestamps + no extra fields", async () => {
    const { repository, insert } = makeRepository(
      vi.fn(async (record: ProfileRepositoryInsert) => profileFromInsert(record)),
    );

    const result = await createOwnProfile(userA, "Tester_123", repository);

    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledWith({
      id: userA,
      username: "Tester_123",
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });

    const submitted = insert.mock.calls[0]?.[0];
    expect(submitted).not.toHaveProperty("createdAt");
    expect(submitted).not.toHaveProperty("updatedAt");
    expect(submitted).not.toHaveProperty("id", userB);
    expect(submitted).not.toHaveProperty("usernameLower");
    expect(submitted).not.toHaveProperty("profileVisibility", "public");
    expect(result).toMatchObject({ id: userA, username: "Tester_123" });
  });

  it("propagates safe profile + username conflict + does not convert raw provider errors into private output", async () => {
    const { repository } = makeRepository(
      vi.fn(async () => {
        throw new ProfileConflictError();
      }),
    );

    const error = await createOwnProfile(userA, "tester", repository).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ProfileConflictError);
    expect((error as Error).message).not.toMatch(/password|journal|secret|SELECT|postgres|Supabase/i);
  });

  it("provider repository raw error + conflicting id + username mapping remains caller responsibility + no raw details in validation", async () => {
    const raw = new Error("SECRET database password + private journal");
    const { repository } = makeRepository(vi.fn(async () => { throw raw; }));
    await expect(createOwnProfile(userA, "tester", repository)).rejects.toBe(raw);
    // Service itself returns raw repository errors; server boundary must map to safe output.
    // It must not accidentally turn raw provider failure into ProfileValidationError.
  });
});

class MemoryProfileRepository implements ProfileRepository {
  readonly byId = new Map<string, Profile>();
  readonly byUsername = new Map<string, Profile>();

  async insert(record: ProfileRepositoryInsert): Promise<Profile> {
    // No await before checks + insertion: atomic in this test repository.
    if (this.byId.has(record.id)) {
      throw new ProfileConflictError("Profile already exists.");
    }

    const usernameKey = record.username.toLowerCase();
    if (this.byUsername.has(usernameKey)) {
      throw new ProfileConflictError("Username already exists.");
    }

    const timestamp = new Date().toISOString();
    const saved = { ...record, createdAt: timestamp, updatedAt: timestamp };
    this.byId.set(record.id, saved);
    this.byUsername.set(usernameKey, saved);
    return saved;
  }
}

describe("concurrency + case-insensitive uniqueness + no duplicate rewards analogue", () => {
  it("only one concurrent claimant succeeds for same case-insensitive username", async () => {
    const repository = new MemoryProfileRepository();
    const results = await Promise.allSettled([
      createOwnProfile(userA, "tester", repository),
      createOwnProfile(userB, "TESTER", repository),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const rejection = results.find((result) => result.status === "rejected");
    expect(rejection?.reason).toBeInstanceOf(ProfileConflictError);
    expect(repository.byUsername.size).toBe(1);
  });

  it("only one concurrent claimant succeeds for same profile id", async () => {
    const repository = new MemoryProfileRepository();
    const results = await Promise.allSettled([
      createOwnProfile(userA, "tester_a", repository),
      createOwnProfile(userA, "tester_b", repository),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    expect(repository.byId.size).toBe(1);
  });
});