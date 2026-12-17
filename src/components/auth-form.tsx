"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { validateUsername } from "@/lib/accounts/username";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AuthMode = "login" | "signup";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const confirmId = `${id}-confirm`;
  const usernameId = `${id}-username`;
  const termsId = `${id}-terms`;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<ReactNode>(null);

  if (!isSupabaseConfigured()) {
    return (
      <section className="empty-state" aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`}>Sign-in unavailable</h2>
        <p>
          Supabase is not configured on this device yet (`.env.local` is
          missing), so sign-in and sign-up are unavailable locally. No account
          or credentials are collected.
        </p>
      </section>
    );
  }

  const isLogin = mode === "login";

  function validateEmail(): string | null {
    return EMAIL_RE.test(email.trim())
      ? null
      : "Enter a valid email address.";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError(null);
    setStatus(null);

    if (resetMode) {
      const emailProblem = validateEmail();
      if (emailProblem) {
        setError(emailProblem);
        return;
      }
      setSaving(true);
      try {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/reset`,
        });
      } catch {
        // Anti-enumeration: same message whether or not mail was sent.
      } finally {
        setSaving(false);
      }
      setStatus(
        "If an account exists for that email, a password reset link is on its way. Check your inbox (and spam).",
      );
      return;
    }

    const emailProblem = validateEmail();
    if (emailProblem) {
      setError(emailProblem);
      return;
    }

    if (!password) {
      setError("Enter your password.");
      return;
    }

    let validatedUsername: string | null = null;
    if (!isLogin) {
      const validation = validateUsername(username);
      if (!validation.ok) {
        setError(`Username: ${validation.message}`);
        return;
      }
      validatedUsername = validation.username;
      if (password.length < 6) {
        setError("Password needs at least 6 characters. Use a longer one and try again.");
        return;
      }
      if (confirmPassword !== password) {
        setError("Passwords do not match.");
        return;
      }
      if (!agreed) {
        setError("Please acknowledge the terms and privacy policy to continue.");
        return;
      }
    }

    setSaving(true);

    try {
      const supabase = createSupabaseBrowserClient();

      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError("Could not sign in. Check your details or try again.");
          return;
        }

        router.push("/lotus/settings");
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: validatedUsername ? { username: validatedUsername } : {},
        },
      });

      if (signUpError) {
        setError(
          signUpError.message.includes("Password should be at least 6")
            ? "Password needs at least 6 characters. Use a longer one and try again."
            : "Could not create account. Check your details or try again.",
        );
        return;
      }

      if (data.session) {
        router.push("/lotus/settings");
        router.refresh();
        return;
      }

      setStatus(
        <>
          Account created. If email confirmation is enabled, check your inbox
          to finish signing up — then sign in and set your username in
          Settings.{" "}
          <Link href="/onboarding">Continue to onboarding →</Link>
        </>,
      );
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError(
        isLogin
          ? "Could not sign in. Try again later."
          : "Could not create account. Try again later.",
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
      {!isLogin && !resetMode ? (
        <div className="profile-form-field">
          <label htmlFor={usernameId}>Username</label>
          <input
            id={usernameId}
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            disabled={saving}
            placeholder="maya_07"
          />
          <p className="motion-note">
            3–24 characters: letters, numbers, underscores. This becomes
            your @name in Settings (checked again server-side).
          </p>
        </div>
      ) : null}

      <div className="profile-form-field">
        <label htmlFor={emailId}>Email</label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={saving}
        />
      </div>

      {!resetMode ? (
        <>
          <div className="profile-form-field">
            <label htmlFor={passwordId}>Password</label>
            <div className="password-row">
              <input
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={isLogin ? undefined : 6}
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
            <p className="motion-note">
              Passwords are handled by Supabase Auth; this app never stores them.
              {!isLogin ? " Use at least 6 characters." : ""}
            </p>
          </div>

          {!isLogin ? (
            <div className="profile-form-field">
              <label htmlFor={confirmId}>Confirm password</label>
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
          ) : null}

          {isLogin ? (
            <p className="motion-note">
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setResetMode(true);
                  setError(null);
                  setStatus(null);
                }}
              >
                Forgot password?
              </button>
            </p>
          ) : null}

          {!isLogin ? (
            <label className="checkbox-row" htmlFor={termsId}>
              <input
                id={termsId}
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                disabled={saving}
              />
              <span>
                I agree to the <Link href="/terms" target="_blank" rel="noreferrer">Terms</Link>{" "}
                and <Link href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</Link>{" "}
                summaries (drafts pending legal review), and I understand Lotus
                is a self-development tool — not medical or therapy advice.
              </span>
            </label>
          ) : null}
        </>
      ) : (
        <p className="motion-note">
          Enter your account email and we&apos;ll send a reset link. For
          privacy, you&apos;ll see the same confirmation either way.
        </p>
      )}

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
        {resetMode ? (
          <>
            <button type="submit" disabled={saving}>
              {saving ? "Sending…" : "Send reset email"}
            </button>
            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setError(null);
                setStatus(null);
              }}
            >
              Back to sign in
            </button>
          </>
        ) : (
          <button type="submit" disabled={saving}>
            {saving
              ? isLogin
                ? "Signing in..."
                : "Creating account..."
              : isLogin
                ? "Sign in"
                : "Create account"}
          </button>
        )}
      </div>
    </form>
  );
}
