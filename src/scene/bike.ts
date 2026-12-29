import * as THREE from 'three';
import { winker, adder, buildBody, buildFace, buildFender, buildMuffler, buildRests } from './bodywork';
import { buildAddons } from './addons';
import { bolt, buildTyre, buildCaliper, buildChain, buildFrame, buildPipe, buildReservoir, buildShock, buildWheel, ringBolts, sprocketGeo, throughBolt, type Chain } from './mechanics';
import { buildEngine, buildIntake } from './engine';
import { bake, box, cyl, cylZ, extrude, lathe, latheZ, loft, rounded, sweep, tube, type Mats, type V3 } from './kit';

/** Instrukcja SB125Ni str. 30: rozstaw osi 1345 mm, opony 110/70-17 i 130/70-17, tarcze 260 i 222 mm, długość 2010, szerokość 770, wysokość 1050 mm. */
export const DIM = { wheelbase: 1.345, Rf: 0.2929, Rr: 0.3069, rake: (25 * Math.PI) / 180 };
export const FRONT_X = 0.66, REAR_X = FRONT_X - DIM.wheelbase;
const F = { x: FRONT_X, y: DIM.Rf }, R = { x: REAR_X, y: DIM.Rr };
/** Początek układu widelca: oś koła leży w (0.04, 0). */
const HEAD: V3 = [F.x - 0.04 * Math.cos(DIM.rake), F.y - 0.04 * Math.sin(DIM.rake), 0];
export const FORK_Z = 0.098, TUBE_X = 0.03;

export interface Hose { update(): void }
export interface Bike {
  root: THREE.Group; tilt: THREE.Group; steer: THREE.Group;
  nodes: Record<string, THREE.Object3D>;
  chain: Chain; hoses: Hose[]; bulb: THREE.Mesh;
}

