import template from '../../starter-data/my-bike.template.json';
import type { AppState, Component, ForkLeak, Measurement, ModuleId, ModuleProgress, Origin, RearBrake, ToolSizeKey } from '../types';
import { cleanAnswers, PHOTO_ANSWERS, variantFromCode, VARIANTS } from '../data/variants';
import { MEASUREMENTS } from '../data/measurements';
import { SIZE_KEYS } from '../data/fasteners';
import { MODULE_BY_ID, MODULES } from '../data/procedures';
import { COMPONENT_LABELS, SPEC_BY_ID } from '../data/specs';
import { cleanAddons, toggleAddon } from './addons';
import { confirmsComplete, dependentSteps, stepGate, canFinishModule, workableModules } from './rules';

const MODULE_IDS = MODULES.map((m) => m.id);
const emptyProgress = (): ModuleProgress => ({ done: [], confirms: {}, finishedAt: null });
const REAR: RearBrake[] = ['disc_visible_verify_in_daylight', 'disc_confirmed', 'drum_confirmed'];
const COMPONENTS = Object.keys(COMPONENT_LABELS) as Component[];
const LEAK: ForkLeak[] = ['unknown', 'none', 'left', 'right', 'both'];

export function initialState(): AppState {
  const tm = template.measurements as Record<string, { value: string | number | null; note: string | null }>;
  const parts = template.selectedPartsForCurrentJob;
  return {
    schemaVersion: 1,
    profile: {
      oemModelCode: template.bike.oemModelCode ?? '',
      vin: template.bike.vin ?? '',
      fuelSystem: 'UNVERIFIED',
      odometerKm: '',
      exhaustBrand: '',
      rear: template.bike.brakesLayout.rear as RearBrake,
      frontLiftingMethod: '',
      origin: Object.fromEntries(COMPONENTS.map((c) => [c, 'unknown'])) as Record<Component, Origin>,
      changesNote: '',
      variant: variantFromCode(template.bike.oemModelCode ?? ''),
      traits: cleanAnswers(PHOTO_ANSWERS),
      parts: {
        forkOilSealBrandAndCode: parts.forkOilSealBrandAndCode ?? '',
        forkDustSealBrandAndCode: parts.forkDustSealBrandAndCode ?? '',
        forkOilBrandAndViscosity: parts.forkOilBrandAndViscosity ?? '',
        frontBrakePadsBrandAndCode: parts.frontBrakePadsBrandAndCode ?? '',
        rearBrakePadsBrandAndCode: parts.rearBrakePadsBrandAndCode ?? '',
        brakeFluidBrand: '',
      },
    },
    forkLeak: 'unknown',
    forkServiceDone: false,
    bleedMethod: 'classic',
    specOverrides: {},
    measurements: Object.fromEntries(MEASUREMENTS.map((m): [string, Measurement] => {
      const v = tm[m.id]?.value;
      return [m.id, { value: v == null ? null : String(v), status: v == null ? 'UNVERIFIED' : 'USER_MEASURED', note: null }];
    })),
    toolSizes: { ...Object.fromEntries(SIZE_KEYS.map((k) => [k, null])), ...template.confirmedToolSizes } as Record<ToolSizeKey, string | null>,
    progress: Object.fromEntries(MODULE_IDS.map((id) => [id, emptyProgress()])) as Record<ModuleId, ModuleProgress>,
    selectedModules: ['forks', 'pads_front', 'fluid_front'],
    packed: [],
    redFlags: [],
    log: [],
    scores: {},
    lastStep: {},
    addons: [],
  };
}

/** Cofa zamknięte kroki, których warunki przestały być spełnione (np. usunięta wartość, nowy przeciek). */
export function revalidate(state: AppState): AppState {
  let next = state;
  for (const mod of MODULES) {
    for (const step of mod.steps) {
      if (next.progress[mod.id].done.includes(step.id) && stepGate(next, mod, step).level === 'block') {
        next = appReducer(next, { type: 'STEP_UNDO', module: mod.id, step: step.id });
      }
    }
  }
  return next;
}

