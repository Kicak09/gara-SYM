import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, cyl, extrude, loft, mesh, mirrorZ, rounded, shell, smooth, surf, sweep, texture, tube, type Mats, type Sec, type V3 } from './kit';

type Add = (g: THREE.BufferGeometry, m: THREE.Material, p?: V3, r?: V3) => THREE.Mesh;
export const adder = (parent: THREE.Object3D): Add => (g, m, p, r) => { const o = mesh(g, m, p, r); parent.add(o); return o; };
/** Ten sam element po prawej (+z) i lewej (-z). */
export const both = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { parent.add(new THREE.Mesh(g, m), new THREE.Mesh(mirrorZ(g), m)); };

function decal(target: THREE.Mesh, map: THREE.Texture, at: V3, dir: V3, size: V3, roll = 0): THREE.Mesh {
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

const TANK: Sec[] = [
  [-0.128, 0.732, 0.03, 0.02, 0.07, 2.2, 2.4], [-0.10, 0.745, 0.095, 0.042, 0.106, 2.2, 2.6], [-0.04, 0.755, 0.138, 0.06, 0.13, 2.3, 2.8],
  [0.04, 0.765, 0.16, 0.066, 0.143, 2.4, 3], [0.12, 0.775, 0.16, 0.048, 0.152, 2.5, 3], [0.20, 0.78, 0.15, 0.044, 0.159, 2.6, 3],
  [0.27, 0.78, 0.132, 0.058, 0.160, 2.7, 3.2], [0.325, 0.78, 0.112, 0.074, 0.150, 3, 3.4], [0.352, 0.78, 0.098, 0.078, 0.139, 3.4, 3.6], [0.362, 0.78, 0.088, 0.07, 0.126, 3.4, 3.6],
];

/** Zbiornik, kanapa, owiewki. Wymiary w metrach, przód w stronę +x, prawa strona w stronę +z. */
export function buildBody(node: (id: string, parent?: THREE.Object3D) => THREE.Group, m: Mats) {
  /* zbiornik */
  const tank = node('tank'), a = adder(tank);
  const tg0 = loft(TANK, 56, 56), pos = tg0.attributes.position as THREE.BufferAttribute;
  // wcięcia na kolana i załamanie na barkach zbiornika
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), st = (v: number, a0: number, b0: number) => { const t = Math.min(1, Math.max(0, (v - a0) / (b0 - a0))); return t * t * (3 - 2 * t); };
    const knee = st(x, 0.17, 0.03) * st(y, 0.86, 0.78) * st(Math.abs(z), 0.05, 0.12), sh = Math.exp(-(((y - 0.862) / 0.02) ** 2)) * st(Math.abs(z), 0.06, 0.12) * st(x, -0.06, 0.1);
    pos.setZ(i, z * (1 - 0.12 * knee + 0.035 * sh));
  }
  const smoothTank = mergeVertices(tg0.deleteAttribute('normal'), 1e-5); smoothTank.computeVertexNormals();
  const shellTank = a(smoothTank, m.yellow);
  a(new THREE.TorusGeometry(0.034, 0.005, 12, 40), m.plastic, [0.15, 0.937, 0], [Math.PI / 2 - 0.02, 0, 0]);
  const cap = node('fuelCap', tank); cap.position.set(0.15, 0.934, 0);
  adder(cap)(cyl(0.031, 0.01, 40), m.cover); adder(cap)(cyl(0.02, 0.004, 32), m.alu, [0, 0.006, 0]); adder(cap)(box(0.012, 0.003, 0.004, 0.001), m.dark, [0, 0.0085, 0]);
  const sym = word('SYM', 'italic 900 150px Arial, Helvetica, sans-serif', '#dfe3e6', '#6b7074');
  const badge = texture(128, 128, (c) => { c.fillStyle = '#1c1e20'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#d8dcdf'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.beginPath(); c.arc(64, 64, 24, 0.6, 4.2); c.stroke(); });
  for (const s of [1, -1] as const) {
    tank.add(decal(shellTank, sym, [0.19, 0.835, 0.15 * s], [0, 0.35, s], [0.115, 0.036, 0.09]));
    tank.add(decal(shellTank, badge, [0.268, 0.826, 0.14 * s], [0, 0.3, s], [0.032, 0.032, 0.08]));
  }
  tank.add(decal(shellTank, texture(256, 128, (c) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, 256, 74); c.fillStyle = '#f3f3f0'; c.font = '900 52px Arial'; c.textAlign = 'center'; c.fillText('Muc-Off', 128, 56, 236); c.fillStyle = '#e07a10'; c.fillRect(0, 80, 256, 40); }), [-0.045, 0.835, 0.125], [-0.35, 0.35, 1], [0.05, 0.026, 0.09]));

  /* boczne „skrzydła” przy zbiorniku */
  const wing: V3[][] = [
    [[0.40, 0.722, 0.128], [0.31, 0.726, 0.163], [0.24, 0.735, 0.166], [0.165, 0.752, 0.152]],
    [[0.425, 0.668, 0.130], [0.345, 0.668, 0.176], [0.275, 0.68, 0.176], [0.198, 0.698, 0.158]],
    [[0.392, 0.60, 0.132], [0.34, 0.605, 0.174], [0.30, 0.612, 0.170], [0.254, 0.622, 0.150]],
    [[0.328, 0.532, 0.130], [0.299, 0.535, 0.160], [0.273, 0.541, 0.158], [0.246, 0.552, 0.142]],
    [[0.258, 0.462, 0.128], [0.243, 0.464, 0.138], [0.229, 0.466, 0.138], [0.215, 0.470, 0.130]],
  ];
  const shroudR = node('shroudR'), shroudL = node('shroudL'), wg = shell(wing, { nu: 46, nv: 30, thick: 0.007 });
  shroudR.add(new THREE.Mesh(wg, m.yellow)); shroudL.add(new THREE.Mesh(mirrorZ(wg), m.yellow));

  /* czarne panele pod zbiornikiem */
  const upper: V3[][] = [
    [[0.235, 0.742, 0.128], [0.215, 0.68, 0.140], [0.19, 0.602, 0.122]], [[0.15, 0.738, 0.140], [0.13, 0.672, 0.150], [0.11, 0.605, 0.130]],
    [[0.07, 0.722, 0.136], [0.045, 0.672, 0.144], [0.025, 0.622, 0.128]], [[0.0, 0.69, 0.122], [-0.02, 0.667, 0.128], [-0.035, 0.642, 0.122]],
  ];
  const lower: V3[][] = [
    [[0.13, 0.634, 0.124], [0.11, 0.59, 0.132], [0.075, 0.535, 0.112]], [[0.02, 0.648, 0.128], [0.0, 0.602, 0.136], [-0.03, 0.52, 0.112]],
    [[-0.10, 0.655, 0.130], [-0.11, 0.62, 0.136], [-0.13, 0.55, 0.112]], [[-0.225, 0.658, 0.128], [-0.23, 0.642, 0.132], [-0.25, 0.61, 0.112]],
  ];
  const sideR = node('sideR'), sideL = node('sideL'), up = shell(upper), lo = shell(lower);
  const wolf = word('Wolf', 'italic 900 130px Georgia, serif', '#e9ecee', '#5c6166', 512, 170);
  for (const [n, s] of [[sideR, 1], [sideL, -1]] as const) {
    const f = (g: THREE.BufferGeometry) => { const o = new THREE.Mesh(s === 1 ? g : mirrorZ(g), m.panel); n.add(o); return o; };
    f(up); n.add(decal(f(lo), wolf, [-0.105, 0.628, 0.133 * s], [0, 0, s], [0.135, 0.046, 0.07], 0.06 * s));
  }

  /* kanapa kierowcy i pasażera */
  const seat = node('seat'), pill = node('pillion');
  adder(seat)(loft([[-0.335, 0.80, 0.062, 0.03, 0.104, 3, 2.2], [-0.285, 0.782, 0.064, 0.075, 0.124, 3, 2.4], [-0.205, 0.752, 0.05, 0.094, 0.134, 3, 2.6], [-0.12, 0.738, 0.05, 0.064, 0.122, 2.8, 2.5], [-0.045, 0.742, 0.05, 0.036, 0.095, 2.6, 2.2], [0.02, 0.752, 0.036, 0.028, 0.072, 2.4, 2.2], [0.05, 0.756, 0.02, 0.015, 0.05]], 56, 48), m.seat);
  adder(pill)(loft([[-0.655, 0.888, 0.012, 0.012, 0.055, 2.6], [-0.63, 0.885, 0.03, 0.03, 0.08, 3], [-0.54, 0.874, 0.038, 0.04, 0.104, 3.2], [-0.43, 0.858, 0.042, 0.046, 0.116, 3.2], [-0.33, 0.842, 0.04, 0.042, 0.108, 3.2], [-0.292, 0.835, 0.022, 0.026, 0.09, 2.8]], 48, 48), m.seat);

  /* tył */
  const tail = node('tail'), t = adder(tail);
  const tg = shell([
    [[-0.215, 0.692, 0.128], [-0.215, 0.672, 0.137], [-0.222, 0.650, 0.128]], [[-0.29, 0.752, 0.130], [-0.29, 0.714, 0.146], [-0.30, 0.668, 0.130]],
    [[-0.42, 0.808, 0.124], [-0.43, 0.762, 0.140], [-0.44, 0.708, 0.124]], [[-0.58, 0.842, 0.108], [-0.58, 0.80, 0.124], [-0.58, 0.756, 0.106]],
    [[-0.73, 0.866, 0.084], [-0.73, 0.834, 0.098], [-0.73, 0.80, 0.082]], [[-0.85, 0.884, 0.050], [-0.85, 0.864, 0.058], [-0.845, 0.84, 0.046]],
  ], { nu: 54, nv: 20 });
  const tr = t(tg, m.yellow), tl = t(mirrorZ(tg), m.yellow);
  const sb = word('SB125Ni', 'italic 900 104px Arial, sans-serif', '#e4e8ea', '#7b5a00', 512, 150);
  tail.add(decal(tr, sb, [-0.45, 0.768, 0.135], [0, 0.05, 1], [0.13, 0.036, 0.07], 0.2), decal(tl, sb, [-0.45, 0.768, -0.135], [0, 0.05, -1], [0.13, 0.036, 0.07], -0.2));
  t(sweep([[-0.545, 0.864, 0.112], [-0.64, 0.893, 0.112], [-0.76, 0.918, 0.096], [-0.86, 0.934, 0.052], [-0.882, 0.938, 0], [-0.86, 0.934, -0.052], [-0.76, 0.918, -0.096], [-0.64, 0.893, -0.112], [-0.545, 0.864, -0.112]], [0.006, 0.013, 0.015, 0.02, 0.024, 0.02, 0.015, 0.013, 0.006], [0.012, 0.022, 0.021, 0.016, 0.013, 0.016, 0.021, 0.022, 0.012], 60, 16), m.yellow);
  t(loft([[-0.18, 0.66, 0.05, 0.05, 0.09], [-0.42, 0.735, 0.06, 0.05, 0.10], [-0.68, 0.80, 0.045, 0.035, 0.082], [-0.835, 0.845, 0.028, 0.022, 0.044]]), m.plastic);
  t(loft([[-0.835, 0.868, 0.016, 0.02, 0.05, 3, 3], [-0.862, 0.868, 0.02, 0.022, 0.046, 3, 3], [-0.878, 0.872, 0.012, 0.014, 0.03, 3, 3]]), m.red);
  t(loft([[-0.60, 0.765, 0.026, 0.03, 0.068, 3], [-0.76, 0.738, 0.026, 0.03, 0.062, 3], [-0.87, 0.690, 0.026, 0.03, 0.056, 3], [-0.945, 0.62, 0.028, 0.034, 0.052, 3], [-0.972, 0.57, 0.02, 0.024, 0.046, 3]]), m.plastic);
  const plate = texture(380, 300, (c) => { c.fillStyle = '#f3f4f4'; c.fillRect(0, 0, 380, 300); c.fillStyle = '#1d4fa3'; c.fillRect(0, 0, 46, 300); c.fillStyle = '#111'; c.font = '700 104px Arial'; c.textAlign = 'center'; c.fillText('WOLF', 212, 130); c.fillText('125', 212, 246); });
  t(box(0.19, 0.15, 0.004, 0.006), m.plastic, [-0.988, 0.545, 0], [0.32, -Math.PI / 2, 0, ]);
  const pl = t(new THREE.PlaneGeometry(0.184, 0.145), new THREE.MeshStandardMaterial({ map: plate, roughness: 0.5 }), [-0.9925, 0.5465, 0], [0, 0, 0]); pl.rotation.set(0, -Math.PI / 2, 0); pl.rotateX(-0.32 * -1);
  for (const s of [1, -1]) { t(tube([[-0.90, 0.645, 0.03 * s], [-0.905, 0.65, 0.1 * s]], 0.006, 6), m.plastic); t(loft([[-0.03, 0, 0.003, 0.003, 0.003], [-0.016, 0, 0.015, 0.015, 0.013], [0.012, 0, 0.018, 0.018, 0.016], [0.03, 0, 0.006, 0.006, 0.006]], 16, 20), m.plastic, [-0.905, 0.65, 0.115 * s]); t(new THREE.SphereGeometry(0.0145, 20, 14), m.amber, [-0.929, 0.65, 0.115 * s]); }
  return { shellTank };
}

