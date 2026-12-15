/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface LaunchFileHandle {
  getFile: () => Promise<File>;
}

interface LaunchParams {
  files?: ReadonlyArray<LaunchFileHandle>;
}

interface LaunchQueue {
  setConsumer: (consumer: (launchParams: LaunchParams) => void) => void;
}

interface Window {
  launchQueue?: LaunchQueue;
}
