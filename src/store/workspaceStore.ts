import createRhinoStore from "react-rhino";
import { MOBILE_BREAKPOINT } from "../hooks/useIsMobile";
import {
  createDefaultWorkspace,
  type WorkspaceState,
} from "../utils/workspace";

export const SIDEBAR_STORAGE_KEY = "markitdown:sidebar";

export const readStoredSidebarOpen = (): boolean => {
  if (typeof window === "undefined") {
    return true;
  }
  const isDesktop = window.innerWidth >= MOBILE_BREAKPOINT;
  if (!isDesktop) {
    return false;
  }
  try {
    const raw = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (raw === null) {
      return true;
    }
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "boolean" ? parsed : true;
  } catch {
    return true;
  }
};

export const writeStoredSidebarOpen = (isOpen: boolean): void => {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(isOpen));
  } catch {
    // Ignore storage quota or restricted context failures
  }
};

/** Resolves effective sidebar state synchronously before mount hydration. */
export const resolveSidebarOpen = (
  sidebarOpen: boolean | null,
  isCompact: boolean
): boolean => {
  if (sidebarOpen !== null) {
    return sidebarOpen;
  }
  return isCompact ? false : readStoredSidebarOpen();
};

export const {
  RhinoProvider: WorkspaceRhinoProvider,
  useRhinoState: useWorkspaceRhinoState,
  useRhinoValue: useWorkspaceRhinoValue,
  useSetRhinoState: useSetWorkspaceRhinoState,
} = createRhinoStore({
  workspace: createDefaultWorkspace() as WorkspaceState,
  sidebarOpen: null as boolean | null,
});
