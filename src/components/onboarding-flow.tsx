"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AVATAR_CHOICES,
  INTEREST_CHOICES,
  ONBOARDING_STORAGE_KEY,
  parseOnboardingPrefs,
  serializeOnboardingPrefs,
  validateDisplayName,
  type AvatarChoice,
  type OnboardingPrefs,
} from "@/lib/onboarding";
import {
  PET_STORAGE_KEY,
  createPet,
  parsePet,
  renamePet,
  serializePet,
  validatePetName,
} from "@/lib/pet";
import { THEMES, THEME_LABELS } from "@/lib/theme";
import { useTheme } from "@/components/theme-provider";
import { PetDisplay } from "@/components/ui";

const STEP_TITLES = [
  "What should we call you?",
  "Choose your avatar",
  "Pick your theme",
  "Name your pet",
  "What are you into?",
  "You're in ♡",
] as const;

/**
 * Skippable onboarding (Milestone 3). Steps: display name, avatar,
 * theme (real provider switching), pet name (real pet store),
 * interests, then enter Lotus. Preferences save only on this
 * device (versioned onboarding storage); nothing sensitive is
 * asked and every step can be skipped.
 */
export function OnboardingFlow() {
  const { theme, setTheme } = useTheme();
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState<AvatarChoice | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [petName, setPetName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const prefs = parseOnboardingPrefs(
          window.localStorage.getItem(ONBOARDING_STORAGE_KEY),
        );
        setDisplayName(prefs.displayName);
        setAvatar(prefs.avatar);
        setInterests(prefs.interests);
      } catch {
        /* defaults already in state */
      }
      try {
        const pet = parsePet(window.localStorage.getItem(PET_STORAGE_KEY));
        if (pet.name) setPetName(pet.name);
      } catch {
        /* pet naming is optional in onboarding */
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(patch: Partial<OnboardingPrefs>) {
    const next: OnboardingPrefs = {
      displayName: displayName.trim(),
      avatar,
      interests,
      completed: false,
      ...patch,
    };
    try {
      window.localStorage.setItem(
        ONBOARDING_STORAGE_KEY,
        serializeOnboardingPrefs(next),
      );
    } catch {
      /* storage unavailable — flow still works for this session */
    }
    return next;
  }

  function savePetName() {
    const trimmed = petName.trim();
    if (!trimmed) return;
    try {
      const existing = parsePet(window.localStorage.getItem(PET_STORAGE_KEY));
      const saved = existing.name
        ? renamePet(existing, trimmed)
        : createPet(trimmed);
      window.localStorage.setItem(PET_STORAGE_KEY, serializePet(saved));
    } catch {
      /* optional step — failures stay silent, pet page can name later */
    }
  }

  function handleContinue() {
    setError(null);
    if (step === 0) {
      const problem = validateDisplayName(displayName);
      if (problem) {
        setError(problem);
        return;
      }
      persist({ displayName: displayName.trim() });
    } else if (step === 1) {
      persist({ avatar });
    } else if (step === 3) {
      if (petName.trim()) {
        const problem = validatePetName(petName);
        if (problem) {
          setError(problem);
          return;
        }
        savePetName();
      }
    } else if (step === 4) {
      persist({ interests });
    }
    setStep((value) => Math.min(value + 1, STEP_TITLES.length - 1));
  }

  function handleSkip() {
    setError(null);
    if (step === 0) persist({ displayName: displayName.trim() });
    if (step === 1) persist({ avatar });
    if (step === 4) persist({ interests });
    setStep((value) => Math.min(value + 1, STEP_TITLES.length - 1));
  }

  function handleBack() {
    setError(null);
    setStep((value) => Math.max(value - 1, 0));
  }

  function toggleInterest(interest: string) {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  }

  function handleEnter() {
    persist({ completed: true });
  }

  if (!loaded) {
    return (
      <section className="panel" aria-labelledby="onboarding-heading">
        <h1 id="onboarding-heading">Welcome to Lotus 🪷</h1>
        <p role="status" aria-live="polite">
          Getting things ready…
        </p>
      </section>
    );
  }

  return (
    <section className="panel onboarding-card" aria-labelledby="onboarding-heading">
      <div className="onboarding-top">
        <p className="motion-note">
          Step {step + 1} of {STEP_TITLES.length}
        </p>
        <Link href="/lotus" className="text-button" onClick={handleEnter}>
          Skip onboarding →
        </Link>
      </div>
      <div
        className="progress-track onboarding-progress"
        role="progressbar"
        aria-valuenow={Math.round(((step + 1) / STEP_TITLES.length) * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Onboarding progress: step ${step + 1} of ${STEP_TITLES.length}`}
      >
        <div
          className="progress-fill"
          style={{ width: `${((step + 1) / STEP_TITLES.length) * 100}%` }}
        />
      </div>

      <h1 id="onboarding-heading">{STEP_TITLES[step]}</h1>

      {step === 0 ? (
        <>
          <p className="motion-note">
            Just for greetings on this device — your account username (set at
            signup / in Settings) stays your private profile name.
          </p>
          <div className="profile-form-field">
            <label htmlFor="onboarding-display-name">Display name (optional)</label>
            <input
              id="onboarding-display-name"
              type="text"
              value={displayName}
              maxLength={30}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="e.g. Maya"
            />
          </div>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <p className="motion-note">
            Pick one to show in your header avatar on this device. You can
            change it anytime by running onboarding again.
          </p>
          <div className="avatar-choice-grid" role="group" aria-label="Avatar choices">
            {AVATAR_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                className="avatar-choice"
                aria-pressed={avatar === choice}
                aria-label={`Avatar ${choice}`}
                onClick={() => setAvatar(choice)}
              >
                <span aria-hidden="true">{choice}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <p className="motion-note">
            Switch anytime in Appearance — everything works the same in both.
          </p>
          <div className="theme-card-row" role="group" aria-label="Theme">
            {THEMES.map((themeName) => (
              <button
                key={themeName}
                type="button"
                className={`theme-card${theme === themeName ? " theme-card--selected" : ""}`}
                aria-pressed={theme === themeName}
                onClick={() => setTheme(themeName)}
              >
                <span
                  className={`theme-card-preview theme-card-preview--${themeName}`}
                  aria-hidden="true"
                />
                <strong>{THEME_LABELS[themeName]}</strong>
                <span className="motion-note">
                  {themeName === "pixel-kawaii"
                    ? "Pastel pixel skies, sparkles, playful."
                    : "Cream, sage, calm and clean."}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <PetDisplay />
          <p className="motion-note">
            One gentle pet, named by you. Interact and feed only ever add
            kindness — no sadness, no guilt, ever.
          </p>
          <div className="profile-form-field">
            <label htmlFor="onboarding-pet-name">Pet name (optional)</label>
            <input
              id="onboarding-pet-name"
              type="text"
              value={petName}
              maxLength={30}
              onChange={(event) => setPetName(event.target.value)}
              placeholder="e.g. Mochi"
            />
          </div>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <p className="motion-note">
            Optional — saved on this device for now; later it can shape
            Snowflake community suggestions. Pick any, skip freely.
          </p>
          <div className="checkin-mood-options" role="group" aria-label="Interests">
            {INTEREST_CHOICES.map((interest) => (
              <button
                key={interest}
                type="button"
                className="mood-option mood-option--energy"
                aria-pressed={interests.includes(interest)}
                onClick={() => toggleInterest(interest)}
              >
                {interest}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {step === 5 ? (
        <>
          <PetDisplay equipped={[]} />
          <p>
            {displayName.trim()
              ? `Lovely to meet you, ${displayName.trim()} ♡`
              : "You're all set ♡"}
          </p>
          <ul className="checkin-history">
            <li>
              Theme: <strong>{THEME_LABELS[theme]}</strong>
            </li>
            <li>
              Pet: <strong>{petName.trim() || "name them anytime on the Pet page"}</strong>
            </li>
            <li>
              Interests:{" "}
              <strong>
                {interests.length > 0 ? interests.join(", ") : "none picked — that's fine"}
              </strong>
            </li>
          </ul>
          <p className="motion-note">
            Preferences stay on this device in this version. Your account
            username + synced data live in Settings/profile.
          </p>
        </>
      ) : null}

      {error ? (
        <p className="error-message" role="alert">
          {error}
        </p>
      ) : null}

      <div className="inline-actions onboarding-nav">
        {step > 0 && step < STEP_TITLES.length - 1 ? (
          <button type="button" onClick={handleBack}>
            Back
          </button>
        ) : null}
        {step < STEP_TITLES.length - 1 ? (
          <>
            <button type="button" onClick={handleSkip}>
              Skip
            </button>
            <button type="button" className="account-link--primary" onClick={handleContinue}>
              Continue →
            </button>
          </>
        ) : (
          <Link
            className="account-link account-link--primary"
            href="/lotus"
            onClick={handleEnter}
          >
            Enter Lotus 🪷
          </Link>
        )}
      </div>
    </section>
  );
}
