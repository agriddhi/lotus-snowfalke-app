import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import {
  RhythmManager,
  type SyncedRhythmEntry,
} from "@/components/rhythm-manager";
import type { PeriodEntry, RhythmEntry } from "@/lib/rhythm";
import {
  RhythmAuthorizationError,
  RhythmNotFoundError,
  RhythmValidationError,
  createOwnPeriodEntry,
  deleteOwnPeriodEntry,
  deleteOwnRhythmEntry,
  listOwnPeriodEntries,
  listOwnRhythmEntries,
  upsertOwnRhythmEntry,
  type SavedPeriodEntry,
  type SavedRhythmEntry,
} from "@/lib/rhythm-cloud/rhythm-service";
import { createSupabaseRhythmRepository } from "@/lib/rhythm-cloud/supabase-rhythm-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toSyncedEntry(saved: SavedRhythmEntry): SyncedRhythmEntry {
  return {
    id: saved.id,
    date: saved.date,
    energy: saved.energy,
    mood: saved.mood,
    focus: saved.focus,
    social: saved.social,
    sleepHours: saved.sleepHours,
    note: saved.note,
  };
}

function toPeriodEntry(saved: SavedPeriodEntry): PeriodEntry {
  return { id: saved.id, startDate: saved.startDate, note: saved.note };
}

async function rhythmRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabaseRhythmRepository(supabase) : null;
}

function revalidateRhythm() {
  revalidatePath("/lotus/rhythm");
}

async function saveRhythmInAccount(entry: RhythmEntry): Promise<SyncedRhythmEntry> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this rhythm entry to your account.");
  const repository = await rhythmRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await upsertOwnRhythmEntry(user.id, entry, repository);
    revalidateRhythm();
    return toSyncedEntry(saved);
  } catch (error) {
    if (error instanceof RhythmValidationError) throw new Error(error.message);
    if (error instanceof RhythmAuthorizationError) {
      throw new Error("Sign in required to sync this rhythm entry to your account.");
    }
    throw new Error("Could not sync this rhythm entry to your account. Try again.");
  }
}

async function deleteRhythmFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced rhythm entry.");
  const repository = await rhythmRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnRhythmEntry(user.id, id, repository);
  } catch (error) {
    if (error instanceof RhythmNotFoundError) return;
    if (error instanceof RhythmValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced rhythm entry. Try again.");
  }
  revalidateRhythm();
}

async function createPeriodInAccount(
  entry: Omit<PeriodEntry, "id">,
): Promise<PeriodEntry> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this period entry to your account.");
  const repository = await rhythmRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await createOwnPeriodEntry(user.id, entry, repository);
    revalidateRhythm();
    return toPeriodEntry(saved);
  } catch (error) {
    if (error instanceof RhythmValidationError) throw new Error(error.message);
    if (error instanceof RhythmAuthorizationError) {
      throw new Error("Sign in required to sync this period entry to your account.");
    }
    throw new Error("Could not sync this period entry to your account. Try again.");
  }
}

async function deletePeriodFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced period entry.");
  const repository = await rhythmRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnPeriodEntry(user.id, id, repository);
  } catch (error) {
    if (error instanceof RhythmNotFoundError) return;
    if (error instanceof RhythmValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced period entry. Try again.");
  }
  revalidateRhythm();
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function RhythmAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so rhythm entries
          save only in this browser on this device.
        </SyncNotice>
        <RhythmManager />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — rhythm entries save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <RhythmManager />
      </>
    );
  }

  const repository = await rhythmRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — rhythm entries still save on
          this device below. Nothing is shared.
        </SyncNotice>
        <RhythmManager />
      </>
    );
  }

  let syncedEntries: SyncedRhythmEntry[] = [];
  let syncedPeriodEntries: PeriodEntry[] = [];
  try {
    const rows = await listOwnRhythmEntries(user.id, repository, 366);
    syncedEntries = rows.map(toSyncedEntry);
    const periodRows = await listOwnPeriodEntries(user.id, repository, 366);
    syncedPeriodEntries = periodRows.map(toPeriodEntry);
  } catch {
    return (
      <>
        <SyncNotice>
          Your synced rhythm entries could not be loaded right now — saving
          below still works on this device. Nothing was changed in your
          account.
        </SyncNotice>
        <RhythmManager />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — rhythm and (separate)
        period entries save on this device and sync privately to your account
        with owner-only security. Period tracking still starts off; enable it
        below only if you want it.
      </SyncNotice>
      <RhythmManager
        syncedEntries={syncedEntries}
        syncedPeriodEntries={syncedPeriodEntries}
        onSyncSave={saveRhythmInAccount}
        onSyncDelete={deleteRhythmFromAccount}
        onSyncCreatePeriod={createPeriodInAccount}
        onSyncDeletePeriod={deletePeriodFromAccount}
        syncLabel="Synced entries save privately to your account too."
      />
    </>
  );
}

export default function RhythmPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 6 · my rhythm</p>
        <h1 id="page-title">My Rhythm</h1>
        <p className="lede">
          Your own patterns, noticed gently — energy, mood, focus, social
          energy, and sleep, only if and when you log them. Descriptive
          patterns from your numbers; never diagnoses or predictions.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="rhythm-loading-heading">
            <h2 id="rhythm-loading-heading">My Rhythm</h2>
            <p role="status" aria-live="polite">
              Loading your rhythm…
            </p>
          </section>
        }
      >
        <RhythmAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Separate &amp; private by design</h2>
        <p>
          Rhythm entries always save on this device first; when signed in
          they also sync privately with owner-only row-level security.
          Period entries live in their own separate table with their own
          owner-only policies, are off by default, and are never joined into
          public profiles or social features. Privacy is enforced by the
          database (your signed-in session can only ever read your own
          rows), not merely by hiding interface elements. Nothing here
          diagnoses medical conditions or predicts cycles or symptoms.
        </p>
      </section>
    </>
  );
}
