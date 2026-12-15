import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { CheckInForm } from "@/components/check-in-form";
import type { DailyCheckIn } from "@/lib/check-in";
import {
  CheckInAuthorizationError,
  CheckInNotFoundError,
  CheckInValidationError,
  deleteOwnCheckIn,
  listOwnCheckIns,
  saveOwnCheckIn,
} from "@/lib/check-ins/check-in-service";
import { createSupabaseCheckInRepository } from "@/lib/check-ins/supabase-check-in-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Verified server session id, or null when signed out / unavailable.
 * Session cookie gates the lookup; getUser() verifies it server-side.
 */
async function verifiedUserId(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user.id;
}

async function saveCheckInToAccount(entry: DailyCheckIn) {
  "use server";
  const userId = await verifiedUserId();
  if (!userId) {
    throw new Error("Sign in required to sync this check-in to your account.");
  }
  const supabase = await createSupabaseServerClient();
  const repository = createSupabaseCheckInRepository(supabase);
  try {
    await saveOwnCheckIn(userId, entry, repository);
  } catch (error) {
    if (error instanceof CheckInValidationError) throw new Error(error.message);
    if (error instanceof CheckInAuthorizationError) {
      throw new Error("Sign in required to sync this check-in to your account.");
    }
    throw new Error("Could not sync this check-in to your account. Try again.");
  }
  revalidatePath("/lotus/check-in");
  revalidatePath("/lotus/progress");
}

async function deleteCheckInFromAccount(date: string) {
  "use server";
  const userId = await verifiedUserId();
  if (!userId) {
    throw new Error("Sign in required to delete the synced check-in.");
  }
  const supabase = await createSupabaseServerClient();
  const repository = createSupabaseCheckInRepository(supabase);
  try {
    await deleteOwnCheckIn(userId, date, repository);
  } catch (error) {
    // Already absent in the cloud is the desired end state — treat as done.
    if (error instanceof CheckInNotFoundError) return;
    if (error instanceof CheckInValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced check-in. Try again.");
  }
  revalidatePath("/lotus/check-in");
  revalidatePath("/lotus/progress");
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function CheckInAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so check-ins save
          only in this browser on this device.
        </SyncNotice>
        <CheckInForm />
      </>
    );
  }

  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — check-ins still save on
          this device below. Nothing is shared.
        </SyncNotice>
        <CheckInForm />
      </>
    );
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — check-ins save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <CheckInForm />
      </>
    );
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    return (
      <>
        <SyncNotice>
          Your session needs attention — check-ins save on this device below
          for now. Please sign in again to sync.
        </SyncNotice>
        <CheckInForm />
      </>
    );
  }

  let syncedEntries: DailyCheckIn[] = [];
  try {
    const repository = createSupabaseCheckInRepository(supabase);
    const rows = await listOwnCheckIns(user.id, repository, 100);
    syncedEntries = rows.map((row) => ({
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
          Your synced check-ins could not be loaded right now — saving below
          still works on this device. Nothing was changed in your account.
        </SyncNotice>
        <CheckInForm />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — check-ins save on this
        device and sync privately to your account (owner-only security).
      </SyncNotice>
      <CheckInForm
        syncedEntries={syncedEntries}
        onSyncSave={saveCheckInToAccount}
        onSyncDelete={deleteCheckInFromAccount}
        syncLabel="Synced privately to your account when you save."
      />
    </>
  );
}

export default function CheckInPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · first feature</p>
        <h1 id="page-title">Daily Check-in</h1>
        <p className="lede">
          A gentle minute for mood, energy, and one kind next step. No streaks,
          no scores, no shame for a hard day.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="checkin-loading-heading">
            <h2 id="checkin-loading-heading">Today&apos;s check-in</h2>
            <p role="status" aria-live="polite">
              Loading your check-in…
            </p>
          </section>
        }
      >
        <CheckInAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private by default</h2>
        <p>
          Check-ins always save on this device first. When you&apos;re signed
          in, they also sync privately to your Supabase account with
          owner-only row-level security — one entry per day, editable or
          deletable here. When signed out (or sync is unavailable), they stay
          only in this browser. Nothing is shared publicly, scored, or used
          for points in this milestone. Clearing this site&apos;s browser
          data removes the on-device copies.
        </p>
      </section>
    </>
  );
}
