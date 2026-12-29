import * as THREE from 'three';
import { adder } from './bodywork';
import { bake, box, cyl, extrude, lathe, loft, rng, rounded, speckle, texture, tube, type Mats, type V3 } from './kit';

export const BENCH = { y: 0.93, z: -2.62 };

/** Otoczenie do odbić: ciemna hala z długimi świetlówkami. */
export function makeEnvironment(r: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene(), glow = (c: string, i: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  const add = (w: number, h: number, p: V3, mt: THREE.Material) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); o.position.set(...p); o.lookAt(0, 0.6, 0); s.add(o); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 10), new THREE.MeshBasicMaterial({ color: '#23262a', side: THREE.BackSide })); room.position.y = 2.4; s.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), glow('#3a3c3e', 1)); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.5; s.add(floor);
  add(5.5, 0.35, [0, 4.6, 1.6], glow('#fff6e6', 14)); add(5.5, 0.35, [0, 4.6, -1.6], glow('#fff6e6', 14));
  add(3.2, 2.2, [5.8, 1.8, 0.5], glow('#cfe2f5', 3.2)); add(4, 1.4, [-1, 2.6, 4.8], glow('#ffe9c8', 1.6)); add(2.4, 1.2, [-5.6, 2, -1], glow('#ffcf8a', 1.4)); add(4, 1, [1, 2.2, -4.8], glow('#e4ecf4', 1.3));
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose();
  return t;
}

