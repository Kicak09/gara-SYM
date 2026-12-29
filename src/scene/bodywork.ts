import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ringBolts } from './mechanics';
import { box, cyl, extrude, lathe, loft, mesh, mirrorZ, rounded, shell, smooth, surf, sweep, texture, tube, type Mats, type Sec, type V3 } from './kit';

type Add = (g: THREE.BufferGeometry, m: THREE.Material, p?: V3, r?: V3) => THREE.Mesh;
export const adder = (parent: THREE.Object3D): Add => (g, m, p, r) => { const o = mesh(g, m, p, r); parent.add(o); return o; };
/** Przenosi początek układu części w dany punkt, żeby obracała się wokół siebie, a nie wokół środka motocykla. */
export const pivot = (n: THREE.Object3D, p: V3) => { const v = new THREE.Vector3(...p); for (const c of n.children) c.position.sub(v); n.position.add(v); };
/** Ten sam element po prawej (+z) i lewej (-z). */
export const both = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { parent.add(new THREE.Mesh(g, m), new THREE.Mesh(mirrorZ(g), m)); };

export function decal(target: THREE.Mesh, map: THREE.Texture, at: V3, dir: V3, size: V3, roll = 0): THREE.Mesh {
  if (target.geometry.userData.front) target = new THREE.Mesh(target.geometry.userData.front as THREE.BufferGeometry);
  target.updateMatrixWorld(true);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...dir), new THREE.Vector3(), new THREE.Vector3(Math.sin(roll), Math.cos(roll), 0)));
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, roughness: 0.35 });
  const o = new THREE.Mesh(new DecalGeometry(target, new THREE.Vector3(...at), e, new THREE.Vector3(...size)), m);
  o.userData.keep = true;
  return o;
}
const word = (text: string, font: string, fill: string, stroke?: string, w = 512, h = 160) => texture(w, h, (c) => {
  c.clearRect(0, 0, w, h); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (stroke) { c.lineWidth = 12; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(text, w / 2, h / 2, w - 24); }
  c.fillStyle = fill; c.fillText(text, w / 2, h / 2, w - 24);
});

/* Kształty zmierzone na fabrycznym rysunku z instrukcji SB125Ni str. 3 i serwisówki SB 250 Ni (to samo nadwozie). */
const TANK: Sec[] = [
  [-0.208, 0.803, 0.012, 0.012, 0.03], [-0.192, 0.808, 0.032, 0.022, 0.06, 2.2, 2.4], [-0.15, 0.825, 0.066, 0.042, 0.09, 2.2, 2.6], [-0.10, 0.838, 0.098, 0.063, 0.112, 2.2, 2.8],
  [-0.04, 0.85, 0.114, 0.056, 0.136, 2.3, 3], [0.04, 0.86, 0.118, 0.066, 0.166, 2.4, 3], [0.12, 0.86, 0.11, 0.088, 0.182, 2.5, 3], [0.20, 0.857, 0.094, 0.087, 0.186, 2.6, 3],
  [0.275, 0.852, 0.074, 0.082, 0.177, 2.8, 3.2], [0.33, 0.846, 0.058, 0.076, 0.156, 3, 3.4], [0.358, 0.838, 0.046, 0.066, 0.137, 3.4, 3.6], [0.367, 0.835, 0.036, 0.056, 0.122, 3.4, 3.6],
];
/** Środek zbiornika: wokół niego się obraca po zdjęciu. */
export const TANK_C: V3 = [0.08, 0.85, 0];
const st = (v: number, a0: number, b0: number) => { const t = Math.min(1, Math.max(0, (v - a0) / (b0 - a0))); return t * t * (3 - 2 * t); };

/** Liść kierunkowskazu: czarna obudowa z ostrym końcem na zewnątrz i klosz z jednej strony. `face` = +1 klosz do przodu, -1 do tyłu. */
export function winker(add: Add, m: Mats, p: V3, sg: 1 | -1, face: 1 | -1, lens: THREE.Material, lensAdd: Add = add) {
  const leaf = (k: number) => loft([[-0.048, 0, 0.004 * k, 0.004 * k, 0.005 * k], [-0.034, 0, 0.018 * k, 0.018 * k, 0.017 * k, 2.4, 2.4], [-0.006, 0, 0.025 * k, 0.024 * k, 0.023 * k, 2.4, 2.4], [0.026, 0.002, 0.018 * k, 0.016 * k, 0.016 * k, 2.2, 2.2], [0.05, 0.006, 0.003 * k, 0.003 * k, 0.003 * k]], 22, 24).rotateY(sg > 0 ? -Math.PI / 2 : Math.PI / 2);
  add(leaf(1), m.plastic, p); lensAdd(leaf(0.86).scale(1, 0.95, 0.92), lens, [p[0] + 0.0065 * face, p[1], p[2]]);
}

