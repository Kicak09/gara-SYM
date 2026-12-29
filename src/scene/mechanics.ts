import * as THREE from 'three';
import { adder, both } from './bodywork';
import { boltGeo, box, cyl, cylZ, extrude, latheZ, lathe, loft, merge, mesh, rounded, sweep, texture, tube, type Mats, type V3 } from './kit';

export type NodeFn = (id: string, parent?: THREE.Object3D) => THREE.Group;

/* ---------- koła ---------- */

const treadMaps = () => {
  const draw = (bg: string, line: string) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = bg; c.fillRect(0, 0, 256, 256); c.strokeStyle = line; c.lineCap = 'round';
    for (const [x0, y0, x1, y1, w] of [[20, 118, 120, 62, 9], [150, 138, 250, 194, 9], [90, 84, 170, 40, 6], [40, 176, 120, 220, 6], [170, 100, 235, 70, 5], [10, 150, 70, 180, 5]] as const) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 14, (y0 + y1) / 2 + 6, x1, y1); c.stroke(); }
  };
  return { map: texture(256, 256, draw('#1a1b1c', '#080808'), { repeat: [16, 1] }), bump: texture(256, 256, draw('#909090', '#101010'), { repeat: [16, 1], srgb: false }) };
};

function spokes(rimR: number, depth: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 5; k++) {
    const A: [number, number][] = [], B: [number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, r = 0.036 + (rimR + 0.004 - 0.036) * t, th = (k / 5) * Math.PI * 2 - 0.95 * t ** 1.7;
      const half = (0.021 - 0.009 * Math.sin(Math.PI * Math.min(t * 1.25, 1)) + 0.034 * Math.max(0, t - 0.62) ** 1.4 * 2.2);
      const da = half / r;
      A.push([Math.cos(th + da) * r, Math.sin(th + da) * r]); B.push([Math.cos(th - da * (1 + 1.1 * Math.max(0, t - 0.7))) * r, Math.sin(th - da * (1 + 1.1 * Math.max(0, t - 0.7))) * r]);
    }
    out.push(extrude([...A, ...B.reverse()], depth, 0.007));
  }
  return out;
}

export function discGeo(rOut: number, rIn: number, thick: number, holes: number): THREE.BufferGeometry {
  const s = new THREE.Shape(Array.from({ length: 72 }, (_, i) => new THREE.Vector2(Math.cos((i / 72) * Math.PI * 2) * rOut, Math.sin((i / 72) * Math.PI * 2) * rOut)));
  const list: { x: number; y: number; r: number }[] = [{ x: 0, y: 0, r: rIn }];
  for (let i = 0; i < holes; i++) for (let j = 0; j < 3; j++) { const a = ((i + j * 0.3) / holes) * Math.PI * 2, r = rIn + (rOut - rIn) * (0.22 + j * 0.28); list.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, r: 0.0042 }); }
  return extrude(s, thick, 0, list, holes ? 8 : 20);
}

