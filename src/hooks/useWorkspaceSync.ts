import { useEffect, useRef } from "react";
import { useIsMobile } from "./useIsMobile";
import {
  readStoredSidebarOpen,
  resolveSidebarOpen,
  useWorkspaceRhinoState,
  writeStoredSidebarOpen,
} from "../store/workspaceStore";
import { type WorkspaceState } from "../utils/workspace";
import {
  readWorkspaceFromDb,
  writeWorkspaceToDb,
} from "../utils/workspaceDb";

export const WORKSPACE_SAVE_DEBOUNCE_MS = 300;

/** Hydrates and persists multi-file workspace via debounced IndexedDB writes with lifecycle flushes. */
export function useWorkspaceSync(): void {
  const isCompact = useIsMobile();
  const [workspace, setWorkspace] = useWorkspaceRhinoState("workspace");
  const [sidebarOpen, setSidebarOpen] = useWorkspaceRhinoState("sidebarOpen");
  const hydratedRef = useRef(false);
  const previousCompactRef = useRef(isCompact);
  const latestWorkspaceRef = useRef<WorkspaceState>(workspace);
  const hasDirtyChangeRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestWorkspaceRef.current = workspace;
  }, [workspace]);

  // Hydrate workspace asynchronously from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    const mountBaseline = latestWorkspaceRef.current;

    void readWorkspaceFromDb().then((stored) => {
      if (cancelled) {
        return;
      }
      if (latestWorkspaceRef.current !== mountBaseline) {
        hydratedRef.current = true;
        hasDirtyChangeRef.current = false;
        void writeWorkspaceToDb(latestWorkspaceRef.current);
        return;
      }
      if (stored) {
        setWorkspace(stored);
      }
      hydratedRef.current = true;
    });

    return () => {
      cancelled = true;
    };
  }, [setWorkspace]);

  // Debounce IndexedDB writes while typing and flush immediately on background/unload.
  useEffect(() => {
    if (!hydratedRef.current) {
      return;
    }

    hasDirtyChangeRef.current = true;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      hasDirtyChangeRef.current = false;
      void writeWorkspaceToDb(latestWorkspaceRef.current);
    }, WORKSPACE_SAVE_DEBOUNCE_MS);
  }, [workspace]);

  useEffect(() => {
    const flushPendingSave = () => {
      if (!hydratedRef.current || !hasDirtyChangeRef.current) {
        return;
      }
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      hasDirtyChangeRef.current = false;
      void writeWorkspaceToDb(latestWorkspaceRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushPendingSave();
      }
    };

    window.addEventListener("pagehide", flushPendingSave);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", flushPendingSave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      flushPendingSave();
    };
  }, []);

  useEffect(() => {
    if (previousCompactRef.current === isCompact) {
      return;
    }
    previousCompactRef.current = isCompact;
    setSidebarOpen(isCompact ? false : readStoredSidebarOpen());
  }, [isCompact, setSidebarOpen]);

  useEffect(() => {
    if (!isCompact && sidebarOpen !== null) {
      writeStoredSidebarOpen(resolveSidebarOpen(sidebarOpen, false));
    }
  }, [isCompact, sidebarOpen]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {
        // Best-effort persistence hint
      });
    }
  }, []);
}
