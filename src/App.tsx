import styled from "@emotion/styled";
import { ThemeRhinoProvider } from "./store/themeStore";
import { WorkspaceRhinoProvider } from "./store/workspaceStore";
import { useThemeSync } from "./hooks/useThemeSync";
import { useWorkspaceSync } from "./hooks/useWorkspaceSync";
import { useLaunchQueue } from "./hooks/useLaunchQueue";
import NavBar from "./components/NavBar/NavBar";
import Sidebar from "./components/Sidebar/Sidebar";
import WorkArea from "./components/WorkArea/WorkArea";
import { PwaUpdatePrompt } from "./components/common/PwaUpdatePrompt";
import "./styles/global.css";

function AppContent() {
  useThemeSync();
  useWorkspaceSync();
  useLaunchQueue();

  return (
    <AppShell>
      <NavBar />
      <WorkspaceFrame>
        <Sidebar />
        <WorkArea />
      </WorkspaceFrame>
      <PwaUpdatePrompt />
    </AppShell>
  );
}

function App() {
  return (
    <ThemeRhinoProvider>
      <WorkspaceRhinoProvider>
        <AppContent />
      </WorkspaceRhinoProvider>
    </ThemeRhinoProvider>
  );
}

const AppShell = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  width: 100%;
  overflow: hidden;
`;

const WorkspaceFrame = styled.div`
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  align-items: stretch;
  overflow: hidden;
`;

export default App;
