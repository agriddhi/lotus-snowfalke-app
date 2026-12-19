import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { JournalForm } from "@/components/journal-form";
import type { JournalEntry } from "@/lib/journal";
import {
  JournalAuthorizationError,
  JournalNotFoundError,
  JournalValidationError,
  createOwnJournalEntry,
  deleteOwnJournalEntry,
  listOwnJournalEntries,
  updateOwnJournalEntry,
  type SavedJournalEntry,
} from "@/lib/journal-entries/journal-service";
import { createSupabaseJournalRepository } from "@/lib/journal-entries/supabase-journal-repository";
import { tryAwardPoints } from "@/lib/points/award-for-user";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toLocalEntry(saved: SavedJournalEntry): JournalEntry {
  return {
    id: saved.id,
    title: saved.title,
    body: saved.body,
    mood: saved.mood,
    tags: saved.tags,
    favourite: saved.favourite,
    collection: saved.collection,
    createdAt: saved.createdAt,
    updatedAt: saved.updatedAt,
  };
}

async function journalRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabaseJournalRepository(supabase) : null;
}

type JournalSyncDraft = {
  title: string;
  body: string;
  mood?: unknown;
  tags?: unknown;
  favourite?: unknown;
  collection?: unknown;
};

async function createJournalInAccount(
  draft: JournalSyncDraft,
  referenceDate: string,
) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) {
    throw new Error("Sign in required to sync this entry to your account.");
  }
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  const repository = createSupabaseJournalRepository(supabase);
  try {
    const saved = await createOwnJournalEntry(user.id, draft, repository);
    await tryAwardPoints(user.id, {
      reason: "journal_entry",
      referenceDate,
      idempotencyKey: `journal:${saved.id}`,
    });
    revalidatePath("/lotus/journal");
    revalidatePath("/lotus/progress");
    return toLocalEntry(saved);
  } catch (error) {
    if (error instanceof JournalValidationError) throw new Error(error.message);
    if (error instanceof JournalAuthorizationError) {
      throw new Error("Sign in required to sync this entry to your account.");
    }
    throw new Error("Could not sync this entry to your account. Try again.");
  }
}

async function updateJournalInAccount(
  id: string,
  draft: JournalSyncDraft,
) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) {
    throw new Error("Sign in required to sync this entry to your account.");
  }
  const repository = await journalRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await updateOwnJournalEntry(user.id, id, draft, repository);
    revalidatePath("/lotus/journal");
    revalidatePath("/lotus/progress");
    return toLocalEntry(saved);
  } catch (error) {
    if (error instanceof JournalValidationError) throw new Error(error.message);
    if (error instanceof JournalNotFoundError) {
      throw new Error("This entry is no longer in your account. Save it again to recreate it.");
    }
    if (error instanceof JournalAuthorizationError) {
      throw new Error("Sign in required to sync this entry to your account.");
    }
    throw new Error("Could not sync this entry to your account. Try again.");
  }
}

async function deleteJournalFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) {
    throw new Error("Sign in required to delete the synced entry.");
  }
  const repository = await journalRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnJournalEntry(user.id, id, repository);
  } catch (error) {
    // Already absent in the cloud is the desired end state.
    if (error instanceof JournalNotFoundError) return;
    if (error instanceof JournalValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced entry. Try again.");
  }
  revalidatePath("/lotus/journal");
  revalidatePath("/lotus/progress");
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function JournalAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so entries save
          only in this browser on this device.
        </SyncNotice>
        <JournalForm />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    // Distinguish unavailable client from plain signed-out only by whether
    // a server client can be created at all; both keep local saving honest.
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — entries save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <JournalForm />
      </>
    );
  }

  const repository = await journalRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — entries still save on this
          device below. Nothing is shared.
        </SyncNotice>
        <JournalForm />
      </>
    );
  }

  let syncedEntries: JournalEntry[] = [];
  try {
    const rows = await listOwnJournalEntries(user.id, repository, 100);
    syncedEntries = rows.map(toLocalEntry);
  } catch {
    return (
      <>
        <SyncNotice>
          Your synced entries could not be loaded right now — saving below
          still works on this device. Nothing was changed in your account.
        </SyncNotice>
        <JournalForm />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — entries save on this
        device and sync privately to your account (owner-only security).
      </SyncNotice>
      <JournalForm
        syncedEntries={syncedEntries}
        onSyncCreate={createJournalInAccount}
        onSyncUpdate={updateJournalInAccount}
        onSyncDelete={deleteJournalFromAccount}
        syncLabel="Synced privately to your account when you save."
      />
    </>
  );
}

export default function JournalPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · private journal</p>
        <h1 id="page-title">Journal</h1>
        <p className="lede">
          A private place for reflections, small wins, and honest hard days.
          Only you can see these entries — they are never public by default.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="journal-loading-heading">
            <h2 id="journal-loading-heading">Journal</h2>
            <p role="status" aria-live="polite">
              Loading your journal…
            </p>
          </section>
        }
      >
        <JournalAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private by default</h2>
        <p>
          Entries always save on this device first. When you&apos;re signed
          in, they also sync privately to your Supabase account with
          owner-only row-level security — editable or deletable here. When
          signed out (or sync is unavailable), they stay only in this
          browser. Nothing is shared publicly or analyzed by AI.
          Signed-in saves also earn points once per entry (see Progress) —
          internal only, never cash. Clearing this site&apos;s browser data
          removes the on-device copies.
        </p>
      </section>
    </>
  );
}
