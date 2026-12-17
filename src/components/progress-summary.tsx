"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CHECK_IN_STORAGE_KEY,
  checkInDateKey,
  moodEmoji,
  moodLabel,
  parseCheckIns,
} from "@/lib/check-in";
import {
  HABITS_STORAGE_KEY,
  parseHabits,
} from "@/lib/habits";
import {
  JOURNAL_STORAGE_KEY,
  parseJournalEntries,
} from "@/lib/journal";
import { PET_STORAGE_KEY, parsePet } from "@/lib/pet";
import {
  buildProgressSummary,
  dailyActivityLast7,
  progressMessage,
  type DailyActivity,
  type ProgressInputs,
  type ProgressSummary,
} from "@/lib/progress";

/**
 * Progress — local-device summary (Phase 3).
 * Reads the same versioned localStorage stores as check-in/habits/
 * journal/pet and aggregates counts only. No scores, levels, streaks,
 * rankings, points, or sync in this milestone.
 */
function readInputs(): ProgressInputs {
  const todayKey = checkInDateKey();
  const safe = <T,>(read: () => T, fallback: T): T => {
    try {
      return read();
    } catch {
      return fallback;
    }
  };
  return {
    todayKey,
    checkIns: safe(
      () => parseCheckIns(window.localStorage.getItem(CHECK_IN_STORAGE_KEY)),
      {},
    ),
    habits: safe(
      () => parseHabits(window.localStorage.getItem(HABITS_STORAGE_KEY)),
      [],
    ),
    journal: safe(
      () => parseJournalEntries(window.localStorage.getItem(JOURNAL_STORAGE_KEY)),
      [],
    ),
    pet: safe(() => parsePet(window.localStorage.getItem(PET_STORAGE_KEY)), parsePet(null)),
  };
}

export function ProgressSummary() {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [daily, setDaily] = useState<DailyActivity[]>([]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const inputs = readInputs();
      setSummary(buildProgressSummary(inputs));
      setDaily(dailyActivityLast7(inputs));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!summary) {
    return (
      <section className="panel" aria-labelledby="progress-heading">
        <h2 id="progress-heading">Your last 7 days</h2>
        <p role="status" aria-live="polite">
          Loading your progress on this device…
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="panel affirmation-card" aria-labelledby="progress-heading">
        <h2 id="progress-heading" className="eyebrow">
          Progress · on this device
        </h2>
        <p className="affirmation-text">{progressMessage(summary)}</p>
        <p className="motion-note">
          Counts only — no scores, levels, or rankings. Numbers update when
          you reload after using check-in, habits, or journal.
        </p>
      </section>

      <section className="panel" aria-labelledby="progress-chart-heading">
        <h3 id="progress-chart-heading">Last 7 days</h3>
        <div
          className="chart-bars"
          role="img"
          aria-label={`Activity per day: ${daily
            .map((day) => `${day.date} ${day.count}`)
            .join(", ")}`}
        >
          {daily.map((day) => {
            const max = Math.max(1, ...daily.map((d) => d.count));
            return (
              <div className="chart-bar-col" key={day.date}>
                <span className="chart-bar-value" aria-hidden="true">
                  {day.count > 0 ? day.count : ""}
                </span>
                <div
                  className="chart-bar"
                  style={{
                    height: `${day.count === 0 ? 6 : 18 + (day.count / max) * 64}%`,
                  }}
                />
                <span className="chart-bar-label" aria-hidden="true">
                  {day.weekdayLetter}
                </span>
              </div>
            );
          })}
        </div>
        <p className="motion-note">
          Each bar counts that day&apos;s check-in, habit ticks, and journal
          saves on this device. Small days count too.
        </p>
      </section>

      <div className="support-grid">
        <section className="panel" aria-labelledby="progress-today-heading">
          <h3 id="progress-today-heading">Today</h3>
          {summary.checkInToday ? (
            <p>
              <span className="home-card-icon" aria-hidden="true">
                {moodEmoji(summary.checkInToday.mood)}
              </span>{" "}
              Checked in: {moodLabel(summary.checkInToday.mood)} · Energy{" "}
              {summary.checkInToday.energy}/5
            </p>
          ) : (
            <p>No check-in yet today — whenever you&apos;re ready.</p>
          )}
          <p>
            Habits done today: {summary.habitCompletionsToday} of{" "}
            {summary.habitCount}
          </p>
          <p className="home-actions">
            <Link className="account-link" href="/lotus/check-in">
              Go to check-in →
            </Link>
          </p>
        </section>

        <section className="panel" aria-labelledby="progress-week-heading">
          <h3 id="progress-week-heading">Last 7 days</h3>
          <ul>
            <li>Check-ins: {summary.checkInsLast7}</li>
            <li>Habit ticks: {summary.habitCompletionsLast7}</li>
            <li>Journal entries saved: {summary.journalLast7}</li>
          </ul>
          <p className="home-actions">
            <Link className="account-link" href="/lotus/habits">
              Habits →
            </Link>
            <Link className="account-link" href="/lotus/journal">
              Journal →
            </Link>
          </p>
        </section>

        <section className="panel" aria-labelledby="progress-journal-heading">
          <h3 id="progress-journal-heading">Journal</h3>
          <p>
            {summary.journalTotal}{" "}
            {summary.journalTotal === 1 ? "entry" : "entries"} saved on this
            device in total.
          </p>
          <p className="home-actions">
            <Link className="account-link" href="/lotus/journal">
              Open journal →
            </Link>
          </p>
        </section>

        <section className="panel" aria-labelledby="progress-pet-heading">
          <h3 id="progress-pet-heading">Pet</h3>
          {summary.petName ? (
            <p>
              {summary.petName}: {summary.petsGiven} pets given ·{" "}
              {summary.treatsGiven} treats on this device.
            </p>
          ) : (
            <p>No pet yet — yours is waiting whenever you&apos;re ready.</p>
          )}
          <p className="home-actions">
            <Link className="account-link" href="/lotus/pet">
              Visit pet →
            </Link>
          </p>
        </section>
      </div>
    </>
  );
}
