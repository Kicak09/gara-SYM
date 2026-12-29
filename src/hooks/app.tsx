import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import type { AppState } from '../types';
import { appReducer, type AppAction } from '../engine/state';
import { loadState, saveState } from '../engine/storage';

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<AppAction>; saved: boolean } | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadState);
  const [saved, setSaved] = useState(true);
  useEffect(() => setSaved(saveState(state)), [state]);
  return <Ctx.Provider value={{ state, dispatch, saved }}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp poza AppProvider');
  return v;
}

/** Prosty routing po hashu: działa offline i w podkatalogu bez konfiguracji serwera. */
export function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
export const go = (path: string) => { location.hash = `#/${path}`; };
export const now = () => new Date().toISOString();
export const dateText = (iso: string) => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
