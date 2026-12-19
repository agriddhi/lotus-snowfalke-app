"use client";

import type { PetAnimation } from "@/lib/pet";

/**
 * Original pixel-art cat for the Pet Sanctuary (asset A-011).
 * Rendered from a 20x18 pixel map (one <rect> per cell) plus
 * outfit/accessory overlays in the same pixel grid. Eye variants
 * follow the animation state: open (blinking via CSS in idle),
 * happy arcs, or closed for sleep. Motion itself is CSS in
 * globals.css (.pet-anim--*) and is gated by theme/effects and
 * prefers-reduced-motion, so the cat is calm when motion is off.
 */

const OUTLINE = "#46304a";
const FUR = "#ffffff";
const PINK = "#f9c5d5";

const COLORS: Record<string, string> = {
  K: OUTLINE,
  W: FUR,
  P: PINK,
  N: "#f28bab",
  B: "#f9c5d5",
};

/** 20 cols x 18 rows. K outline, W fur, P inner ear, N nose, B blush. */
const MAP: readonly string[] = [
  "KK................KK",
  "KPK..............KPK",
  "KWWK............KWWK",
  ".KWWK.KKKKKKKK.KWWK.",
  "..KWWWWWWWWWWWWK..",
  ".KWWWWWWWWWWWWWWK.",
  ".KWWWWWWWWWWWWWWK.",
  ".KWWWWWWWNNWWWWWWK.",
  ".KWWWWWWKWWKWWWWWWK.",
  ".KWBBWWWWWWWWWWBBWK.",
  ".KWWWWWWWWWWWWWWK.",
  "....KKWWWWWWWWKK....",
  "...KWWWWWWWWWWWWK.",
  "...KWWWWWWWWWWWWK.",
  "...KWWWWWWWWWWWWK.",
  "...KWWWWWKKWWWWWWK.",
  "..KWWWWWWWWWWWWK..",
  "..KWWWWWWWWWWWWK..",
];

function px(x: number, y: number, w: number, h: number, fill: string, key: string) {
  return <rect key={key} x={x * 10} y={y * 10} width={w * 10} height={h * 10} fill={fill} />;
}

export function PixelCat({
  animation,
  outfitId = "none",
  equipped = [],
}: {
  animation: PetAnimation;
  outfitId?: string;
  equipped?: string[];
}) {
  const cells: Array<{ x: number; y: number; fill: string; key: string }> = [];
  MAP.forEach((row, y) => {
    row.split("").forEach((char, x) => {
      const fill = COLORS[char];
      if (fill) cells.push({ x, y, fill, key: `${x}-${y}` });
    });
  });

  return (
    <svg
      viewBox="0 0 210 180"
      className="pixel-cat-art"
      role="img"
      aria-label="Your Lotus pet, an original pixel-art cat"
    >
      {/* tail curling up on the sanctuary floor */}
      <rect x="178" y="122" width="22" height="9" fill={FUR} />
      <rect x="192" y="110" width="9" height="12" fill={OUTLINE} />
      <rect x="192" y="110" width="9" height="5" fill={FUR} />

      {cells.map((cell) => (
        <rect
          key={cell.key}
          x={cell.x * 10}
          y={cell.y * 10}
          width="10"
          height="10"
          fill={cell.fill}
          opacity={cell.fill === PINK ? 0.9 : 1}
        />
      ))}

      {/* whiskers */}
      {px(0, 8, 3, 1, OUTLINE, "whisker-l1")}
      {px(17, 8, 3, 1, OUTLINE, "whisker-r1")}
      {px(0, 9, 2, 1, OUTLINE, "whisker-l2")}
      {px(18, 9, 2, 1, OUTLINE, "whisker-r2")}

      {/* eyes by animation */}
      {animation === "sleep" ? (
        <g>
          {px(5, 7, 2, 1, OUTLINE, "eye-closed-l")}
          {px(12, 7, 2, 1, OUTLINE, "eye-closed-r")}
        </g>
      ) : animation === "happy" ? (
        <g>
          {px(5, 6, 2, 1, OUTLINE, "eye-happy-l")}
          {px(12, 6, 2, 1, OUTLINE, "eye-happy-r")}
          {px(5, 5, 1, 1, OUTLINE, "eye-happy-l2")}
          {px(13, 5, 1, 1, OUTLINE, "eye-happy-r2")}
        </g>
      ) : (
        <g className="pet-eyes">
          {px(5, 6, 2, 2, OUTLINE, "eye-open-l")}
          {px(12, 6, 2, 2, OUTLINE, "eye-open-r")}
        </g>
      )}

      {/* outfits (pixel overlays over the torso rows) */}
      {outfitId === "spring-sweater" ? (
        <g>
          <rect x="35" y="110" width="150" height="60" fill="#f6a5c0" />
          <rect x="35" y="128" width="150" height="8" fill="#e86a9c" />
          <rect x="35" y="152" width="150" height="8" fill="#e86a9c" />
          <rect x="90" y="150" width="20" height="10" fill={OUTLINE} />
        </g>
      ) : null}
      {outfitId === "star-hoodie" ? (
        <g>
          <rect x="15" y="95" width="45" height="25" fill="#b9a7e8" />
          <rect x="140" y="95" width="45" height="25" fill="#b9a7e8" />
          <rect x="35" y="110" width="150" height="60" fill="#cdbcF2" />
          <rect x="95" y="132" width="24" height="7" fill="#ffd94d" />
          <rect x="103" y="125" width="8" height="21" fill="#ffd94d" />
          <rect x="90" y="150" width="20" height="10" fill={OUTLINE} />
        </g>
      ) : null}
      {outfitId === "rain-poncho" ? (
        <g fill="#ffd94d">
          <rect x="15" y="95" width="25" height="25" />
          <rect x="160" y="95" width="25" height="25" />
          <rect x="45" y="110" width="130" height="10" />
          <rect x="35" y="120" width="150" height="10" />
          <rect x="25" y="130" width="170" height="10" />
          <rect x="25" y="140" width="170" height="10" />
          <rect x="35" y="150" width="150" height="10" />
          <rect x="45" y="160" width="130" height="10" />
        </g>
      ) : null}

      {/* accessories (pixel overlays) */}
      {equipped.includes("bow") ? (
        <g>
          <rect x="138" y="24" width="20" height="14" fill="#f28bab" />
          <rect x="164" y="20" width="16" height="20" fill="#f28bab" />
          <rect x="156" y="27" width="10" height="10" fill="#e86a9c" />
        </g>
      ) : null}
      {equipped.includes("star-clip") ? (
        <g fill="#ffd94d">
          <rect x="26" y="14" width="10" height="10" />
          <rect x="16" y="24" width="30" height="9" />
          <rect x="26" y="33" width="10" height="9" />
        </g>
      ) : null}
      {equipped.includes("crown") ? (
        <g>
          <rect x="82" y="2" width="11" height="12" fill="#ffce54" />
          <rect x="104" y="2" width="11" height="12" fill="#ffce54" />
          <rect x="127" y="2" width="11" height="12" fill="#ffce54" />
          <rect x="82" y="12" width="56" height="13" fill="#ffce54" />
          <rect x="94" y="16" width="8" height="6" fill="#f28bab" />
          <rect x="116" y="16" width="8" height="6" fill="#7ec8f7" />
        </g>
      ) : null}
      {equipped.includes("scarf") ? (
        <g>
          <rect x="45" y="104" width="130" height="12" fill="#f28bab" />
          <rect x="148" y="114" width="15" height="30" fill="#e86a9c" />
        </g>
      ) : null}
    </svg>
  );
}
