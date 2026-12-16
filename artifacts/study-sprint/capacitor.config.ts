import type { CapacitorConfig } from '@capacitor/cli';

// Android app: the same standalone web app, built with base "/" into dist/native
// (pnpm run build:native), plus native reminders and a home-screen streak widget.
const config: CapacitorConfig = {
  appId: 'com.mocacad.studysprint',
  appName: 'Study Sprint',
  webDir: 'dist/native',
  // log the web view's console to Android's log, so the automated emulator tour can show errors
  loggingBehavior: 'production',
  android: { allowMixedContent: false },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_notify', iconColor: '#1d8a7e' },
  },
};

export default config;
