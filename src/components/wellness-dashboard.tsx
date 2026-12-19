"use client";

import { useEffect, useState } from "react";
import {
  CHECK_IN_STORAGE_KEY,
  MOODS,
  checkInDateKey,
  moodEmoji,
  moodLabel,
  parseCheckIns,
  type CheckInEntries,
  type DailyCheckIn,
} from "@/lib/check-in";
import { datesLastNDays } from "@/lib/habits";
import { buildMonthGrid, monthKey } from "@/lib/journal";
import {
  WELLNESS_STORAGE_KEY,
  parseSleepEntries,
  serializeSleepEntries,
  summarizeMoodEnergy,
  summarizeSleep,
  upsertSleepEntry,
  validateSleepEntry,
  type SleepEntry,
} from "@/lib/wellness";

export type SyncedSleepEntry = SleepEntry & { id: string };

type WellnessDashboardProps = {
  syncedSleep?: SyncedSleepEntry[];
  syncedCheckIns?: DailyCheckIn[];
  onSyncSave?: (entry: SleepEntry) => Promise<SyncedSleepEntry>;
  onSyncDelete?: (id: string) => Promise<void>;
  syncLabel?: string;
};

function formatHours(value: number | null): string {
  return value === null ? "not logged" : `${value}h`;
}

/**
 * Wellness dashboard (Milestone 6) — local-first with optional
 * account sync. Mood/energy history is summarized from the user's
 * own check-ins; sleep + wellness notes persist per day. Charts
 * only describe recorded numbers — no diagnosis or predictions.
 */
