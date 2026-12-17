"use client";

import { useEffect, useRef, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  JOURNAL_STORAGE_KEY,
  applyJournalEdit,
  buildJournalEntry,
  buildMonthGrid,
  filterJournalEntries,
  monthKey,
  parseJournalEntries,
  serializeJournalEntries,
  validateJournalEntry,
  type JournalEntry,
} from "@/lib/journal";

/**
 * Private journal — local-device slice (Phase 3).
 * Entries save only to this browser's localStorage (versioned, safe-parsed).
 * No sync, sharing, photos, AI processing, or points in this milestone;
 * the page copy says so plainly. Delete is two-step per entry.
 */
function newEntryId(): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `entry-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

function formatEntryDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

type JournalFormProps = {
  /** Cloud copies (signed-in server load); merged over local by id. */
  syncedEntries?: JournalEntry[];
  /** When present, saves also sync privately to the signed-in account. */
  onSyncCreate?: (
    draft: { title: string; body: string },
    referenceDate: string,
  ) => Promise<JournalEntry>;
  onSyncUpdate?: (
    id: string,
    draft: { title: string; body: string },
  ) => Promise<JournalEntry>;
  onSyncDelete?: (id: string) => Promise<void>;
  syncLabel?: string;
};

export function JournalForm({
  syncedEntries = [],
  onSyncCreate,
  onSyncUpdate,
  onSyncDelete,
  syncLabel,
}: JournalFormProps = {}) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [syncedIds, setSyncedIds] = useState<string[]>(
    syncedEntries.map((entry) => entry.id),
  );
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  // Calendar cursor is set post-hydration (never during prerender).
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const visibleEntries = filterJournalEntries(entries, query);
  const entryDays = new Set(
    entries.map((entry) => checkInDateKey(new Date(entry.updatedAt))),
  );

  function shiftMonth(delta: number) {
    if (!cursor) return;
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const local = parseJournalEntries(
          window.localStorage.getItem(JOURNAL_STORAGE_KEY),
        );
        // Cloud copies win per-id over the local cache.
        const byId = new Map(local.map((entry) => [entry.id, entry]));
        for (const entry of syncedEntries) byId.set(entry.id, entry);
        const merged = [...byId.values()].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt),
        );
        setEntries(merged);
        setSyncedIds(syncedEntries.map((entry) => entry.id));
        try {
          window.localStorage.setItem(
            JOURNAL_STORAGE_KEY,
            serializeJournalEntries(merged),
          );
        } catch {
          /* cache write is best-effort */
        }
      } catch {
        setEntries([]);
      }
      const now = new Date();
      setCursor({ year: now.getFullYear(), month: now.getMonth() });
      setCurrentMonthKey(monthKey(now.getFullYear(), now.getMonth()));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount; syncedEntries is the initial server-passed cloud snapshot
  }, []);

  function persist(next: JournalEntry[]) {
    const sorted = [...next].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    setEntries(sorted);
    try {
      window.localStorage.setItem(JOURNAL_STORAGE_KEY, serializeJournalEntries(sorted));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function clearDraft() {
    setTitle("");
    setBody("");
    setEditingId(null);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = { title, body };
    const problem = validateJournalEntry(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const now = new Date().toISOString();
    if (editingId) {
      const existing = entries.find((entry) => entry.id === editingId);
      if (!existing) {
        setError("That entry no longer exists on this device.");
        return;
      }
      const localUpdated = applyJournalEdit(existing, draft, now);
      persist(entries.map((entry) => (entry.id === editingId ? localUpdated : entry)));
      clearDraft();
      if (syncedIds.includes(editingId) && onSyncUpdate) {
        try {
          const saved = await onSyncUpdate(editingId, draft);
          persist(entries.map((entry) => (entry.id === editingId ? saved : entry)));
          setError(null);
          setStatus("Entry updated on this device and synced to your account ♡");
        } catch {
          setError(
            "Saved on this device, but account sync failed. Check your connection, then edit and save again to retry sync.",
          );
          setStatus(null);
        }
        return;
      }
      if (onSyncCreate) {
        try {
          const saved = await onSyncCreate(draft, checkInDateKey());
          persist(entries.map((entry) => (entry.id === editingId ? saved : entry)));
          setSyncedIds((ids) => [...ids.filter((id) => id !== editingId), saved.id]);
          setError(null);
          setStatus("Entry saved on this device and synced to your account ♡");
        } catch {
          setError(
            "Saved on this device, but account sync failed. Check your connection, then edit and save again to retry sync.",
          );
          setStatus(null);
        }
        return;
      }
      setError(null);
      setStatus("Entry updated on this device ♡");
      return;
    }
    const localEntry = buildJournalEntry(newEntryId(), draft, now);
    persist([localEntry, ...entries]);
    clearDraft();
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(draft, checkInDateKey());
        persist([saved, ...entries]);
        setSyncedIds((ids) => [...ids, saved.id]);
        setError(null);
        setStatus("Entry saved privately on this device and synced to your account ♡");
      } catch {
        setError(
          "Saved on this device, but account sync failed. Check your connection, then edit and save again to retry sync.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Entry saved privately on this device ♡");
  }

  function handleEdit(entry: JournalEntry) {
    setEditingId(entry.id);
    setTitle(entry.title === "Untitled entry" ? "" : entry.title);
    setBody(entry.body);
    setConfirmDeleteId(null);
    setError(null);
    setStatus(null);
    bodyRef.current?.focus();
  }

  async function handleDelete(id: string) {
    persist(entries.filter((entry) => entry.id !== id));
    if (editingId === id) clearDraft();
    setConfirmDeleteId(null);
    if (syncedIds.includes(id) && onSyncDelete) {
      setSyncedIds((ids) => ids.filter((syncedId) => syncedId !== id));
      try {
        await onSyncDelete(id);
        setError(null);
        setStatus("Entry deleted on this device and from your account.");
      } catch {
        setError(
          "Deleted on this device, but account delete failed. Sign in and try deleting again.",
        );
        setStatus(null);
      }
      return;
    }
    setSyncedIds((ids) => ids.filter((syncedId) => syncedId !== id));
    setError(null);
    setStatus("Entry deleted from this device.");
  }

  return (
    <>
      <form className="panel profile-form" onSubmit={handleSave} noValidate>
        <h2>{editingId ? "Edit entry" : "New entry"}</h2>
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <div className="profile-form-field">
          <label htmlFor="journal-title">Title (optional)</label>
          <input
            id="journal-title"
            type="text"
            value={title}
            maxLength={120}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Grateful for today"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="journal-body">Today&apos;s page</label>
          <textarea
            id="journal-body"
            ref={bodyRef}
            value={body}
            maxLength={5000}
            rows={7}
            onChange={(event) => setBody(event.target.value)}
            placeholder="What happened? What helped, even a little? One kind next step…"
          />
        </div>
        {error ? (
          <p className="error-message" role="alert">
            {error}
          </p>
        ) : null}
        {status ? (
          <p className="success-message" role="status">
            {status}
          </p>
        ) : null}
        <div className="inline-actions">
          <button type="submit">
            {editingId ? "Save changes" : "Save entry privately"}
          </button>
          {editingId ? (
            <button type="button" onClick={clearDraft}>
              Cancel editing
            </button>
          ) : null}
        </div>
      </form>

      {loaded && cursor ? (
        <section className="panel" aria-labelledby="journal-calendar-heading">
          <div className="calendar-head">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
            >
              ‹
            </button>
            <h2 id="journal-calendar-heading" className="calendar-title">
              {new Date(cursor.year, cursor.month, 1).toLocaleString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button
              type="button"
              aria-label="Next month"
              disabled={monthKey(cursor.year, cursor.month) >= currentMonthKey}
              onClick={() => shiftMonth(1)}
            >
              ›
            </button>
          </div>
          <div className="calendar-grid" aria-hidden="true">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
              <span key={label} className="calendar-weekday">
                {label}
              </span>
            ))}
            {buildMonthGrid(cursor.year, cursor.month)
              .flat()
              .map((day, index) => {
                if (day === null) {
                  return <span key={`pad-${index}`} className="calendar-day calendar-empty" />;
                }
                const key = `${monthKey(cursor.year, cursor.month)}-${String(day).padStart(2, "0")}`;
                return (
                  <span
                    key={key}
                    className={
                      entryDays.has(key) ? "calendar-day calendar-day--has-entry" : "calendar-day"
                    }
                  >
                    {day}
                  </span>
                );
              })}
          </div>
          <p className="sr-only">
            Days with journal entries in this month:{" "}
            {entries
              .map((entry) => checkInDateKey(new Date(entry.updatedAt)))
              .filter((day) => day.startsWith(monthKey(cursor.year, cursor.month)))
              .join(", ") || "none"}
          </p>
          <p className="motion-note">Highlighted days have entries on this device.</p>
        </section>
      ) : null}

      <section className="panel" aria-labelledby="journal-list-heading">
        <h2 id="journal-list-heading">Your entries on this device</h2>
        {!loaded ? (
          <p role="status" aria-live="polite">
            Loading your entries…
          </p>
        ) : entries.length === 0 ? (
          <p className="motion-note">
            Nothing here yet — your first entry will appear below after you
            save it above. No pressure for it to be perfect.
          </p>
        ) : (
          <>
            <div className="profile-form-field">
              <label htmlFor="journal-search">Search your entries</label>
              <input
                id="journal-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search titles and words…"
              />
            </div>
            {visibleEntries.length === 0 ? (
              <p className="motion-note" role="status">
                No entries match “{query}” on this device.
              </p>
            ) : (
              <div className="stack-list">
                {visibleEntries.map((entry) => (
                  <article className="empty-state" key={entry.id}>
                    <h3>{entry.title}</h3>
                    <p className="motion-note">{formatEntryDate(entry.updatedAt)}</p>
                    <p className="journal-body">{entry.body}</p>
                    {confirmDeleteId === entry.id ? (
                      <>
                        <p role="alert">Delete this entry permanently from this device?</p>
                        <div className="inline-actions">
                          <button type="button" onClick={() => handleDelete(entry.id)}>
                            Yes, delete it
                          </button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)}>
                            Keep it
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="inline-actions">
                        <button type="button" onClick={() => handleEdit(entry)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => setConfirmDeleteId(entry.id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