export function buildTyre(root: THREE.Object3D, R: number, W: number, rimW: number) {
  const rb = 0.2159, side = R - rb;
  const prof: [number, number][] = [[rb - 0.004, -rimW / 2 + 0.006], [rb + 0.006, -rimW / 2 - 0.004], [rb + side * 0.35, -W * 0.485], [rb + side * 0.6, -W * 0.5], [rb + side * 0.76, -W * 0.44], [rb + side * 0.9, -W * 0.3], [rb + side * 0.98, -W * 0.14], [R, 0]];
  const curve = new THREE.CatmullRomCurve3([...prof, ...prof.slice(0, -1).reverse().map(([r, z]): [number, number] => [r, -z])].map(([r, z]) => new THREE.Vector3(r, z, 0)));
  const t = treadMaps();
  adder(root)(latheZ(curve.getPoints(40).map((p): [number, number] => [p.x, p.y]), 96), new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 2.4, roughness: 0.93 }));
}
export function buildWheel(w: THREE.Object3D, m: Mats, o: { R: number; W: number; rimW: number; disc: { r: number; z: number; holes: number }; sprocket?: { r: number; z: number } }, tyre: THREE.Object3D = w) {
  const a = adder(w), rb = 0.2159, { rimW } = o;
  buildTyre(tyre, o.R, o.W, rimW);
  const rw = rimW / 2;
  a(latheZ([[rb - 0.022, -rw * 0.62], [rb - 0.012, -rw * 0.9], [rb + 0.009, -rw], [rb + 0.0105, -rw + 0.004], [rb - 0.002, -rw + 0.008], [rb - 0.012, 0], [rb - 0.002, rw - 0.008], [rb + 0.0105, rw - 0.004], [rb + 0.009, rw], [rb - 0.012, rw * 0.9], [rb - 0.022, rw * 0.62], [rb - 0.026, 0], [rb - 0.022, -rw * 0.62]], 96), m.rim);
  for (const g of spokes(rb - 0.022, 0.03)) a(g, m.rim);
  a(latheZ([[0.012, -0.05], [0.032, -0.05], [0.036, -0.03], [0.046, -0.018], [0.046, 0.018], [0.036, 0.03], [0.034, 0.052], [0.012, 0.052]], 48), m.rim);
  a(cylZ(0.0225, 0.004), m.rubber, [0, 0, 0.0525]); a(cylZ(0.0225, 0.004), m.rubber, [0, 0, -0.0505]);
  const { r, z, holes } = o.disc;
  a(discGeo(r, r * 0.68, 0.0042, holes), m.disc, [0, 0, z]);
  for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2 + 0.3, g = extrude(rounded([[0.028, -0.014], [r * 0.7, -0.008], [r * 0.76, 0], [r * 0.7, 0.008], [0.028, 0.014]], 0.3), 0.005, 0.001).rotateZ(an); a(g, m.disc, [0, 0, z]); a(cylZ(0.0065, 0.005, 6), m.bolt, [Math.cos(an) * 0.044, Math.sin(an) * 0.044, z + 0.004]); }
  a(discGeo(0.036, 0.018, 0.005, 0), m.disc, [0, 0, z]);
  if (o.sprocket) {
    a(sprocketGeo(o.sprocket.r, 41, 0.006, true), m.steel, [0, 0, o.sprocket.z]); a(cylZ(0.05, 0.03), m.rim, [0, 0, o.sprocket.z + 0.018]);
    for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2; a(cylZ(0.007, 0.007, 6), m.bolt, [Math.cos(an) * 0.056, Math.sin(an) * 0.056, o.sprocket.z - 0.006]); }
  }
  // wentyl
  a(cylZ(0.004, 0.03).rotateX(0.6), m.rubber, [Math.cos(0.3) * (rb - 0.03), Math.sin(0.3) * (rb - 0.03), rw * 0.4]);
}

export function sprocketGeo(r: number, teeth: number, thick: number, light = false): THREE.BufferGeometry {
  const pts: [number, number][] = [];
  for (let i = 0; i < teeth; i++) for (const [f, dr] of [[0, -0.004], [0.3, -0.003], [0.42, 0.003], [0.58, 0.003], [0.7, -0.003]] as const) { const a = ((i + f) / teeth) * Math.PI * 2; pts.push([Math.cos(a) * (r + dr), Math.sin(a) * (r + dr)]); }
  const holes = light ? [{ x: 0, y: 0, r: 0.024 }, ...Array.from({ length: 5 }, (_, i) => { const a = ((i + 0.5) / 5) * Math.PI * 2; return { x: Math.cos(a) * r * 0.66, y: Math.sin(a) * r * 0.66, r: r * 0.17 }; })] : [];
  return extrude(pts, thick, 0.0006, holes);
}

/* ---------- łańcuch ---------- */

