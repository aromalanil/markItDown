import type { ChangeEvent } from "react";
import Switch from "@mui/material/Switch";
import { useThemeRhinoState, writeStoredValue } from "../../store/themeStore";
import DarkCodeToggle from "../DarkCodeToggle/DarkCodeToggle";

function DarkModeToggle() {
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
    <>
      <h4>Dark Mode</h4>
      <Switch
        checked={isDarkMode}
        onChange={handleSwitchToggle}
        slotProps={{ input: { "aria-label": "Dark Mode" } }}
      />
      <DarkCodeToggle
        isDarkMode={isCodeDark}
        setDarkMode={handleCodeDarkToggle}
      />
    </>
  );
}

export default DarkModeToggle;
