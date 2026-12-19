"use client";

import { useEffect, useState } from "react";
import { checkInDateKey } from "@/lib/check-in";
import {
  RHYTHM_METRICS,
  RHYTHM_STORAGE_KEY,
  cycleLengths,
  parseRhythmStore,
  serializeRhythmStore,
  upsertRhythmEntry,
  validatePeriodEntry,
  validateRhythmEntry,
  weekdayAverages,
  type PeriodEntry,
  type RhythmEntry,
  type RhythmMetric,
  type RhythmStore,
} from "@/lib/rhythm";

export type SyncedRhythmEntry = RhythmEntry & { id: string };

const METRIC_LABELS: Record<RhythmMetric, string> = {
  energy: "Energy",
  mood: "Mood",
  focus: "Focus",
  social: "Social energy",
};

type RhythmManagerProps = {
  syncedEntries?: SyncedRhythmEntry[];
  syncedPeriodEntries?: PeriodEntry[];
  onSyncSave?: (entry: RhythmEntry) => Promise<SyncedRhythmEntry>;
  onSyncDelete?: (id: string) => Promise<void>;
  onSyncCreatePeriod?: (entry: Omit<PeriodEntry, "id">) => Promise<PeriodEntry>;
  onSyncDeletePeriod?: (id: string) => Promise<void>;
  syncLabel?: string;
};

function newId(prefix: string): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

/**
 * My Rhythm (Milestone 6) — local-first personal patterns tracker.
 * Daily ratings are entirely optional; weekday patterns describe
 * the user's own recorded averages only. Period tracking lives in
 * a separate opt-in panel (off by default, user-controlled) and
 * shows only day-gaps between recorded starts — never predictions
 * or medical claims.
 */
