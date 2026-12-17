"use client";

import { useEffect, useState } from "react";
import { CHECK_IN_STORAGE_KEY, checkInDateKey, parseCheckIns } from "@/lib/check-in";
import {
  HABITS_STORAGE_KEY,
  isCompletedOn,
  parseHabits,
} from "@/lib/habits";
import {
  JOURNAL_STORAGE_KEY,
  parseJournalEntries,
} from "@/lib/journal";
import {
  EMPTY_PET,
  PET_STORAGE_KEY,
  createPet,
  parsePet,
  petMoodLabel,
  recordFeed,
  recordInteract,
  renamePet,
  serializePet,
  validatePetName,
  type PetState,
} from "@/lib/pet";
import { Modal, PetDisplay } from "@/components/ui";

/**
 * Pet companion — local-device slice (Phase 3).
 * Original inline-SVG cat (asset A-007, prototype pending owner review).
 * Mood/idle copy is guilt-free by construction (see lib/pet.ts);
 * activity counts are read from this device's check-in/habits/journal
 * storage at load time only. No points, accessories, sync, or sharing yet.
 */
function countTodayActivity(todayKey: string): number {
  let count = 0;
  try {
    const checkIns = parseCheckIns(window.localStorage.getItem(CHECK_IN_STORAGE_KEY));
    if (checkIns[todayKey]) count += 1;
  } catch {
    /* ignore unreadable storage */
  }
  try {
    const habits = parseHabits(window.localStorage.getItem(HABITS_STORAGE_KEY));
    count += habits.filter((habit) => isCompletedOn(habit, todayKey)).length;
  } catch {
    /* ignore unreadable storage */
  }
  try {
    const entries = parseJournalEntries(window.localStorage.getItem(JOURNAL_STORAGE_KEY));
    count += entries.filter(
      (entry) => checkInDateKey(new Date(entry.updatedAt)) === todayKey,
    ).length;
  } catch {
    /* ignore unreadable storage */
  }
  return count;
}

type PetCompanionProps = {
  /** Cloud pet (signed-in server load); wins over the local cache when present. */
  syncedPet?: PetState | null;
  /** When present, actions also sync privately to the signed-in account. */
  onSyncCreate?: (pet: PetState) => Promise<PetState>;
  onSyncRename?: (name: string) => Promise<PetState>;
  onSyncInteract?: (date: string) => Promise<PetState>;
  onSyncFeed?: (date: string) => Promise<PetState>;
  onSyncDelete?: () => Promise<void>;
  syncLabel?: string;
};

