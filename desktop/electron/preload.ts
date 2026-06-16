import { contextBridge } from 'electron';

// Minimal, safe bridge exposed to the renderer.
contextBridge.exposeInMainWorld('fuchs', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  },
});
