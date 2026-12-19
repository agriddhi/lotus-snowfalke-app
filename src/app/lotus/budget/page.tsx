import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { BudgetManager } from "@/components/budget-manager";
import type { Transaction } from "@/lib/budget";
import {
  BudgetAuthorizationError,
  BudgetNotFoundError,
  BudgetValidationError,
  createOwnTransaction,
  deleteOwnTransaction,
  getOwnSavingsGoal,
  listOwnTransactions,
  setOwnSavingsGoal,
  updateOwnTransaction,
  type SavedTransaction,
} from "@/lib/budget-cloud/budget-service";
import { createSupabaseBudgetRepository } from "@/lib/budget-cloud/supabase-budget-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toLocalTransaction(saved: SavedTransaction): Transaction {
  return {
    id: saved.id,
    kind: saved.kind,
    amountCents: saved.amountCents,
    category: saved.category,
    note: saved.note,
    date: saved.date,
  };
}

async function budgetRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabaseBudgetRepository(supabase) : null;
}

function revalidateBudget() {
  revalidatePath("/lotus/budget");
}

async function createTransactionInAccount(
  input: Omit<Transaction, "id">,
): Promise<Transaction> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this transaction to your account.");
  const repository = await budgetRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await createOwnTransaction(user.id, input, repository);
    revalidateBudget();
    return toLocalTransaction(saved);
  } catch (error) {
    if (error instanceof BudgetValidationError) throw new Error(error.message);
    if (error instanceof BudgetAuthorizationError) {
      throw new Error("Sign in required to sync this transaction to your account.");
    }
    throw new Error("Could not sync this transaction to your account. Try again.");
  }
}

async function updateTransactionInAccount(
  id: string,
  input: Omit<Transaction, "id">,
): Promise<Transaction> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this transaction to your account.");
  const repository = await budgetRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await updateOwnTransaction(user.id, id, input, repository);
    revalidateBudget();
    return toLocalTransaction(saved);
  } catch (error) {
    if (error instanceof BudgetValidationError) throw new Error(error.message);
    if (error instanceof BudgetNotFoundError) {
      throw new Error("This transaction is no longer in your account.");
    }
    if (error instanceof BudgetAuthorizationError) {
      throw new Error("Sign in required to sync this transaction to your account.");
    }
    throw new Error("Could not sync this transaction to your account. Try again.");
  }
}

async function deleteTransactionFromAccount(id: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced transaction.");
  const repository = await budgetRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnTransaction(user.id, id, repository);
  } catch (error) {
    if (error instanceof BudgetNotFoundError) return;
    if (error instanceof BudgetValidationError) throw new Error(error.message);
    throw new Error("Could not delete the synced transaction. Try again.");
  }
  revalidateBudget();
}

async function setSavingsGoalInAccount(targetCents: number): Promise<number> {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your savings target to your account.");
  const repository = await budgetRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await setOwnSavingsGoal(user.id, targetCents, repository);
    revalidateBudget();
    return saved;
  } catch (error) {
    if (error instanceof BudgetValidationError) throw new Error(error.message);
    if (error instanceof BudgetAuthorizationError) {
      throw new Error("Sign in required to sync your savings target to your account.");
    }
    throw new Error("Could not sync your savings target to your account. Try again.");
  }
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function BudgetAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so transactions
          save only in this browser on this device.
        </SyncNotice>
        <BudgetManager />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — transactions save only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync them privately
          to your account.
        </SyncNotice>
        <BudgetManager />
      </>
    );
  }

  const repository = await budgetRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — transactions still save on
          this device below. Nothing is shared.
        </SyncNotice>
        <BudgetManager />
      </>
    );
  }

  let syncedTransactions: Transaction[] = [];
  let syncedSavingsTargetCents = 0;
  try {
    const rows = await listOwnTransactions(user.id, repository, 1000);
    syncedTransactions = rows.map(toLocalTransaction);
    syncedSavingsTargetCents = await getOwnSavingsGoal(user.id, repository);
  } catch {
    return (
      <>
        <SyncNotice>
          Your synced transactions could not be loaded right now — saving
          below still works on this device. Nothing was changed in your
          account.
        </SyncNotice>
        <BudgetManager />
      </>
    );
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — transactions save on
        this device and sync privately to your account (owner-only security).
      </SyncNotice>
      <BudgetManager
        syncedTransactions={syncedTransactions}
        syncedSavingsTargetCents={syncedSavingsTargetCents}
        onSyncCreate={createTransactionInAccount}
        onSyncUpdate={updateTransactionInAccount}
        onSyncDelete={deleteTransactionFromAccount}
        onSyncSetSavings={setSavingsGoalInAccount}
        syncLabel="Synced transactions save privately to your account too. Points are a separate internal reward — never real money."
      />
    </>
  );
}

export default function BudgetPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 6 · budget tracker</p>
        <h1 id="page-title">Budget</h1>
        <p className="lede">
          A private monthly overview — income, expenses, what remains, and
          one gentle savings goal. Manual entries only; nothing connects to
          your bank, and Lotus points stay entirely separate from money.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="budget-loading-heading">
            <h2 id="budget-loading-heading">Budget</h2>
            <p role="status" aria-live="polite">
              Loading your budget…
            </p>
          </section>
        }
      >
        <BudgetAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private financial records</h2>
        <p>
          Transactions always save on this device first. When you&apos;re
          signed in, they also sync privately to your Supabase account with
          owner-only row-level security — the database only ever returns
          your own rows to your own signed-in session, and financial records
          are never shown on public profiles or in social features. When
          signed out (or sync is unavailable), they stay only in this
          browser. Clearing this site&apos;s browser data removes the
          on-device copies.
        </p>
      </section>
    </>
  );
}
