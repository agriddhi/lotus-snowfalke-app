/**
 * Budget tracker (Milestone 6, local slice + cloud sync).
 * Amounts are integer cents everywhere (no float money errors).
 * Categories are fixed lists per kind; savings goal is one monthly
 * target in cents. Nothing here connects to banks, gives financial
 * advice, or converts points <-> money (points stay entirely
 * separate from this real-money tracking).
 */

export const BUDGET_STORAGE_KIND = "lotus-budget";
export const BUDGET_STORAGE_VERSION = 1;
export const BUDGET_STORAGE_KEY = "lotus-budget-v1";

export const BUDGET_NOTE_MAX = 120;
export const BUDGET_AMOUNT_MAX_CENTS = 100_000_000; // ₹10,00,000.00 display cap

export type TransactionKind = "income" | "expense";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Health",
  "Learning",
  "Fun",
  "Other",
] as const;
export const INCOME_CATEGORIES = ["Salary", "Freelance", "Gifts", "Other"] as const;

export type Transaction = {
  id: string;
  kind: TransactionKind;
  amountCents: number;
  category: string;
  note: string;
  date: string; // local YYYY-MM-DD
};

export type BudgetStore = {
  transactions: Transaction[];
  savingsTargetCents: number;
};

export const EMPTY_BUDGET_STORE: BudgetStore = {
  transactions: [],
  savingsTargetCents: 0,
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_KEY_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/** Dollars-and-cents input -> integer cents (null when invalid). */
export function parseAmountToCents(value: string): number | null {
  const trimmed = value.trim().replace(/^[₹$]/, "").replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const cents = Math.round(Number(trimmed) * 100);
  return Number.isInteger(cents) && cents > 0 && cents <= BUDGET_AMOUNT_MAX_CENTS
    ? cents
    : null;
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function categoriesForKind(kind: TransactionKind): readonly string[] {
  return kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function validateTransaction(draft: {
  kind: unknown;
  amountCents: unknown;
  category: unknown;
  note?: unknown;
  date: unknown;
}): string | null {
  if (draft.kind !== "income" && draft.kind !== "expense") {
    return "Choose income or expense.";
  }
  if (
    typeof draft.amountCents !== "number" ||
    !Number.isInteger(draft.amountCents) ||
    draft.amountCents <= 0 ||
    draft.amountCents > BUDGET_AMOUNT_MAX_CENTS
  ) {
    return "Enter an amount greater than zero.";
  }
  if (
    typeof draft.category !== "string" ||
    !categoriesForKind(draft.kind).includes(draft.category)
  ) {
    return "Choose a valid category.";
  }
  if (!isValidDateKey(draft.date)) {
    return "Choose a valid date.";
  }
  if (
    draft.note !== undefined &&
    (typeof draft.note !== "string" || draft.note.trim().length > BUDGET_NOTE_MAX)
  ) {
    return `Keep the note under ${BUDGET_NOTE_MAX} characters.`;
  }
  return null;
}

export function buildTransaction(
  id: string,
  draft: { kind: TransactionKind; amountCents: number; category: string; note?: string; date: string },
): Transaction {
  return {
    id,
    kind: draft.kind,
    amountCents: draft.amountCents,
    category: draft.category,
    note: (draft.note ?? "").trim(),
    date: draft.date,
  };
}

export function monthKeyOf(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function previousMonthKey(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  const prev = new Date(year, month - 2, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
}

export type MonthlySummary = {
  monthKey: string;
  incomeCents: number;
  expenseCents: number;
  netCents: number;
  transactionCount: number;
};

export function monthlySummary(transactions: Transaction[], month: string): MonthlySummary {
  let incomeCents = 0;
  let expenseCents = 0;
  let transactionCount = 0;
  for (const txn of transactions) {
    if (monthKeyOf(txn.date) !== month) continue;
    transactionCount += 1;
    if (txn.kind === "income") incomeCents += txn.amountCents;
    else expenseCents += txn.amountCents;
  }
  return {
    monthKey: month,
    incomeCents,
    expenseCents,
    netCents: incomeCents - expenseCents,
    transactionCount,
  };
}

export type CategoryTotal = { category: string; totalCents: number; count: number };

export function categoryTotals(
  transactions: Transaction[],
  month: string,
  kind: TransactionKind,
): CategoryTotal[] {
  const byCategory = new Map<string, CategoryTotal>();
  for (const txn of transactions) {
    if (txn.kind !== kind || monthKeyOf(txn.date) !== month) continue;
    const existing = byCategory.get(txn.category) ?? {
      category: txn.category,
      totalCents: 0,
      count: 0,
    };
    existing.totalCents += txn.amountCents;
    existing.count += 1;
    byCategory.set(txn.category, existing);
  }
  return [...byCategory.values()].sort((a, b) => b.totalCents - a.totalCents);
}

/** Saved this month toward the savings goal: income minus expenses, floored at 0. */
export function savedThisMonth(transactions: Transaction[], month: string): number {
  const summary = monthlySummary(transactions, month);
  return Math.max(0, summary.netCents);
}

export function savingsProgress(
  transactions: Transaction[],
  month: string,
  targetCents: number,
): { savedCents: number; percent: number } {
  const savedCents = savedThisMonth(transactions, month);
  return {
    savedCents,
    percent:
      targetCents <= 0 ? 0 : Math.min(100, Math.round((savedCents / targetCents) * 100)),
  };
}

export function serializeBudgetStore(store: BudgetStore): string {
  return JSON.stringify({
    kind: BUDGET_STORAGE_KIND,
    version: BUDGET_STORAGE_VERSION,
    store,
  });
}

function isValidTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;
  const txn = value as Partial<Transaction>;
  return (
    typeof txn.id === "string" &&
    txn.id.length > 0 &&
    txn.id.length <= 100 &&
    (txn.kind === "income" || txn.kind === "expense") &&
    typeof txn.amountCents === "number" &&
    Number.isInteger(txn.amountCents) &&
    txn.amountCents > 0 &&
    txn.amountCents <= BUDGET_AMOUNT_MAX_CENTS &&
    typeof txn.category === "string" &&
    categoriesForKind(txn.kind as TransactionKind).includes(txn.category) &&
    (txn.note === undefined ||
      (typeof txn.note === "string" && txn.note.length <= BUDGET_NOTE_MAX)) &&
    typeof txn.date === "string" &&
    isValidDateKey(txn.date)
  );
}

/** Safe parse with defaults. Never throws. */
export function parseBudgetStore(raw: string | null): BudgetStore {
  if (!raw) return { transactions: [], savingsTargetCents: 0 };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== BUDGET_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== BUDGET_STORAGE_VERSION
    ) {
      return { transactions: [], savingsTargetCents: 0 };
    }
    const store = (parsed as { store?: Partial<BudgetStore> }).store;
    if (!store || typeof store !== "object") {
      return { transactions: [], savingsTargetCents: 0 };
    }
    const transactions = (
      Array.isArray(store.transactions) ? store.transactions : []
    )
      .filter(isValidTransaction)
      .map((txn) => ({ ...txn, note: (txn.note ?? "").trim() }))
      .sort((a, b) => b.date.localeCompare(a.date));
    const savingsTargetCents =
      typeof store.savingsTargetCents === "number" &&
      Number.isInteger(store.savingsTargetCents) &&
      store.savingsTargetCents >= 0 &&
      store.savingsTargetCents <= BUDGET_AMOUNT_MAX_CENTS
        ? store.savingsTargetCents
        : 0;
    return { transactions, savingsTargetCents };
  } catch {
    return { transactions: [], savingsTargetCents: 0 };
  }
}
