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

export const {
  RhinoProvider: ThemeRhinoProvider,
  useRhinoState: useThemeRhinoState,
  useRhinoValue: useThemeRhinoValue,
  useSetRhinoState: useSetThemeRhinoState,
} = createRhinoStore(
  {
    activeTheme: themeData[0] as Theme,
    isDarkMode: false,
    isCodeDark: false,
  },
  {
    persist: {
      activeTheme: {
        key: "theme",
        validate: isValidTheme,
        normalize: (value) => resolveThemePreset(value as Theme),
      },
      isDarkMode: {
        validate: isBoolean,
      },
      isCodeDark: {
        key: "codeDarkMode",
        validate: isBoolean,
      },
    },
  }
);
