import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { Toast } from "./Toast";

/** Prompts the user to reload when a new service worker version is ready. */
export function PwaUpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(
    null
  );

  useEffect(() => {
    const updateSw = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true);
      },
    });
    if (typeof updateSw === "function") {
      updateSwRef.current = updateSw;
    }
  }, []);

  const handleReload = () => {
    void updateSwRef.current?.(true);
  };

  const handleClose = () => {
    setNeedRefresh(false);
  };

  return (
    <Toast
      open={needRefresh}
      message="A new version of markItDown is available."
      onClose={handleClose}
      autoHideDuration={0}
      tone="info"
      actionLabel="Reload"
      onAction={handleReload}
    />
  );
}
