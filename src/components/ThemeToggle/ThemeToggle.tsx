import { useState, useEffect } from "react";
import styled from "@emotion/styled";
import ThemeSelector from "../ThemeSelector/ThemeSelector";
import useLocalStorage from "../../hooks/useLocalStorage";
import themeData, { type Theme } from "../../data/theme";
import themeIcon from "../../icons/theme_icon.svg";

const isValidTheme = (value: unknown): value is Theme =>
  Boolean(
    value &&
      typeof value === "object" &&
      "primaryColor" in value &&
      "accentColor" in value &&
      typeof value.primaryColor === "string" &&
      typeof value.accentColor === "string"
  );

const changeTheme = (theme: Theme): void => {
  if (!isValidTheme(theme)) {
    return;
  }
  document.body.style.setProperty("--primary-color", theme.primaryColor);
  document.body.style.setProperty("--accent-color", theme.accentColor);
  document.body.style.setProperty(
    "--link-color",
    theme.linkColor ? theme.linkColor : theme.primaryColor
  );
  if (theme.textColor) {
    document.body.style.setProperty("--nav-section-text-color", theme.textColor);
  }
};

function ThemeToggle() {
  const [activeTheme, setActiveTheme] = useLocalStorage<Theme>(
    "theme",
    themeData[0],
    isValidTheme
  );
  const [dropDownVisible, setDropDownVisible] = useState(false);

  useEffect(() => {
    changeTheme(activeTheme);
  }, [activeTheme]);

  const handleToggleClick = () => {
    setDropDownVisible((currentState) => !currentState);
  };

  return (
    <ThemeToggleWrapper>
      <ThemeIconButton
        type="button"
        onClick={handleToggleClick}
        aria-label="Change theme"
        aria-expanded={dropDownVisible}
      >
        <img src={themeIcon} alt="" />
      </ThemeIconButton>
      <ThemeSelector
        isVisible={dropDownVisible}
        setVisible={setDropDownVisible}
        activeTheme={activeTheme}
        setActiveTheme={setActiveTheme}
      />
    </ThemeToggleWrapper>
  );
}

const ThemeToggleWrapper = styled.div`
  position: relative;
`;

const ThemeIconButton = styled.button`
  background: transparent;
  border: none;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 1rem;
  cursor: pointer;

  img {
    width: 1.9rem;
    transition: filter 100ms linear;

    &:hover {
      filter: brightness(0.9);
    }
  }
`;

export default ThemeToggle;
