import { useEffect, type ChangeEvent } from "react";
import Switch from "@mui/material/Switch";
import useLocalStorage from "../../hooks/useLocalStorage";
import DarkCodeToggle from "../DarkCodeToggle/DarkCodeToggle";

const isBoolean = (value: unknown): value is boolean =>
  typeof value === "boolean";

function DarkModeToggle() {
  const [isDarkMode, setDarkMode] = useLocalStorage(
    "isDarkMode",
    false,
    isBoolean
  );
  const [isCodeDark, setCodeDark] = useLocalStorage(
    "codeDarkMode",
    false,
    isBoolean
  );

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    const styleSheet = `/styles/${isCodeDark ? "dark" : "light"}.css`;
    document.getElementById("code-stylesheet")?.setAttribute("href", styleSheet);
  }, [isCodeDark]);

  const handleSwitchToggle = (e: ChangeEvent<HTMLInputElement>) => {
    const newMode = e.target.checked;
    setCodeDark(newMode);
    setDarkMode(newMode);
  };

  return (
    <>
      <h4>Dark Mode</h4>
      <Switch
        checked={isDarkMode}
        onChange={handleSwitchToggle}
        slotProps={{ input: { "aria-label": "Dark Mode" } }}
      />
      <DarkCodeToggle isDarkMode={isCodeDark} setDarkMode={setCodeDark} />
    </>
  );
}

export default DarkModeToggle;
