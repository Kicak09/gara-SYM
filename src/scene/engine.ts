import * as THREE from 'three';
import { adder } from './bodywork';
import { bolt, ringBolts, sprocketGeo, type NodeFn } from './mechanics';
import { box, cyl, cylZ, extrude, lathe, latheZ, loft, rounded, sweep, tube, type Mats, type V3 } from './kit';
import { SHAFT, TOP } from './layout';

type P2 = [number, number];
const HALF = Math.PI / 2;
const shrink = (o: P2[], k: number): P2[] => { const cx = o.reduce((s, p) => s + p[0], 0) / o.length, cy = o.reduce((s, p) => s + p[1], 0) / o.length; return o.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
/** Pokrywa jak miska: denko i ścianka dookoła. Denko leży przy `outer`, otwarta strona przy `inner`. */
const tray = (o: P2[], inner: number, outer: number, plate: number, wall = 0.93, r = 0.3): THREE.BufferGeometry[] => {
  const s = Math.sign(outer - inner), shape = rounded(o, r); shape.holes.push(rounded(shrink(o, wall), r));
  const d = Math.abs(outer - inner) - plate * 0.6;
  return [extrude(shape, d, 0.001).translate(0, 0, inner + (s * d) / 2), extrude(rounded(o, r), plate, Math.min(0.005, plate / 2.4)).translate(0, 0, outer - (s * plate) / 2)];
};
/** Płyta w poprzek cylindra: obrys (x, z), otwory okrągłe i podłużne, grubość wzdłuż osi. */
const slab = (o: P2[], y0: number, y1: number, holes: [number, number, number][] = [], slots: P2[][] = [], bevel = 0.0006, r = 0.2) => {
  const s = rounded(o, r); for (const k of slots) s.holes.push(rounded(k, 0.3));
  return extrude(s, y1 - y0, bevel, holes.map(([x, y, q]) => ({ x, y, r: q })), 22).rotateX(HALF).translate(0, (y0 + y1) / 2, 0);
};
const rect = (x0: number, x1: number, y0: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const coil = (r: number, h: number, turns: number, wire: number): THREE.BufferGeometry => tube(Array.from({ length: turns * 12 + 1 }, (_, i): V3 => { const t = i / (turns * 12); return [Math.cos(t * turns * 2 * Math.PI) * r, t * h, Math.sin(t * turns * 2 * Math.PI) * r]; }), wire, turns * 26, 7);
const annulus = (a: number, b: number, h: number, seg = 44): THREE.BufferGeometry => lathe([[a, -h / 2], [b, -h / 2], [b, h / 2], [a, h / 2], [a, -h / 2]], seg);
const annulusZ = (a: number, b: number, h: number, seg = 44) => annulus(a, b, h, seg).rotateX(HALF);

/** Wnętrze silnika. Schowane, dopóki praca go nie otworzy: nie obciąża telefonu, gdy pokrywy są zamknięte. */
export const INNER = ['gasketR', 'primary', 'primaryNut', 'clutchOuter', 'clutchBoss', 'clutchNut', 'fric1', 'steel1', 'fric2', 'steel2', 'fric3', 'clutchPress', 'clutchSprings', 'lifterPlate', 'lifterBolts', 'oilPump', 'pumpCover', 'pumpGear', 'pumpBolts', 'rotorIn', 'rotorOut', 'shiftCam', 'drumBolt', 'stopper', 'stopperBolt', 'spindle', 'gasketL', 'stator', 'statorBolts', 'flywheel', 'flyNut', 'oneWay', 'starterGear', 'redGearA', 'redGearB', 'camshaft', 'camGear', 'camGearBolts', 'camChain', 'rockIn', 'rockEx', 'tapIn', 'tapEx', 'headNuts', 'valveIn', 'valveEx', 'springIn', 'springEx', 'cotIn', 'cotEx', 'sealIn', 'sealEx', 'gasketH', 'gasketB', 'gasketC', 'piston', 'conrod', 'crank', 'gearM', 'gearC', 'drum', 'shiftForks', 'gasketCase', 'rag'];

export function buildEngine(root: THREE.Object3D, node: NodeFn, m: Mats) {
  const e = node('engine', root), a = adder(e), hide = (id: string, parent: THREE.Object3D = e) => { const n = node(id, parent); n.visible = false; return n; };
  const [Cx, Cy] = SHAFT.crank, [Kx, Ky] = SHAFT.clutch, [Sx, Sy] = SHAFT.out, [Dx, Dy] = SHAFT.drum, [Px, Py] = SHAFT.pump;

  /* ---------- blok w dwóch połowach ---------- */
  const O: P2[] = [[0.225, 0.285], [0.245, 0.37], [0.215, 0.455], [0.08, 0.485], [-0.06, 0.475], [-0.138, 0.425], [-0.133, 0.33], [-0.05, 0.272], [0.1, 0.255]];
  for (const g of tray(O, 0.0004, 0.086, 0.016, 0.93, 0.28)) a(g, m.engine);
  const cl = node('caseL', e), ca = adder(cl); // z tyłu ścianka jest cofnięta, żeby zębatka i łańcuch miały miejsce
  const OF: P2[] = [[0.225, 0.285], [0.245, 0.37], [0.215, 0.455], [0.08, 0.485], [-0.02, 0.48], [-0.026, 0.4], [-0.02, 0.27], [0.1, 0.255]];
  for (const g of tray(O, -0.0004, -0.064, 0.006, 0.93, 0.28)) ca(g, m.engine); for (const g of tray(OF, -0.05, -0.086, 0.016, 0.9, 0.18)) ca(g, m.engine);
  a(extrude(rounded([[0.20, 0.25], [0.19, 0.27], [-0.02, 0.27], [-0.03, 0.25], [0.02, 0.236], [0.15, 0.236]], 0.3), 0.12, 0.005), m.engine);
  const bore = (add: typeof a, x: number, y: number, r: number, z: number) => { add(annulusZ(r, r + 0.007, 0.01), m.engine, [x, y, z]); add(annulusZ(r * 0.52, r, 0.008), m.steel, [x, y, z]); };
  for (const [add, s] of [[a, 1], [ca, -1]] as const) { bore(add, Cx, Cy, 0.026, 0.069 * s); bore(add, Kx, Ky, 0.019, 0.069 * s); bore(add, Sx, Sy, 0.019, s > 0 ? 0.069 : -0.056); bore(add, Dx, Dy, 0.012, 0.069 * s); }
  ringBolts(node, 'caseBolts', cl, m);
  a(loft([[0.225, 0.30, 0.055, 0.075, 0.05, 3, 3], [0.262, 0.30, 0.075, 0.085, 0.075, 3, 3], [0.30, 0.31, 0.055, 0.06, 0.055, 3, 3]], 20, 28), m.plastic);
  { const g = hide('gasketCase'), s = rounded(shrink(O, 0.995), 0.28); s.holes.push(rounded(shrink(O, 0.93), 0.28)); adder(g)(extrude(s, 0.0012, 0.0003), m.seal); }

  /* ---------- prawa strona: pokrywa, sprzęgło, pompa oleju, zmiana biegów ---------- */
  const OR: P2[] = [[0.205, 0.30], [0.225, 0.385], [0.17, 0.455], [0.04, 0.47], [-0.05, 0.42], [-0.06, 0.33], [0.0, 0.283], [0.12, 0.27]];
  const cr = node('coverR', e), c = adder(cr);
  for (const g of tray(OR, 0.084, 0.117, 0.007, 0.92)) c(g, m.cover);
  c(latheZ([[0.071, 0], [0.069, 0.01], [0.063, 0.024], [0.05, 0.03], [0.0001, 0.031]], 56), m.cover, [Kx + 0.012, Ky, 0.114]); c(latheZ([[0.041, 0], [0.041, 0.0025], [0.038, 0.0035], [0.036, 0.0025], [0.036, 0]], 48), m.engine, [Kx + 0.012, Ky, 0.1445]);
  { const ow = node('oilWindow', cr), w = adder(ow); ow.position.set(0.158, 0.335, 0.118); w(latheZ([[0.0115, 0.0], [0.0115, 0.006], [0.0165, 0.006], [0.0175, 0.0]], 36), m.steel); w(cylZ(0.0118, 0.003), m.plate, [0, 0, 0.0005]); w(extrude(rounded([[-0.0112, -0.001], [0.0112, -0.001], [0.0085, -0.0075], [0, -0.0112], [-0.0085, -0.0075]], 0.1), 0.001, 0.0002), m.fluidOld, [0, 0, 0.003]); w(cylZ(0.0113, 0.0012), m.clear, [0, 0, 0.0045]); for (const y of [0.0045, -0.0045]) w(box(0.006, 0.0009, 0.0008, 0.0002), m.dark, [0.0145, y, 0.0064]); }
  const fill = node('oilFiller', cr); fill.position.set(-0.03, 0.43, 0.118); fill.rotation.x = HALF; { const p = adder(fill); p(cyl(0.014, 0.012, 24), m.plastic, [0, 0.006, 0]); p(box(0.022, 0.01, 0.005, 0.0015), m.plastic, [0, 0.016, 0]); p(cyl(0.004, 0.07, 10), m.plastic, [0, -0.035, 0]); }
  ringBolts(node, 'coverRBolts', cr, m);
  { const n = node('clutchArm', cr), p = adder(n); n.position.set(-0.012, 0.462, 0.098); p(cyl(0.0065, 0.022, 20), m.steel, [0, 0.008, 0]); p(sweep([[0, 0.017, 0], [0.012, 0.018, 0.016], [0.02, 0.018, 0.034]], [0.008, 0.007, 0.006], [0.003, 0.003, 0.003], 14, 10), m.alu); p(cyl(0.004, 0.012, 14), m.bolt, [0.02, 0.018, 0.034]); }
  a(extrude(rounded(shrink(OR, 0.9), 0.3), 0.003, 0.0008), m.cover, [0, 0, 0.0868]);
  { const g = hide('gasketR'), s = rounded(shrink(OR, 0.995), 0.3); s.holes.push(rounded(shrink(OR, 0.92), 0.3)); adder(g)(extrude(s, 0.0012, 0.0003), m.seal, [0, 0, 0.0875]); }

  { const n = hide('primary'), p = adder(n); n.position.set(Cx, Cy, 0); p(sprocketGeo(0.031, 20, 0.011), m.steel, [0, 0, 0.097]); p(cylZ(0.012, 0.03), m.steel, [0, 0, 0.1]); p(latheZ([[0.013, 0], [0.022, 0], [0.022, 0.004], [0.013, 0.004], [0.013, 0]], 32), m.alu, [0, 0, 0.1035]); }
  bolt(node, 'primaryNut', e, [Cx, Cy, 0.108], [0, 0, 1], m, 0.0115, 'hex', 0.006).visible = false;
  { const n = hide('clutchOuter'), p = adder(n); n.position.set(Kx, Ky, 0); p(sprocketGeo(0.058, 48, 0.009), m.steel, [0, 0, 0.0945]); p(cylZ(0.05, 0.004), m.alu, [0, 0, 0.101]); for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; p(box(0.006, 0.014, 0.028, 0.0015), m.alu, [Math.cos(t) * 0.0485, Math.sin(t) * 0.0485, 0.116], [0, 0, t]); } p(annulusZ(0.0455, 0.0515, 0.003), m.alu, [0, 0, 0.1045]); }
  { const n = hide('clutchBoss'), p = adder(n); n.position.set(Kx, Ky, 0); p(latheZ([[0.009, 0.104], [0.044, 0.104], [0.044, 0.1065], [0.033, 0.1075], [0.033, 0.127], [0.029, 0.127], [0.029, 0.11], [0.009, 0.11], [0.009, 0.104]], 48), m.alu); for (let i = 0; i < 4; i++) { const t = 0.4 + (i / 4) * Math.PI * 2; p(cylZ(0.0048, 0.026, 18), m.alu, [Math.cos(t) * 0.026, Math.sin(t) * 0.026, 0.121]); } for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; p(box(0.003, 0.005, 0.019, 0.0008), m.alu, [Math.cos(t) * 0.0335, Math.sin(t) * 0.0335, 0.117], [0, 0, t]); } }
  bolt(node, 'clutchNut', e, [Kx, Ky, 0.111], [0, 0, 1], m, 0.0105, 'hex', 0.006).visible = false;
  const disc = (id: string, z: number, fr: boolean) => { const n = hide(id), p = adder(n); n.position.set(Kx, Ky, z); p(annulusZ(fr ? 0.0365 : 0.0345, fr ? 0.0452 : 0.0435, fr ? 0.003 : 0.0018), fr ? m.pad : m.steel); if (fr) for (let i = 0; i < 12; i++) { const t = ((i + 0.5) / 12) * Math.PI * 2; p(box(0.006, 0.009, 0.003, 0.001), m.pad, [Math.cos(t) * 0.0475, Math.sin(t) * 0.0475, 0], [0, 0, t]); } };
  disc('fric1', 0.1092, true); disc('steel1', 0.1118, false); disc('fric2', 0.1144, true); disc('steel2', 0.117, false); disc('fric3', 0.1196, true);
  { const n = hide('clutchPress'), p = adder(n); n.position.set(Kx, Ky, 0); p(latheZ([[0.0345, 0.1212], [0.0445, 0.1212], [0.0445, 0.1245], [0.034, 0.1285], [0.0345, 0.1212]], 48), m.alu); for (let i = 0; i < 4; i++) { const t = 0.4 + (i / 4) * Math.PI * 2; p(annulusZ(0.0072, 0.0095, 0.004), m.alu, [Math.cos(t) * 0.026, Math.sin(t) * 0.026, 0.127]); p(box(0.012, 0.012, 0.003, 0.001), m.alu, [Math.cos(t) * 0.0345, Math.sin(t) * 0.0345, 0.1275], [0, 0, t]); } }
  { const n = hide('clutchSprings'), p = adder(n); n.position.set(Kx, Ky, 0); for (let i = 0; i < 4; i++) { const t = 0.4 + (i / 4) * Math.PI * 2; const o = p(coil(0.0062, 0.021, 6, 0.0011), m.steel, [Math.cos(t) * 0.026, Math.sin(t) * 0.026, 0.113]); o.rotation.x = HALF; } }
  { const n = hide('lifterPlate'), p = adder(n); n.position.set(Kx, Ky, 0.1352); p(extrude(rounded([[-0.034, -0.012], [-0.012, -0.034], [0.012, -0.034], [0.034, -0.012], [0.034, 0.012], [0.012, 0.034], [-0.012, 0.034], [-0.034, 0.012]], 0.3).clone(), 0.0028, 0.0006, [{ x: 0, y: 0, r: 0.008 }]).rotateZ(0.4 - Math.PI / 4), m.steel); p(annulusZ(0.004, 0.0085, 0.005), m.steel, [0, 0, 0.002]); }
  ringBolts(node, 'lifterBolts', e, m).visible = false;

  { const n = hide('oilPump'), p = adder(n); n.position.set(Px, Py, 0); p(latheZ([[0.0165, 0.088], [0.0215, 0.088], [0.0215, 0.0955], [0.0165, 0.0955], [0.0165, 0.0905], [0.0001, 0.0905]], 40), m.alu); p(box(0.012, 0.018, 0.007, 0.002), m.alu, [-0.022, 0.006, 0.0915]); }
  const lobes = (r: number, n: number, k: number): P2[] => Array.from({ length: 72 }, (_, i) => { const t = (i / 72) * Math.PI * 2, q = r * (1 + k * Math.cos(n * t)); return [Math.cos(t) * q, Math.sin(t) * q]; });
  { const n = hide('rotorOut'); n.position.set(Px, Py, 0.093); const s = new THREE.Shape(Array.from({ length: 60 }, (_, i) => new THREE.Vector2(Math.cos((i / 60) * 6.2832) * 0.0162, Math.sin((i / 60) * 6.2832) * 0.0162))); s.holes.push(new THREE.Shape(lobes(0.0108, 5, 0.17).map(([x, y]) => new THREE.Vector2(x, y)))); adder(n)(extrude(s, 0.0044, 0.0003), m.steel); }
  { const n = hide('rotorIn'); n.position.set(Px + 0.0015, Py, 0.093); adder(n)(extrude(lobes(0.0088, 4, 0.2), 0.0044, 0.0003, [{ x: 0, y: 0, r: 0.003 }]), m.gold); }
  { const n = hide('pumpCover'), p = adder(n); n.position.set(Px, Py, 0.0968); p(cylZ(0.0215, 0.0022, 40), m.alu); }
  ringBolts(node, 'pumpBolts', e, m).visible = false;
  { const n = hide('pumpGear'), p = adder(n); n.position.set(Px, Py, 0); p(sprocketGeo(0.0265, 26, 0.005, false), m.plate, [0, 0, 0.1035]); p(cylZ(0.005, 0.02, 20), m.steel, [0, 0, 0.099]); }

  { const n = hide('shiftCam'), p = adder(n); n.position.set(Dx, Dy, 0); p(extrude(lobes(0.0155, 5, 0.09), 0.005, 0.0008), m.steel, [0, 0, 0.0945]); for (let i = 0; i < 5; i++) { const t = (i / 5) * 6.2832 + 0.63; p(cylZ(0.0018, 0.006, 12), m.gold, [Math.cos(t) * 0.0095, Math.sin(t) * 0.0095, 0.098]); } }
  ringBolts(node, 'drumBolt', e, m).visible = false;
  { const n = hide('stopper'), p = adder(n); p(sweep([[0.032, 0.288, 0.0935], [0.022, 0.293, 0.0935], [0.0135, 0.3, 0.0935]], [0.0075, 0.005, 0.0045], [0.002, 0.002, 0.002], 14, 10), m.steel); p(cylZ(0.0045, 0.006, 20), m.steel, [0.0128, 0.3015, 0.0945]); p(coil(0.0055, 0.006, 3, 0.0008).rotateX(HALF), m.steel, [0.032, 0.288, 0.089]); }
  ringBolts(node, 'stopperBolt', e, m).visible = false;
  { const n = hide('spindle'), p = adder(n); n.position.set(-0.043, 0.337, 0); p(cylZ(0.0052, 0.24, 20), m.steel, [0, 0, -0.02]); p(sweep([[0, 0, 0.095], [0.02, -0.012, 0.096], [0.036, -0.026, 0.097]], [0.012, 0.009, 0.007], [0.0022, 0.0022, 0.0022], 14, 10), m.steel); p(coil(0.0085, 0.008, 3, 0.0011).rotateX(HALF), m.steel, [0, 0, 0.098]); p(box(0.014, 0.004, 0.004, 0.001), m.steel, [0.008, 0.011, 0.1]); }

  /* ---------- lewa strona: pokrywa z cewkami, koło magnesowe, sprzęgło rozrusznika ---------- */
  const OL: P2[] = [[0.21, 0.30], [0.225, 0.40], [0.15, 0.462], [0.02, 0.455], [-0.015, 0.38], [0.02, 0.29], [0.12, 0.272]];
  const cv = node('coverL', e), l = adder(cv);
  for (const g of tray(OL, -0.085, -0.113, 0.007, 0.92)) l(g, m.cover);
  l(latheZ([[0.0001, -0.026], [0.046, -0.025], [0.06, -0.017], [0.065, 0]], 56), m.cover, [Cx, Cy, -0.108]);
  ringBolts(node, 'coverLBolts', cv, m);
  ca(extrude(rounded(shrink(OL, 0.9), 0.3), 0.003, 0.0008), m.cover, [0, 0, -0.0868]);
  { const g = hide('gasketL'), s = rounded(shrink(OL, 0.995), 0.3); s.holes.push(rounded(shrink(OL, 0.92), 0.3)); adder(g)(extrude(s, 0.0012, 0.0003), m.seal, [0, 0, -0.0875]); }
  { const n = hide('stator', cv), p = adder(n); n.position.set(Cx, Cy, -0.107); p(annulusZ(0.0125, 0.026, 0.009), m.engine); for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.2832; p(box(0.012, 0.0062, 0.011, 0.0015), m.gold, [Math.cos(t) * 0.0295, Math.sin(t) * 0.0295, 0], [0, 0, t]); p(box(0.0025, 0.0125, 0.011, 0.0006), m.steel, [Math.cos(t) * 0.0365, Math.sin(t) * 0.0365, 0], [0, 0, t]); } p(tube([[0.02, 0.026, 0.004], [0.0, 0.05, 0.008], [-0.05, 0.078, 0.012]], 0.0028, 16, 8), m.rubber); }
  ringBolts(node, 'statorBolts', cv, m).visible = false;
  { const n = hide('flywheel'), p = adder(n); n.position.set(Cx, Cy, 0); p(latheZ([[0.0105, -0.0955], [0.044, -0.0955], [0.0485, -0.0975], [0.0485, -0.1175], [0.0435, -0.1175], [0.0435, -0.1], [0.018, -0.1], [0.018, -0.106], [0.0105, -0.106], [0.0105, -0.0955]], 56), m.steel); for (let i = 0; i < 6; i++) { const t = (i / 6) * 6.2832; p(extrude(rounded([[0.0405, -0.016], [0.0432, -0.0155], [0.0432, 0.0155], [0.0405, 0.016]], 0.2), 0.014, 0.0005).rotateZ(t), m.dark, [0, 0, -0.1095]); } p(box(0.02, 0.006, 0.003, 0.001), m.steel, [0, 0.0495, -0.107]); p(box(0.0018, 0.0075, 0.0006, 0.0002), m.toolRed, [-0.011, 0.0452, -0.1177]); }
  bolt(node, 'flyNut', e, [Cx, Cy, -0.107], [0, 0, -1], m, 0.0105, 'hex', 0.006).visible = false;
  { const n = hide('oneWay'), p = adder(n); n.position.set(Cx, Cy, -0.0935); p(annulusZ(0.021, 0.031, 0.004), m.steel); for (let i = 0; i < 14; i++) { const t = (i / 14) * 6.2832; p(cylZ(0.0018, 0.0046, 10), m.gold, [Math.cos(t) * 0.0215, Math.sin(t) * 0.0215, 0]); } }
  { const n = hide('starterGear'), p = adder(n); n.position.set(Cx, Cy, -0.0898); p(sprocketGeo(0.0455, 50, 0.003, true), m.steel); p(cylZ(0.0195, 0.006), m.steel, [0, 0, -0.001]); }
  { const n = hide('redGearA'), p = adder(n); n.position.set(0.0645, 0.4185, -0.0905); p(sprocketGeo(0.0275, 32, 0.004), m.steel); p(cylZ(0.005, 0.02, 18), m.steel); p(sprocketGeo(0.011, 11, 0.006), m.steel, [0, 0, -0.005]); }
  { const n = hide('redGearB'), p = adder(n); n.position.set(0.0275, 0.4305, -0.0955); p(sprocketGeo(0.022, 26, 0.004), m.steel); p(cylZ(0.0045, 0.02, 18), m.steel); }

  /* ---------- wnętrze bloku ---------- */
  { const n = hide('crank'), p = adder(n); n.position.set(Cx, Cy, 0); for (const s of [1, -1]) { p(extrude(rounded([[-0.03, -0.04], [0.03, -0.04], [0.042, -0.012], [0.024, 0.02], [0.013, 0.038], [-0.013, 0.038], [-0.024, 0.02], [-0.042, -0.012]], 0.35), 0.016, 0.002), m.steel, [0, 0, 0.018 * s]); p(cylZ(0.0135, 0.075), m.steel, [0, 0, 0.0625 * s]); } p(cylZ(0.0085, 0.032), m.steel, [0, 0.0265, 0]); n.rotation.z = 0; }
  const gears = (id: string, x: number, y: number, rs: number[], zs: number[], len: number) => { const n = hide(id), p = adder(n); n.position.set(x, y, 0); p(cylZ(0.0085, len, 24), m.steel); rs.forEach((r, i) => { p(sprocketGeo(r, Math.round(r * 900), 0.0095), i % 2 ? m.alu : m.steel, [0, 0, zs[i]!]); p(cylZ(r * 0.5, 0.013, 30), m.steel, [0, 0, zs[i]!]); }); return n; };
  gears('gearM', Kx, Ky, [0.0425, 0.0455, 0.049, 0.0525], [-0.05, -0.032, 0.036, 0.054], 0.21); gears('gearC', Sx, Sy, [0.052, 0.049, 0.0455, 0.042], [-0.05, -0.032, 0.036, 0.054], 0.17).position.z = -0.008;
  { const n = hide('drum'), p = adder(n); n.position.set(Dx, Dy, 0); p(latheZ([[0.0001, -0.066], [0.007, -0.066], [0.0145, -0.058], [0.0145, 0.058], [0.007, 0.066], [0.0001, 0.066]], 32), m.steel); for (const z of [-0.035, 0, 0.035]) p(tube(Array.from({ length: 25 }, (_, i): V3 => { const t = (i / 24) * 6.2832; return [Math.cos(t) * 0.0145, Math.sin(t) * 0.0145, z + Math.sin(t * 2) * 0.005]; }), 0.0013, 60, 6), m.dark); }
  { const n = hide('shiftForks'), p = adder(n); n.position.set(-0.052, 0.327, 0); p(cylZ(0.0045, 0.14, 18), m.steel); for (const [z, tx, ty] of [[-0.04, -0.018, 0.05], [0.0, 0.05, 0.035], [0.044, -0.018, 0.05]] as const) { p(cylZ(0.0085, 0.014, 20), m.gold, [0, 0, z]); p(sweep([[0, 0, z], [tx * 0.5, ty * 0.5, z], [tx, ty, z]], [0.012, 0.012, 0.022], [0.0025, 0.0025, 0.0022], 14, 10), m.gold); } }

  /* ---------- cylinder i głowica ---------- */
  const top = new THREE.Group(); top.position.set(...TOP.p); top.rotation.z = TOP.tilt; e.add(top); const t = adder(top);
  const BODY = rect(-0.046, 0.046, -0.049, 0.066), TUN = rect(-0.026, 0.026, 0.0485, 0.0615), BR = 0.0282, STUD: [number, number, number][] = [[0.036, 0.036, 0.0045], [-0.036, 0.036, 0.0045], [-0.036, -0.036, 0.0045], [0.036, -0.036, 0.0045]];
  t(slab(rect(-0.05, 0.05, -0.053, 0.07), -0.036, 0.0045, [], [], 0.002), m.engine); t(cyl(0.0305, 0.0012, 40), m.dark, [0, 0.0046, 0]); t(extrude(rounded(TUN, 0.3), 0.001, 0.0002).rotateX(HALF), m.dark, [0, 0.0048, 0]);
  { const g = hide('gasketB', top); adder(g)(slab(BODY, 0.005, 0.0062, [[0, 0, 0.0315], ...STUD], [TUN], 0.0002), m.seal); }
  { const g = new THREE.TorusGeometry(0.0225, 0.0095, 12, 48).rotateX(HALF), q = g.attributes.position!; for (let i = 0; i < q.count; i++) { const an = Math.atan2(q.getZ(i), q.getX(i)); q.setY(i, q.getY(i) * (1 + 0.35 * Math.sin(an * 5)) + 0.0035 * Math.sin(an * 7 + 1)); } g.computeVertexNormals(); adder(hide('rag', top))(g, new THREE.MeshStandardMaterial({ color: '#8fb3c6', roughness: 1 }), [0.002, 0.013, 0]); }
  { const y = node('cylinder', top), p = adder(y); p(slab(BODY, 0.0064, 0.0995, [[0, 0, 0.0305], ...STUD], [TUN], 0.0008), m.engine); for (let i = 1; i < 9; i++) p(slab(rect(-0.066, 0.066, -0.069, 0.071), 0.0015 + i * 0.0108, 0.0052 + i * 0.0108, [[0, 0, 0.032]], [rect(-0.03, 0.03, 0.046, 0.064)], 0.0008), m.engine); p(lathe([[BR, -0.02], [0.0308, -0.02], [0.0308, 0.0998], [BR, 0.0998], [BR, -0.02]], 56), m.steel); }
  { const n = node('tensioner', top), p = adder(n); p(box(0.012, 0.02, 0.034, 0.003), m.alu, [-0.069, 0.066, 0.058]); p(cyl(0.0055, 0.02, 18), m.alu, [-0.08, 0.066, 0.058], [0, 0, HALF]); p(cyl(0.0042, 0.05, 16), m.steel, [-0.045, 0.066, 0.058], [0, 0, HALF]); ringBolts(node, 'tensionerBolts', n, m); }
  { const g = hide('gasketH', top), p = adder(g); p(slab(BODY, 0.0997, 0.1007, [[0, 0, 0.0287], ...STUD], [TUN], 0.0002), m.gold); for (const [x, z] of [[0.036, 0.036], [-0.036, -0.036]] as const) p(cyl(0.0046, 0.01, 18), m.steel, [x, 0.103, z]); }

  const hd = node('head', top), h = adder(hd), HB = rect(-0.06, 0.06, -0.062, 0.066);
  h(slab(HB, 0.101, 0.1325, [[0, 0, 0.0278]], [TUN], 0.002), m.engine); h(lathe([[0.0279, 0.102], [0.02, 0.112], [0.0001, 0.116]], 40), m.cover); h(cyl(0.028, 0.0012, 40), m.cover, [0, 0.1315, 0]);
  { const s = rounded([[-0.058, -0.06], [0.058, -0.06], [0.058, 0.066], [0.034, 0.066], [0.034, 0.052], [0.047, 0.046], [0.047, -0.049], [-0.047, -0.049], [-0.047, 0.046], [-0.034, 0.052], [-0.034, 0.066], [-0.058, 0.066]], 0.12); h(extrude(s, 0.024, 0.0012).rotateX(HALF), m.engine, [0, 0.1435, 0]); }
  for (let i = 0; i < 3; i++) h(slab(rect(-0.064, 0.064, -0.067, 0.066), 0.1035 + i * 0.012, 0.107 + i * 0.012, [[0, 0, 0.03]], [TUN], 0.0008), m.engine);
  for (const z of [0.036, -0.036]) h(box(0.03, 0.018, 0.009, 0.002), m.engine, [0, 0.14, z]);
  for (const x of [0.032, -0.032]) h(cyl(0.0085, 0.01, 20), m.engine, [x, 0.1055, 0.0745]);
  h(cyl(0.024, 0.02), m.engine, [0.064, 0.131, -0.012], [0, 0, HALF - 0.2]); h(cyl(0.022, 0.018), m.engine, [-0.064, 0.123, 0], [0, 0, HALF]);
  for (const s of [1, -1]) h(annulus(0.0115, 0.0132, 0.0025), m.steel, [0.0135 * s, 0.1068, 0], [0, 0, -0.36 * s]);
  { const n = node('headCover', hd), p = adder(n); p(loft([[-0.058, 0.166, 0.010, 0.0115, 0.052, 3, 4], [-0.032, 0.168, 0.024, 0.0135, 0.06, 3, 4], [0.032, 0.168, 0.024, 0.0135, 0.06, 3, 4], [0.058, 0.166, 0.010, 0.0115, 0.052, 3, 4]]), m.cover); p(cyl(0.007, 0.018, 18), m.cover, [-0.03, 0.19, -0.02]); ringBolts(node, 'headCoverBolts', n, m); }
  { const g = hide('gasketC', hd), s = rounded(rect(-0.057, 0.057, -0.059, 0.065), 0.16); s.holes.push(rounded(rect(-0.05, 0.05, -0.052, 0.058), 0.16)); adder(g)(extrude(s, 0.0016, 0.0004).rotateX(HALF), m.rubber, [0, 0.1562, 0]); }
  { const n = node('headSideCover', hd), p = adder(n); p(extrude(rounded([[-0.034, 0.122], [0.034, 0.122], [0.034, 0.152], [0.014, 0.177], [-0.014, 0.177], [-0.034, 0.152]], 0.3), 0.012, 0.003), m.cover, [0, 0, 0.071]); ringBolts(node, 'headSideBolts', n, m); }
  ringBolts(node, 'headNuts', hd, m).visible = false; ringBolts(node, 'headEarBolts', hd, m);
  { const n = hide('camshaft', hd), p = adder(n); n.position.set(0, 0.147, 0); p(cylZ(0.0062, 0.098, 24), m.steel, [0, 0, 0.004]); for (const z of [0.036, -0.036]) p(cylZ(0.0105, 0.009, 28), m.steel, [0, 0, z]); for (const [z, r] of [[0.011, 0.6], [-0.011, -0.6]] as const) p(extrude(rounded([[-0.0085, -0.007], [0.0085, -0.007], [0.009, 0.001], [0.003, 0.0125], [-0.003, 0.0125], [-0.009, 0.001]], 0.35), 0.009, 0.001).rotateZ(r + Math.PI), m.steel, [0, 0, z]); }
  { const n = hide('camGear', hd), p = adder(n); n.position.set(0, 0.147, 0.0565); p(sprocketGeo(0.0205, 28, 0.0035, false), m.steel); p(cylZ(0.0145, 0.001, 30), m.cover, [0, 0, 0.0019]); p(box(0.0022, 0.012, 0.0008, 0.0002), m.toolRed, [0, 0.0115, 0.0024]); }
  ringBolts(node, 'camGearBolts', hd, m).visible = false;
  { const n = hide('camChain', top), cx = 0.0055, cy = -0.103, R = 0.0215, r = 0.0125; adder(n)(tube([[-R, 0.147, 0.0565], [-R * 0.7, 0.147 + R * 0.72, 0.0565], [0, 0.147 + R, 0.0565], [R * 0.7, 0.147 + R * 0.72, 0.0565], [R, 0.147, 0.0565], [0.0205, 0.05, 0.0565], [cx + r, cy, 0.0565], [cx, cy - r, 0.0565], [cx - r, cy, 0.0565], [-0.0205, 0.05, 0.0565]], 0.0026, 160, 8, true), m.chain); }
  for (const [k, s] of [['In', -1], ['Ex', 1]] as const) {
    const at = (n: THREE.Object3D) => { n.position.set(0.0135 * s, 0.1065, 0); n.rotation.z = -0.36 * s; return adder(n); }; // oś zaworu: od grzybka w górę i na zewnątrz
    const vz = k === 'In' ? 0.011 : -0.011;
    { const p = at(hide(`valve${k}`, hd)); p(lathe([[0.0001, -0.0012], [k === 'In' ? 0.0125 : 0.011, -0.0012], [k === 'In' ? 0.0125 : 0.011, 0.0008], [0.004, 0.006], [0.0026, 0.012], [0.0026, 0.054], [0.0001, 0.054]], 32), m.steel); }
    { const p = at(hide(`seal${k}`, hd)); p(lathe([[0.0028, 0.026], [0.006, 0.026], [0.0056, 0.034], [0.0028, 0.035]], 24), m.seal); }
    { const p = at(hide(`spring${k}`, hd)); p(coil(0.0085, 0.0235, 6, 0.00125), m.steel, [0, 0.0268, 0]); p(annulus(0.0032, 0.0105, 0.0022), m.alu, [0, 0.0512, 0]); }
    { const p = at(hide(`cot${k}`, hd)); p(cyl(0.0036, 0.004, 18, 0.0044), m.gold, [0, 0.0525, 0]); }
    const rk = hide(`rock${k}`, hd), p = adder(rk); p(cylZ(0.0048, 0.078, 20), m.steel, [0.0175 * s, 0.1665, 0]); p(annulusZ(0.0049, 0.0085, 0.02), m.alu, [0.0175 * s, 0.1665, vz * 0.6]);
    p(sweep([[0.002 * s, 0.1605, vz], [0.012 * s, 0.167, vz * 0.8], [0.026 * s, 0.168, vz * 0.2], [0.0365 * s, 0.1642, 0]], [0.0085, 0.008, 0.008, 0.0095], [0.004, 0.0045, 0.0045, 0.0045], 20, 12), m.alu);
    const tp = hide(`tap${k}`, hd); tp.position.set(0.0365 * s, 0.1688, 0); tp.rotation.z = -0.3 * s; tp.userData.bolt = 'hex'; const q = adder(tp); q(cyl(0.0024, 0.017, 14), m.bolt, [0, -0.001, 0]); q(cyl(0.0046, 0.0035, 6), m.bolt, [0, 0.0015, 0]); q(box(0.0036, 0.001, 0.0008, 0.0002), m.dark, [0, 0.0076, 0]);
  }
  /* tłok z pierścieniami, sworzniem i korbowodem */
  const ps = hide('piston', top), pp = adder(ps); ps.position.set(0, 0.0785, 0); const G = 0.0258;
  pp(lathe([[0.0001, 0.0185], [0.0275, 0.0185], [0.0276, 0.0165], [G, 0.0165], [G, 0.0148], [0.0277, 0.0148], [0.0277, 0.0128], [G, 0.0128], [G, 0.0111], [0.0277, 0.0111], [0.0277, 0.009], [G, 0.009], [G, 0.006], [0.0278, 0.006], [0.0279, -0.02], [0.0258, -0.02], [0.0255, 0.004], [0.0001, 0.012]], 60), m.alu);
  pp(box(0.007, 0.0012, 0.004, 0.0005), m.dark, [-0.018, 0.0187, 0]); for (const s of [1, -1]) pp(annulusZ(0.0072, 0.0105, 0.003), m.alu, [0, 0, 0.0265 * s]);
  for (const [i, y, h2] of [[1, 0.0157, 0.0013], [2, 0.0119, 0.0013], [3, 0.0075, 0.0025]] as const) { const n = node(`ring${i}`, ps); n.position.y = y; adder(n)(new THREE.TorusGeometry(0.0272, h2 / 1.7, 8, 60, Math.PI * 1.96).rotateX(HALF).rotateY(i * 2.1), i === 3 ? m.gold : m.steel); }
  { const n = node('pin', ps); n.rotation.x = HALF; adder(n)(lathe([[0.0038, -0.0255], [0.007, -0.0255], [0.007, 0.0255], [0.0038, 0.0255], [0.0038, -0.0255]], 28), m.steel); }
  for (const [id, s] of [['clipR', 1], ['clipL', -1]] as const) { const n = node(id, ps); n.position.z = 0.0268 * s; n.rotation.x = HALF * s; adder(n)(new THREE.TorusGeometry(0.0066, 0.0007, 8, 30, Math.PI * 1.7).rotateX(HALF), m.steel); }
  { const n = hide('conrod', top), p = adder(n); p(sweep([[0.0055, -0.062, 0], [0.004, -0.01, 0], [0.0, 0.066, 0]], [0.013, 0.0095, 0.0085], [0.0055, 0.005, 0.0055], 20, 12), m.steel); p(annulusZ(0.0073, 0.0115, 0.012), m.steel, [0, 0.0785, 0]); p(annulusZ(0.0088, 0.0165, 0.013), m.steel, [0.0055, -0.076, 0]); }

  /* świeca i fajka: lewa strona głowicy */
  const ax = new THREE.Vector3(0.12, 0.34, -1).normalize(), PL: V3 = [0.006, 0.1235, -0.0665];
  { const n = node('plug', hd); n.position.set(...PL); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); n.userData.bolt = 'hex'; const p = adder(n); p(cyl(0.0045, 0.019, 18), m.steel, [0, -0.012, 0]); p(annulus(0.004, 0.0072, 0.0016), m.gold, [0, -0.0022, 0]); p(cyl(0.0078, 0.007, 6), m.steel, [0, 0.0025, 0]); p(lathe([[0.0062, 0.006], [0.0052, 0.01], [0.0046, 0.026], [0.0001, 0.026]], 24), m.plate); p(cyl(0.0024, 0.008, 14), m.steel, [0, 0.029, 0]); p(cyl(0.001, 0.004, 10), m.steel, [0, -0.0233, 0]); p(tube([[0.0036, -0.021, 0], [0.0036, -0.0262, 0], [0, -0.0266, 0]], 0.0008, 10, 6), m.steel); }
  { const n = node('plugCap', hd); n.position.set(PL[0] + ax.x * 0.014, PL[1] + ax.y * 0.014, PL[2] + ax.z * 0.014); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); const p = adder(n); p(cyl(0.0098, 0.032, 22, 0.0085), m.rubber, [0, 0.008, 0]); p(cyl(0.0088, 0.03, 20, 0.0066), m.plastic, [0.008, 0.026, 0], [0, 0, -1.05]); p(tube([[0.02, 0.033, 0], [0.034, 0.036, -0.012], [0.052, 0.028, -0.032], [0.074, 0.012, -0.045]], 0.0036, 24, 10), m.rubber); }

  /* spust oleju i sitko */
  bolt(node, 'oilDrain', e, [0.085, 0.233, 0.01], [0, -1, 0], m, 0.0095, 'hex', 0.02);
  const washer = node('drainWasher', e); washer.position.set(0.085, 0.2335, 0.01); adder(washer)(new THREE.TorusGeometry(0.0115, 0.0016, 8, 30).rotateX(HALF), m.gold);
  const sc = node('strainerCap', e); sc.position.set(0.055, 0.268, -0.112); sc.rotation.x = -HALF; sc.userData.bolt = 'hex'; adder(sc)(cyl(0.016, 0.012, 6), m.bolt, [0, 0.008, 0]); ca(cylZ(0.0175, 0.05), m.engine, [0.055, 0.268, -0.083]);
  const sn = node('strainer', e); sn.position.set(0.055, 0.268, -0.10); sn.rotation.x = -HALF; { const p = adder(sn); p(cyl(0.011, 0.034, 20), m.gold, [0, -0.02, 0]); p(new THREE.TorusGeometry(0.0115, 0.0014, 8, 24).rotateX(HALF), m.steel, [0, -0.002, 0]); }

  /* rozrusznik */
  { const n = node('starter', e), p = adder(n); p(cylZ(0.0235, 0.086), m.cover, [0, 0.5, 0.002]); p(cylZ(0.0215, 0.092), m.engine, [0, 0.5, 0.002]); p(box(0.072, 0.014, 0.005, 0.002), m.engine, [0, 0.5, 0.045]); p(cylZ(0.0075, 0.024), m.steel, [0, 0.5, -0.05]); p(new THREE.TorusGeometry(0.0185, 0.0018, 8, 30), m.seal, [0, 0.5, -0.044]); p(cyl(0.005, 0.014, 6), m.bolt, [-0.012, 0.523, 0.02]); ringBolts(node, 'starterBolts', n, m); }
  { const n = node('starterCable', e), p = adder(n); p(cyl(0.0075, 0.003, 18), m.steel, [-0.012, 0.531, 0.02]); p(tube([[-0.012, 0.533, 0.02], [-0.05, 0.55, 0.026], [-0.11, 0.545, 0.03]], 0.0042, 18, 10), m.toolRed); }
  return e;
}

