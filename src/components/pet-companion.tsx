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

/**
 * Pet companion — local-device slice (Phase 3).
 * Original inline-SVG cat (asset A-007, prototype pending owner review).
 * Mood/idle copy is guilt-free by construction (see lib/pet.ts);
 * activity counts are read from this device's check-in/habits/journal
 * storage at load time only. No points, accessories, sync, or sharing yet.
 */
function PetCat() {
  return (
    <svg
      viewBox="0 0 220 190"
      className="pet-art"
      role="img"
      aria-label="Your Lotus pet, a white cat"
      style={{ color: "var(--color-text)" }}
    >
      <path
        d="M30 150c-18 3-31-7-33-23 11 5 22 3 30-4"
        fill="#ffffff"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="110" cy="140" rx="50" ry="36" fill="#ffffff" stroke="currentColor" strokeWidth="4" />
      <ellipse cx="80" cy="170" rx="16" ry="9" fill="#ffffff" stroke="currentColor" strokeWidth="3" />
      <ellipse cx="140" cy="170" rx="16" ry="9" fill="#ffffff" stroke="currentColor" strokeWidth="3" />
      <path d="M58 68 49 24l37 20Z" fill="#ffffff" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M162 68l9-44-37 20Z" fill="#ffffff" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 60l-4-22 20 11Z" fill="#f9c5d5" />
      <path d="M158 60l4-22-20 11Z" fill="#f9c5d5" />
      <circle cx="110" cy="94" r="50" fill="#ffffff" stroke="currentColor" strokeWidth="4" />
      <circle cx="90" cy="92" r="5" fill="currentColor" />
      <circle cx="130" cy="92" r="5" fill="currentColor" />
      <path d="M105 105h10l-5 7Z" fill="#f28bab" />
      <path
        d="M110 112c-3 6-10 7-13 3M110 112c3 6 10 7 13 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="70" cy="107" rx="10" ry="6" fill="#f9c5d5" opacity="0.85" />
      <ellipse cx="150" cy="107" rx="10" ry="6" fill="#f9c5d5" opacity="0.85" />
      <path d="M52 100l-18-4M55 113l-17 4M168 100l18-4M165 113l17 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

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

export function PetCompanion() {
  const [pet, setPet] = useState<PetState>({ ...EMPTY_PET });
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
        const stored = parsePet(window.localStorage.getItem(PET_STORAGE_KEY));
        setPet(stored);
        setNameDraft(stored.name);
      } catch {
        setPet({ ...EMPTY_PET });
      }
      setActivityToday(countTodayActivity(key));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next: PetState) {
    setPet(next);
    try {
      window.localStorage.setItem(PET_STORAGE_KEY, serializePet(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function handleWelcome(event: React.FormEvent<HTMLFormElement>) {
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
    setError(null);
    setStatus(`${created.name} is here ♡ Say hello below.`);
  }

  function handleInteract() {
    if (!todayKey) return;
    persist(recordInteract(pet, todayKey));
    setHeartBurst((value) => value + 1);
    setError(null);
    setStatus(null);
  }

  function handleFeed() {
    persist(recordFeed(pet));
    setHeartBurst((value) => value + 1);
    setError(null);
    setStatus(`${pet.name} enjoyed that treat ♡`);
  }

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePetName(nameDraft);
    if (problem) {
      setError(problem);
      return;
    }
    persist(renamePet(pet, nameDraft));
    setError(null);
    setStatus("Name updated on this device ♡");
  }

  function handleReset() {
    try {
      window.localStorage.removeItem(PET_STORAGE_KEY);
    } catch {
      /* storage unavailable — state reset below still applies this session */
    }
    setPet({ ...EMPTY_PET });
    setNameDraft("");
    setNewNameDraft("");
    setConfirmReset(false);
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
        <div className="pet-bob">
          <PetCat />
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
      <div className="pet-stage">
        <div className="pet-bob">
          <PetCat />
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

      {confirmReset ? (
        <>
          <p role="alert">
            Reset {pet.name} on this device? Name and counts will be removed.
          </p>
          <div className="inline-actions">
            <button type="button" onClick={handleReset}>
              Yes, reset my pet
            </button>
            <button type="button" onClick={() => setConfirmReset(false)}>
              Keep {pet.name}
            </button>
          </div>
        </>
      ) : (
        <p className="motion-note">
          <button type="button" className="text-button" onClick={() => setConfirmReset(true)}>
            Reset pet on this device
          </button>
        </p>
      )}
    </section>
  );
}
