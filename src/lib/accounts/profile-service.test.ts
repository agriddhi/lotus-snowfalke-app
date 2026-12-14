import { describe, expect, it, vi } from "vitest";
import type { Profile } from "./profile";
import {
  createOwnProfile,
  deleteOwnProfile,
  getOwnProfile,
  ProfileAuthorizationError,
  ProfileConflictError,
  ProfileNotFoundError,
  ProfileValidationError,
  updateOwnProfile,
  type ProfileRepository,
  type ProfileRepositoryInsert,
  type ProfileRepositoryUpdate,
} from "./profile-service";

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";

function makeRepository(insert = vi.fn<ProfileRepository["insert"]>()) {
  const repository: ProfileRepository = {
    insert,
    getById: vi.fn(async () => null),
    updateOwn: vi.fn(async () => {
      throw new ProfileNotFoundError();
    }),
    deleteOwn: vi.fn(async () => {
      throw new ProfileNotFoundError();
    }),
  };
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

  async getById(id: string): Promise<Profile | null> {
    return this.byId.get(id) ?? null;
  }

  async updateOwn(
    id: string,
    changes: ProfileRepositoryUpdate,
  ): Promise<Profile> {
    // No await before checks + mutation: atomic in this test repository.
    const existing = this.byId.get(id);

    if (!existing) {
      throw new ProfileNotFoundError();
    }

    if (changes.username !== undefined) {
      const nextKey = changes.username.toLowerCase();
      const owner = this.byUsername.get(nextKey);

      if (owner && owner.id !== id) {
        throw new ProfileConflictError("Username already exists.");
      }
    }

    const updated: Profile = {
      ...existing,
      ...changes,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    const oldKey = existing.username.toLowerCase();
    const nextKey = updated.username.toLowerCase();

    if (oldKey !== nextKey) {
      this.byUsername.delete(oldKey);
    }

    this.byId.set(id, updated);
    this.byUsername.set(nextKey, updated);
    return updated;
  }

  async deleteOwn(id: string): Promise<Profile> {
    // No await before checks + mutation: atomic in this test repository.
    const existing = this.byId.get(id);

    if (!existing) {
      throw new ProfileNotFoundError();
    }

    this.byId.delete(id);
    this.byUsername.delete(existing.username.toLowerCase());
    return existing;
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

describe("getOwnProfile — ownership-safe read", () => {
  it("requires authenticated id and never calls repository otherwise", async () => {
    const getById = vi.fn(async () => null);
    const repository = { getById };

    for (const id of [null, undefined, "", "   "]) {
      await expect(getOwnProfile(id, repository)).rejects.toBeInstanceOf(
        ProfileAuthorizationError,
      );
    }

    expect(getById).not.toHaveBeenCalled();
  });

  it("returns only the authenticated user's own profile", async () => {
    const repository = new MemoryProfileRepository();
    const created = await createOwnProfile(userA, "tester_a", repository);

    await expect(getOwnProfile(userA, repository)).resolves.toEqual(created);
    await expect(getOwnProfile(userB, repository)).rejects.toBeInstanceOf(
      ProfileNotFoundError,
    );
  });

  it("rejects a repository result owned by another user", async () => {
    const otherProfile = profileFromInsert({
      id: userB,
      username: "tester_b",
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });
    const repository = { getById: vi.fn(async () => otherProfile) };

    await expect(getOwnProfile(userA, repository)).rejects.toBeInstanceOf(
      ProfileAuthorizationError,
    );
  });
});

describe("updateOwnProfile — validated + ownership-safe update", () => {
  it("requires authenticated id and never calls repository otherwise", async () => {
    const updateOwn = vi.fn(async () => {
      throw new ProfileNotFoundError();
    });

    for (const id of [null, undefined, "", "   "]) {
      await expect(
        updateOwnProfile(id, { journalPrivate: false }, { updateOwn }),
      ).rejects.toBeInstanceOf(ProfileAuthorizationError);
    }

    expect(updateOwn).not.toHaveBeenCalled();
  });

  it("rejects invalid usernames, non-boolean fields, empty updates, and immutable fields", async () => {
    const updateOwn = vi.fn<ProfileRepository["updateOwn"]>();
    const repository = { updateOwn };

    const invalidInputs: unknown[] = [
      { username: "admin" },
      { username: "test er" },
      { username: '<img src=x onerror="alert(1)">' },
      { username: "ab" },
      { journalPrivate: "no" },
      { remindersEnabled: 1 },
      {},
      { id: userB },
      { createdAt: "2000-01-01T00:00:00.000Z" },
      { updatedAt: "2000-01-01T00:00:00.000Z" },
      { profileVisibility: "public" },
      { usernameLower: "stolen" },
      null,
      [],
    ];

    for (const input of invalidInputs) {
      await expect(
        updateOwnProfile(userA, input as never, repository),
      ).rejects.toBeInstanceOf(ProfileValidationError);
    }

    expect(updateOwn).not.toHaveBeenCalled();
  });

  it("updates only whitelisted fields while preserving id, created_at, and private visibility", async () => {
    const repository = new MemoryProfileRepository();
    const created = await createOwnProfile(userA, "tester_a", repository);

    const updated = await updateOwnProfile(
      userA,
      {
        username: "Tester_New",
        journalPrivate: false,
        remindersEnabled: true,
      },
      repository,
    );

    expect(updated).toMatchObject({
      id: userA,
      username: "Tester_New",
      profileVisibility: "private",
      journalPrivate: false,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: true,
    });
    expect(updated.createdAt).toBe(created.createdAt);
    expect(repository.byUsername.has("tester_a")).toBe(false);
    expect(repository.byUsername.has("tester_new")).toBe(true);
  });

  it("sends only whitelisted changes to the repository", async () => {
    const updateOwn = vi.fn<ProfileRepository["updateOwn"]>(
      async (id, changes) =>
        profileFromInsert({
          id,
          username: changes.username ?? "tester",
          profileVisibility: "private",
          journalPrivate: changes.journalPrivate ?? true,
          checkInsPrivate: true,
          healthDataOptIn: false,
          sensitiveModulesEnabled: false,
          remindersEnabled: changes.remindersEnabled ?? false,
        }),
    );

    await updateOwnProfile(
      userA,
      { username: "Tester_9", journalPrivate: false, remindersEnabled: true },
      { updateOwn },
    );

    expect(updateOwn).toHaveBeenCalledTimes(1);
    expect(updateOwn).toHaveBeenCalledWith(userA, {
      username: "Tester_9",
      journalPrivate: false,
      remindersEnabled: true,
    });
    const sent = updateOwn.mock.calls[0]?.[1];
    expect(sent).not.toHaveProperty("id");
    expect(sent).not.toHaveProperty("createdAt");
    expect(sent).not.toHaveProperty("updatedAt");
    expect(sent).not.toHaveProperty("profileVisibility");
  });

  it("propagates not-found and case-insensitive username conflicts without mutating the loser", async () => {
    const repository = new MemoryProfileRepository();
    await createOwnProfile(userA, "tester_a", repository);
    await createOwnProfile(userB, "tester_b", repository);

    await expect(
      updateOwnProfile(userA, { username: "TESTER_B" }, repository),
    ).rejects.toBeInstanceOf(ProfileConflictError);
    expect((await getOwnProfile(userA, repository)).username).toBe("tester_a");

    const missing = "00000000-0000-4000-8000-000000000003";
    await expect(
      updateOwnProfile(missing, { journalPrivate: false }, repository),
    ).rejects.toBeInstanceOf(ProfileNotFoundError);
  });

  it("rejects a repository result owned by another user", async () => {
    const otherProfile = profileFromInsert({
      id: userB,
      username: "tester_b",
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });
    const repository = { updateOwn: vi.fn(async () => otherProfile) };

    await expect(
      updateOwnProfile(userA, { journalPrivate: false }, repository),
    ).rejects.toBeInstanceOf(ProfileAuthorizationError);
  });

  it("only one concurrent claimant wins a case-insensitive username update", async () => {
    const repository = new MemoryProfileRepository();
    await createOwnProfile(userA, "tester_a", repository);
    await createOwnProfile(userB, "tester_b", repository);

    const results = await Promise.allSettled([
      updateOwnProfile(userA, { username: "shared_name" }, repository),
      updateOwnProfile(userB, { username: "SHARED_NAME" }, repository),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const rejection = results.find((result) => result.status === "rejected");
    expect(rejection?.reason).toBeInstanceOf(ProfileConflictError);
  });
});

describe("deleteOwnProfile — owner-scoped profile-row deletion", () => {
  it("requires authenticated id and never calls repository otherwise", async () => {
    const deleteOwn = vi.fn(async () => {
      throw new ProfileNotFoundError();
    });

    for (const id of [null, undefined, "", "   "]) {
      await expect(
        deleteOwnProfile(id, { deleteOwn }),
      ).rejects.toBeInstanceOf(ProfileAuthorizationError);
    }

    expect(deleteOwn).not.toHaveBeenCalled();
  });

  it("deletes only the authenticated user's profile and frees username + id", async () => {
    const repository = new MemoryProfileRepository();
    const createdA = await createOwnProfile(userA, "tester_a", repository);
    await createOwnProfile(userB, "tester_b", repository);

    const deleted = await deleteOwnProfile(userA, repository);

    expect(deleted).toEqual(createdA);
    expect(repository.byId.has(userA)).toBe(false);
    expect(repository.byUsername.has("tester_a")).toBe(false);
    await expect(getOwnProfile(userA, repository)).rejects.toBeInstanceOf(
      ProfileNotFoundError,
    );
    // The other user's profile is untouched.
    await expect(getOwnProfile(userB, repository)).resolves.toMatchObject({
      id: userB,
      username: "tester_b",
    });
    // Username can be claimed again by a different user after deletion.
    await expect(
      createOwnProfile(userA, "tester_a", repository),
    ).resolves.toMatchObject({ id: userA, username: "tester_a" });
  });

  it("propagates safe not-found for missing profiles", async () => {
    const repository = new MemoryProfileRepository();
    await expect(deleteOwnProfile(userA, repository)).rejects.toBeInstanceOf(
      ProfileNotFoundError,
    );
  });

  it("rejects a repository result owned by another user", async () => {
    const otherProfile = profileFromInsert({
      id: userB,
      username: "tester_b",
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });
    const repository = { deleteOwn: vi.fn(async () => otherProfile) };

    await expect(deleteOwnProfile(userA, repository)).rejects.toBeInstanceOf(
      ProfileAuthorizationError,
    );
  });

  it("only one concurrent delete succeeds; the loser gets safe not-found", async () => {
    const repository = new MemoryProfileRepository();
    await createOwnProfile(userA, "tester_a", repository);

    const results = await Promise.allSettled([
      deleteOwnProfile(userA, repository),
      deleteOwnProfile(userA, repository),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const rejection = results.find((result) => result.status === "rejected");
    expect(rejection?.reason).toBeInstanceOf(ProfileNotFoundError);
    expect(repository.byId.size).toBe(0);
  });

  it("does not expose raw provider errors as validation or auth errors", async () => {
    const raw = new Error("SECRET database password + private journal");
    const repository = {
      deleteOwn: vi.fn(async () => {
        throw raw;
      }),
    };

    await expect(deleteOwnProfile(userA, repository)).rejects.toBe(raw);
  });
});