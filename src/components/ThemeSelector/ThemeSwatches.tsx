import styled from "@emotion/styled";
import themeData, { type Theme } from "../../data/theme";
import tickIcon from "../../icons/tick.svg";
import {
  resolveThemePreset,
  useThemeRhinoState,
  writeStoredValue,
} from "../../store/themeStore";

/** Accent color swatch grid shared by desktop popover and navigation drawer. */
function ThemeSwatches() {
  const [activeTheme, setActiveTheme] = useThemeRhinoState("activeTheme");

  const handleSelectTheme = (theme: Theme) => {
    const resolved = resolveThemePreset(theme);
    writeStoredValue("theme", resolved);
    setActiveTheme(resolved);
  };

  return (
    <ThemeGrid>
      {themeData.map((theme) => {
        const isSelected = theme.name === activeTheme.name;
        return (
          <SwatchButton
            type="button"
            onClick={() => handleSelectTheme(theme)}
            swatchColor={theme.primaryColor}
            isSelected={isSelected}
            key={theme.name}
            aria-label={`Select ${theme.name} theme`}
            aria-pressed={isSelected}
          >
            {isSelected && (
              <TickImage src={tickIcon} alt={`theme-${theme.name.toLowerCase()}`} />
            )}
          </SwatchButton>
        );
      })}
    </ThemeGrid>
  );
}

const ThemeGrid = styled.div`
  display: flex;
  gap: 0.4375rem;
  align-items: center;
  flex-wrap: wrap;
`;

const SwatchButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "swatchColor" && prop !== "isSelected",
})<{ swatchColor: string; isSelected: boolean }>`
  background-color: ${({ swatchColor }) => swatchColor};
  cursor: pointer;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  border: 2px solid var(--body-color);
  box-shadow: ${({ isSelected }) =>
    isSelected
      ? "0 0 0 2px var(--link-color)"
      : "inset 0 0 0 1px rgba(0, 0, 0, 0.14)"};
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    filter 150ms ease,
    box-shadow 150ms ease;

  .dark & {
    box-shadow: ${({ isSelected }) =>
      isSelected
        ? "0 0 0 2px var(--link-color)"
        : "inset 0 0 0 1px rgba(255, 255, 255, 0.2)"};
  }

  &:hover {
    filter: brightness(1.08);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 3px;
  }

  @media screen and (max-width: 899.95px) {
    width: 2.75rem;
    height: 2.75rem;
  }
`;

const TickImage = styled.img`
  width: 48%;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));
`;

export default ThemeSwatches;
