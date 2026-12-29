import type { ToolKind } from './props';
import type { V3 } from './kit';

/** Stan jednej części względem jej miejsca w motocyklu. */
export interface PartState { p: V3; r: V3; out: number; turn: number; vis: number; ghost: number; lvl: number }
export type Patch = Partial<PartState>;
export interface Act { id: string; a: number; b: number; to?: Patch; osc?: { p?: V3; r?: V3; lvl?: number; n: number } }
export interface ToolAct { tool: ToolKind; on: string; a: number; b: number; mode: 'swing' | 'spin' | 'push' | 'still'; dir: 1 | -1; ang: number; off: V3; axis?: V3; rub?: { p: V3; n: number }; face?: V3 }
export type Tone = 'info' | 'stop' | 'ok';
export interface Tag { on: string; text: string; tone: Tone; off: V3; a: number; b: number }
export interface Glow { id: string; tone: Tone; a: number; b: number }
export interface Flow { hose: string; a: number; b: number; dir: 1 | -1; old: boolean }
/** az: 0 = z prawej strony motocykla, 90 = od przodu, 180 = z lewej, -90 = od tyłu. */
export interface View { t: string | V3; az: number; el: number; d: number; off?: V3 }
export interface Scene { base: Record<string, Patch>; acts: Act[]; tools: ToolAct[]; tags: Tag[]; glows: Glow[]; flows: Flow[]; views: [number, View][]; dur: number }

export interface Part { end: number; acts?: Act[]; tools?: ToolAct[]; tags?: Tag[]; glows?: Glow[]; flows?: Flow[]; views?: [number, View][] }
export type Clip = (t: number) => Part;
const INF = 1e6, list = (x: string | string[]) => (Array.isArray(x) ? x : [x]);

const join = (ps: Part[], end: number): Part => ({
  end, acts: ps.flatMap((p) => p.acts ?? []), tools: ps.flatMap((p) => p.tools ?? []), tags: ps.flatMap((p) => p.tags ?? []),
  glows: ps.flatMap((p) => p.glows ?? []), flows: ps.flatMap((p) => p.flows ?? []), views: ps.flatMap((p) => p.views ?? []),
});
export const seq = (...cs: Clip[]): Clip => (t) => { const ps: Part[] = []; let e = t; for (const c of cs) { const p = c(e); ps.push(p); e = p.end; } return join(ps, e); };
export const par = (...cs: Clip[]): Clip => (t) => { const ps = cs.map((c) => c(t)); return join(ps, Math.max(t, ...ps.map((p) => p.end))); };

export const wait = (d = 0.5): Clip => (t) => ({ end: t + d });
export const mv = (id: string | string[], to: Patch, d = 1): Clip => (t) => ({ end: t + d, acts: list(id).map((x) => ({ id: x, a: t, b: t + d, to })) });
export const set = (id: string | string[], to: Patch): Clip => mv(id, to, 0);
export const show = (id: string | string[], d = 0.3): Clip => mv(id, { vis: 1 }, d);
export const hide = (id: string | string[], d = 0.3): Clip => mv(id, { vis: 0 }, d);
export const ghost = (id: string | string[], on = 1): Clip => mv(id, { ghost: on }, 0.01);
export const shake = (id: string | string[], o: Omit<NonNullable<Act['osc']>, 'n'>, n = 3, d = 1.5): Clip => (t) => ({ end: t + d, acts: list(id).map((x) => ({ id: x, a: t, b: t + d, osc: { ...o, n } })) });
export const glow = (id: string | string[], tone: Tone = 'info', d = INF): Clip => (t) => ({ end: d === INF ? t : t + d, glows: list(id).map((x) => ({ id: x, tone, a: t, b: t + d })) });
export const tag = (on: string, text: string, tone: Tone = 'info', off: V3 = [0, 0, 0], d = INF): Clip => (t) => ({ end: d === INF ? t : t + d, tags: [{ on, text, tone, off, a: t, b: t + d }] });
export const view = (v: View): Clip => (t) => ({ end: t, views: [[t, v]] });
export const flow = (hose: string, d: number, o: { dir?: 1 | -1; old?: boolean } = {}): Clip => (t) => ({ end: t + d, flows: [{ hose, a: t, b: t + d, dir: o.dir ?? 1, old: o.old ?? true }] });

interface BoltOpt { tool?: ToolKind; ang?: number; d?: number }
const tool = (kind: ToolKind, on: string, a: number, b: number, o: Partial<ToolAct>): ToolAct => ({ tool: kind, on, a, b, mode: 'still', dir: 1, ang: 0, off: [0, 0, 0], ...o });
const modeOf = (k: ToolKind): ToolAct['mode'] => (k === 'hexkey' || k === 'driver' || k === 'hand' ? 'spin' : 'swing');