export function buildGarage(m: Mats): THREE.Group {
  const G = new THREE.Group(), a = adder(G), std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const X = 3.7, Zb = -3.05, Zf = 3.6, H = 2.95;

  /* podłoga */
  const paint = (rough: boolean) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = rough ? '#6a6a6a' : '#6b6f72'; c.fillRect(0, 0, 1024, 1024);
    speckle(c, 14000, 11, (r) => (rough ? `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0,.05)` : `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.035})`), 2.4);
    const r = rng(5); for (let i = 0; i < 16; i++) { const x = r() * 1024, y = r() * 1024, q = 24 + r() * 90, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, rough ? 'rgba(30,30,30,.5)' : 'rgba(24,22,20,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    c.strokeStyle = rough ? '#a0a0a0' : 'rgba(20,20,20,.55)'; c.lineWidth = 3; for (const k of [0, 512]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 1024); c.moveTo(0, k); c.lineTo(1024, k); c.stroke(); }
  };
  const fl = a(new THREE.PlaneGeometry(X * 2, Zf - Zb), std({ map: texture(1024, 1024, paint(false), { repeat: [2, 1.8] }), roughnessMap: texture(1024, 1024, paint(true), { repeat: [2, 1.8], srgb: false }), roughness: 0.95, metalness: 0.08 }), [0, 0, (Zf + Zb) / 2], [-Math.PI / 2, 0, 0]);
  fl.userData.keep = true; fl.receiveShadow = true;
  const line = std({ color: '#c99a12', roughness: 0.7 });
  for (const [w, d, x, z] of [[2.9, 0.05, 0, 0.92], [2.9, 0.05, 0, -0.92], [0.05, 1.89, 1.45, 0], [0.05, 1.89, -1.45, 0]] as const) a(new THREE.PlaneGeometry(w, d), line, [x, 0.0015, z], [-Math.PI / 2, 0, 0]);

  /* ściany */
  const wall = texture(1024, 512, (c) => {
    c.fillStyle = '#8b9094'; c.fillRect(0, 0, 1024, 512);
    const r = rng(9); for (let y = 0; y < 16; y++) for (let x = -1; x < 16; x++) { const v = 132 + r() * 18; c.fillStyle = `rgb(${v},${v + 4},${v + 7})`; c.fillRect(x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); }
    c.fillStyle = '#474d53'; c.fillRect(0, 300, 1024, 212); c.fillStyle = '#e0a814'; c.fillRect(0, 290, 1024, 10); speckle(c, 1500, 4, () => 'rgba(0,0,0,.10)', 4);
  }, { repeat: [1, 1] });
  const wm = std({ map: wall, roughness: 0.92 });
  const W = (w: number, p: V3, ry: number) => { const o = a(new THREE.PlaneGeometry(w, H), wm, p, [0, ry, 0]); o.userData.keep = true; o.receiveShadow = true; };
  W(X * 2, [0, H / 2, Zb], 0); W(X * 2, [0, H / 2, Zf], Math.PI); W(Zf - Zb, [-X, H / 2, (Zf + Zb) / 2], Math.PI / 2); W(Zf - Zb, [X, H / 2, (Zf + Zb) / 2], -Math.PI / 2);
  a(new THREE.PlaneGeometry(X * 2, Zf - Zb), std({ color: '#1c1f22', roughness: 1 }), [0, H, (Zf + Zb) / 2], [Math.PI / 2, 0, 0]);
  for (const x of [-2.4, 0, 2.4]) a(box(0.09, 0.14, Zf - Zb, 0.01), m.cover, [x, H - 0.07, (Zf + Zb) / 2]);
  const tubeLight = new THREE.MeshBasicMaterial({ color: '#fff8ec' });
  for (const z of [1.15, -1.15]) { a(box(3.0, 0.05, 0.16, 0.01), m.cover, [0, H - 0.2, z]); for (const d of [-0.035, 0.035]) a(cyl(0.013, 2.9, 12), tubeLight, [0, H - 0.236, z + d], [0, 0, Math.PI / 2]); }

  /* brama po prawej, z przodu motocykla */
  const door = std({ color: '#7d848a', roughness: 0.55, metalness: 0.4 });
  for (let i = 0; i < 9; i++) a(box(0.03, 0.235, 2.7, 0.008), door, [X - 0.05, 0.13 + i * 0.245, 0.25]);
  const sky = new THREE.MeshBasicMaterial({ color: '#d9ecff' }); for (let i = 0; i < 4; i++) a(box(0.034, 0.17, 0.5, 0.01), sky, [X - 0.05, 1.6, -0.7 + i * 0.64]);
  for (const z of [-1.16, 1.66]) a(box(0.08, 2.35, 0.08, 0.01), m.frame, [X - 0.06, 1.17, z]); a(box(0.16, 0.2, 2.95, 0.02), m.frame, [X - 0.1, 2.38, 0.25]);

  /* stół */
  const wood = texture(512, 128, (c) => { c.fillStyle = '#a97c4c'; c.fillRect(0, 0, 512, 128); const r = rng(21); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${70 + r() * 40},${40 + r() * 20},16,${0.12 + r() * 0.2})`; c.lineWidth = 0.6 + r() * 2; const y = r() * 128; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(170, y + r() * 12 - 6, 340, y + r() * 12 - 6, 512, y + r() * 6 - 3); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.35)'; for (const y of [42, 85]) c.fillRect(0, y, 512, 1.6); });
  const wm2 = std({ map: wood, roughness: 0.72 });
  const top = a(new THREE.BoxGeometry(2.7, 0.06, 0.72), wm2, [0, BENCH.y - 0.03, BENCH.z - 0.03]); top.userData.keep = true; top.receiveShadow = top.castShadow = true;
  for (const x of [-1.28, 1.28]) for (const z of [-0.32, 0.28]) a(box(0.06, BENCH.y - 0.06, 0.06, 0.006), m.frame, [x, (BENCH.y - 0.06) / 2, BENCH.z + z]);
  a(box(2.6, 0.03, 0.6, 0.006), m.frame, [0, 0.22, BENCH.z - 0.02]);
  for (const [x, w] of [[-0.86, 0.72]] as const) { a(box(w, 0.6, 0.58, 0.015), m.toolRed, [x, 0.55, BENCH.z]); for (let i = 0; i < 4; i++) { a(box(w - 0.05, 0.125, 0.01, 0.004), m.toolRed, [x, 0.34 + i * 0.14, BENCH.z + 0.295]); a(cyl(0.006, w * 0.6, 12), m.steel, [x, 0.385 + i * 0.14, BENCH.z + 0.315], [0, 0, Math.PI / 2]); } }
  for (const [x, w, h, c] of [[0.35, 0.36, 0.24, '#6f4a24'], [0.8, 0.3, 0.18, '#7a5630'], [0.78, 0.24, 0.13, '#8d6a40']] as const) a(box(w, h, 0.34, 0.008), std({ color: c, roughness: 0.95 }), [x, 0.235 + h / 2 + (h === 0.13 ? 0.18 : 0), BENCH.z]);
  // imadło
  { const v = new THREE.Group(); v.position.set(1.12, BENCH.y, BENCH.z + 0.18); G.add(v); const b = adder(v); b(box(0.13, 0.05, 0.16, 0.01), m.panel, [0, 0.025, 0]); b(box(0.13, 0.08, 0.05, 0.008), m.panel, [0, 0.09, -0.04]); b(box(0.13, 0.08, 0.04, 0.008), m.panel, [0, 0.09, 0.05]); b(cyl(0.012, 0.2), m.steel, [0, 0.06, 0.12], [Math.PI / 2, 0, 0]); b(cyl(0.006, 0.15), m.steel, [0, 0.06, 0.21], [0, 0, Math.PI / 2]); }
  // lampa na wysięgniku
  a(tube([[1.3, BENCH.y, BENCH.z - 0.25], [1.32, 1.35, BENCH.z - 0.28], [1.1, 1.72, BENCH.z - 0.16], [0.9, 1.76, BENCH.z - 0.04]], 0.009, 30), m.steel); a(lathe([[0.015, 0.09], [0.03, 0.085], [0.085, 0.0], [0.08, 0.0], [0.028, 0.075]], 32), m.toolRed, [0.86, 1.69, BENCH.z - 0.01], [0.25, 0, 0.35]);

  /* tablica z narzędziami */
  const peg = texture(256, 128, (c) => { c.fillStyle = '#24282c'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#0f1113'; for (let y = 8; y < 128; y += 16) for (let x = 8; x < 256; x += 16) { c.beginPath(); c.arc(x, y, 2.3, 0, 7); c.fill(); } }, { repeat: [4, 3] });
  const pb = a(new THREE.BoxGeometry(2.7, 0.86, 0.02), std({ map: peg, roughness: 0.8 }), [0, 1.66, Zb + 0.03]); pb.userData.keep = true; pb.receiveShadow = true;
  const zt = Zb + 0.055;
  const spanner = (L: number) => { const w = L * 0.062, s = rounded([[-w, 0.02 * L + w], [-w * 0.8, L * 0.86], [w * 0.8, L * 0.86], [w, 0.02 * L + w]], 0.2); return [extrude(s, 0.006, 0.0015), new THREE.TorusGeometry(w * 1.7, w * 0.62, 8, 24).translate(0, w * 0.8, 0), extrude(rounded([[-w * 2, L * 0.86], [-w * 2.3, L * 0.98], [-w * 1.1, L * 1.04], [-w * 0.8, L * 0.94], [w * 0.8, L * 0.94], [w * 1.1, L * 1.04], [w * 2.3, L * 0.98], [w * 2, L * 0.86], [0, L * 0.8]], 0.2), 0.007, 0.0015)]; };
  for (let i = 0; i < 9; i++) for (const g of spanner(0.27 - i * 0.018)) a(g, m.toolSteel, [-1.22 + i * 0.085, 1.42 + i * 0.012, zt]);
  for (let i = 0; i < 5; i++) { const x = -0.38 + i * 0.075; a(cyl(0.0035, 0.13, 10), m.toolSteel, [x, 1.52, zt]); a(lathe([[0.0001, 0.1], [0.011, 0.097], [0.0135, 0.05], [0.011, 0.012], [0.0135, 0.0], [0.006, -0.004]], 16), i % 2 ? m.toolRed : m.yellow, [x, 1.59, zt]); }
  { a(cyl(0.011, 0.26, 14), wm2, [0.10, 1.56, zt]); a(box(0.11, 0.032, 0.032, 0.006), m.toolSteel, [0.10, 1.70, zt]); a(cyl(0.011, 0.24, 14), m.toolRed, [0.27, 1.55, zt]); a(cyl(0.021, 0.075, 20), m.rubber, [0.27, 1.69, zt], [0, 0, Math.PI / 2]); }
  for (const [x, c] of [[0.42, m.toolRed], [0.55, m.yellow]] as const) { for (const s of [1, -1]) a(tube([[x + s * 0.006, 1.66, zt], [x + s * 0.028, 1.58, zt], [x + s * 0.024, 1.47, zt]], 0.0085, 16, 10), c); a(box(0.03, 0.06, 0.012, 0.004), m.toolSteel, [x, 1.68, zt]); }
  a(cyl(0.012, 0.46, 18), m.chrome, [0.9, 1.80, zt + 0.01], [0, 0, Math.PI / 2]); a(cyl(0.016, 0.13, 18), m.rubber, [1.08, 1.80, zt + 0.01], [0, 0, Math.PI / 2]); a(cyl(0.021, 0.028, 24), m.chrome, [0.68, 1.80, zt + 0.01], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 9; i++) a(cyl(0.010 + i * 0.0014, 0.032, 18), m.chrome, [0.68 + i * 0.052, 1.56, zt + 0.012]); a(box(0.5, 0.012, 0.03, 0.003), m.toolRed, [0.89, 1.536, zt + 0.01]);
  a(new THREE.TorusGeometry(0.085, 0.009, 10, 40), m.rope, [-1.12, 1.88, zt]); a(new THREE.TorusGeometry(0.07, 0.006, 10, 40), m.chain, [-0.86, 1.88, zt]);

  /* napis i plakat */
  const neon = texture(1024, 256, (c) => { c.clearRect(0, 0, 1024, 256); c.font = 'italic 900 170px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ffb000'; c.shadowBlur = 46; c.strokeStyle = '#ffcf4a'; c.lineWidth = 9; c.strokeText('Wolf 125', 512, 128); c.shadowBlur = 14; c.strokeStyle = '#fff3cd'; c.lineWidth = 4; c.strokeText('Wolf 125', 512, 128); });
  const sign = a(new THREE.PlaneGeometry(1.9, 0.475), new THREE.MeshBasicMaterial({ map: neon, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 2.38, Zb + 0.05]); sign.userData.keep = true;
  const poster = texture(384, 512, (c) => { c.fillStyle = '#16191c'; c.fillRect(0, 0, 384, 512); c.fillStyle = '#f2a900'; c.fillRect(0, 0, 384, 92); c.fillStyle = '#111'; c.font = '900 52px Arial'; c.fillText('SB125Ni', 26, 64); c.strokeStyle = '#f2a900'; c.lineWidth = 5; for (const [x, r] of [[100, 58], [286, 62]] as const) { c.beginPath(); c.arc(x, 330, r, 0, 7); c.stroke(); c.beginPath(); c.arc(x, 330, 14, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(286, 330); c.lineTo(190, 312); c.lineTo(150, 214); c.lineTo(100, 330); c.moveTo(150, 214); c.quadraticCurveTo(190, 180, 230, 214); c.lineTo(330, 196); c.stroke(); c.fillStyle = '#e8eaec'; c.font = '600 24px Arial'; c.fillText('rozstaw osi 1345 mm', 70, 440); c.fillText('przód 110/70-17', 92, 470); c.fillText('tył 130/70-17', 112, 498); });
  const ps = a(new THREE.PlaneGeometry(0.62, 0.83), std({ map: poster, roughness: 0.6 }), [-2.25, 1.75, Zb + 0.02]); ps.userData.keep = true;

  /* regał po lewej */
  const sx = -X + 0.26;
  for (const z of [-1.75, 0.15]) for (const x of [sx - 0.2, sx + 0.2]) a(box(0.035, 1.95, 0.035, 0.004), m.frame, [x, 0.975, z]);
  for (const y of [0.35, 0.95, 1.5, 1.93]) a(box(0.46, 0.028, 1.95, 0.005), m.cover, [sx, y, -0.8]);
  const bottle = (h: number, r: number, mt: THREE.Material, p: V3) => { a(lathe([[0.0001, 0], [r, 0], [r, h * 0.7], [r * 0.45, h * 0.84], [r * 0.42, h * 0.9]], 22), mt, p); a(cyl(r * 0.46, h * 0.1, 18), m.rubber, [p[0], p[1] + h * 0.94, p[2]]); };
  const cols = ['#c0392b', '#e0a814', '#2d6ea3', '#e8e8e4', '#3a7d44', '#d3682a'].map((c) => std({ color: c, roughness: 0.45 })), r = rng(33);
  for (const y of [0.965, 1.515]) for (let i = 0; i < 9; i++) if ((i * 7 + y * 40) % 9 > 1) bottle(0.2 + r() * 0.09, 0.032 + r() * 0.018, cols[(i * 5 + (y > 1 ? 2 : 0)) % 6]!, [sx + r() * 0.12 - 0.06, y, -1.65 + i * 0.2]);
  for (const [w, h, z] of [[0.34, 0.3, -1.45], [0.34, 0.22, -1.02], [0.3, 0.34, -0.55], [0.34, 0.26, -0.1]] as const) a(box(w, h, 0.36, 0.008), std({ color: '#7a5630', roughness: 0.95 }), [sx, 0.365 + h / 2, z]);
  { const h = new THREE.Group(); h.position.set(sx, 2.06, -0.55); G.add(h); const b = adder(h); b(new THREE.SphereGeometry(0.135, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.72), m.panel); b(loft([[0.05, -0.01, 0.05, 0.05, 0.115, 2.4, 2.4], [0.128, -0.01, 0.045, 0.045, 0.075, 2.4, 2.4], [0.142, -0.01, 0.03, 0.03, 0.03, 2.4, 2.4]]), m.chrome); }
  // opony, kanister, gaśnica, taboret
  for (let i = 0; i < 3; i++) a(new THREE.TorusGeometry(0.235, 0.066, 18, 44), m.rubber, [-3.2, 0.068 + i * 0.13, 1.75], [Math.PI / 2, 0, 0]);
  a(box(0.14, 0.34, 0.26, 0.02), m.toolRed, [-3.25, 0.17, 0.95]); a(box(0.03, 0.03, 0.12, 0.006), m.toolRed, [-3.25, 0.37, 0.95]);
  a(lathe([[0.0001, 0], [0.065, 0], [0.065, 0.36], [0.03, 0.42], [0.02, 0.46]], 28), m.toolRed, [X - 0.18, 0.55, -1.7]); a(tube([[X - 0.18, 1.0, -1.7], [X - 0.24, 0.95, -1.62], [X - 0.25, 0.72, -1.63]], 0.009, 18), m.rubber);
  { const st = new THREE.Group(); st.position.set(1.9, 0, -1.95); G.add(st); const b = adder(st); b(cyl(0.17, 0.05, 36), m.toolRed, [0, 0.6, 0]); b(cyl(0.022, 0.5), m.chrome, [0, 0.33, 0]); for (let i = 0; i < 5; i++) { const q = (i / 5) * Math.PI * 2; b(tube([[0, 0.1, 0], [Math.cos(q) * 0.12, 0.09, Math.sin(q) * 0.12], [Math.cos(q) * 0.22, 0.06, Math.sin(q) * 0.22]], 0.013, 10), m.frame); b(new THREE.SphereGeometry(0.026, 14, 10), m.rubber, [Math.cos(q) * 0.22, 0.026, Math.sin(q) * 0.22]); } }
  bake(G);
  return G;
}

/** Miękki cień styku pod kołami. */
export function contactShadow(): THREE.Mesh {
  const t = texture(512, 256, (c) => { const blob = (x: number, y: number, rx: number, ry: number, al: number) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${al})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }; blob(256, 128, 230, 70, 0.55); blob(104, 128, 62, 34, 0.75); blob(408, 128, 58, 30, 0.75); });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.003; return o;
}
