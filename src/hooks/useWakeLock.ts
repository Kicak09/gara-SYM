import { useEffect, useState } from 'react';

export type WakeStatus = 'off' | 'on' | 'unsupported' | 'denied';

/** Nie wygasza ekranu, gdy masz brudne ręce. System zwalnia blokadę po zminimalizowaniu, więc trzeba ją odnowić. */
export function useWakeLock(wanted: boolean): WakeStatus {
  const [status, setStatus] = useState<WakeStatus>('off');
  useEffect(() => {
    if (!wanted) { setStatus('off'); return; }
    if (!('wakeLock' in navigator)) { setStatus('unsupported'); return; }
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (cancelled) { void l.release(); return; }
        lock = l;
        setStatus('on');
        l.addEventListener('release', () => { if (!cancelled) setStatus('off'); });
      } catch {
        if (!cancelled) setStatus('denied');
      }
    };
    void acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => { cancelled = true; document.removeEventListener('visibilitychange', acquire); void lock?.release(); };
  }, [wanted]);
  return status;
}
