import type { Axis, BleedMethod } from '../types';

/**
 * Symulator wpadek. Czysta funkcja: ten sam stan + akcja = ten sam wynik.
 * Liczby są umowne (procenty) i służą nauce kolejności, nie są danymi serwisowymi.
 */
export interface SimEvent { id: number; level: 'ok' | 'warn' | 'error'; text: string }

export type SupportPoint = 'none' | 'exhaust' | 'wide_board' | 'engine_block' | 'headstock';
export interface SupportSim { chocked: boolean; cold: boolean; pipeTraced: boolean; point: SupportPoint; second: boolean; lifted: boolean }

export interface ForkSim {
  upperPinchLoose: boolean;
  capCracked: boolean;
  damperBoltCracked: boolean;
  onBench: boolean;
  capOff: boolean;
  film: boolean;
  sealSide: 'spring_down' | 'spring_up';
  sealOn: boolean;
  sealCut: boolean;
  oil: number;
  bubbles: number;
  closed: boolean;
}

export interface CircuitSim {
  method: BleedMethod;
  paintCovered: boolean;
  tool: 'none' | 'ring6' | 'open_end';
  hose: boolean;
  bleeder: 'closed' | 'open';
  lever: 'released' | 'pressed';
  /** 0–100 */
  reservoir: number;
  /** Udział starego płynu w układzie, 0–100 */
  old: number;
  /** Powietrze w układzie, 0–100 */
  air: number;
  pumpAir: boolean;
  nippleWear: number;
  /** Naciśnięcia przy zamkniętym odpowietrzniku od ostatniego otwarcia. */
  firmStrokes: number;
  finished: boolean;
}

export interface SimState {
  support: SupportSim;
  fork: ForkSim;
  front: CircuitSim;
  rear: CircuitSim;
  events: SimEvent[];
  mistakes: number;
}

export type SimAction =
  | { type: 'SUPPORT_SET'; patch: Partial<Pick<SupportSim, 'chocked' | 'cold' | 'pipeTraced' | 'point' | 'second'>> }
  | { type: 'SUPPORT_LIFT' }
  | { type: 'SUPPORT_LOWER' }
  | { type: 'FORK_LOOSEN_UPPER_PINCH' }
  | { type: 'FORK_CRACK_CAP' }
  | { type: 'FORK_CRACK_DAMPER_BOLT' }
  | { type: 'FORK_TO_BENCH' }
  | { type: 'FORK_REMOVE_CAP' }
  | { type: 'FORK_FILM' }
  | { type: 'FORK_FLIP_SEAL' }
  | { type: 'FORK_FIT_SEAL' }
  | { type: 'FORK_POUR' }
  | { type: 'FORK_STROKE' }
  | { type: 'FORK_CLOSE' }
  | { type: 'HYD_METHOD'; axis: Axis; method: BleedMethod }
  | { type: 'HYD_COVER'; axis: Axis }
  | { type: 'HYD_TOOL'; axis: Axis; tool: 'ring6' | 'open_end' }
  | { type: 'HYD_HOSE'; axis: Axis }
  | { type: 'HYD_BLEEDER'; axis: Axis }
  | { type: 'HYD_PRESS'; axis: Axis }
  | { type: 'HYD_RELEASE'; axis: Axis }
  | { type: 'HYD_PULL'; axis: Axis }
  | { type: 'HYD_TOPUP'; axis: Axis }
  | { type: 'HYD_FINISH'; axis: Axis }
  | { type: 'RESET'; part: 'support' | 'fork' | Axis };

const support0: SupportSim = { chocked: false, cold: false, pipeTraced: false, point: 'none', second: false, lifted: false };
const fork0: ForkSim = {
  upperPinchLoose: false, capCracked: false, damperBoltCracked: false, onBench: false, capOff: false,
  film: false, sealSide: 'spring_up', sealOn: false, sealCut: false, oil: 0, bubbles: 0, closed: false,
};
const circuit0: CircuitSim = {
  method: 'classic', paintCovered: false, tool: 'none', hose: false, bleeder: 'closed', lever: 'released',
  reservoir: 100, old: 100, air: 24, pumpAir: false, nippleWear: 0, firmStrokes: 0, finished: false,
};
export const initialSim: SimState = { support: support0, fork: fork0, front: circuit0, rear: circuit0, events: [], mistakes: 0 };

export const LOW_MARK = 30;
const STROKE_COST = 14;

export type LeverFeel = 'soft' | 'spongy' | 'firm';
export function leverFeel(c: CircuitSim): LeverFeel {
  if (c.pumpAir || c.air > 40) return 'soft';
  return c.air > 0 || c.firmStrokes < 3 ? 'spongy' : 'firm';
}

