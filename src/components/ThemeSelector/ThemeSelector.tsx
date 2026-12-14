import {
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import styled from "@emotion/styled";
import themeData, { type Theme } from "../../data/theme";
import tickIcon from "../../icons/tick.svg";
import DarkModeToggle from "../DarkModeToggle/DarkModeToggle";

interface ThemeSelectorProps {
  isVisible: boolean;
  setVisible: Dispatch<SetStateAction<boolean>>;
  activeTheme: Theme;
  setActiveTheme: (theme: Theme) => void;
}

function ThemeSelector({
  isVisible,
  setVisible,
  activeTheme,
  setActiveTheme,
}: ThemeSelectorProps) {
  const themeSelectorRef = useRef<HTMLDivElement>(null);

  const handleThemeButtonClick = (theme: Theme) => {
    setActiveTheme(theme);
  };

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const hideDropDown = (e: MouseEvent) => {
      const target = e.target;
      if (
        themeSelectorRef.current &&
        target instanceof Node &&
        !themeSelectorRef.current.parentElement?.contains(target) &&
        !themeSelectorRef.current.contains(target)
      ) {
        setVisible(false);
      }
    };

    document.addEventListener("click", hideDropDown);
    return () => {
      document.removeEventListener("click", hideDropDown);
    };
  }, [isVisible, setVisible]);

  const themeButtons = themeData.map((theme) => {
    const isSelected = theme.name === activeTheme.name;
    return (
      <SwatchButton
        type="button"
        onClick={() => handleThemeButtonClick(theme)}
        swatchColor={theme.primaryColor}
        key={theme.name}
        aria-label={`Select ${theme.name} theme`}
        aria-pressed={isSelected}
      >
        {isSelected && (
          <img src={tickIcon} alt={`theme-${theme.name.toLowerCase()}`} />
        )}
      </SwatchButton>
    );
  });

  return (
    <DropdownWrapper ref={themeSelectorRef} isVisible={isVisible}>
      <h3>Change Theme</h3>
      <ThemeGrid>{themeButtons}</ThemeGrid>
      <DarkModeToggle />
    </DropdownWrapper>
  );
}

const DropdownWrapper = styled("div", {
  shouldForwardProp: (prop) => prop !== "isVisible",
})<{ isVisible: boolean }>`
  display: ${({ isVisible }) => (isVisible ? "block" : "none")};
  position: absolute;
  right: -2.5rem;
  top: 2.2rem;
  width: 15.625rem;
  background-color: var(--primary-color);
  transition:
    background-color var(--color-transition),
    border var(--color-transition);
  border: 0.1rem solid var(--accent-color);
  padding: 1rem 1.5rem 1.5rem;
  border-radius: 0.6rem;
  z-index: 999;
  box-shadow: 0px 0px 14px 5px rgba(0, 0, 0, 0.17);

  h3 {
    margin: 0.5rem 0 1rem;
    padding-bottom: 1rem;
    border-bottom: 0.1rem solid var(--accent-color);
  }

  h4 {
    margin-bottom: 0;
  }
`;

const ThemeGrid = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
`;

const SwatchButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "swatchColor",
})<{ swatchColor: string }>`
  background-color: ${({ swatchColor }) => swatchColor};
  cursor: pointer;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: 0.15rem solid white;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 50%;
  }

  &:hover {
    filter: brightness(1.1);
  }
`;

export default ThemeSelector;