/** Zbiornik, kanapa, owiewki. Wymiary w metrach, przód w stronę +x, prawa strona w stronę +z. */
export function buildBody(node: (id: string, parent?: THREE.Object3D) => THREE.Group, m: Mats) {
  /* zbiornik */
  const tank = node('tank'), a = adder(tank);
  const tg0 = loft(TANK, 64, 60), pos = tg0.attributes.position as THREE.BufferAttribute;
  // przetłoczenie: od dołu z przodu w górę do tyłu, pod nim wcięcie na kolano; na wierzchu dwa płytkie wgłębienia
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), az = Math.abs(z);
    const crease = 0.775 + ((0.25 - x) / 0.295) * 0.16, under = crease - y;
    const knee = st(under, 0, 0.045) * st(x, 0.24, 0.12) * st(az, 0.04, 0.09), lip = Math.exp(-((under / 0.012) ** 2)) * st(x, 0.24, 0.16) * st(az, 0.06, 0.11) * st(x, -0.12, -0.04);
    pos.setZ(i, z * (1 - 0.10 * knee + 0.025 * lip));
    const dip = Math.exp(-(((x - 0.20) / 0.075) ** 2)) * Math.exp(-(((az - 0.105) / 0.026) ** 2)) * st(y, 0.88, 0.91); pos.setY(i, y - 0.007 * dip);
  }
  const smoothTank = mergeVertices(tg0.deleteAttribute('normal'), 1e-5); smoothTank.computeVertexNormals();
  const shellTank = a(smoothTank, m.yellow);
  a(new THREE.TorusGeometry(0.05, 0.0055, 12, 48), m.plastic, [0.098, 0.973, 0], [Math.PI / 2, -0.09, 0]);
  const cap = node('fuelCap', tank); cap.position.set(0.098, 0.9745, 0); cap.rotation.z = -0.09;
  adder(cap)(cyl(0.046, 0.011, 48), m.cover); adder(cap)(cyl(0.03, 0.004, 40), m.alu, [0, 0.0066, 0]); for (let i = 0; i < 6; i++) adder(cap)(cyl(0.0028, 0.004, 14), m.bolt, [Math.cos(i * 1.047) * 0.038, 0.0066, Math.sin(i * 1.047) * 0.038]); adder(cap)(box(0.013, 0.003, 0.0045, 0.001), m.dark, [0, 0.0092, 0]);
  const sym = word('SYM', 'italic 900 150px Arial, Helvetica, sans-serif', '#dfe3e6', '#6b7074');
  const badge = texture(128, 128, (c) => { c.fillStyle = '#1c1e20'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#d8dcdf'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.beginPath(); c.arc(64, 64, 24, 0.6, 4.2); c.stroke(); });
  for (const s of [1, -1] as const) {
    tank.add(decal(shellTank, sym, [0.2, 0.888, 0.178 * s], [0, 0.35, s], [0.115, 0.038, 0.09]));
    tank.add(decal(shellTank, badge, [0.283, 0.872, 0.168 * s], [0.15, 0.3, s], [0.034, 0.034, 0.08]));
  }
  tank.add(decal(shellTank, texture(256, 128, (c) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, 256, 74); c.fillStyle = '#f3f3f0'; c.font = '900 52px Arial'; c.textAlign = 'center'; c.fillText('Muc-Off', 128, 56, 236); c.fillStyle = '#e07a10'; c.fillRect(0, 80, 256, 40); }), [-0.08, 0.872, 0.108], [-0.55, 0.35, 1], [0.05, 0.026, 0.09]));

  /* boczne „skrzydła” przy zbiorniku */
  const wing: V3[][] = [
    [[0.392, 0.728, 0.132], [0.33, 0.758, 0.180], [0.25, 0.764, 0.193], [0.16, 0.763, 0.183]],
    [[0.422, 0.665, 0.136], [0.35, 0.676, 0.204], [0.28, 0.69, 0.219], [0.198, 0.708, 0.193]],
    [[0.388, 0.598, 0.14], [0.345, 0.60, 0.203], [0.30, 0.605, 0.214], [0.248, 0.618, 0.183]],
    [[0.333, 0.508, 0.14], [0.308, 0.51, 0.178], [0.282, 0.512, 0.182], [0.25, 0.518, 0.163]],
    [[0.288, 0.422, 0.136], [0.274, 0.42, 0.153], [0.261, 0.42, 0.153], [0.247, 0.426, 0.143]],
  ];
  const shroudR = node('shroudR'), shroudL = node('shroudL'), wg = shell(wing, { nu: 48, nv: 34, thick: 0.007 });
  shroudR.add(new THREE.Mesh(wg, m.yellow)); shroudL.add(new THREE.Mesh(mirrorZ(wg), m.yellow));

  /* czarne panele: górny z wlotem pod zbiornikiem, dolny z napisem Wolf biegnie aż pod ogon */
  const upper: V3[][] = [
    [[0.235, 0.768, 0.166], [0.20, 0.727, 0.172], [0.155, 0.688, 0.148]], [[0.12, 0.778, 0.166], [0.09, 0.73, 0.178], [0.062, 0.675, 0.152]],
    [[0.0, 0.804, 0.142], [-0.02, 0.74, 0.167], [-0.035, 0.662, 0.146]], [[-0.09, 0.783, 0.122], [-0.10, 0.73, 0.152], [-0.11, 0.672, 0.142]], [[-0.225, 0.708, 0.128], [-0.225, 0.698, 0.136], [-0.23, 0.684, 0.132]],
  ];
  const lower: V3[][] = [
    [[0.03, 0.672, 0.150], [0.012, 0.642, 0.156], [-0.005, 0.612, 0.138]], [[-0.07, 0.690, 0.150], [-0.085, 0.625, 0.163], [-0.095, 0.552, 0.134]],
    [[-0.20, 0.694, 0.142], [-0.205, 0.63, 0.157], [-0.21, 0.545, 0.128]], [[-0.33, 0.694, 0.138], [-0.34, 0.655, 0.148], [-0.345, 0.602, 0.126]], [[-0.50, 0.712, 0.130], [-0.505, 0.698, 0.134], [-0.51, 0.678, 0.124]],
  ];
  const sideR = node('sideR'), sideL = node('sideL'), up = shell(upper, { nu: 30, nv: 18 }), lo = shell(lower, { nu: 34, nv: 18 });
  const scoop = shell([[[0.05, 0.742, 0.176], [0.03, 0.70, 0.176]], [[-0.02, 0.748, 0.186], [-0.03, 0.70, 0.178]], [[-0.13, 0.722, 0.158], [-0.13, 0.70, 0.158]]], { nu: 20, nv: 10, thick: 0.005, edge: 0.12 });
  const wolf = word('Wolf', 'italic 900 130px Georgia, serif', '#e9ecee', '#5c6166', 512, 170);
  for (const [n, s] of [[sideR, 1], [sideL, -1]] as const) {
    const f = (g: THREE.BufferGeometry) => { const o = new THREE.Mesh(s === 1 ? g : mirrorZ(g), m.panel); n.add(o); return o; };
    f(up); f(scoop); n.add(decal(f(lo), wolf, [-0.165, 0.652, 0.158 * s], [0, 0, s], [0.135, 0.046, 0.07], 0.04 * s));
  }

  /* kanapa kierowcy i pasażera */
  const seat = node('seat'), pill = node('pillion');
  adder(seat)(loft([[-0.585, 0.838, 0.02, 0.03, 0.12, 3, 2.4], [-0.55, 0.828, 0.036, 0.06, 0.142, 3, 2.4], [-0.45, 0.785, 0.05, 0.07, 0.146, 2.8, 2.4], [-0.35, 0.752, 0.055, 0.06, 0.137, 2.5, 2.4], [-0.27, 0.735, 0.063, 0.045, 0.128, 2.3, 2.3], [-0.19, 0.742, 0.068, 0.036, 0.116, 2.2, 2.2], [-0.12, 0.76, 0.045, 0.025, 0.10, 2.2, 2.2], [-0.08, 0.77, 0.02, 0.012, 0.08]], 60, 48), m.seat);
  adder(pill)(loft([[-0.865, 0.918, 0.010, 0.012, 0.036, 2.6], [-0.835, 0.914, 0.024, 0.026, 0.062, 3], [-0.74, 0.902, 0.033, 0.042, 0.094, 3.4], [-0.64, 0.884, 0.039, 0.05, 0.121, 3.4], [-0.568, 0.868, 0.040, 0.05, 0.135, 3.4], [-0.537, 0.858, 0.022, 0.03, 0.118, 2.8]], 48, 48), m.seat);

  /* tył */
  const tail = node('tail'), t = adder(tail);
  const tg = shell([
    [[-0.232, 0.704, 0.134], [-0.232, 0.696, 0.141], [-0.238, 0.686, 0.134]], [[-0.33, 0.744, 0.142], [-0.34, 0.718, 0.153], [-0.35, 0.692, 0.136]], [[-0.45, 0.794, 0.150], [-0.46, 0.752, 0.158], [-0.47, 0.706, 0.138]],
    [[-0.57, 0.840, 0.146], [-0.585, 0.788, 0.152], [-0.60, 0.732, 0.130]], [[-0.70, 0.874, 0.120], [-0.72, 0.832, 0.124], [-0.74, 0.778, 0.102]], [[-0.83, 0.902, 0.084], [-0.845, 0.870, 0.087], [-0.86, 0.832, 0.068]], [[-0.925, 0.920, 0.044], [-0.928, 0.902, 0.046], [-0.928, 0.878, 0.036]],
  ], { nu: 60, nv: 22 });
  const tr = t(tg, m.yellow), tl = t(mirrorZ(tg), m.yellow);
  const sb = word('SB125Ni', 'italic 900 104px Arial, sans-serif', '#e4e8ea', '#7b5a00', 512, 150);
  tail.add(decal(tr, sb, [-0.555, 0.80, 0.152], [0, 0.05, 1], [0.13, 0.036, 0.07], 0.33), decal(tl, sb, [-0.555, 0.80, -0.152], [0, 0.05, -1], [0.13, 0.036, 0.07], -0.33));
  t(sweep([[-0.60, 0.868, 0.138], [-0.70, 0.898, 0.128], [-0.82, 0.934, 0.103], [-0.912, 0.966, 0.058], [-0.938, 0.975, 0], [-0.912, 0.966, -0.058], [-0.82, 0.934, -0.103], [-0.70, 0.898, -0.128], [-0.60, 0.868, -0.138]], [0.005, 0.014, 0.017, 0.022, 0.026, 0.022, 0.017, 0.014, 0.005], [0.01, 0.019, 0.017, 0.012, 0.010, 0.012, 0.017, 0.019, 0.01], 64, 18), m.yellow);
  // dolna obudowa z miejscem na akumulator pod kanapą pasażera
  t(loft([[-0.18, 0.655, 0.035, 0.05, 0.10], [-0.42, 0.715, 0.03, 0.045, 0.118], [-0.56, 0.745, 0.026, 0.035, 0.112], [-0.74, 0.785, 0.024, 0.03, 0.086], [-0.86, 0.845, 0.022, 0.028, 0.058], [-0.905, 0.868, 0.012, 0.02, 0.036]]), m.plastic);
  adder(node('tailLamp', tail))(loft([[-0.97, 0.903, 0.006, 0.008, 0.022, 3, 3], [-0.962, 0.902, 0.02, 0.021, 0.042, 3, 3], [-0.945, 0.900, 0.026, 0.026, 0.049, 3, 3], [-0.915, 0.899, 0.026, 0.026, 0.050, 3, 3]]), m.red);
  const hang = node('plateHolder', tail), h = adder(hang);
  h(loft([[-0.66, 0.758, 0.02, 0.022, 0.07, 3], [-0.80, 0.766, 0.02, 0.022, 0.058, 3], [-0.92, 0.768, 0.018, 0.02, 0.048, 3], [-0.975, 0.752, 0.018, 0.024, 0.044, 3], [-1.0, 0.725, 0.014, 0.02, 0.036, 3]]), m.plastic);
  h(sweep([[-0.955, 0.75, 0], [-0.975, 0.68, 0], [-1.0, 0.62, 0]], [0.05, 0.045, 0.04], [0.012, 0.01, 0.007], 14, 14), m.plastic);
  const lean = 0.42, plate = texture(380, 300, (c) => { c.fillStyle = '#f3f4f4'; c.fillRect(0, 0, 380, 300); c.fillStyle = '#1d4fa3'; c.fillRect(0, 0, 46, 300); c.fillStyle = '#111'; c.font = '700 104px Arial'; c.textAlign = 'center'; c.fillText('WOLF', 212, 130); c.fillText('125', 212, 246); });
  const pg = new THREE.Group(); pg.position.set(-1.013, 0.572, 0); pg.rotation.z = -lean; hang.add(pg); adder(pg)(box(0.005, 0.16, 0.2, 0.002), m.plastic);
  adder(pg)(new THREE.PlaneGeometry(0.19, 0.15), new THREE.MeshStandardMaterial({ map: plate, roughness: 0.5 }), [-0.0062, 0, 0], [0, -Math.PI / 2, 0]); adder(pg)(box(0.012, 0.018, 0.06, 0.004), m.plastic, [-0.012, 0.09, 0]);
  const wr = node('winkRear', hang);
  for (const s of [1, -1] as const) { adder(wr)(tube([[-0.95, 0.752, 0.03 * s], [-0.952, 0.752, 0.12 * s]], 0.0075, 6), m.plastic); winker(adder(wr), m, [-0.952, 0.752, 0.158 * s], s, -1, m.reflector); }
  /* spód zbiornika: pompa paliwa i czujnik poziomu */
  { const n = node('fuelPump', tank), p = adder(n); n.position.set(0, 0.7865, 0); n.rotation.x = Math.PI; p(cyl(0.0445, 0.005, 44), m.steel, [0, 0.0025, 0]); p(cyl(0.02, 0.012, 28), m.plastic, [0, 0.009, 0]); p(cyl(0.0045, 0.018, 14), m.gold, [0.002, 0.011, -0.003]); p(box(0.02, 0.014, 0.014, 0.002), m.dark, [-0.022, 0.012, 0]); p(cyl(0.0165, 0.07, 26), m.plastic, [0, -0.037, 0.004]); p(cyl(0.0175, 0.02, 26), m.alu, [0, -0.02, 0.004]); p(cyl(0.013, 0.026, 22), m.cloth, [0.016, -0.05, -0.014]); }
  { const n = node('pumpSeal', tank); n.position.set(0, 0.787, 0); adder(n)(new THREE.TorusGeometry(0.0305, 0.0018, 8, 44).rotateX(Math.PI / 2), m.seal); }
  ringBolts(node, 'fuelPumpBolts', tank, m);
  { const n = node('fuelUnit', tank), p = adder(n); n.position.set(0.112, 0.7665, -0.078); n.rotation.x = Math.PI; p(cyl(0.027, 0.004, 36), m.steel, [0, 0.002, 0]); p(box(0.018, 0.012, 0.012, 0.002), m.dark, [0, 0.009, 0]); p(cyl(0.004, 0.03, 12), m.plastic, [0, -0.015, 0]); p(tube([[0, -0.028, 0], [-0.02, -0.032, 0.004], [-0.052, -0.03, 0.01]], 0.0012, 16, 6), m.steel); p(box(0.022, 0.012, 0.014, 0.003), m.rubber, [-0.058, -0.03, 0.011]); }
  ringBolts(node, 'fuelUnitScrews', tank, m);
  { const p = adder(node('fuelPlug')); p(box(0.02, 0.012, 0.016, 0.002), m.plate, [-0.03, 0.768, 0.0]); p(tube([[-0.04, 0.768, 0], [-0.07, 0.75, 0.02], [-0.1, 0.71, 0.04]], 0.0028, 14, 8), m.rubber); }
  pivot(tank, TANK_C);
  /* pod kanapą: filtr powietrza w skrzynce i złącze testowe */
  const boxC: V3 = [-0.33, 0.7575, 0];
  { const n = node('airbox'), p = adder(n); n.position.set(...boxC); n.rotation.z = -0.127; for (const [w, d, x, z] of [[0.15, 0.006, 0, 0.066], [0.15, 0.006, 0, -0.066], [0.006, 0.135, 0.073, 0], [0.006, 0.135, -0.073, 0]] as const) p(box(w, 0.034, d, 0.002), m.plastic, [x, -0.014, z]); p(box(0.15, 0.002, 0.135, 0.0005), m.dark, [0, -0.028, 0]); for (const [x, z] of [[0.065, 0.058], [-0.065, 0.058], [-0.065, -0.058], [0.065, -0.058]] as const) p(cyl(0.006, 0.03, 16), m.plastic, [x, -0.013, z]); p(cyl(0.02, 0.003, 26), m.cover, [0.03, -0.026, 0]); }
  { const n = node('airFilter'), p = adder(n); n.position.set(...boxC); n.rotation.z = -0.127; p(box(0.125, 0.018, 0.105, 0.006), new THREE.MeshStandardMaterial({ color: '#7d6b45', roughness: 1 }), [0, -0.014, 0]); for (let i = 0; i < 5; i++) p(box(0.112, 0.002, 0.004, 0.0008), m.dark, [0, -0.0045, -0.04 + i * 0.02]); }
  { const n = node('airCover'), p = adder(n); n.position.set(...boxC); n.rotation.z = -0.127; p(box(0.158, 0.008, 0.142, 0.004), m.panel, [0, 0.007, 0]); for (let i = 0; i < 4; i++) p(box(0.09, 0.003, 0.006, 0.001), m.panel, [0, 0.012, -0.03 + i * 0.02]); }
  ringBolts(node, 'airCoverScrews', node('airScrewsAt'), m); ringBolts(node, 'seatBolts', node('seatBoltsAt'), m);
  { const p = adder(node('diagPlug')); p(box(0.022, 0.014, 0.02, 0.002), m.plate, [-0.46, 0.775, -0.045]); for (const z of [-0.004, 0.004]) p(box(0.001, 0.006, 0.004, 0.0004), m.dark, [-0.4485, 0.775, -0.045 + z]); p(tube([[-0.472, 0.775, -0.045], [-0.49, 0.77, -0.06], [-0.51, 0.76, -0.085]], 0.003, 12, 8), m.rubber); }
  { const n = node('jumper'), p = adder(n); n.visible = false; p(tube([[-0.448, 0.776, -0.049], [-0.425, 0.792, -0.052], [-0.415, 0.796, -0.045], [-0.425, 0.792, -0.038], [-0.448, 0.776, -0.041]], 0.0013, 30, 8), m.steel); }
  /* bezpieczniki za lewym panelem */
  { const p = adder(node('fuseBox')); p(box(0.05, 0.034, 0.018, 0.003), m.plastic, [-0.245, 0.655, -0.112]); p(tube([[-0.225, 0.645, -0.112], [-0.19, 0.625, -0.108], [-0.17, 0.66, -0.095]], 0.0035, 14, 8), m.toolRed); }
  { const n = node('fuseLid'), p = adder(n); n.position.set(-0.245, 0.655, -0.122); n.rotation.x = -Math.PI / 2; p(box(0.052, 0.006, 0.036, 0.002), m.panel, [0, 0.003, 0]); }
  for (const [id, x] of [['fuseA', -0.255], ['fuseB', -0.236]] as const) { const n = node(id), p = adder(n); n.position.set(x, 0.655, -0.1215); n.rotation.x = -Math.PI / 2; const c = id === 'fuseA' ? new THREE.MeshPhysicalMaterial({ color: '#4aa3ff', transparent: true, opacity: 0.75, roughness: 0.1 }) : new THREE.MeshPhysicalMaterial({ color: '#4aa3ff', transparent: true, opacity: 0.75, roughness: 0.12 }); p(box(0.013, 0.012, 0.005, 0.001), c, [0, 0.003, 0]); for (const s of [1, -1]) p(box(0.004, 0.01, 0.0008, 0.0002), m.steel, [0.0042 * s, -0.006, 0]); }
  return { shellTank };
}

