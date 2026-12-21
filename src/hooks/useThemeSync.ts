import { useEffect } from "react";
import { type Theme } from "../data/theme";
import {
  isValidTheme,
  resolveThemePreset,
  useThemeRhinoValue,
} from "../store/themeStore";

const applyThemeVariables = (theme: Theme, isDarkMode: boolean): void => {
  if (!isValidTheme(theme)) {
    return;
  }
  const resolved = resolveThemePreset(theme);
  const lightLink = resolved.linkColor ?? resolved.primaryColor;
  const linkColor = isDarkMode
    ? (resolved.darkLinkColor ?? lightLink)
    : lightLink;

  document.body.style.setProperty("--primary-color", resolved.primaryColor);
  document.body.style.setProperty("--accent-color", resolved.accentColor);
  document.body.style.setProperty("--link-color", linkColor);
  if (resolved.textColor) {
    document.body.style.setProperty(
      "--nav-section-text-color",
      resolved.textColor
    );
  }

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", resolved.primaryColor);
};

/** Syncs DOM classes, CSS variables, and code stylesheet with react-rhino's persisted theme state. */
export function useThemeSync(): void {
  const activeTheme = useThemeRhinoValue("activeTheme");
  const isDarkMode = useThemeRhinoValue("isDarkMode");
  const isCodeDark = useThemeRhinoValue("isCodeDark");

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
    applyThemeVariables(activeTheme, isDarkMode);
  }, [activeTheme, isDarkMode]);

  useEffect(() => {
    const styleSheet = `/styles/${isCodeDark ? "dark" : "light"}.css`;
    const currentLink = document.getElementById("code-stylesheet");
    if (!currentLink) {
      return;
    }

    if (currentLink.getAttribute("href") === styleSheet) {
      return;
    }

    // Keep the previous stylesheet active until the replacement loads to prevent a code-block flash.
    currentLink.removeAttribute("id");
    const nextLink = document.createElement("link");
    nextLink.id = "code-stylesheet";
    nextLink.rel = "stylesheet";
    nextLink.href = styleSheet;

    let cleanedUp = false;
    const removePrevious = () => {
      if (cleanedUp) {
        return;
      }
      cleanedUp = true;
      currentLink.remove();
    };

    nextLink.addEventListener("load", removePrevious, { once: true });
    nextLink.addEventListener("error", removePrevious, { once: true });
    const fallbackTimer = window.setTimeout(removePrevious, 500);

    currentLink.insertAdjacentElement("afterend", nextLink);

    return () => {
      window.clearTimeout(fallbackTimer);
      removePrevious();
    };
  }, [isCodeDark]);
}
