import { describe, expect, it } from "vitest";
import {
  buildTransaction,
  categoryTotals,
  formatCents,
  monthlySummary,
  parseAmountToCents,
  parseBudgetStore,
  previousMonthKey,
  savingsProgress,
  serializeBudgetStore,
  validateTransaction,
} from "./budget";

describe("budget amounts + validation", () => {
  it("parses dollars to integer cents and rejects junk", () => {
    expect(parseAmountToCents("12.50")).toBe(1250);
    expect(parseAmountToCents("₹1,000")).toBe(100000);
    expect(parseAmountToCents("0")).toBeNull();
    expect(parseAmountToCents("-5")).toBeNull();
    expect(parseAmountToCents("abc")).toBeNull();
    expect(parseAmountToCents("1.234")).toBeNull();
    expect(formatCents(1250)).toBe("12.50");
  });

  it("validates kind/category/date/amount server-shape", () => {
    const base = { kind: "expense" as const, amountCents: 500, category: "Food", date: "2026-12-16" };
    expect(validateTransaction(base)).toBeNull();
    expect(validateTransaction({ ...base, category: "Salary" })).toMatch(/category/);
    expect(validateTransaction({ ...base, kind: "income", category: "Salary" })).toBeNull();
    expect(validateTransaction({ ...base, amountCents: 0 })).toMatch(/greater than zero/);
    expect(validateTransaction({ ...base, date: "2026-02-31" })).toMatch(/valid date/);
  });
});

describe("budget summaries", () => {
  const txns = [
    buildTransaction("t1", { kind: "income", amountCents: 100000, category: "Salary", date: "2026-12-01" }),
    buildTransaction("t2", { kind: "expense", amountCents: 12550, category: "Food", date: "2026-12-10" }),
    buildTransaction("t3", { kind: "expense", amountCents: 20000, category: "Transport", date: "2026-12-11" }),
    buildTransaction("t4", { kind: "expense", amountCents: 9999, category: "Food", date: "2026-11-10" }),
  ];

  it("monthly summary + previous month", () => {
    expect(monthlySummary(txns, "2026-12")).toEqual({
      monthKey: "2026-12",
      incomeCents: 100000,
      expenseCents: 32550,
      netCents: 67450,
      transactionCount: 3,
    });
    expect(previousMonthKey("2026-12")).toBe("2026-11");
    expect(previousMonthKey("2026-01")).toBe("2025-12");
  });

  it("category totals sort desc and savings progress floors at zero saved", () => {
    expect(categoryTotals(txns, "2026-12", "expense")).toEqual([
      { category: "Transport", totalCents: 20000, count: 1 },
      { category: "Food", totalCents: 12550, count: 1 },
    ]);
    expect(savingsProgress(txns, "2026-12", 100000)).toEqual({
      savedCents: 67450,
      percent: 67,
    });
    expect(savingsProgress(txns, "2026-11", 100000).savedCents).toBe(0);
  });
});

describe("budget storage", () => {
  it("round-trips and drops invalid transactions", () => {
    const store = {
      transactions: [
        buildTransaction("t1", { kind: "expense", amountCents: 500, category: "Food", date: "2026-12-16" }),
      ],
      savingsTargetCents: 50000,
    };
    expect(parseBudgetStore(serializeBudgetStore(store))).toEqual(store);
    const raw = JSON.stringify({
      kind: "lotus-budget",
      version: 1,
      store: {
        transactions: [
          ...store.transactions,
          { ...store.transactions[0], id: "bad", amountCents: -5 },
          { ...store.transactions[0], id: "bad2", category: "Salary" },
        ],
        savingsTargetCents: -10,
      },
    });
    expect(parseBudgetStore(raw)).toEqual({ ...store, savingsTargetCents: 0 });
    expect(parseBudgetStore(null)).toEqual({ transactions: [], savingsTargetCents: 0 });
  });
});