/** Błotnik w układzie widelca: oś koła w punkcie (0.04, 0). */
export function buildFender(fender: THREE.Object3D, m: Mats) {
  const c: V3 = [0.04, 0, 0], a0 = (31 * Math.PI) / 180, a1 = (148 * Math.PI) / 180;
  const w = [0.05, 0.063, 0.072, 0.077, 0.077, 0.074, 0.066, 0.056], rad = [0.326, 0.334, 0.336, 0.333, 0.33, 0.326, 0.321, 0.318];
  const arc = (off: number) => surf((u, v) => {
    const an = a0 + (a1 - a0) * u, x = 2 * v - 1, hw = smooth(w, u), r = smooth(rad, u) - off - 0.05 * Math.abs(x) ** 3.2 * Math.min(1, u * 5 + 0.25) + 0.006 * (1 - Math.abs(x)) ** 2;
    return [c[0] + Math.cos(an) * r, Math.sin(an) * r, Math.sin(x * 1.25) / Math.sin(1.25) * (hw - off * 0.5)];
  }, 70, 28);
  adder(fender)(arc(0), m.yellow); adder(fender)(arc(0.004), m.yellow);
  const front = shell([
    [[0.155, 0.292, 0.070], [0.105, 0.316, 0.080], [0.052, 0.322, 0.082]], [[0.112, 0.235, 0.077], [0.085, 0.245, 0.082], [0.054, 0.25, 0.082]],
    [[0.092, 0.165, 0.078], [0.076, 0.17, 0.083], [0.056, 0.172, 0.082]], [[0.082, 0.095, 0.077], [0.071, 0.097, 0.081], [0.057, 0.098, 0.080]], [[0.068, 0.04, 0.076], [0.062, 0.041, 0.078], [0.056, 0.042, 0.077]],
  ], { nu: 40, nv: 16, thick: 0.004 });
  const rear = shell([
    [[0.004, 0.318, 0.082], [-0.05, 0.30, 0.080], [-0.112, 0.265, 0.070]], [[0.004, 0.255, 0.082], [-0.028, 0.243, 0.080], [-0.066, 0.224, 0.075]], [[0.003, 0.195, 0.081], [-0.014, 0.188, 0.080], [-0.036, 0.18, 0.076]],
  ], { nu: 26, nv: 14, thick: 0.004 });
  both(fender, front, m.yellow); both(fender, rear, m.yellow);
}