/** Zerwij opór: krótki, zdecydowany ruch, śruba zostaje na miejscu. */
export const crack = (id: string | string[], o: BoltOpt = {}): Clip => seq(...list(id).map((x): Clip => (t) => {
  const d = o.d ?? 1.3, k = o.tool ?? 'ratchet';
  return { end: t + d + 0.25, acts: [{ id: x, a: t + 0.45, b: t + d, to: { turn: -40 } }], tools: [tool(k, x, t, t + d + 0.25, { mode: 'push', dir: -1, ang: o.ang ?? 0 })] };
}));
/** Wykręć do końca i odłóż. */
export const un = (id: string | string[], o: BoltOpt & { out?: number; keep?: boolean } = {}): Clip => seq(...list(id).map((x): Clip => (t) => {
  const d = o.d ?? 1.5, k = o.tool ?? 'ratchet', out = o.out ?? 0.03;
  return { end: t + d + 0.3, acts: [{ id: x, a: t + 0.35, b: t + d, to: { turn: -900, out } }, ...(o.keep ? [] : [{ id: x, a: t + d, b: t + d + 0.3, to: { out: out + 0.05, vis: 0 } }])], tools: [tool(k, x, t, t + d, { mode: modeOf(k), dir: -1, ang: o.ang ?? 0 })] };
}));
/** Wkręć z powrotem i dociągnij. */
export const tight = (id: string | string[], o: BoltOpt = {}): Clip => seq(...list(id).map((x): Clip => (t) => {
  const d = o.d ?? 1.5, k = o.tool ?? 'ratchet';
  return { end: t + d + 0.2, acts: [{ id: x, a: t, b: t + 0.25, to: { vis: 1 } }, { id: x, a: t + 0.25, b: t + d, to: { turn: 0, out: 0 } }], tools: [tool(k, x, t + 0.2, t + d + 0.2, { mode: modeOf(k), dir: 1, ang: o.ang ?? 0 })] };
}));
/** Końcowe dokręcenie kluczem dynamometrycznym i kreska pisakiem. */
export const torque = (id: string | string[], o: BoltOpt = {}): Clip => seq(...list(id).map((x): Clip => (t) => {
  const d = o.d ?? 1.5;
  return { end: t + d + 0.2, acts: [{ id: x, a: t + 0.4, b: t + d, to: { turn: 0, out: 0, vis: 1 } }], tools: [tool('torque', x, t, t + d + 0.2, { mode: 'push', dir: 1, ang: o.ang ?? 0 })], glows: [{ id: x, tone: 'ok', a: t + d, b: t + d + 0.8 }] };
}));
/** Dowolne narzędzie przy części: szmatka, spray, strzykawka, suwmiarka. Klucz z `dir` kręci: -1 odkręca, 1 dokręca. */
export const use = (k: ToolKind, on: string, o: { dir?: 1 | -1; off?: V3; axis?: V3; ang?: number; rub?: V3; n?: number; d?: number; face?: V3 } = {}): Clip => (t) => {
  const d = o.d ?? 1.8;
  return { end: t + d, tools: [tool(k, on, t, t + d, { ...(o.dir ? { mode: modeOf(k), dir: o.dir } : {}), off: o.off ?? [0, 0, 0], ang: o.ang ?? 0, ...(o.axis ? { axis: o.axis } : {}), ...(o.face ? { face: o.face } : {}), ...(o.rub ? { rub: { p: o.rub, n: o.n ?? 3 } } : {}) })] };
};

export function scene(v: View, clip: Clip, base: Record<string, Patch> = {}): Scene {
  const p = clip(0.7);
  return { base, acts: p.acts ?? [], tools: p.tools ?? [], tags: p.tags ?? [], glows: p.glows ?? [], flows: p.flows ?? [], views: [[0, v], ...(p.views ?? [])], dur: Math.max(p.end + 0.4, 1.5) };
}

export const ZERO: PartState = { p: [0, 0, 0], r: [0, 0, 0], out: 0, turn: 0, vis: 1, ghost: 0, lvl: 1 };
export type States = Map<string, PartState>;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

function put(m: States, id: string, to: Patch, k: number) {
  const s = m.get(id) ?? ZERO;
  m.set(id, { p: to.p ? mix3(s.p, to.p, k) : s.p, r: to.r ? mix3(s.r, to.r, k) : s.r, out: to.out === undefined ? s.out : mix(s.out, to.out, k), turn: to.turn === undefined ? s.turn : mix(s.turn, to.turn, k), vis: to.vis === undefined ? s.vis : mix(s.vis, to.vis, k), ghost: to.ghost === undefined ? s.ghost : mix(s.ghost, to.ghost, k), lvl: to.lvl === undefined ? s.lvl : mix(s.lvl, to.lvl, k) });
}
/** Stan wszystkich części w chwili t. Wynik zależy tylko od danych, więc krok można przewijać. */
export function evaluate(before: States, sc: Scene, t: number): States {
  const m: States = new Map(before);
  for (const [id, to] of Object.entries(sc.base)) put(m, id, to, 1);
  const osc: Act[] = [];
  for (const a of [...sc.acts].sort((x, y) => x.a - y.a)) {
    if (t < a.a) continue;
    if (a.osc) { if (t < a.b) osc.push(a); continue; }
    if (a.to) put(m, a.id, a.to, a.b <= a.a ? 1 : ease((t - a.a) / (a.b - a.a)));
  }
  for (const a of osc) {
    const s = m.get(a.id) ?? ZERO, k = (t - a.a) / (a.b - a.a), w = (1 - Math.cos(k * a.osc!.n * Math.PI * 2)) / 2, o = a.osc!;
    m.set(a.id, { ...s, p: o.p ? mix3(s.p, [s.p[0] + o.p[0], s.p[1] + o.p[1], s.p[2] + o.p[2]], w) : s.p, r: o.r ? mix3(s.r, [s.r[0] + o.r[0], s.r[1] + o.r[1], s.r[2] + o.r[2]], w) : s.r, lvl: o.lvl === undefined ? s.lvl : mix(s.lvl, o.lvl, w) });
  }
  return m;
}
/** Stan po zakończeniu kroku. */
export const after = (before: States, sc: Scene): States => evaluate(before, sc, INF);
export const isActive = (x: { a: number; b: number }, t: number) => t >= x.a && t < x.b;