export interface Chain { set(slack: number, roll: number): void; at(t: number): V3; group: THREE.Group }
export function buildChain(parent: THREE.Object3D, m: Mats, F: [number, number, number], R: [number, number, number], z: number): Chain {
  const N = 126, group = new THREE.Group(); parent.add(group);
  const link = (w: number) => { const s = new THREE.Shape(), h = 0.0055, p = 0.0063; s.absarc(-p, 0, h, Math.PI / 2, -Math.PI / 2, false); s.quadraticCurveTo(0, -h * 0.55, p, -h); s.absarc(p, 0, h, -Math.PI / 2, Math.PI / 2, false); s.quadraticCurveTo(0, h * 0.55, -p, h); return merge([extrude(s, 0.0016, 0, [], 4).translate(0, 0, w), extrude(s, 0.0016, 0, [], 4).translate(0, 0, -w), cylZ(0.0042, w * 2, 8).translate(-p, 0, 0)]); };
  const inner = new THREE.InstancedMesh(link(0.0046), m.chain, N / 2), outer = new THREE.InstancedMesh(link(0.0068), m.chain, N / 2);
  for (const i of [inner, outer]) { i.castShadow = true; i.frustumCulled = false; group.add(i); }
  let curve = new THREE.CatmullRomCurve3(); let len: number[] = [];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), one = new THREE.Vector3(1, 1, 1);
  const pointAt = (t: number) => curve.getPointAt(((t % 1) + 1) % 1);
  return {
    group,
    at: (t) => pointAt(t).toArray() as V3,
    set(slack, roll) {
      const [fx, fy, fr] = F, [rx, ry, rr] = R, pts: THREE.Vector3[] = [], P = (x: number, y: number) => pts.push(new THREE.Vector3(x, y, z));
      const base = Math.atan2(ry - fy, rx - fx), d = Math.hypot(rx - fx, ry - fy), off = Math.acos((fr - rr) / d);
      const a1 = base - off, a2 = base + off; // górny i dolny punkt styczności (układ z przodu do tyłu)
      const tan = (c: readonly [number, number, number], a: number): [number, number] => [c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2]];
      const fT = tan(F, a1), rT = tan(R, a1), rB = tan(R, a2), fB = tan(F, a2);
      const run = (p: [number, number], s: [number, number], sag: number) => { for (let i = 0; i < 12; i++) { const t = i / 12; P(p[0] + (s[0] - p[0]) * t, p[1] + (s[1] - p[1]) * t - sag * 4 * t * (1 - t)); } };
      const arc = (c: readonly [number, number, number], from: number, to: number, n: number) => { for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n; P(c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2]); } };
      run(fT, rT, slack * 0.25);
      let e = a2; while (e < a1) e += Math.PI * 2;
      arc(R, a1, e, 14);
      run(rB, fB, slack);
      let f = a1; while (f < a2) f += Math.PI * 2;
      arc(F, a2, f, 8);
      curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5); curve.arcLengthDivisions = 600; len = curve.getLengths(); void len;
      for (let i = 0; i < N; i++) {
        const t = (i + roll) / N, p = pointAt(t), n = pointAt(t + 0.4 / N).sub(pointAt(t - 0.4 / N)).normalize();
        q.setFromUnitVectors(X, n); M.compose(p, q, one); (i % 2 ? inner : outer).setMatrixAt(i >> 1, M);
      }
      inner.instanceMatrix.needsUpdate = outer.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ---------- zacisk: tarcza w płaszczyźnie z = 0, środek koła w kierunku -y ---------- */

