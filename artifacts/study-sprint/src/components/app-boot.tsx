import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { reconcileStreak, reloadGame } from '@/lib/gamify';
import { initNative } from '@/lib/native';
import { scheduleSync, syncReminders } from '@/lib/reminders';

/** Keeps reminders and the home-screen widget in step with progress, and handles taps on them. */
export function AppBoot() {
  const [, navigate] = useLocation();
  useEffect(() => {
    void syncReminders();
    const onChange = () => scheduleSync();
    window.addEventListener('study-sprint:game-changed', onChange);
    const stopNative = initNative(navigate, () => { reloadGame(); reconcileStreak(); scheduleSync(); });
    return () => { window.removeEventListener('study-sprint:game-changed', onChange); stopNative(); };
  }, [navigate]);
  return null;
}