export function WellnessDashboard({
  syncedSleep = [],
  syncedCheckIns = [],
  onSyncSave,
  onSyncDelete,
  syncLabel,
}: WellnessDashboardProps = {}) {
  const [entries, setEntries] = useState<SleepEntry[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInEntries>({});
  const [cloudIdByDate, setCloudIdByDate] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [quality, setQuality] = useState("");
  const [note, setNote] = useState("");
  const [confirmDeleteDate, setConfirmDeleteDate] = useState<string | null>(null);
  const [calendarCursor, setCalendarCursor] = useState<{ year: number; month: number } | null>(null);
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      setDate(key);
      const now = new Date();
      setCalendarCursor({ year: now.getFullYear(), month: now.getMonth() });
      setCurrentMonthKey(monthKey(now.getFullYear(), now.getMonth()));
      try {
        const localCheckIns = parseCheckIns(
          window.localStorage.getItem(CHECK_IN_STORAGE_KEY),
        );
        const mergedCheckIns: CheckInEntries = { ...localCheckIns };
        for (const entry of syncedCheckIns) mergedCheckIns[entry.date] = entry;
        setCheckIns(mergedCheckIns);
      } catch {
        setCheckIns({});
      }
      try {
        const local = parseSleepEntries(window.localStorage.getItem(WELLNESS_STORAGE_KEY));
        const byDate = new Map(local.map((entry) => [entry.date, entry]));
        const cloudMap: Record<string, string> = {};
        for (const cloud of syncedSleep) {
          byDate.set(cloud.date, {
            date: cloud.date,
            sleepHours: cloud.sleepHours,
            quality: cloud.quality,
            note: cloud.note,
          });
          cloudMap[cloud.date] = cloud.id;
        }
        const merged = [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
        setEntries(merged);
        setCloudIdByDate(cloudMap);
        try {
          window.localStorage.setItem(WELLNESS_STORAGE_KEY, serializeSleepEntries(merged));
        } catch {
          /* best-effort cache */
        }
      } catch {
        setEntries([]);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once; synced props are the initial server snapshot
  }, []);

  function persist(next: SleepEntry[]) {
    setEntries(next);
    try {
      window.localStorage.setItem(WELLNESS_STORAGE_KEY, serializeSleepEntries(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = {
      date,
      sleepHours: sleepHours.trim() === "" ? null : Number(sleepHours),
      quality: quality === "" ? null : Number(quality),
      note,
    };
    const problem = validateSleepEntry(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const entry: SleepEntry = { ...draft, note: note.trim() };
    persist(upsertSleepEntry(entries, entry));
    setError(null);
    setStatus("Saved on this device ♡ Saving again for the same day replaces it.");
    if (onSyncSave) {
      try {
        const saved = await onSyncSave(entry);
        setCloudIdByDate((current) => ({ ...current, [saved.date]: saved.id }));
        setStatus("Saved on this device and synced privately to your account ♡");
      } catch {
        setStatus(
          "Saved on this device. Account sync didn't go through — save again while signed in to sync it.",
        );
      }
    }
  }

  function handleEdit(entry: SleepEntry) {
    setDate(entry.date);
    setSleepHours(entry.sleepHours === null ? "" : String(entry.sleepHours));
    setQuality(entry.quality === null ? "" : String(entry.quality));
    setNote(entry.note);
    setConfirmDeleteDate(null);
    setError(null);
    setStatus("Editing below — saving replaces that day's entry.");
  }

  async function handleDelete(entry: SleepEntry) {
    persist(entries.filter((existing) => existing.date !== entry.date));
    setConfirmDeleteDate(null);
    setStatus("Removed from this device.");
    const cloudId = cloudIdByDate[entry.date];
    if (onSyncDelete && cloudId) {
      try {
        await onSyncDelete(cloudId);
        setCloudIdByDate((current) => {
          const next = { ...current };
          delete next[entry.date];
          return next;
        });
        setStatus("Removed from this device and your account.");
      } catch {
        setStatus(
          "Removed from this device. Account sync didn't go through — delete again after signing in to remove the synced copy.",
        );
      }
    }
  }

  function shiftCalendar(delta: number) {
    if (!calendarCursor) return;
    const next = new Date(calendarCursor.year, calendarCursor.month + delta, 1);
    setCalendarCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  if (!loaded || !todayKey) {
    return (
      <section className="panel" aria-labelledby="wellness-loading-heading">
        <h2 id="wellness-loading-heading">Wellness</h2>
        <p role="status" aria-live="polite">Loading your wellness log…</p>
      </section>
    );
  }

  const moodWeek = summarizeMoodEnergy(checkIns, todayKey, 7);
  const moodMonth = summarizeMoodEnergy(checkIns, todayKey, 30);
  const mood28 = summarizeMoodEnergy(checkIns, todayKey, 28);
  const sleepWeek = summarizeSleep(entries, todayKey, 7);
  const sleepMonth = summarizeSleep(entries, todayKey, 30);
  const moodMax = Math.max(1, ...MOODS.map((mood) => mood28.moodCounts[mood.id] ?? 0));
  const last14 = datesLastNDays(todayKey, 14);
  const sleepByDate = new Map(entries.map((entry) => [entry.date, entry]));
  const calendarDays = new Set<string>([
    ...entries.map((entry) => entry.date),
    ...Object.keys(checkIns),
  ]);
  const recentCheckInNotes = datesLastNDays(todayKey, 30)
    .map((day) => checkIns[day])
    .filter((entry) => entry && entry.note.trim().length > 0)
    .slice(0, 5) as DailyCheckIn[];
  const recentWellnessNotes = entries.filter((entry) => entry.note.trim().length > 0).slice(0, 5);

  return (
    <>
      <section className="panel" aria-labelledby="wellness-summary-heading">
        <h2 id="wellness-summary-heading">Weekly &amp; monthly summaries</h2>
        <div className="summary-grid">
          <article className="empty-state">
            <h3>Last 7 days</h3>
            <p>
              {moodWeek.count} check-ins · avg energy{" "}
              {moodWeek.avgEnergy === null ? "—" : `${moodWeek.avgEnergy}/5`}
            </p>
            <p>
              {sleepWeek.count} sleep entries · avg{" "}
              {sleepWeek.avgHours === null ? "—" : `${sleepWeek.avgHours}h`}
            </p>
          </article>
          <article className="empty-state">
            <h3>Last 30 days</h3>
            <p>
              {moodMonth.count} check-ins · avg energy{" "}
              {moodMonth.avgEnergy === null ? "—" : `${moodMonth.avgEnergy}/5`}
            </p>
            <p>
              {sleepMonth.count} sleep entries · avg{" "}
              {sleepMonth.avgHours === null ? "—" : `${sleepMonth.avgHours}h`}
            </p>
          </article>
        </div>
        <p className="motion-note">
          These summaries only describe what you recorded — they are not
          health advice or predictions.
        </p>
      </section>

      <section className="panel" aria-labelledby="mood-history-heading">
        <h2 id="mood-history-heading">Mood history (last 28 days)</h2>
        {mood28.count === 0 ? (
          <p className="motion-note">
            No check-ins in the last 28 days yet — your daily check-in moods
            will appear here as gentle bars.
          </p>
        ) : (
          <div className="chart-rows">
            {MOODS.map((mood) => {
              const count = mood28.moodCounts[mood.id] ?? 0;
              return (
                <div className="chart-row" key={mood.id}>
                  <span className="chart-label">
                    {mood.emoji} {mood.label}
                  </span>
                  <span className="chart-track" aria-hidden="true">
                    <span
                      className="chart-fill"
                      style={{ width: `${Math.round((count / moodMax) * 100)}%` }}
                    />
                  </span>
                  <span className="chart-value">{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="energy-history-heading">
        <h2 id="energy-history-heading">Energy history (last 14 days)</h2>
        <div className="bar-chart" aria-hidden="true">
          {last14.map((day) => {
            const energy = checkIns[day]?.energy ?? null;
            return (
              <span className="bar-col" key={day}>
                <span
                  className={energy === null ? "bar bar--empty" : "bar"}
                  style={{ height: `${energy === null ? 8 : Math.max(12, (energy / 5) * 100)}%` }}
                />
                <span className="bar-label">{Number(day.slice(8))}</span>
              </span>
            );
          })}
        </div>
        <p className="sr-only">
          Energy by day, last 14 days:{" "}
          {last14
            .map((day) => `${day}: ${checkIns[day]?.energy ?? "no check-in"}`)
            .join(", ")}
          .
        </p>
        <p className="motion-note">
          Taller bar = higher energy from your daily check-in (1–5). Empty
          slots simply mean no check-in that day.
        </p>
      </section>

      <form className="panel profile-form" onSubmit={handleSave} noValidate>
        <h2>Sleep log &amp; wellness note</h2>
        <div className="profile-form-field">
          <label htmlFor="sleep-date">Date</label>
          <input
            id="sleep-date"
            type="date"
            value={date}
            max={todayKey}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="sleep-hours">Sleep hours (optional)</label>
          <input
            id="sleep-hours"
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={sleepHours}
            onChange={(event) => setSleepHours(event.target.value)}
            placeholder="e.g. 7.5"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="sleep-quality">Sleep quality (optional)</label>
          <select
            id="sleep-quality"
            value={quality}
            onChange={(event) => setQuality(event.target.value)}
          >
            <option value="">Skip</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value} / 5
              </option>
            ))}
          </select>
        </div>
        <div className="profile-form-field">
          <label htmlFor="wellness-note">General wellness note (optional)</label>
          <textarea
            id="wellness-note"
            rows={3}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="How the day felt, in your words…"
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
            Save day 🌙
          </button>
        </div>
      </form>

      <section className="panel" aria-labelledby="sleep-chart-heading">
        <h2 id="sleep-chart-heading">Sleep hours (last 14 days)</h2>
        <div className="bar-chart" aria-hidden="true">
          {last14.map((day) => {
            const hours = sleepByDate.get(day)?.sleepHours ?? null;
            return (
              <span className="bar-col" key={day}>
                <span
                  className={hours === null ? "bar bar--empty" : "bar"}
                  style={{
                    height: `${hours === null ? 8 : Math.min(100, Math.max(10, (hours / 12) * 100))}%`,
                  }}
                />
                <span className="bar-label">{Number(day.slice(8))}</span>
              </span>
            );
          })}
        </div>
        <p className="sr-only">
          Sleep hours by day, last 14 days:{" "}
          {last14
            .map((day) => `${day}: ${formatHours(sleepByDate.get(day)?.sleepHours ?? null)}`)
            .join(", ")}
          .
        </p>
        <p className="motion-note">Bars scale to 12 hours. No target, no judgment.</p>
      </section>

      {calendarCursor ? (
        <section className="panel" aria-labelledby="wellness-calendar-heading">
          <div className="calendar-head">
            <button type="button" aria-label="Previous month" onClick={() => shiftCalendar(-1)}>
              ‹
            </button>
            <h2 id="wellness-calendar-heading" className="calendar-title">
              {new Date(calendarCursor.year, calendarCursor.month, 1).toLocaleString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button
              type="button"
              aria-label="Next month"
              disabled={monthKey(calendarCursor.year, calendarCursor.month) >= currentMonthKey}
              onClick={() => shiftCalendar(1)}
            >
              ›
            </button>
          </div>
          <div className="calendar-grid" aria-hidden="true">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
              <span key={label} className="calendar-weekday">{label}</span>
            ))}
            {buildMonthGrid(calendarCursor.year, calendarCursor.month)
              .flat()
              .map((day, index) => {
                if (day === null) {
                  return <span key={`pad-${index}`} className="calendar-day calendar-empty" />;
                }
                const key = `${monthKey(calendarCursor.year, calendarCursor.month)}-${String(day).padStart(2, "0")}`;
                return (
                  <span
                    key={key}
                    className={
                      calendarDays.has(key)
                        ? "calendar-day calendar-day--has-entry"
                        : "calendar-day"
                    }
                  >
                    {day}
                  </span>
                );
              })}
          </div>
          <p className="sr-only">
            Days with a check-in or sleep entry this month:{" "}
            {[...calendarDays]
              .filter((day) => day.startsWith(monthKey(calendarCursor.year, calendarCursor.month)))
              .join(", ") || "none"}
            .
          </p>
          <p className="motion-note">
            Highlighted days have a check-in and/or a sleep entry.
          </p>
        </section>
      ) : null}

      <section className="panel" aria-labelledby="sleep-list-heading">
        <h2 id="sleep-list-heading">Your sleep &amp; wellness notes</h2>
        {entries.length === 0 ? (
          <p className="motion-note">
            Nothing logged yet — add tonight&apos;s sleep above whenever
            you&apos;re ready. Skipping days is fine.
          </p>
        ) : (
          <div className="stack-list">
            {entries.slice(0, 14).map((entry) => (
              <article className="empty-state" key={entry.date}>
                <h3>{entry.date}</h3>
                <p className="tag-row">
                  <span className="status-chip">🌙 {formatHours(entry.sleepHours)}</span>
                  {entry.quality !== null ? (
                    <span className="status-chip">Quality {entry.quality}/5</span>
                  ) : null}
                </p>
                {entry.note ? <p>{entry.note}</p> : null}
                {confirmDeleteDate === entry.date ? (
                  <>
                    <p role="alert">Remove this day&apos;s sleep entry from this device{cloudIdByDate[entry.date] ? " and your account" : ""}?</p>
                    <div className="inline-actions">
                      <button type="button" onClick={() => void handleDelete(entry)}>
                        Yes, remove
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteDate(null)}>
                        Keep it
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="inline-actions">
                    <button type="button" onClick={() => handleEdit(entry)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteDate(entry.date)}>
                      Delete
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="reflection-heading">
        <h2 id="reflection-heading">Personal reflection</h2>
        {recentCheckInNotes.length === 0 && recentWellnessNotes.length === 0 ? (
          <p className="motion-note">
            Notes from your check-ins and sleep log will gather here. Writing
            in your Journal is a lovely next step on reflective days.
          </p>
        ) : (
          <div className="stack-list">
            {recentCheckInNotes.map((entry) => (
              <article className="empty-state" key={`checkin-${entry.date}`}>
                <h3>
                  {moodEmoji(entry.mood)} {entry.date} · {moodLabel(entry.mood)}
                </h3>
                <p>{entry.note}</p>
              </article>
            ))}
            {recentWellnessNotes.map((entry) => (
              <article className="empty-state" key={`note-${entry.date}`}>
                <h3>🌙 {entry.date}</h3>
                <p>{entry.note}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
