import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { HabitsForm } from "@/components/habits-form";
import type {
  Habit,
  HabitCategory,
  HabitFrequency,
} from "@/lib/habits";
import {
  HabitAuthorizationError,
  HabitNotFoundError,
  HabitValidationError,
  createOwnHabit,
  deleteOwnHabit,
  listOwnHabits,
  setOwnHabitCompletion,
  updateOwnHabit,
  type SavedHabit,
} from "@/lib/habits-cloud/habit-service";

type HabitSyncOptions = {
  category: HabitCategory;
  frequency: HabitFrequency;
  scheduledDays: number[];
  reminderTime: string | null;
};
import { createSupabaseHabitRepository } from "@/lib/habits-cloud/supabase-habit-repository";
import { tryAwardPoints } from "@/lib/points/award-for-user";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toLocalHabit(saved: SavedHabit): Habit {
  return {
    id: saved.id,
    name: saved.name,
    category: saved.category,
    frequency: saved.frequency,
    scheduledDays: saved.scheduledDays,
    reminderTime: saved.reminderTime,
    createdAt: saved.createdAt,
    completions: saved.completions,
  };
}

async function habitRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabaseHabitRepository(supabase) : null;
}

function revalidateHabits() {
  revalidatePath("/lotus/habits");
  revalidatePath("/lotus/progress");
}

async function createHabitInAccount(name: string, options: HabitSyncOptions) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this habit to your account.");
  const repository = await habitRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await createOwnHabit(user.id, name, repository, options);
    revalidateHabits();
    return toLocalHabit(saved);
  } catch (error) {
    if (error instanceof HabitValidationError) throw new Error(error.message);
    if (error instanceof HabitAuthorizationError) {
      throw new Error("Sign in required to sync this habit to your account.");
    }
    throw new Error("Could not sync this habit to your account. Try again.");
  }
}

async function updateHabitInAccount(
  id: string,
  input: { name: string } & HabitSyncOptions,
) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this habit to your account.");
  const repository = await habitRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await updateOwnHabit(user.id, id, input, repository);
    revalidateHabits();
    return toLocalHabit(saved);
  } catch (error) {
    if (error instanceof HabitValidationError) throw new Error(error.message);
    if (error instanceof HabitNotFoundError) {
      throw new Error("This habit is no longer in your account. Add it again to recreate it.");
    }
    if (error instanceof HabitAuthorizationError) {
      throw new Error("Sign in required to sync this habit to your account.");
    }
    throw new Error("Could not sync this habit to your account. Try again.");
  }
}

async function setHabitCompletionInAccount(
  id: string,
  date: string,
  completed: boolean,
) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this habit to your account.");
  const repository = await habitRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await setOwnHabitCompletion(user.id, id, date, completed, repository);
    if (completed) {
      await tryAwardPoints(user.id, {
        reason: "habit_completion",
        referenceDate: date,
        idempotencyKey: `habit:${id}:${date}`,
      });
    }
    revalidateHabits();
    return toLocalHabit(saved);
  } catch (error) {
    if (error instanceof HabitValidationError) throw new Error(error.message);
    if (error instanceof HabitNotFoundError) {
      throw new Error("This habit is no longer in your account. Add it again to recreate it.");
    }
    if (error instanceof HabitAuthorizationError) {
      throw new Error("Sign in required to sync this habit to your account.");
    }
    throw new Error("Could not sync this habit to your account. Try again.");
  }
}

async function deleteHabitFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced habit.");
  const repository = await habitRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnHabit(user.id, id, repository);
  } catch (error) {
    if (error instanceof HabitNotFoundError) return;
    if (error instanceof HabitValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced habit. Try again.");
  }
  revalidateHabits();
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function HabitsAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so habits save
          only in this browser on this device.
        </SyncNotice>
        <HabitsForm />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — habits save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <HabitsForm />
      </>
    );
  }

  const repository = await habitRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — habits still save on this
          device below. Nothing is shared.
        </SyncNotice>
        <HabitsForm />
      </>
    );
  }

  let syncedHabits: Habit[] = [];
  try {
    const rows = await listOwnHabits(user.id, repository, 100);
    syncedHabits = rows.map(toLocalHabit);
  } catch {
    return (
      <>
        <SyncNotice>
          Your synced habits could not be loaded right now — saving below
          still works on this device. Nothing was changed in your account.
        </SyncNotice>
        <HabitsForm />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — habits save on this
        device and sync privately to your account (owner-only security).
      </SyncNotice>
      <HabitsForm
        syncedHabits={syncedHabits}
        onSyncCreate={createHabitInAccount}
        onSyncUpdate={updateHabitInAccount}
        onSyncSetCompletion={setHabitCompletionInAccount}
        onSyncDelete={deleteHabitFromAccount}
        syncLabel="Synced habits save privately to your account too."
      />
    </>
  );
}

export default function HabitsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · habit tracker</p>
        <h1 id="page-title">Habit Tracker</h1>
        <p className="lede">
          Gentle daily ticks for the things that care for you. No streaks to
          lose, no scores — a missed day is only an empty dot, never a failure.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="habits-loading-heading">
            <h2 id="habits-loading-heading">Habit Tracker</h2>
            <p role="status" aria-live="polite">
              Loading your habits…
            </p>
          </section>
        }
      >
        <HabitsAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private by default</h2>
        <p>
          Habits and completions always save on this device first. When
          you&apos;re signed in, they also sync privately to your Supabase
          account with owner-only row-level security — habits you created
          offline sync the first time you tick or rename them while signed
          in. When signed out (or sync is unavailable), they stay only in
          this browser. Nothing is shared publicly or scored. Signed-in
          ticks also earn points once per habit per day (see Progress) —
          internal only, never cash. Clearing this site&apos;s browser data
          removes the on-device copies.
        </p>
      </section>
    </>
  );
}
