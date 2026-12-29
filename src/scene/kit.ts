import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];
export const v3 = (p: V3) => new THREE.Vector3(...p);

/* ---------- tekstury rysowane w kodzie, bez plików z sieci ---------- */

function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  draw(el.getContext('2d')!);
  return el;
}
export function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, o: { repeat?: [number, number]; srgb?: boolean } = {}): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas(w, h, draw));
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Stały generator, żeby każdy start wyglądał tak samo. */
export function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
export const speckle = (c: CanvasRenderingContext2D, n: number, seed: number, paint: (r: () => number) => string, size = 2) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { c.fillStyle = paint(r); const q = r() * size + 0.4; c.fillRect(r() * c.canvas.width, r() * c.canvas.height, q, q); }
};

/* ---------- materiały ---------- */

export function makeMaterials() {
  const grain = texture(256, 256, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256); speckle(c, 9000, 3, (r) => (r() > 0.5 ? '#8f8f8f' : '#707070'), 2); }, { repeat: [6, 6], srgb: false });
  const carbon = texture(64, 64, (c) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const on = (x + y) % 4 < 2; const g = c.createLinearGradient(x * 8, y * 8, x * 8 + (on ? 8 : 0), y * 8 + (on ? 0 : 8));
      g.addColorStop(0, '#0c0d0e'); g.addColorStop(0.5, on ? '#3a3d40' : '#22262a'); g.addColorStop(1, '#0c0d0e'); c.fillStyle = g; c.fillRect(x * 8, y * 8, 8, 8);
    }
  }, { repeat: [14, 10] });
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
  return {
    yellow: phys({ color: '#fccb00', roughness: 0.5, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.1, envMapIntensity: 0.8, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
    plastic: std({ color: '#17191b', roughness: 0.62, bumpMap: grain, bumpScale: 0.35, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
    panel: phys({ color: '#24272a', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
    seat: std({ color: '#1b1d20', roughness: 0.78, bumpMap: grain, bumpScale: 0.8 }),
    rubber: std({ color: '#141516', roughness: 0.92 }),
    frame: phys({ color: '#101214', roughness: 0.4, metalness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    rim: phys({ color: '#15171a', roughness: 0.38, metalness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    lower: phys({ color: '#1a1c1f', roughness: 0.42, metalness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.35 }),
    engine: std({ color: '#56575a', roughness: 0.55, metalness: 0.7, bumpMap: grain, bumpScale: 0.25 }),
    cover: std({ color: '#3b3d40', roughness: 0.52, metalness: 0.6 }),
    alu: std({ color: '#9da2a6', roughness: 0.48, metalness: 0.9 }),
    steel: std({ color: '#c9ced2', roughness: 0.27, metalness: 1 }),
    chrome: std({ color: '#f2f5f7', roughness: 0.07, metalness: 1 }),
    disc: std({ color: '#b7bbbf', roughness: 0.24, metalness: 1 }),
    gold: std({ color: '#b98f42', roughness: 0.38, metalness: 0.85 }),
    bolt: std({ color: '#8d9398', roughness: 0.35, metalness: 1 }),
    dark: std({ color: '#050506', roughness: 0.9 }),
    exhaust: std({ color: '#1d1c1b', roughness: 0.6, metalness: 0.55 }),
    carbon: phys({ color: '#ffffff', map: carbon, roughness: 0.55, metalness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.45 }),
    pad: std({ color: '#5a3b23', roughness: 0.95 }),
    padNew: std({ color: '#3d4248', roughness: 0.9 }),
    chain: std({ color: '#6e6a62', roughness: 0.42, metalness: 0.95 }),
    glass: phys({ color: '#ffffff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.32, clearcoat: 1 }),
    reflector: std({ color: '#eef1f3', roughness: 0.16, metalness: 1, emissive: '#6b5a3c', emissiveIntensity: 0.35, side: THREE.DoubleSide }),
    red: phys({ color: '#c81c1c', roughness: 0.2, clearcoat: 1, emissive: '#3a0000' }),
    amber: phys({ color: '#e07a10', roughness: 0.25, clearcoat: 1 }),
    plate: std({ color: '#e9ebec', roughness: 0.5 }),
    seal: std({ color: '#2f6f4a', roughness: 0.6 }),
    fluidOld: phys({ color: '#4a2a10', roughness: 0.1, transparent: true, opacity: 0.92 }),
    fluidNew: phys({ color: '#f0d27a', roughness: 0.08, transparent: true, opacity: 0.8 }),
    forkOil: phys({ color: '#c8452c', roughness: 0.08, transparent: true, opacity: 0.85 }),
    clear: phys({ color: '#dfe9ee', roughness: 0.08, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }),
    paper: std({ color: '#c8a878', roughness: 0.95 }),
    wood: std({ color: '#9a6a3c', roughness: 0.8 }),
    cloth: std({ color: '#5c7f93', roughness: 0.98, side: THREE.DoubleSide }),
    rope: std({ color: '#e0762e', roughness: 0.9 }),
    toolRed: phys({ color: '#b3261e', roughness: 0.35, clearcoat: 0.8 }),
    toolSteel: std({ color: '#dfe3e6', roughness: 0.2, metalness: 1 }),
  };
}
export type Mats = ReturnType<typeof makeMaterials>;

/* ---------- geometria ---------- */

export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => {
  const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); return o;
};

/** Powierzchnia z funkcji (u, v) → punkt. */
export function surf(fn: (u: number, v: number) => V3, nu: number, nv: number): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Gładka interpolacja listy liczb (Catmull-Rom), u od 0 do 1 równo po indeksach. */
export function smooth(vals: number[], u: number): number {
  const n = vals.length - 1, f = Math.min(Math.max(u, 0), 1) * n, i = Math.min(Math.floor(f), n - 1), t = f - i;
  const p = (k: number) => vals[Math.min(Math.max(k, 0), n)]!;
  const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}

/** Przekrój bryły: x, środek y, w górę, w dół, połowa szerokości, kwadratowość góry i dołu. */
export type Sec = [x: number, y: number, up: number, down: number, w: number, nTop?: number, nBot?: number];
const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
export function loftPoint(secs: Sec[], u: number, v: number): V3 {
  const ch = (k: number, d = 0) => smooth(secs.map((s) => (s[k] as number | undefined) ?? d), u);
  const a = -Math.PI / 2 + v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  const n = s > 0 ? ch(5, 2.2) : ch(6, 2.2);
  return [ch(0), ch(1) + spow(s, 2 / n) * (s > 0 ? ch(2) : ch(3)), spow(c, 2 / n) * ch(4)];
}
export function loft(secs: Sec[], nu = 48, nv = 44): THREE.BufferGeometry {
  const body = surf((u, v) => loftPoint(secs, u, v), nu, nv);
  const cap = (u: number, flip: boolean) => { const ctr: V3 = [loftPoint(secs, u, 0)[0], smooth(secs.map((s) => s[1]), u), 0]; return surf((r, v) => { const p = loftPoint(secs, u, flip ? 1 - v : v); return [p[0], ctr[1] + (p[1] - ctr[1]) * r, p[2] * r]; }, 2, nv); };
  return merge([body, cap(0, false), cap(1, true)]);
}

/** Zakrzywiony panel między dwiema krawędziami, z zawiniętymi brzegami. */
export function panel(top: V3[], bottom: V3[], bulge = 0.012, nu = 28, nv = 14, side: 1 | -1 = 1): THREE.BufferGeometry {
  const at = (pts: V3[], u: number): V3 => [0, 1, 2].map((k) => smooth(pts.map((p) => p[k]!), u)) as V3;
  return surf((u, v) => {
    const a = at(top, u), b = at(bottom, u);
    const e = (1 - Math.abs(2 * v - 1) ** 5) * (1 - Math.abs(2 * u - 1) ** 9);
    const out: V3 = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v + bulge * e + bulge * 0.7 * Math.sin(v * Math.PI)];
    return [out[0], out[1], out[2] * side];
  }, nu, nv);
}

export const tube = (pts: V3[], r: number, seg = 40, rad = 12, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3), closed, 'catmullrom', 0.35), seg, r, rad, closed);

export const lathe = (pts: [number, number][], seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Bryła z obrysu bocznego (x, y), wyśrodkowana w z. */
export function extrude(outline: [number, number][] | THREE.Shape, depth: number, bevel = 0.004, holes: { x: number; y: number; r: number }[] = [], curve = 10): THREE.BufferGeometry {
  const s = outline instanceof THREE.Shape ? outline : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) { const p = new THREE.Path(); p.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(depth - 2 * bevel, 0.0005), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, -Math.max(depth - 2 * bevel, 0.0005) / 2);
  return g;
}
/** Zaokrąglony obrys przez punkty. */
export function rounded(pts: [number, number][], r = 0.4): THREE.Shape {
  const s = new THREE.Shape(), n = pts.length;
  const mix = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, prev = pts[(i + n - 1) % n]!, next = pts[(i + 1) % n]!;
    const a = mix(p, prev, r), b = mix(p, next, r);
    if (i === 0) s.moveTo(...a); else s.lineTo(...a);
    s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  s.closePath();
  return s;
}

export function merge(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = gs.map((g) => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
    return q;
  });
  return mergeGeometries(flat, false)!;
}

/** Łączy nieruchome siatki węzła według materiału. Węzły zagnieżdżone zostają osobno. */
export function bake(root: THREE.Object3D): void {
  const nodes: THREE.Object3D[] = [];
  root.traverse((o) => { if (o === root || o.userData.node) nodes.push(o); });
  for (const n of nodes) {
    n.updateMatrixWorld(true);
    const inv = n.matrixWorld.clone().invert();
    const by = new Map<THREE.Material, THREE.BufferGeometry[]>(); const gone: THREE.Object3D[] = [];
    const walk = (o: THREE.Object3D) => {
      for (const c of o.children) {
        if (c.userData.node || c.userData.keep) continue;
        if (c instanceof THREE.Mesh && !(c instanceof THREE.InstancedMesh)) {
          const g = (c.geometry as THREE.BufferGeometry).clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld));
          const flip = c.matrixWorld.determinant() < 0;
          const flat = g.index ? g.toNonIndexed() : g;
          if (flip) for (const a of Object.values(flat.attributes)) { const arr = a.array as Float32Array, s = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let k = 0; k < s; k++) { const t = arr[(i + 1) * s + k]!; arr[(i + 1) * s + k] = arr[(i + 2) * s + k]!; arr[(i + 2) * s + k] = t; } }
          const m = c.material as THREE.Material; by.set(m, [...(by.get(m) ?? []), flat]); gone.push(c);
        }
        walk(c);
      }
    };
    walk(n);
    gone.forEach((g) => g.removeFromParent());
    for (const [m, gs] of by) { const o = new THREE.Mesh(merge(gs), m); o.castShadow = o.receiveShadow = !m.transparent; n.add(o); }
  }
}

/** Śruba: oś +Y patrzy na zewnątrz, początek w miejscu styku łba. */
export function boltGeo(m: Mats, r = 0.006, kind: 'hex' | 'socket' | 'phillips' = 'hex', len = 0.02): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, len, 12), m.bolt, [0, -len / 2, 0]));
  if (kind === 'hex') g.add(mesh(new THREE.CylinderGeometry(r * 1.35, r * 1.35, r * 0.3, 20), m.bolt, [0, r * 0.15, 0]), mesh(new THREE.CylinderGeometry(r, r, r * 1.1, 6), m.bolt, [0, r * 0.75, 0]));
  else g.add(mesh(new THREE.CylinderGeometry(r, r, r * 1.2, 24), m.bolt, [0, r * 0.6, 0]), mesh(new THREE.CylinderGeometry(r * 0.52, r * 0.52, r * 0.1, kind === 'socket' ? 6 : 4), m.dark, [0, r * 1.21, 0]));
  return g;
}

