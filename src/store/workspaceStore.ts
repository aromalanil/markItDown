import createRhinoStore from "react-rhino";
import { isBoolean } from "./themeStore";
import {
  createDefaultWorkspace,
  type WorkspaceState,
} from "../utils/workspace";

export const SIDEBAR_STORAGE_KEY = "markitdown:sidebar";

export const {
  RhinoProvider: WorkspaceRhinoProvider,
  useRhinoState: useWorkspaceRhinoState,
  useRhinoValue: useWorkspaceRhinoValue,
  useSetRhinoState: useSetWorkspaceRhinoState,
} = createRhinoStore(
  {
    workspace: createDefaultWorkspace() as WorkspaceState,
    desktopSidebarOpen: true,
    mobileDrawerOpen: false,
  },
  {
    persist: {
      desktopSidebarOpen: {
        key: SIDEBAR_STORAGE_KEY,
        validate: isBoolean,
      },
    },
  }
);
