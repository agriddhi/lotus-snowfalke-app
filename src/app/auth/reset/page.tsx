import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <AppShell>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Account</p>
        <h1 id="page-title">Reset password</h1>
        <p className="lede">
          Choose a new password for your Lotus account. It is handled by
          Supabase Auth — this app never stores it.
        </p>
      </section>
      <ResetPasswordForm />
    </AppShell>
  );
}