export function supportProblems(s: SupportSim): string[] {
  const out: string[] = [];
  if (!s.chocked) out.push('Tylne koło nie jest zablokowane klinami.');
  if (!s.cold) out.push('Nie wiadomo, czy wydech jest zimny.');
  if (!s.pipeTraced && s.point !== 'headstock') out.push('Rura pod silnikiem nie jest rozpoznana.');
  if (s.point === 'none') out.push('Nie wybrano punktu podparcia.');
  if (s.point === 'exhaust') out.push('Podpora opiera się na rurze wydechu.');
  if (s.point === 'wide_board') out.push('Szeroka deska opiera się na rurze, bo rura wisi niżej niż silnik.');
  if (!s.second) out.push('Brakuje drugiej podpory. Motocykl nie ma stopki centralnej.');
  return out;
}

export function circuitProblems(c: CircuitSim): string[] {
  const out: string[] = [];
  if (c.bleeder === 'open') out.push('Odpowietrznik jest otwarty.');
  if (c.pumpAir) out.push('W pompie jest powietrze.');
  if (c.air > 0) out.push('W układzie zostało powietrze.');
  if (c.old > 0) out.push('W układzie zostało trochę starego płynu.');
  if (c.reservoir < LOW_MARK) out.push('Poziom w zbiorniczku jest za niski.');
  if (c.firmStrokes < 3) out.push('Podpompuj przy zamkniętym odpowietrzniku, aż opór będzie twardy.');
  return out;
}

export function simulatorReducer(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    case 'RESET': {
      const fresh = action.part === 'support' ? support0 : action.part === 'fork' ? fork0 : circuit0;
      return { ...state, [action.part]: fresh, events: [], mistakes: 0 };
    }
    case 'SUPPORT_SET':
      if (state.support.lifted) return log(state, 'warn', 'Najpierw opuść motocykl, potem zmieniaj podparcie.');
      return { ...state, support: { ...state.support, ...action.patch } };
    case 'SUPPORT_LOWER':
      return log({ ...state, support: { ...state.support, lifted: false } }, 'ok', 'Motocykl stoi na kole.');
    case 'SUPPORT_LIFT': {
      const problems = supportProblems(state.support);
      if (problems.length) return problems.reduce((s, p, i) => log(s, 'error', p, i === 0), state);
      return log({ ...state, support: { ...state.support, lifted: true } }, 'ok', 'Przód w górze, stoi pewnie.');
    }
    default:
      return action.type.startsWith('FORK_') ? forkReducer(state, action) : hydraulicReducer(state, action as HydAction);
  }
}

