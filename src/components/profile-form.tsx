"use client";

import { useId, useState, type FormEvent } from "react";
import { PRIVATE_PROFILE_DEFAULTS } from "@/lib/accounts/profile";
import { validateUsername } from "@/lib/accounts/username";

export type ProfileFormValues = {
  username: string;
  journalPrivate: boolean;
  checkInsPrivate: boolean;
  healthDataOptIn: boolean;
  sensitiveModulesEnabled: boolean;
  remindersEnabled: boolean;
};

export type ProfileFormProps = {
  initialValues?: Partial<ProfileFormValues>;
  onSave: (values: ProfileFormValues) => void | Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
};

export function ProfileForm({
  initialValues,
  onSave,
  onCancel,
  submitLabel = "Save profile",
}: ProfileFormProps) {
  const id = useId();
  const usernameId = `${id}-username`;
  const usernameHintId = `${id}-username-hint`;
  const usernameErrorId = `${id}-username-error`;

  const [values, setValues] = useState<ProfileFormValues>({
    username: initialValues?.username ?? "",
    journalPrivate:
      initialValues?.journalPrivate ?? PRIVATE_PROFILE_DEFAULTS.journalPrivate,
    checkInsPrivate:
      initialValues?.checkInsPrivate ?? PRIVATE_PROFILE_DEFAULTS.checkInsPrivate,
    healthDataOptIn:
      initialValues?.healthDataOptIn ?? PRIVATE_PROFILE_DEFAULTS.healthDataOptIn,
    sensitiveModulesEnabled:
      initialValues?.sensitiveModulesEnabled ??
      PRIVATE_PROFILE_DEFAULTS.sensitiveModulesEnabled,
    remindersEnabled:
      initialValues?.remindersEnabled ?? PRIVATE_PROFILE_DEFAULTS.remindersEnabled,
  });
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function updateValue<Key extends keyof ProfileFormValues>(
    key: Key,
    value: ProfileFormValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setFormError(null);
    setSaved(false);

    const usernameValidation = validateUsername(values.username);

    if (!usernameValidation.ok) {
      setUsernameError(usernameValidation.message);
      return;
    }

    setUsernameError(null);
    setSaving(true);

    try {
      await onSave({
        ...values,
        username: usernameValidation.username,
      });
      setSaved(true);
    } catch {
      // Do not expose provider details, private content, or raw errors to users.
      setFormError(
        "Could not save profile. Check your information or try again later.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="profile-form"
      noValidate
      onSubmit={handleSubmit}
      aria-busy={saving}
    >
      <div className="profile-form-field">
        <label htmlFor={usernameId}>Username</label>
        <input
          id={usernameId}
          name="username"
          type="text"
          value={values.username}
          onChange={(event) => {
            updateValue("username", event.target.value);
            setUsernameError(null);
          }}
          minLength={3}
          maxLength={24}
          autoComplete="username"
          spellCheck={false}
          required
          aria-invalid={usernameError ? true : undefined}
          aria-describedby={
            usernameError
              ? `${usernameHintId} ${usernameErrorId}`
              : usernameHintId
          }
          disabled={saving}
        />
        <p className="motion-note" id={usernameHintId}>
          3–24 letters, numbers, or underscore; start + end with a letter or
          number; no repeated underscore; case-insensitive; reserved names
          rejected. Global uniqueness still requires server verification.
        </p>
        {usernameError ? (
          <p className="error-message" id={usernameErrorId} role="alert">
            {usernameError}
          </p>
        ) : null}
      </div>

      <fieldset className="profile-form-privacy" disabled={saving}>
        <legend>Privacy + optional modules</legend>
        <p className="motion-note">
          Private + opt-in-off defaults; no public sharing in this milestone;
          enforce server-side. No medical claims; sensitive + health + reminder
          choices remain separately approved.
        </p>

        <label>
          <input
            type="checkbox"
            checked={values.journalPrivate}
            onChange={(event) =>
              updateValue("journalPrivate", event.target.checked)
            }
          />
          Keep journal private
        </label>

        <label>
          <input
            type="checkbox"
            checked={values.checkInsPrivate}
            onChange={(event) =>
              updateValue("checkInsPrivate", event.target.checked)
            }
          />
          Keep check-ins private
        </label>

        <label>
          <input
            type="checkbox"
            checked={values.healthDataOptIn}
            onChange={(event) =>
              updateValue("healthDataOptIn", event.target.checked)
            }
          />
          Opt in to health-related tracking (not implemented; requires approval)
        </label>

        <label>
          <input
            type="checkbox"
            checked={values.sensitiveModulesEnabled}
            onChange={(event) =>
              updateValue("sensitiveModulesEnabled", event.target.checked)
            }
          />
          Enable sensitive modules (not implemented; requires approval)
        </label>

        <label>
          <input
            type="checkbox"
            checked={values.remindersEnabled}
            onChange={(event) =>
              updateValue("remindersEnabled", event.target.checked)
            }
          />
          Enable reminders (not implemented; user-controlled)
        </label>
      </fieldset>

      {formError ? (
        <p className="error-message" role="alert">
          {formError}
        </p>
      ) : null}

      {saved ? (
        <p className="success-message" role="status">
          Save handler completed; persistence is handled + verified by caller.
        </p>
      ) : null}

      <div className="inline-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
