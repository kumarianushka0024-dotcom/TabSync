
import { DEFAULT_SETTINGS } from "../types/settings";
import type { UserSettings } from "../types/settings";
const STORAGE_KEY = "tabsync-preferences";

export function loadSettings(): UserSettings {

  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    const parsed = JSON.parse(savedData);

    return {
      darkMode:
        typeof parsed.darkMode === "boolean"
          ? parsed.darkMode
          : DEFAULT_SETTINGS.darkMode,

      language:
        ["en", "hi", "fr", "es"].includes(parsed.language)
          ? parsed.language
          : DEFAULT_SETTINGS.language,

      fontSize:
        typeof parsed.fontSize === "number" &&
        parsed.fontSize >= 12 &&
        parsed.fontSize <= 24
          ? parsed.fontSize
          : DEFAULT_SETTINGS.fontSize
    };

  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(settings)
  );

}