/** Lampa, czasza i zegary. Współrzędne świata przy kole na wprost. */
export function buildFace(g: THREE.Group, node: (id: string, parent?: THREE.Object3D) => THREE.Group, m: Mats) {
  const lamp = node('headlight', g), l = adder(lamp), C: V3 = [0.557, 0.862, 0];
  const half: [number, number][] = [[0, 0.068], [0.055, 0.078], [0.098, 0.086], [0.112, 0.062], [0.098, 0.012], [0.07, -0.04], [0.03, -0.082], [0, -0.092]];
  const ring = [...half, ...half.slice(1, -1).reverse().map(([z, y]): [number, number] => [-z, y])];
  const out = (v: number): [number, number] => { const n = ring.length, f = (v % 1) * n, i = Math.floor(f), t = f - i; const p = (k: number, d: 0 | 1) => ring[(i + k + n) % n]![d]; const cr = (d: 0 | 1) => { const A = p(-1, d), B = p(0, d), Cc = p(1, d), D = p(2, d); return 0.5 * (2 * B + (Cc - A) * t + (2 * A - 5 * B + 4 * Cc - D) * t * t + (3 * B - A - 3 * Cc + D) * t ** 3); }; return [cr(0), cr(1)]; };
  const face = (r: number, v: number, depth: number, bulge: number): V3 => { const [z, y] = out(v); return [C[0] + 0.052 + bulge * (1 - r * r) - depth - (y > 0 ? y * r * 0.32 : 2.6 * (y * r) ** 2) - 3.6 * (z * r) ** 2, C[1] + y * r, z * r]; };
  l(surf((u, v) => face(u, v, 0, 0.03), 18, 60), m.glass);
  l(surf((u, v) => { const p = face(u * 0.95, v, 0.012 + 0.062 * (1 - u * u), 0.012); return p; }, 18, 60), m.reflector);
  const bulb = l(new THREE.SphereGeometry(0.0125, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff3d8', emissive: '#ffcf7a', emissiveIntensity: 0.9, roughness: 0.3 }), [0.567, 0.866, 0]); bulb.name = 'bulb'; bulb.userData.keep = true;
  l(surf((u, v) => { const f = face(1.02, v, 0.0, 0), [z, y] = out(v), k = u * u * (3 - 2 * u); return [f[0] + (0.435 - f[0]) * u, f[1] + (0.868 + y * 0.78 - f[1]) * k, f[2] + (z * 1.0 - f[2]) * k]; }, 16, 60), m.panel);

  { const n = node('lampBoot', lamp), p = adder(n); n.position.set(0.468, 0.866, 0); n.rotation.z = Math.PI / 2; p(lathe([[0.017, 0.01], [0.022, 0.004], [0.05, -0.002], [0.054, -0.012], [0.05, -0.014], [0.017, 0.004], [0.017, 0.01]], 40), m.rubber); }
  { const n = node('bulbH', lamp), p = adder(n); n.position.set(0.478, 0.866, 0); n.rotation.z = Math.PI / 2; p(cyl(0.0195, 0.0022, 34), m.steel); p(cyl(0.0085, 0.014, 20), m.steel, [0, -0.008, 0]); p(cyl(0.0075, 0.042, 22), new THREE.MeshPhysicalMaterial({ color: '#dfeaf2', transparent: true, opacity: 0.4, roughness: 0.04 }), [0, -0.034, 0]); p(cyl(0.0075, 0.008, 20), m.cover, [0, -0.055, 0]); for (const [x, z] of [[0, 0.006], [0.005, -0.003], [-0.005, -0.003]] as const) p(box(0.0045, 0.012, 0.0009, 0.0002), m.steel, [x, 0.007, z]); }
  { const n = node('bulbClip', lamp), p = adder(n); n.position.set(0.474, 0.866, 0); n.rotation.z = Math.PI / 2; p(tube([[0.026, 0.001, 0.012], [0.018, 0.0025, 0.014], [-0.018, 0.0025, 0.014], [-0.024, 0.001, 0.0], [-0.018, 0.0025, -0.014], [0.018, 0.0025, -0.014], [0.026, 0.001, -0.012]], 0.0009, 40, 8), m.steel); }
  { const n = node('bulbPlug', lamp), p = adder(n); n.position.set(0.462, 0.866, 0); n.rotation.z = Math.PI / 2; p(box(0.024, 0.016, 0.022, 0.003), m.dark, [0, 0.008, 0]); p(tube([[0, 0.015, 0], [0.006, 0.035, 0.004], [-0.03, 0.055, 0.012]], 0.0045, 16, 10), m.rubber); }
  pivot(lamp, C);
  const vz = (y0: number, x: number[], dy: number[], z: number[]): V3[] => [3, 2, 1, 0, 1, 2, 3].map((k, i): V3 => [x[k]!, y0 + dy[k]!, z[k]! * (i < 3 ? -1 : 1)]);
  const visor = shell([
    vz(0.936, [0.615, 0.592, 0.55, 0.52], [0, 0.016, 0.036, 0.052], [0, 0.052, 0.102, 0.126]), vz(0.984, [0.598, 0.579, 0.534, 0.496], [0, 0.006, 0.018, 0.03], [0, 0.056, 0.110, 0.134]),
    vz(1.032, [0.572, 0.555, 0.509, 0.472], [0, 0.004, 0.006, 0.01], [0, 0.056, 0.108, 0.132]), vz(1.078, [0.536, 0.525, 0.482, 0.45], [0, -0.005, -0.014, -0.022], [0, 0.052, 0.098, 0.122]),
  ], { nu: 20, nv: 36, thick: 0.005, out: [1, 0.4, 0] });
  const cowl = node('visor', g); adder(cowl)(visor, m.yellow); for (const k of [1, -1]) adder(cowl)(shell([[[0.572, 0.963, 0.052 * k], [0.545, 0.98, 0.092 * k]], [[0.574, 0.984, 0.056 * k], [0.54, 0.995, 0.098 * k]]], { nu: 6, nv: 10, thick: 0.002, out: [1, 0.2, 0] }), m.dark, [0.0075, 0, 0]);

  const dash = node('dash', g), d = adder(dash); dash.position.set(0.462, 1.0, 0); dash.rotation.set(0, 0, 0.62);
  d(loft([[-0.02, 0, 0.03, 0.03, 0.06, 3, 3], [0.0, 0, 0.046, 0.046, 0.088, 3, 3], [0.03, 0, 0.044, 0.044, 0.084, 3, 3], [0.055, 0, 0.026, 0.026, 0.05, 3, 3]], 20, 40).rotateZ(Math.PI / 2), m.plastic);
  const dial = texture(512, 512, (c) => {
    c.fillStyle = '#0b0c0d'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.strokeStyle = '#e8eaec'; c.fillStyle = '#e8eaec'; c.font = '700 44px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.75 + (i / 24) * Math.PI * 1.5, big = i % 2 === 0; if (i >= 20) c.strokeStyle = '#e0352b'; c.lineWidth = big ? 9 : 4; c.beginPath(); c.moveTo(Math.cos(a) * 236, Math.sin(a) * 236); c.lineTo(Math.cos(a) * (big ? 200 : 214), Math.sin(a) * (big ? 200 : 214)); c.stroke(); if (big && i % 4 === 0) c.fillText(String(i / 2), Math.cos(a) * 160, Math.sin(a) * 160); }
    c.font = '28px Arial'; c.fillText('x1000 r/min', 0, 96); c.strokeStyle = '#ff5a2c'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(Math.PI * 0.75) * 190, Math.sin(Math.PI * 0.75) * 190); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
  });
  const lcd = texture(256, 180, (c) => { c.fillStyle = '#9fb3a2'; c.fillRect(0, 0, 256, 180); c.fillStyle = '#17201a'; c.font = '700 92px "Courier New", monospace'; c.textAlign = 'right'; c.fillText('0', 214, 92); c.font = '700 26px Arial'; c.fillText('km/h', 244, 120); c.font = '700 34px "Courier New", monospace'; c.fillText('N', 60, 60); c.fillText('F ▮▮▮▯ E', 236, 160); });
  const flat = (w: number, h: number, map: THREE.Texture, p: V3, round = false) => { const o = d(round ? new THREE.CircleGeometry(w, 48) : new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.25, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.25 }), p); o.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'XYZ'); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))); return o; };
  flat(0.04, 0, dial, [0.002, 0.061, -0.038], true); flat(0.066, 0.046, lcd, [0.004, 0.061, 0.042]);
  d(new THREE.TorusGeometry(0.0415, 0.0035, 10, 48), m.alu, [0.002, 0.061, -0.038], [Math.PI / 2, 0, 0]);
  { const n = node('checkLamp', dash); n.visible = false; adder(n)(cyl(0.0042, 0.0016, 24), new THREE.MeshStandardMaterial({ color: '#ffb020', emissive: '#ff9a00', emissiveIntensity: 2.6 }), [0.0305, 0.0625, 0.03]); }
  return { bulb };
}

