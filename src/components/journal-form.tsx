"use client";

import { useEffect, useRef, useState } from "react";
import {
  JOURNAL_STORAGE_KEY,
  applyJournalEdit,
  buildJournalEntry,
  filterJournalEntries,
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

export function JournalForm() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const visibleEntries = filterJournalEntries(entries, query);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        setEntries(
          parseJournalEntries(window.localStorage.getItem(JOURNAL_STORAGE_KEY)),
        );
      } catch {
        setEntries([]);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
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

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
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
      persist(entries.map((entry) => (entry.id === editingId ? applyJournalEdit(entry, draft, now) : entry)));
      setStatus("Entry updated on this device ♡");
    } else {
      persist([buildJournalEntry(newEntryId(), draft, now), ...entries]);
      setStatus("Entry saved privately on this device ♡");
    }
    setError(null);
    clearDraft();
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

  function handleDelete(id: string) {
    persist(entries.filter((entry) => entry.id !== id));
    if (editingId === id) clearDraft();
    setConfirmDeleteId(null);
    setStatus("Entry deleted from this device.");
  }

  return (
    <>
      <form className="panel profile-form" onSubmit={handleSave} noValidate>
        <h2>{editingId ? "Edit entry" : "New entry"}</h2>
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
