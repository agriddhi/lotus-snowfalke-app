"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_REMINDER_SETTINGS,
  REMINDER_NOTIFICATION_BODY,
  REMINDER_NOTIFICATION_TITLE,
  REMINDER_STORAGE_KEY,
  isValidReminderTime,
  nextReminderAt,
  parseReminderSettings,
  serializeReminderSettings,
  type ReminderSettings,
} from "@/lib/reminders";

type PermissionState = NotificationPermission | "unsupported";

function initialPermission(): PermissionState {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

/**
 * Reminder preferences — saved on this device only.
 * Scheduling uses a timer in the open app/tab plus the browser
 * Notification API (service-worker registration when available).
 * There is NO server push / closed-app delivery in this milestone,
 * and the copy says so. Permission is requested only from the
 * explicit button below — never on page load.
 */
export function ReminderSettings() {
  const [settings, setSettings] = useState<ReminderSettings>({
    ...DEFAULT_REMINDER_SETTINGS,
  });
  const [permission, setPermission] = useState<PermissionState>("unsupported");
  const [loaded, setLoaded] = useState(false);
  const [firedTick, setFiredTick] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        setSettings(
          parseReminderSettings(window.localStorage.getItem(REMINDER_STORAGE_KEY)),
        );
      } catch {
        setSettings({ ...DEFAULT_REMINDER_SETTINGS });
      }
      setPermission(initialPermission());
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Schedule the next firing while the app/tab is open.
  useEffect(() => {
    if (!loaded || !settings.enabled || permission !== "granted") return;
    const next = nextReminderAt(settings, new Date());
    if (!next) return;
    const delay = Math.max(0, next.getTime() - Date.now());
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          if ("serviceWorker" in navigator) {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification(REMINDER_NOTIFICATION_TITLE, {
              body: REMINDER_NOTIFICATION_BODY,
              tag: "lotus-checkin-reminder",
            });
          } else {
            new Notification(REMINDER_NOTIFICATION_TITLE, {
              body: REMINDER_NOTIFICATION_BODY,
            });
          }
        } catch {
          /* notification delivery is best-effort in this milestone */
        } finally {
          setFiredTick((tick) => tick + 1);
        }
      })();
    }, delay);
    return () => window.clearTimeout(timer);
    // firedTick in deps re-arms the schedule for the following day after firing.
  }, [loaded, settings, permission, firedTick]);

  function persist(next: ReminderSettings) {
    setSettings(next);
    try {
      window.localStorage.setItem(
        REMINDER_STORAGE_KEY,
        serializeReminderSettings(next),
      );
    } catch {
      setError("Could not save reminder preferences on this device.");
    }
  }

  function handleToggle() {
    persist({ ...settings, enabled: !settings.enabled });
    setError(null);
    setStatus(
      settings.enabled
        ? "Reminder off. Your time preference is kept on this device."
        : "Reminder on — allow notifications below so it can fire.",
    );
  }

  function handleTimeChange(value: string) {
    if (!isValidReminderTime(value)) {
      setSettings((current) => ({ ...current, time: value }));
      return;
    }
    persist({ ...settings, time: value });
    setError(null);
  }

  async function handleRequestPermission() {
    if (typeof Notification === "undefined") {
      setPermission("unsupported");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      setStatus(
        result === "granted"
          ? "Notifications allowed ✓"
          : "Notifications not allowed — reminder time is saved, but it won't fire until your browser allows it.",
      );
    } catch {
      setError("Could not ask for notification permission. Try again.");
    }
  }

  const next = loaded ? nextReminderAt(settings, new Date()) : null;

  return (
    <section className="panel" aria-labelledby="reminders-heading">
      <h2 id="reminders-heading">Check-in reminder</h2>
      <p className="motion-note">
        A gentle nudge at your chosen time. Saved on this device only —
        reminders fire while this app/tab is open; closed-app push needs a
        later server-push step and is not promised here.
      </p>
      <div className="inline-actions">
        <button
          type="button"
          className="effects-toggle"
          aria-pressed={settings.enabled}
          onClick={handleToggle}
        >
          Reminder {settings.enabled ? "on" : "off"}
        </button>
      </div>
      <div className="profile-form-field">
        <label htmlFor="reminder-time">Reminder time</label>
        <input
          id="reminder-time"
          type="time"
          value={settings.time}
          onChange={(event) => handleTimeChange(event.target.value)}
        />
      </div>
      {permission === "unsupported" ? (
        <p className="motion-note" role="status">
          Notifications aren&apos;t supported in this browser — your reminder
          time is saved on this device, but nothing can fire.
        </p>
      ) : permission === "denied" ? (
        <p className="motion-note" role="status">
          Notifications are blocked in your browser settings. Your reminder
          time is saved, but it won&apos;t fire until notifications are
          allowed for this site.
        </p>
      ) : permission === "granted" ? (
        <p className="motion-note" role="status">
          Notifications allowed ✓
          {settings.enabled && next
            ? ` Next reminder: ${next.toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })} (while this app/tab stays open).`
            : " Turn the reminder on above to schedule it."}
        </p>
      ) : (
        <div className="inline-actions">
          <button type="button" onClick={handleRequestPermission}>
            Allow notifications
          </button>
        </div>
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
    </section>
  );
}