export function buildCaliper(id: string, parent: THREE.Object3D, node: NodeFn, m: Mats, o: { gold: boolean; pistons: 1 | 2; k?: number }): THREE.Group {
  const cal = node(id, parent), k = o.k ?? 1, body = node(`${id}_body`, cal), a = adder(body), mat = o.gold ? m.gold : m.engine;
  const w = (o.pistons === 2 ? 0.094 : 0.074) * k, h = 0.05 * k;
  const outer = rounded([[-w / 2, -h * 0.5], [w / 2, -h * 0.5], [w / 2, h * 0.42], [w * 0.28, h * 0.62], [-w * 0.28, h * 0.62], [-w / 2, h * 0.42]], 0.22);
  a(extrude(outer, 0.03, 0.005), mat, [0, 0, 0.031]);
  a(extrude(outer, 0.013, 0.004), mat, [0, 0, -0.0215]);
  for (const s of [-1, 1]) a(box(w * 0.24, 0.013, 0.052, 0.004), mat, [s * w * 0.33, h * 0.52, 0.004]);
  a(box(w * 0.2, 0.011, 0.05, 0.003), mat, [0, h * 0.55, 0.004]);
  for (let i = 0; i < 4; i++) a(box(w * 0.92, 0.0035, 0.006, 0.0015), mat, [0, -h * 0.3 + i * h * 0.2, 0.048]);
  const px = o.pistons === 2 ? [-0.021 * k, 0.021 * k] : [0];
  for (const x of px) a(cylZ(0.0165 * k, 0.012), mat, [x, -0.004, 0.047]);
  const pis = node(`${id}_pistons`, cal); for (const x of px) { const p = adder(pis); p(latheZ([[0.006, 0.004], [0.0125 * k, 0.004], [0.014 * k, 0.002], [0.014 * k, -0.018], [0.0115 * k, -0.018], [0.0115 * k, -0.002], [0.006, -0.002]], 40), m.steel, [x, -0.004, 0.0155], [Math.PI, 0, 0]); p(new THREE.TorusGeometry(0.0145 * k, 0.0022, 8, 36), m.rubber, [x, -0.004, 0.0178]); }
  // klocki: płytka nośna, okładzina, uszy na pin
  const two = o.pistons === 2, ear = w * 0.36;
  const plate = two ? rounded([[-w * 0.4, -h * 0.42], [w * 0.4, -h * 0.42], [w * 0.42, h * 0.16], [w * 0.47, h * 0.34], [w * 0.43, h * 0.58], [w * 0.29, h * 0.58], [w * 0.24, h * 0.3], [-w * 0.24, h * 0.3], [-w * 0.29, h * 0.58], [-w * 0.43, h * 0.58], [-w * 0.47, h * 0.34], [-w * 0.42, h * 0.16]], 0.25) : rounded([[-w * 0.44, -h * 0.42], [w * 0.44, -h * 0.42], [w * 0.44, h * 0.26], [w * 0.15, h * 0.32], [w * 0.1, h * 0.56], [-w * 0.1, h * 0.56], [-w * 0.15, h * 0.32], [-w * 0.44, h * 0.26]], 0.2);
  const fric = rounded([[-w * 0.41, -h * 0.4], [w * 0.41, -h * 0.4], [w * 0.41, h * 0.2], [-w * 0.41, h * 0.2]], 0.12);
  const pad = (name: string, s: 1 | -1, thick: number, mt: THREE.Material) => {
    const n = node(`${id}_${name}`, cal), b = adder(n), hole = (two ? [-ear, ear] : [0]).map((x) => ({ x, y: h * 0.45, r: 0.0036 }));
    b(extrude(plate.clone(), 0.0042, 0.0006, hole), m.cover, [0, 0, s * (0.0024 + thick + 0.0021)]);
    const f = b(extrude(fric.clone(), thick, 0.0008), mt, [0, 0, s * (0.0024 + thick / 2)]); f.name = 'friction';
    b(box(0.0024, h * 0.6, thick * 0.6, 0.0004), m.dark, [0, -h * 0.1, s * 0.0026]);
    return n;
  };
  pad('padOut', 1, 0.0022, m.pad); pad('padIn', -1, 0.0022, m.pad); pad('newOut', 1, 0.0058, m.padNew).visible = false; pad('newIn', -1, 0.0058, m.padNew).visible = false;
  const spring = node(`${id}_spring`, cal); adder(spring)(sweep([[-w * 0.3, h * 0.4, 0], [-w * 0.12, h * 0.44, 0], [0, h * 0.41, 0], [w * 0.12, h * 0.44, 0], [w * 0.3, h * 0.4, 0]], [0.012, 0.012, 0.012], [0.0007, 0.0007, 0.0007], 20, 8), m.steel);
  for (const [i, x] of (two ? [-ear, ear] : [0]).entries()) {
    const pin = node(`${id}_pin${i + 1}`, cal); pin.position.set(x, h * 0.45, 0.05); pin.rotation.x = Math.PI / 2; pin.userData.bolt = 'socket';
    const p = adder(pin); p(cyl(0.0032, 0.082, 16), m.steel, [0, -0.041, 0]); p(cyl(0.0056, 0.007, 24), m.bolt, [0, 0.0025, 0]); p(cyl(0.003, 0.001, 6), m.dark, [0, 0.0061, 0]);
    const plug = node(`${id}_plug${i + 1}`, cal); plug.position.set(x, h * 0.45, 0.0585); plug.rotation.x = Math.PI / 2; adder(plug)(cyl(0.0068, 0.004, 24), m.rubber);
  }
  // odpowietrznik, kapturek, śruba przewodu
  const bl = node(`${id}_bleeder`, cal); bl.position.set(-w * 0.32, h * 0.62, 0.034); { const p = adder(bl); p(cyl(0.0035, 0.012, 14), m.bolt, [0, 0, 0]); p(cyl(0.0052, 0.006, 6), m.bolt, [0, 0.008, 0]); p(cyl(0.0032, 0.01, 14, 0.0026), m.bolt, [0, 0.016, 0]); }
  const cap = node(`${id}_cap`, cal); cap.position.set(-w * 0.32, h * 0.62 + 0.014, 0.034); adder(cap)(lathe([[0.0001, 0.013], [0.004, 0.012], [0.0055, 0.004], [0.006, 0]], 18), m.rubber);
  { a(cyl(0.0075, 0.007, 6), m.bolt, [w * 0.24, h * 0.62 + 0.008, 0.032]); a(cyl(0.008, 0.008, 20), m.alu, [w * 0.24, h * 0.62 + 0.001, 0.032]); }
  // prowadnice
  const sl = node(`${id}_slides`, cal); for (const x of [-w * 0.6, w * 0.6]) { const p = adder(sl); p(cylZ(0.0045, 0.05), m.steel, [x, h * 0.18, 0.008]); for (let i = 0; i < 4; i++) p(cylZ(0.0075 - (i % 2) * 0.0015, 0.004), m.rubber, [x, h * 0.18, 0.02 + i * 0.004]); a(box(0.02, 0.022, 0.016, 0.004), mat, [x * 0.93, h * 0.18, 0.038]); }
  return cal;
}

