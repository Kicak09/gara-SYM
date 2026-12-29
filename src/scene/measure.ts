import { FASTENER_BY_KEY, FASTENERS, type Fastener } from '../data/fasteners';
import { MODULE_BY_ID } from '../data/procedures';
import type { ModuleId, ToolSizeKey } from '../types';
import { evaluate, glow, par, scene, seq, tag, use, wait, type Clip, type Scene, type States, type ToolAct, type View } from './script';
import { TURNING } from './photo';
import { sceneFor } from './steps';
import { CLOSE_UP } from './measure-views';

const base = (on: string) => on.replace(/#\d+$/, '');
const BY_NODE = new Map(FASTENERS.flatMap((f) => f.nodes.map((n) => [n, f] as const)));
export const fastenerAt = (a: ToolAct): Fastener | null => (TURNING.has(a.tool) ? BY_NODE.get(base(a.on)) ?? null : null);

/** Mocowania, które krok odkręca albo dokręca, w kolejności użycia. */
export function fastenersIn(job: ModuleId, i: number): Fastener[] {
  const out: Fastener[] = [];
  for (const a of [...sceneFor(job, i).scene.tools].sort((x, y) => x.a - y.a)) { const f = fastenerAt(a); if (f && !out.includes(f)) out.push(f); }
  return out;
}

export interface Place { step: number; act: ToolAct; view: View; before: States }
/** Pierwsza chwila w pracy, w której klucz siada na tym mocowaniu: krok, widok i stan motocykla. */
export function placeOf(key: ToolSizeKey, job: ModuleId): Place | null {
  const f = FASTENER_BY_KEY[key];
  for (let i = 0; i < MODULE_BY_ID[job].steps.length; i++) {
    const { scene: sc, before } = sceneFor(job, i), act = [...sc.tools].sort((x, y) => x.a - y.a).find((a) => fastenerAt(a) === f); if (!act) continue;
    let view = sc.views[0]![1]; for (const [t, v] of sc.views) if (t <= act.a) view = v;
    return { step: i, act, view, before: evaluate(before, sc, act.a - 0.01) };
  }
  return null;
}

/** Pokaz pomiaru na modelu: gdzie jest łeb, jak przyłożyć suwmiarkę i jak sprawdzić klucz. */
export function measureScene(key: ToolSizeKey, job: ModuleId): { scene: Scene; before: States } | null {
  const f = FASTENER_BY_KEY[key], p = placeOf(key, job); if (!p) return null;
  const [az, el, d] = CLOSE_UP[key] ?? [p.view.az, p.view.el, Math.max(0.36, Math.min(p.view.d * 0.62, 0.62))];
  const { act } = p, on = act.on, e = (el * Math.PI) / 180, a = (az * Math.PI) / 180;
  const o = { off: act.off, ang: act.ang, face: [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)] as [number, number, number], ...(act.axis ? { axis: act.axis } : {}) };
  const v: View = { t: on, off: act.off, az, el, d }, far: View = { ...p.view };
  const say = (text: string, d: number, tone: 'info' | 'ok' = 'info'): Clip => tag(on, text, tone, act.off, d);
  const tryOn = (text: string, d = 2.6): Clip => par(say(text, d, 'ok'), use(act.tool === 'torque' ? 'ratchet' : act.tool, on, { ...o, d }));
  const clip: Record<Fastener['drive'], Clip> = {
    hex: seq(par(say('Od ścianki do ścianki', 4), use('vernier', on, { ...o, d: 4 })), wait(0.3), tryOn('Klucz wchodzi bez luzu')),
    allen: seq(par(say('Wyczyść gniazdo', 1.8), use('pick', on, { ...o, d: 1.8 })), wait(0.2), tryOn('Największy imbus, który wchodzi do dna', 3.4)),
    torx: tryOn('Torx wchodzi do dna', 3.4),
    cross: seq(par(say('Wyczyść krzyż', 1.8), use('pick', on, { ...o, d: 1.8 })), wait(0.2), tryOn('Grot wypełnia krzyż i nie wyskakuje', 3.4)),
    hook: seq(par(say('Zmierz średnicę pierścienia', 3.6), use('gauge', on, { ...o, d: 3.6 })), wait(0.3), tryOn('Hak leży całą krawędzią w nacięciu')),
    plug: seq(tryOn('Długa nasadka opada na świecę bez oporu', 3.6)),
  };
  return { scene: scene(far, seq(wait(0.2), (t) => ({ end: t, views: [[t, v]] }), act.axis ? wait(0) : glow(base(on), 'info', 0.9), clip[f.drive])), before: p.before };
}
