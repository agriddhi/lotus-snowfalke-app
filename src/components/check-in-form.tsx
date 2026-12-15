"use client";

import { useEffect, useState } from "react";
import {
  CHECK_IN_STORAGE_KEY,
  MOODS,
  buildDailyCheckIn,
  checkInDateKey,
  moodEmoji,
  moodLabel,
  parseCheckIns,
  serializeCheckIns,
  validateDailyCheckIn,
  type CheckInEntries,
  type DailyCheckIn,
  type MoodId,
} from "@/lib/check-in";

/**
 * Daily check-in — local-device slice (Phase 3 first increment).
 * Saves only to this browser's localStorage under a versioned key.
 * No account, sync, sharing, points, or notifications in this milestone;
 * the page copy says so plainly. Delete removes today's entry only
 * (with confirmation); past entries remain listed on this device.
 */
export function CheckInForm() {
  const [entries, setEntries] = useState<CheckInEntries>({});
  const [loaded, setLoaded] = useState(false);
  const [mood, setMood] = useState<MoodId | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [kindStep, setKindStep] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  // Date is read after hydration (effect below), never during prerender.
  const [today, setToday] = useState<string | null>(null);
  const todayEntry: DailyCheckIn | undefined = today ? entries[today] : undefined;
  const pastEntries = Object.values(entries)
    .filter((entry) => entry.date !== today)
    .sort((a, b) => b.date.localeCompare(a.date));

  useEffect(() => {
    let cancelled = false;
    // Read browser-only storage after hydration (same pattern as ThemeProvider).
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const key = checkInDateKey();
        setToday(key);
        const stored = window.localStorage.getItem(CHECK_IN_STORAGE_KEY);
        const parsed = parseCheckIns(stored);
        setEntries(parsed);
        const todays = parsed[key];
        if (todays) {
          setMood(todays.mood);
          setEnergy(todays.energy);
          setKindStep(todays.kindStep);
          setNote(todays.note);
          setEditing(false);
        }
      } catch {
        setEntries({});
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next: CheckInEntries) {
    setEntries(next);
    try {
      window.localStorage.setItem(CHECK_IN_STORAGE_KEY, serializeCheckIns(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!today) return;
    const draft = { mood, energy, kindStep, note };
    const problem = validateDailyCheckIn(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const saved = buildDailyCheckIn(today, draft);
    persist({ ...entries, [today]: saved });
    setError(null);
    setConfirmDelete(false);
    setEditing(false);
    setStatus("Saved on this device for today ♡");
  }

  function handleDelete() {
    if (!today) return;
    const next = { ...entries };
    delete next[today];
    persist(next);
    setMood(null);
    setEnergy(null);
    setKindStep("");
    setNote("");
    setConfirmDelete(false);
    setEditing(true);
    setError(null);
    setStatus("Today's check-in deleted from this device.");
  }

  return (
    <div className="panel">
      <h2>Today&apos;s check-in</h2>
      {!loaded ? (
        <p role="status" aria-live="polite">
          Loading your check-in…
        </p>
      ) : todayEntry && !editing ? (
        <>
          <p className="checkin-summary" role="status">
            <span className="home-card-icon" aria-hidden="true">
              {moodEmoji(todayEntry.mood)}
            </span>{" "}
            <strong>
              {moodLabel(todayEntry.mood)} · Energy {todayEntry.energy}/5
            </strong>
          </p>
          {todayEntry.kindStep ? <p>Kind next step: {todayEntry.kindStep}</p> : null}
          {todayEntry.note ? <p>{todayEntry.note}</p> : null}
          {status ? <p className="success-message" role="status">{status}</p> : null}
          <div className="inline-actions">
            <button type="button" onClick={() => { setEditing(true); setStatus(null); }}>
              Edit today&apos;s check-in
            </button>
            {confirmDelete ? (
              <button type="button" onClick={handleDelete}>
                Confirm delete today&apos;s check-in
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)}>
                Delete today&apos;s check-in
              </button>
            )}
          </div>
          {confirmDelete ? (
            <p className="motion-note">
              This permanently removes today&apos;s entry from this device.{" "}
              <button type="button" className="text-button" onClick={() => setConfirmDelete(false)}>
                Keep it
              </button>
            </p>
          ) : null}
        </>
      ) : (
        <form className="profile-form" onSubmit={handleSave} noValidate>
          <fieldset className="profile-form-privacy">
            <legend>How are you feeling today?</legend>
            <div className="checkin-mood-options">
              {MOODS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={mood === option.id}
                  className="mood-option"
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

          <fieldset className="profile-form-privacy">
            <legend>Energy today (1 = low, 5 = full)</legend>
            <div className="checkin-mood-options">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={energy === value}
                  className="mood-option mood-option--energy"
                  onClick={() => setEnergy(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="profile-form-field">
            <label htmlFor="checkin-kindstep">One kind next step (optional)</label>
            <input
              id="checkin-kindstep"
              type="text"
              value={kindStep}
              maxLength={120}
              onChange={(event) => setKindStep(event.target.value)}
              placeholder="e.g. Drink water, then reply to one message"
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="checkin-note">A few words about today (optional)</label>
            <textarea
              id="checkin-note"
              value={note}
              maxLength={1000}
              rows={4}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What happened? What helped, even a little?"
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
              {todayEntry ? "Save changes" : "Save today's check-in"}
            </button>
            {todayEntry ? (
              <button type="button" onClick={() => { setEditing(false); setStatus(null); }}>
                Cancel editing
              </button>
            ) : null}
          </div>
        </form>
      )}

      {pastEntries.length > 0 ? (
        <>
          <h3>Earlier check-ins on this device</h3>
          <ul className="checkin-history">
            {pastEntries.map((entry) => (
              <li key={entry.date}>
                <strong>{entry.date}</strong> — {moodEmoji(entry.mood)}{" "}
                {moodLabel(entry.mood)} · Energy {entry.energy}/5
                {entry.kindStep ? ` · ${entry.kindStep}` : ""}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
