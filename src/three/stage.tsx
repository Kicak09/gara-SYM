import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import type * as SceneModule from '../scene';
import type { Stage } from '../scene/stage';

export interface StageState { status: 'idle' | 'loading' | 'ready' | 'none'; stage: Stage | null; mod: typeof SceneModule | null }
const Ctx = createContext<StageState>({ status: 'idle', stage: null, mod: null });
export const useStage = () => useContext(Ctx);
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Jeden garaż 3D dla całej aplikacji. Wczytuje się przy pierwszym ekranie 3D i zostaje w pamięci. */
export function StageProvider({ active, children }: { active: boolean; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), overlay = useRef<HTMLDivElement>(null), started = useRef(false);
  const [s, setS] = useState<StageState>({ status: 'idle', stage: null, mod: null });
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true; setS({ status: 'loading', stage: null, mod: null });
    void (async () => {
      try {
        const mod = await import('../scene');
        await new Promise((r) => setTimeout(r, 40)); // najpierw ekran „Otwieram garaż”, potem liczenie brył
        const stage = new mod.Stage(canvas.current!, overlay.current!);
        setS({ status: 'ready', stage, mod });
      } catch { setS({ status: 'none', stage: null, mod: null }); }
    })();
  }, [active]);
  useEffect(() => {
    const { stage } = s; if (!stage) return;
    const o = new ResizeObserver(() => stage.resize()); o.observe(canvas.current!);
    return () => o.disconnect();
  }, [s]);
  return (
    <Ctx.Provider value={s}>
      <div className={`fixed inset-x-0 top-(--nav-top) bottom-(--nav) z-0 bg-bg ${active ? '' : 'hidden'}`}>
        <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="Garaż z modelem motocykla Wolf 125. Opis tego, co widać, jest w panelu obok." />
        <div ref={overlay} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" />
        {s.status === 'loading' && <p role="status" className="absolute inset-x-0 top-1/3 text-center font-head text-3xl text-mute">Otwieram garaż</p>}
      </div>
      {children}
    </Ctx.Provider>
  );
}

/** Mówi kamerze, którą część ekranu zasłania panel, żeby motocykl stał w wolnym miejscu. */
export function useInsets(sheet: RefObject<HTMLElement | null>, top = 56): void {
  const { stage } = useStage();
  useEffect(() => {
    const el = sheet.current; if (!stage || !el) return;
    const f = () => {
      const r = el.getBoundingClientRect(), c = stage.canvas.getBoundingClientRect(), side = getComputedStyle(el).getPropertyValue('--side').trim() === '1';
      stage.setInsets(side ? { right: c.right - r.left, bottom: 0, top } : { right: 0, bottom: Math.max(0, Math.min(c.bottom - r.top, c.height * 0.62)), top });
    };
    const o = new ResizeObserver(f); o.observe(el); window.addEventListener('resize', f); f();
    return () => { o.disconnect(); window.removeEventListener('resize', f); };
  }, [stage, sheet, top]);
}
