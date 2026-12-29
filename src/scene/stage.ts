import * as THREE from 'three';
import { buildGarage, contactShadow, makeEnvironment } from './garage';
import { Rig } from './rig';
import { ring, sideOf, TURNING, viewAt, wayOf, type Frame, type P2, type Shot } from './photo';
import { after, evaluate, isActive, type Glow, type Scene, type States, type Tag, type Tone, type View } from './script';

const D = Math.PI / 180, SVG = 'http://www.w3.org/2000/svg';
const LINE: Record<Tone, string> = { info: '#ffc21f', stop: '#ff6257', ok: '#63d489' };
export interface Insets { bottom: number; right: number; top: number }
interface Cam { t: THREE.Vector3; az: number; el: number; d: number }
const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** Ekran gry: garaż, kamera pod palcem i odtwarzacz kroków. Rysuje tylko wtedy, gdy coś się zmienia. */
export class Stage {
  readonly rig = new Rig();
  onPick: ((node: string | null) => void) | null = null;
  onTime: ((t: number, dur: number, playing: boolean) => void) | null = null;
  onMoved: ((moved: boolean) => void) | null = null;

  private r: THREE.WebGLRenderer;
  private world = new THREE.Scene(); private garage: THREE.Group; private sky = new THREE.HemisphereLight('#dfe8f2', '#3b3733', 0.5); private shooting = false;
  private cam = new THREE.PerspectiveCamera(32, 1, 0.03, 30);
  private cur: Cam = { t: new THREE.Vector3(0, 0.55, 0), az: 35, el: 12, d: 4 };
  private from: Cam | null = null; private goal: Cam = this.cur; private k = 1; private kDur = 1;
  private torch = new THREE.DirectionalLight('#fff4e4');
  private home: View = { t: [0, 0.55, 0], az: 35, el: 12, d: 4 };
  private inset: Insets = { bottom: 0, right: 0, top: 0 };
  private w = 1; private h = 1;
  private sc: Scene | null = null; private before: States = new Map();
  private t = 0; private playing = false; private viewI = -1; private moved = false; private picked: Glow[] = [];
  private raf = 0; private last = 0; private dirty = true; private frame = 0;
  private slow = 0; private level = 0; private ratios: number[];
  private pointers = new Map<number, { x: number; y: number }>(); private drag = 0; private pinch = 0;
  private svg: SVGSVGElement; private pills: { el: HTMLDivElement; line: SVGLineElement; dot: SVGCircleElement; tag: Tag }[] = [];
  private off: (() => void)[] = [];

