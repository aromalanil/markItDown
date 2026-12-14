import {
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import styled from "@emotion/styled";
import DarkModeToggle from "../DarkModeToggle/DarkModeToggle";
import ThemeSwatches from "./ThemeSwatches";

interface ThemeSelectorProps {
  isVisible: boolean;
  setVisible: Dispatch<SetStateAction<boolean>>;
}

/** Desktop theme & appearance dropdown popover. */
function ThemeSelector({ isVisible, setVisible }: ThemeSelectorProps) {
  const themeSelectorRef = useRef<HTMLDivElement>(null);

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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVisible(false);
      }
    };

    document.addEventListener("click", hideDropDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", hideDropDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isVisible, setVisible]);

  return (
    <DropdownWrapper ref={themeSelectorRef} isVisible={isVisible}>
      <SelectorHeading>Change Theme</SelectorHeading>
      <SwatchesSection>
        <ThemeSwatches />
      </SwatchesSection>
      <DarkModeToggle />
    </DropdownWrapper>
  );
}

const DropdownWrapper = styled("div", {
  shouldForwardProp: (prop) => prop !== "isVisible",
})<{ isVisible: boolean }>`
  display: ${({ isVisible }) => (isVisible ? "block" : "none")};
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  width: 16.5rem;
  background-color: var(--body-color);
  color: var(--primary-text-color);
  transition:
    background-color var(--color-transition),
    color var(--color-transition),
    border-color var(--color-transition);
  border: 1px solid var(--table-border-color);
  padding: 1rem 1.25rem 1.15rem;
  border-radius: 8px;
  z-index: 999;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
`;

const SelectorHeading = styled.h3`
  margin: 0 0 0.9rem;
  padding-bottom: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  border-bottom: 1px solid var(--body-accent-color);
`;

const SwatchesSection = styled.div`
  margin-bottom: 0.75rem;
`;

export default ThemeSelector;
