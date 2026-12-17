import type { CapacitorConfig } from '@capacitor/cli';

// Android app: the same standalone web app, built with base "/" into dist/native
// (pnpm run build:native), plus native reminders and a home-screen streak widget.
const config: CapacitorConfig = {
  appId: 'com.mocacad.studysprint',
  appName: 'Study Sprint',
  webDir: 'dist/native',
  // log the web view's console to Android's log, so the automated emulator tour can show errors
  loggingBehavior: 'production',
  // dark behind the web view while it starts, matching the launch screen
  backgroundColor: '#0b0b0d',
  android: { allowMixedContent: false, backgroundColor: '#0b0b0d' },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_notify', iconColor: '#1d8a7e' },
    StatusBar: { overlaysWebView: false, style: 'DARK', backgroundColor: '#0b0b0d' },
  },
};

export default config;