export function buildMuffler(n: THREE.Object3D, m: Mats) {
  const A: V3 = [-0.362, 0.306, 0.178], B: V3 = [-0.712, 0.424, 0.206];
  const g = new THREE.Group(); n.add(g); const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), L = d.length();
  g.position.set(...A); g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize());
  const a = adder(g), poly = (r: number, k = 1): [number, number][] => [[0.62, 1], [1, 0.25], [0.74, -1], [-0.74, -1], [-1, 0.25], [-0.62, 1]].map(([z, y]) => [z! * r * 0.82, y! * r * k]);
  const pr = (x0: number, x1: number, r0: number, r1: number) => { const pts = (r: number) => rounded(poly(r), 0.28).getPoints(6); const P = pts(1); return surf((u, v) => { const r = r0 + (r1 - r0) * u, q = P[Math.round(v * (P.length - 1)) % P.length]!; return [x0 + (x1 - x0) * u, q.y * r, q.x * r]; }, 3, P.length - 1); };
  a(pr(0.055, 0.255, 0.056, 0.06), m.carbon); a(pr(0.255, L, 0.0595, 0.047), m.carbon); a(pr(0.0, 0.055, 0.03, 0.056), m.steel);
  for (const [x, r] of [[0.058, 0.0575], [0.15, 0.0605], [0.256, 0.0615]] as const) a(pr(x, x + 0.016, r, r), m.steel);
  a(pr(L - 0.004, L + 0.005, 0.0482, 0.0482), m.steel); a(pr(L - 0.012, L - 0.0115, 0.0455, 0.001), m.dark); a(pr(L - 0.012, L + 0.004, 0.0455, 0.0455), m.dark);
  a(cyl(0.021, 0.05), m.steel, [-0.015, 0, 0], [0, 0, Math.PI / 2]);
}

