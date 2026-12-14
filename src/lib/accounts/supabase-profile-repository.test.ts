import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { getSupabasePublicConfig, isSupabaseConfigured } from "../supabase/env";
import {
  ProfileConflictError,
  ProfileNotFoundError,
} from "./profile-service";
import { createSupabaseProfileRepository } from "./supabase-profile-repository";

const userId = "00000000-0000-4000-8000-000000000001";

type Row = {
  id: string;
  username: string;
  profile_visibility: string;
  journal_private: boolean;
  check_ins_private: boolean;
  health_data_opt_in: boolean;
  sensitive_modules_enabled: boolean;
  reminders_enabled: boolean;
  created_at: string;
  updated_at: string;
};

function row(overrides: Partial<Row> = {}): Row {
  return {
    id: userId,
    username: "Tester_123",
    profile_visibility: "private",
    journal_private: true,
    check_ins_private: true,
    health_data_opt_in: false,
    sensitive_modules_enabled: false,
    reminders_enabled: false,
    created_at: "2026-12-08T00:00:00.000Z",
    updated_at: "2026-12-08T00:00:00.000Z",
    ...overrides,
  };
}

type FakeResult = {
  data: Row | null;
  error: { code?: string; message?: string } | null;
};

function fakeClient(results: Partial<Record<string, FakeResult>>) {
  const calls: Array<{
    op: string;
    values?: Record<string, unknown>;
    column?: string;
    value?: string;
  }> = [];

  const singleFor = (op: string) => async (): Promise<FakeResult> =>
    results[op] ?? { data: row(), error: null };

  const table = {
    insert(values: Record<string, unknown>) {
      calls.push({ op: "insert", values });
      return { select: () => ({ single: singleFor("insert") }) };
    },
    select() {
      return {
        eq(column: string, value: string) {
          calls.push({ op: "select", column, value });
          return { single: singleFor("select") };
        },
      };
    },
    update(values: Record<string, unknown>) {
      return {
        eq(column: string, value: string) {
          calls.push({ op: "update", values, column, value });
          return { select: () => ({ single: singleFor("update") }) };
        },
      };
    },
    delete() {
      return {
        eq(column: string, value: string) {
          calls.push({ op: "delete", column, value });
          return { select: () => ({ single: singleFor("delete") }) };
        },
      };
    },
  };

  const client = { from: () => table };
  return {
    calls,
    repository: createSupabaseProfileRepository(
      client as unknown as SupabaseClient,
    ),
  };
}

describe("public Supabase env helper", () => {
  it("requires both public values and reports configured state safely", () => {
    expect(() => getSupabasePublicConfig({})).toThrow(/not configured/);
    expect(isSupabaseConfigured({})).toBe(false);
    expect(
      getSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
      }),
    ).toEqual({
      url: "https://example.supabase.co",
      publishableKey: "sb_publishable_test",
    });
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
      }),
    ).toBe(true);
  });
});

describe("Supabase profile repository adapter (fake client; not live)", () => {
  it("insert maps camelCase to snake_case and row back to camelCase", async () => {
    const { calls, repository } = fakeClient({
      insert: { data: row(), error: null },
    });

    const result = await repository.insert({
      id: userId,
      username: "Tester_123",
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });

    expect(calls[0]?.values).toEqual({
      id: userId,
      username: "Tester_123",
      profile_visibility: "private",
      journal_private: true,
      check_ins_private: true,
      health_data_opt_in: false,
      sensitive_modules_enabled: false,
      reminders_enabled: false,
    });
    expect(result).toMatchObject({
      id: userId,
      username: "Tester_123",
      profileVisibility: "private",
      createdAt: "2026-12-08T00:00:00.000Z",
    });
  });

  it("maps unique violations to safe conflict errors", async () => {
    const { repository } = fakeClient({
      insert: {
        data: null,
        error: { code: "23505", message: "SECRET duplicate key detail" },
      },
    });

    const error = await repository
      .insert({
        id: userId,
        username: "taken",
        profileVisibility: "private",
        journalPrivate: true,
        checkInsPrivate: true,
        healthDataOptIn: false,
        sensitiveModulesEnabled: false,
        remindersEnabled: false,
      })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ProfileConflictError);
    expect((error as Error).message).not.toContain("SECRET");
  });

  it("getById maps rows, returns null on no-rows, and sanitizes other errors", async () => {
    const found = fakeClient({ select: { data: row(), error: null } });
    await expect(found.repository.getById(userId)).resolves.toMatchObject({
      username: "Tester_123",
    });
    expect(found.calls[0]).toMatchObject({ op: "select", column: "id", value: userId });

    const missing = fakeClient({
      select: { data: null, error: { code: "PGRST116", message: "no rows" } },
    });
    await expect(missing.repository.getById(userId)).resolves.toBeNull();

    const broken = fakeClient({
      select: { data: null, error: { code: "500", message: "SECRET db detail" } },
    });
    const error = await broken.repository.getById(userId).catch((e: unknown) => e);
    expect((error as Error).message).toBe("Profile database operation failed.");
    expect((error as Error).message).not.toContain("SECRET");
  });

  it("updateOwn maps snake_case changes and maps not-found/conflict safely", async () => {
    const ok = fakeClient({
      update: { data: row({ username: "Tester_9", reminders_enabled: true }), error: null },
    });
    const result = await ok.repository.updateOwn(userId, {
      username: "Tester_9",
      remindersEnabled: true,
    });
    expect(result.username).toBe("Tester_9");
    expect(result.remindersEnabled).toBe(true);
    expect(ok.calls[0]?.values).toEqual({
      username: "Tester_9",
      reminders_enabled: true,
    });

    const missing = fakeClient({
      update: { data: null, error: { code: "PGRST116" } },
    });
    await expect(
      missing.repository.updateOwn(userId, { journalPrivate: false }),
    ).rejects.toBeInstanceOf(ProfileNotFoundError);

    const conflict = fakeClient({
      update: { data: null, error: { code: "23505" } },
    });
    await expect(
      conflict.repository.updateOwn(userId, { username: "taken" }),
    ).rejects.toBeInstanceOf(ProfileConflictError);
  });

  it("deleteOwn maps result and not-found safely", async () => {
    const ok = fakeClient({ delete: { data: row(), error: null } });
    await expect(ok.repository.deleteOwn(userId)).resolves.toMatchObject({
      id: userId,
    });
    expect(ok.calls[0]).toMatchObject({ op: "delete", column: "id", value: userId });

    const missing = fakeClient({
      delete: { data: null, error: { code: "PGRST116" } },
    });
    await expect(missing.repository.deleteOwn(userId)).rejects.toBeInstanceOf(
      ProfileNotFoundError,
    );
  });
});