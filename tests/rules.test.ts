import { describe, expect, it } from 'vitest';
import { appReducer, hydrate, initialState } from '../src/engine/state';
import { bagFor, canFinishModule, discVerdict, stepGate, workableModules } from '../src/engine/rules';
import { MODULES, MODULE_BY_ID } from '../src/data/procedures';
import { parseImport } from '../src/engine/storage';
import { mechanicBrief } from '../src/engine/brief';
import { AT, confirmAllSpecs, confirmSpec, doAll, doStep } from './helpers';

const start = initialState();
const leak = (l: 'left' | 'none' | 'unknown') => appReducer(start, { type: 'FORK_LEAK', leak: l });

describe('kolejność prac', () => {
  it('blokuje nowe klocki przy cieknącej i przy nieznanej ladze', () => {
    for (const l of ['left', 'unknown'] as const) {
      const s = doAll(leak(l), 'pads_front');
      expect(s.progress.pads_front.done).not.toContain('pf-install');
      expect(stepGate(s, MODULE_BY_ID.pads_front, MODULE_BY_ID.pads_front.steps.find((x) => x.id === 'pf-install')!).level).toBe('block');
    }
    expect(doAll(leak('none'), 'pads_front').progress.pads_front.done).toContain('pf-install');
  });
  it('nowy przeciek cofa już założone klocki', () => {
    const s = appReducer(doAll(leak('none'), 'pads_front'), { type: 'FORK_LEAK', leak: 'left' });
    expect(s.progress.pads_front.done).not.toContain('pf-install');
    expect(s.progress.pads_front.done).not.toContain('pf-pump');
  });
  it('korek lagi dopiero po śrubie górnej półki', () => {
    expect(doStep(start, 'forks', 'f-top-cap').progress.forks.done).toEqual([]);
    expect(doAll(leak('left'), 'forks', 'f-damper-bolt').progress.forks.done).toContain('f-top-cap');
  });
  it('nie podnosi przodu bez bramki podparcia', () => {
    const before = doAll(leak('left'), 'forks', 'f-support');
    expect(doStep(before, 'forks', 'f-lift').progress.forks.done).not.toContain('f-lift');
    const partial = appReducer(before, { type: 'CONFIRM', module: 'forks', step: 'f-support', index: 0 });
    expect(appReducer(partial, { type: 'STEP_DONE', module: 'forks', step: 'f-support' }).progress.forks.done).not.toContain('f-support');
    expect(doStep(doStep(before, 'forks', 'f-support'), 'forks', 'f-lift').progress.forks.done).toContain('f-lift');
  });
  it('nie zalewa oleju bez potwierdzonej lepkości i ilości lub poziomu', () => {
    let s = doAll(leak('left'), 'forks');
    expect(s.progress.forks.done).not.toContain('f-oil');
    s = confirmSpec(s, 'fork_oil_viscosity');
    expect(doStep(s, 'forks', 'f-oil').progress.forks.done).not.toContain('f-oil');
    s = doStep(confirmSpec(s, 'fork_oil_air_gap'), 'forks', 'f-oil');
    expect(s.progress.forks.done).toContain('f-oil');
    expect(appReducer(s, { type: 'SPEC_CLEAR', id: 'fork_oil_viscosity' }).progress.forks.done).not.toContain('f-oil');
  });
});

describe('zamykanie modułów', () => {
  it('każdy moduł da się przejść do końca, gdy warunki są spełnione', () => {
    let s = confirmAllSpecs(appReducer(leak('none'), { type: 'PROFILE', patch: { rear: 'disc_confirmed' } }));
    for (const m of MODULES) {
      s = doAll(s, m.id);
      expect(canFinishModule(s, m.id).reasons, m.id).toEqual([]);
      s = appReducer(s, { type: 'MODULE_FINISH', module: m.id, at: AT });
      expect(s.progress[m.id].finishedAt).toBe(AT);
    }
    expect(s.forkServiceDone).toBe(true);
    expect(s.log).toHaveLength(MODULES.length);
  });
  it('wymaga podpompowania klamki i dźwigni nożnej', () => {
    const base = confirmAllSpecs(appReducer(leak('none'), { type: 'PROFILE', patch: { rear: 'disc_confirmed' } }));
    for (const [id, gate] of [['pads_front', 'pf-pump'], ['pads_rear', 'pr-pump'], ['fluid_front', 'ff-final'], ['fluid_rear', 'fr-final']] as const) {
      const s = doAll(base, id, gate);
      expect(canFinishModule(s, id).level).toBe('block');
      expect(appReducer(s, { type: 'MODULE_FINISH', module: id, at: AT }).progress[id].finishedAt).toBeNull();
    }
  });
  it('czerwona flaga blokuje krok i zamknięcie, dopóki jej nie zdejmiesz', () => {
    const s = appReducer(doAll(leak('left'), 'forks', 'f-clip'), { type: 'FLAG_ADD', module: 'forks', step: 'f-chrome', flagId: 'chrome-pits', note: '', at: AT });
    expect(s.progress.forks.done).not.toContain('f-chrome');
    expect(doStep(s, 'forks', 'f-chrome').progress.forks.done).not.toContain('f-chrome');
    expect(doStep(appReducer(s, { type: 'FLAG_CLEAR', id: s.redFlags[0]!.id }), 'forks', 'f-chrome').progress.forks.done).toContain('f-chrome');
  });
});

