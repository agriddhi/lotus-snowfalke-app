import { DEFAULT_THEME, type Theme } from "./theme";

export const LOCAL_PREFERENCES_EXPORT_KIND = "lotus-local-preferences";
export const LOCAL_PREFERENCES_EXPORT_VERSION = 1;
export const LOCAL_PREFERENCES_EXPORT_FILENAME = "lotus-local-preferences.json";

export type LocalPreferencesExport = {
  kind: typeof LOCAL_PREFERENCES_EXPORT_KIND;
  version: typeof LOCAL_PREFERENCES_EXPORT_VERSION;
  exportedAt: string;
  preferences: {
    theme: Theme;
    effectsEnabled: boolean;
  };
};

export function createLocalPreferencesExport(
  theme: Theme,
  effectsEnabled: boolean,
  exportedAt: string = new Date().toISOString(),
): LocalPreferencesExport {
  return {
    kind: LOCAL_PREFERENCES_EXPORT_KIND,
    version: LOCAL_PREFERENCES_EXPORT_VERSION,
    exportedAt,
    preferences: {
      theme,
      effectsEnabled,
    },
  };
}

export function serializeLocalPreferencesExport(
  value: LocalPreferencesExport,
): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function resetLocalPreferencesDefaults() {
  return {
    theme: DEFAULT_THEME,
    effectsEnabled: true,
  };
}