export type AppAction =
  | { type: 'PATCH'; patch: Partial<Pick<AppState, 'bleedMethod' | 'selectedModules' | 'packed'>> }
  | { type: 'PROFILE'; patch: Partial<AppState['profile']> }
  | { type: 'FORK_LEAK'; leak: ForkLeak }
  | { type: 'SPEC'; id: string; value: string; source: string; at: string }
  | { type: 'SPEC_CLEAR'; id: string }
  | { type: 'MEASURE'; id: string; value: string }
  | { type: 'TOOL_SIZE'; key: ToolSizeKey; value: string }
  | { type: 'CONFIRM'; module: ModuleId; step: string; index: number }
  | { type: 'STEP_DONE'; module: ModuleId; step: string }
  | { type: 'STEP_UNDO'; module: ModuleId; step: string }
  | { type: 'MODULE_FINISH'; module: ModuleId; at: string }
  | { type: 'MODULE_RESET'; module: ModuleId }
  | { type: 'FLAG_ADD'; module: ModuleId; step: string; flagId: string; note: string; at: string }
  | { type: 'FLAG_CLEAR'; id: string }
  | { type: 'LOG_ADD'; title: string; note: string; at: string }
  | { type: 'LOG_DELETE'; id: string }
  | { type: 'SCORE'; module: ModuleId; score: number; total: number; at: string }
  | { type: 'LOOK'; module: ModuleId; step: string }
  | { type: 'ADDON'; id: string }
  | { type: 'ADDONS_CLEAR' }
  | { type: 'REPLACE'; state: AppState };