export function bolt(node: NodeFn, id: string, parent: THREE.Object3D, p: V3, axis: V3, m: Mats, r = 0.006, kind: 'hex' | 'socket' | 'phillips' = 'hex', len = 0.022): THREE.Group {
  const n = node(id, parent); n.position.set(...p); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...axis).normalize());
  n.add(...boltGeo(m, r, kind, len).children); n.userData.bolt = kind; return n;
}

/* ---------- pompa hamulcowa ---------- */

export function buildReservoir(id: string, parent: THREE.Object3D, node: NodeFn, m: Mats, W = 0.056, D = 0.038, H = 0.026): THREE.Group {
  const r = node(id, parent), a = adder(r), t = 0.003;
  for (const [w, d, x, z] of [[W, t, 0, D / 2], [W, t, 0, -D / 2], [t, D, W / 2, 0], [t, D, -W / 2, 0]] as const) a(box(w, H, d, 0.001), m.cover, [x, 0, z]);
  a(box(W, t, D, 0.001), m.cover, [0, -H / 2, 0]);
  const fo = node(`${id}_old`, r); adder(fo)(new THREE.BoxGeometry(W - t * 2, 0.001, D - t * 2), m.fluidOld, [0, 0, 0]); fo.position.y = H * 0.22;
  const fn = node(`${id}_new`, r); adder(fn)(new THREE.BoxGeometry(W - t * 2, 0.001, D - t * 2), m.fluidNew, [0, 0, 0]); fn.position.y = H * 0.22; fn.visible = false;
  const dia = node(`${id}_membrane`, r); dia.position.y = H / 2 + 0.001; { const p = adder(dia); p(box(W, 0.002, D, 0.0008), m.rubber); p(box(W * 0.7, 0.006, D * 0.6, 0.002), m.rubber, [0, -0.003, 0]); }
  const lid = node(`${id}_lid`, r); lid.position.y = H / 2 + 0.005; { const p = adder(lid); p(box(W + 0.003, 0.006, D + 0.003, 0.0025), m.cover); p(box(W * 0.55, 0.0015, D * 0.5, 0.0005), m.plastic, [0, 0.0035, 0]); }
  for (const [i, x] of [W * 0.36, -W * 0.36].entries()) bolt(node, `${id}_screw${i + 1}`, r, [x, H / 2 + 0.008, i ? -D * 0.3 : D * 0.3], [0, 1, 0], m, 0.0034, 'phillips', 0.012);
  return r;
}

