import type { ChangeEvent } from "react";
import Switch from "@mui/material/Switch";

interface DarkCodeToggleProps {
  isDarkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

function DarkCodeToggle({ isDarkMode, setDarkMode }: DarkCodeToggleProps) {
  const handleSwitchToggle = (e: ChangeEvent<HTMLInputElement>) => {
    setDarkMode(e.target.checked);
  };

  return (
    <>
      <h4>Code Dark Mode</h4>
      <Switch
        checked={isDarkMode}
        onChange={handleSwitchToggle}
        slotProps={{ input: { "aria-label": "Code Dark Mode" } }}
      />
    </>
  );
}

export default DarkCodeToggle;
