"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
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
import {
  HABITS_STORAGE_KEY,
  completionsInLastNDays,
  isCompletedOn,
  parseHabits,
  serializeHabits,
  toggleHabitCompletion,
  type Habit,
} from "@/lib/habits";
import {
  JOURNAL_STORAGE_KEY,
  parseJournalEntries,
  type JournalEntry,
} from "@/lib/journal";
import {
  PET_STORAGE_KEY,
  parsePet,
  petMoodLabel,
  recordFeed,
  recordInteract,
  serializePet,
  type PetState,
} from "@/lib/pet";
import {
  buildProgressSummary,
  dailyActivityLast7,
} from "@/lib/progress";
import {
  DEFAULT_HOME_LAYOUT,
  HOME_LAYOUT_STORAGE_KEY,
  moveWidget,
  parseHomeLayout,
  serializeHomeLayout,
  toggleWidgetHidden,
  visibleWidgets,
  type HomeLayout,
  type HomeWidgetId,
} from "@/lib/home-layout";
import { PetDisplay } from "@/components/ui";

const AFFIRMATIONS = [
  "You are enough, just as you are ♡",
  "I don't need to earn my worth.",
  "One small step still counts.",
  "I can rest without losing progress.",
  "I'm learning — slowly and kindly.",
] as const;

const JOURNAL_PROMPTS = [
  "What made today feel a little lighter?",
  "What is one small thing you handled kindly?",
  "What would a kind friend say about today?",
  "What is one tiny next step you want to remember?",
  "What are you grateful for, even briefly?",
] as const;

const WIDGET_TITLES: Record<HomeWidgetId, string> = {
  checkin: "Daily Check-in",
  overview: "Today's Overview",
  pet: "Pet Sanctuary",
  goals: "Goals & Milestones",
  progress: "Personal Progress",
  inspiration: "Daily Inspiration",
};

type HomeDashboardProps = {
  syncedCheckIns?: DailyCheckIn[];
  syncedHabits?: Habit[];
  syncedPet?: PetState | null;
  ownedIds?: string[];
  balance?: number | null;
  onSyncSaveCheckIn?: (entry: DailyCheckIn) => Promise<void>;
  onSyncSetCompletion?: (id: string, date: string, completed: boolean) => Promise<Habit>;
  onSyncCreatePet?: (pet: PetState) => Promise<PetState>;
  onSyncInteract?: (date: string) => Promise<PetState>;
  onSyncFeed?: (date: string) => Promise<PetState>;
};

