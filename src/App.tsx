import { ThemeRhinoProvider } from "./store/themeStore";
import { useThemeSync } from "./hooks/useThemeSync";
import NavBar from "./components/NavBar/NavBar";
import WorkArea from "./components/WorkArea/WorkArea";
import { PwaUpdatePrompt } from "./components/common/PwaUpdatePrompt";
import "./styles/global.css";

function AppContent() {
  useThemeSync();

  return (
    <>
      <NavBar />
      <WorkArea />
      <PwaUpdatePrompt />
    </>
  );
}

function App() {
  return (
    <ThemeRhinoProvider>
      <AppContent />
    </ThemeRhinoProvider>
  );
}

export default App;
