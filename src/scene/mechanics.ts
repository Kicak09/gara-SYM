import * as THREE from 'three';
import { adder, both } from './bodywork';
import { RINGS } from './layout';
import { boltGeo, box, cyl, cylZ, extrude, latheZ, lathe, merge, mesh, rounded, sweep, texture, tube, type Mats, type V3 } from './kit';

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
/** Koło w częściach. `k` to końcówka nazw: F przód, R tył. */
export function buildWheel(w: THREE.Object3D, node: NodeFn, k: 'F' | 'R', m: Mats, o: { R: number; W: number; rimW: number; disc: { r: number; z: number; holes: number }; sprocket?: { r: number; z: number } }, tyre: THREE.Object3D = w) {
  const a = adder(w), rb = 0.2159, { rimW } = o;
  buildTyre(tyre, o.R, o.W, rimW);
  const rw = rimW / 2;
  a(latheZ([[rb - 0.022, -rw * 0.62], [rb - 0.012, -rw * 0.9], [rb + 0.009, -rw], [rb + 0.0105, -rw + 0.004], [rb - 0.002, -rw + 0.008], [rb - 0.012, 0], [rb - 0.002, rw - 0.008], [rb + 0.0105, rw - 0.004], [rb + 0.009, rw], [rb - 0.012, rw * 0.9], [rb - 0.022, rw * 0.62], [rb - 0.026, 0], [rb - 0.022, -rw * 0.62]], 96), m.rim);
  for (const g of spokes(rb - 0.022, 0.03)) a(g, m.rim);
  const rear = k === 'R';
  a(latheZ(rear ? [[0.0225, -0.036], [0.0225, -0.05], [0.032, -0.05], [0.034, -0.03], [0.05, -0.028], [0.05, -0.05], [0.0545, -0.05], [0.0545, -0.02], [0.046, 0.0], [0.046, 0.018], [0.036, 0.03], [0.034, 0.052], [0.0225, 0.052], [0.0225, 0.036], [0.014, 0.036], [0.014, -0.036], [0.0225, -0.036]]
    : [[0.0225, -0.036], [0.0225, -0.05], [0.032, -0.05], [0.036, -0.03], [0.046, -0.018], [0.046, 0.018], [0.036, 0.03], [0.034, 0.052], [0.0225, 0.052], [0.0225, 0.036], [0.014, 0.036], [0.014, -0.036], [0.0225, -0.036]], 48), m.rim);
  /* łożyska, uszczelki i tulejka między nimi */
  const ann = (r0: number, r1: number, h: number) => latheZ([[r0, -h / 2], [r1, -h / 2], [r1, h / 2], [r0, h / 2], [r0, -h / 2]], 40);
  for (const [sd, z] of [['R', 1], ['L', -1]] as const) {
    const b = node(`bear${k}_${sd}`, w), p = adder(b); b.position.z = 0.0425 * z + (z > 0 ? 0.001 : 0);
    p(ann(0.018, 0.0222, 0.011), m.steel); p(ann(0.0085, 0.012, 0.011), m.steel); p(ann(0.012, 0.018, 0.007), m.cover); for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; p(new THREE.SphereGeometry(0.0029, 10, 8), m.chrome, [Math.cos(t) * 0.015, Math.sin(t) * 0.015, 0.0022 * z]); }
    const sl = node(`seal${k}_${sd}`, w); sl.position.z = z > 0 ? 0.0505 : -0.0495; adder(sl)(ann(0.0125, 0.0224, 0.004), m.rubber); adder(sl)(ann(0.0175, 0.0185, 0.0046), m.steel);
  }
  adder(node(`dist${k}`, w))(ann(0.0088, 0.0118, 0.072), m.alu);
  const { r, z, holes } = o.disc, dn = node(`disc${k}`, w), d = adder(dn);
  d(discGeo(r, r * 0.68, 0.0042, holes), m.disc, [0, 0, z]);
  for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2 + 0.3; d(extrude(rounded([[0.028, -0.014], [r * 0.7, -0.008], [r * 0.76, 0], [r * 0.7, 0.008], [0.028, 0.014]], 0.3), 0.005, 0.001).rotateZ(an), m.disc, [0, 0, z]); }
  d(discGeo(0.036, 0.0232, 0.005, 0), m.disc, [0, 0, z]); a(ann(0.0235, 0.05, z - 0.05), m.rim).position.z = (z + 0.046) / 2;
  ringBolts(node, `disc${k}Bolts`, dn, m);
  if (o.sprocket) {
    const cu = node('cushR', w), u = adder(cu); for (let i = 0; i < 4; i++) { const an = (i / 4) * Math.PI * 2; for (const e of [0.28, -0.28]) u(box(0.012, 0.019, 0.02, 0.003), m.rubber, [Math.cos(an + e) * 0.0415, Math.sin(an + e) * 0.0415, -0.0405], [0, 0, an + e]); }
    const fl = node('flangeR', w), f = adder(fl); f(ann(0.0165, 0.062, 0.006), m.rim, [0, 0, -0.0755]); f(ann(0.0165, 0.0545, 0.02), m.rim, [0, 0, -0.0625]); for (let i = 0; i < 4; i++) { const an = (i / 4) * Math.PI * 2; f(box(0.014, 0.009, 0.022, 0.002), m.rim, [Math.cos(an) * 0.0415, Math.sin(an) * 0.0415, -0.0425], [0, 0, an]); }
    const sp = node('sprocketR', fl); adder(sp)(sprocketGeo(o.sprocket.r, 41, 0.006, true), m.steel, [0, 0, o.sprocket.z]); ringBolts(node, 'sprocketRNuts', sp, m);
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

/** Komplet śrub jednej części. Każdy łeb ma też własny punkt `id#n`, do którego idzie klucz. */
export function ringBolts(node: NodeFn, id: string, parent: THREE.Object3D, m: Mats): THREE.Group {
  const R = RINGS[id]!, g = node(id, parent); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...R.axis).normalize()); g.userData.bolt = R.kind;
  const inv = g.quaternion.clone().invert();
  R.at.forEach((p, i) => { const q = new THREE.Vector3(...p).applyQuaternion(inv), b = boltGeo(m, R.r, R.kind, R.len); b.position.copy(q); g.add(b); const at = node(`${id}#${i}`, g); at.position.copy(q); at.userData.bolt = R.kind; });
  return g;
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

