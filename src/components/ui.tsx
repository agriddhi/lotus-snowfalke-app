"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import {
  ONBOARDING_STORAGE_KEY,
  parseOnboardingPrefs,
} from "@/lib/onboarding";

/**
 * Shared visual primitives (Milestone 1 design system).
 * Theme differences come from CSS tokens under
 * html[data-theme="pixel-kawaii" | "minimalist"] — components stay
 * theme-agnostic and are reused by every screen.
 */

/** Original lotus flower mark (asset A-008). Decorative in header use. */
export function LotusMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className="lotus-mark"
    >
      <path
        d="M32 7c5.5 7.5 7.5 12.5 7.5 19 0 8.5-3.2 13.8-7.5 17-4.3-3.2-7.5-8.5-7.5-17C24.5 19.5 26.5 14.5 32 7Z"
        fill="#f29bb8"
      />
      <path
        d="M11 24c7.5 1 12.8 4.2 17 9.4 3.6 4.4 4.3 8.4 4.3 11.6-5.3 1-11.6 0-17-3.2C10.1 38 9.2 32.2 11 24Z"
        fill="#f7bd9a"
      />
      <path
        d="M53 24c1.8 8.2.9 14-4.3 17.8-5.4 3.2-11.7 4.2-17 3.2 0-3.2.7-7.2 4.3-11.6 4.2-5.2 9.5-8.4 17-9.4Z"
        fill="#e8a7e0"
      />
      <path
        d="M13 46c6.4 5.4 12.4 7.6 19 7.6s12.6-2.2 19-7.6c-2.2 7.4-9.4 11.6-19 11.6s-16.8-4.2-19-11.6Z"
        fill="#8fce9f"
      />
    </svg>
  );
}

/** Circular avatar (initials or lotus mark) linking to profile settings. */
export function Avatar({
  label,
  initial,
  size = 40,
}: {
  label: string;
  initial?: string;
  size?: number;
}) {
  const [storedAvatar, setStoredAvatar] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        setStoredAvatar(
          parseOnboardingPrefs(window.localStorage.getItem(ONBOARDING_STORAGE_KEY))
            .avatar,
        );
      } catch {
        setStoredAvatar(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Link
      href="/lotus/settings"
      className="avatar"
      style={{ width: size, height: size }}
      aria-label={label}
      title={label}
    >
      {initial ? (
        <span aria-hidden="true">{initial}</span>
      ) : storedAvatar ? (
        <span aria-hidden="true" style={{ fontSize: Math.round(size * 0.55) }}>
          {storedAvatar}
        </span>
      ) : (
        <LotusMark size={Math.round(size * 0.62)} />
      )}
    </Link>
  );
}

/**
 * The one and only pet character in the environment (asset A-007,
 * moved here as the reusable PetDisplay primitive).
 */
export function PetDisplay({ equipped = [] }: { equipped?: string[] }) {
  return (
    <svg
      viewBox="0 0 220 190"
      className="pet-art"
      role="img"
      aria-label="Your Lotus pet, a white cat"
      style={{ color: "var(--color-text)" }}
    >
      <path
        d="M30 150c-18 3-31-7-33-23 11 5 22 3 30-4"
        fill="#ffffff"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="110" cy="140" rx="50" ry="36" fill="#ffffff" stroke="currentColor" strokeWidth="4" />
      <ellipse cx="80" cy="170" rx="16" ry="9" fill="#ffffff" stroke="currentColor" strokeWidth="3" />
      <ellipse cx="140" cy="170" rx="16" ry="9" fill="#ffffff" stroke="currentColor" strokeWidth="3" />
      <path d="M58 68 49 24l37 20Z" fill="#ffffff" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M162 68l9-44-37 20Z" fill="#ffffff" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 60l-4-22 20 11Z" fill="#f9c5d5" />
      <path d="M158 60l4-22-20 11Z" fill="#f9c5d5" />
      <circle cx="110" cy="94" r="50" fill="#ffffff" stroke="currentColor" strokeWidth="4" />
      <circle cx="90" cy="92" r="5" fill="currentColor" />
      <circle cx="130" cy="92" r="5" fill="currentColor" />
      <path d="M105 105h10l-5 7Z" fill="#f28bab" />
      <path
        d="M110 112c-3 6-10 7-13 3M110 112c3 6 10 7 13 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="70" cy="107" rx="10" ry="6" fill="#f9c5d5" opacity="0.85" />
      <ellipse cx="150" cy="107" rx="10" ry="6" fill="#f9c5d5" opacity="0.85" />
      <path d="M52 100l-18-4M55 113l-17 4M168 100l18-4M165 113l17 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {equipped.includes("bow") ? (
        <g>
          <path d="M148 44l17-10v20Z" fill="#f28bab" stroke="#8b4a68" strokeWidth="2" />
          <path d="M148 44l-17-10v20Z" fill="#f28bab" stroke="#8b4a68" strokeWidth="2" />
          <circle cx="148" cy="44" r="5" fill="#e86a9c" stroke="#8b4a68" strokeWidth="2" />
        </g>
      ) : null}
      {equipped.includes("star-clip") ? (
        <text x="36" y="36" fontSize="26">⭐</text>
      ) : null}
      {equipped.includes("crown") ? (
        <text x="82" y="34" fontSize="34">👑</text>
      ) : null}
      {equipped.includes("scarf") ? (
        <g>
          <path
            d="M66 136 Q110 158 154 136 L154 152 Q110 174 66 152 Z"
            fill="#f28bab"
            stroke="#8b4a68"
            strokeWidth="2.5"
          />
          <rect x="140" y="148" width="14" height="26" rx="5" fill="#f28bab" stroke="#8b4a68" strokeWidth="2.5" />
        </g>
      ) : null}
    </svg>
  );
}

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Accessible modal dialog: Escape + overlay click close, labelled title. */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
