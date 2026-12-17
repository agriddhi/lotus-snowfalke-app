"use client";

import { THEME_LABELS, THEMES } from "@/lib/theme";
import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const {
    theme,
    setTheme,
    effectsEnabled,
    setEffectsEnabled,
    systemReducedMotion,
  } = useTheme();

  return (
    <div className="appearance-controls" aria-label="Appearance">
      <fieldset className="theme-picker">
        <legend>Theme</legend>
        <div className="theme-options segmented-control">
          {THEMES.map((themeName) => (
            <button
              key={themeName}
              type="button"
              aria-pressed={theme === themeName}
              onClick={() => setTheme(themeName)}
            >
              {THEME_LABELS[themeName]}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        className="effects-toggle"
        type="button"
        aria-pressed={effectsEnabled}
        onClick={() => setEffectsEnabled(!effectsEnabled)}
      >
        Animation effects {effectsEnabled ? "on" : "off"}
      </button>

      <p className="motion-note">
        {systemReducedMotion
          ? "Your system requests reduced motion; non-essential animation is disabled."
          : "System reduced-motion preferences are also respected."}
      </p>
    </div>
  );
}