export function PetCompanion({
  syncedPet = null,
  onSyncCreate,
  onSyncRename,
  onSyncInteract,
  onSyncFeed,
  onSyncDelete,
  syncLabel,
}: PetCompanionProps = {}) {
  const [pet, setPet] = useState<PetState>({ ...EMPTY_PET });
  const [synced, setSynced] = useState(syncedPet !== null);
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [activityToday, setActivityToday] = useState(0);
  const [nameDraft, setNameDraft] = useState("");
  const [newNameDraft, setNewNameDraft] = useState("");
  const [heartBurst, setHeartBurst] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      try {
        if (syncedPet) {
          // Cloud copy wins over the local cache when signed in.
          setPet(syncedPet);
          setSynced(true);
          setNameDraft(syncedPet.name);
          try {
            window.localStorage.setItem(PET_STORAGE_KEY, serializePet(syncedPet));
          } catch {
            /* cache write is best-effort */
          }
        } else {
          const stored = parsePet(window.localStorage.getItem(PET_STORAGE_KEY));
          setPet(stored);
          setNameDraft(stored.name);
        }
      } catch {
        setPet({ ...EMPTY_PET });
      }
      setActivityToday(countTodayActivity(key));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount; syncedPet is the initial server-passed cloud snapshot
  }, []);

  function persist(next: PetState) {
    setPet(next);
    try {
      window.localStorage.setItem(PET_STORAGE_KEY, serializePet(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function applySynced(saved: PetState) {
    setSynced(true);
    persist(saved);
    setNameDraft(saved.name);
  }

  function syncFailure() {
    setError(
      "Saved on this device, but account sync failed. Check your connection and try again.",
    );
    setStatus(null);
  }

  async function handleWelcome(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePetName(newNameDraft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const created = createPet(newNameDraft);
    persist(created);
    setNameDraft(created.name);
    setNewNameDraft("");
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(created);
        applySynced(saved);
        setError(null);
        setStatus(`${saved.name} is here ♡ Synced to your account.`);
      } catch {
        syncFailure();
      }
      return;
    }
    setError(null);
    setStatus(`${created.name} is here ♡ Say hello below.`);
  }

  async function handleInteract() {
    if (!todayKey) return;
    const localNext = recordInteract(pet, todayKey);
    persist(localNext);
    setHeartBurst((value) => value + 1);
    setStatus(null);
    try {
      if (synced && onSyncInteract) {
        applySynced(await onSyncInteract(todayKey));
      } else if (onSyncCreate) {
        // First sync for a device-only pet: create with current counters.
        applySynced(await onSyncCreate(localNext));
      }
      setError(null);
    } catch {
      syncFailure();
    }
  }

  async function handleFeed() {
    persist(recordFeed(pet));
    setHeartBurst((value) => value + 1);
    setStatus(`${pet.name} enjoyed that treat ♡`);
    try {
      if (synced && onSyncFeed && todayKey) {
        applySynced(await onSyncFeed(todayKey));
      } else if (onSyncCreate) {
        applySynced(await onSyncCreate(recordFeed(pet)));
      }
      setError(null);
    } catch {
      syncFailure();
    }
  }

  async function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePetName(nameDraft);
    if (problem) {
      setError(problem);
      return;
    }
    persist(renamePet(pet, nameDraft));
    if (synced && onSyncRename) {
      try {
        applySynced(await onSyncRename(nameDraft.trim()));
        setError(null);
        setStatus("Name updated on this device and synced ♡");
      } catch {
        syncFailure();
      }
      return;
    }
    setError(null);
    setStatus("Name updated on this device ♡");
  }

  async function handleReset() {
    const wasSynced = synced;
    try {
      window.localStorage.removeItem(PET_STORAGE_KEY);
    } catch {
      /* storage unavailable — state reset below still applies this session */
    }
    setPet({ ...EMPTY_PET });
    setSynced(false);
    setNameDraft("");
    setNewNameDraft("");
    setConfirmReset(false);
    if (wasSynced && onSyncDelete) {
      try {
        await onSyncDelete();
        setError(null);
        setStatus("Pet reset on this device and from your account.");
      } catch {
        setError(
          "Reset on this device, but account delete failed. Sign in and try resetting again.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Pet reset on this device. You can welcome a new pet anytime.");
  }

  if (!loaded) {
    return (
      <section className="panel" aria-labelledby="pet-heading">
        <h2 id="pet-heading">Pet companion</h2>
        <p role="status" aria-live="polite">
          Loading your pet…
        </p>
      </section>
    );
  }

  if (!pet.name) {
    return (
      <section className="panel" aria-labelledby="pet-heading">
        <h2 id="pet-heading">Welcome your pet 🐾</h2>
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <div className="pet-bob">
          <PetDisplay />
        </div>
        <p>
          One gentle companion lives here. Name yours to begin — interacting
          and feeding only ever add kindness, and your pet never gets sad or
          upset if you take a break.
        </p>
        <form className="profile-form" onSubmit={handleWelcome} noValidate>
          <div className="profile-form-field">
            <label htmlFor="pet-new-name">Your pet&apos;s name</label>
            <input
              id="pet-new-name"
              type="text"
              value={newNameDraft}
              maxLength={30}
              onChange={(event) => setNewNameDraft(event.target.value)}
              placeholder="e.g. Mochi"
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
            <button type="submit">Welcome my pet ♡</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="panel pet-panel" aria-labelledby="pet-heading">
      <h2 id="pet-heading">
        {pet.name} 🐾 <span className="motion-note">{petMoodLabel(pet, todayKey, activityToday)}</span>
      </h2>
      {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
      <div className="pet-stage">
        <div className="pet-bob">
          <PetDisplay />
        </div>
        {heartBurst > 0 ? (
          <span key={heartBurst} className="heart-pop" aria-hidden="true">
            💗
          </span>
        ) : null}
      </div>
      <p>
        {pet.name} says hello! So far on this device: {pet.petsGiven} pets
        given · {pet.treatsGiven} treats · {activityToday} caring moments
        today (check-in, habits, journal).
      </p>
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
        <button type="button" onClick={handleInteract}>
          Interact ♡
        </button>
        <button type="button" onClick={handleFeed}>
          Feed a treat 🍓
        </button>
      </div>

      <form className="profile-form" onSubmit={handleRename} noValidate>
        <div className="profile-form-field">
          <label htmlFor="pet-name">Rename your pet</label>
          <input
            id="pet-name"
            type="text"
            value={nameDraft}
            maxLength={30}
            onChange={(event) => setNameDraft(event.target.value)}
          />
        </div>
        <div className="inline-actions">
          <button type="submit">Save name</button>
        </div>
      </form>

      <p className="motion-note">
        <button type="button" className="text-button" onClick={() => setConfirmReset(true)}>
          Reset pet on this device
        </button>
      </p>
      <Modal
        open={confirmReset}
        title={`Reset ${pet.name}?`}
        onClose={() => setConfirmReset(false)}
      >
        <p>
          Name and counts will be removed from this device. This cannot be
          undone, but you can welcome a new pet anytime.
        </p>
        <div className="inline-actions">
          <button type="button" onClick={handleReset}>
            Yes, reset my pet
          </button>
          <button type="button" onClick={() => setConfirmReset(false)}>
            Keep {pet.name}
          </button>
        </div>
      </Modal>
    </section>
  );
}
