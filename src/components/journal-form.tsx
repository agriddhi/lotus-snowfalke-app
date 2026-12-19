"use client";

import { useEffect, useRef, useState } from "react";
import {
  MOODS,
  checkInDateKey,
  moodEmoji,
  moodLabel,
  type MoodId,
} from "@/lib/check-in";
import {
  GUIDED_PROMPTS,
  JOURNAL_COLLECTIONS,
  JOURNAL_STORAGE_KEY,
  applyJournalEdit,
  buildJournalEntry,
  buildMonthGrid,
  filterJournalEntries,
  monthKey,
  normalizeTags,
  parseJournalEntries,
  serializeJournalEntries,
  validateJournalEntry,
  type JournalCollection,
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

type SyncDraft = {
  title: string;
  body: string;
  mood: MoodId | null;
  tags: string[];
  favourite: boolean;
  collection: JournalCollection;
};

type JournalFormProps = {
  /** Cloud copies (signed-in server load); merged over local by id. */
  syncedEntries?: JournalEntry[];
  /** When present, saves also sync privately to the signed-in account. */
  onSyncCreate?: (draft: SyncDraft, referenceDate: string) => Promise<JournalEntry>;
  onSyncUpdate?: (id: string, draft: SyncDraft) => Promise<JournalEntry>;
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
  const [mood, setMood] = useState<MoodId | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [collection, setCollection] = useState<JournalCollection>("Personal");
  const [favourite, setFavourite] = useState(false);
  const [moodFilter, setMoodFilter] = useState<MoodId | null>(null);
  const [tagFilter, setTagFilter] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("");
  const [favouriteOnly, setFavouriteOnly] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  // Calendar cursor is set post-hydration (never during prerender).
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const visibleEntries = filterJournalEntries(entries, query, {
    mood: moodFilter,
    tag: tagFilter,
    collection:
      collectionFilter === ""
        ? null
        : (collectionFilter as JournalCollection),
    favouriteOnly,
    dateKey: selectedDate,
  });
  const hasActiveFilters = Boolean(
    query || moodFilter || tagFilter || collectionFilter || favouriteOnly || selectedDate,
  );

  function clearFilters() {
    setQuery("");
    setMoodFilter(null);
    setTagFilter("");
    setCollectionFilter("");
    setFavouriteOnly(false);
    setSelectedDate(null);
  }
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
    setMood(null);
    setTagsInput("");
    setCollection("Personal");
    setFavourite(false);
    setEditingId(null);
  }

  function draftFromEntry(entry: JournalEntry): SyncDraft {
    return {
      title: entry.title,
      body: entry.body,
      mood: entry.mood,
      tags: entry.tags,
      favourite: entry.favourite,
      collection: entry.collection,
    };
  }

  function applyPrompt(prompt: (typeof GUIDED_PROMPTS)[number]) {
    setCollection(prompt.collection);
    setBody((current) =>
      current.trim() ? `${current}\n${prompt.prompt}` : prompt.prompt,
    );
    bodyRef.current?.focus();
  }

  async function handleToggleFavourite(entry: JournalEntry) {
    const updated = applyJournalEdit(
      entry,
      { ...draftFromEntry(entry), favourite: !entry.favourite },
      new Date().toISOString(),
    );
    persist(entries.map((item) => (item.id === entry.id ? updated : item)));
    setError(null);
    setStatus(null);
    if (syncedIds.includes(entry.id) && onSyncUpdate) {
      try {
        const saved = await onSyncUpdate(entry.id, draftFromEntry(updated));
        persist(entries.map((item) => (item.id === entry.id ? saved : item)));
      } catch {
        setError(
          "Saved on this device, but account sync failed. Edit and save again to retry sync.",
        );
      }
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft: SyncDraft = {
      title,
      body,
      mood,
      tags: normalizeTags(tagsInput),
      favourite,
      collection,
    };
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
    setMood(entry.mood);
    setTagsInput(entry.tags.join(", "));
    setCollection(entry.collection);
    setFavourite(entry.favourite);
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

        <div className="profile-form-field">
          <span className="field-label" id="journal-prompts-label">
            Guided prompts (optional)
          </span>
          <div className="prompt-grid" role="group" aria-labelledby="journal-prompts-label">
            {GUIDED_PROMPTS.map((prompt) => (
              <button
                key={prompt.category}
                type="button"
                className="prompt-card"
                aria-label={`Use ${prompt.category} prompt`}
                onClick={() => applyPrompt(prompt)}
              >
                <strong>{prompt.category}</strong>
                <span>{prompt.prompt}</span>
              </button>
            ))}
          </div>
        </div>

        <fieldset className="profile-form-privacy">
          <legend>Mood tag (optional)</legend>
          <div className="checkin-mood-options">
            <button
              type="button"
              className="mood-option mood-option--energy"
              aria-pressed={mood === null}
              onClick={() => setMood(null)}
            >
              None
            </button>
            {MOODS.map((option) => (
              <button
                key={option.id}
                type="button"
                className="mood-option"
                aria-pressed={mood === option.id}
                onClick={() => setMood(option.id)}
              >
                <span className="home-card-icon" aria-hidden="true">
                  {option.emoji}
                </span>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="profile-form-field">
          <label htmlFor="journal-tags">Tags (optional, up to 5)</label>
          <input
            id="journal-tags"
            type="text"
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
            placeholder="morning, grateful, chai"
          />
        </div>

        <div className="profile-form-field">
          <label htmlFor="journal-collection">Collection</label>
          <select
            id="journal-collection"
            value={collection}
            onChange={(event) =>
              setCollection(event.target.value as JournalCollection)
            }
          >
            {JOURNAL_COLLECTIONS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <label className="checkbox-row" htmlFor="journal-favourite">
          <input
            id="journal-favourite"
            type="checkbox"
            checked={favourite}
            onChange={(event) => setFavourite(event.target.checked)}
          />
          <span>Save as favourite ♥ (find it later with Favourites only)</span>
        </label>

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
          <div className="calendar-grid">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
              <span key={label} className="calendar-weekday" aria-hidden="true">
                {label}
              </span>
            ))}
            {buildMonthGrid(cursor.year, cursor.month)
              .flat()
              .map((day, index) => {
                if (day === null) {
                  return <span key={`pad-${index}`} className="calendar-day calendar-empty" aria-hidden="true" />;
                }
                const key = `${monthKey(cursor.year, cursor.month)}-${String(day).padStart(2, "0")}`;
                if (!entryDays.has(key)) {
                  return (
                    <span key={key} className="calendar-day" aria-hidden="true">
                      {day}
                    </span>
                  );
                }
                return (
                  <button
                    key={key}
                    type="button"
                    className="calendar-day calendar-day--has-entry"
                    aria-pressed={selectedDate === key}
                    aria-label={`Show entries on ${key}`}
                    onClick={() =>
                      setSelectedDate((current) => (current === key ? null : key))
                    }
                  >
                    {day}
                  </button>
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
          <p className="motion-note">
            Highlighted days have entries — tap one to filter to that day.
          </p>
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
            <div className="journal-filters">
              <div className="profile-form-field">
                <label htmlFor="journal-filter-mood">Mood</label>
                <select
                  id="journal-filter-mood"
                  value={moodFilter ?? ""}
                  onChange={(event) =>
                    setMoodFilter(
                      event.target.value === ""
                        ? null
                        : (event.target.value as MoodId),
                    )
                  }
                >
                  <option value="">All moods</option>
                  {MOODS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.emoji} {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="profile-form-field">
                <label htmlFor="journal-filter-collection">Collection</label>
                <select
                  id="journal-filter-collection"
                  value={collectionFilter}
                  onChange={(event) => setCollectionFilter(event.target.value)}
                >
                  <option value="">All collections</option>
                  {JOURNAL_COLLECTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="profile-form-field">
                <label htmlFor="journal-filter-tag">Tag contains</label>
                <input
                  id="journal-filter-tag"
                  type="text"
                  value={tagFilter}
                  onChange={(event) => setTagFilter(event.target.value)}
                  placeholder="e.g. chai"
                />
              </div>
              <button
                type="button"
                aria-pressed={favouriteOnly}
                className="mood-option mood-option--energy"
                onClick={() => setFavouriteOnly((value) => !value)}
              >
                ♥ Favourites only
              </button>
              {hasActiveFilters ? (
                <button type="button" className="text-button" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : null}
            </div>
            {selectedDate ? (
              <p className="motion-note" role="status">
                Showing entries on {selectedDate}.{" "}
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setSelectedDate(null)}
                >
                  Show all days
                </button>
              </p>
            ) : null}
            {visibleEntries.length === 0 ? (
              <p className="motion-note" role="status">
                {hasActiveFilters
                  ? "No entries match your search/filters on this device."
                  : `No entries match “${query}” on this device.`}
              </p>
            ) : (
              <div className="stack-list">
                {visibleEntries.map((entry) => (
                  <article className="empty-state" key={entry.id}>
                    <h3>{entry.title}</h3>
                    <p className="motion-note">{formatEntryDate(entry.updatedAt)}</p>
                    <p className="tag-row">
                      {entry.mood ? (
                        <span className="status-chip">
                          {moodEmoji(entry.mood)} {moodLabel(entry.mood)}
                        </span>
                      ) : null}
                      <span className="status-chip">{entry.collection}</span>
                      {entry.tags.map((tag) => (
                        <span key={tag} className="status-chip">
                          #{tag}
                        </span>
                      ))}
                    </p>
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
                        <button
                          type="button"
                          aria-pressed={entry.favourite}
                          aria-label={`${entry.favourite ? "Remove favourite" : "Favourite"}: ${entry.title}`}
                          onClick={() => void handleToggleFavourite(entry)}
                        >
                          {entry.favourite ? "★ Favourited" : "☆ Favourite"}
                        </button>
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
