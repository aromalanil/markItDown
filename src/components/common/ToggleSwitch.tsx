import type { ChangeEvent } from "react";
import styled from "@emotion/styled";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  ariaLabel: string;
}

/** Accessible flat pill toggle switch styled with theme CSS variables. */
export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
}: ToggleSwitchProps) {
  return (
    <SwitchWrapper>
      <HiddenCheckbox
        type="checkbox"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        checked={checked}
        onChange={onChange}
      />
      <SwitchTrack checked={checked} aria-hidden="true">
        <SwitchThumb checked={checked} />
      </SwitchTrack>
    </SwitchWrapper>
  );
}

const SwitchWrapper = styled.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0.25rem;
  margin: -0.25rem;
`;

const HiddenCheckbox = styled.input`
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  inset: 0;
  margin: 0;
  cursor: pointer;

  &:focus-visible + span {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const SwitchTrack = styled("span", {
  shouldForwardProp: (prop) => prop !== "checked",
})<{ checked: boolean }>`
  position: relative;
  width: 2.375rem;
  height: 1.375rem;
  border-radius: 999px;
  background-color: ${({ checked }) =>
    checked ? "var(--link-color)" : "var(--table-border-color)"};
  border: 1px solid
    ${({ checked }) =>
      checked ? "transparent" : "var(--table-border-color)"};
  transition:
    background-color 180ms ease,
    border-color 180ms ease;
`;

const SwitchThumb = styled("span", {
  shouldForwardProp: (prop) => prop !== "checked",
})<{ checked: boolean }>`
  position: absolute;
  top: 2px;
  left: 2px;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
  transform: ${({ checked }) =>
    checked ? "translateX(1rem)" : "translateX(0)"};
  transition:
    transform 180ms ease,
    background-color 180ms ease;

  .dark & {
    background-color: ${({ checked }) => (checked ? "#16171a" : "#e4e6eb")};
  }
`;
