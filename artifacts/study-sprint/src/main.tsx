import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
// Fonts are bundled with the app (no Google Fonts request), so the Android app looks right offline.
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/700.css';
import '@fontsource/noto-naskh-arabic/400.css';
import '@fontsource/noto-naskh-arabic/600.css';

import App from './App';
import { applyTheme, currentPreferences } from './lib/preferences';
import { ErrorBoundary } from '@/components/error-boundary';

import 'katex/dist/katex.min.css';
import './index.css';

applyTheme(currentPreferences().theme);
// Offline shell for installing as an app. Skipped in development so it never fights Vite's hot reload.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !Capacitor.isNativePlatform()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}

/** Fade the launch screen away once the app has painted. The Android app keeps it a moment longer so the plane gets to fly. */
function hideBoot() {
  const boot = document.getElementById('boot');
  if (!boot) return;
  const minimum = Capacitor.isNativePlatform() ? 1300 : 350;
  const wait = Math.max(0, minimum - performance.now());
  window.setTimeout(() => requestAnimationFrame(() => {
    boot.classList.add('boot-out');
    window.setTimeout(() => boot.remove(), 500);
  }), wait);
}

function render() {
  createRoot(document.getElementById('root')!, {
    // Keeps caught errors off reportError(), which would raise the dev overlay.
    onCaughtError: (error, errorInfo) => {
      console.error(error, errorInfo.componentStack);
    },
  }).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
  hideBoot();
}

// Standalone build (GitHub Pages): answer /api requests in the browser instead of a server.
if (import.meta.env.VITE_STANDALONE === 'true') {
  import('./local-api').then(({ installLocalApi }) => {
    installLocalApi();
    render();
  });
} else {
  render();
}
