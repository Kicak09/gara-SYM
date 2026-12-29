import * as THREE from 'three';
import type { Act, Patch, Scene, Tag, ToolAct, View } from './script';
import { evaluate, isActive, ZERO, type States } from './script';

/** Zakres obrazka do druku: chwila animacji i to, co na niej widać. */
export interface Frame { t: number; tags: Tag[]; tools: ToolAct[]; moves: Act[];
  /** Klatka wnosi tylko ruch części. Jeśli z tego ujęcia go nie widać, można ją pominąć. */
  weak?: boolean }

/** Śruby jednego kompletu mają kolejne numery. Do obrazka wystarczy jedna z nich. */
const same = (on: string) => on.replace(/#\d+$/, '').replace(/\d+$/, '');
const shift = (p?: Patch) => (p?.p ? Math.hypot(...p.p) : 0) + (p?.r ? Math.max(...p.r.map(Math.abs)) / 200 : 0);
/** Ruch części, który warto pokazać strzałką. Śruby pomija, bo widać przy nich klucz. */
export const moving = (a: Act) => a.b - a.a > 0.2 && (a.osc ? !!a.osc.p && Math.hypot(...a.osc.p) > 0.004 : shift(a.to) > 0.03);
const toolKey = (a: ToolAct) => `${a.tool}:${same(a.on)}:${a.dir}`, moveKey = (a: Act) => `${a.a.toFixed(1)}:${a.b.toFixed(1)}`;
export const viewAt = (sc: Scene, t: number): [number, View] => { let v = sc.views[0]!; for (const x of sc.views) if (x[0] <= t) v = x; return v; };

/** Narzędzia, które obracają śrubę. */
export const TURNING = new Set<string>(['ratchet', 'hexkey', 'ring', 'torque', 'driver']);
/** W którą stronę kręci klucz w chwili t: -1 odkręca, 1 dokręca, 0 tylko siedzi na łbie. */
export function wayOf(sc: Scene, before: States, a: ToolAct, t: number): -1 | 0 | 1 {
  if (a.tool === 'torque') return 1; if (a.mode !== 'still') return a.dir;
  const act = sc.acts.filter((x) => (x.id === a.on || x.id === a.on.replace(/#\d+$/, '')) && x.to?.turn !== undefined && x.b > x.a && t >= x.a && t <= x.b)[0]; if (!act) return 0;
  const turn = (at: number) => (evaluate(before, sc, at).get(act.id) ?? ZERO).turn, d = turn(act.b) - turn(act.a); return d < 0 ? -1 : d > 0 ? 1 : 0;
}

/** Narzędzie zjeżdża na śrubę przez 0,28 s i schodzi z niej w 0,2 s, tak jak w `Rig.tools`. Do obrazka nadaje się dopiero, gdy na niej siedzi. */
const seated = (a: ToolAct, t: number) => Math.min((t - a.a) / 0.28, (a.b - t) / 0.2) > (a.b - a.a < 0.8 ? 0.78 : 1);
/** Najlepsza chwila krótkiego odkręcania. */
const seat = (a: ToolAct) => { const d = a.b - a.a; return a.a + (d > 0.48 ? (d + 0.08) / 2 : d * 0.583); };
/** Wybiera z animacji jak najmniej klatek, na których widać każdą etykietę, każde odkręcanie i w miarę miejsca resztę narzędzi i ruchów. */
export function framesOf(sc: Scene, extra = 5): Frame[] {
  const end = sc.dur - 0.02, moves = sc.acts.filter(moving), mid = (x: { a: number; b: number }, k: number) => Math.min(end, x.a + (Math.min(x.b, sc.dur) - x.a) * k);
  const at = [...new Set([...sc.tools.flatMap((a) => [mid(a, 0.45), mid(a, 0.7), ...(a.b - a.a < 0.8 ? [seat(a)] : [])]), ...sc.tags.flatMap((a) => [mid(a, 0.5), mid(a, 0.97)]), ...moves.flatMap((a) => [mid(a, 0.55), mid(a, 0.97)]), ...sc.views.slice(1).map(([t]) => t - 0.03), end].map((t) => Math.max(0, Math.round(t * 100) / 100)))].sort((a, b) => a - b);
  const all = at.map((t): Frame => ({ t, tags: sc.tags.filter((x) => isActive(x, t)), tools: sc.tools.filter((x) => isActive(x, t) && seated(x, t)), moves: moves.filter((x) => isActive(x, t)) }));
  const tags = new Set(sc.tags.filter((x) => x.a < sc.dur)), tools = new Set(sc.tools.map(toolKey)), moved = new Set(moves.map(moveKey)), out: Frame[] = [];
  const gain = (f: Frame) => f.tags.filter((x) => tags.has(x)).length * 3 + new Set(f.tools.map(toolKey).filter((k) => tools.has(k))).size * 2 + new Set(f.moves.map(moveKey).filter((k) => moved.has(k))).size;
  const turning = () => sc.tools.some((x) => TURNING.has(x.tool) && tools.has(toolKey(x)));
  while (tags.size || turning() || out.length < extra) {
    // Przy remisie wygrywa klatka z narzędziem w akcji, a potem późniejsza.
    let best: Frame | null = null, top = 0; for (const f of all) { const g = gain(f) + (gain(f) ? (f.tools.length ? 0.4 : 0) + f.t / 1000 : 0); if (g > top) { top = g; best = f; } }
    if (!best) break; const f = best; out.push(f); f.weak = !f.tags.some((x) => tags.has(x)) && !f.tools.some((x) => tools.has(toolKey(x)));
    f.tags.forEach((x) => tags.delete(x)); f.tools.forEach((x) => tools.delete(toolKey(x))); f.moves.forEach((x) => moved.delete(moveKey(x)));
  }
  if (!out.length) out.push(all.at(-1)!);
  return out.sort((a, b) => a.t - b.t);
}

/** Strzałka obrotu wokół śruby. `y` wychodzi z łba na zewnątrz, `look` prowadzi do kamery, dir -1 odkręca: przeciwnie do wskazówek, patrząc na łeb. */
export function ring(c: THREE.Vector3, y: THREE.Vector3, look: THREE.Vector3, r: number, dir: 1 | -1): THREE.Vector3[] {
  const V = THREE.Vector3, d = y.dot(look);
  // Pierścień widziany z boku pochyla się ku kamerze, żeby kierunek był czytelny. Śruba pionowa wygląda wtedy zawsze jak widziana z góry, tak jak reszta obrazka.
  const lean = Math.abs(y.y) > 0.7 && Math.abs(d) < 0.4 ? Math.sign(y.y) : d >= 0 ? 1 : -1, axis = y.clone().addScaledVector(look, lean * 0.55).normalize();
  const x = new V().crossVectors(axis, Math.abs(axis.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0)).normalize(), z = new V().crossVectors(axis, x);
  // Środek łuku leży od strony patrzącego, a przerwa z tyłu.
  const nx = look.dot(x), nz = look.dot(z), mid = Math.hypot(nx, nz) > 0.12 ? Math.atan2(nz, nx) : Math.PI / 2, half = (118 * Math.PI) / 180;
  return Array.from({ length: 33 }, (_, i) => { const q = mid + (i / 16 - 1) * half * -dir; return c.clone().addScaledVector(x, Math.cos(q) * r).addScaledVector(z, Math.sin(q) * r); });
}
/** Skąd widać łeb śruby na obrazku. */
export const sideOf = (y: THREE.Vector3, look: THREE.Vector3): 'front' | 'below' | 'back' => (y.y < -0.7 ? 'below' : y.dot(look) < -0.2 ? 'back' : 'front');

export type P2 = [number, number];
/** Gotowe ujęcie. Współrzędne od 0 do 1, od lewego górnego rogu, żeby opisy narysować ostro już w PDF. */
export interface Shot {
  jpeg: Uint8Array; w: number; h: number;
  tags: { at: P2; text: string; tone: Tag['tone'] }[];
  turns: { pts: P2[]; way: -1 | 0 | 1; side: 'front' | 'below' | 'back' }[];
  moves: { from: P2; to: P2; both: boolean }[];
}