export function buildBike(m: Mats): Bike {
  const nodes: Record<string, THREE.Object3D> = {};
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const node = (id: string, parent: THREE.Object3D = tilt) => { const g = new THREE.Group(); g.name = id; g.userData.node = true; parent.add(g); nodes[id] = g; return g; };

  /* ---------- widelec i przód ---------- */
  const head = new THREE.Group(); head.position.set(...HEAD); head.rotation.z = DIM.rake; tilt.add(head);
  const steer = node('steer', head);
  const s = adder(steer);
  for (const [z, id] of [[FORK_Z, 'R'], [-FORK_Z, 'L']] as const) {
    const fk = node(`fork${id}`, steer); fk.position.set(TUBE_X, 0, z);
    const leg = node(`leg${id}`, fk), l = adder(leg), sg = z > 0 ? 1 : -1;
    l(lathe([[0.0001, -0.03], [0.018, -0.03], [0.022, -0.024], [0.023, 0.03], [0.0245, 0.05], [0.0245, 0.30], [0.0268, 0.31], [0.0268, 0.352], [0.0235, 0.356], [0.0205, 0.356]], 40), m.lower);
    l(box(0.05, 0.05, 0.03, 0.008), m.lower, [0.006, 0, 0]); l(cylZ(0.021, 0.034), m.lower, [0.01, 0, 0]);
    if (z > 0) { l(extrude(rounded([[-0.012, 0.055], [-0.05, 0.07], [-0.062, 0.095], [-0.05, 0.11], [-0.012, 0.10]], 0.25), 0.014, 0.003), m.lower, [0, 0, -0.012]); l(extrude(rounded([[-0.012, 0.135], [-0.06, 0.155], [-0.07, 0.175], [-0.055, 0.19], [-0.012, 0.18]], 0.25), 0.014, 0.003), m.lower, [0, 0, -0.012]); }
    const tb = node(`tube${id}`, fk); adder(tb)(cyl(0.0178, 0.63, 40), m.chrome, [0, 0.405, 0]);
    const dust = node(`dust${id}`, fk); adder(dust)(lathe([[0.0182, 0.366], [0.0225, 0.364], [0.0262, 0.358], [0.0262, 0.351], [0.024, 0.35]], 32), m.rubber);
    const cap = node(`cap${id}`, fk); cap.position.set(0, 0.72, 0); { const c = adder(cap); c(cyl(0.0182, 0.008, 40), m.cover, [0, 0.003, 0]); c(cyl(0.0118, 0.01, 6), m.cover, [0, 0.011, 0]); c(cyl(0.005, 0.0025, 20), m.toolRed, [0, 0.0165, 0]); }
    bolt(node, `damperBolt${id}`, fk, [0, -0.029, 0], [0, -1, 0], m, 0.0065, 'socket', 0.02);
    // śruby błotnika: dwie z przodu, jedna z tyłu
    void sg;
  }
  const topC = node('topClamp', steer);
  const clamp = (y: number, t: number, id: 'top' | 'low') => {
    const s = adder(id === 'top' ? topC : steer);
    const o: [number, number][] = [[-0.03, -0.045], [0.0, -0.075], [0.006, -0.125], [0.05, -0.125], [0.054, -0.075], [0.044, 0], [0.054, 0.075], [0.05, 0.125], [0.006, 0.125], [0.0, 0.075], [-0.03, 0.045]];
    const g = extrude(rounded(o, 0.32), t, 0.005).rotateX(Math.PI / 2); s(g, id === 'top' ? m.cover : m.frame, [0, y, 0]);
    for (const z of [FORK_Z, -FORK_Z]) { s(lathe([[0.0185, -t / 2], [0.027, -t / 2], [0.027, t / 2], [0.0185, t / 2]], 36), id === 'top' ? m.cover : m.frame, [TUBE_X, y, z]); s(box(0.022, t * 0.8, 0.03, 0.004), id === 'top' ? m.cover : m.frame, [TUBE_X - 0.032, y, z]); }
  };
  clamp(0.695, 0.026, 'top'); clamp(0.525, 0.036, 'low');
  for (const [z, id] of [[FORK_Z, 'R'], [-FORK_Z, 'L']] as const) {
    bolt(node, `topPinch${id}`, topC, [TUBE_X - 0.034, 0.695, z + Math.sign(z) * 0.0155], [0, 0, Math.sign(z)], m, 0.0052, 'socket', 0.024);
    bolt(node, `lowPinch${id}`, steer, [TUBE_X - 0.034, 0.525, z + Math.sign(z) * 0.0155], [0, 0, Math.sign(z)], m, 0.0056, 'socket', 0.026);
  }
  s(cyl(0.012, 0.2), m.steel, [0, 0.61, 0]); s(cyl(0.017, 0.012, 32), m.frame, [0, 0.546, 0]);
  { const n = node('stemNut', steer), p = adder(n); n.position.set(0, 0.708, 0); n.userData.bolt = 'hex'; p(cyl(0.017, 0.012, 6), m.steel, [0, 0.008, 0]); p(cyl(0.0205, 0.002, 30), m.steel, [0, 0.001, 0]); }
  /* główka ramy: pierścień regulacyjny i dwa komplety kulek. Należą do ramy, nie do widelca. */
  const balls = (id: string, y: number) => { const n = node(id, head), p = adder(n); n.position.set(0, y, 0); for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; p(new THREE.SphereGeometry(0.0034, 12, 9), m.chrome, [Math.cos(t) * 0.0202, 0, Math.sin(t) * 0.0202]); } };
  const race = (id: string, y: number) => { const n = node(id, head); n.position.set(0, y, 0); adder(n)(lathe([[0.0168, -0.004], [0.0262, -0.004], [0.0262, 0.003], [0.0235, 0.003], [0.0202, -0.0008], [0.0168, -0.0015], [0.0168, -0.004]], 40), m.steel); };
  race('raceTop', 0.667); balls('ballsTop', 0.6705); race('raceLow', 0.5435); nodes.raceLow!.rotation.x = Math.PI; balls('ballsLow', 0.5405);
  { const n = node('coneNut', head), p = adder(n); n.position.set(0, 0.674, 0); n.userData.bolt = 'hex'; p(lathe([[0.0125, 0.0], [0.0215, 0.0], [0.0245, 0.0025], [0.0245, 0.0072], [0.0125, 0.0072], [0.0125, 0.0]], 40), m.steel); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; p(box(0.004, 0.005, 0.006, 0.0008), m.steel, [Math.cos(t) * 0.0252, 0.0047, Math.sin(t) * 0.0252], [0, -t, 0]); } }

  const wf = node('wheelF', steer); wf.position.set(0.04, 0, 0);
  buildWheel(wf, node, 'F', m, { R: DIM.Rf, W: 0.11, rimW: 0.078, disc: { r: 0.13, z: 0.058, holes: 18 } });
  const axle = node('axleF', steer); axle.position.set(0.04, 0, 0); { const a = adder(axle); a(cylZ(0.0062, 0.24), m.steel); a(cylZ(0.0115, 0.009, 6), m.bolt, [0, 0, 0.1185]); a(cylZ(0.0135, 0.0025), m.bolt, [0, 0, 0.1135]); }
  const nut = node('axleNutF', steer); nut.position.set(0.04, 0, -0.1165); nut.rotation.x = -Math.PI / 2; nut.userData.bolt = 'hex'; { const a = adder(nut); a(cyl(0.0112, 0.009, 6), m.bolt, [0, 0.0025, 0]); a(cyl(0.0088, 0.003, 24), m.toolRed, [0, 0.0078, 0]); a(cyl(0.0135, 0.002, 28), m.bolt, [0, -0.002, 0]); }
  const spR = node('spacerR', steer), spL = node('spacerL', steer); spR.position.set(0.04, 0, 0.0675); spL.position.set(0.04, 0, -0.0665); adder(spR)(cylZ(0.0135, 0.025), m.alu); adder(spL)(cylZ(0.0135, 0.027), m.alu);

  const fender = node('fender', steer); buildFender(fender, m);
  for (const [z, id] of [[1, 'R'], [-1, 'L']] as const) for (const [i, [x, y]] of ([[0.078, 0.215], [0.066, 0.075], [-0.02, 0.215]] as const).entries()) bolt(node, `fenderBolt${id}${i + 1}`, steer, [x, y, z * 0.0855], [0, 0, z], m, 0.0048, 'socket', 0.014);

  const cr = 0.116, ca = Math.PI * 0.80; // zacisk za prawą golenią
  const calF = buildCaliper('calF', steer, node, m, { gold: true, pistons: 2 });
  calF.position.set(0.04 + Math.cos(ca) * cr, Math.sin(ca) * cr, 0.058); calF.rotation.z = ca - Math.PI / 2;
  bolt(node, 'calBoltF1', steer, [-0.02, 0.085, 0.0935], [0, 0, 1], m, 0.0058, 'hex', 0.03); bolt(node, 'calBoltF2', steer, [-0.028, 0.168, 0.0935], [0, 0, 1], m, 0.0058, 'hex', 0.03);

  /* przód w współrzędnych świata, potem przypięty do widelca */
  const faceG = new THREE.Group(); tilt.add(faceG);
  const { bulb } = buildFace(faceG, node, m);
  const bars = node('bars', faceG), bar = adder(bars), low = adder(node('barLower', faceG));
  const ctl: V3[] = [[0.335, 0.992, 0], [0.334, 0.992, 0.055], [0.332, 1.012, 0.10], [0.329, 1.046, 0.152], [0.316, 1.053, 0.20], [0.27, 1.043, 0.276], [0.208, 1.026, 0.372]];
  const mir = (p: V3): V3 => [p[0], p[1], -p[2]];
  bar(tube([...ctl.slice(1).reverse().map(mir), ...ctl], 0.0112, 120, 18), m.alu);
  const clampT = node('barClamps', faceG);
  for (const z of [0.032, -0.032]) { low(box(0.036, 0.040, 0.022, 0.004), m.cover, [0.336, 0.972, z]); adder(clampT)(box(0.036, 0.0125, 0.022, 0.004), m.cover, [0.336, 0.9985, z]); }
  ringBolts(node, 'barClampBolts', faceG, m);
  const H0: V3 = [0.303, 1.0505, 0.225], D = new THREE.Vector3(0.208 - H0[0], 1.026 - H0[1], 0.372 - H0[2]).normalize();
  const mirrors = node('mirrors', faceG), mr = adder(mirrors), winkF = node('winkFront', faceG);
  { const n = node('winkBulb', winkF), p = adder(n); n.position.set(0.462, 0.854, 0.206); n.rotation.z = -Math.PI / 2; p(new THREE.SphereGeometry(0.0075, 18, 14), m.amber, [0, 0.004, 0]); p(cyl(0.0052, 0.01, 18), m.steel, [0, -0.007, 0]); }
  for (const sg of [1, -1] as const) {
    const dir = new THREE.Vector3(D.x, D.y, D.z * sg), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), at = (k: number): V3 => [H0[0] + dir.x * k, H0[1] + dir.y * k, H0[2] * sg + dir.z * k];
    const grip = node(sg > 0 ? 'gripR' : 'gripL', faceG), ga = adder(grip), put = (add: typeof bar, g: THREE.BufferGeometry, mt: THREE.Material, k: number) => { const o = add(g, mt, at(k)); o.quaternion.copy(q); return o; };
    grip.position.set(...at(0.1)); grip.quaternion.copy(q); ga(lathe([[0.0112, -0.062], [0.0205, -0.062], [0.0205, -0.056], [0.0158, -0.05], ...Array.from({ length: 22 }, (_, i): [number, number] => [0.0158 + (i % 2) * 0.0009, -0.046 + i * 0.0047]), [0.0165, 0.06], [0.0112, 0.062]], 28), m.rubber);
    if (sg > 0) { const n = node('gripMark', grip); n.visible = false; for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.4; adder(n)(box(0.0024, 0.09, 0.0036, 0.0006), m.yellow, [Math.cos(t) * 0.0166, 0, Math.sin(t) * 0.0166], [0, -t, 0]); } }
    const end = node(sg > 0 ? 'barEndR' : 'barEndL', faceG); put(adder(end), cyl(0.016, 0.022, 28), m.cover, 0.174);
    const sw = node(sg > 0 ? 'switchR' : 'switchL', faceG), sa = adder(sw), inn = sg * -1;
    sa(box(0.034, 0.05, 0.036, 0.008), m.plastic).quaternion.copy(q); sa(box(0.004, 0.012, 0.014, 0.002), m.toolRed, [-0.018, 0.012, 0.004 * inn]); sa(cyl(0.005, 0.005, 18), m.alu, [-0.019, -0.008, -0.004 * inn], [0, 0, Math.PI / 2]); sw.position.set(...at(0.008));
    for (const [i, x] of [0.009, -0.009].entries()) bolt(node, `${sw.name}_s${i + 1}`, sw, [x, -0.026, 0], [0, -1, 0], m, 0.0028, 'phillips', 0.012);
    // lusterko: kropla z ostrym końcem od środka
    mr(cyl(0.0085, 0.03, 20), m.plastic, [0.327, 1.066, 0.152 * sg]);
    mr(tube([[0.327, 1.07, 0.152 * sg], [0.34, 1.105, 0.163 * sg], [0.36, 1.15, 0.212 * sg], [0.368, 1.188, 0.262 * sg]], 0.0062, 24), m.plastic);
    const hd = new THREE.Group(); hd.position.set(0.368, 1.216, 0.33 * sg); hd.rotation.set(0, -0.16 * sg, 0.06); mirrors.add(hd);
    const drop = (k: number) => rounded(([[-0.082, -0.022], [-0.05, 0.034], [0.012, 0.047], [0.062, 0.04], [0.078, 0.008], [0.062, -0.03], [0.018, -0.047], [-0.04, -0.042]] as [number, number][]).map(([x, y]): [number, number] => [x * k * sg, y * k]), 0.3);
    adder(hd)(extrude(drop(0.93), 0.024, 0.008).rotateY(-Math.PI / 2), m.plastic, [0.006, 0, 0]); adder(hd)(extrude(drop(0.9), 0.002, 0.0005).rotateY(-Math.PI / 2), m.chrome, [-0.0068, 0, 0]);
    // kierunkowskaz na ladze
    adder(winkF)(tube([[0.445, 0.845, 0.115 * sg], [0.46, 0.852, 0.175 * sg]], 0.0075, 6), m.plastic); winker(adder(winkF), m, [0.462, 0.854, 0.208 * sg], sg, 1, m.reflector, adder(sg > 0 ? node('winkLens', winkF) : winkF));
  }
  // klamki
  for (const [sg, id] of [[1, 'leverF'], [-1, 'clutch']] as const) {
    const lv = node(id, faceG); lv.position.set(0.328, 1.042, 0.215 * sg);
    adder(lv)(sweep([[0, 0, 0], [0.008, -0.006, 0.03 * sg], [-0.012, -0.014, 0.08 * sg], [-0.045, -0.024, 0.135 * sg], [-0.066, -0.03, 0.17 * sg]], [0.006, 0.007, 0.006, 0.0055, 0.0065], [0.005, 0.0045, 0.004, 0.004, 0.006], 30, 12), m.alu); adder(lv)(cyl(0.006, 0.018, 20), m.bolt);
  }
  const mc = buildReservoir('mcF', faceG, node, m); mc.position.set(0.345, 1.078, 0.186); mc.rotation.y = 0.35;
  { const n = node('mcFbody', faceG), p = adder(n); p(cylZ(0.0105, 0.062), m.cover, [0.342, 1.053, 0.18]); p(box(0.022, 0.034, 0.018, 0.004), m.cover, [0.328, 1.053, 0.172]); p(box(0.012, 0.016, 0.02, 0.002), m.cover, [0.344, 1.066, 0.186]); }
  { const n = node('mcFclamp', faceG), p = adder(n); p(box(0.007, 0.038, 0.016, 0.002), m.cover, [0.3115, 1.053, 0.172]); }
  ringBolts(node, 'mcFBolts', faceG, m);
  { const n = node('hoseBoltF', faceG), p = adder(n); n.position.set(0.342, 1.053, 0.149); n.rotation.x = -Math.PI / 2; n.userData.bolt = 'hex'; p(cyl(0.0055, 0.022, 16), m.bolt, [0, -0.011, 0]); p(cyl(0.0085, 0.008, 6), m.bolt, [0, 0.0055, 0]); }
  { const n = node('washersF', faceG), p = adder(n); n.position.set(0.342, 1.053, 0.149); n.rotation.x = -Math.PI / 2; for (const y of [0, -0.0095]) p(new THREE.TorusGeometry(0.0072, 0.0012, 8, 26).rotateX(Math.PI / 2), m.gold, [0, y, 0]); p(cyl(0.0092, 0.0076, 24), m.steel, [0, -0.0048, 0]); }
  { const n = node('mcFpiston', faceG), p = adder(n); n.position.set(0.342, 1.053, 0.21); n.rotation.x = Math.PI / 2; p(cyl(0.0058, 0.026, 22), m.alu, [0, -0.02, 0]); for (const y of [-0.012, -0.03]) p(new THREE.TorusGeometry(0.0058, 0.0014, 8, 26).rotateX(Math.PI / 2), m.rubber, [0, y, 0]); p(tube(Array.from({ length: 49 }, (_, i): V3 => { const t = i / 48; return [Math.cos(t * 10 * Math.PI) * 0.0045, -0.034 - t * 0.022, Math.sin(t * 10 * Math.PI) * 0.0045]; }), 0.0008, 90, 6), m.steel); n.visible = false; }
  { const n = node('clutchAdj', faceG), p = adder(n); n.position.set(0.332, 1.046, -0.178); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.5, -0.1, 0.86).normalize()); n.userData.bolt = 'hex'; p(cyl(0.0062, 0.012, 18), m.alu, [0, 0.012, 0]); p(cyl(0.0085, 0.003, 22), m.alu, [0, 0.003, 0]); for (let i = 0; i < 10; i++) { const t = (i / 10) * 6.2832; p(box(0.0014, 0.011, 0.0022, 0.0004), m.alu, [Math.cos(t) * 0.0064, 0.012, Math.sin(t) * 0.0064], [0, -t, 0]); } }
  { const n = node('throttleAdj', faceG), p = adder(n); n.position.set(0.358, 1.05, 0.128); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.35, -0.12, -0.93).normalize()); n.userData.bolt = 'hex'; p(cyl(0.0052, 0.02, 6), m.gold, [0, 0.01, 0]); p(cyl(0.0068, 0.004, 6), m.gold, [0, -0.004, 0]); p(cyl(0.0032, 0.04, 12), m.steel, [0, 0.004, 0]); }
  const cabC = adder(node('clutchCable', faceG)), cabT = adder(node('throttleCable', faceG));
  cabC(tube([[0.325, 1.05, -0.2], [0.37, 1.035, -0.12], [0.40, 0.95, -0.06], [0.36, 0.86, -0.05], [0.26, 0.72, -0.08]], 0.0035, 40), m.rubber);
  cabT(tube([[0.30, 1.04, 0.22], [0.36, 1.05, 0.12], [0.40, 0.97, 0.05], [0.35, 0.86, 0.04], [0.2, 0.70, 0.05]], 0.003, 40), m.rubber);

  /* ---------- nadwozie i mechanika ---------- */
  const { shellTank } = buildBody(node, m);
  const fr = node('frame'); buildFrame(fr, m); buildShock(node('shock', fr), m);
  { const A: V3 = [-0.255, 0.425, 0], B: V3 = [-0.16, 0.66, 0]; throughBolt(node, 'shockBoltB', fr, A, 0.062, 0.0085, m); throughBolt(node, 'shockBoltT', fr, B, 0.062, 0.0085, m); throughBolt(node, 'pivotBolt', fr, [-0.17, 0.385, 0], 0.212, 0.0135, m); const f = adder(fr); for (const s of [1, -1]) f(box(0.03, 0.05, 0.006, 0.002), m.frame, [-0.158, 0.668, 0.0235 * s]); f(cylZ(0.012, 0.15), m.frame, [-0.15, 0.688, 0]); }
  buildEngine(tilt, node, m); buildIntake(tilt, node, m);
  ringBolts(node, 'engineFrontBolts', tilt, m); ringBolts(node, 'engineRearBolts', tilt, m);
  { const c = adder(node('clutchCableLow')); c(tube([[0.26, 0.72, -0.08], [0.14, 0.695, -0.045], [0.055, 0.575, 0.075], [0.012, 0.5, 0.13]], 0.0035, 34, 10), m.rubber); c(cyl(0.0022, 0.026, 10), m.steel, [0.0085, 0.49, 0.132]); }
  { const n = node('throttleCableLow'); adder(n)(tube([[0.2, 0.70, 0.05], [0.12, 0.69, 0.062], [0.045, 0.655, 0.05], [0.014, 0.632, 0.035]], 0.003, 30, 10), m.rubber); }
  buildPipe(node('pipe'), m); buildMuffler(node('muffler'), m); ringBolts(node, 'pipeNuts', tilt, m);
  { const n = node('pipeGasket'); n.visible = false; n.position.set(0.206, 0.588, -0.012); adder(n)(new THREE.TorusGeometry(0.0205, 0.0024, 10, 36).rotateY(Math.PI / 2), m.gold); }
  bolt(node, 'mufflerBolt', tilt, [-0.452, 0.4, 0.2395], [0.1, 0.1, 1], m, 0.0068, 'hex', 0.05);
  { const n = node('mufflerClamp'), p = adder(n); p(new THREE.TorusGeometry(0.0225, 0.0035, 10, 30).rotateY(1.25), m.steel, [-0.356, 0.304, 0.1775]); bolt(node, 'mufflerClampBolt', n, [-0.352, 0.278, 0.186], [0.2, -0.4, 1], m, 0.0045, 'hex', 0.024); }
  const rests = node('rests'); buildRests(rests, m);
  { const a = adder(rests); a(cylZ(0.009, 0.03), m.cover, [-0.30, 0.342, 0.142]); }
  const pedal = node('pedal'); pedal.position.set(-0.30, 0.342, 0.146); adder(pedal)(sweep([[0, 0, 0.012], [0.05, -0.028, 0.026], [0.105, -0.034, 0.05]], [0.006, 0.006, 0.006], [0.009, 0.008, 0.007], 18, 12), m.alu); adder(pedal)(box(0.03, 0.01, 0.045, 0.003), m.rubber, [0.112, -0.028, 0.066]);
  { const g = node('gear'), a = adder(g); a(sweep([[-0.29, 0.336, -0.152], [-0.24, 0.312, -0.162], [-0.185, 0.312, -0.166]], [0.004, 0.005, 0.005], [0.006, 0.006, 0.006], 16, 10), m.alu); a(cylZ(0.008, 0.04), m.rubber, [-0.18, 0.314, -0.19]); a(tube([[-0.255, 0.318, -0.15], [-0.17, 0.35, -0.135], [-0.10, 0.372, -0.125]], 0.004, 14), m.steel); }

  /* ---------- tył ---------- */
  const sw = node('swingarm'), sa = adder(sw);
  for (const g of [1, -1]) {
    const z = (k: number) => g * (0.088 + 0.03 * k);
    sa(sweep([[-0.17, 0.385, z(0)], [-0.30, 0.376, z(0.7)], [-0.48, 0.341, z(1)], [-0.625, 0.316, z(1)]], [0.012, 0.012, 0.011, 0.011], [0.026, 0.026, 0.023, 0.021], 30, 20), m.frame);
    sa(extrude(rounded([[-0.61, 0.338], [-0.745, 0.328], [-0.753, 0.286], [-0.61, 0.289]], 0.18), 0.009, 0.002, [{ x: R.x, y: R.y, r: 0.0085 }]), m.alu, [0, 0, z(1)]);
    const id = g > 0 ? 'R' : 'L';
    bolt(node, `adj${id}`, sw, [-0.76, R.y, z(1) + g * 0.002], [-1, 0, 0], m, 0.0048, 'hex', 0.05);
    const mark = node(`mark${id}`, sw); adder(mark)(box(0.022, 0.03, 0.004, 0.002), m.steel, [R.x, R.y, z(1) + g * 0.0075]); for (let i = 0; i < 5; i++) sa(box(0.0016, 0.007, 0.001, 0.0002), m.dark, [R.x - 0.02 + i * 0.01, 0.326, z(1) + g * 0.0049]);
  }
  sa(latheZ([[0.0128, -0.085], [0.021, -0.085], [0.021, 0.085], [0.0128, 0.085], [0.0128, -0.085]], 32), m.frame, [-0.17, 0.385, 0]);
  for (const [id, g] of [['bushR', 1], ['bushL', -1]] as const) { const n = node(id, sw), p = adder(n); n.position.set(-0.17, 0.385, 0.08 * g); p(latheZ([[0.0088, -0.012], [0.0126, -0.012], [0.0126, 0.012], [0.0088, 0.012], [0.0088, -0.012]], 28), m.gold); p(latheZ([[0.0126, 0.004], [0.0225, 0.004], [0.0225, 0.0085], [0.0126, 0.0085]].map(([r, z]): [number, number] => [r!, z! * g]), 28), m.rubber); } sa(cylZ(0.016, 0.19), m.frame, [-0.31, 0.377, 0]);
  // osłona łańcucha
  sa(loft([[-0.27, 0.447, 0.006, 0.03, 0.013, 4, 4], [-0.42, 0.44, 0.006, 0.028, 0.014, 4, 4], [-0.62, 0.414, 0.006, 0.026, 0.014, 4, 4], [-0.72, 0.394, 0.005, 0.02, 0.012, 4, 4]]), m.plastic, [0, 0, -0.097]);

  const axr = node('rearAxis', sw); axr.position.set(R.x, R.y, 0);
  const wr = node('wheelR', axr); buildWheel(wr, node, 'R', m, { R: DIM.Rr, W: 0.13, rimW: 0.09, disc: { r: 0.111, z: 0.073, holes: 16 }, sprocket: { r: 0.083, z: -0.082 } }, node('tyreR', wr));
  { const n = node('axleR', axr), a = adder(n); a(cylZ(0.0075, 0.265), m.steel); a(cylZ(0.0128, 0.01, 6), m.bolt, [0, 0, 0.13]); const c1 = node('collarR_R', axr), c2 = node('collarR_L', axr); c1.position.z = 0.0735; c2.position.z = -0.1; adder(c1)(cylZ(0.0145, 0.042), m.alu); adder(c2)(cylZ(0.0145, 0.032), m.alu); }
  const nr = node('axleNutR', axr); nr.position.set(0, 0, -0.128); nr.rotation.x = -Math.PI / 2; nr.userData.bolt = 'hex'; { const a = adder(nr); a(cyl(0.0135, 0.012, 6), m.bolt, [0, 0.004, 0]); a(cyl(0.017, 0.002, 28), m.bolt, [0, -0.003, 0]); }
  const cra = 0.098, caa = Math.PI * 0.40;
  const calR = buildCaliper('calR', axr, node, m, { gold: false, pistons: 1, k: 0.95 }); calR.position.set(Math.cos(caa) * cra, Math.sin(caa) * cra, 0.073); calR.rotation.z = caa - Math.PI / 2;
  { const br = node('calBracketR', axr), a = adder(br); a(extrude(rounded([[-0.018, -0.02], [0.022, -0.018], [0.082, 0.05], [0.078, 0.085], [0.03, 0.10], [-0.022, 0.108], [-0.03, 0.09], [0.012, 0.062], [-0.02, 0.02]], 0.25), 0.007, 0.002, [{ x: 0, y: 0, r: 0.009 }]), m.cover, [0, 0, 0.095]); }
  bolt(node, 'calBoltR1', axr, [0.072, 0.072, 0.113], [0, 0, 1], m, 0.0052, 'hex', 0.026); bolt(node, 'calBoltR2', axr, [-0.014, 0.10, 0.113], [0, 0, 1], m, 0.0052, 'hex', 0.026);

  const chain = buildChain(tilt, m, [-0.0715, 0.392, 0.0305], [R.x, R.y, 0.083], -0.082); chain.set(0.012, 0); chain.group.name = 'chain'; chain.group.userData.keep = true; nodes.chain = chain.group;
  const sf = node('sprocketF'); sf.position.set(-0.0715, 0.392, -0.082); adder(sf)(sprocketGeo(0.0305, 15, 0.007), m.steel); adder(sf)(cylZ(0.012, 0.02), m.bolt, [0, 0, -0.002]);
  { const n = node('sprocketPlate'), p = adder(n); p(extrude(rounded([[-0.014, -0.019], [0.014, -0.019], [0.014, 0.019], [-0.014, 0.019]], 0.35), 0.0022, 0.0005), m.steel, [-0.0715, 0.392, -0.0925]); ringBolts(node, 'sprocketPlateBolts', tilt, m); }
  { const n = node('clipLink'), p = adder(n); n.position.set(-0.36, 0.2585, -0.082); n.rotation.z = 0.06; n.visible = false; for (const s of [1, -1]) p(extrude(rounded([[-0.0125, -0.0055], [0.0125, -0.0055], [0.0125, 0.0055], [-0.0125, 0.0055]], 0.45), 0.0016, 0), m.gold, [0, 0, 0.0075 * s]); for (const x of [-0.0063, 0.0063]) p(cylZ(0.002, 0.018, 12), m.steel, [x, 0, 0]); p(extrude(rounded([[-0.012, -0.0042], [0.0105, -0.0042], [0.012, 0], [0.0105, 0.0042], [-0.012, 0.0042]], 0.3), 0.0012, 0), m.toolRed, [0, 0, -0.0095]); }
  const scv = node('sprocketCover'); ringBolts(node, 'sprocketCoverBolts', scv, m); adder(scv)(extrude(rounded([[-0.012, 0.452], [-0.115, 0.445], [-0.134, 0.39], [-0.11, 0.335], [-0.012, 0.335]], 0.3), 0.022, 0.006), m.cover, [0, 0, -0.105]);

  const mcR = buildReservoir('mcR', tilt, node, m, 0.04, 0.032, 0.036); mcR.position.set(-0.265, 0.555, 0.112);
  { const a = adder(node('pumpR')); a(cyl(0.011, 0.075), m.cover, [-0.272, 0.44, 0.106]); a(box(0.02, 0.075, 0.008, 0.002), m.cover, [-0.272, 0.44, 0.1145]); a(cyl(0.005, 0.06), m.steel, [-0.28, 0.375, 0.11]); }
  adder(node('feedR'))(tube([[-0.265, 0.54, 0.112], [-0.262, 0.51, 0.108], [-0.27, 0.476, 0.106]], 0.005, 20), m.rubber); ringBolts(node, 'pumpRBolts', tilt, m);
  { const n = node('pumpRpiston'), p = adder(n); n.position.set(-0.274, 0.405, 0.106); n.rotation.x = Math.PI; n.visible = false; p(cyl(0.006, 0.026, 22), m.alu, [0, -0.02, 0]); for (const y of [-0.012, -0.03]) p(new THREE.TorusGeometry(0.006, 0.0014, 8, 26).rotateX(Math.PI / 2), m.rubber, [0, y, 0]); p(tube(Array.from({ length: 49 }, (_, i): V3 => { const t = i / 48; return [Math.cos(t * 10 * Math.PI) * 0.0045, -0.034 - t * 0.022, Math.sin(t * 10 * Math.PI) * 0.0045]; }), 0.0008, 90, 6), m.steel); }
  /* włącznik światła stopu nad pedałem hamulca */
  { const n = node('brakeSw'), p = adder(n); n.position.set(-0.222, 0.408, 0.118); p(cyl(0.0068, 0.03, 20), m.plastic, [0, 0.012, 0]); p(cyl(0.0042, 0.016, 14), m.steel, [0, -0.008, 0]); p(tube([[0, 0.027, 0], [0.006, 0.05, -0.004], [0.0, 0.09, -0.012]], 0.0028, 14, 8), m.rubber); p(box(0.026, 0.003, 0.02, 0.001), m.steel, [0, 0.002, -0.006]); }
  { const n = node('brakeSwNut'); n.position.set(-0.222, 0.4055, 0.118); n.userData.bolt = 'hex'; adder(n)(cyl(0.0088, 0.0045, 6), m.toolRed); }
  { const n = node('brakeSwSpring'), p = adder(n); p(tube(Array.from({ length: 61 }, (_, i): V3 => { const t = i / 60; return [-0.222 - t * 0.0 + Math.cos(t * 14 * Math.PI) * 0.0028, 0.398 - t * 0.066, 0.118 + t * 0.042 + Math.sin(t * 14 * Math.PI) * 0.0028]; }), 0.0007, 160, 6), m.steel); }

  const stand = node('sideStand'); stand.position.set(-0.04, 0.262, -0.115); { const a = adder(stand); a(sweep([[0, 0, 0], [-0.012, -0.105, -0.06], [-0.035, -0.205, -0.125]], [0.009, 0.009, 0.008], [0.009, 0.009, 0.008], 20, 14), m.frame); a(box(0.07, 0.008, 0.032, 0.003), m.frame, [-0.038, -0.212, -0.134], [0.17, 0, 0]); a(cylZ(0.008, 0.02, 6), m.bolt); }
  const battery = node('battery'); battery.position.set(-0.655, 0.822, 0); { const a = adder(battery); a(box(0.115, 0.085, 0.066, 0.004), m.plastic); a(box(0.117, 0.02, 0.068, 0.004), m.panel, [0, 0.036, 0]); a(cyl(0.006, 0.008, 6), m.gold, [0.04, 0.05, 0.02]); a(cyl(0.006, 0.008, 6), m.gold, [0.04, 0.05, -0.02]); }
  for (const [id, z, mt] of [['cableNeg', -0.02, m.rubber], ['cablePos', 0.02, m.toolRed]] as const) { const n = node(id), a = adder(n); a(tube([[-0.615, 0.879, z], [-0.585, 0.885, z * 1.4], [-0.545, 0.83, z * 2.4]], 0.0042, 18), mt); a(cyl(0.0085, 0.003, 18), m.steel, [-0.615, 0.8775, z]); }

  buildAddons(node, m, { tilt, face: faceG, swing: sw, wheelF: wf, wheelR: wr, frame: fr, stand, shellTank, rearAxle: R, shock: (root, spring) => buildShock(root, m, spring), tyre: (root, r, w) => buildTyre(root, r, w, 0.09) });

  /* ---------- przewody hamulcowe śledzą zaciski ---------- */
  // Przykład przecieku: mokry pierścień nad golenią i smuga. Widoczny tylko w kroku diagnozy.
  for (const k of ['R', 'L']) { const l = node(`leak${k}`, nodes[`fork${k}`]!), a = adder(l); a(new THREE.TorusGeometry(0.0182, 0.0022, 8, 36).rotateX(Math.PI / 2), m.fluidOld, [0, 0.384, 0]); a(box(0.007, 0.17, 0.002, 0.001), m.fluidOld, [0.004, 0.27, k === 'R' ? 0.0245 : -0.0245]); a(new THREE.SphereGeometry(0.0045, 12, 10), m.fluidOld, [0.004, 0.184, k === 'R' ? 0.025 : -0.025]); l.visible = false; }
  root.updateMatrixWorld(true); steer.attach(faceG);
  const dyn = (id: string, pts: (THREE.Object3D | V3)[], anchor: V3[], r: number): Hose => {
    const h = new THREE.Mesh(new THREE.BufferGeometry(), m.rubber); h.name = id; h.userData.node = true; h.userData.keep = true; h.castShadow = true; tilt.add(h); nodes[id] = h; let key = '';
    const inv = new THREE.Matrix4();
    return { update() {
      inv.copy(tilt.matrixWorld).invert();
      const P = pts.map((p, i) => { const v = new THREE.Vector3(...(p instanceof THREE.Object3D ? anchor[i]! : p)); if (p instanceof THREE.Object3D) p.localToWorld(v).applyMatrix4(inv); return v; });
      const k = P.map((v) => v.toArray().map((n) => n.toFixed(4)).join()).join('|'); if (k === key) return; key = k;
      h.geometry.dispose(); h.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.5), 64, r, 10); h.userData.curve = P;
    } };
  };
  bolt(node, 'banjoF', calF, [0.0226, 0.04, 0.041], [0, 0, 1], m, 0.0058, 'hex', 0.022); bolt(node, 'banjoR', calR, [0.0169, 0.038, 0.041], [0, 0, 1], m, 0.0058, 'hex', 0.022);
  const hoses = [
    dyn('hoseF', [steer, steer, steer, steer, calF, calF], [[0.002, 0.815, 0.165], [0.085, 0.76, 0.11], [0.075, 0.55, 0.06], [-0.018, 0.33, 0.106], [0.03, 0.11, 0.036], [0.0226, 0.04, 0.033]], 0.0042),
    dyn('hoseR', [[-0.272, 0.47, 0.106], [-0.32, 0.465, 0.108], [-0.46, 0.392, 0.106], calR, calR], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0.03, 0.09, 0.036], [0.0169, 0.038, 0.033]], 0.0042),
  ];
  bake(root); bulb.castShadow = false;
  root.updateMatrixWorld(true); hoses.forEach((h) => h.update());
  return { root, tilt, steer, nodes, chain, hoses, bulb };
}
