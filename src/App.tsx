import { useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import type { ModuleId, ToolSizeKey } from './types';
import { MODULE_BY_ID } from './data/procedures';
import { AppProvider, useApp, useRoute } from './hooks/app';
import { Icon } from './components/ui';
import { StageProvider } from './three/stage';
import { Garage } from './views/Garage';
import { Addons } from './views/Addons';
import { Service } from './views/Service';
import { isPreview, ModuleView } from './views/ModuleView';
import { Bag } from './views/Bag';
import { Settings } from './views/Settings';
import { Measure } from './views/Measure';
import { FASTENER_BY_KEY } from './data/fasteners';
import { Bike } from './views/Bike';
import { Brief, Log } from './views/Log';
import { Variants } from './views/Variants';
import { Safety } from './views/Safety';

const TABS = [
  { id: '', label: 'Garaż', icon: 'garage' }, { id: 'serwis', label: 'Serwis', icon: 'wrench' }, { id: 'dodatki', label: 'Dodatki', icon: 'plus' }, { id: 'torba', label: 'Torba', icon: 'bag' },
  { id: 'ustawienia', label: 'Ustawienia', icon: 'sliders' }, { id: 'motocykl', label: 'Motocykl', icon: 'bike' },
];
const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export const App = () => <AppProvider><Shell /></AppProvider>;

function Shell() {
  const { state, saved } = useApp();
  const [page = '', a, b, c] = useRoute();
  const main = useRef<HTMLElement>(null);
  const inJob = page === 'praca' && !!a && a in MODULE_BY_ID;
  const measuring = page === 'zmierz' && !!a && a in FASTENER_BY_KEY, full = inJob || measuring;
  const tab = page === 'pomiary' ? 'ustawienia' : ['wersja', 'dziennik', 'bhp'].includes(page) ? 'motocykl' : TABS.some((t) => t.id === page) ? page : '';
  const is3d = inJob ? isPreview(a as ModuleId, b, state.profile.rear) : measuring || page === 'dodatki' || page === 'serwis' || tab === '';
  const key = [page, a, b, c].join('/');
  useEffect(() => { if (!is3d) main.current?.focus({ preventScroll: true }); }, [key, is3d]);

  const view = inJob ? <ModuleView key={a} id={a as ModuleId} sub={b} stepId={c} />
    : measuring ? <Measure k={a as ToolSizeKey} {...(b && b in MODULE_BY_ID ? { job: b as ModuleId } : {})} />
    : page === 'dodatki' ? <Addons id={a} />
      : page === 'serwis' ? <Service sub={a} />
      : page === 'torba' ? <Bag />
        : tab === 'ustawienia' ? <Settings sub={a} job={b} />
          : page === 'motocykl' ? <Bike />
            : page === 'wersja' ? <Variants />
              : page === 'bhp' ? <Safety />
                : page === 'dziennik' ? (a ? <Brief flagId={decode(a)} /> : <Log />)
                  : <Garage />;
  const unsaved = !saved && <p role="alert" className="mb-4 rounded-md border border-stop bg-panel p-3">Ta przeglądarka nie zapisuje danych, np. w trybie prywatnym. Zapisz kopię w zakładce Motocykl, zanim zamkniesz stronę.</p>;
  return (
    <div className={full ? 'no-nav' : 'with-nav'}>
      <StageProvider active={is3d}>
        {!full && (
          <nav aria-label="Główna nawigacja" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:top-0 lg:bottom-auto lg:border-t-0 lg:border-b">
            <div className="mx-auto flex max-w-5xl">
              {TABS.map((t) => (
                <a key={t.id} href={`#/${t.id}`} aria-current={tab === t.id ? 'page' : undefined}
                  className={`flex min-h-16 flex-auto flex-col items-center justify-center gap-0.5 text-xs font-semibold min-[400px]:text-sm lg:flex-row lg:gap-2 lg:text-base ${tab === t.id ? 'text-wolf' : 'text-mute'}`}><Icon name={t.icon} />{t.label}</a>
              ))}
            </div>
          </nav>
        )}
        <main ref={main} tabIndex={-1} className={is3d ? 'outline-none' : `mx-auto max-w-5xl px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] outline-none ${inJob ? 'pb-10' : 'pb-28 lg:pt-24 lg:pb-10'}`}>
          {is3d ? <div className="fixed inset-x-4 top-24 z-20">{unsaved}</div> : unsaved}
          {view}
        </main>
      </StageProvider>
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
