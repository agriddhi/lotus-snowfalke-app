"use client";

import { useEffect, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  BUDGET_STORAGE_KEY,
  buildTransaction,
  categoriesForKind,
  categoryTotals,
  formatCents,
  monthKeyOf,
  monthlySummary,
  parseAmountToCents,
  parseBudgetStore,
  previousMonthKey,
  savingsProgress,
  serializeBudgetStore,
  validateTransaction,
  type BudgetStore,
  type Transaction,
  type TransactionKind,
} from "@/lib/budget";
import { monthKey } from "@/lib/journal";

type BudgetManagerProps = {
  syncedTransactions?: Transaction[];
  syncedSavingsTargetCents?: number;
  onSyncCreate?: (txn: Omit<Transaction, "id">) => Promise<Transaction>;
  onSyncUpdate?: (id: string, changes: Omit<Transaction, "id">) => Promise<Transaction>;
  onSyncDelete?: (id: string) => Promise<void>;
  onSyncSetSavings?: (targetCents: number) => Promise<number>;
  syncLabel?: string;
};

function newId(): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `txn-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
}

/**
 * Budget tracker (Milestone 6) — local-first with optional account
 * sync. Amounts are integer cents; charts describe the selected
 * month only. No bank connection, no financial advice, and points
 * are entirely separate from this real-money tracking.
 */
export function BudgetManager({
  syncedTransactions = [],
  syncedSavingsTargetCents,
  onSyncCreate,
  onSyncUpdate,
  onSyncDelete,
  onSyncSetSavings,
  syncLabel,
}: BudgetManagerProps = {}) {
  const [store, setStore] = useState<BudgetStore>({ transactions: [], savingsTargetCents: 0 });
  const [syncedIds, setSyncedIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonth, setCurrentMonth] = useState("");
  const [kind, setKind] = useState<TransactionKind>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [txnDate, setTxnDate] = useState("");
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingsInput, setSavingsInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      setTxnDate(key);
      const now = new Date();
      setCursor({ year: now.getFullYear(), month: now.getMonth() });
      setCurrentMonth(monthKey(now.getFullYear(), now.getMonth()));
      try {
        const local = parseBudgetStore(window.localStorage.getItem(BUDGET_STORAGE_KEY));
        const byId = new Map(local.transactions.map((txn) => [txn.id, txn]));
        for (const cloud of syncedTransactions) byId.set(cloud.id, cloud);
        const merged: BudgetStore = {
          transactions: [...byId.values()].sort((a, b) => b.date.localeCompare(a.date)),
          savingsTargetCents:
            syncedSavingsTargetCents !== undefined
              ? syncedSavingsTargetCents
              : local.savingsTargetCents,
        };
        setStore(merged);
        setSyncedIds(syncedTransactions.map((txn) => txn.id));
        setSavingsInput(
          merged.savingsTargetCents === 0 ? "" : String(merged.savingsTargetCents / 100),
        );
        try {
          window.localStorage.setItem(BUDGET_STORAGE_KEY, serializeBudgetStore(merged));
        } catch {
          /* best-effort cache */
        }
      } catch {
        setStore({ transactions: [], savingsTargetCents: 0 });
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once; synced props are the initial server snapshot
  }, []);

  function persist(next: BudgetStore) {
    setStore(next);
    try {
      window.localStorage.setItem(BUDGET_STORAGE_KEY, serializeBudgetStore(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function shiftMonth(delta: number) {
    if (!cursor) return;
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  function startEdit(txn: Transaction) {
    setEditingId(txn.id);
    setKind(txn.kind);
    setAmount(String(txn.amountCents / 100));
    setCategory(txn.category);
    setTxnDate(txn.date);
    setNote(txn.note);
    setConfirmDeleteId(null);
    setError(null);
    setStatus("Editing below — saving updates that transaction.");
  }

  function cancelEdit() {
    setEditingId(null);
    setKind("expense");
    setAmount("");
    setCategory("Food");
    setTxnDate(todayKey ?? "");
    setNote("");
    setError(null);
    setStatus(null);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amountCents = parseAmountToCents(amount);
    if (amountCents === null) {
      setError("Enter an amount greater than zero (e.g. 250 or 12.50).");
      setStatus(null);
      return;
    }
    const draft = { kind, amountCents, category, note: note.trim(), date: txnDate };
    const problem = validateTransaction(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }

    if (editingId) {
      const changes = draft;
      persist({
        ...store,
        transactions: store.transactions.map((txn) =>
          txn.id === editingId ? { id: editingId, ...changes } : txn,
        ),
      });
      setEditingId(null);
      setError(null);
      setStatus("Transaction updated on this device ♡");
      const wasSynced = syncedIds.includes(editingId);
      if (wasSynced && onSyncUpdate) {
        try {
          await onSyncUpdate(editingId, changes);
          setStatus("Transaction updated on this device and synced privately to your account ♡");
        } catch {
          setStatus(
            "Updated on this device. Account sync didn't go through — save again while signed in to sync it.",
          );
        }
      } else if (onSyncCreate) {
        try {
          const saved = await onSyncCreate(changes);
          setStore((current) => {
            const next: BudgetStore = {
              ...current,
              transactions: current.transactions.map((txn) =>
                txn.id === editingId ? saved : txn,
              ),
            };
            try {
              window.localStorage.setItem(BUDGET_STORAGE_KEY, serializeBudgetStore(next));
            } catch {
              /* best-effort */
            }
            return next;
          });
          setSyncedIds((current) => [...current, saved.id]);
          setStatus("Transaction updated on this device and synced privately to your account ♡");
        } catch {
          setStatus(
            "Updated on this device. Account sync didn't go through — save again while signed in to sync it.",
          );
        }
      }
      setAmount("");
      setNote("");
      return;
    }

    const localTxn = buildTransaction(newId(), draft);
    persist({ ...store, transactions: [localTxn, ...store.transactions] });
    setAmount("");
    setNote("");
    setError(null);
    setStatus("Added on this device ♡");
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(draft);
        setStore((current) => {
          const next: BudgetStore = {
            ...current,
            transactions: current.transactions.map((txn) =>
              txn.id === localTxn.id ? saved : txn,
            ),
          };
          try {
            window.localStorage.setItem(BUDGET_STORAGE_KEY, serializeBudgetStore(next));
          } catch {
            /* best-effort */
          }
          return next;
        });
        setSyncedIds((current) => [...current, saved.id]);
        setStatus("Added on this device and synced privately to your account ♡");
      } catch {
        setStatus(
          "Added on this device. Account sync didn't go through — edit and re-save while signed in to sync it.",
        );
      }
    }
  }

  async function handleDelete(txn: Transaction) {
    persist({
      ...store,
      transactions: store.transactions.filter((existing) => existing.id !== txn.id),
    });
    setConfirmDeleteId(null);
    if (editingId === txn.id) setEditingId(null);
    setStatus("Removed from this device.");
    if (onSyncDelete && syncedIds.includes(txn.id)) {
      try {
        await onSyncDelete(txn.id);
        setSyncedIds((current) => current.filter((id) => id !== txn.id));
        setStatus("Removed from this device and your account.");
      } catch {
        setStatus(
          "Removed from this device. Account sync didn't go through — delete again after signing in to remove the synced copy.",
        );
      }
    }
  }

  async function handleSaveSavings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = savingsInput.trim();
    const cents = trimmed === "" || trimmed === "0" ? 0 : parseAmountToCents(trimmed);
    if (cents === null) {
      setError("Enter a savings target of zero or more.");
      setStatus(null);
      return;
    }
    persist({ ...store, savingsTargetCents: cents });
    setError(null);
    setStatus("Savings target saved on this device ♡");
    if (onSyncSetSavings) {
      try {
        await onSyncSetSavings(cents);
        setStatus("Savings target saved on this device and synced privately to your account ♡");
      } catch {
        setStatus(
          "Saved on this device. Account sync didn't go through — save again while signed in to sync it.",
        );
      }
    }
  }

  if (!loaded || !todayKey || !cursor) {
    return (
      <section className="panel" aria-labelledby="budget-loading-heading">
        <h2 id="budget-loading-heading">Budget</h2>
        <p role="status" aria-live="polite">Loading your budget…</p>
      </section>
    );
  }

  const selectedMonth = monthKeyOf(`${monthKey(cursor.year, cursor.month)}-01`);
  const summary = monthlySummary(store.transactions, selectedMonth);
  const prevMonth = previousMonthKey(selectedMonth);
  const prevSummary = monthlySummary(store.transactions, prevMonth);
  const expenseTotals = categoryTotals(store.transactions, selectedMonth, "expense");
  const incomeTotals = categoryTotals(store.transactions, selectedMonth, "income");
  const expenseMax = Math.max(1, ...expenseTotals.map((row) => row.totalCents));
  const incomeMax = Math.max(1, ...incomeTotals.map((row) => row.totalCents));
  const progress = savingsProgress(store.transactions, selectedMonth, store.savingsTargetCents);
  const monthTransactions = store.transactions
    .filter((txn) => monthKeyOf(txn.date) === selectedMonth)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <section className="panel" aria-labelledby="budget-overview-heading">
        <div className="calendar-head">
          <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)}>
            ‹
          </button>
          <h2 id="budget-overview-heading" className="calendar-title">
            {monthLabel(selectedMonth)}
          </h2>
          <button
            type="button"
            aria-label="Next month"
            disabled={selectedMonth >= currentMonth}
            onClick={() => shiftMonth(1)}
          >
            ›
          </button>
        </div>
        <div className="summary-grid">
          <article className="empty-state">
            <h3>Income</h3>
            <p className="budget-amount">{formatCents(summary.incomeCents)}</p>
          </article>
          <article className="empty-state">
            <h3>Expenses</h3>
            <p className="budget-amount">{formatCents(summary.expenseCents)}</p>
          </article>
          <article className="empty-state">
            <h3>Remaining</h3>
            <p className="budget-amount">{formatCents(summary.netCents)}</p>
            <p className="motion-note">
              {summary.transactionCount} transactions this month
            </p>
          </article>
        </div>
        <p className="motion-note">
          Remaining = income − expenses for the month shown. Amounts are
          shown exactly as you entered them; this tracker never connects
          to a bank.
        </p>
      </section>

      <section className="panel" aria-labelledby="budget-savings-heading">
        <h2 id="budget-savings-heading">Savings goal</h2>
        {store.savingsTargetCents > 0 ? (
          <>
            <p role="status">
              Saved this month: {formatCents(progress.savedCents)} of{" "}
              {formatCents(store.savingsTargetCents)} ({progress.percent}%)
            </p>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Savings goal progress"
            >
              <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="motion-note">
              “Saved” here means this month&apos;s income minus expenses
              (never below zero) — a simple arithmetic view of your own
              entries, not financial advice.
            </p>
          </>
        ) : (
          <p className="motion-note">
            No savings target set yet — set one below if you&apos;d like a
            gentle monthly goal.
          </p>
        )}
        <form className="profile-form" onSubmit={handleSaveSavings} noValidate>
          <div className="profile-form-field">
            <label htmlFor="savings-target">Monthly savings target</label>
            <input
              id="savings-target"
              type="text"
              inputMode="decimal"
              value={savingsInput}
              onChange={(event) => setSavingsInput(event.target.value)}
              placeholder="e.g. 5000 (leave blank for none)"
            />
          </div>
          <div className="inline-actions">
            <button type="submit">Save target</button>
          </div>
        </form>
      </section>

      <form className="panel profile-form" onSubmit={handleSave} noValidate>
        <h2>{editingId ? "Edit transaction" : "Add income or expense"}</h2>
        <div className="profile-form-field">
          <label htmlFor="txn-kind">Type</label>
          <select
            id="txn-kind"
            value={kind}
            onChange={(event) => {
              const nextKind = event.target.value as TransactionKind;
              setKind(nextKind);
              setCategory(categoriesForKind(nextKind)[0]);
            }}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div className="profile-form-field">
          <label htmlFor="txn-amount">Amount</label>
          <input
            id="txn-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="e.g. 250.50"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="txn-category">Category</label>
          <select
            id="txn-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categoriesForKind(kind).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </div>
        <div className="profile-form-field">
          <label htmlFor="txn-date">Date</label>
          <input
            id="txn-date"
            type="date"
            value={txnDate}
            onChange={(event) => setTxnDate(event.target.value)}
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="txn-note">Note (optional)</label>
          <input
            id="txn-note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What was this for…"
          />
        </div>
        {error ? (
          <p className="error-message" role="alert">{error}</p>
        ) : null}
        {status ? (
          <p className="success-message" role="status">{status}</p>
        ) : null}
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <div className="inline-actions">
          <button type="submit" className="account-link--primary">
            {editingId ? "Save changes" : kind === "income" ? "Add income ＋" : "Add expense ＋"}
          </button>
          {editingId ? (
            <button type="button" onClick={cancelEdit}>
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <section className="panel" aria-labelledby="budget-charts-heading">
        <h2 id="budget-charts-heading">Spending by category — {monthLabel(selectedMonth)}</h2>
        {expenseTotals.length === 0 ? (
          <p className="motion-note">No expenses recorded this month yet.</p>
        ) : (
          <div className="chart-rows">
            {expenseTotals.map((row) => (
              <div className="chart-row" key={row.category}>
                <span className="chart-label">{row.category}</span>
                <span className="chart-track" aria-hidden="true">
                  <span
                    className="chart-fill"
                    style={{ width: `${Math.round((row.totalCents / expenseMax) * 100)}%` }}
                  />
                </span>
                <span className="chart-value">{formatCents(row.totalCents)}</span>
              </div>
            ))}
          </div>
        )}
        <h3>Income by category</h3>
        {incomeTotals.length === 0 ? (
          <p className="motion-note">No income recorded this month yet.</p>
        ) : (
          <div className="chart-rows">
            {incomeTotals.map((row) => (
              <div className="chart-row" key={row.category}>
                <span className="chart-label">{row.category}</span>
                <span className="chart-track" aria-hidden="true">
                  <span
                    className="chart-fill chart-fill--income"
                    style={{ width: `${Math.round((row.totalCents / incomeMax) * 100)}%` }}
                  />
                </span>
                <span className="chart-value">{formatCents(row.totalCents)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="budget-compare-heading">
        <h2 id="budget-compare-heading">Monthly comparison</h2>
        <div className="comparison-table" role="table" aria-label="This month versus last month">
          <div className="comparison-row comparison-row--head" role="row">
            <span role="columnheader"></span>
            <span role="columnheader">{monthLabel(selectedMonth)}</span>
            <span role="columnheader">{monthLabel(prevMonth)}</span>
          </div>
          <div className="comparison-row" role="row">
            <span role="cell">Income</span>
            <span role="cell">{formatCents(summary.incomeCents)}</span>
            <span role="cell">{formatCents(prevSummary.incomeCents)}</span>
          </div>
          <div className="comparison-row" role="row">
            <span role="cell">Expenses</span>
            <span role="cell">{formatCents(summary.expenseCents)}</span>
            <span role="cell">{formatCents(prevSummary.expenseCents)}</span>
          </div>
          <div className="comparison-row" role="row">
            <span role="cell">Remaining</span>
            <span role="cell">{formatCents(summary.netCents)}</span>
            <span role="cell">{formatCents(prevSummary.netCents)}</span>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="budget-history-heading">
        <h2 id="budget-history-heading">
          Transactions — {monthLabel(selectedMonth)}
        </h2>
        {monthTransactions.length === 0 ? (
          <p className="motion-note">
            No transactions this month yet — add one above when ready.
          </p>
        ) : (
          <div className="stack-list">
            {monthTransactions.map((txn) => (
              <article className="empty-state" key={txn.id}>
                <h3>
                  {txn.kind === "income" ? "＋" : "−"} {formatCents(txn.amountCents)}
                </h3>
                <p className="tag-row">
                  <span className="status-chip">{txn.category}</span>
                  <span className="status-chip">{txn.kind}</span>
                  <span className="status-chip">{txn.date}</span>
                </p>
                {txn.note ? <p>{txn.note}</p> : null}
                {confirmDeleteId === txn.id ? (
                  <>
                    <p role="alert">
                      Remove this transaction from this device
                      {syncedIds.includes(txn.id) ? " and your account" : ""}?
                    </p>
                    <div className="inline-actions">
                      <button type="button" onClick={() => void handleDelete(txn)}>
                        Yes, remove
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)}>
                        Keep it
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="inline-actions">
                    <button type="button" onClick={() => startEdit(txn)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(txn.id)}>
                      Delete
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
