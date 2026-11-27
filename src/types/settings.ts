
export interface UserSettings {
  darkMode: boolean;
  language: string;
  fontSize: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  darkMode: false,
  language: "en",
  fontSize: 16
};