/** Dolot i drobna elektryka. Trzyma się ramy, nie silnika. */
export function buildIntake(root: THREE.Object3D, node: NodeFn, m: Mats) {
  { const p = adder(node('airDuct', root)); p(box(0.13, 0.10, 0.12, 0.02), m.plastic, [-0.105, 0.61, 0]); p(cyl(0.0215, 0.04), m.rubber, [-0.03, 0.612, 0], [0, 0, HALF]); p(tube([[-0.10, 0.555, 0.03], [-0.105, 0.52, 0.045], [-0.10, 0.49, 0.06]], 0.006, 14), m.clear); }
  { const n = node('drainTube', root), p = adder(n); p(cyl(0.0072, 0.02, 16), m.rubber, [-0.1, 0.483, 0.063]); }
  { const p = adder(node('intakeBoot', root)); p(tube([[0.074, 0.603, 0], [0.056, 0.609, 0], [0.038, 0.612, 0]], 0.0205, 14), m.rubber); p(annulus(0.0205, 0.0225, 0.006).rotateZ(HALF), m.steel, [0.045, 0.6105, 0]); }
  { const n = node('throttleBody', root), p = adder(n); n.position.set(0.012, 0.612, 0); p(cyl(0.0245, 0.046), m.alu, [0, 0, 0], [0, 0, HALF]); p(box(0.026, 0.03, 0.018, 0.004), m.plastic, [0, 0.006, -0.032]); p(latheZ([[0.0001, 0.028], [0.0165, 0.028], [0.0165, 0.031], [0.0135, 0.0325], [0.0165, 0.034], [0.0165, 0.037], [0.0001, 0.037]], 30), m.gold); p(cylZ(0.004, 0.08), m.steel); p(annulus(0.017, 0.0235, 0.001).rotateZ(HALF), m.dark, [0.0235, 0, 0]); }
  { const n = node('injector', root), p = adder(n); n.position.set(0.041, 0.6345, 0); n.rotation.z = -0.45; p(cyl(0.0042, 0.014, 16), m.steel, [0, -0.004, 0]); p(cyl(0.008, 0.02, 20), m.plastic, [0, 0.013, 0]); p(new THREE.TorusGeometry(0.0062, 0.0016, 8, 24).rotateX(HALF), m.toolRed, [0, 0.0035, 0]); p(cyl(0.0095, 0.016, 20), m.cover, [0, 0.029, 0]); p(box(0.012, 0.014, 0.012, 0.002), m.dark, [-0.012, 0.018, 0]); const mist = node('mist', n); mist.visible = false; adder(mist)(new THREE.ConeGeometry(0.02, 0.06, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#d9ecf7', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }), [0, -0.041, 0]); }
  { const p = adder(node('fuelHose', root)); p(tube([[0.054, 0.671, 0], [0.058, 0.69, 0.01], [0.036, 0.735, 0.034], [0.01, 0.768, 0.018], [0.0, 0.777, 0.004]], 0.0058, 34, 12), m.rubber); p(cyl(0.0072, 0.012, 16), m.gold, [0.0, 0.7755, 0.003]); }
  { const p = adder(node('statorPlug', root)); p(box(0.026, 0.014, 0.018, 0.002), m.plate, [-0.035, 0.508, -0.07]); for (const k of [-1, 0, 1]) p(tube([[-0.024, 0.508, -0.07 + k * 0.005], [0.01, 0.505, -0.082 + k * 0.004], [0.05, 0.47, -0.096 + k * 0.003]], 0.0018, 16, 7), m.yellow); }
  { const n = node('coil', root), p = adder(n); p(box(0.05, 0.028, 0.03, 0.005), m.plastic, [0.205, 0.665, -0.04]); p(box(0.02, 0.01, 0.045, 0.002), m.steel, [0.205, 0.682, -0.04]); }
  { const n = node('horn', root), p = adder(n); p(latheZ([[0.0001, 0.012], [0.02, 0.012], [0.036, 0.008], [0.038, -0.004], [0.012, -0.018], [0.0001, -0.018]], 40).rotateY(HALF), m.plastic, [0.372, 0.545, -0.045]); p(latheZ([[0.012, 0], [0.016, 0], [0.016, 0.0015], [0.012, 0.0015]], 30).rotateY(HALF), m.steel, [0.3835, 0.545, -0.045]); p(box(0.004, 0.05, 0.016, 0.001), m.steel, [0.352, 0.565, -0.032]); bolt(node, 'hornBolt', n, [0.3535, 0.584, -0.03], [1, 0, 0], m, 0.0045, 'hex', 0.014); }
  { const p = adder(node('hornPlug', root)); p(box(0.014, 0.01, 0.016, 0.002), m.dark, [0.346, 0.54, -0.045]); p(tube([[0.34, 0.54, -0.045], [0.325, 0.57, -0.04], [0.325, 0.63, -0.03]], 0.0025, 14, 8), m.rubber); }
}
