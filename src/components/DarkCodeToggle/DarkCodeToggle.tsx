import type { ChangeEvent } from "react";
import styled from "@emotion/styled";
import { ToggleSwitch } from "../common/ToggleSwitch";

interface DarkCodeToggleProps {
  isDarkMode: boolean;
  setDarkMode: (value: boolean) => void;
  showHint?: boolean;
}

/** Toggle row for syntax-highlighted code block dark/light stylesheet. */
function DarkCodeToggle({
  isDarkMode,
  setDarkMode,
  showHint = false,
}: DarkCodeToggleProps) {
  const handleSwitchToggle = (e: ChangeEvent<HTMLInputElement>) => {
    setDarkMode(e.target.checked);
  };

  return (
    <SettingRow>
      <SettingText>
        <SettingLabel>Code Dark Mode</SettingLabel>
        {showHint && (
          <SettingHint>Dark syntax theme for code blocks</SettingHint>
        )}
      </SettingText>
      <ToggleSwitch
        checked={isDarkMode}
        onChange={handleSwitchToggle}
        ariaLabel="Code Dark Mode"
      />
    </SettingRow>
  );
}

const SettingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 2.75rem;
  gap: 0.75rem;
`;

const SettingText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

const SettingLabel = styled.span`
  font-size: 0.9375rem;
  font-weight: 500;
`;

const SettingHint = styled.span`
  font-size: 0.75rem;
  color: var(--muted-text-color);
`;

export default DarkCodeToggle;