function WidgetShell({
  id,
  title,
  position,
  personalize,
  canUp,
  canDown,
  onMove,
  onHide,
  children,
}: {
  id: HomeWidgetId;
  title: string;
  position: number;
  personalize: boolean;
  canUp: boolean;
  canDown: boolean;
  onMove: (direction: "up" | "down") => void;
  onHide: () => void;
  children: ReactNode;
}) {
  return (
    <section
      id={`home-${id}`}
      className={`panel home-widget home-widget--pos${position}`}
      aria-labelledby={`home-${id}-title`}
    >
      <div className="widget-head">
        <h2 id={`home-${id}-title`}>{title}</h2>
        {personalize ? (
          <div className="widget-controls">
            <button
              type="button"
              disabled={!canUp}
              aria-label={`Move ${title} up`}
              onClick={() => onMove("up")}
            >
              ↑
            </button>
            <button
              type="button"
              disabled={!canDown}
              aria-label={`Move ${title} down`}
              onClick={() => onMove("down")}
            >
              ↓
            </button>
            <button type="button" onClick={onHide}>
              Hide
            </button>
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/**
 * Home Sanctuary dashboard (Milestone 4).
 * Real data only: local stores merged with signed-in cloud copies
 * passed by the server page. Widgets can be rearranged/hidden and
 * restored; layout persists on this device. No invented stats —
 * empty states say so plainly. Goals shown are habits + honestly
 * computed local milestones (the Goals feature itself is Phase 6).
 */
export function HomeDashboard({
  syncedCheckIns = [],
  syncedHabits = [],
  syncedPet = null,
  ownedIds: initialOwnedIds = [],
  balance = null,
  onSyncSaveCheckIn,
  onSyncSetCompletion,
  onSyncCreatePet,
  onSyncInteract,
  onSyncFeed,
}: HomeDashboardProps = {}) {
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInEntries>({});
  const [habits, setHabits] = useState<Habit[]>([]);
  const [syncedHabitIds, setSyncedHabitIds] = useState<string[]>(
    syncedHabits.map((habit) => habit.id),
  );
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [pet, setPet] = useState<PetState | null>(null);
  const [petSynced, setPetSynced] = useState(syncedPet !== null);
  const [ownedIds] = useState<string[]>(initialOwnedIds);
  const [layout, setLayout] = useState<HomeLayout>({ ...DEFAULT_HOME_LAYOUT });
  const [customize, setCustomize] = useState(false);
  const [mood, setMood] = useState<MoodId | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [reflection, setReflection] = useState("");
  const [editingCheckin, setEditingCheckin] = useState(true);
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [checkinStatus, setCheckinStatus] = useState<string | null>(null);
  const [heartBurst, setHeartBurst] = useState(0);
  const [affirmationIdx, setAffirmationIdx] = useState(0);
  const [promptIdx, setPromptIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      try {
        const localCheckIns = parseCheckIns(
          window.localStorage.getItem(CHECK_IN_STORAGE_KEY),
        );
        const mergedCheckIns: CheckInEntries = { ...localCheckIns };
        for (const entry of syncedCheckIns) mergedCheckIns[entry.date] = entry;
        setCheckIns(mergedCheckIns);
        const todays = mergedCheckIns[key];
        if (todays) {
          setMood(todays.mood);
          setEnergy(todays.energy);
          setReflection(todays.note);
          setEditingCheckin(false);
        }
      } catch {
        setCheckIns({});
      }
      try {
        const localHabits = parseHabits(
          window.localStorage.getItem(HABITS_STORAGE_KEY),
        );
        // Cloud habits win per-id; cloud-only habits append in creation order.
        const cloudById = new Map(syncedHabits.map((habit) => [habit.id, habit]));
        const mergedHabits = localHabits.map(
          (habit) => cloudById.get(habit.id) ?? habit,
        );
        for (const cloud of [...syncedHabits].sort((a, b) =>
          a.createdAt.localeCompare(b.createdAt),
        )) {
          if (!mergedHabits.some((habit) => habit.id === cloud.id)) {
            mergedHabits.push(cloud);
          }
        }
        setHabits(mergedHabits);
        setSyncedHabitIds(syncedHabits.map((habit) => habit.id));
      } catch {
        setHabits([]);
      }
      try {
        setJournal(
          parseJournalEntries(window.localStorage.getItem(JOURNAL_STORAGE_KEY)),
        );
      } catch {
        setJournal([]);
      }
      try {
        // Cloud pet wins when signed in; otherwise the local pet.
        setPet(syncedPet ?? parsePet(window.localStorage.getItem(PET_STORAGE_KEY)));
      } catch {
        setPet(syncedPet);
      }
      try {
        setLayout(
          parseHomeLayout(window.localStorage.getItem(HOME_LAYOUT_STORAGE_KEY)),
        );
      } catch {
        setLayout({ ...DEFAULT_HOME_LAYOUT });
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount; synced* props are initial server snapshots
  }, []);

  function persistLayout(next: HomeLayout) {
    setLayout(next);
    try {
      window.localStorage.setItem(
        HOME_LAYOUT_STORAGE_KEY,
        serializeHomeLayout(next),
      );
    } catch {
      /* best-effort */
    }
  }

  function persistCheckIns(next: CheckInEntries) {
    setCheckIns(next);
    try {
      window.localStorage.setItem(
        CHECK_IN_STORAGE_KEY,
        serializeCheckIns(next),
      );
    } catch {
      setCheckinError("Could not save on this device (storage unavailable).");
    }
  }

  function persistHabits(next: Habit[]) {
    setHabits(next);
    try {
      window.localStorage.setItem(HABITS_STORAGE_KEY, serializeHabits(next));
    } catch {
      /* best-effort; home widget is read-mostly for habits */
    }
  }

  function persistPet(next: PetState) {
    setPet(next);
    try {
      window.localStorage.setItem(PET_STORAGE_KEY, serializePet(next));
    } catch {
      /* best-effort */
    }
  }

  async function handleSaveCheckIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!todayKey) return;
    const existing = checkIns[todayKey];
    const draft = {
      mood,
      energy,
      kindStep: existing?.kindStep ?? "",
      note: reflection,
    };
    const problem = validateDailyCheckIn(draft);
    if (problem) {
      setCheckinError(problem);
      setCheckinStatus(null);
      return;
    }
    const saved = buildDailyCheckIn(todayKey, draft);
    persistCheckIns({ ...checkIns, [todayKey]: saved });
    setEditingCheckin(false);
    if (onSyncSaveCheckIn) {
      try {
        await onSyncSaveCheckIn(saved);
        setCheckinError(null);
        setCheckinStatus("Saved on this device and synced to your account ♡");
      } catch {
        setCheckinError(
          "Saved on this device, but account sync failed. Open the Check-in page to retry sync.",
        );
        setCheckinStatus(null);
      }
      return;
    }
    setCheckinError(null);
    setCheckinStatus("Saved on this device for today ♡");
  }

  async function handlePetInteract() {
    if (!pet || !todayKey) return;
    const localNext = recordInteract(pet, todayKey);
    persistPet(localNext);
    setHeartBurst((value) => value + 1);
    try {
      if (petSynced && onSyncInteract) {
        persistPet(await onSyncInteract(todayKey));
      } else if (onSyncCreatePet) {
        const saved = await onSyncCreatePet(localNext);
        persistPet(saved);
        setPetSynced(true);
      }
    } catch {
      /* local interaction stands; sync retries on next visit/action */
    }
  }

  async function handlePetFeed() {
    if (!pet) return;
    const localNext = recordFeed(pet);
    persistPet(localNext);
    setHeartBurst((value) => value + 1);
    try {
      if (petSynced && onSyncFeed && todayKey) {
        persistPet(await onSyncFeed(todayKey));
      } else if (onSyncCreatePet) {
        const saved = await onSyncCreatePet(localNext);
        persistPet(saved);
        setPetSynced(true);
      }
    } catch {
      /* local treat stands */
    }
  }

  async function handleToggleHabit(habit: Habit) {
    if (!todayKey) return;
    const doneToday = isCompletedOn(habit, todayKey);
    persistHabits(
      habits.map((entry) =>
        entry.id === habit.id ? toggleHabitCompletion(entry, todayKey) : entry,
      ),
    );
    if (syncedHabitIds.includes(habit.id) && onSyncSetCompletion) {
      try {
        const saved = await onSyncSetCompletion(habit.id, todayKey, !doneToday);
        persistHabits(
          habits.map((entry) => (entry.id === habit.id ? saved : entry)),
        );
      } catch {
        /* local tick stands; cloud retries on next visit/toggle */
      }
    }
  }

  if (!loaded || !todayKey) {
    return (
      <section className="panel" aria-labelledby="home-loading-heading">
        <h2 id="home-loading-heading">Your sanctuary</h2>
        <p role="status" aria-live="polite">
          Loading your day on this device…
        </p>
      </section>
    );
  }

  const inputs = { checkIns, habits, journal, pet: pet ?? parsePet(null), todayKey };
  const summary = buildProgressSummary(inputs);
  const daily = dailyActivityLast7(inputs);
  const todayEntry = checkIns[todayKey];
  const habitsDoneToday = habits.filter((habit) =>
    isCompletedOn(habit, todayKey),
  ).length;
  const habitsPct =
    habits.length > 0 ? Math.round((habitsDoneToday / habits.length) * 100) : 0;
  const totalHabitTicks = habits.reduce((sum, h) => sum + h.completions.length, 0);
  const milestones = [
    { label: "First check-in", current: Object.keys(checkIns).length, target: 1 },
    { label: "Check in on 3 days", current: Object.keys(checkIns).length, target: 3 },
    { label: "First journal entry", current: journal.length, target: 1 },
    { label: "Save 5 journal entries", current: journal.length, target: 5 },
    { label: "10 habit ticks", current: totalHabitTicks, target: 10 },
    { label: "Welcome your pet", current: pet?.name ? 1 : 0, target: 1 },
  ];
  const nextMilestone = milestones.find((m) => m.current < m.target);
  const recentCheckIns = Object.values(checkIns)
    .filter((entry) => daily.some((d) => d.date === entry.date))
    .sort((a, b) => b.date.localeCompare(a.date));
  const avgEnergy =
    recentCheckIns.length > 0
      ? (
          recentCheckIns.reduce((sum, e) => sum + e.energy, 0) /
          recentCheckIns.length
        ).toFixed(1)
      : null;
  const latestJournal = journal[0];

  function renderWidget(id: HomeWidgetId) {
    switch (id) {
      case "checkin":
        return todayEntry && !editingCheckin ? (
          <>
            <p className="checkin-summary">
              <span className="home-card-icon" aria-hidden="true">
                {moodEmoji(todayEntry.mood)}
              </span>
              <strong>
                {moodLabel(todayEntry.mood)} · Energy {todayEntry.energy}/5
              </strong>
            </p>
            {todayEntry.kindStep ? <p>Kind next step: {todayEntry.kindStep}</p> : null}
            {todayEntry.note ? <p>{todayEntry.note}</p> : null}
            {checkinError ? (
              <p className="error-message" role="alert">
                {checkinError}
              </p>
            ) : null}
            {checkinStatus ? (
              <p className="success-message" role="status">
                {checkinStatus}
              </p>
            ) : null}
            <div className="inline-actions">
              <button type="button" onClick={() => setEditingCheckin(true)}>
                Edit today&apos;s check-in
              </button>
              <Link className="account-link" href="/lotus/check-in">
                Open full check-in →
              </Link>
            </div>
          </>
        ) : (
          <form className="profile-form" onSubmit={handleSaveCheckIn} noValidate>
            <fieldset className="profile-form-privacy">
              <legend>How are you feeling today?</legend>
              <div className="checkin-mood-options">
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
            <fieldset className="profile-form-privacy">
              <legend>Energy today (1 = low, 5 = full)</legend>
              <div className="checkin-mood-options">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="mood-option mood-option--energy"
                    aria-pressed={energy === value}
                    onClick={() => setEnergy(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="profile-form-field">
              <label htmlFor="home-reflection">Short reflection (optional)</label>
              <textarea
                id="home-reflection"
                rows={2}
                maxLength={1000}
                value={reflection}
                onChange={(event) => setReflection(event.target.value)}
                placeholder="One honest sentence is plenty…"
              />
            </div>
            {checkinError ? (
              <p className="error-message" role="alert">
                {checkinError}
              </p>
            ) : null}
            <div className="inline-actions">
              <button type="submit" className="account-link--primary">
                Save today&apos;s check-in ♡
              </button>
              {todayEntry ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCheckin(false);
                    setCheckinError(null);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        );
      case "overview":
        return (
          <>
            <div className="overview-row">
              <span>Habits today</span>
              <strong>
                {habitsDoneToday}/{habits.length || 0}
              </strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={habitsPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Habits completed today"
            >
              <div className="progress-fill" style={{ width: `${habitsPct}%` }} />
            </div>
            <ul className="checkin-history">
              <li>
                Check-in:{" "}
                {todayEntry
                  ? `${moodEmoji(todayEntry.mood)} ${moodLabel(todayEntry.mood)}`
                  : "not yet today"}
              </li>
              <li>Journal entries on this device: {journal.length}</li>
              <li>
                Caring moments (last 7 days):{" "}
                {summary.checkInsLast7 +
                  summary.habitCompletionsLast7 +
                  summary.journalLast7}
              </li>
              {balance !== null ? (
                <li>
                  Points: <strong>⭐ {balance}</strong>{" "}
                  <Link href="/lotus/rewards">Rewards →</Link>
                </li>
              ) : null}
            </ul>
            <div className="inline-actions">
              <Link className="account-link" href="/lotus/habits">
                Habits →
              </Link>
              <Link className="account-link" href="/lotus/progress">
                Progress →
              </Link>
            </div>
          </>
        );
      case "pet":
        return pet?.name ? (
          <>
            <div className="pet-stage">
              <div className="pet-bob">
                <PetDisplay equipped={ownedIds} />
              </div>
              {heartBurst > 0 ? (
                <span key={heartBurst} className="heart-pop" aria-hidden="true">
                  💗
                </span>
              ) : null}
            </div>
            <p>
              <strong>{pet.name}</strong> ·{" "}
              {petMoodLabel(pet, todayKey, summary.habitCompletionsToday + (todayEntry ? 1 : 0))}
            </p>
            <p className="motion-note">
              {pet.petsGiven} pets given · {pet.treatsGiven} treats
              {ownedIds.length > 0
                ? ` · wearing ${ownedIds.length} accessor${ownedIds.length === 1 ? "y" : "ies"}`
                : ""}
            </p>
            <div className="inline-actions">
              <button type="button" onClick={() => void handlePetInteract()}>
                Interact ♡
              </button>
              <button type="button" onClick={() => void handlePetFeed()}>
                Feed 🍓
              </button>
              <Link className="account-link" href="/lotus/pet">
                Customize →
              </Link>
            </div>
          </>
        ) : (
          <>
            <PetDisplay equipped={ownedIds} />
            <p>Your pet is waiting to be welcomed.</p>
            <div className="inline-actions">
              <Link className="account-link account-link--primary" href="/lotus/pet">
                Welcome your pet 🐾
              </Link>
            </div>
          </>
        );
      case "goals":
        return (
          <>
            {habits.length === 0 ? (
              <p className="motion-note">
                No habits yet — add one gentle habit to start a goal here.
              </p>
            ) : (
              <ul className="checkin-history">
                {habits.slice(0, 4).map((habit) => {
                  const today = todayKey ?? "";
                  const done = isCompletedOn(habit, today);
                  return (
                    <li key={habit.id}>
                      <button
                        type="button"
                        className="text-button"
                        aria-pressed={done}
                        aria-label={`${done ? "Undo" : "Mark done today"}: ${habit.name}`}
                        onClick={() => void handleToggleHabit(habit)}
                      >
                        {done ? "✅" : "○"}
                      </button>{" "}
                      {habit.name} · {completionsInLastNDays(habit, today, 7)}/7
                      days this week
                    </li>
                  );
                })}
              </ul>
            )}
            {nextMilestone ? (
              <p className="motion-note" role="status">
                Next milestone: {nextMilestone.label} —{" "}
                {Math.min(nextMilestone.current, nextMilestone.target)}/
                {nextMilestone.target}
              </p>
            ) : (
              <p className="success-message" role="status">
                Every local milestone reached ♡
              </p>
            )}
            <div className="inline-actions">
              <Link className="account-link" href="/lotus/habits">
                Open habits →
              </Link>
              <Link className="account-link" href="/lotus/goals">
                Goals (Phase 6) →
              </Link>
            </div>
          </>
        );
      case "progress": {
        const max = Math.max(1, ...daily.map((d) => d.count));
        return (
          <>
            <div
              className="chart-bars"
              role="img"
              aria-label={`Activity per day: ${daily.map((d) => `${d.date} ${d.count}`).join(", ")}`}
            >
              {daily.map((day) => (
                <div className="chart-bar-col" key={day.date}>
                  <span className="chart-bar-value" aria-hidden="true">
                    {day.count > 0 ? day.count : ""}
                  </span>
                  <div
                    className="chart-bar"
                    style={{
                      height: `${day.count === 0 ? 6 : 18 + (day.count / max) * 64}%`,
                    }}
                  />
                  <span className="chart-bar-label" aria-hidden="true">
                    {day.weekdayLetter}
                  </span>
                </div>
              ))}
            </div>
            <ul className="checkin-history">
              <li>Check-ins (7d): {summary.checkInsLast7}</li>
              <li>Habit ticks (7d): {summary.habitCompletionsLast7}</li>
              <li>
                Mood lately:{" "}
                {recentCheckIns[0]
                  ? `${moodEmoji(recentCheckIns[0].mood)} ${moodLabel(recentCheckIns[0].mood)}`
                  : "no check-ins this week yet"}
                {avgEnergy !== null ? ` · avg energy ${avgEnergy}/5` : ""}
              </li>
            </ul>
          </>
        );
      }
      case "inspiration":
        return (
          <>
            <p className="affirmation-text">{AFFIRMATIONS[affirmationIdx]}</p>
            <p>
              <strong>Journal prompt:</strong> {JOURNAL_PROMPTS[promptIdx]}
            </p>
            {latestJournal ? (
              <p className="motion-note">
                Latest saved writing: “{latestJournal.title}” —{" "}
                <Link href="/lotus/journal">open journal →</Link>
              </p>
            ) : (
              <p className="motion-note">
                No saved writing yet — your first entry will live here as a
                keepsake link.
              </p>
            )}
            <div className="inline-actions">
              <button
                type="button"
                onClick={() => {
                  setAffirmationIdx((v) => (v + 1) % AFFIRMATIONS.length);
                  setPromptIdx((v) => (v + 1) % JOURNAL_PROMPTS.length);
                }}
              >
                New inspiration ✦
              </button>
              <Link className="account-link" href="/lotus/journal">
                Write in journal →
              </Link>
            </div>
          </>
        );
    }
  }

  const visible = visibleWidgets(layout);

  return (
    <>
      <div className="quick-actions" aria-label="Quick actions">
        <Link className="account-link" href="/lotus/journal">
          ✎ New journal entry
        </Link>
        <Link className="account-link" href="/lotus/habits">
          ✓ Add habit
        </Link>
        <Link className="account-link" href="/lotus/goals">
          ◎ Add goal
        </Link>
        <a className="account-link" href="#home-checkin">
          🪷 Daily check-in
        </a>
        <Link className="account-link" href="/lotus/progress">
          📈 View progress
        </Link>
      </div>

      <div className="home-toolbar">
        {customize ? (
          <>
            <p className="motion-note" role="status">
              Rearrange with ↑ ↓, hide what you don&apos;t need. Layout saves
              on this device.
            </p>
            <div className="inline-actions">
              <button
                type="button"
                onClick={() => persistLayout({ ...DEFAULT_HOME_LAYOUT, order: [...DEFAULT_HOME_LAYOUT.order], hidden: [] })}
              >
                Restore defaults
              </button>
              <button type="button" aria-pressed={customize} onClick={() => setCustomize(false)}>
                Done
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            className="text-button"
            aria-pressed={customize}
            onClick={() => setCustomize(true)}
          >
            Customize dashboard
          </button>
        )}
      </div>

      <div className="home-dashboard">
        {visible.map((id, visibleIndex) => (
          <WidgetShell
            key={id}
            id={id}
            title={WIDGET_TITLES[id]}
            position={visibleIndex + 1}
            personalize={customize}
            canUp={layout.order.indexOf(id) > 0}
            canDown={layout.order.indexOf(id) < layout.order.length - 1}
            onMove={(direction) => persistLayout(moveWidget(layout, id, direction))}
            onHide={() => persistLayout(toggleWidgetHidden(layout, id))}
          >
            {renderWidget(id)}
          </WidgetShell>
        ))}
      </div>

      {layout.hidden.length > 0 ? (
        <p className="motion-note" role="status">
          {layout.hidden.length} hidden widget{layout.hidden.length === 1 ? "" : "s"} — tap
          Customize + Restore defaults to bring them back.
        </p>
      ) : null}
    </>
  );
}