/* ---------- silnik ---------- */

export function buildEngine(root: THREE.Object3D, node: NodeFn, m: Mats) {
  const e = node('engine', root), a = adder(e);
  a(extrude(rounded([[0.225, 0.285], [0.245, 0.37], [0.215, 0.455], [0.08, 0.485], [-0.06, 0.475], [-0.125, 0.425], [-0.12, 0.33], [-0.05, 0.272], [0.1, 0.255]], 0.28), 0.172, 0.008), m.engine);
  a(extrude(rounded([[0.20, 0.25], [0.19, 0.27], [-0.02, 0.27], [-0.03, 0.25], [0.02, 0.236], [0.15, 0.236]], 0.3), 0.12, 0.005), m.engine);
  // prawa pokrywa sprzęgła
  a(extrude(rounded([[0.205, 0.30], [0.225, 0.385], [0.17, 0.455], [0.04, 0.47], [-0.05, 0.42], [-0.06, 0.33], [0.0, 0.283], [0.12, 0.27]], 0.3), 0.034, 0.008), m.cover, [0, 0, 0.1]);
  a(latheZ([[0.072, 0], [0.07, 0.01], [0.064, 0.024], [0.05, 0.03], [0.0001, 0.031]], 56), m.cover, [0.045, 0.372, 0.112]); a(latheZ([[0.041, 0], [0.041, 0.0025], [0.038, 0.0035], [0.036, 0.0025], [0.036, 0]], 48), m.engine, [0.045, 0.372, 0.1425]);
  { const ow = node('oilWindow', e), w = adder(ow); ow.position.set(0.158, 0.335, 0.118); w(latheZ([[0.0115, 0.0], [0.0115, 0.006], [0.0165, 0.006], [0.0175, 0.0]], 36), m.steel); w(cylZ(0.0118, 0.003), m.plate, [0, 0, 0.0005]); w(extrude(rounded([[-0.0112, -0.001], [0.0112, -0.001], [0.0085, -0.0075], [0, -0.0112], [-0.0085, -0.0075]], 0.1), 0.001, 0.0002), m.fluidOld, [0, 0, 0.003]); w(cylZ(0.0113, 0.0012), m.clear, [0, 0, 0.0045]); for (const y of [0.0045, -0.0045]) w(box(0.006, 0.0009, 0.0008, 0.0002), m.dark, [0.0145, y, 0.0064]); }
  // lewa pokrywa alternatora i zębatki
  a(extrude(rounded([[0.21, 0.30], [0.225, 0.40], [0.15, 0.462], [0.02, 0.455], [-0.015, 0.38], [0.02, 0.29], [0.12, 0.272]], 0.3), 0.03, 0.008), m.cover, [0, 0, -0.098]);
  a(latheZ([[0.0001, -0.026], [0.046, -0.025], [0.06, -0.017], [0.065, 0]], 56), m.cover, [0.115, 0.368, -0.108]);
  for (const s of [1, -1]) for (const [x, y] of [[0.195, 0.31], [0.21, 0.39], [0.15, 0.448], [0.04, 0.455], [0.03, 0.297], [0.12, 0.282]] as const) a(cylZ(0.0062, 0.012, 6), m.bolt, [x, y, s === 1 ? 0.12 : -0.115]);
  // cylinder z żebrami, pochylony do przodu
  const top = new THREE.Group(); top.position.set(0.13, 0.47, 0); top.rotation.z = -0.2; e.add(top); const c = adder(top);
  c(box(0.092, 0.13, 0.098, 0.012), m.engine, [0, 0.05, 0]);
  for (let i = 0; i < 9; i++) c(extrude(rounded([[-0.066, -0.0017], [0.066, -0.0017], [0.066, 0.0017], [-0.066, 0.0017]], 0.3), 0.138, 0.0008), m.engine, [0, 0.004 + i * 0.0108, 0]);
  c(box(0.12, 0.05, 0.124, 0.012), m.engine, [0, 0.128, 0]); for (let i = 0; i < 3; i++) c(box(0.128, 0.0035, 0.134, 0.001), m.engine, [0, 0.112 + i * 0.014, 0]);
  c(loft([[-0.056, 0.165, 0.012, 0.014, 0.05, 3, 3], [-0.03, 0.168, 0.024, 0.02, 0.058, 3, 3], [0.03, 0.168, 0.024, 0.02, 0.058, 3, 3], [0.056, 0.165, 0.012, 0.014, 0.05, 3, 3]]), m.cover);
  c(cylZ(0.019, 0.02), m.cover, [0.01, 0.135, 0.07]); c(cylZ(0.012, 0.004, 6), m.bolt, [0.01, 0.135, 0.081]);
  c(cyl(0.006, 0.05), m.plastic, [0.05, 0.13, -0.082], [Math.PI / 2.2, 0, 0]); c(cyl(0.011, 0.035), m.rubber, [0.05, 0.142, -0.1], [Math.PI / 2.2, 0, 0]);
  // dolot z wtryskiem
  a(tube([[0.085, 0.605, 0], [0.045, 0.612, 0], [0.0, 0.61, 0]], 0.02, 14), m.rubber); a(cyl(0.025, 0.05), m.alu, [0.015, 0.612, 0], [0, 0, Math.PI / 2]); a(cyl(0.007, 0.04), m.plastic, [0.05, 0.645, 0.0], [0, 0, 0.5]);
  a(box(0.15, 0.12, 0.13, 0.02), m.plastic, [-0.10, 0.605, 0]);
  a(tube([[0.10, 0.64, -0.12], [0.16, 0.68, -0.09], [0.2, 0.70, -0.03]], 0.004, 16), m.rubber);
  // rozrusznik, wlew i spust oleju
  a(cylZ(0.024, 0.09), m.cover, [0.0, 0.50, 0.0]);
  const fill = node('oilFiller', e); fill.position.set(-0.03, 0.43, 0.118); fill.rotation.x = Math.PI / 2; { const p = adder(fill); p(cyl(0.014, 0.012, 24), m.plastic, [0, 0.006, 0]); p(box(0.022, 0.01, 0.005, 0.0015), m.plastic, [0, 0.016, 0]); p(cyl(0.004, 0.07, 10), m.plastic, [0, -0.035, 0]); }
  bolt(node, 'oilDrain', e, [0.085, 0.233, 0.01], [0, -1, 0], m, 0.0095, 'hex', 0.02);
  const washer = node('drainWasher', e); washer.position.set(0.085, 0.2335, 0.01); adder(washer)(new THREE.TorusGeometry(0.0115, 0.0016, 8, 30).rotateX(Math.PI / 2), m.gold);
  const sc = node('strainerCap', e); sc.position.set(0.055, 0.268, -0.112); sc.rotation.x = -Math.PI / 2; sc.userData.bolt = 'hex'; adder(sc)(cyl(0.016, 0.012, 6), m.bolt, [0, 0.008, 0]);
  const sn = node('strainer', e); sn.position.set(0.055, 0.268, -0.10); sn.rotation.x = -Math.PI / 2; { const p = adder(sn); p(cyl(0.011, 0.034, 20), m.gold, [0, -0.02, 0]); p(new THREE.TorusGeometry(0.0115, 0.0014, 8, 24).rotateX(Math.PI / 2), m.steel, [0, -0.002, 0]); }
  // osłona przed kołem, klakson
  a(loft([[0.225, 0.30, 0.055, 0.075, 0.05, 3, 3], [0.262, 0.30, 0.075, 0.085, 0.075, 3, 3], [0.30, 0.31, 0.055, 0.06, 0.055, 3, 3]], 20, 28), m.plastic);
  a(latheZ([[0.0001, 0.012], [0.02, 0.012], [0.036, 0.008], [0.038, -0.004], [0.012, -0.018], [0.0001, -0.018]], 40).rotateY(Math.PI / 2), m.plastic, [0.372, 0.545, -0.045]);
  return e;
}

