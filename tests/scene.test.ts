import { beforeAll, describe, expect, it } from 'vitest';
import { ADDONS, ADDON_BY_ID, HIDDEN_MODS } from '../src/data/addons';
import { PARTS, partOf } from '../src/data/parts';
import { MODULES } from '../src/data/procedures';
import { cleanAddons, toggleAddon, wearing } from '../src/engine/addons';
import { hydrate, initialState } from '../src/engine/state';
import type { Rig } from '../src/scene/rig';
import { SCENES, sceneFor } from '../src/scene/steps';
import { after, evaluate, isActive } from '../src/scene/script';

let rig: Rig;
beforeAll(async () => {
  // Node nie ma płótna. Rysowanie tekstur zastępuje atrapa, bryły i pozycje liczą się naprawdę.
  const ctx: unknown = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (...a: number[]) => ({ data: new Uint8ClampedArray((a.length > 2 ? a[2]! * a[3]! : a[0]! * a[1]!) * 4) }) : String(k).startsWith('create') ? () => ({ addColorStop() { /* atrapa */ } }) : () => undefined), set: () => true });
  (globalThis as { document?: unknown }).document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx }) };
  rig = new (await import('../src/scene/rig')).Rig();
}, 60_000);
const known = (id: string) => id in rig.nodes;

describe('sceny 3D', () => {
  const all = MODULES.flatMap((m) => m.steps.map((s, i) => ({ m, s, i })));
  it('każdy krok każdej pracy ma własną scenę i żadna scena nie jest osierocona', () => {
    expect(all.filter(({ s }) => !SCENES[s.id]).map(({ s }) => s.id)).toEqual([]);
    const ids = new Set(all.map(({ s }) => s.id));
    expect(Object.keys(SCENES).filter((id) => !ids.has(id))).toEqual([]);
  });
  it('sceny używają tylko części, które istnieją w modelu', () => {
    const bad = Object.entries(SCENES).flatMap(([id, sc]) => [...Object.keys(sc.base), ...sc.acts.map((a) => a.id), ...sc.tools.flatMap((t) => [t.on, `t:${t.tool}`]), ...sc.tags.map((t) => t.on), ...sc.glows.map((g) => g.id), ...sc.flows.map((f) => f.hose), ...sc.views.map(([, v]) => v.t).filter((t): t is string => typeof t === 'string')].filter((n) => !known(n)).map((n) => `${id}: ${n}`));
    expect([...new Set(bad)]).toEqual([]);
  });
  it('animacja mieści się w pół minuty i kończy się na wskazówce albo czystym widoku', () => {
    for (const [id, sc] of Object.entries(SCENES)) { expect(sc.dur, id).toBeGreaterThan(2); expect(sc.dur, id).toBeLessThan(30); expect(sc.tags.filter((t) => isActive(t, sc.dur - 0.05)).length, id).toBeLessThanOrEqual(6); }
  });
  it('etykiety na modelu nie podają wartości z jednostkami', () => {
    for (const [id, sc] of Object.entries(SCENES)) for (const t of sc.tags) expect(t.text, id).not.toMatch(/\d+\s*(nm|mm|ml|cm|bar|psi|l\b)/i);
  });
  it('stan kroku zależy tylko od wcześniejszych kroków, więc można skakać po liście', () => {
    const last = MODULES[0]!.steps.length - 1, a = sceneFor('forks', last).before; let st = new Map() as typeof a;
    for (let i = 0; i < last; i++) st = after(st, SCENES[MODULES[0]!.steps[i]!.id]!);
    expect([...a.entries()].sort()).toEqual([...st.entries()].sort());
  });
  it('po każdej pracy motocykl jest złożony, a śruby wkręcone', () => {
    for (const m of MODULES) {
      const { scene, before } = sceneFor(m.id, m.steps.length - 1), end = after(before, scene);
      for (const id of ['wheelF', 'wheelR', 'calF', 'calR', 'forkR', 'forkL', 'fender', 'axleF', 'axleNutF', 'axleNutR', 'calBoltF1', 'calBoltF2', 'calBoltR1', 'calBoltR2', 'mcF_lid', 'mcR_lid', 'battery', 'oilDrain', 'oilFiller', 'strainerCap', 'capR', 'capL', 'lowPinchR', 'topPinchL', 'fuelCap', 'pillion']) {
        const s = end.get(id); if (!s) continue; const where = `${m.id}: ${id}`;
        expect(s.vis, where).toBeGreaterThan(0.98); expect(Math.abs(s.out), where).toBeLessThan(0.003); expect(Math.hypot(...s.p), where).toBeLessThan(0.012);
      }
    }
  });
  it('po każdej pracy żadna część motocykla nie zostaje zdjęta, a wnętrze silnika jest znowu zamknięte', async () => {
    const { INNER } = await import('../src/scene/engine'), bad: string[] = [], rest = rig['rest'] as Map<string, { v: boolean }>;
    const props = new Set([...Object.keys(rig.nodes).filter((n) => /^(t:|x:|bf)|_(padOut|padIn|old|newOut|newIn|new)$/.test(n)), 'pose', 'bike', 'panOil', 'string', 'sideStand', 'chain', 'steer', 'wheelF', 'wheelR']);
    for (const m of MODULES) {
      const { scene, before } = sceneFor(m.id, m.steps.length - 1), end = after(before, scene);
      for (const [id, s] of end) {
        if (props.has(id)) continue;
        if (INNER.includes(id)) { if (s.vis > 0.02) bad.push(`${m.id}: ${id} zostaje widoczne`); continue; }
        if (!rest.get(id)?.v) continue;
        if (s.vis < 0.98) bad.push(`${m.id}: brak ${id}`);
        else if (Math.hypot(...s.p) > 0.013 || Math.abs(s.out) > 0.0035) bad.push(`${m.id}: ${id} nie na miejscu`);
        else if (s.ghost > 0.02) bad.push(`${m.id}: ${id} przezroczyste`);
      }
      const lean = end.get('pose'); if (lean && (Math.hypot(...lean.p) > 0.002 || Math.abs(lean.r[2]) > 1.7)) bad.push(`${m.id}: motocykl przechylony`);
    }
    expect(bad).toEqual([]);
  });
  it('podnośnik nigdy nie stoi pod rurą wydechu', () => {
    for (const m of MODULES) m.steps.forEach((s, i) => {
      const { scene, before } = sceneFor(m.id, i), end = after(before, scene), jack = end.get('jack');
      if (jack && jack.vis > 0.5) expect(end.get('pipe')?.vis, `${m.id}: ${s.id}`).toBeLessThan(0.02);
    });
  });
  it('w pracy przy lagach nic nie podpiera motocykla na rurze wydechu', () => {
    for (const s of MODULES.find((m) => m.id === 'forks')!.steps) { const sc = SCENES[s.id]!; expect([...Object.keys(sc.base), ...sc.acts.map((a) => a.id)], s.id).not.toContain('jack'); }
    expect(SCENES['f-support']!.glows.some((g) => g.id === 'pipe' && g.tone === 'stop')).toBe(true);
  });
  it('model daje się ustawić w każdej scenie bez wartości nieliczbowych', () => {
    for (const { m, i } of all) { const { scene, before } = sceneFor(m.id, i); for (const t of [0, scene.dur / 2, scene.dur]) { rig.apply(evaluate(before, scene, t)); rig.tools(scene.tools, t); } for (const n of Object.values(rig.nodes)) expect(Number.isFinite(n.matrixWorld.elements[12]!)).toBe(true); }
  }, 60_000);
});