function forkReducer(state: SimState, action: SimAction): SimState {
  const f = state.fork;
  const set = (patch: Partial<ForkSim>) => ({ ...state, fork: { ...f, ...patch } });
  switch (action.type) {
    case 'FORK_LOOSEN_UPPER_PINCH':
      return log(set({ upperPinchLoose: true }), 'ok', 'Górna półka puściła. Dolna nadal trzyma lagę.');
    case 'FORK_CRACK_CAP':
      if (!f.upperPinchLoose) return log(state, 'error', 'Korek ani drgnie. Górna półka zaciska gwint. Poluzuj najpierw jej śrubę.', true);
      if (f.onBench) return log(state, 'error', 'Laga obraca się w rękach. Korek trzeba było ruszyć, gdy trzymała ją dolna półka.', true);
      return log(set({ capCracked: true }), 'ok', 'Korek ruszony o ćwierć obrotu.');
    case 'FORK_CRACK_DAMPER_BOLT':
      if (f.capOff) return log(state, 'error', 'Tłumik kręci się w kółko, bo sprężyna już go nie dociska.', true);
      return log(set({ damperBoltCracked: true }), 'ok', 'Dolna śruba ruszona. Sprężyna przytrzymała tłumik.');
    case 'FORK_TO_BENCH':
      if (!state.support.lifted) return log(state, 'error', 'Przód nie jest podparty. Bez tego nie wyjmiesz lag.', true);
      return log(set({ onBench: true }), f.capCracked ? 'ok' : 'warn', f.capCracked ? 'Laga leży na czystym stole.' : 'Laga jest na stole, ale korek nie został wcześniej ruszony.');
    case 'FORK_REMOVE_CAP':
      if (!f.onBench) return log(state, 'error', 'Korek wykręca się dopiero na stole. Teraz sprężyna by go wystrzeliła.', true);
      if (!f.capCracked) return log(state, 'error', 'Korek trzyma, a laga się obraca. Trzeba wrócić z nią do półek.', true);
      if (!f.damperBoltCracked) return log(set({ capOff: true }), 'warn', 'Korek zdjęty, ale dolna śruba nie była ruszona. Tłumik może się teraz obracać.');
      return log(set({ capOff: true }), 'ok', 'Korek zdjęty pod naciskiem dłoni.');
    case 'FORK_FILM':
      return log(set({ film: !f.film }), 'ok', f.film ? 'Folia zdjęta.' : 'Folia zakrywa ostrą krawędź rury.');
    case 'FORK_FLIP_SEAL':
      if (f.sealOn) return log(state, 'warn', 'Uszczelniacz jest już osadzony.');
      return set({ sealSide: f.sealSide === 'spring_down' ? 'spring_up' : 'spring_down' });
    case 'FORK_FIT_SEAL':
      if (!f.capOff) return log(state, 'error', 'Laga nie jest rozebrana.', true);
      if (!f.film) return log(set({ sealOn: true, sealCut: true }), 'error', 'Krawędź rowka nacięła wargę. Ten uszczelniacz jest do wyrzucenia.', true);
      if (f.sealSide !== 'spring_down') return log(set({ sealOn: true, sealCut: true }), 'error', 'Uszczelniacz jest odwrócony. Strona ze sprężynką ma patrzeć w dół, do oleju.', true);
      return log(set({ sealOn: true, sealCut: false }), 'ok', 'Uszczelniacz siedzi równo, właściwą stroną.');
    case 'FORK_POUR':
      if (!f.sealOn || f.sealCut) return log(state, 'error', f.sealCut ? 'Olej wycieka przez uszkodzony uszczelniacz. Zacznij z nowym.' : 'Bez uszczelniacza olej wyleci górą goleni.', true);
      return log(set({ oil: Math.min(120, f.oil + 25), bubbles: 100 }), f.oil + 25 > 100 ? 'warn' : 'ok', f.oil + 25 > 100 ? 'Za dużo oleju. Poduszka powietrzna jest za mała i ciśnienie wypchnie uszczelniacz.' : 'Olej wlany. W środku są pęcherzyki.');
    case 'FORK_STROKE':
      if (f.oil === 0) return log(state, 'warn', 'W ladze nie ma oleju.');
      return log(set({ bubbles: Math.max(0, f.bubbles - 34) }), 'ok', f.bubbles - 34 <= 0 ? 'Opór jest równy, pęcherzyki zniknęły.' : 'Pęcherzyki jeszcze wychodzą.');
    case 'FORK_CLOSE':
      if (f.oil < 100 || f.oil > 100) return log(state, 'error', f.oil < 100 ? 'Poziom oleju jest za niski.' : 'Oleju jest za dużo. Odessij nadmiar, zacznij od nowa.', true);
      if (f.bubbles > 0) return log(state, 'error', 'Poziom nie jest prawdziwy, dopóki w oleju jest powietrze.', true);
      return log(set({ closed: true }), 'ok', 'Laga złożona. Teraz druga, identycznie.');
    default:
      return state;
  }
}

type HydAction = Extract<SimAction, { axis: Axis }>;

