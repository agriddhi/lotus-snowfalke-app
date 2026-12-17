"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Password reset completion (target of the email reset link).
 * Supabase establishes a recovery session from the URL; the user
 * sets a new password via updateUser. Without a session (link
 * expired/opened elsewhere), instructions are shown instead.
 */
export function ResetPasswordForm() {
  const router = useRouter();
  const id = useId();
  const passwordId = `${id}-password`;
  const confirmId = `${id}-confirm`;
  const [hasSession, setHasSession] = useState<boolean | null>(() =>
    isSupabaseConfigured() ? null : false,
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    queueMicrotask(async () => {
      if (cancelled) return;
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!cancelled) setHasSession(Boolean(session));
      } catch {
        if (!cancelled) setHasSession(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (password.length < 6) {
      setError("Password needs at least 6 characters. Use a longer one and try again.");
      return;
    }
    if (confirmPassword !== password) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError("Could not reset your password. Try again, or request a new reset link from sign-in.");
        return;
      }
      setStatus("Password updated ♡ Taking you to Settings…");
      router.push("/lotus/settings");
      router.refresh();
    } catch {
      setError("Could not reset your password. Try again later.");
    } finally {
      setSaving(false);
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <section className="empty-state" aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`}>Password reset unavailable</h2>
        <p>
          Supabase is not configured on this deployment, so password reset is
          unavailable. No credentials are collected.
        </p>
      </section>
    );
  }

  if (hasSession === null) {
    return (
      <p role="status" aria-live="polite">
        Checking your reset link…
      </p>
    );
  }

  if (!hasSession) {
    return (
      <section className="empty-state" aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`}>Reset link needed</h2>
        <p>
          Open the password-reset link from your email in this browser to set
          a new password. If the link expired, request a fresh one from the
          sign-in page.
        </p>
        <p>
          <Link href="/auth/login">Go to sign in</Link>
        </p>
      </section>
    );
  }

  return (
    <form className="profile-form" noValidate onSubmit={handleSubmit} aria-busy={saving}>
      <div className="profile-form-field">
        <label htmlFor={passwordId}>New password</label>
        <div className="password-row">
          <input
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={6}
            disabled={saving}
          />
          <button
            type="button"
            className="text-button"
            aria-pressed={showPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <p className="motion-note">Use at least 6 characters.</p>
      </div>
      <div className="profile-form-field">
        <label htmlFor={confirmId}>Confirm new password</label>
        <input
          id={confirmId}
          name="confirm-password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          disabled={saving}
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
        <button type="submit" disabled={saving}>
          {saving ? "Updating…" : "Set new password"}
        </button>
      </div>
    </form>
  );
}
