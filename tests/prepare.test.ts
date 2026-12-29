import { beforeAll, describe, expect, it } from 'vitest';
import { DRIVES, FASTENER_BY_KEY, FASTENERS, fastenersOf, HOW, parseSize, sizeLeads, sizeText, toolFor, writeSize } from '../src/data/fasteners';
import { MEASUREMENTS } from '../src/data/measurements';
import { MODULES } from '../src/data/procedures';
import { TOOL_ITEMS } from '../src/data/tools';
import { completeness, prepare, stepOfMeasure } from '../src/engine/prepare';
import { appReducer, hydrate, initialState } from '../src/engine/state';
import { evaluate, isActive } from '../src/scene/script';
import { CLOSE_UP } from '../src/scene/measure-views';
import { fastenerAt, fastenersIn, measureScene } from '../src/scene/measure';
import type { Rig } from '../src/scene/rig';
import { buildRig } from './helpers';
import { sceneFor } from '../src/scene/steps';

const TURNS = ['ratchet', 'hexkey', 'ring', 'torque', 'driver'];
const inScenes = (id: (typeof MODULES)[number]['id'], n: number) => [...new Set(Array.from({ length: n }, (_, i) => fastenersIn(id, i)).flat())].map((f) => f.key).sort();

describe('katalog mocowań', () => {
  it('ma wpis dla każdej śruby, którą obraca animacja', () => {
    for (const m of MODULES) m.steps.forEach((s, i) => { for (const a of sceneFor(m.id, i).scene.tools) if (TURNS.includes(a.tool)) expect(fastenerAt(a), `${s.id}: ${a.on}`).not.toBeNull(); });
  });
  it('wymienia przy każdej pracy dokładnie te śruby, które są w jej animacjach', () => {
    for (const m of MODULES) expect(fastenersOf(m.id).map((f) => f.key).sort(), m.id).toEqual(inScenes(m.id, m.steps.length));
  });
  it('każdy krok z rozmiarem klucza wskazuje istniejące mocowanie', () => {
    for (const m of MODULES) for (const s of m.steps) for (const k of s.tools ?? []) expect(FASTENER_BY_KEY[k], `${s.id}: ${k}`).toBeDefined();
  });
  it('każda praca ma w liście narzędzie do każdej swojej śruby', () => {
    const gaps: string[] = [];
    for (const m of MODULES) { const p = prepare(m.id), bag = p.need.tools.map((t) => t.id); for (const f of p.fasteners) if (!toolFor(f, bag)) gaps.push(`${m.id}: ${f.key} (${f.drive})`); }
    expect(gaps).toEqual([]);
  });
  it('nie podaje rozmiaru jako pewnego: tylko trop ze źródłem', () => {
    for (const f of FASTENERS) for (const l of sizeLeads(f)) { expect(l).toMatch(/^Gwint M\d+: .*serwisówka/); if (f.odd) expect(l).not.toMatch(/klucz|imbus/); }
    for (const h of Object.values(HOW)) for (const s of h.steps) expect(s).not.toMatch(/\d/);
  });
});

describe('rozmiar wpisany przez użytkownika', () => {
  it('pamięta rodzaj łba, gdy jest inny niż na modelu', () => {
    const f = FASTENER_BY_KEY.seatBolts;
    expect(writeSize(f, 'hex', '12')).toBe('12'); expect(writeSize(f, 'allen', '6')).toBe('imbus 6'); expect(writeSize(f, 'allen', ' ')).toBe('');
    expect(parseSize(f, 'imbus 6')).toEqual({ drive: 'allen', size: '6' }); expect(sizeText(f, '12')).toBe('klucz 12'); expect(sizeText(f, 'krzyżak JIS 2')).toBe('krzyżak JIS 2');
    for (const x of FASTENERS) expect(DRIVES[x.drive].word).toBeTruthy();
  });
  it('zostaje po wczytaniu starej kopii, w której nie było nowych śrub', () => {
    const s = appReducer(initialState(), { type: 'TOOL_SIZE', key: 'rearAxleNutMm', value: '22' });
    const old = JSON.parse(JSON.stringify(s)) as typeof s; for (const k of Object.keys(old.toolSizes)) if (k !== 'rearAxleNutMm') delete (old.toolSizes as Record<string, unknown>)[k];
    const back = hydrate(old)!; expect(back.toolSizes.rearAxleNutMm).toBe('22'); expect(back.toolSizes.seatBolts).toBeNull(); expect(Object.keys(back.toolSizes)).toHaveLength(FASTENERS.length);
  });
  it('podnosi licznik domkniętych danych', () => {
    const a = initialState(), before = completeness(a, ['chain']), after = completeness(appReducer(a, { type: 'TOOL_SIZE', key: 'rearAxleNutMm', value: '22' }), ['chain']);
    expect(after.sizes.done).toBe(before.sizes.done + 1); expect(after.all.total).toBe(before.all.total);
  });
});

describe('przygotowanie do pracy', () => {
  it('każda praca ma niezbędne narzędzia, a lista nie dubluje się z dodatkową', () => {
    for (const m of MODULES) { const p = prepare(m.id), must = Object.values(p.need).flat().map((t) => t.id); expect(p.need.tools.length, m.id).toBeGreaterThan(0); expect(p.easier.filter((t) => must.includes(t.id))).toEqual([]); }
  });
  it('każdy pomiar pokazuje krok, w którym się go robi', () => {
    for (const x of MEASUREMENTS) for (const id of x.modules) expect(stepOfMeasure(MODULES.find((m) => m.id === id)!, x.id), `${id}: ${x.id}`).not.toBeNull();
  });
  it('rzeczy ułatwiające są wybrane tylko z prac, w których występują', () => { for (const t of TOOL_ITEMS) for (const m of t.optional) expect(t.modules).toContain(m); });
});

describe('pokaz pomiaru na modelu', () => {
  let rig: Rig;
  beforeAll(async () => { rig = await buildRig(); }, 60_000);
  it('działa dla każdej śruby w każdej pracy i trzyma narzędzie przy łbie', () => {
    for (const f of FASTENERS) {
      expect(CLOSE_UP[f.key], f.key).toBeDefined();
      for (const j of f.jobs) {
        const m = measureScene(f.key, j); expect(m, `${f.key} ${j}`).not.toBeNull();
        const act = m!.scene.tools[0]!; expect(rig.nodes[act.on], act.on).toBeDefined(); expect(rig.nodes[`t:${act.tool}`]).toBeDefined();
        expect(m!.scene.tags.length).toBeGreaterThan(0); expect(m!.scene.dur).toBeGreaterThan(3);
      }
    }
  });
  it('zamyka szczęki suwmiarki na łbie, nie obok niego', () => {
    for (const f of FASTENERS.filter((x) => x.drive === 'hex')) {
      const m = measureScene(f.key, f.jobs[0]!)!, act = m.scene.tools.find((a) => a.tool === 'vernier')!, t = act.a + (act.b - act.a) * 0.75; expect(isActive(act, t)).toBe(true);
      rig.apply(evaluate(m.before, m.scene, t)); rig.tools(m.scene.tools, t);
      const gap = rig.nodes.vernierSlide!.position.x, mid = rig.nodes['t:vernier']!.localToWorld(rig.nodes.vernierSlide!.position.clone().multiplyScalar(0.5)), head = rig.point(act.on, act.off);
      expect(gap, f.key).toBeGreaterThan(0.004); expect(gap, f.key).toBeLessThan(0.045); expect(mid.distanceTo(head), f.key).toBeLessThan(0.022);
    }
  });
});