  constructor(readonly canvas: HTMLCanvasElement, private overlay: HTMLElement, private opt: { fixedQuality?: boolean } = {}) {
    this.loop = this.loop.bind(this);
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.fixedQuality }));
    r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); this.ratios = [dpr, Math.min(dpr, 1.4), 1, 0.7];
    const w = this.world; w.background = new THREE.Color('#23272b'); w.environment = makeEnvironment(r); w.environmentIntensity = 0.62;
    this.garage = buildGarage(this.rig.mats); w.add(this.garage, contactShadow(), this.rig.root);
    this.rig.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = !(o.material as THREE.Material).transparent; o.receiveShadow = true; } });
    const key = new THREE.SpotLight('#fffaf2', 36, 9, 0.62, 0.7, 1.7); key.position.set(0.9, 2.75, 1.7); key.target.position.set(0, 0.3, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.035; key.shadow.radius = 4; w.add(key, key.target);
    const back = new THREE.SpotLight('#dfeaff', 17, 9, 0.8, 0.9, 1.7); back.position.set(-1.2, 2.75, -1.4); back.target.position.set(0, 0.4, 0); w.add(back, back.target);
    // Latarka przy kamerze: rozjaśnia lewą stronę, spód silnika i wnętrze kół, gdy patrzysz z bliska.
    this.torch.intensity = 0.55; w.add(this.torch, this.torch.target);
    const bench = new THREE.PointLight('#ffd9a0', 5, 4, 1.6); bench.position.set(0.86, 1.6, -2.4); w.add(bench); w.add(this.sky);
    this.svg = document.createElementNS(SVG, 'svg'); this.svg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'); overlay.append(this.svg);
    this.listen(); this.resize(); this.invalidate();
  }

  /* ---------- odtwarzacz ---------- */
  /** Pokazuje krok. `before` to stan motocykla po wcześniejszych krokach. */
  show(sc: Scene, before: States, o: { play?: boolean; cut?: boolean } = {}): void {
    this.sc = sc; this.before = before; this.picked = []; this.viewI = -1; this.setMoved(false);
    this.setTags(sc.tags);
    this.playing = o.play !== false; this.t = this.playing ? 0 : sc.dur;
    if (o.cut) { this.follow(true); }
    this.invalidate();
  }
  /** Zwykły garaż bez kroku: motocykl w całości, nic się nie rusza. */
  rest(v: View, cut = false): void { this.sc = null; this.before = new Map(); this.playing = false; this.picked = []; this.setTags([]); this.setMoved(false); this.home = v; this.go(this.toCam(v), cut ? 0 : 1); }
  play(from = 0): void { if (!this.sc) return; this.t = from; this.viewI = -1; this.playing = true; this.setMoved(false); this.invalidate(); }
  pause(): void { this.playing = false; this.invalidate(); }
  resume(): void { if (!this.sc) return; if (this.t >= this.sc.dur) this.play(); else { this.playing = true; this.invalidate(); } }
  seek(t: number): void { this.t = t; this.playing = false; this.invalidate(); }
  recenter(): void { this.setMoved(false); if (this.sc) { this.viewI = -1; this.invalidate(); } else this.go(this.toCam(this.home), 0.8); }
  look(v: View, cut = false): void { this.home = v; this.setMoved(false); this.go(this.toCam(v), cut ? 0 : 1); }
  /** Dodatki na motocyklu. Pusta lista przywraca stan ze zdjęć. */
  wear(on: string[], off: string[]): void { this.rig.wear(on, off); this.invalidate(); }
  highlight(ids: string[]): void { this.picked = ids.map((id) => ({ id, tone: 'info', a: 0, b: 1e9 })); this.invalidate(); }

  private toCam(v: View): Cam { return { t: this.rig.point(v.t, v.off), az: v.az, el: v.el, d: v.d }; }
  private go(c: Cam, dur: number) {
    const a = this.cur; let daz = (c.az - a.az) % 360; if (daz > 180) daz -= 360; if (daz < -180) daz += 360;
    this.goal = { ...c, az: a.az + daz }; this.from = { ...a, t: a.t.clone() }; this.k = dur ? 0 : 1; this.kDur = dur || 1; if (!dur) { this.cur = { ...this.goal, t: this.goal.t.clone() }; this.from = null; } this.invalidate();
  }
  private follow(cut = false) {
    if (!this.sc || this.moved) return; let i = 0; this.sc.views.forEach(([a], n) => { if (this.t >= a) i = n; });
    if (i !== this.viewI) { const first = this.viewI < 0; this.viewI = i; this.go(this.toCam(this.sc.views[i]![1]), cut ? 0 : first ? 0.9 : 1.1); }
  }
  private setMoved(m: boolean) { if (this.moved !== m) { this.moved = m; this.onMoved?.(m); } }

  /* ---------- rysowanie ---------- */
  invalidate(): void { this.dirty = true; if (!this.raf && !this.shooting) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  private loop(now: number) {
    this.raf = 0; if (this.shooting) return; const raw = (now - this.last) / 1000, dt = Math.min(Math.max(raw, 0), 0.12); this.last = now;
    if (this.w < 2 || this.h < 2) return;
    let busy = false;
    if (this.playing && this.sc) { this.t += dt; if (this.t >= this.sc.dur) { this.t = this.sc.dur; this.playing = false; this.dirty = true; } busy = this.playing; }
    this.draw(dt);
    if (this.k < 1) busy = true;
    if (busy && !this.opt.fixedQuality) this.adapt(raw);
    if (busy || this.dirty) { this.dirty = false; this.raf = requestAnimationFrame(this.loop); }
  }
  private draw(dt: number) {
    const sc = this.sc, st = sc ? evaluate(this.before, sc, this.t) : this.before;
    if (this.playing || this.dirty) {
      this.rig.apply(st); this.rig.decorate(st, sc ? [...sc.glows, ...this.picked] : this.picked, this.t); this.rig.tools(sc?.tools ?? [], this.t); this.rig.flow(sc?.flows ?? [], this.t);
      if (!this.playing || this.frame % 2 === 0) this.r.shadowMap.needsUpdate = true;
      this.onTime?.(this.t, sc?.dur ?? 0, this.playing);
    }
    this.follow();
    if (this.k < 1 && this.from) { this.k = Math.min(1, this.k + dt / this.kDur); const e = smooth(this.k), a = this.from, b = this.goal, f = (x: number, y: number) => x + (y - x) * e; this.cur = { t: a.t.clone().lerp(b.t, e), az: f(a.az, b.az), el: f(a.el, b.el), d: f(a.d, b.d) }; }
    this.place(); this.labels(); this.r.render(this.world, this.cam); this.frame++;
  }
  /** Rysuje jedną klatkę od razu. Używane w testach obrazu. */
  still(t: number): void { this.t = t; this.playing = false; this.viewI = -1; this.moved = false; this.dirty = true; this.draw(0); this.k = 1; this.cur = { ...this.goal, t: this.goal.t.clone() }; this.place(); this.labels(); this.r.render(this.world, this.cam); }
  get info() { return { calls: this.r.info.render.calls, triangles: this.r.info.render.triangles, level: this.level }; }

  private place() {
    const c = this.cur, e = c.el * D, a = c.az * D, w = this.w, h = this.h, fw = Math.max(80, w - this.inset.right), fh = Math.max(80, h - this.inset.bottom - this.inset.top), af = fw / fh;
    const half = Math.tan(16 * D) * (af < 1.15 ? 1.15 / af : 1);
    const p = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(c.d).add(c.t);
    p.y = Math.max(0.05, Math.min(2.7, p.y)); p.x = Math.max(-3.4, Math.min(3.4, p.x)); if (c.t.z > -1.9) p.z = Math.max(-2.1, p.z);
    this.cam.position.copy(p); this.cam.lookAt(c.t); this.torch.position.copy(this.cam.position); this.torch.position.y += 0.35; this.torch.target.position.copy(this.cur.t); this.torch.intensity = 0.55 + 0.85 * Math.max(0, 1 - c.d) + (c.t.z < -1.5 ? 0.7 : 0);
    this.cam.fov = (2 * Math.atan((half * h) / fh)) / D; this.cam.aspect = w / h;
    this.cam.setViewOffset(w, h, this.inset.right / 2, (this.inset.bottom - this.inset.top) / 2, w, h);
    this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(true);
  }
  /** Słabszy telefon: najpierw mniejsza rozdzielczość, na końcu bez cieni. */
  private adapt(raw: number) {
    if (raw > 0.5) return; this.slow = raw > 0.042 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 14 && this.level < 4) { this.level++; this.slow = 0; if (this.level < 4) this.r.setPixelRatio(this.ratios[this.level]!); else { this.r.shadowMap.enabled = false; this.world.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).needsUpdate = true; }); } }
  }

  /* ---------- etykiety ---------- */
  private setTags(tags: Tag[]) {
    for (const p of this.pills) { p.el.remove(); p.line.remove(); p.dot.remove(); }
    this.pills = tags.map((tag) => {
      const el = document.createElement('div'); el.className = `pin pin-${tag.tone}`; el.textContent = tag.text; el.style.opacity = '0'; this.overlay.append(el);
      const line = document.createElementNS(SVG, 'line'), dot = document.createElementNS(SVG, 'circle'); line.setAttribute('stroke', LINE[tag.tone]); line.setAttribute('stroke-width', '2'); dot.setAttribute('r', '5'); dot.setAttribute('fill', LINE[tag.tone]); dot.setAttribute('stroke', '#111'); dot.setAttribute('stroke-width', '1.5'); this.svg.append(line, dot);
      return { el, line, dot, tag };
    });
  }
  private labels() {
    const W = this.w - this.inset.right, H = this.h - this.inset.bottom, boxes: { x: number; y: number; w: number; h: number }[] = [], v = new THREE.Vector3();
    const live = this.pills.map((p) => { v.copy(this.rig.point(p.tag.on, p.tag.off)).project(this.cam); return { p, x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h, on: isActive(p.tag, this.t) && v.z < 1 }; });
    for (const { p, x, y, on } of live.sort((a, b) => a.y - b.y)) {
      const vis = on && x > -30 && x < W + 30 && y > this.inset.top - 30 && y < H + 30; p.el.style.opacity = vis ? '1' : '0'; p.line.style.display = p.dot.style.display = vis ? '' : 'none'; if (!vis) continue;
      const w = p.el.offsetWidth, h = p.el.offsetHeight, right = x < W * 0.55; let bx = right ? x + 26 : x - 26 - w, by = y - h - 16;
      bx = Math.max(8, Math.min(W - w - 8, bx)); by = Math.max(this.inset.top + 6, Math.min(H - h - 8, by));
      for (let n = 0; n < 12; n++) { const c = boxes.find((b) => bx < b.x + b.w + 6 && bx + w + 6 > b.x && by < b.y + b.h + 6 && by + h + 6 > b.y); if (!c) break; by = c.y + c.h + 7; }
      boxes.push({ x: bx, y: by, w, h }); p.el.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
      const ex = Math.max(bx, Math.min(bx + w, x)), ey = Math.max(by, Math.min(by + h, y)); for (const [k, n] of [['x1', x], ['y1', y], ['x2', ex], ['y2', ey]] as const) p.line.setAttribute(k, n.toFixed(1)); p.dot.setAttribute('cx', x.toFixed(1)); p.dot.setAttribute('cy', y.toFixed(1));
    }
  }

  /* ---------- zdjęcia do instrukcji PDF ---------- */
  /** Jasne tło bez garażu, stały rozmiar kadru, zatrzymana animacja. Zwraca funkcję, która robi zdjęcia, i sprzątanie. */
  studio(w: number, h: number): { shoot: (sc: Scene, before: States, f: Frame, glow?: string[]) => Promise<Shot>; close: () => void } {
    this.shooting = true; cancelAnimationFrame(this.raf); this.raf = 0; this.playing = false; this.setTags([]); this.rig.wear([], []);
    const wd = this.world, was = { bg: wd.background, env: wd.environmentIntensity, light: this.r.toneMappingExposure, sky: this.sky.intensity, ground: this.sky.groundColor.clone(), inset: this.inset, sc: this.sc, before: this.before, t: this.t, picked: this.picked, cur: this.cur };
    this.garage.visible = false; wd.background = new THREE.Color('#e0e4e8'); wd.environmentIntensity = 1.5; this.sky.intensity = 3; this.sky.groundColor.set('#a9aeb4'); this.r.toneMappingExposure = 1.15;
    this.inset = { bottom: 0, right: 0, top: 0 }; this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false);
    let open = true; const flat = document.createElement('canvas'); flat.width = w; flat.height = h; const ink = flat.getContext('2d')!;
    const apply = (sc: Scene, before: States, t: number, glows: Glow[]) => { const st = evaluate(before, sc, t); this.rig.apply(st); this.rig.decorate(st, [...sc.glows, ...glows], Math.PI / 10); this.rig.tools(sc.tools, t); this.rig.flow(sc.flows, t); };
    const flatten = (v: THREE.Vector3): P2 => { const p = v.clone().project(this.cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
    return {
      shoot: async (sc, before, f, ids = []) => {
        const glows = ids.map((id): Glow => ({ id, tone: 'info', a: 0, b: 1e9 })), [from, v] = viewAt(sc, f.t);
        // Kamera celuje tam, gdzie część była na początku ujęcia, tak samo jak w animacji.
        apply(sc, before, from, glows); this.cur = this.toCam(v); this.k = 1; this.from = null;
        const ends = f.moves.map((a) => { const at = (t: number) => { apply(sc, before, t, glows); return this.rig.point(a.id); }; return a.osc?.p ? { a, from: at(a.a), to: at(a.a).add(new THREE.Vector3(...a.osc.p)) } : { a, from: at(a.a), to: at(a.b - 0.001) }; });
        apply(sc, before, f.t, glows); this.place(); this.r.shadowMap.needsUpdate = true; this.r.render(wd, this.cam);
        ink.drawImage(this.r.domElement, 0, 0, w, h);
        const blob = await new Promise<Blob | null>((ok) => flat.toBlob(ok, 'image/jpeg', 0.84)); if (!blob) throw new Error('Brak obrazu');
        const eye = this.cam.position, size = Math.tan((this.cam.fov * D) / 2) * this.cur.d;
        const turns = f.tools.filter((a) => TURNING.has(a.tool)).map((a) => {
          const n = this.rig.nodes[`t:${a.tool}`]!, c = n.position.clone(), y = new THREE.Vector3(0, 1, 0).applyQuaternion(n.quaternion);
          const look = eye.clone().sub(c).normalize(); const way = wayOf(sc, before, a, f.t); return { way, side: sideOf(y, look), pts: way ? ring(c, y, look, size * 0.27, way).map(flatten) : [] };
        });
        return {
          jpeg: new Uint8Array(await blob.arrayBuffer()), w, h, turns,
          tags: f.tags.map((g) => ({ at: flatten(this.rig.point(g.on, g.off)), text: g.text, tone: g.tone })),
          moves: ends.map((m) => ({ from: flatten(m.from), to: flatten(m.to), both: !!m.a.osc })),
        };
      },
      close: () => {
        if (!open) return; open = false; this.shooting = false; this.garage.visible = true; wd.background = was.bg; wd.environmentIntensity = was.env; this.r.toneMappingExposure = was.light; this.sky.intensity = was.sky; this.sky.groundColor.copy(was.ground); this.inset = was.inset;
        this.sc = was.sc; this.before = was.before; this.t = was.t; this.picked = was.picked; this.cur = was.cur; if (this.sc) this.setTags(this.sc.tags); this.resize(); this.invalidate();
      },
    };
  }

  /* ---------- palec i mysz ---------- */
  private listen() {
    const c = this.canvas, on = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => { c.addEventListener(k, f as EventListener, o); this.off.push(() => c.removeEventListener(k, f as EventListener)); };
    c.style.touchAction = 'none';
    on('pointerdown', (e) => { this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.drag = this.pointers.size > 1 ? 99 : 0; this.pinch = 0; try { c.setPointerCapture(e.pointerId); } catch { /* wskaźnik już zniknął */ } });
    on('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; this.drag += Math.abs(dx) + Math.abs(dy);
      if (this.drag < 7) return; this.k = 1; this.from = null; this.setMoved(true);
      if (this.pointers.size === 1 && !e.shiftKey) { this.cur.az -= dx * 0.32; this.cur.el = Math.max(-8, Math.min(86, this.cur.el + dy * 0.28)); }
      else { const [a, b] = [...this.pointers.values()]; if (a && b) { const q = Math.hypot(a.x - b.x, a.y - b.y); if (this.pinch) this.zoom(this.pinch / q); this.pinch = q; } this.pan(dx / this.pointers.size, dy / this.pointers.size); }
      this.moveCam();
    });
    const up = (e: PointerEvent) => { const had = this.pointers.delete(e.pointerId); this.pinch = 0; if (had && e.type === 'pointerup' && this.drag < 7 && !this.pointers.size) this.pick(e.clientX, e.clientY); };
    on('pointerup', up); on('pointercancel', up);
    on('wheel', (e) => { e.preventDefault(); this.setMoved(true); this.k = 1; this.from = null; this.zoom(Math.exp(e.deltaY * 0.0012)); this.moveCam(); }, { passive: false });
    for (const [k, f] of [['webglcontextlost', (e: Event) => e.preventDefault()], ['webglcontextrestored', () => this.invalidate()]] as const) { c.addEventListener(k, f); this.off.push(() => c.removeEventListener(k, f)); }
  }
  private moveCam() { this.cur.t = this.cur.t.clone(); this.invalidate(); }
  private zoom(f: number) { this.cur.d = Math.max(0.16, Math.min(5.2, this.cur.d * f)); }
  private pan(dx: number, dy: number) {
    const s = (2 * Math.tan((this.cam.fov * D) / 2) * this.cur.d) / this.h, x = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0), y = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 1);
    this.cur.t.addScaledVector(x, -dx * s).addScaledVector(y, dy * s); this.cur.t.clamp(new THREE.Vector3(-1.3, 0, -2.7), new THREE.Vector3(1.3, 1.6, 1));
  }
  /** Przyciski i klawiatura: obrót i zbliżenie bez gestów. */
  nudge(o: { az?: number; el?: number; zoom?: number }): void { this.setMoved(true); this.from = null; this.k = 1; this.cur.az += o.az ?? 0; this.cur.el = Math.max(-8, Math.min(86, this.cur.el + (o.el ?? 0))); if (o.zoom) this.zoom(o.zoom); this.moveCam(); }
  private pick(cx: number, cy: number) {
    if (!this.onPick) return; const b = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), this.cam);
    for (const h of ray.intersectObject(this.rig.root, true)) { let o: THREE.Object3D | null = h.object, seen = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) seen = false; if (!seen) continue; while (o && !o.userData.node) o = o.parent; if (o) { this.onPick(o.name); return; } }
    this.onPick(null);
  }

  /* ---------- rozmiar i koniec ---------- */
  setInsets(i: Partial<Insets>): void { this.inset = { ...this.inset, ...i }; this.invalidate(); }
  resize(): void {
    if (this.shooting) return;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (w < 2 || h < 2) { this.w = this.h = 0; return; }
    this.w = w; this.h = h; this.r.setPixelRatio(this.opt.fixedQuality ? window.devicePixelRatio : this.ratios[Math.min(this.level, 3)]!); this.r.setSize(w, h, false); this.invalidate();
  }
  dispose(): void { cancelAnimationFrame(this.raf); this.raf = 0; this.off.forEach((f) => f()); this.setTags([]); this.svg.remove(); this.world.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.r.dispose(); }
}
export { after };
