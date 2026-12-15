import { useState } from "react";
import styled from "@emotion/styled";
import { LuPalette } from "react-icons/lu";
import ThemeSelector from "../ThemeSelector/ThemeSelector";

/** Desktop navbar palette button toggling the ThemeSelector popover. */
function ThemeToggle() {
  const [dropDownVisible, setDropDownVisible] = useState(false);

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
        title="Change theme"
      >
        <LuPalette aria-hidden="true" />
      </ThemeIconButton>
      <ThemeSelector
        isVisible={dropDownVisible}
        setVisible={setDropDownVisible}
      />
    </ThemeToggleWrapper>
  );
}

const ThemeToggleWrapper = styled.div`
  position: relative;
`;

const ThemeIconButton = styled.button`
  background-color: var(--body-color);
  color: var(--muted-text-color);
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  width: 2.125rem;
  height: 2.125rem;
  font-size: 1.05rem;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition:
    color 150ms ease,
    border-color 150ms ease,
    background-color var(--color-transition);

  &:hover {
    color: var(--primary-text-color);
    border-color: var(--muted-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

export default ThemeToggle;
