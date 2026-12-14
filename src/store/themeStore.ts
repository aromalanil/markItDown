import createRhinoStore from "react-rhino";
import themeData, { type Theme } from "../data/theme";

export const isValidTheme = (value: unknown): value is Theme =>
  Boolean(
    value &&
      typeof value === "object" &&
      "primaryColor" in value &&
      "accentColor" in value &&
      typeof value.primaryColor === "string" &&
      typeof value.accentColor === "string"
  );

export const isBoolean = (value: unknown): value is boolean =>
  typeof value === "boolean";

export const resolveThemePreset = (theme: Theme): Theme => {
  const preset = themeData.find((item) => item.name === theme.name);
  return preset ?? theme;
};

export const readStoredValue = <T,>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T
): T => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const writeStoredValue = <T,>(key: string, value: T): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(error);
  }
};

export const {
  RhinoProvider: ThemeRhinoProvider,
  useRhinoState: useThemeRhinoState,
  useRhinoValue: useThemeRhinoValue,
  useSetRhinoState: useSetThemeRhinoState,
} = createRhinoStore({
  activeTheme: themeData[0] as Theme,
  isDarkMode: false,
  isCodeDark: false,
});
