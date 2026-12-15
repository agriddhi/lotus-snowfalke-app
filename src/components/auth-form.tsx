"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AuthMode = "login" | "signup";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError(null);
    setStatus(null);
    if (mode === "signup" && password.length < 6) {
      setError("Password needs at least 6 characters. Use a longer one and try again.");
      return;
    }
    setSaving(true);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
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
        email,
        password,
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
        "Account created. If email confirmation is enabled, check your inbox to finish signing up.",
      );
      setPassword("");
    } catch {
      setError(
        mode === "login"
          ? "Could not sign in. Try again later."
          : "Could not create account. Try again later.",
      );
    } finally {
      setSaving(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <form
      className="profile-form"
      noValidate
      onSubmit={handleSubmit}
      aria-busy={saving}
    >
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

      <div className="profile-form-field">
        <label htmlFor={passwordId}>Password</label>
        <input
          id={passwordId}
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={isLogin ? undefined : 6}
          disabled={saving}
        />
        <p className="motion-note">
          Passwords are handled by Supabase Auth; this app never stores them.
          {!isLogin ? " Use at least 6 characters." : ""}
        </p>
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
          {saving
            ? isLogin
              ? "Signing in..."
              : "Creating account..."
            : isLogin
              ? "Sign in"
              : "Create account"}
        </button>
      </div>
    </form>
  );
}