export function RhythmManager({
  syncedEntries = [],
  syncedPeriodEntries = [],
  onSyncSave,
  onSyncDelete,
  onSyncCreatePeriod,
  onSyncDeletePeriod,
  syncLabel,
}: RhythmManagerProps = {}) {
  const [store, setStore] = useState<RhythmStore>({
    entries: [],
    periodEnabled: false,
    periodEntries: [],
  });
  const [cloudIdByDate, setCloudIdByDate] = useState<Record<string, string>>({});
  const [cloudPeriodIds, setCloudPeriodIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [metrics, setMetrics] = useState<Record<RhythmMetric, string>>({
    energy: "",
    mood: "",
    focus: "",
    social: "",
  });
  const [sleepHours, setSleepHours] = useState("");
  const [note, setNote] = useState("");
  const [periodStartDate, setPeriodStartDate] = useState("");
  const [periodNote, setPeriodNote] = useState("");
  const [confirmDeleteDate, setConfirmDeleteDate] = useState<string | null>(null);
  const [confirmDeletePeriodId, setConfirmDeletePeriodId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      setDate(key);
      setPeriodStartDate(key);
      try {
        const local = parseRhythmStore(window.localStorage.getItem(RHYTHM_STORAGE_KEY));
        const byDate = new Map(local.entries.map((entry) => [entry.date, entry]));
        const cloudMap: Record<string, string> = {};
        for (const cloud of syncedEntries) {
          byDate.set(cloud.date, {
            date: cloud.date,
            energy: cloud.energy,
            mood: cloud.mood,
            focus: cloud.focus,
            social: cloud.social,
            sleepHours: cloud.sleepHours,
            note: cloud.note,
          });
          cloudMap[cloud.date] = cloud.id;
        }
        const byId = new Map(local.periodEntries.map((entry) => [entry.id, entry]));
        for (const cloud of syncedPeriodEntries) byId.set(cloud.id, cloud);
        const merged: RhythmStore = {
          entries: [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date)),
          periodEnabled: local.periodEnabled,
          periodEntries: [...byId.values()].sort((a, b) =>
            b.startDate.localeCompare(a.startDate),
          ),
        };
        setStore(merged);
        setCloudIdByDate(cloudMap);
        setCloudPeriodIds(syncedPeriodEntries.map((entry) => entry.id));
        try {
          window.localStorage.setItem(RHYTHM_STORAGE_KEY, serializeRhythmStore(merged));
        } catch {
          /* best-effort cache */
        }
      } catch {
        setStore({ entries: [], periodEnabled: false, periodEntries: [] });
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once; synced props are the initial server snapshot
  }, []);

  function persist(next: RhythmStore) {
    setStore(next);
    try {
      window.localStorage.setItem(RHYTHM_STORAGE_KEY, serializeRhythmStore(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft: Omit<RhythmEntry, "date"> & { date: string } = {
      date,
      energy: metrics.energy === "" ? null : Number(metrics.energy),
      mood: metrics.mood === "" ? null : Number(metrics.mood),
      focus: metrics.focus === "" ? null : Number(metrics.focus),
      social: metrics.social === "" ? null : Number(metrics.social),
      sleepHours: sleepHours.trim() === "" ? null : Number(sleepHours),
      note: note.trim(),
    };
    const problem = validateRhythmEntry(draft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const entry: RhythmEntry = draft;
    persist({ ...store, entries: upsertRhythmEntry(store.entries, entry) });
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

  function handleEdit(entry: RhythmEntry) {
    setDate(entry.date);
    setMetrics({
      energy: entry.energy === null ? "" : String(entry.energy),
      mood: entry.mood === null ? "" : String(entry.mood),
      focus: entry.focus === null ? "" : String(entry.focus),
      social: entry.social === null ? "" : String(entry.social),
    });
    setSleepHours(entry.sleepHours === null ? "" : String(entry.sleepHours));
    setNote(entry.note);
    setConfirmDeleteDate(null);
    setError(null);
    setStatus("Editing below — saving replaces that day's entry.");
  }

  async function handleDelete(entry: RhythmEntry) {
    persist({ ...store, entries: store.entries.filter((e) => e.date !== entry.date) });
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

  async function handleAddPeriod(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePeriodEntry({ startDate: periodStartDate, note: periodNote });
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    if (store.periodEntries.some((entry) => entry.startDate === periodStartDate)) {
      setError("That start date is already recorded — edit by deleting and re-adding.");
      setStatus(null);
      return;
    }
    const entry: PeriodEntry = {
      id: newId("period"),
      startDate: periodStartDate,
      note: periodNote.trim(),
    };
    persist({
      ...store,
      periodEntries: [entry, ...store.periodEntries].sort((a, b) =>
        b.startDate.localeCompare(a.startDate),
      ),
    });
    setPeriodNote("");
    setError(null);
    setStatus("Period start saved on this device, in its separate private section.");
    if (onSyncCreatePeriod) {
      try {
        const saved = await onSyncCreatePeriod({
          startDate: entry.startDate,
          note: entry.note,
        });
        setStore((current) => {
          const next: RhythmStore = {
            ...current,
            periodEntries: current.periodEntries.map((existing) =>
              existing.id === entry.id ? saved : existing,
            ),
          };
          try {
            window.localStorage.setItem(RHYTHM_STORAGE_KEY, serializeRhythmStore(next));
          } catch {
            /* best-effort */
          }
          return next;
        });
        setCloudPeriodIds((current) => [...current, saved.id]);
        setStatus("Saved on this device and synced privately to your account.");
      } catch {
        setStatus(
          "Saved on this device. Account sync didn't go through — it stays private to this device until you add it again while signed in.",
        );
      }
    }
  }

  async function handleDeletePeriod(entry: PeriodEntry) {
    persist({
      ...store,
      periodEntries: store.periodEntries.filter((e) => e.id !== entry.id),
    });
    setConfirmDeletePeriodId(null);
    setStatus("Period entry removed from this device.");
    if (onSyncDeletePeriod && cloudPeriodIds.includes(entry.id)) {
      try {
        await onSyncDeletePeriod(entry.id);
        setCloudPeriodIds((current) => current.filter((id) => id !== entry.id));
        setStatus("Period entry removed from this device and your account.");
      } catch {
        setStatus(
          "Removed from this device. Account sync didn't go through — delete again after signing in to remove the synced copy.",
        );
      }
    }
  }

  if (!loaded || !todayKey) {
    return (
      <section className="panel" aria-labelledby="rhythm-loading-heading">
        <h2 id="rhythm-loading-heading">My Rhythm</h2>
        <p role="status" aria-live="polite">Loading your rhythm…</p>
      </section>
    );
  }

  const averages = weekdayAverages(store.entries, todayKey, 28);
  const gaps = cycleLengths(store.periodEntries);
  const describeMetric = (value: number | null) => (value === null ? "—" : `${value}/5`);

  return (
    <>
      <form className="panel profile-form" onSubmit={handleSave} noValidate>
        <h2>Today&apos;s rhythm (all optional)</h2>
        <div className="profile-form-field">
          <label htmlFor="rhythm-date">Date</label>
          <input
            id="rhythm-date"
            type="date"
            value={date}
            max={todayKey}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        {RHYTHM_METRICS.map((metric) => (
          <div className="profile-form-field" key={metric}>
            <label htmlFor={`rhythm-${metric}`}>{METRIC_LABELS[metric]} (1–5)</label>
            <select
              id={`rhythm-${metric}`}
              value={metrics[metric]}
              onChange={(event) =>
                setMetrics((current) => ({ ...current, [metric]: event.target.value }))
              }
            >
              <option value="">Skip</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value} / 5
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="profile-form-field">
          <label htmlFor="rhythm-sleep">Sleep hours (optional)</label>
          <input
            id="rhythm-sleep"
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={sleepHours}
            onChange={(event) => setSleepHours(event.target.value)}
            placeholder="e.g. 7"
          />
        </div>
        <div className="profile-form-field">
          <label htmlFor="rhythm-note">Note (optional)</label>
          <textarea
            id="rhythm-note"
            rows={3}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Anything notable about today…"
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
            Save rhythm ♪
          </button>
        </div>
        <p className="motion-note">
          Every field is optional — log as much or as little as feels right.
          This is a private diary of patterns, not a health assessment, and
          nothing here diagnoses or predicts anything.
        </p>
      </form>

      <section className="panel" aria-labelledby="rhythm-patterns-heading">
        <h2 id="rhythm-patterns-heading">Patterns by weekday (last 28 days)</h2>
        {store.entries.length === 0 ? (
          <p className="motion-note">
            No rhythm entries yet — patterns from your own ratings will appear
            here after a few days of logging.
          </p>
        ) : (
          <div className="stack-list">
            {averages.map((day) => (
              <article className="empty-state" key={day.weekday}>
                <h3>
                  {day.label}{" "}
                  <span className="motion-note">({day.count} entries)</span>
                </h3>
                {day.count === 0 ? (
                  <p className="motion-note">Nothing recorded for this weekday yet.</p>
                ) : (
                  <>
                    <div className="chart-rows">
                      {(
                        [
                          ["Energy", day.energy],
                          ["Mood", day.mood],
                          ["Focus", day.focus],
                          ["Social", day.social],
                        ] as const
                      ).map(([label, value]) => (
                        <div className="chart-row" key={label}>
                          <span className="chart-label">{label}</span>
                          <span className="chart-track" aria-hidden="true">
                            <span
                              className="chart-fill"
                              style={{
                                width: `${value === null ? 0 : (value / 5) * 100}%`,
                              }}
                            />
                          </span>
                          <span className="chart-value">{describeMetric(value)}</span>
                        </div>
                      ))}
                    </div>
                    <p className="motion-note">
                      Sleep average:{" "}
                      {day.sleepHours === null ? "—" : `${day.sleepHours}h`}
                    </p>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
        <p className="sr-only">
          Weekday averages, last 28 days:{" "}
          {averages
            .map(
              (day) =>
                `${day.label}: energy ${describeMetric(day.energy)}, mood ${describeMetric(day.mood)}, focus ${describeMetric(day.focus)}, social ${describeMetric(day.social)}, sleep ${day.sleepHours === null ? "none" : `${day.sleepHours}h`}`,
            )
            .join("; ")}
          .
        </p>
      </section>

      <section className="panel" aria-labelledby="rhythm-list-heading">
        <h2 id="rhythm-list-heading">Your rhythm entries</h2>
        {store.entries.length === 0 ? (
          <p className="motion-note">Nothing logged yet — add today above whenever ready.</p>
        ) : (
          <div className="stack-list">
            {store.entries.slice(0, 14).map((entry) => (
              <article className="empty-state" key={entry.date}>
                <h3>{entry.date}</h3>
                <p className="tag-row">
                  {RHYTHM_METRICS.filter((metric) => entry[metric] !== null).map((metric) => (
                    <span className="status-chip" key={metric}>
                      {METRIC_LABELS[metric]} {entry[metric]}/5
                    </span>
                  ))}
                  {entry.sleepHours !== null ? (
                    <span className="status-chip">🌙 {entry.sleepHours}h</span>
                  ) : null}
                </p>
                {entry.note ? <p>{entry.note}</p> : null}
                {confirmDeleteDate === entry.date ? (
                  <>
                    <p role="alert">
                      Remove this day&apos;s rhythm entry from this device
                      {cloudIdByDate[entry.date] ? " and your account" : ""}?
                    </p>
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

      <section className="panel" aria-labelledby="period-heading">
        <h2 id="period-heading">Period tracking (separate &amp; optional)</h2>
        <p>
          This is a completely separate, private record you control — kept
          apart from rhythm entries, never shared, and never used for
          predictions or medical claims. It is <strong>off by default</strong>.
        </p>
        <div className="profile-form-field">
          <label htmlFor="period-enabled">
            <input
              id="period-enabled"
              type="checkbox"
              checked={store.periodEnabled}
              onChange={(event) =>
                persist({ ...store, periodEnabled: event.target.checked })
              }
            />{" "}
            Enable period tracking on this device
          </label>
          <p className="motion-note">
            Turning this off hides the entries below on this device — it does
            not delete them. Use Delete on an entry to remove it for good.
          </p>
        </div>

        {store.periodEnabled ? (
          <>
            <form className="profile-form" onSubmit={handleAddPeriod} noValidate>
              <div className="profile-form-field">
                <label htmlFor="period-start">Start date</label>
                <input
                  id="period-start"
                  type="date"
                  value={periodStartDate}
                  max={todayKey}
                  onChange={(event) => setPeriodStartDate(event.target.value)}
                />
              </div>
              <div className="profile-form-field">
                <label htmlFor="period-note">Note (optional)</label>
                <input
                  id="period-note"
                  type="text"
                  maxLength={500}
                  value={periodNote}
                  onChange={(event) => setPeriodNote(event.target.value)}
                  placeholder="Anything you want to remember…"
                />
              </div>
              <div className="inline-actions">
                <button type="submit" className="account-link--primary">
                  Record start date
                </button>
              </div>
            </form>

            {store.periodEntries.length === 0 ? (
              <p className="motion-note">No start dates recorded yet.</p>
            ) : (
              <>
                {gaps.length > 0 ? (
                  <p className="motion-note" role="status">
                    Days between your recorded starts: {gaps.join(" · ")}. These
                    are just past gaps between dates you entered — not a
                    prediction of anything.
                  </p>
                ) : (
                  <p className="motion-note" role="status">
                    One start recorded — gaps will show here once a second
                    start is recorded.
                  </p>
                )}
                <div className="stack-list">
                  {store.periodEntries.map((entry) => (
                    <article className="empty-state" key={entry.id}>
                      <h3>Started {entry.startDate}</h3>
                      {entry.note ? <p>{entry.note}</p> : null}
                      {confirmDeletePeriodId === entry.id ? (
                        <>
                          <p role="alert">
                            Remove this period entry from this device
                            {cloudPeriodIds.includes(entry.id)
                              ? " and your account"
                              : ""}
                            ?
                          </p>
                          <div className="inline-actions">
                            <button
                              type="button"
                              onClick={() => void handleDeletePeriod(entry)}
                            >
                              Yes, remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePeriodId(null)}
                            >
                              Keep it
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="inline-actions">
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePeriodId(entry.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <p className="motion-note" role="status">
            Period tracking is off — nothing is shown or recorded here.
          </p>
        )}
      </section>
    </>
  );
}