export function buildFrame(root: THREE.Object3D, m: Mats) {
  const a = adder(root), side = (g: THREE.BufferGeometry) => both(root, g, m.frame);
  a(cyl(0.027, 0.17), m.frame, [0.388, 0.835, 0], [0, 0, 0.436]);
  side(tube([[0.375, 0.835, 0.012], [0.27, 0.735, 0.055], [0.08, 0.68, 0.07], [-0.12, 0.62, 0.085], [-0.17, 0.52, 0.09], [-0.175, 0.40, 0.088]], 0.016, 50));
  side(tube([[-0.12, 0.62, 0.085], [-0.28, 0.69, 0.088], [-0.52, 0.775, 0.08], [-0.76, 0.83, 0.05]], 0.0125, 40));
  side(tube([[-0.175, 0.47, 0.088], [-0.33, 0.62, 0.092], [-0.5, 0.75, 0.082]], 0.0105, 30));
  a(tube([[0.40, 0.76, 0], [0.352, 0.62, 0], [0.318, 0.48, 0]], 0.018, 30), m.frame);
  side(tube([[0.32, 0.485, 0.0], [0.30, 0.44, 0.03], [0.268, 0.39, 0.04]], 0.013, 18));
  side(extrude(rounded([[-0.115, 0.52], [-0.205, 0.53], [-0.225, 0.40], [-0.19, 0.29], [-0.11, 0.275], [-0.095, 0.36]], 0.25), 0.007, 0.002).translate(0, 0, 0.099));
  a(cylZ(0.012, 0.21), m.steel, [-0.17, 0.385, 0]); a(cylZ(0.015, 0.012, 6), m.bolt, [-0.17, 0.385, 0.108]);
}

