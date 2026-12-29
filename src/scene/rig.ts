import * as THREE from 'three';
import { buildBike, FRONT_X, REAR_X, type Bike } from './bike';
import { buildBenchFork, buildProps, buildTools } from './props';
import { bake, makeMaterials, type Mats, type V3 } from './kit';
import { isActive, ZERO, type Flow, type Glow, type PartState, type States, type Tone, type ToolAct } from './script';

const D = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0);
const GLOW: Record<Tone, string> = { info: '#ffb300', stop: '#ff2a1a', ok: '#22c55e' };

/** Cały ruchomy świat: motocykl, narzędzia, podpory, laga na stole. Nie potrzebuje karty graficznej, więc da się testować. */
export class Rig {
  readonly root = new THREE.Group();
  readonly nodes: Record<string, THREE.Object3D>;
  readonly bike: Bike;
  readonly mats: Mats;
  private rest = new Map<string, { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; v: boolean }>();
  private variants = new Map<string, THREE.Material>();
  private originals = new Map<THREE.Mesh, THREE.Material>();
  private dressed = new Map<string, string>();
  private last: States = new Map();
  private dots: THREE.InstancedMesh;
  private dotMat = { old: new THREE.MeshStandardMaterial({ color: '#a4561b', emissive: '#a4561b', emissiveIntensity: 0.7, depthTest: false }), new: new THREE.MeshStandardMaterial({ color: '#ffd75a', emissive: '#ffd75a', emissiveIntensity: 0.8, depthTest: false }) };

