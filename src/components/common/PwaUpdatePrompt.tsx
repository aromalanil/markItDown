import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";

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
    <Snackbar
      open={needRefresh}
      onClose={handleClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert
        severity="info"
        variant="filled"
        onClose={handleClose}
        action={
          <Button color="inherit" size="small" onClick={handleReload}>
            Reload
          </Button>
        }
      >
        A new version of markItDown is available.
      </Alert>
    </Snackbar>
  );
}
