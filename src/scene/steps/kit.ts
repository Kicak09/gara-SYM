import type { V3 } from '../kit';
import { hide, mv, seq, scene, set, show, view, wait, type Clip, type Patch, type Scene, type ToolAct, type View } from '../script';
import type { ToolKind } from '../props';
import { STAND, v } from './lib';

/** Skróty do scen z zakładki Serwis. Listy części zapisuje się po spacji. */
export type Rec = Record<string, Patch>;
export const ids = (x: string): string[] => x.split(' ');
export const all = (x: string, to: Patch): Rec => Object.fromEntries(ids(x).map((i) => [i, to]));
/** Części na swoim miejscu, części schowane. */
export const home = (x: string): Rec => all(x, { p: [0, 0, 0], r: [0, 0, 0], out: 0, turn: 0, vis: 1, ghost: 0 });
export const gone = (x: string): Rec => all(x, { p: [0, 0, 0], r: [0, 0, 0], out: 0, turn: 0, vis: 0, ghost: 0 });
export const S = (vw: View, base: Rec, ...c: Clip[]): Scene => scene(vw, seq(...c, wait(1.2)), base);
export const cam = (vw: View, d = 0.8): Clip => seq(view(vw), wait(d));
export const m = (x: string, to: Patch, d = 0.8): Clip => mv(ids(x), to, d);
/** Zdjęcie części w kierunku `p` i powrót tą samą drogą. */
export const off = (x: string, p: V3, d = 0.8): Clip => seq(mv(ids(x), { p }, d), hide(ids(x), 0.2));
export const on = (x: string, p: V3, d = 0.8): Clip => seq(set(ids(x), { p, vis: 0 }), show(ids(x), 0.2), mv(ids(x), { p: [0, 0, 0] }, d));

/** Narzędzie w ruchu, bez ruszania śruby. */
export const work = (tool: ToolKind, at: string, o: Partial<Pick<ToolAct, 'mode' | 'dir' | 'ang' | 'axis' | 'off'>> & { d?: number } = {}): Clip => (t) => {
  const { d = 1, ...r } = o;
  return { end: t + d, tools: [{ tool, on: at, a: t, b: t + d, mode: 'swing', dir: 1, ang: 0, off: [0, 0, 0], ...r }] };
};
const mode = (k: ToolKind): ToolAct['mode'] => (k === 'hexkey' || k === 'driver' || k === 'hand' ? 'spin' : 'swing');
interface RingOpt { tool?: ToolKind; order?: number[]; out?: number; d?: number; ang?: number }
/** Komplet śrub: klucz idzie po wskazanych łbach, potem wszystkie wychodzą razem. */
export const unring = (id: string, o: RingOpt = {}): Clip => seq(
  ...(o.order ?? [0, 1]).map((i) => work(o.tool ?? 'ratchet', `${id}#${i}`, { mode: mode(o.tool ?? 'ratchet'), dir: -1, d: o.d ?? 0.7, ang: o.ang ?? 0 })),
  mv(id, { out: o.out ?? 0.045 }, 0.5), hide(id, 0.2));
export const tightring = (id: string, o: RingOpt & { last?: boolean } = {}): Clip => {
  const order = o.order ?? [0, 1], t = o.tool ?? 'ratchet';
  return seq(set(id, { out: o.out ?? 0.045, p: [0, 0, 0], turn: 0, vis: 0 }), show(id, 0.2), mv(id, { out: 0 }, 0.5),
    ...order.slice(0, -1).map((i) => work(t, `${id}#${i}`, { mode: mode(t), d: o.d ?? 0.7, ang: o.ang ?? 0 })),
    o.last === false ? work(t, `${id}#${order.at(-1)}`, { mode: mode(t), d: o.d ?? 0.7, ang: o.ang ?? 0 }) : seq(work('torque', `${id}#${order.at(-1)}`, { mode: 'push', d: 1.4, ang: o.ang ?? 0 }), (t0) => ({ end: t0, glows: [{ id, tone: 'ok', a: t0, b: t0 + 0.9 }] })));
};

/* ---------- dostęp do silnika od góry ---------- */
export const SEATS = 'pillion seat seatBolts', TANK = 'tank shroudR shroudL';
export const seatsOff = (): Clip => seq(off('pillion', [-0.12, 0.3, 0.12], 0.7), unring('seatBolts', { d: 0.6 }), off('seat', [-0.2, 0.26, 0.12], 0.8));
export const seatsOn = (): Clip => seq(on('seat', [-0.2, 0.26, 0.12], 0.8), tightring('seatBolts', { d: 0.5, last: false }), on('pillion', [-0.12, 0.3, 0.12], 0.7));
export const tankOff = (): Clip => off(TANK, [-0.12, 0.34, 0.45], 1.1);
export const tankOn = (): Clip => on(TANK, [-0.12, 0.34, 0.45], 1.1);
/** Motocykl na stopce, otwarty od góry. */
export const OPEN: Rec = { ...STAND, ...gone(`${SEATS} ${TANK}`) };
export const V_ALL = v([0, 0.55, 0], 34, 11, 2.9), V_ALL_L = v([0, 0.55, 0], 150, 11, 2.9), V_TOP = v([-0.3, 0.8, 0], -28, 36, 1.35);
