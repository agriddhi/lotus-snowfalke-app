import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <AppShell>
      <section className="panel" aria-labelledby="page-title">
        <p className="eyebrow">Account</p>
        <h1 id="page-title">Create account</h1>
        <p className="motion-note">
          Create a Supabase account, then set your private profile username in
          Settings. Passwords are handled by Supabase Auth and are never
          stored by this app.
        </p>
        <AuthForm mode="signup" />
        <p className="motion-note">
          Already have an account? <Link href="/auth/login">Sign in</Link>
        </p>
      </section>
    </AppShell>
  );
}