export function buildFrame(root: THREE.Object3D, m: Mats) {
  const a = adder(root), side = (g: THREE.BufferGeometry) => both(root, g, m.frame);
  a(cyl(0.027, 0.122), m.frame, [0.3677, 0.8252, 0], [0, 0, 0.436]);
  side(tube([[0.375, 0.835, 0.012], [0.27, 0.735, 0.055], [0.08, 0.68, 0.07], [-0.12, 0.62, 0.085], [-0.17, 0.52, 0.09], [-0.175, 0.40, 0.088]], 0.016, 50));
  side(tube([[-0.12, 0.62, 0.085], [-0.28, 0.69, 0.088], [-0.52, 0.775, 0.08], [-0.76, 0.83, 0.05]], 0.0125, 40));
  side(tube([[-0.175, 0.47, 0.088], [-0.33, 0.62, 0.092], [-0.5, 0.75, 0.082]], 0.0105, 30));
  a(tube([[0.40, 0.76, 0], [0.352, 0.62, 0], [0.318, 0.48, 0]], 0.018, 30), m.frame);
  side(tube([[0.32, 0.485, 0.0], [0.30, 0.44, 0.03], [0.268, 0.39, 0.04]], 0.013, 18));
  side(extrude(rounded([[-0.115, 0.52], [-0.205, 0.53], [-0.225, 0.40], [-0.19, 0.29], [-0.11, 0.275], [-0.095, 0.36]], 0.25), 0.007, 0.002).translate(0, 0, 0.099));
}

export function buildPipe(n: THREE.Object3D, m: Mats) {
  adder(n)(tube([[0.205, 0.588, -0.012], [0.262, 0.58, -0.022], [0.305, 0.52, -0.044], [0.298, 0.40, -0.066], [0.262, 0.27, -0.066], [0.212, 0.196, -0.04], [0.15, 0.188, 0.01], [0.05, 0.198, 0.072], [-0.06, 0.214, 0.112], [-0.17, 0.236, 0.148], [-0.28, 0.274, 0.171], [-0.35, 0.301, 0.177]], 0.0185, 120, 20), m.exhaust);
  adder(n)(extrude(rounded([[-0.043, -0.012], [-0.014, -0.027], [0.014, -0.027], [0.043, -0.012], [0.043, 0.012], [0.014, 0.027], [-0.014, 0.027], [-0.043, 0.012]], 0.3), 0.007, 0.001, [{ x: 0, y: 0, r: 0.019 }]).rotateY(Math.PI / 2), m.steel, [0.2125, 0.588, -0.012]);
}

/** Śruba przechodząca na wylot: łeb po prawej, nakrętka po lewej. */
export function throughBolt(node: NodeFn, id: string, parent: THREE.Object3D, p: V3, len: number, r: number, m: Mats) {
  const b = node(id, parent), n = node(`${id}Nut`, parent); b.position.set(p[0], p[1], p[2] + len / 2); b.rotation.x = Math.PI / 2; b.userData.bolt = 'hex';
  adder(b)(cyl(r * 0.62, len, 18), m.steel, [0, -len / 2, 0]); adder(b)(cyl(r, r * 0.9, 6), m.bolt, [0, r * 0.55, 0]); adder(b)(cyl(r * 1.35, r * 0.24, 22), m.bolt, [0, r * 0.1, 0]);
  n.position.set(p[0], p[1], p[2] - len / 2); n.rotation.x = -Math.PI / 2; n.userData.bolt = 'hex'; adder(n)(cyl(r, r, 6), m.bolt, [0, r * 0.5, 0]); adder(n)(cyl(r * 1.35, r * 0.24, 22), m.bolt, [0, r * 0.05, 0]);
}

/** Amortyzator centralny z żółtą sprężyną ukryty pod kanapą. */
export function buildShock(root: THREE.Object3D, m: Mats, spring: THREE.Material = m.cover) {
  const g = new THREE.Group(), a = adder(g), A = new THREE.Vector3(-0.255, 0.425, 0), B = new THREE.Vector3(-0.16, 0.66, 0), L = A.distanceTo(B);
  root.add(g); g.position.copy(A); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  for (const y of [0, L]) { a(cylZ(0.0145, 0.03), m.steel, [0, y, 0]); a(cylZ(0.0095, 0.034), m.rubber, [0, y, 0]); }
  a(cyl(0.017, L * 0.55), m.steel, [0, L * 0.3, 0]); a(cyl(0.007, L), m.chrome, [0, L * 0.5, 0]);
  const pts: V3[] = []; for (let i = 0; i <= 90; i++) { const t = i / 90; pts.push([Math.cos(t * 15 * Math.PI) * 0.03, 0.03 + t * (L - 0.06), Math.sin(t * 15 * Math.PI) * 0.03]); } a(tube(pts, 0.0052, 220, 8), spring);
}
export { mesh };