function hydraulicReducer(state: SimState, action: HydAction): SimState {
  const axis = action.axis;
  const c = state[axis];
  const lever = axis === 'front' ? 'Klamka' : 'Dźwignia';
  const leverAcc = axis === 'front' ? 'klamkę' : 'dźwignię';
  const set = (patch: Partial<CircuitSim>): SimState => ({ ...state, [axis]: { ...c, finished: false, ...patch } });

  switch (action.type) {
    case 'HYD_METHOD':
      return set({ method: action.method, bleeder: 'closed', lever: 'released' });
    case 'HYD_COVER':
      return log(set({ paintCovered: true }), 'ok', 'Lakier przykryty, woda pod ręką.');
    case 'HYD_TOOL':
      if (action.tool === 'open_end') {
        return log(set({ tool: 'open_end' }), 'warn', 'Płaski klucz łapie tylko dwie krawędzie i łatwo obrabia odpowietrznik.');
      }
      return log(set({ tool: 'ring6' }), 'ok', 'Klucz oczkowy 6-kątny trzyma wszystkie krawędzie.');
    case 'HYD_HOSE':
      return log(set({ hose: !c.hose }), 'ok', c.hose ? 'Wężyk zdjęty.' : 'Wężyk założony, koniec zanurzony w płynie.');
    case 'HYD_BLEEDER': {
      if (c.bleeder === 'open') return log(set({ bleeder: 'closed' }), 'ok', 'Odpowietrznik zamknięty.');
      if (!c.paintCovered) return log(state, 'error', 'Najpierw osłoń lakier. Płyn zniszczy żółty zbiornik.', true);
      if (c.tool === 'none') return log(state, 'error', 'Nie masz klucza na odpowietrzniku.', true);
      if (c.nippleWear >= 2) return log(state, 'error', 'Odpowietrznik jest obrobiony. To już robota dla warsztatu.', true);
      if (c.tool === 'open_end') {
        const wear = c.nippleWear + 1;
        return log(set({ nippleWear: wear }), 'error', wear >= 2 ? 'Krawędzie są zerwane. Odpowietrznika już nie odkręcisz.' : 'Klucz się omsknął i zaokrąglił krawędzie. Weź oczkowy 6-kątny.', true);
      }
      if (!c.hose) return log(set({ bleeder: 'open', firmStrokes: 0, air: clamp(c.air + 15) }), 'error', 'Bez zanurzonego wężyka układ zasysa powietrze, a płyn leci na zacisk.', true);
      const next = set({ bleeder: 'open', firmStrokes: 0 });
      // Klasycznie: klamka już wciśnięta, więc otwarcie wypycha porcję płynu.
      return c.lever === 'pressed' ? pushFluid(next, axis) : log(next, 'ok', 'Odpowietrznik otwarty o ćwierć obrotu.');
    }
    case 'HYD_PRESS': {
      if (c.lever === 'pressed') return state;
      if (c.bleeder === 'open') return pushFluid(set({ lever: 'pressed' }), axis);
      const firm = set({ lever: 'pressed', firmStrokes: c.firmStrokes + 1 });
      const feel = leverFeel(firm[axis]);
      return log(firm, feel === 'firm' ? 'ok' : 'warn', feel === 'firm' ? `${lever} twarda.` : feel === 'soft' ? `${lever} wpada. W układzie jest dużo powietrza.` : `${lever} sprężynuje. Pompuj dalej albo odpowietrzaj.`);
    }
    case 'HYD_RELEASE': {
      if (c.lever === 'released') return state;
      if (c.bleeder === 'open' && c.method !== 'check_valve') {
        return log(set({ lever: 'released', air: clamp(c.air + 30) }), 'error', `${lever} puszczona przy otwartym odpowietrzniku. Układ zassał powietrze.`, true);
      }
      return set({ lever: 'released' });
    }
    case 'HYD_PULL':
      if (c.method !== 'syringe') return state;
      if (c.bleeder !== 'open') return log(state, 'warn', 'Strzykawka stawia opór. Odpowietrznik jest zamknięty.');
      return pushFluid(state, axis);
    case 'HYD_TOPUP':
      return log(set({ reservoir: 100 }), c.pumpAir ? 'warn' : 'ok', c.pumpAir ? 'Zbiorniczek pełny, ale pompa jest zapowietrzona. Odpowietrzasz od nowa.' : 'Dolano świeżego płynu.');
    case 'HYD_FINISH': {
      const problems = circuitProblems(c);
      if (problems.length) return problems.reduce((s, p, i) => log(s, 'error', p, i === 0), state);
      return log(set({ finished: true }), 'ok', `Układ gotowy. Uciśnij ${leverAcc} jeszcze raz przed jazdą.`);
    }
  }
}

function pushFluid(state: SimState, axis: Axis): SimState {
  const c = state[axis];
  const reservoir = Math.max(0, c.reservoir - STROKE_COST);
  if (reservoir === 0) {
    return log({ ...state, [axis]: { ...c, reservoir, air: 100, pumpAir: true, firmStrokes: 0, finished: false } }, 'error',
      'Zbiorniczek jest pusty. Pompa zassała powietrze i zaczynasz od nowa.', true);
  }
  const air = clamp(c.air - 12);
  const next = { ...c, reservoir, old: clamp(c.old - 12), air, pumpAir: c.pumpAir && air > 0, firmStrokes: 0, finished: false };
  const low = reservoir < LOW_MARK;
  return log({ ...state, [axis]: next }, low ? 'warn' : 'ok',
    low ? 'Mało płynu w zbiorniczku. Dolej teraz.' : air > 0 ? 'W wężyku widać pęcherzyki.' : next.old > 0 ? 'Płyn bez pęcherzyków, ale jeszcze ciemny.' : 'Płynie jasny, czysty płyn.');
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

function log(state: SimState, level: SimEvent['level'], text: string, mistake = false): SimState {
  const id = (state.events[0]?.id ?? 0) + 1;
  return { ...state, events: [{ id, level, text }, ...state.events].slice(0, 12), mistakes: state.mistakes + (mistake ? 1 : 0) };
}
