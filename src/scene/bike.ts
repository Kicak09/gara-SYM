import * as THREE from 'three';
import { adder, buildBody, buildFace, buildFender, buildMuffler, buildRests } from './bodywork';
import { bolt, buildCaliper, buildChain, buildEngine, buildFrame, buildPipe, buildReservoir, buildShock, buildWheel, sprocketGeo, type Chain } from './mechanics';
import { bake, box, cyl, cylZ, extrude, lathe, loft, rounded, sweep, tube, type Mats, type V3 } from './kit';

/** Wymiary z danych katalogowych: rozstaw osi 1320 mm, opony 110/70-17 i 140/70-17. */
export const DIM = { wheelbase: 1.32, Rf: 0.2929, Rr: 0.3139, rake: (25 * Math.PI) / 180 };
const F = { x: DIM.wheelbase / 2, y: DIM.Rf }, R = { x: -DIM.wheelbase / 2, y: DIM.Rr };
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
  const clamp = (y: number, t: number, id: 'top' | 'low') => {
    const o: [number, number][] = [[-0.03, -0.045], [0.0, -0.075], [0.006, -0.125], [0.05, -0.125], [0.054, -0.075], [0.044, 0], [0.054, 0.075], [0.05, 0.125], [0.006, 0.125], [0.0, 0.075], [-0.03, 0.045]];
    const g = extrude(rounded(o, 0.32), t, 0.005).rotateX(Math.PI / 2); s(g, id === 'top' ? m.cover : m.frame, [0, y, 0]);
    for (const z of [FORK_Z, -FORK_Z]) { s(lathe([[0.0185, -t / 2], [0.027, -t / 2], [0.027, t / 2], [0.0185, t / 2]], 36), id === 'top' ? m.cover : m.frame, [TUBE_X, y, z]); s(box(0.022, t * 0.8, 0.03, 0.004), id === 'top' ? m.cover : m.frame, [TUBE_X - 0.032, y, z]); }
  };
  clamp(0.695, 0.026, 'top'); clamp(0.525, 0.036, 'low');
  for (const [z, id] of [[FORK_Z, 'R'], [-FORK_Z, 'L']] as const) {
    bolt(node, `topPinch${id}`, steer, [TUBE_X - 0.034, 0.695, z + Math.sign(z) * 0.0155], [0, 0, Math.sign(z)], m, 0.0052, 'socket', 0.024);
    bolt(node, `lowPinch${id}`, steer, [TUBE_X - 0.034, 0.525, z + Math.sign(z) * 0.0155], [0, 0, Math.sign(z)], m, 0.0056, 'socket', 0.026);
  }
  s(cyl(0.017, 0.012, 6), m.steel, [0, 0.716, 0]); s(cyl(0.012, 0.22), m.steel, [0, 0.61, 0]);

  const wf = node('wheelF', steer); wf.position.set(0.04, 0, 0);
  buildWheel(wf, m, { R: DIM.Rf, W: 0.11, rimW: 0.078, disc: { r: 0.138, z: 0.058, holes: 18 } });
  const axle = node('axleF', steer); axle.position.set(0.04, 0, 0); { const a = adder(axle); a(cylZ(0.0062, 0.24), m.steel); a(cylZ(0.0115, 0.009, 6), m.bolt, [0, 0, 0.1185]); a(cylZ(0.0135, 0.0025), m.bolt, [0, 0, 0.1135]); }
  const nut = node('axleNutF', steer); nut.position.set(0.04, 0, -0.1165); nut.rotation.x = -Math.PI / 2; nut.userData.bolt = 'hex'; { const a = adder(nut); a(cyl(0.0112, 0.009, 6), m.bolt, [0, 0.0025, 0]); a(cyl(0.0088, 0.003, 24), m.toolRed, [0, 0.0078, 0]); a(cyl(0.0135, 0.002, 28), m.bolt, [0, -0.002, 0]); }
  const spR = node('spacerR', steer), spL = node('spacerL', steer); spR.position.set(0.04, 0, 0.0675); spL.position.set(0.04, 0, -0.0665); adder(spR)(cylZ(0.0135, 0.025), m.alu); adder(spL)(cylZ(0.0135, 0.027), m.alu);

  const fender = node('fender', steer); buildFender(fender, m);
  for (const [z, id] of [[1, 'R'], [-1, 'L']] as const) for (const [i, [x, y]] of ([[0.078, 0.215], [0.066, 0.075], [-0.02, 0.215]] as const).entries()) bolt(node, `fenderBolt${id}${i + 1}`, steer, [x, y, z * 0.0855], [0, 0, z], m, 0.0048, 'socket', 0.014);

  const cr = 0.122, ca = Math.PI * 0.80; // zacisk za prawą golenią
  const calF = buildCaliper('calF', steer, node, m, { gold: true, pistons: 2 });
  calF.position.set(0.04 + Math.cos(ca) * cr, Math.sin(ca) * cr, 0.058); calF.rotation.z = ca - Math.PI / 2;
  bolt(node, 'calBoltF1', steer, [-0.02, 0.085, 0.0935], [0, 0, 1], m, 0.0058, 'hex', 0.03); bolt(node, 'calBoltF2', steer, [-0.028, 0.168, 0.0935], [0, 0, 1], m, 0.0058, 'hex', 0.03);

  /* przód w współrzędnych świata, potem przypięty do widelca */
  const faceG = new THREE.Group(); tilt.add(faceG);
  const { bulb } = buildFace(faceG, node, m);
  const bar = adder(faceG);
  const ctl: V3[] = [[0.335, 0.992, 0], [0.334, 0.992, 0.055], [0.328, 1.012, 0.10], [0.314, 1.045, 0.16], [0.292, 1.056, 0.225], [0.262, 1.052, 0.30], [0.234, 1.045, 0.375]];
  const mir = (p: V3): V3 => [p[0], p[1], -p[2]];
  bar(tube([...ctl.slice(1).reverse().map(mir), ...ctl], 0.0112, 120, 18), m.alu);
  for (const z of [0.032, -0.032]) { bar(box(0.036, 0.05, 0.022, 0.006), m.cover, [0.336, 0.975, z]); for (const x of [0.324, 0.348]) bar(cyl(0.0035, 0.004), m.bolt, [x, 1.0015, z]); }
  const D = new THREE.Vector3(0.234 - 0.292, 1.045 - 1.056, 0.375 - 0.225).normalize();
  for (const sg of [1, -1]) {
    const dir = new THREE.Vector3(D.x, D.y, D.z * sg), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), at = (k: number): V3 => [0.292 + dir.x * k, 1.056 + dir.y * k, 0.225 * sg + dir.z * k];
    const put = (g: THREE.BufferGeometry, mt: THREE.Material, k: number) => { const o = bar(g, mt, at(k)); o.quaternion.copy(q); return o; };
    put(lathe([[0.0112, -0.062], [0.0205, -0.062], [0.0205, -0.056], [0.0158, -0.05], ...Array.from({ length: 22 }, (_, i): [number, number] => [0.0158 + (i % 2) * 0.0009, -0.046 + i * 0.0047]), [0.0165, 0.06], [0.0112, 0.062]], 28), m.rubber, 0.1);
    put(cyl(0.016, 0.022, 28), m.cover, 0.174);
    put(box(0.034, 0.05, 0.036, 0.008), m.plastic, 0.008);
    // lusterko
    const M0: V3 = [0.305, 1.066, 0.195 * sg];
    bar(tube([M0, [0.315, 1.12, 0.215 * sg], [0.322, 1.175, 0.262 * sg], [0.318, 1.205, 0.295 * sg]], 0.0052, 24), m.plastic);
    const hd = new THREE.Group(); hd.position.set(0.312, 1.222, 0.325 * sg); hd.rotation.set(0.12 * sg, 0.18 * sg, 0.06); faceG.add(hd);
    adder(hd)(loft([[-0.004, 0, 0.036, 0.034, 0.066, 2.8, 2.4], [0.004, 0, 0.037, 0.035, 0.067, 2.8, 2.4], [0.02, 0, 0.028, 0.026, 0.05, 2.6, 2.3], [0.03, 0, 0.008, 0.008, 0.016]], 14, 36), m.plastic);
    adder(hd)(loft([[-0.0055, 0, 0.0325, 0.0305, 0.062, 2.8, 2.4], [-0.0045, 0, 0.0325, 0.0305, 0.062, 2.8, 2.4]], 2, 36), m.chrome);
    // kierunkowskaz na ladze
    bar(tube([[0.44, 0.80, 0.115 * sg], [0.45, 0.80, 0.17 * sg]], 0.0065, 6), m.plastic); bar(loft([[-0.03, 0, 0.004, 0.004, 0.004], [-0.018, 0, 0.018, 0.018, 0.016], [0.01, 0, 0.022, 0.022, 0.02], [0.02, 0, 0.018, 0.018, 0.017]], 16, 22), m.plastic, [0.448, 0.80, 0.185 * sg]); bar(new THREE.SphereGeometry(0.0185, 22, 16), m.reflector, [0.466, 0.80, 0.185 * sg]);
  }
  // klamki
  for (const [sg, id] of [[1, 'leverF'], [-1, 'clutch']] as const) {
    const lv = node(id, faceG); lv.position.set(0.322, 1.05, 0.215 * sg);
    adder(lv)(sweep([[0, 0, 0], [0.012, -0.004, 0.03 * sg], [0.004, -0.008, 0.08 * sg], [-0.012, -0.012, 0.14 * sg], [-0.02, -0.013, 0.178 * sg]], [0.006, 0.007, 0.006, 0.0055, 0.0065], [0.005, 0.0045, 0.004, 0.004, 0.006], 30, 12), m.alu); adder(lv)(cyl(0.006, 0.018, 20), m.bolt);
  }
  const mc = buildReservoir('mcF', faceG, node, m); mc.position.set(0.318, 1.088, 0.178); mc.rotation.y = 0.35;
  bar(cylZ(0.011, 0.05), m.cover, [0.315, 1.062, 0.18]);
  bar(tube([[0.32, 1.058, -0.2], [0.37, 1.04, -0.12], [0.40, 0.95, -0.06], [0.36, 0.86, -0.05], [0.26, 0.72, -0.08]], 0.0035, 40), m.rubber);
  bar(tube([[0.29, 1.045, 0.22], [0.36, 1.06, 0.12], [0.40, 0.97, 0.05], [0.35, 0.86, 0.04], [0.2, 0.70, 0.05]], 0.003, 40), m.rubber);

  /* ---------- nadwozie i mechanika ---------- */
  buildBody(node, m);
  const fr = node('frame'); buildFrame(fr, m); buildShock(fr, m);
  buildEngine(tilt, node, m);
  buildPipe(node('pipe'), m); buildMuffler(node('muffler'), m);
  const rests = node('rests'); buildRests(rests, m);
  { const a = adder(rests); a(sweep([[-0.16, 0.30, 0.142], [-0.09, 0.288, 0.162], [-0.01, 0.288, 0.182]], [0.005, 0.005, 0.005], [0.008, 0.008, 0.007], 16, 10), m.cover); }
  const pedal = node('pedal'); pedal.position.set(-0.165, 0.302, 0.142); adder(pedal)(sweep([[0, 0, 0.012], [0.07, -0.02, 0.024], [0.15, -0.016, 0.042]], [0.006, 0.006, 0.006], [0.009, 0.008, 0.007], 18, 12), m.alu); adder(pedal)(box(0.03, 0.01, 0.045, 0.003), m.rubber, [0.16, -0.01, 0.052]);
  { const g = node('gear'), a = adder(g); a(sweep([[-0.09, 0.335, -0.135], [0.0, 0.31, -0.15], [0.05, 0.315, -0.155]], [0.004, 0.005, 0.005], [0.006, 0.006, 0.006], 16, 10), m.alu); a(cylZ(0.008, 0.04), m.rubber, [0.055, 0.316, -0.175]); }

  /* ---------- tył ---------- */
  const sw = node('swingarm'), sa = adder(sw);
  for (const g of [1, -1]) {
    const z = (k: number) => g * (0.088 + 0.03 * k);
    sa(sweep([[-0.17, 0.385, z(0)], [-0.30, 0.378, z(0.7)], [-0.47, 0.345, z(1)], [-0.60, 0.322, z(1)]], [0.012, 0.012, 0.011, 0.011], [0.026, 0.026, 0.023, 0.021], 30, 20), m.frame);
    sa(extrude(rounded([[-0.585, 0.345], [-0.72, 0.335], [-0.728, 0.293], [-0.585, 0.296]], 0.18), 0.009, 0.002, [{ x: -0.66, y: 0.314, r: 0.0085 }]), m.alu, [0, 0, z(1)]);
    const id = g > 0 ? 'R' : 'L';
    bolt(node, `adj${id}`, sw, [-0.735, 0.314, z(1) + g * 0.002], [-1, 0, 0], m, 0.0048, 'hex', 0.05);
    const mark = node(`mark${id}`, sw); adder(mark)(box(0.022, 0.03, 0.004, 0.002), m.steel, [-0.66, 0.314, z(1) + g * 0.0075]); for (let i = 0; i < 5; i++) sa(box(0.0016, 0.007, 0.001, 0.0002), m.dark, [-0.68 + i * 0.01, 0.333, z(1) + g * 0.0049]);
  }
  sa(cylZ(0.021, 0.17), m.frame, [-0.17, 0.385, 0]); sa(cylZ(0.016, 0.19), m.frame, [-0.31, 0.377, 0]);
  // osłona łańcucha
  sa(loft([[-0.27, 0.447, 0.006, 0.03, 0.013, 4, 4], [-0.42, 0.44, 0.006, 0.028, 0.014, 4, 4], [-0.60, 0.424, 0.006, 0.026, 0.014, 4, 4], [-0.70, 0.405, 0.005, 0.02, 0.012, 4, 4]]), m.plastic, [0, 0, -0.097]);

  const axr = node('rearAxis', sw); axr.position.set(R.x, R.y, 0);
  const wr = node('wheelR', axr); buildWheel(wr, m, { R: DIM.Rr, W: 0.14, rimW: 0.096, disc: { r: 0.112, z: 0.073, holes: 16 }, sprocket: { r: 0.091, z: -0.082 } });
  { const a = adder(axr); a(cylZ(0.0075, 0.265), m.steel); a(cylZ(0.0145, 0.03), m.alu, [0, 0, 0.095]); a(cylZ(0.0145, 0.022), m.alu, [0, 0, -0.105]); a(cylZ(0.0128, 0.01, 6), m.bolt, [0, 0, -0.13]); }
  const nr = node('axleNutR', axr); nr.position.set(0, 0, 0.128); nr.rotation.x = Math.PI / 2; nr.userData.bolt = 'hex'; { const a = adder(nr); a(cyl(0.0135, 0.012, 6), m.bolt, [0, 0.004, 0]); a(cyl(0.017, 0.002, 28), m.bolt, [0, -0.003, 0]); }
  const cra = 0.098, caa = Math.PI * 0.40;
  const calR = buildCaliper('calR', axr, node, m, { gold: false, pistons: 1, k: 0.95 }); calR.position.set(Math.cos(caa) * cra, Math.sin(caa) * cra, 0.073); calR.rotation.z = caa - Math.PI / 2;
  { const br = node('calBracketR', axr), a = adder(br); a(extrude(rounded([[-0.018, -0.02], [0.022, -0.018], [0.082, 0.05], [0.078, 0.085], [0.03, 0.10], [-0.022, 0.108], [-0.03, 0.09], [0.012, 0.062], [-0.02, 0.02]], 0.25), 0.007, 0.002, [{ x: 0, y: 0, r: 0.009 }]), m.cover, [0, 0, 0.095]); }
  bolt(node, 'calBoltR1', axr, [0.072, 0.072, 0.113], [0, 0, 1], m, 0.0052, 'hex', 0.026); bolt(node, 'calBoltR2', axr, [-0.014, 0.10, 0.113], [0, 0, 1], m, 0.0052, 'hex', 0.026);

  const chain = buildChain(tilt, m, [-0.088, 0.392, 0.0293], [R.x, R.y, 0.091], -0.082); chain.set(0.012, 0); chain.group.name = 'chain'; chain.group.userData.keep = true; nodes.chain = chain.group;
  const sf = node('sprocketF'); sf.position.set(-0.088, 0.392, -0.082); adder(sf)(sprocketGeo(0.0293, 14, 0.007), m.steel); adder(sf)(cylZ(0.012, 0.02), m.bolt, [0, 0, -0.004]);
  const scv = node('sprocketCover'); adder(scv)(extrude(rounded([[-0.02, 0.45], [-0.13, 0.445], [-0.15, 0.39], [-0.125, 0.335], [-0.02, 0.335]], 0.3), 0.022, 0.006), m.cover, [0, 0, -0.105]);

  const mcR = buildReservoir('mcR', tilt, node, m, 0.04, 0.032, 0.036); mcR.position.set(-0.205, 0.545, 0.118);
  { const a = adder(node('pumpR')); a(cyl(0.011, 0.075), m.cover, [-0.185, 0.385, 0.112]); a(cyl(0.005, 0.05), m.steel, [-0.185, 0.325, 0.112]); a(tube([[-0.205, 0.53, 0.118], [-0.21, 0.48, 0.116], [-0.187, 0.425, 0.113]], 0.005, 20), m.rubber); }

  const stand = node('sideStand'); stand.position.set(-0.04, 0.262, -0.115); { const a = adder(stand); a(sweep([[0, 0, 0], [-0.01, -0.11, -0.035], [-0.03, -0.225, -0.075]], [0.009, 0.009, 0.008], [0.009, 0.009, 0.008], 20, 14), m.frame); a(box(0.07, 0.008, 0.032, 0.003), m.frame, [-0.032, -0.232, -0.082]); a(cylZ(0.008, 0.02, 6), m.bolt); }
  const battery = node('battery'); battery.position.set(-0.40, 0.775, 0); { const a = adder(battery); a(box(0.115, 0.085, 0.066, 0.004), m.plastic); a(box(0.117, 0.02, 0.068, 0.004), m.panel, [0, 0.036, 0]); a(cyl(0.006, 0.008, 6), m.gold, [0.04, 0.05, 0.02]); a(cyl(0.006, 0.008, 6), m.gold, [0.04, 0.05, -0.02]); }
  for (const [id, z, mt] of [['cableNeg', -0.02, m.rubber], ['cablePos', 0.02, m.toolRed]] as const) { const n = node(id), a = adder(n); a(tube([[-0.36, 0.832, z], [-0.33, 0.842, z * 1.4], [-0.29, 0.80, z * 2.4]], 0.0042, 18), mt); a(cyl(0.0085, 0.003, 18), m.steel, [-0.36, 0.8305, z]); }

  /* ---------- przewody hamulcowe śledzą zaciski ---------- */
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
  const hoses = [
    dyn('hoseF', [steer, steer, steer, steer, calF, calF], [[0.002, 0.815, 0.165], [0.085, 0.76, 0.11], [0.075, 0.55, 0.06], [-0.018, 0.33, 0.106], [0.03, 0.11, 0.036], [0.0226, 0.04, 0.033]], 0.0042),
    dyn('hoseR', [[-0.185, 0.425, 0.112], [-0.24, 0.45, 0.112], [-0.42, 0.402, 0.106], calR, calR], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0.03, 0.09, 0.036], [0.0169, 0.038, 0.033]], 0.0042),
  ];
  bake(root); bulb.castShadow = false;
  root.updateMatrixWorld(true); hoses.forEach((h) => h.update());
  return { root, tilt, steer, nodes, chain, hoses, bulb };
}
