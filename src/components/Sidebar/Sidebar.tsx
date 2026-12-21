import styled from "@emotion/styled";
import Drawer from "@mui/material/Drawer";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useStableViewportHeight } from "../../hooks/useStableViewportHeight";
import {
  useWorkspaceRhinoState,
  useWorkspaceRhinoValue,
} from "../../store/workspaceStore";
import { SidebarContent } from "./SidebarContent";

/** Unified workspace sidebar: slide-over drawer below 900px, collapsible docked rail on desktop. */
function Sidebar() {
  const isCompact = useIsMobile();
  const stableViewportHeight = useStableViewportHeight(isCompact);
  const desktopSidebarOpen = useWorkspaceRhinoValue("desktopSidebarOpen");
  const [mobileDrawerOpen, setMobileDrawerOpen] =
    useWorkspaceRhinoState("mobileDrawerOpen");

  if (isCompact) {
    return (
      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: "min(84vw, 320px)",
              backgroundColor: "var(--body-accent-color)",
              color: "var(--primary-text-color)",
              backgroundImage: "none",
              display: "flex",
              flexDirection: "column",
              paddingBottom: "env(safe-area-inset-bottom)",
            },
          },
        }}
      >
        <SidebarContent
          showDrawerHeader={true}
          stableViewportHeight={stableViewportHeight}
          onRequestClose={() => setMobileDrawerOpen(false)}
        />
      </Drawer>
    );
  }

  return (
    <DockedAside
      isOpen={desktopSidebarOpen}
      aria-label="Workspace sidebar"
      aria-hidden={!desktopSidebarOpen}
      inert={!desktopSidebarOpen}
    >
      <DockedInner>
        <SidebarContent showDrawerHeader={false} />
      </DockedInner>
    </DockedAside>
  );
}

const DockedAside = styled("aside", {
  shouldForwardProp: (prop) => prop !== "isOpen",
})<{ isOpen: boolean }>`
  width: ${({ isOpen }) => (isOpen ? "17rem" : "0")};
  flex-shrink: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  border-right: ${({ isOpen }) =>
    isOpen ? "1px solid var(--table-border-color)" : "none"};
  transition:
    width 180ms ease,
    border-color var(--color-transition);
`;

const DockedInner = styled.div`
  width: 17rem;
  height: 100%;
`;

export default Sidebar;
