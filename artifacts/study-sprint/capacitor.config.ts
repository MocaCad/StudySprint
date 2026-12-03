import type { CapacitorConfig } from '@capacitor/cli';

// Optional: wrap the built web app as an Android/iOS app with Capacitor.
// Requires `@capacitor/cli` and `@capacitor/core` to be installed, and the API server
// to be deployed somewhere the device can reach (set it with setBaseUrl in main.tsx).
const config: CapacitorConfig = {
  appId: 'com.studysprint.app',
  appName: 'Study Sprint',
  webDir: 'dist/public',
};

export default config;
