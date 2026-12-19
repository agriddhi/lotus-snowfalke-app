import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import {
  WellnessDashboard,
  type SyncedSleepEntry,
} from "@/components/wellness-dashboard";
import type { DailyCheckIn } from "@/lib/check-in";
import type { SleepEntry } from "@/lib/wellness";
import {
  WellnessAuthorizationError,
  WellnessValidationError,
  deleteOwnSleepEntry,
  listOwnSleepEntries,
  upsertOwnSleepEntry,
  type SavedSleepEntry,
} from "@/lib/wellness-cloud/wellness-service";
import { createSupabaseWellnessRepository } from "@/lib/wellness-cloud/supabase-wellness-repository";
import {
  listOwnCheckIns,
} from "@/lib/check-ins/check-in-service";
import { createSupabaseCheckInRepository } from "@/lib/check-ins/supabase-check-in-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toSyncedSleep(saved: SavedSleepEntry): SyncedSleepEntry {
  return {
    id: saved.id,
    date: saved.date,
    sleepHours: saved.sleepHours,
    quality: saved.quality,
    note: saved.note,
  };
}

async function wellnessRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabaseWellnessRepository(supabase) : null;
}

function revalidateWellness() {
  revalidatePath("/lotus/wellness");
}

async function saveSleepInAccount(entry: SleepEntry): Promise<SyncedSleepEntry> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this sleep entry to your account.");
  const repository = await wellnessRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await upsertOwnSleepEntry(user.id, entry, repository);
    revalidateWellness();
    return toSyncedSleep(saved);
  } catch (error) {
    if (error instanceof WellnessValidationError) throw new Error(error.message);
    if (error instanceof WellnessAuthorizationError) {
      throw new Error("Sign in required to sync this sleep entry to your account.");
    }
    throw new Error("Could not sync this sleep entry to your account. Try again.");
  }
}

async function deleteSleepFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced sleep entry.");
  const repository = await wellnessRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnSleepEntry(user.id, id, repository);
  } catch (error) {
    if (error instanceof WellnessValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced sleep entry. Try again.");
  }
  revalidateWellness();
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function WellnessAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so wellness entries
          save only in this browser on this device.
        </SyncNotice>
        <WellnessDashboard />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — wellness entries save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <WellnessDashboard />
      </>
    );
  }

  const repository = await wellnessRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — wellness entries still save
          on this device below. Nothing is shared.
        </SyncNotice>
        <WellnessDashboard />
      </>
    );
  }

  let syncedSleep: SyncedSleepEntry[] = [];
  let syncedCheckIns: DailyCheckIn[] = [];
  try {
    const rows = await listOwnSleepEntries(user.id, repository, 366);
    syncedSleep = rows.map(toSyncedSleep);
    const supabase = await createSupabaseServerClient();
    const checkInRepository = createSupabaseCheckInRepository(supabase);
    const checkInRows = await listOwnCheckIns(user.id, checkInRepository, 366);
    syncedCheckIns = checkInRows.map((row) => ({
      date: row.date,
      mood: row.mood,
      energy: row.energy,
      kindStep: row.kindStep,
      note: row.note,
    }));
  } catch {
    return (
      <>
        <SyncNotice>
          Your synced wellness entries could not be loaded right now — saving
          below still works on this device. Nothing was changed in your
          account.
        </SyncNotice>
        <WellnessDashboard />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — sleep entries save on
        this device and sync privately to your account (owner-only security).
        Mood and energy history come from your own check-ins.
      </SyncNotice>
      <WellnessDashboard
        syncedSleep={syncedSleep}
        syncedCheckIns={syncedCheckIns}
        onSyncSave={saveSleepInAccount}
        onSyncDelete={deleteSleepFromAccount}
        syncLabel="Synced sleep entries save privately to your account too."
      />
    </>
  );
}

export default function WellnessPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 6 · wellness dashboard</p>
        <h1 id="page-title">Wellness</h1>
        <p className="lede">
          Your mood and energy history from daily check-ins, a gentle sleep
          log, and weekly/monthly summaries — readable charts, no scores,
          no medical claims.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="wellness-loading-heading">
            <h2 id="wellness-loading-heading">Wellness</h2>
            <p role="status" aria-live="polite">
              Loading your wellness log…
            </p>
          </section>
        }
      >
        <WellnessAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private by design</h2>
        <p>
          Sleep entries and wellness notes always save on this device first.
          When you&apos;re signed in, they also sync privately to your
          Supabase account with owner-only row-level security — one entry per
          day, editable or deletable here. Health-adjacent information like
          this is never shown on public profiles or in social features, and
          privacy does not rely on hiding buttons: the database itself only
          ever returns your own rows to your own signed-in session. When
          signed out (or sync is unavailable), entries stay only in this
          browser. Nothing here is medical advice.
        </p>
      </section>
    </>
  );
}
