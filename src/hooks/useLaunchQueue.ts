import { useEffect } from "react";
import { useSetWorkspaceRhinoState } from "../store/workspaceStore";
import { importFilesInWorkspace } from "../utils/workspace";

/** Handles files opened from the OS via the PWA File Handling API (launchQueue). */
export function useLaunchQueue(): void {
  const setWorkspace = useSetWorkspaceRhinoState("workspace");

  useEffect(() => {
    const launchQueue = window.launchQueue;
    if (!launchQueue) {
      return;
    }

    launchQueue.setConsumer((launchParams) => {
      const handles = launchParams.files;
      if (!handles || handles.length === 0) {
        return;
      }

      void Promise.all(
        handles.map(async (handle) => {
          const file = await handle.getFile();
          const content = await file.text();
          return { name: file.name, content };
        })
      )
        .then((imported) => {
          if (imported.length === 0) {
            return;
          }
          setWorkspace((prev) => importFilesInWorkspace(prev, imported, null));
        })
        .catch(() => {
          // Ignore unreadable external launch handles
        });
    });
  }, [setWorkspace]);
}