/** Aluminiowe wsporniki podnóżków. */
export function buildRests(root: THREE.Group, m: Mats) {
  const a = adder(root);
  for (const s of [1, -1]) {
    const z = 0.128 * s, Q: V3 = [-0.525, 0.545, z + 0.034 * s], P: V3 = [-0.315, 0.358, z + 0.022 * s];
    // pasażer: dwa ramiona zbiegają się przy podnóżku, z tyłu pałąk
    a(sweep([[-0.385, 0.662, z], [-0.43, 0.62, z + 0.010 * s], [-0.485, 0.572, z + 0.024 * s], Q], [0.008, 0.008, 0.008, 0.01], [0.014, 0.011, 0.012, 0.016], 24, 14), m.alu);
    a(sweep([[-0.462, 0.668, z], [-0.49, 0.62, z + 0.012 * s], [-0.512, 0.575, z + 0.026 * s], Q], [0.008, 0.008, 0.008, 0.01], [0.014, 0.011, 0.012, 0.016], 24, 14), m.alu);
    a(tube([[-0.385, 0.662, z], [-0.462, 0.668, z]], 0.011, 8), m.alu);
    for (const p of [[-0.385, 0.662], [-0.462, 0.668]] as const) { a(cylZ2(0.0145, 0.026), m.alu, [p[0], p[1], z + 0.004 * s]); a(cylZ2(0.0075, 0.006), m.dark, [p[0], p[1], z + 0.0165 * s]); }
    a(tube([[-0.535, 0.55, z + 0.036 * s], [-0.585, 0.585, z + 0.038 * s], [-0.615, 0.62, z + 0.038 * s], [-0.60, 0.635, z + 0.036 * s], [-0.55, 0.585, z + 0.034 * s]], 0.0055, 26), m.cover);
    a(box(0.05, 0.018, 0.09, 0.006), m.alu, [-0.53, 0.537, z + 0.085 * s]); for (let i = 0; i < 5; i++) a(box(0.05, 0.003, 0.008, 0.001), m.steel, [-0.53, 0.547, z + (0.055 + i * 0.016) * s]);
    // kierowca: dwa ramiona od ramy do podnóżka i osłona pięty
    a(sweep([[-0.205, 0.462, z - 0.008 * s], [-0.255, 0.418, z + 0.008 * s], P], [0.008, 0.008, 0.01], [0.012, 0.012, 0.015], 16, 12), m.alu);
    a(sweep([[-0.185, 0.392, z - 0.008 * s], [-0.25, 0.378, z + 0.008 * s], P], [0.008, 0.008, 0.01], [0.011, 0.011, 0.015], 16, 12), m.alu);
    for (const p of [[-0.205, 0.462], [-0.185, 0.392]] as const) a(cylZ2(0.013, 0.02), m.alu, [p[0], p[1], z]);
    a(extrude(rounded([[-0.395, 0.50], [-0.30, 0.485], [-0.305, 0.385], [-0.335, 0.375]], 0.2), 0.006, 0.002), m.alu, [0, 0, z + 0.014 * s]);
    a(cylZ2(0.0135, 0.10), m.rubber, [P[0], 0.352, z + 0.10 * s]); a(cylZ2(0.016, 0.014), m.alu, [P[0], 0.352, z + 0.042 * s]);
  }
}
const cylZ2 = (r: number, h: number) => cyl(r, h, 28).rotateX(Math.PI / 2);
