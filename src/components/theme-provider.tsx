"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME,
  EFFECTS_STORAGE_KEY,
  isTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/lib/theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  effectsEnabled: boolean;
  setEffectsEnabled: (enabled: boolean) => void;
  resetAppearance: () => void;
  systemReducedMotion: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): Theme {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(storedTheme) ? storedTheme : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function readStoredEffects(): boolean {
  try {
    return window.localStorage.getItem(EFFECTS_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
  const [effectsEnabled, setEffectsEnabledState] = useState(true);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => setSystemReducedMotion(reducedMotion.matches);

    reducedMotion.addEventListener("change", handleMotionChange);

    // Read browser-only preferences after hydration, then subscribe for changes.
    queueMicrotask(() => {
      if (cancelled) {
        return;
      }

      setThemeState(readStoredTheme());
      setEffectsEnabledState(readStoredEffects());
      handleMotionChange();
      setMounted(true);
    });

    return () => {
      cancelled = true;
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Theme remains usable for this session if storage is unavailable.
    }
  }, [mounted, theme]);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    document.documentElement.dataset.effects = effectsEnabled ? "on" : "off";
    try {
      window.localStorage.setItem(EFFECTS_STORAGE_KEY, effectsEnabled ? "on" : "off");
    } catch {
      // Effects remain usable for this session if storage is unavailable.
    }
  }, [effectsEnabled, mounted]);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
  }, []);

  const setEffectsEnabled = useCallback((enabled: boolean) => {
    setEffectsEnabledState(enabled);
  }, []);

  const resetAppearance = useCallback(() => {
    setThemeState(DEFAULT_THEME);
    setEffectsEnabledState(true);

    document.documentElement.dataset.theme = DEFAULT_THEME;
    document.documentElement.dataset.effects = "on";

    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
      window.localStorage.removeItem(EFFECTS_STORAGE_KEY);
    } catch {
      // Reset remains effective for this session if storage is unavailable.
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      effectsEnabled,
      setEffectsEnabled,
      resetAppearance,
      systemReducedMotion,
    }),
    [
      effectsEnabled,
      resetAppearance,
      setEffectsEnabled,
      setTheme,
      systemReducedMotion,
      theme,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