/** Błotnik w układzie widelca: oś koła w punkcie (0.04, 0). */
export function buildFender(fender: THREE.Object3D, m: Mats) {
  const c: V3 = [0.04, 0, 0], a0 = (6 * Math.PI) / 180, a1 = (146 * Math.PI) / 180;
  const w = [0.018, 0.048, 0.07, 0.077, 0.077, 0.074, 0.066, 0.056], rad = [0.355, 0.346, 0.336, 0.332, 0.33, 0.326, 0.322, 0.322];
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
  const lamp = node('headlight', g), l = adder(lamp), C: V3 = [0.6, 0.808, 0];
  const half: [number, number][] = [[0, 0.080], [0.045, 0.080], [0.078, 0.070], [0.091, 0.034], [0.082, -0.022], [0.055, -0.072], [0.022, -0.102], [0, -0.108]];
  const ring = [...half, ...half.slice(1, -1).reverse().map(([z, y]): [number, number] => [-z, y])];
  const out = (v: number): [number, number] => { const n = ring.length, f = (v % 1) * n, i = Math.floor(f), t = f - i; const p = (k: number, d: 0 | 1) => ring[(i + k + n) % n]![d]; const cr = (d: 0 | 1) => { const A = p(-1, d), B = p(0, d), Cc = p(1, d), D = p(2, d); return 0.5 * (2 * B + (Cc - A) * t + (2 * A - 5 * B + 4 * Cc - D) * t * t + (3 * B - A - 3 * Cc + D) * t ** 3); }; return [cr(0), cr(1)]; };
  const face = (r: number, v: number, depth: number, bulge: number): V3 => { const [z, y] = out(v); return [C[0] + 0.052 + bulge * (1 - r * r) - depth - (y > 0 ? y * r * 0.30 : 5.2 * (y * r) ** 2) - 3.4 * (z * r) ** 2, C[1] + y * r, z * r]; };
  l(surf((u, v) => face(u, v, 0, 0.03), 18, 60), m.glass);
  l(surf((u, v) => { const p = face(u * 0.95, v, 0.012 + 0.05 * (1 - u * u), 0.012); return p; }, 18, 60), m.reflector);
  const bulb = l(new THREE.SphereGeometry(0.02, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff3d8', emissive: '#ffcf7a', emissiveIntensity: 0.6, roughness: 0.3 }), [0.632, 0.80, 0]); bulb.name = 'bulb'; bulb.userData.keep = true;
  l(surf((u, v) => { const f = face(1.02, v, 0.0, 0), [z, y] = out(v), k = u * u * (3 - 2 * u); return [f[0] + (0.455 - f[0]) * u, f[1] + (0.80 + y * 0.72 - f[1]) * k, f[2] + (z * 0.92 - f[2]) * k]; }, 16, 60), m.panel);

  const visor = shell([
    [[0.574, 0.888, -0.086], [0.618, 0.884, -0.05], [0.632, 0.882, 0], [0.618, 0.884, 0.05], [0.574, 0.888, 0.086]],
    [[0.548, 0.934, -0.104], [0.597, 0.93, -0.055], [0.612, 0.928, 0], [0.597, 0.93, 0.055], [0.548, 0.934, 0.104]],
    [[0.522, 0.98, -0.102], [0.568, 0.974, -0.055], [0.583, 0.97, 0], [0.568, 0.974, 0.055], [0.522, 0.98, 0.102]],
    [[0.496, 1.026, -0.092], [0.536, 1.008, -0.05], [0.552, 1.0, 0], [0.536, 1.008, 0.05], [0.496, 1.026, 0.092]],
  ], { nu: 18, nv: 30, thick: 0.005, out: [1, 0.4, 0] });
  const cowl = node('visor', g); adder(cowl)(visor, m.yellow);

  const dash = node('dash', g), d = adder(dash); dash.position.set(0.485, 0.965, 0); dash.rotation.set(0, 0, 0.62);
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
  return { bulb };
}

export function buildMuffler(n: THREE.Object3D, m: Mats) {
  const A: V3 = [-0.235, 0.283, 0.178], B: V3 = [-0.615, 0.418, 0.206];
  const g = new THREE.Group(); n.add(g); const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), L = d.length();
  g.position.set(...A); g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize());
  const a = adder(g), poly = (r: number, k = 1): [number, number][] => [[0.62, 1], [1, 0.25], [0.74, -1], [-0.74, -1], [-1, 0.25], [-0.62, 1]].map(([z, y]) => [z! * r * 0.82, y! * r * k]);
  const pr = (x0: number, x1: number, r0: number, r1: number) => { const pts = (r: number) => rounded(poly(r), 0.28).getPoints(6); const P = pts(1); return surf((u, v) => { const r = r0 + (r1 - r0) * u, q = P[Math.round(v * (P.length - 1)) % P.length]!; return [x0 + (x1 - x0) * u, q.y * r, q.x * r]; }, 3, P.length - 1); };
  a(pr(0.055, 0.285, 0.056, 0.06), m.carbon); a(pr(0.285, L, 0.06, 0.043), m.carbon); a(pr(0.0, 0.055, 0.03, 0.056), m.steel);
  for (const [x, r] of [[0.058, 0.0575], [0.175, 0.0605], [0.286, 0.0615]] as const) a(pr(x, x + 0.016, r, r), m.steel);
  a(pr(L - 0.004, L + 0.006, 0.044, 0.044), m.steel); a(pr(L + 0.005, L + 0.0055, 0.043, 0.001), m.dark);
  a(cyl(0.021, 0.05), m.steel, [-0.015, 0, 0], [0, 0, Math.PI / 2]);
}

