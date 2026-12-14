"use client";

import { useEffect, useState } from "react";
import { bandForHour, type TimeBand } from "@/lib/time-of-day";

/**
 * Original layered scenery (inline SVG, asset A-006 in ASSETS.md).
 * Pixel-kawaii: sunset mountains, pagoda silhouette, lake and pixel clouds.
 * Minimalist: soft sage hills. Rendered decorative only (aria-hidden);
 * CSS shows exactly one variant per theme and the existing effects /
 * reduced-motion settings still control all animation.
 */
function PixelScenery() {
  return (
    <svg
      className="scenery scenery-pixel"
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="scenery-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6c9d8" />
          <stop offset="100%" stopColor="#8b6fd8" />
        </linearGradient>
      </defs>
      <circle cx="1080" cy="92" r="46" fill="#ffe9b8" opacity="0.95" />
      <circle cx="1080" cy="92" r="66" fill="#ffe9b8" opacity="0.22" />
      <g fill="#ffffff" opacity="0.8">
        <rect x="120" y="70" width="150" height="26" rx="13" />
        <rect x="165" y="52" width="90" height="24" rx="12" />
        <rect x="880" y="150" width="130" height="22" rx="11" />
        <rect x="920" y="134" width="76" height="20" rx="10" />
        <rect x="520" y="44" width="110" height="20" rx="10" />
        <rect x="556" y="30" width="64" height="18" rx="9" />
      </g>
      <path
        d="M0 270 L180 160 L300 210 L470 110 L640 200 L820 130 L1000 215 L1180 150 L1440 240 L1440 420 L0 420 Z"
        fill="#b79ce0"
        opacity="0.75"
      />
      <path
        d="M0 330 L220 240 L420 300 L660 215 L900 300 L1140 245 L1440 315 L1440 420 L0 420 Z"
        fill="#8b6fd8"
        opacity="0.85"
      />
      <path d="M0 380 L320 315 L640 365 L960 320 L1440 370 L1440 420 L0 420 Z" fill="#5b4bb0" />
      <g fill="#3a2f7a">
        <rect x="1246" y="252" width="84" height="14" />
        <rect x="1258" y="266" width="60" height="28" />
        <rect x="1240" y="294" width="96" height="14" />
        <rect x="1252" y="308" width="72" height="30" />
        <rect x="1234" y="338" width="108" height="15" />
        <rect x="1248" y="353" width="80" height="34" />
        <path d="M1228 252 L1288 228 L1348 252 Z" />
        <path d="M1222 294 L1288 268 L1354 294 Z" />
        <path d="M1216 338 L1288 310 L1360 338 Z" />
        <rect x="1284" y="206" width="8" height="24" />
        <path d="M1272 208 L1288 194 L1304 208 Z" />
      </g>
      <rect x="0" y="392" width="1440" height="28" fill="url(#scenery-lake)" opacity="0.8" />
      <g fill="#ffe9b8">
        <rect x="1080" y="398" width="70" height="5" rx="2.5" opacity="0.8" />
        <rect x="1096" y="408" width="44" height="4" rx="2" opacity="0.7" />
      </g>
      <g fill="#ffffff" opacity="0.9" fontSize="20">
        <text x="300" y="90">✦</text>
        <text x="760" y="70">✦</text>
        <text x="420" y="150">✦</text>
        <text x="1240" y="110">✦</text>
      </g>
    </svg>
  );
}

function MinimalScenery() {
  return (
    <svg
      className="scenery scenery-minimal"
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 210 L240 130 L480 190 L760 110 L1040 180 L1240 130 L1440 190 L1440 320 L0 320 Z" fill="#dde3d2" />
      <path d="M0 260 L280 190 L560 250 L860 180 L1160 245 L1440 205 L1440 320 L0 320 Z" fill="#c2cdb0" />
      <path d="M0 300 L360 250 L720 295 L1080 255 L1440 295 L1440 320 L0 320 Z" fill="#aebf9d" />
      <g fill="#8fa383" opacity="0.7">
        <circle cx="180" cy="150" r="10" />
        <circle cx="220" cy="170" r="7" />
        <circle cx="1080" cy="140" r="9" />
        <circle cx="1120" cy="165" r="6" />
        <circle cx="1310" cy="150" r="8" />
      </g>
    </svg>
  );
}

export function TimeOfDayBackground() {
  const [band, setBand] = useState<TimeBand>("day");

  useEffect(() => {
    const updateBand = () => setBand(bandForHour(new Date().getHours()));

    updateBand();
    const intervalId = window.setInterval(updateBand, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="time-of-day" data-time={band} aria-hidden="true">
      <PixelScenery />
      <MinimalScenery />
    </div>
  );
}