  constructor() {
    const m = (this.mats = makeMaterials());
    this.bike = buildBike(m); this.nodes = this.bike.nodes; this.root.add(this.bike.root);
    const extra = new THREE.Group(); this.root.add(extra);
    const node = (id: string, parent: THREE.Object3D = extra) => { const g = new THREE.Group(); g.name = id; g.userData.node = true; parent.add(g); this.nodes[id] = g; return g; };
    buildTools(extra, node, m); buildProps(extra, node, m); buildBenchFork(extra, node, m); bake(extra);
    for (const k of ['F', 'R']) { const h = new THREE.Mesh(new THREE.BufferGeometry(), m.clear); h.name = `bleed${k}`; h.visible = false; h.userData.node = true; this.root.add(h); this.nodes[h.name] = h; }
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 10, 8), this.dotMat.old, 26); this.dots.visible = false; this.dots.renderOrder = 5; this.dots.frustumCulled = false; this.root.add(this.dots);
    for (const [id, n] of Object.entries(this.nodes)) this.rest.set(id, { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone(), v: n.visible });
    this.root.updateMatrixWorld(true); this.measure();
    this.nodes.bike = this.bike.root; this.nodes.pose = this.bike.tilt;
    this.root.updateMatrixWorld(true);
  }

  private worn: string[] = []; private masked: string[] = [];
  /** Zakłada dodatki: `on` to węzły x:…, `off` to fabryczne części, które dodatek zastępuje. */
  wear(on: string[], off: string[]): void {
    for (const id of this.masked) { const n = this.nodes[id]; if (n) n.visible = (this.last.get(id)?.vis ?? this.base(id).vis) > 0.02; }
    for (const id of this.worn) { const n = this.nodes[id]; if (n) n.visible = false; }
    this.worn = on; this.masked = off; this.mask();
  }
  private mask() { for (const id of this.worn) { const n = this.nodes[id]; if (n) n.visible = true; } for (const id of this.masked) { const n = this.nodes[id]; if (n) n.visible = false; } }

  /** Domyślny stan części: narzędzia i podpory są schowane, reszta na miejscu. */
  private base(id: string): PartState { return { ...ZERO, vis: this.rest.get(id)?.v === false ? 0 : 1 }; }

  apply(states: States): void {
    for (const id of new Set([...states.keys(), ...this.last.keys()])) {
      const raw = states.get(id), b = this.base(id);
      if (id === 'pose') { this.pose(raw ?? ZERO); continue; }
      if (id === 'chain') { const s = raw ?? { ...ZERO, lvl: 1 }; this.bike.chain.set(0.012 * s.lvl, s.turn); this.nodes.chain!.position.set(...s.p); this.nodes.chain!.visible = s.vis > 0.02; continue; }
      const n = this.nodes[id], r = this.rest.get(id); if (!n || !r) continue;
      const s = raw ?? b, vis = raw ? s.vis : b.vis;
      const q = r.q.clone(); if (s.r[0] || s.r[1] || s.r[2]) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(s.r[0] * D, s.r[1] * D, s.r[2] * D)));
      const axis = UP.clone().applyQuaternion(r.q);
      n.position.copy(r.p).add(new THREE.Vector3(...s.p)).addScaledVector(axis, s.out);
      if (s.turn) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, -s.turn * D));
      n.quaternion.copy(q); n.visible = vis > 0.02;
      const k = Math.min(1, Math.max(0.001, vis)); n.scale.set(r.s.x * k, r.s.y * k * (s.lvl === 1 ? 1 : Math.max(0.001, s.lvl)), r.s.z * k);
    }
    this.last = states; this.mask();
    this.root.updateMatrixWorld(true);
    this.bike.hoses.forEach((h) => h.update()); this.bleedHose('F'); this.bleedHose('R');
  }
  /** Przezroczysty wężyk od odpowietrznika do słoika. Końce idą za częściami. */
  private bleedHose(k: 'F' | 'R') {
    const h = this.nodes[`bleed${k}`] as THREE.Mesh; if (!h.visible) return;
    const b = this.nodes[`cal${k}_bleeder`]!, tip = b.localToWorld(new THREE.Vector3(0, 0.024, 0)), out = b.localToWorld(new THREE.Vector3(0, 0.07, 0)), j = this.nodes.jar!.getWorldPosition(new THREE.Vector3());
    const P = [tip, out, new THREE.Vector3(j.x * 0.75 + out.x * 0.25, Math.max(out.y * 0.7, 0.2), j.z * 0.8 + out.z * 0.2), new THREE.Vector3(j.x, 0.12, j.z), new THREE.Vector3(j.x, 0.014, j.z)];
    h.geometry.dispose(); h.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.5), 60, 0.0045, 10); h.userData.curve = P;
  }

  /** r[0] = pochylenie na stopkę, r[2] = uniesienie przodu, p[1] = uniesienie całości (stopnie i metry). */
  private pose(s: PartState) {
    const t = this.bike.tilt, a = s.r[2] * D, px = s.r[2] < 0 ? FRONT_X : REAR_X;
    t.rotation.set(-s.r[0] * D, 0, a, 'XYZ');
    t.position.set(px - px * Math.cos(a), -px * Math.sin(a) * 1 + s.p[1], 0);
  }

  private variant(m: THREE.Material, key: string): THREE.Material {
    const id = `${m.uuid}:${key}`; let v = this.variants.get(id);
    if (!v) {
      v = m.clone(); const s = v as THREE.MeshStandardMaterial;
      if (key === 'ghost') { v.transparent = true; s.opacity = 0.2; v.depthWrite = false; } else if (s.emissive) { s.emissive = new THREE.Color(GLOW[key as Tone]); s.emissiveMap = null; v.userData.pulse = true; }
      this.variants.set(id, v);
    }
    return v;
  }
  private dress(id: string, key: string) {
    if ((this.dressed.get(id) ?? '') === key) return; this.dressed.set(id, key);
    const n = this.nodes[id]; if (!n) return;
    const walk = (o: THREE.Object3D) => { for (const c of o.children) { if (c.userData.node && c.name !== o.name && key !== 'ghost' && c.userData.bolt) continue; if (c instanceof THREE.Mesh) { const orig = this.originals.get(c) ?? (c.material as THREE.Material); this.originals.set(c, orig); c.material = key && key !== 'solid' ? this.variant(orig, key) : orig; c.castShadow = key === 'ghost' ? false : !orig.transparent; } walk(c); } };
    if (n instanceof THREE.Mesh) { const o = this.originals.get(n) ?? (n.material as THREE.Material); this.originals.set(n, o); n.material = key && key !== 'solid' ? this.variant(o, key) : o; }
    walk(n);
  }
  /** Podświetlenia i przezroczystość. Zwraca, czy coś pulsuje. */
  decorate(states: States, glows: Glow[], t: number): boolean {
    const want = new Map<string, string>();
    for (const [id, s] of states) if (s.ghost > 0.5) want.set(id, 'ghost');
    for (const [id, s] of states) if (s.ghost < -0.5) want.set(id, 'solid');
    for (const g of glows) if (isActive(g, t)) want.set(g.id, g.tone);
    // Część może siedzieć w innej części, więc każda zmiana przebiera wszystko od nowa: najpierw całość, potem wyjątki.
    const worn = [...this.dressed].filter(([, k]) => k);
    if (worn.length !== want.size || worn.some(([id, k]) => want.get(id) !== k)) {
      for (const [id] of worn) this.dress(id, '');
      this.dressed.clear();
      for (const [id, k] of want) this.dress(id, k);
    }
    const p = 0.28 + 0.22 * Math.sin(t * 5); for (const v of this.variants.values()) if (v.userData.pulse) (v as THREE.MeshStandardMaterial).emissiveIntensity = p;
    return glows.some((g) => isActive(g, t));
  }

  /** Ustawia narzędzia przy śrubach. */
  tools(acts: ToolAct[], t: number): void {
    for (const [id, n] of Object.entries(this.nodes)) if (id.startsWith('t:')) n.visible = false;
    for (const a of acts) {
      if (!isActive(a, t)) continue;
      const n = this.nodes[`t:${a.tool}`]!, target = this.nodes[a.on]; if (!target) continue;
      const pos = new THREE.Vector3(), q = new THREE.Quaternion(); pos.copy(a.on === 'cupLOil' ? target.getWorldPosition(pos) : this.anchor(a.on, target)); target.getWorldQuaternion(q);
      const y = a.axis ? new THREE.Vector3(...a.axis).normalize() : UP.clone().applyQuaternion(q);
      const free = !!a.axis || !target.userData.bolt;
      let x = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(y, UP); x.addScaledVector(y, -x.dot(y)).normalize();
      const k = (t - a.a) / (a.b - a.a), kIn = Math.min(1, (t - a.a) / 0.28), kOut = Math.min(1, (a.b - t) / 0.2), e = Math.min(kIn, kOut);
      let ang = a.ang;
      if (a.mode === 'swing') ang += 24 * Math.sin(k * Math.PI * 6) * a.dir; else if (a.mode === 'push') ang += -a.dir * (Math.min(1, Math.max(0, (k - 0.3) / 0.5)) * 34 - 17); else if (a.mode === 'spin') ang += -a.dir * 720 * k;
      x = x.applyAxisAngle(y, ang * D); const z = new THREE.Vector3().crossVectors(x, y);
      n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      pos.add(new THREE.Vector3(...a.off)).addScaledVector(y, (free ? 0 : 0.004) + (1 - e) * 0.05);
      if (a.rub) pos.addScaledVector(new THREE.Vector3(...a.rub.p), Math.sin(k * a.rub.n * Math.PI * 2));
      n.position.copy(pos); n.scale.setScalar(Math.max(0.01, e)); n.visible = true;
      if (a.tool === 'vernier') {
        // Szczęki zamykają się na dwóch równoległych ściankach łba, a jego środek zostaje pośrodku.
        const h = this.headOf(a.on, target), shut = Math.min(1, Math.max(0, (k - 0.22) / 0.3)), gap = h.r * Math.sqrt(3) + (1 - shut * shut * (3 - 2 * shut)) * 0.014;
        // Sześciokąt ma trzy pary ścianek. Wybiera tę, przy której suwmiarka stoi twarzą do kamery.
        const seen = a.face ? new THREE.Vector3(...a.face) : z, best = [0, 1, 2, 3, 4, 5].map((i) => h.turn + (i * Math.PI) / 3).sort((p, q) => z.clone().applyAxisAngle(y, q).dot(seen) - z.clone().applyAxisAngle(y, p).dot(seen))[0]!;
        n.rotateY(best); n.position.addScaledVector(y, h.base).addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(n.quaternion), -gap / 2); this.nodes.vernierSlide!.position.set(gap, 0, 0);
      }
    }
  }

  private heads = new Map<string, { r: number; base: number; turn: number }>();
  /** Łeb śruby odczytany z siatki: promień sześciokąta, wysokość podstawy i obrót ścianek. */
  headOf(id: string, n: THREE.Object3D): { r: number; base: number; turn: number } {
    const hit = this.heads.get(id); if (hit) return hit;
    const src = id.includes('#') ? n.parent! : n, off = id.includes('#') ? n.position : new THREE.Vector3(), p: THREE.Vector3[] = [], v = new THREE.Vector3(), reach = id.includes('#') ? 0.011 : 0.03;
    if (n.userData.bolt) for (const c of src.children) if (c instanceof THREE.Mesh) { const a = c.geometry.getAttribute('position'); c.updateMatrix(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(c.matrix).sub(off); if (Math.hypot(v.x, v.z) < reach && v.y > -0.004) p.push(v.clone()); } }
    const top = p.reduce((m, q) => Math.max(m, q.y), -1), ring = p.filter((q) => q.y > top - 0.0004), r = ring.reduce((m, q) => Math.max(m, Math.hypot(q.x, q.z)), 0), corner = ring.find((q) => Math.hypot(q.x, q.z) > r * 0.995);
    // Ścianka leży w połowie drogi między rogami, stąd pół kroku sześciokąta.
    const out = r > 0.002 ? { r: Math.min(r, 0.024), base: Math.max(0, top * 0.35), turn: corner ? Math.atan2(-corner.z, corner.x) + Math.PI / 6 : 0 } : { r: 0.007, base: 0, turn: 0 };
    this.heads.set(id, out); return out;
  }

  /** Płynące krople w przewodzie hamulcowym. */
  flow(flows: Flow[], t: number): boolean {
    const f = flows.find((x) => isActive(x, t)); this.dots.visible = !!f; if (!f) return false;
    const h = this.nodes[f.hose] as THREE.Mesh | undefined, pts = h?.userData.curve as THREE.Vector3[] | undefined; if (!h || !pts) { this.dots.visible = false; return false; }
    const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5), M = new THREE.Matrix4(), n = this.dots.count;
    for (let i = 0; i < n; i++) { const u = (((i / n + f.dir * t * 0.22) % 1) + 1) % 1; M.setPosition(c.getPoint(u).applyMatrix4(h.parent!.matrixWorld)); this.dots.setMatrixAt(i, M); }
    this.dots.material = f.old ? this.dotMat.old : this.dotMat.new; this.dots.instanceMatrix.needsUpdate = true; return true;
  }

  private centres = new Map<string, V3>();
  /** Środki brył w układzie części. Liczone raz, zanim cokolwiek się ruszy lub schowa. */
  private measure() {
    const inv = new THREE.Matrix4();
    for (const [id, n] of Object.entries(this.nodes)) {
      const box = new THREE.Box3(); inv.copy(n.matrixWorld).invert();
      n.traverse((o) => { if (!(o instanceof THREE.Mesh)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b && !b.isEmpty()) box.union(b.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv)); });
      if (!box.isEmpty() && Number.isFinite(box.min.x)) this.centres.set(id, box.getCenter(new THREE.Vector3()).toArray());
    }
  }
  private anchor(id: string, n: THREE.Object3D): THREE.Vector3 {
    const v = new THREE.Vector3(); if (FIXED[id]) return v.set(...FIXED[id]!).applyMatrix4(n.matrixWorld);
    if (id === 'hoseF' || id === 'hoseR' || id.startsWith('bleed')) { const g = (n instanceof THREE.Mesh ? n : n.children.find((c) => c instanceof THREE.Mesh)) as THREE.Mesh | undefined; if (!g) return n.getWorldPosition(v); g.geometry.computeBoundingBox(); g.geometry.boundingBox!.getCenter(v); return v.applyMatrix4(g.matrixWorld); }
    const c = n.userData.bolt ? undefined : this.centres.get(id);
    return c ? v.set(...c).applyMatrix4(n.matrixWorld) : n.getWorldPosition(v);
  }

  /** Punkt w świecie: nazwa części albo współrzędne. */
  point(t: string | V3, off: V3 = [0, 0, 0]): THREE.Vector3 {
    if (typeof t !== 'string') return new THREE.Vector3(...t).add(new THREE.Vector3(...off));
    const n = this.nodes[t]; if (!n) return new THREE.Vector3(...off);
    return this.anchor(t, n).add(new THREE.Vector3(...off));
  }
}

/** Punkty, na które patrzy kamera i do których idą etykiety. Reszta części ma tu wyliczony środek bryły. */
const FIXED: Record<string, V3> = {
  engine: [0.12, 0.42, 0.13], pipe: [0.02, 0.19, 0.03], muffler: [-0.56, 0.37, 0.2], frame: [-0.07, 0.3, 0.1], swingarm: [-0.45, 0.33, 0.115], headStand: [0.6, 0.2, 0.27], rearStand: [-0.9, 0.05, 0.24], axleStand: [-0.05, 0.2, 0.17],
  jack: [0, 0.17, 0], rests: [-0.3, 0.36, 0.2], gear: [-0.2, 0.32, -0.18], steer: [0.03, 0.6, 0], bfOil: [0, 1, 0], tail: [-0.8, 0.86, 0.1], seat: [-0.3, 0.82, 0], chain: [-0.4, 0.235, -0.082],
  bfLeg: [0, 0.18, 0], bfTube: [0, 0.5, 0], bfOld: [0, 0.343, 0], bfSeal: [0, 0.343, 0], bfDust: [0, 0.365, 0],
};
