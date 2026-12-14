import { useState } from "react";
import styled from "@emotion/styled";
import ThemeSelector from "../ThemeSelector/ThemeSelector";
import {
  resolveThemePreset,
  useThemeRhinoState,
  writeStoredValue,
} from "../../store/themeStore";
import type { Theme } from "../../data/theme";
import themeIcon from "../../icons/theme_icon.svg";

function ThemeToggle() {
  const [activeTheme, setActiveTheme] = useThemeRhinoState("activeTheme");
  const [dropDownVisible, setDropDownVisible] = useState(false);

  const handleSelectTheme = (theme: Theme) => {
    const resolved = resolveThemePreset(theme);
    writeStoredValue("theme", resolved);
    setActiveTheme(resolved);
  };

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
        setActiveTheme={handleSelectTheme}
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
