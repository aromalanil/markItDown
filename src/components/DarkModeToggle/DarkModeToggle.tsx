import type { ChangeEvent } from "react";
import styled from "@emotion/styled";
import { useThemeRhinoState, writeStoredValue } from "../../store/themeStore";
import { ToggleSwitch } from "../common/ToggleSwitch";
import DarkCodeToggle from "../DarkCodeToggle/DarkCodeToggle";

interface DarkModeToggleProps {
  showHints?: boolean;
}

/** Theme appearance switches shared between desktop selector and navigation drawer. */
function DarkModeToggle({ showHints = false }: DarkModeToggleProps) {
  const [isDarkMode, setDarkMode] = useThemeRhinoState("isDarkMode");
  const [isCodeDark, setCodeDark] = useThemeRhinoState("isCodeDark");

  const handleSwitchToggle = (e: ChangeEvent<HTMLInputElement>) => {
    const enabled = e.target.checked;
    writeStoredValue("codeDarkMode", enabled);
    writeStoredValue("isDarkMode", enabled);
    setCodeDark(enabled);
    setDarkMode(enabled);
  };

  const handleCodeDarkToggle = (enabled: boolean) => {
    writeStoredValue("codeDarkMode", enabled);
    setCodeDark(enabled);
  };

  return (
    <ToggleStack>
      <SettingRow>
        <SettingLabel>Dark Mode</SettingLabel>
        <ToggleSwitch
          checked={isDarkMode}
          onChange={handleSwitchToggle}
          ariaLabel="Dark Mode"
        />
      </SettingRow>
      <DarkCodeToggle
        isDarkMode={isCodeDark}
        setDarkMode={handleCodeDarkToggle}
        showHint={showHints}
      />
    </ToggleStack>
  );
}

const ToggleStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

const SettingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 2.75rem;
  gap: 0.75rem;
`;

const SettingLabel = styled.span`
  font-size: 0.9375rem;
  font-weight: 500;
`;

export default DarkModeToggle;