export function buildPipe(n: THREE.Object3D, m: Mats) {
  adder(n)(tube([[0.205, 0.588, -0.012], [0.262, 0.58, -0.022], [0.305, 0.52, -0.044], [0.298, 0.40, -0.066], [0.262, 0.27, -0.066], [0.212, 0.196, -0.04], [0.15, 0.188, 0.01], [0.05, 0.198, 0.072], [-0.06, 0.214, 0.112], [-0.17, 0.236, 0.148], [-0.28, 0.274, 0.171], [-0.35, 0.301, 0.177]], 0.0185, 120, 20), m.exhaust);
  adder(n)(new THREE.TorusGeometry(0.024, 0.006, 10, 30).rotateY(Math.PI / 2), m.steel, [0.208, 0.588, -0.012]);
}

/** Amortyzator centralny z żółtą sprężyną ukryty pod kanapą. */
export function buildShock(root: THREE.Object3D, m: Mats, spring: THREE.Material = m.cover) {
  const g = new THREE.Group(), a = adder(g), A = new THREE.Vector3(-0.255, 0.425, 0), B = new THREE.Vector3(-0.16, 0.66, 0), L = A.distanceTo(B);
  root.add(g); g.position.copy(A); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  a(cyl(0.017, L * 0.55), m.steel, [0, L * 0.3, 0]); a(cyl(0.007, L), m.chrome, [0, L * 0.5, 0]);
  const pts: V3[] = []; for (let i = 0; i <= 90; i++) { const t = i / 90; pts.push([Math.cos(t * 15 * Math.PI) * 0.03, 0.03 + t * (L - 0.06), Math.sin(t * 15 * Math.PI) * 0.03]); } a(tube(pts, 0.0052, 220, 8), spring);
}
export { mesh };
