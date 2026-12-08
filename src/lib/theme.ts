export const THEMES = ["pixel-kawaii", "minimalist"] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "pixel-kawaii";

export const THEME_LABELS: Record<Theme, string> = {
  "pixel-kawaii": "Pixel-kawaii",
  minimalist: "Minimalist",
};

export const THEME_STORAGE_KEY = "lotus-theme";
export const EFFECTS_STORAGE_KEY = "lotus-effects";

export function isTheme(value: unknown): value is Theme {
  return (
    typeof value === "string" &&
    (THEMES as readonly string[]).includes(value)
  );
}
