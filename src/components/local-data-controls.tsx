"use client";

import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import {
  createLocalPreferencesExport,
  LOCAL_PREFERENCES_EXPORT_FILENAME,
  serializeLocalPreferencesExport,
} from "@/lib/local-preferences";

type LocalDataStatus =
  | { kind: "idle" }
  | { kind: "exported" }
  | { kind: "reset" }
  | { kind: "error"; message: string };

export function LocalDataControls() {
  const { theme, effectsEnabled, resetAppearance } = useTheme();
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState<LocalDataStatus>({ kind: "idle" });

  function exportLocalPreferences() {
    try {
      const payload = createLocalPreferencesExport(theme, effectsEnabled);
      const json = serializeLocalPreferencesExport(payload);
      const blob = new Blob([json], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = LOCAL_PREFERENCES_EXPORT_FILENAME;
      link.hidden = true;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);

      setStatus({ kind: "exported" });
    } catch {
      setStatus({
        kind: "error",
        message:
          "The local preferences file could not be created. Nothing was changed.",
      });
    }
  }

  function resetLocalPreferences() {
    try {
      resetAppearance();
      setConfirmReset(false);
      setStatus({ kind: "reset" });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Local preferences could not be reset. Nothing else was changed.",
      });
    }
  }

  return (
    <section className="panel local-data-controls" aria-labelledby="local-data-heading">
      <div>
        <p className="eyebrow">On this device</p>
        <h2 id="local-data-heading">Local preferences</h2>
        <p className="motion-note">
          Only Pixel-kawaii / Minimalist theme + animation-effects preference
          are stored locally for this app. No account, journal, check-in,
          health, or other private content is included.
        </p>
      </div>

      <div className="local-data-actions">
        <button type="button" onClick={exportLocalPreferences}>
          Export local preferences
        </button>

        {confirmReset ? (
          <div className="confirm-reset" aria-label="Confirm reset local preferences">
            <p>
              Reset theme to Pixel-kawaii + animation effects to on? Only this
              app&apos;s local appearance preferences are affected.
            </p>
            <div className="inline-actions">
              <button type="button" onClick={resetLocalPreferences}>
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  setStatus({ kind: "idle" });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setConfirmReset(true);
              setStatus({ kind: "idle" });
            }}
          >
            Reset local preferences
          </button>
        )}
      </div>

      {status.kind === "exported" ? (
        <p className="success-message" role="status">
          Local preferences exported. Check your browser&apos;s downloads.
        </p>
      ) : null}

      {status.kind === "reset" ? (
        <p className="success-message" role="status">
          Local preferences reset to Pixel-kawaii + animation effects on.
        </p>
      ) : null}

      {status.kind === "error" ? (
        <p className="error-message" role="alert">
          {status.message}
        </p>
      ) : null}
    </section>
  );
}
