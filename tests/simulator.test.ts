import { describe, expect, it } from 'vitest';
import { initialSim, leverFeel, simulatorReducer, type SimAction, type SimState } from '../src/engine/simulatorReducer';

const run = (actions: SimAction[], s: SimState = initialSim) => actions.reduce(simulatorReducer, s);
const safeSupport: SimAction[] = [
  { type: 'SUPPORT_SET', patch: { chocked: true, cold: true, pipeTraced: true, second: true, point: 'engine_block' } },
  { type: 'SUPPORT_LIFT' },
];
const ready: SimAction[] = [{ type: 'HYD_COVER', axis: 'front' }, { type: 'HYD_TOOL', axis: 'front', tool: 'ring6' }, { type: 'HYD_HOSE', axis: 'front' }];
const cycle: SimAction[] = [
  { type: 'HYD_PRESS', axis: 'front' }, { type: 'HYD_BLEEDER', axis: 'front' }, { type: 'HYD_BLEEDER', axis: 'front' }, { type: 'HYD_RELEASE', axis: 'front' },
];

describe('podparcie przodu', () => {
  it('nie podnosi na rurze wydechu ani na szerokiej desce', () => {
    for (const point of ['exhaust', 'wide_board', 'none'] as const) {
      const s = run([{ type: 'SUPPORT_SET', patch: { chocked: true, cold: true, pipeTraced: true, second: true, point } }, { type: 'SUPPORT_LIFT' }]);
      expect(s.support.lifted, point).toBe(false);
      expect(s.events[0]!.level).toBe('error');
    }
  });
  it('wymaga drugiej podpory (brak stopki centralnej), klinów, zimnego wydechu i rozpoznanej rury', () => {
    for (const k of ['second', 'chocked', 'cold', 'pipeTraced'] as const) {
      const s = run([safeSupport[0]!, { type: 'SUPPORT_SET', patch: { [k]: false } }, { type: 'SUPPORT_LIFT' }]);
      expect(s.support.lifted, k).toBe(false);
    }
  });
  it('podnosi przy komplecie warunków', () => expect(run(safeSupport).support.lifted).toBe(true));
  it('nie wyjmuje lag bez podparcia', () => expect(run([{ type: 'FORK_TO_BENCH' }]).fork.onBench).toBe(false));
});

describe('laga', () => {
  it('korek nie rusza przed śrubą górnej półki', () => {
    const s = run([{ type: 'FORK_CRACK_CAP' }]);
    expect(s.fork.capCracked).toBe(false);
    expect(s.mistakes).toBe(1);
    expect(run([{ type: 'FORK_LOOSEN_UPPER_PINCH' }, { type: 'FORK_CRACK_CAP' }]).fork.capCracked).toBe(true);
  });
  const open: SimAction[] = [{ type: 'FORK_LOOSEN_UPPER_PINCH' }, { type: 'FORK_CRACK_CAP' }, { type: 'FORK_CRACK_DAMPER_BOLT' }, ...safeSupport, { type: 'FORK_TO_BENCH' }, { type: 'FORK_REMOVE_CAP' }];
  it('tłumik kręci się, gdy sprężyna jest już wyjęta', () => {
    const late = run([{ type: 'FORK_LOOSEN_UPPER_PINCH' }, { type: 'FORK_CRACK_CAP' }, ...safeSupport, { type: 'FORK_TO_BENCH' }, { type: 'FORK_REMOVE_CAP' }, { type: 'FORK_CRACK_DAMPER_BOLT' }]);
    expect(late.fork.damperBoltCracked).toBe(false);
  });
  it('brak folii i odwrócony uszczelniacz niszczą uszczelniacz', () => {
    expect(run([...open, { type: 'FORK_FLIP_SEAL' }, { type: 'FORK_FIT_SEAL' }]).fork.sealCut).toBe(true);
    expect(run([...open, { type: 'FORK_FILM' }, { type: 'FORK_FIT_SEAL' }]).fork.sealCut).toBe(true);
    expect(run([...open, { type: 'FORK_FILM' }, { type: 'FORK_FLIP_SEAL' }, { type: 'FORK_FIT_SEAL' }]).fork.sealCut).toBe(false);
  });
  it('zamyka lagę tylko przy właściwym poziomie i bez pęcherzyków', () => {
    const sealed = run([...open, { type: 'FORK_FILM' }, { type: 'FORK_FLIP_SEAL' }, { type: 'FORK_FIT_SEAL' }]);
    const pour = Array<SimAction>(4).fill({ type: 'FORK_POUR' });
    const stroke = Array<SimAction>(3).fill({ type: 'FORK_STROKE' });
    expect(run([...pour, { type: 'FORK_CLOSE' }], sealed).fork.closed).toBe(false);
    expect(run([...pour, { type: 'FORK_POUR' }, ...stroke, { type: 'FORK_CLOSE' }], sealed).fork.closed).toBe(false);
    expect(run([...pour, ...stroke, { type: 'FORK_CLOSE' }], sealed).fork.closed).toBe(true);
  });
});

