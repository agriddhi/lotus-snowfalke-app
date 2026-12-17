/**
 * Check-in reminder preferences (local-device slice).
 * Saved only in this browser's localStorage. Scheduling happens
 * in the open app/tab (setTimeout + Notification API / service
 * worker registration) — there is NO server push, Background Sync
 * promise, or closed-app guarantee in this milestone, and the UI
 * says so plainly. True background push requires a separate
 * server-push increment (VAPID + subscriptions) with its own review.
 */

export const REMINDER_STORAGE_KIND = "lotus-reminders";
export const REMINDER_STORAGE_VERSION = 1;
export const REMINDER_STORAGE_KEY = "lotus-reminders-v1";

export const REMINDER_NOTIFICATION_TITLE = "Lotus — gentle check-in reminder";
export const REMINDER_NOTIFICATION_BODY =
  "A quiet minute for today's check-in, whenever you're ready ♡";

export type ReminderSettings = {
  enabled: boolean;
  /** Local HH:MM (24h) from a time input. */
  time: string;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  time: "09:00",
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidReminderTime(value: unknown): value is string {
  return typeof value === "string" && TIME_RE.test(value);
}

export function validateReminderSettings(settings: ReminderSettings): string | null {
  if (typeof settings.enabled !== "boolean") {
    return "Reminder on/off must be true or false.";
  }
  if (!isValidReminderTime(settings.time)) {
    return "Choose a reminder time (HH:MM).";
  }
  return null;
}

/**
 * Next firing instant for the settings, or null when disabled.
 * Today at HH:MM if strictly in the future, otherwise tomorrow.
 */
export function nextReminderAt(settings: ReminderSettings, now: Date): Date | null {
  if (!settings.enabled || !isValidReminderTime(settings.time)) return null;
  const [hours, minutes] = settings.time.split(":").map(Number);
  const candidate = new Date(now);
  candidate.setHours(hours, minutes, 0, 0);
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

export function serializeReminderSettings(settings: ReminderSettings): string {
  return JSON.stringify({
    kind: REMINDER_STORAGE_KIND,
    version: REMINDER_STORAGE_VERSION,
    settings,
  });
}

/** Safe parse: anything unrecognized becomes defaults. Never throws. */
export function parseReminderSettings(raw: string | null): ReminderSettings {
  if (!raw) return { ...DEFAULT_REMINDER_SETTINGS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== REMINDER_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== REMINDER_STORAGE_VERSION
    ) {
      return { ...DEFAULT_REMINDER_SETTINGS };
    }
    const settings = (parsed as { settings?: Partial<ReminderSettings> }).settings;
    if (!settings || typeof settings !== "object") {
      return { ...DEFAULT_REMINDER_SETTINGS };
    }
    return {
      enabled: settings.enabled === true,
      time: isValidReminderTime(settings.time)
        ? settings.time
        : DEFAULT_REMINDER_SETTINGS.time,
    };
  } catch {
    return { ...DEFAULT_REMINDER_SETTINGS };
  }
}
