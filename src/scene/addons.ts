import * as THREE from 'three';
import { adder, both, decal } from './bodywork';
import { box, cyl, cylZ, extrude, lathe, latheZ, loft, rounded, shell, surf, sweep, texture, tube, type Mats, type V3 } from './kit';

export interface AddonCtx { tilt: THREE.Object3D; face: THREE.Object3D; swing: THREE.Object3D; wheelF: THREE.Object3D; wheelR: THREE.Object3D; frame: THREE.Object3D; stand: THREE.Object3D; shellTank: THREE.Mesh; rearAxle: { x: number; y: number }; shock: (root: THREE.Object3D, spring: THREE.Material) => void; tyre: (root: THREE.Object3D, R: number, W: number) => void }
type NodeFn = (id: string, parent?: THREE.Object3D) => THREE.Group;

/** Części do przymierzenia. Każda jest ukrytym węzłem `x:…`, który zakładka „Dodatki” włącza na motocyklu. */
export function buildAddons(mk: NodeFn, m: Mats, c: AddonCtx): void {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o), phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
  const node = (id: string, parent: THREE.Object3D = c.tilt) => { const n = mk(`x:${id}`, parent); n.visible = false; return n; };
  const smoke = phys({ color: '#15181b', roughness: 0.06, transparent: true, opacity: 0.62, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const clear = phys({ color: '#e6f0f5', roughness: 0.05, transparent: true, opacity: 0.24, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const black = std({ color: '#16181a', roughness: 0.5, metalness: 0.45 }), fabric = std({ color: '#24272b', roughness: 0.96 }), satin = std({ color: '#b9bec3', roughness: 0.34, metalness: 0.95 });
  const led = phys({ color: '#f39a1e', roughness: 0.2, clearcoat: 1, emissive: '#7a3a00' });

  /* ---------- szyby ---------- */
  const row = (y: number, x: number, w: number, bow: number): V3[] => [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k): V3 => [x - bow * k * k, y + 0.012 * (1 - k * k), w * k]);
  const short = node('screenShort', c.face); adder(short)(shell([row(1.03, 0.578, 0.085, 0.05), row(1.10, 0.541, 0.118, 0.075), row(1.165, 0.485, 0.112, 0.075), row(1.205, 0.436, 0.07, 0.04)], { nu: 22, nv: 32, thick: 0.0032, out: [1, 0.4, 0], edge: 0.04 }), smoke);
  for (const z of [0.05, -0.05]) adder(short)(cyl(0.0055, 0.006, 16), m.bolt, [0.55, 1.075, z], [0, 0, -1]);
  const tallGeo = shell([row(0.965, 0.612, 0.13, 0.07), row(1.09, 0.578, 0.19, 0.105), row(1.22, 0.52, 0.205, 0.115), row(1.34, 0.448, 0.18, 0.10), row(1.425, 0.385, 0.115, 0.05)], { nu: 36, nv: 36, thick: 0.0035, out: [1, 0.4, 0], edge: 0.03 });
  for (const [id, mt] of [['screenTallClear', clear], ['screenTallSmoke', smoke]] as const) {
    const n = node(id, c.face), a = adder(n); a(tallGeo, mt);
    for (const s of [1, -1]) { a(tube([[0.332, 1.012, 0.10 * s], [0.40, 1.07, 0.11 * s], [0.515, 1.14, 0.12 * s]], 0.0055, 20), black); a(tube([[0.40, 0.90, 0.115 * s], [0.48, 0.96, 0.12 * s], [0.565, 1.02, 0.115 * s]], 0.0055, 20), black); for (const p of [[0.523, 1.143, 0.12], [0.574, 1.022, 0.115]] as const) a(cyl(0.009, 0.007, 20), m.cover, [p[0], p[1], p[2] * s], [0, 0, -1.2]); }
  }

  /* ---------- bagaż ---------- */
  const rk = adder(node('rack'));
  for (const s of [1, -1]) { rk(sweep([[-0.60, 0.888, 0.146 * s], [-0.72, 0.93, 0.138 * s], [-0.85, 0.978, 0.10 * s], [-0.96, 0.985, 0.085 * s]], [0.0035, 0.0035, 0.0035, 0.0035], [0.012, 0.012, 0.011, 0.01], 30, 10), black); for (const p of [[-0.62, 0.895, 0.149], [-0.73, 0.934, 0.142]] as const) rk(cylZ(0.0075, 0.007), m.bolt, [p[0], p[1], p[2] * s]); }
  rk(extrude(rounded([[-0.10, -0.095], [0.085, -0.105], [0.11, -0.05], [0.11, 0.05], [0.085, 0.105], [-0.10, 0.095]], 0.2), 0.008, 0.003, [{ x: 0.03, y: 0, r: 0.035 }, { x: -0.05, y: 0.045, r: 0.014 }, { x: -0.05, y: -0.045, r: 0.014 }]).rotateX(-Math.PI / 2), black, [-0.945, 0.994, 0]);
  const tb = node('topbox'), t = adder(tb), bx = (x: number, y: number, up: number, dn: number, w: number, n1 = 4, n2 = 4): [number, number, number, number, number, number, number] => [x, y, up, dn, w, n1, n2];
  t(loft([bx(-1.158, 1.09, 0.05, 0.05, 0.12), bx(-1.146, 1.09, 0.075, 0.07, 0.175), bx(-1.08, 1.09, 0.08, 0.085, 0.21), bx(-0.90, 1.09, 0.08, 0.088, 0.215), bx(-0.79, 1.09, 0.08, 0.08, 0.20), bx(-0.752, 1.09, 0.07, 0.06, 0.15), bx(-0.745, 1.09, 0.03, 0.03, 0.08)], 40, 56), m.plastic);
  t(loft([bx(-1.162, 1.175, 0.04, 0.008, 0.12), bx(-1.15, 1.175, 0.075, 0.01, 0.178), bx(-1.08, 1.175, 0.118, 0.01, 0.213, 3.4), bx(-0.92, 1.175, 0.138, 0.01, 0.216, 3.2), bx(-0.80, 1.175, 0.115, 0.01, 0.20, 3.2), bx(-0.752, 1.175, 0.06, 0.01, 0.15), bx(-0.742, 1.175, 0.02, 0.008, 0.08)], 40, 56), black);
  t(loft([bx(-1.166, 1.125, 0.022, 0.022, 0.13), bx(-1.15, 1.125, 0.024, 0.024, 0.184), bx(-1.12, 1.125, 0.022, 0.022, 0.206), bx(-1.09, 1.125, 0.004, 0.004, 0.20)], 14, 48), m.red);
  t(box(0.012, 0.035, 0.05, 0.004), satin, [-1.166, 1.185, 0]);
  const ca = adder(node('carrier'));
  ca(tube([[-0.66, 0.925, 0.088], [-0.80, 0.992, 0.09], [-0.97, 0.998, 0.082], [-1.03, 0.998, 0.045], [-1.035, 0.998, 0], [-1.03, 0.998, -0.045], [-0.97, 0.998, -0.082], [-0.80, 0.992, -0.09], [-0.66, 0.925, -0.088]], 0.0065, 80, 14), black);
  for (const x of [-0.83, -0.895, -0.96]) ca(cylZ(0.0048, 0.174), black, [x, 0.997, 0]);
  for (const s of [1, -1]) { ca(tube([[-0.90, 0.995, 0.086 * s], [-0.905, 0.96, 0.075 * s], [-0.885, 0.925, 0.066 * s]], 0.0055, 14), black); ca(cylZ(0.0075, 0.012), m.bolt, [-0.67, 0.922, 0.094 * s]); }
  const tg = adder(node('tailbag'));
  tg(loft([[-0.855, 0.99, 0.045, 0.05, 0.07, 3, 3], [-0.83, 0.995, 0.085, 0.055, 0.105, 3, 3], [-0.72, 0.99, 0.125, 0.06, 0.128, 2.8, 3], [-0.61, 0.975, 0.12, 0.055, 0.128, 2.8, 3], [-0.565, 0.965, 0.07, 0.04, 0.10, 3, 3], [-0.555, 0.96, 0.02, 0.02, 0.05]], 40, 44), fabric);
  tg(tube([[-0.83, 1.07, 0.072], [-0.70, 1.125, 0.075], [-0.58, 1.07, 0.072]], 0.003, 24), m.dark); tg(tube([[-0.83, 1.07, -0.072], [-0.70, 1.125, -0.075], [-0.58, 1.07, -0.072]], 0.003, 24), m.dark);
  for (const x of [-0.64, -0.79]) for (const s of [1, -1]) tg(sweep([[x, 1.06, 0.123 * s], [x, 0.96, 0.137 * s], [x - 0.005, 0.885, 0.128 * s]], [0.0025, 0.0025, 0.0025], [0.011, 0.011, 0.011], 14, 8), m.dark);

  /* ---------- lusterka, klamki, końcówki ---------- */
  const E = new THREE.Vector3(0.208, 1.026, 0.372), D = new THREE.Vector3(0.208 - 0.303, 1.026 - 1.0505, 0.372 - 0.225).normalize();
  const side = (sg: 1 | -1) => ({ dir: new THREE.Vector3(D.x, D.y, D.z * sg), at: (k: number): V3 => [E.x + D.x * k, E.y + D.y * k, (E.z + D.z * k) * sg], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(D.x, D.y, D.z * sg)) });
  const mb = adder(node('mirrorsBarEnd', c.face)), wt = adder(node('barWeights', c.face)), ms = adder(node('mirrorsSport', c.face)), lv = adder(node('levers', c.face));
  for (const sg of [1, -1] as const) {
    const S = side(sg), put = (add: ReturnType<typeof adder>, g: THREE.BufferGeometry, mt: THREE.Material, k: number) => { const o = add(g, mt, S.at(k)); o.quaternion.copy(S.q); };
    put(mb, cyl(0.0165, 0.02, 28), black, 0.002); const e = S.at(0.012), r: V3 = [e[0] + 0.035, e[1] + 0.085, e[2] + 0.035 * sg];
    mb(tube([e, [e[0] + 0.012, e[1] + 0.03, e[2] + 0.02 * sg], [r[0] + 0.004, r[1] - 0.035, r[2]]], 0.0055, 16), black);
    mb(lathe([[0.0001, 0.012], [0.03, 0.011], [0.043, 0.004], [0.045, -0.002], [0.0435, -0.004]], 48).rotateZ(-Math.PI / 2), black, r, [0, -0.14 * sg, 0.08]); mb(new THREE.CircleGeometry(0.0432, 48).rotateY(-Math.PI / 2), m.chrome, [r[0] - 0.0035, r[1], r[2]], [0, -0.14 * sg, 0.08]);
    put(wt, lathe([[0.0001, -0.012], [0.0165, -0.012], [0.0195, -0.006], [0.0195, 0.03], [0.0185, 0.034], [0.0195, 0.038], [0.0195, 0.052], [0.016, 0.057], [0.0001, 0.057]], 40), satin, 0.0);
    ms(cyl(0.0085, 0.03, 20), black, [0.327, 1.066, 0.152 * sg]);
    ms(sweep([[0.327, 1.078, 0.152 * sg], [0.345, 1.135, 0.185 * sg], [0.368, 1.18, 0.255 * sg], [0.372, 1.192, 0.31 * sg]], [0.008, 0.008, 0.007, 0.007], [0.005, 0.005, 0.0045, 0.0045], 26, 12), black);
    const face = rounded([[-0.075, -0.012], [-0.055, 0.03], [0.07, 0.036], [0.092, 0.012], [0.078, -0.026], [-0.03, -0.03]].map(([x, y]): [number, number] => [x! * sg, y!]), 0.18);
    ms(extrude(face, 0.016, 0.006).rotateY(-Math.PI / 2), black, [0.382, 1.206, 0.362 * sg], [0, -0.18 * sg, 0.05]); ms(extrude(face, 0.001, 0.0004).scale(0.88, 0.82, 1).rotateY(-Math.PI / 2), m.chrome, [0.3725, 1.206, 0.361 * sg], [0, -0.18 * sg, 0.05]);
    // krótkie, regulowane klamki
    lv(sweep([[0.328, 1.042, 0.215 * sg], [0.334, 1.037, 0.245 * sg], [0.318, 1.03, 0.29 * sg], [0.292, 1.022, 0.335 * sg]], [0.006, 0.0075, 0.0065, 0.006], [0.006, 0.0055, 0.005, 0.0055], 26, 12), black); lv(cylZ(0.0085, 0.012), m.toolRed, [0.338, 1.038, 0.236 * sg]); lv(cyl(0.006, 0.018, 20), m.bolt, [0.328, 1.042, 0.215 * sg]);
  }
  const ph = node('phone', c.face), pa = adder(ph);
  pa(cylZ(0.0165, 0.02), black, [0.334, 0.993, 0.002]); pa(cyl(0.006, 0.05, 16), black, [0.327, 1.022, 0]); 
  const scr = texture(300, 600, (g) => { g.fillStyle = '#dfe6dc'; g.fillRect(0, 0, 300, 600); g.strokeStyle = '#fff'; g.lineWidth = 26; for (const p of [[0, 120, 300, 60], [40, 0, 120, 600], [0, 430, 300, 380], [230, 0, 190, 600]]) { g.beginPath(); g.moveTo(p[0]!, p[1]!); g.lineTo(p[2]!, p[3]!); g.stroke(); } g.strokeStyle = '#2f7df0'; g.lineWidth = 16; g.beginPath(); g.moveTo(120, 600); g.lineTo(84, 405); g.lineTo(212, 392); g.lineTo(228, 90); g.stroke(); g.fillStyle = '#17324f'; g.fillRect(0, 0, 300, 92); g.fillStyle = '#fff'; g.font = '700 44px Arial'; g.fillText('↑ 350 m', 28, 62); });
  const hold = new THREE.Group(); hold.position.set(0.312, 1.052, 0); hold.rotation.z = 0.62; ph.add(hold); adder(hold)(box(0.158, 0.009, 0.077, 0.003), m.dark); adder(hold)(new THREE.PlaneGeometry(0.069, 0.148), std({ map: scr, roughness: 0.25, emissive: '#ffffff', emissiveMap: scr, emissiveIntensity: 0.35 }), [0, 0.0082, 0]).quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
  for (const s of [1, -1]) adder(hold)(box(0.03, 0.022, 0.008, 0.003), black, [0, -0.002, 0.042 * s]);

  /* ---------- tył ---------- */
  const ts = adder(node('tailShort')), slim = (add: ReturnType<typeof adder>, p: V3, sg: number, f: number) => { add(tube([[p[0], p[1], p[2] - 0.06 * sg], [p[0], p[1], p[2] - 0.02 * sg]], 0.0055, 6), black); add(loft([[-0.026, 0, 0.004, 0.004, 0.004], [-0.018, 0, 0.0095, 0.0095, 0.009, 3, 3], [0.024, 0, 0.0075, 0.0075, 0.008, 3, 3], [0.032, 0, 0.002, 0.002, 0.002]], 14, 18).rotateY(sg > 0 ? -Math.PI / 2 : Math.PI / 2), black, p); add(box(0.003, 0.009, 0.038, 0.001), led, [p[0] + 0.0085 * f, p[1], p[2] + 0.002 * sg]); };
  ts(loft([[-0.935, 0.80, 0.012, 0.014, 0.032, 3], [-0.88, 0.818, 0.014, 0.012, 0.042, 3], [-0.76, 0.80, 0.016, 0.012, 0.055, 3]], 20, 24), black); ts(sweep([[-0.925, 0.80, 0], [-0.948, 0.765, 0], [-0.972, 0.71, 0]], [0.032, 0.036, 0.05], [0.006, 0.005, 0.004], 14, 12), black);
  const pl = new THREE.Group(); pl.position.set(-0.99, 0.69, 0); pl.rotation.z = -0.42; c.tilt.getObjectByName('x:tailShort')!.add(pl);
  const pm = texture(380, 300, (g) => { g.fillStyle = '#f3f4f4'; g.fillRect(0, 0, 380, 300); g.fillStyle = '#1d4fa3'; g.fillRect(0, 0, 46, 300); g.fillStyle = '#111'; g.font = '700 104px Arial'; g.textAlign = 'center'; g.fillText('WOLF', 212, 130); g.fillText('125', 212, 246); });
  adder(pl)(box(0.005, 0.156, 0.196, 0.002), black); adder(pl)(new THREE.PlaneGeometry(0.19, 0.15), std({ map: pm, roughness: 0.5 }), [-0.0062, 0, 0], [0, -Math.PI / 2, 0]); adder(pl)(box(0.014, 0.012, 0.05, 0.003), black, [-0.012, 0.088, 0]); adder(pl)(box(0.006, 0.03, 0.05, 0.002), m.red, [-0.008, -0.094, 0]);
  for (const s of [1, -1]) slim(ts, [-0.93, 0.80, 0.09 * s], s, -1);
  const lf = adder(node('ledFront', c.face)), lr = adder(node('ledRear')); for (const s of [1, -1]) { slim(lf, [0.455, 0.85, 0.178 * s], s, 1); lf(tube([[0.445, 0.848, 0.112 * s], [0.455, 0.85, 0.13 * s]], 0.0055, 5), black); slim(lr, [-0.952, 0.752, 0.105 * s], s, -1); }
  const hg = node('hugger', c.swing), R = c.rearAxle, arc = (off: number) => surf((u, v) => { const an = (28 + 92 * u) * (Math.PI / 180), x = 2 * v - 1, w = 0.074 - 0.006 * u - off, r = 0.335 - off - 0.03 * Math.abs(x) ** 3; return [R.x + Math.cos(an) * r, R.y + Math.sin(an) * r, x * w]; }, 50, 22);
  adder(hg)(arc(0), m.plastic); adder(hg)(arc(0.004), m.plastic); for (const s of [1, -1]) adder(hg)(shell([[[R.x + 0.315, R.y + 0.155, 0.071 * s], [R.x + 0.255, R.y + 0.20, 0.071 * s]], [[R.x + 0.28, R.y + 0.045, 0.088 * s], [R.x + 0.20, R.y + 0.05, 0.088 * s]]], { nu: 12, nv: 8, thick: 0.004, out: [0, 0, s] }), m.plastic);

  /* ---------- ochrona ---------- */
  const cr = adder(node('crash'));
  for (const s of [1, -1]) { cr(cylZ(0.0125, 0.075), satin, [0.225, 0.475, 0.128 * s]); cr(latheZ([[0.0001, -0.045], [0.02, -0.045], [0.0245, -0.03], [0.029, 0.018], [0.027, 0.034], [0.018, 0.041], [0.0001, 0.042]].map(([r, z]): [number, number] => [r!, z! * s]), 44), m.rubber, [0.225, 0.475, 0.205 * s]); cr(cylZ(0.009, 0.004), satin, [0.225, 0.475, 0.2475 * s]); cr(sweep([[0.30, 0.52, 0.05 * s], [0.265, 0.50, 0.10 * s], [0.225, 0.475, 0.116 * s]], [0.004, 0.004, 0.004], [0.014, 0.013, 0.014], 14, 8), black); }
  const pad = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => texture(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); });
  const cloth = (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = '#1b1e21'; g.fill(); g.save(); g.clip(); for (let y = 0; y < h; y += 14) for (let x = 0; x < w; x += 14) { g.fillStyle = ((x + y) / 14) % 4 < 2 ? '#34393d' : '#15181a'; g.fillRect(x, y, 14, 14); } g.restore(); g.lineWidth = 7; g.strokeStyle = '#0b0c0d'; g.stroke(); };
  const tp = node('tankpad'); tp.add(decal(c.shellTank, pad(260, 400, (g) => { g.beginPath(); g.moveTo(130, 14); g.bezierCurveTo(250, 40, 250, 120, 215, 220); g.bezierCurveTo(190, 300, 165, 340, 130, 390); g.bezierCurveTo(95, 340, 70, 300, 45, 220); g.bezierCurveTo(10, 120, 10, 40, 130, 14); cloth(g, 260, 400); }), [-0.115, 0.895, 0], [-0.8, 1, 0], [0.115, 0.17, 0.12]));
  for (const s of [1, -1] as const) tp.add(decal(c.shellTank, pad(400, 260, (g) => { g.beginPath(); g.moveTo(20, 190); g.lineTo(130, 40); g.lineTo(370, 20); g.lineTo(385, 120); g.lineTo(290, 235); g.lineTo(60, 240); g.closePath(); cloth(g, 400, 260); }), [0.015, 0.85, 0.13 * s], [-0.25, 0.1, s], [0.17, 0.09, 0.09]));
  const cs = adder(node('centreStand')); // złożona, przy motocyklu na stopce bocznej
  for (const s of [1, -1]) { cs(tube([[-0.185, 0.255, 0.075 * s], [-0.29, 0.215, 0.095 * s], [-0.43, 0.205, 0.135 * s], [-0.475, 0.212, 0.15 * s]], 0.0115, 30), black); cs(box(0.05, 0.012, 0.03, 0.004), black, [-0.485, 0.214, 0.152 * s], [0, 0, 0.5]); }
  cs(cylZ(0.0115, 0.19), black, [-0.29, 0.213, 0]); cs(cylZ(0.014, 0.18), black, [-0.185, 0.255, 0]); cs(tube([[-0.36, 0.208, -0.118], [-0.40, 0.235, -0.175], [-0.43, 0.25, -0.20]], 0.007, 16), black);
  const cowl: V3[][] = [
    [[0.306, 0.222, 0.035], [0.304, 0.213, 0.04], [0.295, 0.204, 0.03]], [[0.255, 0.252, 0.108], [0.25, 0.22, 0.115], [0.235, 0.194, 0.075]], [[0.12, 0.285, 0.158], [0.115, 0.235, 0.158], [0.105, 0.188, 0.098]],
    [[-0.03, 0.32, 0.170], [-0.045, 0.25, 0.168], [-0.055, 0.186, 0.105]], [[-0.10, 0.29, 0.168], [-0.13, 0.24, 0.164], [-0.15, 0.19, 0.105]], [[-0.235, 0.222, 0.150], [-0.25, 0.212, 0.150], [-0.26, 0.196, 0.12]],
  ];
  both(node('bellypan'), shell(cowl, { nu: 40, nv: 18, thick: 0.004 }), m.panel);
  adder(node('standPad', c.stand))(cyl(0.05, 0.007, 40), black, [-0.038, -0.2185, -0.134], [0.17, 0, 0]);

  /* ---------- wydech, zawieszenie, koła, kanapa ---------- */
  const ex = node('exhaustStock'), eg = new THREE.Group(), P: V3 = [-0.40, 0.315, 0.205], Q: V3 = [-0.86, 0.545, 0.222], d = new THREE.Vector3(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]), L = d.length(); ex.add(eg); eg.position.set(...P); eg.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize());
  const ea = adder(eg), ov = (k: number, x: number): [number, number, number, number, number, number, number] => [x, 0, 0.074 * k, 0.074 * k, 0.058 * k, 2.4, 2.4];
  ea(loft([ov(0.32, -0.05), ov(0.42, -0.01), ov(0.9, 0.07), ov(1, 0.12), ov(1, L * 0.8)], 30, 44), m.exhaust); ea(loft([ov(1.02, L * 0.78), ov(1.02, L * 0.86), ov(0.86, L * 0.97), ov(0.6, L)], 20, 44), satin); ea(loft([ov(0.42, L - 0.004), ov(0.36, L + 0.004)], 4, 32), m.dark); ea(loft([ov(1.03, L * 0.46), ov(1.03, L * 0.50)], 4, 44), satin);
  c.shock(node('shock', c.frame), phys({ color: '#d3201b', roughness: 0.35, clearcoat: 0.8 }));
  c.tyre(node('tyre140', c.wheelR), 0.3139, 0.14);
  for (const [id, mt] of [['Yellow', m.yellow], ['Red', phys({ color: '#cf1f1a', roughness: 0.4, clearcoat: 0.7 })]] as const) for (const [w, par, hw] of [['F', c.wheelF, 0.0445], ['R', c.wheelR, 0.0468]] as const) { const n = adder(node(`rim${id}${w}`, par)); for (const s of [1, -1]) n(latheZ([[0.2125, hw * s], [0.2235, (hw + 0.0006) * s], [0.2235, (hw + 0.0016) * s], [0.2125, (hw + 0.001) * s], [0.2125, hw * s]], 96), mt); }
  const net = texture(64, 64, (g) => { g.fillStyle = '#3a3f44'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#0c0d0e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 16 + (y % 2) * 8 + 4, y * 16 + 8, 5, 0, 7); g.fill(); } }, { repeat: [16, 16] });
  adder(node('seatMesh'))(loft([[-0.555, 0.835, 0.044, 0.02, 0.125, 3, 2.4], [-0.45, 0.80, 0.05, 0.03, 0.138, 2.8, 2.4], [-0.35, 0.77, 0.052, 0.03, 0.130, 2.5, 2.4], [-0.27, 0.755, 0.058, 0.03, 0.121, 2.3, 2.3], [-0.20, 0.76, 0.062, 0.03, 0.108, 2.2, 2.2], [-0.15, 0.775, 0.05, 0.02, 0.09, 2.2, 2.2]], 40, 40), std({ map: net, roughness: 0.95 }));
}
