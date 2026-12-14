import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AppShell>
      <section className="panel" aria-labelledby="page-title">
        <p className="eyebrow">Account</p>
        <h1 id="page-title">Sign in</h1>
        <p className="motion-note">
          Use your Supabase account to access your private profile. Passwords
          are handled by Supabase Auth and are never stored by this app.
        </p>
        <AuthForm mode="login" />
        <p className="motion-note">
          New here? <Link href="/auth/signup">Create an account</Link>
        </p>
      </section>
    </AppShell>
  );
}