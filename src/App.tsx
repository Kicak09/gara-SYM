import { useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import type { ModuleId } from './types';
import { MODULE_BY_ID } from './data/procedures';
import { AppProvider, useApp, useRoute } from './hooks/app';
import { Icon } from './components/ui';
import { Jobs } from './views/Jobs';
import { ModuleView } from './views/ModuleView';
import { Bag } from './views/Bag';
import { Measurements } from './views/Measurements';
import { Bike } from './views/Bike';
import { Brief, Log } from './views/Log';
import { Variants } from './views/Variants';
import { Safety } from './views/Safety';

const TABS = [
  { id: '', label: 'Prace', icon: 'wrench' }, { id: 'torba', label: 'Torba', icon: 'bag' }, { id: 'pomiary', label: 'Pomiary', icon: 'gauge' },
  { id: 'motocykl', label: 'Motocykl', icon: 'bike' }, { id: 'dziennik', label: 'Dziennik', icon: 'book' },
];
const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export const App = () => <AppProvider><Shell /></AppProvider>;

function Shell() {
  const { saved } = useApp();
  const [page = '', a, b, c] = useRoute();
  const main = useRef<HTMLElement>(null);
  const inJob = page === 'praca' && !!a && a in MODULE_BY_ID;
  const tab = page === 'wersja' ? 'motocykl' : TABS.some((t) => t.id === page) ? page : '';
  const key = [page, a, b, c].join('/');
  useEffect(() => { main.current?.focus({ preventScroll: true }); }, [key]);

  const view = inJob ? <ModuleView key={a} id={a as ModuleId} sub={b} stepId={c} />
    : page === 'torba' ? <Bag />
      : page === 'pomiary' ? <Measurements sub={a} />
        : page === 'motocykl' ? <Bike />
          : page === 'wersja' ? <Variants />
            : page === 'bhp' ? <Safety />
              : page === 'dziennik' ? (a ? <Brief flagId={decode(a)} /> : <Log />)
                : <Jobs />;
  return (
    <div className="pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]">
      {!inJob && (
        <nav aria-label="Główna nawigacja" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:bottom-auto lg:border-t-0 lg:border-b">
          <div className="mx-auto flex max-w-5xl">
            {TABS.map((t) => (
              <a key={t.id} href={`#/${t.id}`} aria-current={tab === t.id ? 'page' : undefined}
                className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold lg:flex-row lg:gap-2 lg:text-base ${tab === t.id ? 'text-wolf' : 'text-mute'}`}><Icon name={t.icon} />{t.label}</a>
            ))}
          </div>
        </nav>
      )}
      <main ref={main} tabIndex={-1} className={`mx-auto max-w-5xl px-4 pt-5 outline-none ${inJob ? 'pb-10' : 'pb-28'}`}>
        {!saved && <p role="alert" className="mb-4 rounded-md border border-stop bg-stop/12 p-3">Ta przeglądarka nie zapisuje danych, np. w trybie prywatnym. Zapisz kopię w zakładce Motocykl, zanim zamkniesz stronę.</p>}
        {view}
      </main>
      <Update />
    </div>
  );
}

/** Nowa wersja czeka na zgodę, żeby nie przeładować ekranu w połowie pracy. */
function Update() {
  const [apply, setApply] = useState<(() => void) | null>(null);
  useEffect(() => {
    const update = registerSW({ onNeedRefresh: () => setApply(() => () => void update(true)) });
  }, []);
  if (!apply) return null;
  return (
    <div role="status" className="fixed inset-x-4 bottom-28 z-30 mx-auto flex max-w-md items-center gap-2 rounded-lg border border-wolf bg-panel p-3">
      <p className="flex-1">Jest nowa wersja aplikacji.</p>
      <button type="button" className="btn btn-main" onClick={apply}>Odśwież</button>
      <button type="button" className="btn btn-quiet" onClick={() => setApply(null)}>Później</button>
    </div>
  );
}