/** Odbicie lewo-prawo z zachowaniem kierunku ścian. */
export function mirrorZ(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const f = g.userData.front as THREE.BufferGeometry | undefined;
  const q = (g.index ? g.toNonIndexed() : g.clone()).scale(1, 1, -1);
  for (const a of Object.values(q.attributes)) {
    const arr = a.array as Float32Array, s = a.itemSize;
    for (let i = 0; i < a.count; i += 3) for (let k = 0; k < s; k++) { const t = arr[(i + 1) * s + k]!; arr[(i + 1) * s + k] = arr[(i + 2) * s + k]!; arr[(i + 2) * s + k] = t; }
  }
  q.userData = f ? { front: mirrorZ(f) } : {};
  return q;
}

/** Gładka powłoka przez siatkę punktów kontrolnych, z grubością i zaokrągloną krawędzią. */
export function shell(grid: V3[][], o: { nu?: number; nv?: number; thick?: number; edge?: number; out?: V3 } = {}): THREE.BufferGeometry {
  const { nu = 24, nv = 14, thick = 0.006, edge = 0.07 } = o, dir = v3(o.out ?? [0, 0, 1]);
  const at = (u: number, v: number): THREE.Vector3 => {
    const rows = grid.map((r) => [0, 1, 2].map((k) => smooth(r.map((p) => p[k]!), v)));
    return new THREE.Vector3(...([0, 1, 2].map((k) => smooth(rows.map((r) => r[k]!), u)) as V3));
  };
  const e = 1e-3;
  const front: V3[][] = [], back: V3[][] = [];
  for (let i = 0; i <= nu; i++) {
    front.push([]); back.push([]);
    for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv;
      const n = at(Math.min(u + e, 1), v).sub(at(Math.max(u - e, 0), v)).cross(at(u, Math.min(v + e, 1)).sub(at(u, Math.max(v - e, 0)))).normalize();
      if (n.dot(dir) < 0) n.negate();
      const d = Math.min(u, 1 - u, v, 1 - v), k = d >= edge ? 0 : (1 - d / edge) ** 2;
      const p = at(u, v);
      front[i]!.push(p.clone().addScaledVector(n, -thick * 0.75 * k).toArray() as V3);
      back[i]!.push(p.clone().addScaledVector(n, -thick).toArray() as V3);
    }
  }
  const pick = (g: V3[][]) => (u: number, v: number): V3 => g[Math.round(u * nu)]![Math.round(v * nv)]!;
  const strip = (a: V3[], b: V3[]) => surf((u, v) => (v < 0.5 ? a : b)[Math.round(u * (a.length - 1))]!, a.length - 1, 1);
  const col = (g: V3[][], j: number) => g.map((r) => r[j]!);
  const out = merge([surf(pick(front), nu, nv), surf(pick(back), nu, nv), strip(front[0]!, back[0]!), strip(front[nu]!, back[nu]!), strip(col(front, 0), col(back, 0)), strip(col(front, nv), col(back, nv))]);
  out.userData.front = surf(pick(front), nu, nv);
  return out;
}

/** Eliptyczny przekrój ciągnięty po krzywej. w = połowa szerokości w bok, h = połowa wysokości. */
export function sweep(pts: V3[], w: number[], h: number[], nu = 40, nv = 14): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map(v3), false, 'catmullrom', 0.5);
  return surf((u, v) => {
    const p = c.getPoint(u), t = c.getTangent(u), side = new THREE.Vector3(0, 1, 0).cross(t).normalize(), up = t.clone().cross(side).normalize(), a = v * Math.PI * 2;
    return p.addScaledVector(side, Math.cos(a) * smooth(w, u)).addScaledVector(up, Math.sin(a) * smooth(h, u)).toArray() as V3;
  }, nu, nv);
}

export const box = (w: number, h: number, d: number, r = 0.004) => extrude(rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], Math.min(0.45, (r * 2) / Math.min(w, h))), d, Math.min(r, d / 3));
export const cyl = (r: number, h: number, seg = 32, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg);
/** Walec z osią w poprzek motocykla. */
export const cylZ = (r: number, h: number, seg = 40, r2 = r) => cyl(r, h, seg, r2).rotateX(Math.PI / 2);
export const latheZ = (pts: [number, number][], seg = 64) => lathe(pts, seg).rotateX(Math.PI / 2);