/** Aluminiowe wsporniki podnóżków. */
export function buildRests(root: THREE.Group, m: Mats) {
  const a = adder(root);
  for (const s of [1, -1]) {
    const z = 0.125 * s;
    for (const pts of [[[-0.275, 0.60], [-0.34, 0.565], [-0.43, 0.51], [-0.50, 0.468]], [[-0.355, 0.625], [-0.405, 0.575], [-0.455, 0.52], [-0.505, 0.468]]] as [number, number][][]) a(sweep(pts.map(([x, y], i): V3 => [x, y, z + s * i * 0.012]), [0.008, 0.008, 0.008, 0.01], [0.013, 0.011, 0.011, 0.014], 24, 14), m.alu);
    a(tube([[-0.265, 0.597, z], [-0.362, 0.628, z]], 0.011, 8), m.alu);
    for (const p of [[-0.272, 0.60], [-0.356, 0.626]] as const) a(cylZ2(0.013, 0.03), m.alu, [p[0], p[1], z + 0.004 * s]);
    a(box(0.05, 0.02, 0.095, 0.006), m.alu, [-0.505, 0.462, 0.205 * s]); for (let i = 0; i < 5; i++) a(box(0.05, 0.003, 0.008, 0.001), m.steel, [-0.505, 0.473, (0.175 + i * 0.016) * s]);
    // podnóżek kierowcy i osłona pięty
    a(sweep([[-0.10, 0.425, z], [-0.15, 0.375, z + 0.01 * s], [-0.175, 0.325, z + 0.018 * s]], [0.008, 0.008, 0.01], [0.012, 0.012, 0.014], 16, 12), m.alu);
    a(sweep([[-0.075, 0.36, z], [-0.13, 0.345, z + 0.01 * s], [-0.175, 0.325, z + 0.018 * s]], [0.008, 0.008, 0.01], [0.011, 0.011, 0.014], 16, 12), m.alu);
    a(extrude(rounded([[-0.255, 0.455], [-0.175, 0.44], [-0.185, 0.355], [-0.215, 0.35]], 0.25), 0.006, 0.002), m.alu, [0, 0, z + 0.016 * s]);
    a(cylZ2(0.0135, 0.10), m.rubber, [-0.178, 0.318, 0.205 * s]); a(cylZ2(0.016, 0.012), m.alu, [-0.178, 0.318, 0.158 * s]);
  }
}
const cylZ2 = (r: number, h: number) => cyl(r, h, 28).rotateX(Math.PI / 2);