describe('tylny hamulec', () => {
  it('tarcza włącza, bęben wyłącza 2B i 3B razem z zakupami', () => {
    expect(workableModules('disc_confirmed')).toHaveLength(MODULES.length);
    expect(workableModules('disc_visible_verify_in_daylight')).toHaveLength(MODULES.length);
    expect(workableModules('drum_confirmed')).toEqual(MODULES.map((m) => m.id).filter((id) => !['pads_rear', 'fluid_rear', 'master_rear'].includes(id)));
    const all = MODULES.map((m) => m.id);
    expect(bagFor(all, 'disc_confirmed').map((t) => t.id)).toContain('p-rear-pads');
    expect(bagFor(all, 'drum_confirmed').map((t) => t.id)).not.toContain('p-rear-pads');
  });
  it('bez potwierdzenia w dzień moduł tylny nie da się zamknąć', () => {
    expect(doAll(confirmAllSpecs(start), 'pads_rear').progress.pads_rear.done).not.toContain('pr-confirm');
  });
  it('przestawienie na bęben usuwa moduły z torby', () => {
    const s = appReducer(start, { type: 'PATCH', patch: { selectedModules: ['forks', 'pads_rear', 'fluid_rear'] } });
    expect(appReducer(s, { type: 'PROFILE', patch: { rear: 'drum_confirmed' } }).selectedModules).toEqual(['forks']);
  });
});

describe('import i brief', () => {
  it('import nie omija bramek', () => {
    const s = hydrate({ progress: { forks: { done: ['f-lift', 'f-final'], confirms: {}, finishedAt: AT }, pads_front: { done: ['pf-install'], confirms: {} } } });
    expect(s.progress.forks).toMatchObject({ done: [], finishedAt: null });
    expect(s.progress.pads_front.done).toEqual([]);
  });
  it('zapis i odczyt zachowuje postęp', () => {
    const s = doAll(confirmAllSpecs(leak('left')), 'forks');
    expect(hydrate(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('odrzuca cudzy plik i śmieci, przyjmuje stary zapis „drum”', () => {
    expect(() => parseImport('{"app":"inna"}')).toThrow();
    expect(() => parseImport('to nie json')).toThrow();
    expect(hydrate({ profile: { rear: 'drum' }, specOverrides: { nieznany: { value: '1', source: 'x' } } })).toMatchObject({ profile: { rear: 'drum_confirmed' }, specOverrides: {} });
  });
  it('brief podaje problem, zrobione kroki i brak stopki centralnej', () => {
    const s = appReducer(doAll(leak('left'), 'forks', 'f-damper-bolt'), { type: 'FLAG_ADD', module: 'forks', step: 'f-damper-bolt', flagId: 'damper-spins', note: 'prawa laga', at: AT });
    const text = mechanicBrief(s, s.redFlags[0]!);
    for (const part of ['SB125Ni', 'Śruba kręci się razem z tłumikiem', 'prawa laga', 'Rusz górne korki lag', 'Brak stopki centralnej', 'cieknie lewa', 'części mogą nie być fabryczne']) expect(text).toContain(part);
  });
});

describe('ocena tarczy', () => {
  it.each([['4,1', '3.5', 'ok'], ['3.5', '3,5', 'worn'], ['3.2', '3.5', 'worn'], ['', '3.5', null], ['4', null, null], ['0', '3.5', null]] as const)('%s przy minimum %s → %s', (m, min, out) => {
    expect(discVerdict(m, min)).toBe(out);
  });
});

describe('momenty dokręcania', () => {
  it.each([['forks', 'f-final'], ['pads_front', 'pf-pump'], ['pads_rear', 'pr-pump'], ['chain', 'ch-tight']] as const)('%s: bramka końcowa pyta o potwierdzone momenty', (m, id) => {
    const step = MODULE_BY_ID[m].steps.find((s) => s.id === id)!;
    expect(step.critical).toBe(true);
    expect(step.confirm!.some((c) => c.includes('kluczem dynamometrycznym') && c.includes('potwierdzonego źródła'))).toBe(true);
  });
});