describe('części w garażu', () => {
  it('każda opisana część istnieje w modelu, a prace i dodatki mają cel', () => {
    for (const p of PARTS) { for (const n of p.nodes) expect(Object.keys(rig.nodes).some((k) => k.startsWith(n)), `${p.id}: ${n}`).toBe(true); for (const [m] of p.jobs) expect(MODULES.some((x) => x.id === m)).toBe(true); for (const a of p.addons ?? []) expect(ADDON_BY_ID[a], a).toBeDefined(); }
  });
  it('dotknięcie konkretnej śruby trafia we właściwą część', () => {
    expect(partOf('calBoltF1')?.id).toBe('brakeF'); expect(partOf('axleNutR')?.id).toBe('wheelR'); expect(partOf('pipe')?.id).toBe('exhaust'); expect(partOf('chain')?.id).toBe('chain'); expect(partOf('mcF_lid')?.id).toBe('mcF'); expect(partOf('t:ring')).toBeNull();
  });
});

describe('dodatki', () => {
  it('każdy dodatek ma bryłę, chowa istniejące części i ma źródło', () => {
    for (const a of ADDONS) { for (const n of a.on) expect(known(n), `${a.id}: ${n}`).toBe(true); for (const n of a.off ?? []) expect(known(n), `${a.id}: ${n}`).toBe(true); expect(a.check.length, a.id).toBeGreaterThan(0); if (a.needs) expect(ADDON_BY_ID[a.needs], a.id).toBeDefined(); }
    expect(new Set(ADDONS.map((a) => a.id)).size).toBe(ADDONS.length);
    for (const x of [...ADDONS, ...HIDDEN_MODS]) for (const l of x.links) expect(l.url).toMatch(/^https:\/\//);
    expect(ADDONS.filter((a) => a.fit !== 'stock' && a.fit !== 'universal' && a.links.length === 0).map((a) => a.id)).toEqual([]);
  });
  it('zakładanie zastępuje część z tego samego miejsca i pilnuje zależności', () => {
    const slots = Object.groupBy(ADDONS.filter((a) => a.slot), (a) => a.slot!); const pair = Object.values(slots).find((x) => x!.length > 1)!;
    const one = toggleAddon([], pair[0]!.id), two = toggleAddon(one, pair[1]!.id); expect(two).toContain(pair[1]!.id); expect(two).not.toContain(pair[0]!.id);
    const box = toggleAddon([], 'topbox'); expect(box).toEqual(expect.arrayContaining(['rack', 'topbox'])); expect(toggleAddon(box, 'rack')).toEqual([]);
    expect(wearing(box).on).toEqual(expect.arrayContaining(['x:rack', 'x:topbox']));
  });
  it('zapis i odczyt odrzuca nieznane dodatki', () => {
    expect(cleanAddons(['rack', 'nie-ma', 3, 'rack'])).toEqual(['rack']); expect(cleanAddons('x')).toEqual([]);
    expect(hydrate({ ...initialState(), addons: ['levers', 'zły'] }).addons).toEqual(['levers']);
  });
});
