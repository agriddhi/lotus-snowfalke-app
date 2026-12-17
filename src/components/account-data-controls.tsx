"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CHECK_IN_STORAGE_KEY, parseCheckIns } from "@/lib/check-in";
import { HABITS_STORAGE_KEY, parseHabits } from "@/lib/habits";
import { JOURNAL_STORAGE_KEY, parseJournalEntries } from "@/lib/journal";
import { PET_STORAGE_KEY, parsePet } from "@/lib/pet";
import { REMINDER_STORAGE_KEY, parseReminderSettings } from "@/lib/reminders";
import { EFFECTS_STORAGE_KEY, THEME_STORAGE_KEY } from "@/lib/theme";
import { useTheme } from "@/components/theme-provider";
import { Modal } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type CloudExportResult =
  | { ok: true; exportedAt: string; cloud: unknown }
  | { ok: false; message: string };

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; message: string };

type AccountDataControlsProps = {
  onExportCloud?: () => Promise<CloudExportResult>;
  onDeleteAccount?: () => Promise<DeleteAccountResult>;
  deleteConfigured: boolean;
};

const LOCAL_KEYS = [
  CHECK_IN_STORAGE_KEY,
  JOURNAL_STORAGE_KEY,
  HABITS_STORAGE_KEY,
  PET_STORAGE_KEY,
  REMINDER_STORAGE_KEY,
  THEME_STORAGE_KEY,
  EFFECTS_STORAGE_KEY,
];

/**
 * Your data — export + account deletion.
 * Export downloads one JSON file combining this device's stores with
 * (when signed in) the account's cloud records via a server action.
 * Deletion removes the auth identity server-side (all rows cascade);
 * it only appears enabled when the deployment has the server-only
 * service key configured — otherwise an honest unavailable note.
 */
export function AccountDataControls({
  onExportCloud,
  onDeleteAccount,
  deleteConfigured,
}: AccountDataControlsProps) {
  const router = useRouter();
  const { theme, effectsEnabled } = useTheme();
  const [busy, setBusy] = useState<"export" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [showLocalFallback, setShowLocalFallback] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState("");

  function readLocalData() {
    const read = (key: string) => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    };
    return {
      checkIns: parseCheckIns(read(CHECK_IN_STORAGE_KEY)),
      journalEntries: parseJournalEntries(read(JOURNAL_STORAGE_KEY)),
      habits: parseHabits(read(HABITS_STORAGE_KEY)),
      pet: parsePet(read(PET_STORAGE_KEY)),
      reminders: parseReminderSettings(read(REMINDER_STORAGE_KEY)),
      preferences: { theme, effectsEnabled },
    };
  }

  function downloadJson(payload: unknown, exportedAt: string) {
    const datePart = exportedAt.slice(0, 10) || "export";
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lotus-export-${datePart}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function handleExport() {
    setBusy("export");
    setError(null);
    setStatus(null);
    setShowLocalFallback(false);
    const local = readLocalData();
    if (onExportCloud) {
      try {
        const result = await onExportCloud();
        if (!result.ok) {
          setError(result.message);
          setShowLocalFallback(true);
          return;
        }
        downloadJson(
          { app: "Lotus", exportedAt: result.exportedAt, local, cloud: result.cloud },
          result.exportedAt,
        );
        setStatus("Your data export downloaded ♡");
        return;
      } catch {
        setError("Could not export your account data right now.");
        setShowLocalFallback(true);
        return;
      } finally {
        setBusy(null);
      }
    }
    const exportedAt = new Date().toISOString();
    downloadJson({ app: "Lotus", exportedAt, local }, exportedAt);
    setBusy(null);
    setStatus("Device-only data export downloaded ♡");
  }

  function handleLocalFallback() {
    const exportedAt = new Date().toISOString();
    downloadJson(
      { app: "Lotus", exportedAt, local: readLocalData() },
      exportedAt,
    );
    setError(null);
    setStatus("Device-only data export downloaded ♡");
  }

  async function handleDeleteConfirmed() {
    if (!onDeleteAccount || busy) return;
    setBusy("delete");
    setError(null);
    setStatus(null);
    try {
      const result = await onDeleteAccount();
      if (!result.ok) {
        setError(result.message);
        setConfirmOpen(false);
        return;
      }
      for (const key of LOCAL_KEYS) {
        try {
          window.localStorage.removeItem(key);
        } catch {
          /* best-effort local cleanup */
        }
      }
      if (isSupabaseConfigured()) {
        try {
          await createSupabaseBrowserClient().auth.signOut();
        } catch {
          /* session is already invalid after identity deletion */
        }
      }
      setConfirmOpen(false);
      setTyped("");
      router.push("/lotus");
      router.refresh();
    } catch {
      setError("Account deletion failed. Nothing was changed — try again.");
      setConfirmOpen(false);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="stack-list">
      <section className="panel" aria-labelledby="export-heading">
        <h3 id="export-heading">Your data</h3>
        <p className="motion-note">
          Download everything Lotus holds for you as one JSON file: this
          device&apos;s check-ins, journal, habits, pet, reminders and
          preferences — plus, when signed in, your account profile, synced
          records, points history, badges, and accessories.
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
          <button type="button" disabled={busy !== null} onClick={() => void handleExport()}>
            {busy === "export" ? "Preparing export…" : "Download my data (JSON)"}
          </button>
          {showLocalFallback ? (
            <button type="button" onClick={handleLocalFallback}>
              Download device-only data instead
            </button>
          ) : null}
        </div>
      </section>

      <section className="panel" aria-labelledby="delete-heading">
        <h3 id="delete-heading">Delete account</h3>
        {deleteConfigured && onDeleteAccount ? (
          <>
            <p className="motion-note">
              Permanently deletes your account and all synced data —
              profile, check-ins, journal, habits, pet, points, badges, and
              accessories. This cannot be undone. Download your export above
              first if you want a copy.
            </p>
            <div className="inline-actions">
              <button type="button" onClick={() => { setTyped(""); setConfirmOpen(true); }}>
                Delete my account…
              </button>
            </div>
            <Modal
              open={confirmOpen}
              title="Delete your Lotus account?"
              onClose={() => setConfirmOpen(false)}
            >
              <p>
                This permanently deletes your account and every synced
                record. Type <strong>DELETE</strong> to confirm.
              </p>
              <div className="profile-form-field">
                <label htmlFor="delete-confirm-input">Type DELETE to confirm</label>
                <input
                  id="delete-confirm-input"
                  type="text"
                  value={typed}
                  autoComplete="off"
                  onChange={(event) => setTyped(event.target.value)}
                />
              </div>
              <div className="inline-actions">
                <button
                  type="button"
                  disabled={typed !== "DELETE" || busy === "delete"}
                  onClick={() => void handleDeleteConfirmed()}
                >
                  {busy === "delete" ? "Deleting…" : "Yes, delete my account"}
                </button>
                <button type="button" onClick={() => setConfirmOpen(false)}>
                  Keep my account
                </button>
              </div>
            </Modal>
          </>
        ) : (
          <p className="motion-note" role="status">
            Account deletion isn&apos;t configured on this deployment yet
            (server key missing). You can still export your data above. To
            delete your account now, contact the app owner — deleting
            individual records never deletes your login by accident.
          </p>
        )}
      </section>
    </div>
  );
}