export function appReducer(state: AppState, a: AppAction): AppState {
  const setProgress = (id: ModuleId, p: Partial<ModuleProgress>): AppState => ({
    ...state, progress: { ...state.progress, [id]: { ...state.progress[id], ...p } },
  });
  switch (a.type) {
    case 'REPLACE': return a.state;
    case 'LOOK': return state.lastStep[a.module] === a.step ? state : { ...state, lastStep: { ...state.lastStep, [a.module]: a.step } };
    case 'ADDON': return { ...state, addons: toggleAddon(state.addons, a.id) };
    case 'ADDONS_CLEAR': return { ...state, addons: [] };
    case 'PATCH': return { ...state, ...a.patch };
    case 'PROFILE': {
      const next = { ...state, profile: { ...state.profile, ...a.patch } };
      if (!a.patch.rear) return a.patch.origin ? revalidate(next) : next;
      next.selectedModules = next.selectedModules.filter((m) => workableModules(a.patch.rear!).includes(m));
      return revalidate(next);
    }
    case 'FORK_LEAK': {
      // Nowy przeciek unieważnia wcześniejszą naprawę.
      const leaking = a.leak !== 'none' && a.leak !== 'unknown';
      return revalidate({ ...state, forkLeak: a.leak, forkServiceDone: leaking ? false : state.forkServiceDone });
    }
    case 'SPEC': {
      if (!SPEC_BY_ID[a.id] || !a.value.trim() || !a.source.trim()) return state;
      return { ...state, specOverrides: { ...state.specOverrides, [a.id]: { value: a.value.trim(), source: a.source.trim(), at: a.at } } };
    }
    case 'SPEC_CLEAR': {
      const { [a.id]: _gone, ...rest } = state.specOverrides;
      return revalidate({ ...state, specOverrides: rest });
    }
    case 'MEASURE': {
      const v = a.value.trim();
      return { ...state, measurements: { ...state.measurements, [a.id]: { value: v || null, status: v ? 'USER_MEASURED' : 'UNVERIFIED', note: null } } };
    }
    case 'TOOL_SIZE': return { ...state, toolSizes: { ...state.toolSizes, [a.key]: a.value.trim() || null } };
    case 'CONFIRM': {
      const p = state.progress[a.module];
      const cur = p.confirms[a.step] ?? [];
      const next = cur.includes(a.index) ? cur.filter((i) => i !== a.index) : [...cur, a.index];
      const after = setProgress(a.module, { confirms: { ...p.confirms, [a.step]: next } });
      // Odznaczenie punktu cofa zamknięty krok i wszystko, co od niego zależy.
      const step = MODULE_BY_ID[a.module].steps.find((s) => s.id === a.step);
      return step && p.done.includes(a.step) && !confirmsComplete(step, after.progress[a.module])
        ? appReducer(after, { type: 'STEP_UNDO', module: a.module, step: a.step }) : after;
    }
    case 'STEP_DONE': {
      const mod = MODULE_BY_ID[a.module];
      const step = mod.steps.find((s) => s.id === a.step);
      if (!step || state.progress[a.module].done.includes(a.step) || stepGate(state, mod, step).level === 'block') return state;
      return setProgress(a.module, { done: [...state.progress[a.module].done, a.step] });
    }
    case 'STEP_UNDO': {
      const drop = new Set(dependentSteps(MODULE_BY_ID[a.module], a.step));
      const p = state.progress[a.module];
      return setProgress(a.module, { done: p.done.filter((s) => !drop.has(s)), finishedAt: null });
    }
    case 'MODULE_FINISH': {
      if (canFinishModule(state, a.module).level === 'block') return state;
      const next = setProgress(a.module, { finishedAt: a.at });
      const logged = appReducer(next, { type: 'LOG_ADD', title: MODULE_BY_ID[a.module].title, note: 'Procedura zamknięta, wszystkie bramki odhaczone.', at: a.at });
      return a.module === 'forks' ? { ...logged, forkLeak: 'none', forkServiceDone: true } : logged;
    }
    case 'MODULE_RESET': return setProgress(a.module, emptyProgress());
    case 'FLAG_ADD': {
      const def = MODULE_BY_ID[a.module].steps.find((s) => s.id === a.step)?.redFlags?.find((f) => f.id === a.flagId);
      if (!def) return state;
      const id = `${a.module}:${a.step}:${a.flagId}`;
      const entry = { id, moduleId: a.module, stepId: a.step, label: def.label, action: def.action, note: a.note, at: a.at };
      const undone = appReducer(state, { type: 'STEP_UNDO', module: a.module, step: a.step });
      return { ...undone, redFlags: [entry, ...state.redFlags.filter((f) => f.id !== id)] };
    }
    case 'FLAG_CLEAR': return { ...state, redFlags: state.redFlags.filter((f) => f.id !== a.id) };
    case 'LOG_ADD':
      return { ...state, log: [{ id: `${a.at}-${state.log.length}`, at: a.at, title: a.title, note: a.note, odometerKm: state.profile.odometerKm }, ...state.log] };
    case 'LOG_DELETE': return { ...state, log: state.log.filter((l) => l.id !== a.id) };
    case 'SCORE': {
      const prev = state.scores[a.module];
      return prev && prev.best >= a.score && prev.total === a.total ? state
        : { ...state, scores: { ...state.scores, [a.module]: { best: a.score, total: a.total, at: a.at } } };
    }
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Składa bezpieczny stan z danych z dysku lub importu. Nieznane pola odrzuca, braki uzupełnia. */
export function hydrate(raw: unknown): AppState {
  const base = initialState();
  if (!isObj(raw)) return base;
  const p = isObj(raw.profile) ? raw.profile : {};
  const parts = isObj(p.parts) ? p.parts : {};
  const rear = p.rear === 'drum' ? 'drum_confirmed' : p.rear;
  const profile: AppState['profile'] = {
    oemModelCode: str(p.oemModelCode), vin: str(p.vin),
    fuelSystem: p.fuelSystem === 'EFI' || p.fuelSystem === 'CARBURETOR' ? p.fuelSystem : 'UNVERIFIED',
    odometerKm: str(p.odometerKm), exhaustBrand: str(p.exhaustBrand), frontLiftingMethod: str(p.frontLiftingMethod),
    rear: REAR.includes(rear as RearBrake) ? (rear as RearBrake) : base.profile.rear,
    changesNote: str(p.changesNote),
    variant: VARIANTS.find((v) => v.id === p.variant)?.id ?? null,
    traits: isObj(p.traits) ? cleanAnswers(p.traits) : base.profile.traits,
    origin: Object.fromEntries(COMPONENTS.map((c) => {
      const o = isObj(p.origin) ? p.origin[c] : null;
      return [c, o === 'original' || o === 'changed' ? o : 'unknown'];
    })) as Record<Component, Origin>,
    parts: Object.fromEntries(Object.keys(base.profile.parts).map((k) => [k, str(parts[k])])) as AppState['profile']['parts'],
  };

  const specOverrides: AppState['specOverrides'] = {};
  for (const [id, o] of Object.entries(isObj(raw.specOverrides) ? raw.specOverrides : {})) {
    if (SPEC_BY_ID[id] && isObj(o) && str(o.value).trim() && str(o.source).trim()) specOverrides[id] = { value: str(o.value), source: str(o.source), at: str(o.at) };
  }
  const measurements = { ...base.measurements };
  for (const [id, m] of Object.entries(isObj(raw.measurements) ? raw.measurements : {})) {
    if (measurements[id] && isObj(m) && str(m.value).trim()) measurements[id] = { value: str(m.value), status: 'USER_MEASURED', note: null };
  }
  const toolSizes = { ...base.toolSizes };
  for (const [k, v] of Object.entries(isObj(raw.toolSizes) ? raw.toolSizes : {})) {
    if (k in toolSizes) toolSizes[k as ToolSizeKey] = str(v).trim() || null;
  }
  const progress = { ...base.progress };
  const rawProgress = isObj(raw.progress) ? raw.progress : {};
  for (const id of MODULE_IDS) {
    const rp = rawProgress[id];
    if (!isObj(rp)) continue;
    const steps = MODULE_BY_ID[id].steps;
    const confirms: Record<string, number[]> = {};
    for (const s of steps) {
      const c = isObj(rp.confirms) ? rp.confirms[s.id] : undefined;
      if (Array.isArray(c)) confirms[s.id] = c.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < (s.confirm?.length ?? 0));
    }
    const done = [...new Set(list(rp.done))].filter((d) => steps.some((s) => s.id === d));
    progress[id] = { done, confirms, finishedAt: done.length === steps.length ? str(rp.finishedAt) || null : null };
  }
  const redFlags = (Array.isArray(raw.redFlags) ? raw.redFlags : []).filter(isObj)
    .filter((f) => MODULE_IDS.includes(f.moduleId as ModuleId) && str(f.id) && str(f.label))
    .map((f) => ({ id: str(f.id), moduleId: f.moduleId as ModuleId, stepId: str(f.stepId), label: str(f.label), action: str(f.action), note: str(f.note), at: str(f.at) }));
  const log = (Array.isArray(raw.log) ? raw.log : []).filter(isObj).filter((l) => str(l.id) && str(l.title))
    .map((l) => ({ id: str(l.id), at: str(l.at), title: str(l.title), odometerKm: str(l.odometerKm), note: str(l.note) }));
  const scores: AppState['scores'] = {};
  for (const id of MODULE_IDS) {
    const s = isObj(raw.scores) ? raw.scores[id] : undefined;
    if (isObj(s) && typeof s.best === 'number' && typeof s.total === 'number') scores[id] = { best: s.best, total: s.total, at: str(s.at) };
  }
  const lastStep: AppState['lastStep'] = {};
  for (const id of MODULE_IDS) { const s = isObj(raw.lastStep) ? raw.lastStep[id] : undefined; if (typeof s === 'string' && MODULE_BY_ID[id].steps.some((x) => x.id === s)) lastStep[id] = s; }
  const forkLeak = LEAK.includes(raw.forkLeak as ForkLeak) ? (raw.forkLeak as ForkLeak) : 'unknown';
  // Import nie może obejść bramek: każdy zamknięty krok przechodzi te same reguły co na żywo.
  return revalidate({
    schemaVersion: 1, profile, forkLeak,
    forkServiceDone: raw.forkServiceDone === true && forkLeak === 'none',
    bleedMethod: raw.bleedMethod === 'check_valve' || raw.bleedMethod === 'syringe' ? raw.bleedMethod : 'classic',
    specOverrides, measurements, toolSizes, progress,
    selectedModules: list(raw.selectedModules).filter((m): m is ModuleId => workableModules(profile.rear).includes(m as ModuleId)),
    packed: list(raw.packed), redFlags, log, scores, lastStep, addons: cleanAddons(raw.addons),
  });
}