describe('hydraulika', () => {
  it('puszczenie klamki przy otwartym odpowietrzniku zapowietrza układ', () => {
    const open = run([...ready, ...cycle.slice(0, 2)]);
    const after = run([{ type: 'HYD_RELEASE', axis: 'front' }], open);
    expect(after.front.air).toBeGreaterThan(open.front.air);
    expect(after.mistakes).toBe(1);
  });
  it('zaworek zwrotny wybacza puszczenie klamki', () => {
    const s = run([{ type: 'HYD_METHOD', axis: 'front', method: 'check_valve' }, ...ready, { type: 'HYD_BLEEDER', axis: 'front' }, { type: 'HYD_PRESS', axis: 'front' }]);
    expect(run([{ type: 'HYD_RELEASE', axis: 'front' }], s).front.air).toBe(s.front.air);
  });
  it('pusty zbiorniczek zapowietrza pompę i sama dolewka tego nie naprawia', () => {
    const dry = run([...ready, ...Array(8).fill(cycle).flat()]);
    expect(dry.front).toMatchObject({ pumpAir: true, air: 100, reservoir: 0 });
    expect(run([{ type: 'HYD_TOPUP', axis: 'front' }], dry).front.pumpAir).toBe(true);
  });
  it('płaski klucz obrabia odpowietrznik i go nie otwiera', () => {
    const s = run([ready[0]!, { type: 'HYD_TOOL', axis: 'front', tool: 'open_end' }, ready[2]!, { type: 'HYD_BLEEDER', axis: 'front' }]);
    expect(s.front.bleeder).toBe('closed');
    expect(s.front.nippleWear).toBe(1);
  });
  it('bez osłony lakieru odpowietrznik zostaje zamknięty', () => {
    expect(run([...ready.slice(1), { type: 'HYD_BLEEDER', axis: 'front' }]).front.bleeder).toBe('closed');
  });
  it('kończy dopiero z czystym płynem i twardą klamką', () => {
    let s = run(ready);
    for (let i = 0; i < 9; i++) s = run([...cycle, { type: 'HYD_TOPUP', axis: 'front' }], s);
    expect(s.front).toMatchObject({ old: 0, air: 0 });
    expect(run([{ type: 'HYD_FINISH', axis: 'front' }], s).front.finished).toBe(false);
    const pump = Array(3).fill([{ type: 'HYD_PRESS', axis: 'front' }, { type: 'HYD_RELEASE', axis: 'front' }]).flat() as SimAction[];
    const firm = run([...pump, { type: 'HYD_FINISH', axis: 'front' }], s);
    expect(leverFeel(firm.front)).toBe('firm');
    expect(firm.front.finished).toBe(true);
  });
  it('przód i tył to osobne układy', () => {
    expect(run([...ready, ...cycle]).rear).toEqual(initialSim.rear);
  });
});
