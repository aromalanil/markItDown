import {
  useEffect,
  useRef,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
import themeData, { type Theme } from "../../data/theme";
import tickIcon from "../../icons/tick.svg";
import DarkModeToggle from "../DarkModeToggle/DarkModeToggle";

interface ThemeSelectorProps {
  isVisible: boolean;
  setVisible: Dispatch<SetStateAction<boolean>>;
  activeTheme: Theme;
  setActiveTheme: (theme: Theme) => void;
}

const getBackgroundStyle = (backgroundColor: string): CSSProperties => ({
  backgroundColor,
  padding: 0,
});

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
      <button
        type="button"
        onClick={() => handleThemeButtonClick(theme)}
        className="toggle-btn"
        style={getBackgroundStyle(theme.primaryColor)}
        key={theme.name}
        aria-label={`Select ${theme.name} theme`}
        aria-pressed={isSelected}
      >
        {isSelected && (
          <img src={tickIcon} alt={`theme-${theme.name.toLowerCase()}`} />
        )}
      </button>
    );
  });

  return (
    <div
      className="all-theme-wrapper"
      ref={themeSelectorRef}
      style={{ display: isVisible ? "block" : "none" }}
    >
      <h3>Change Theme</h3>
      <div className="theme-btn">{themeButtons}</div>
      <DarkModeToggle />
    </div>
  );
}

export default ThemeSelector;
