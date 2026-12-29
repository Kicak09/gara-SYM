import type { AppState, ModuleDef, ModuleId, ModuleProgress, RearBrake, Step } from '../types';
import { MODULE_BY_ID, MODULES } from '../data/procedures';
import { isConfirmed, SPEC_BY_ID } from '../data/specs';
import { TOOL_ITEMS, type ToolItem } from '../data/tools';

export type RearModuleMode = 'provisional' | 'active' | 'info_only';

export const isRearModule = (id: ModuleId) => id === 'pads_rear' || id === 'fluid_rear' || id === 'master_rear';

export function rearModuleMode(rear: RearBrake): RearModuleMode {
  if (rear === 'drum_confirmed') return 'info_only';
  return rear === 'disc_confirmed' ? 'active' : 'provisional';
}

/** Moduły, w których da się pracować. Przy bębnie 2B i 3B znikają z pracy, torby i zakupów. */
export function workableModules(rear: RearBrake): ModuleId[] {
  return MODULES.map((m) => m.id).filter((id) => !(isRearModule(id) && rearModuleMode(rear) === 'info_only'));
}

export interface Gate {
  level: 'ok' | 'warn' | 'block';
  reasons: string[];
}

export const isLeaking = (s: Pick<AppState, 'forkLeak'>) => s.forkLeak === 'left' || s.forkLeak === 'right' || s.forkLeak === 'both';

export function confirmsComplete(step: Step, progress: ModuleProgress): boolean {
  if (!step.confirm) return true;
  const got = new Set(progress.confirms[step.id] ?? []);
  return step.confirm.every((_, i) => got.has(i));
}

/** Czy wolno teraz zamknąć krok. Jedyne miejsce z regułami bezpieczeństwa procedur. */
export function stepGate(state: AppState, mod: ModuleDef, step: Step): Gate {
  const progress = state.progress[mod.id];
  const block: string[] = [];
  const warn: string[] = [];

  for (const id of step.requires ?? []) {
    if (!progress.done.includes(id)) {
      const req = mod.steps.find((s) => s.id === id);
      block.push(`Najpierw: ${req?.title ?? id}`);
    }
  }
  if (!confirmsComplete(step, progress)) block.push('Odhacz wszystkie punkty kontrolne.');

  for (const group of step.needsSpec ?? []) {
    if (!group.some((id) => isConfirmed(id, state.specOverrides, state.profile.origin))) {
      const names = group.map((id) => SPEC_BY_ID[id]!.label.replace(/ \(.*\)$/, '')).join(' albo ');
      block.push(`Potwierdź wartość: ${names}`);
    }
  }

  if (step.tag === 'install_front_pads') {
    if (isLeaking(state)) block.push('Laga cieknie. Olej zniszczy nowe klocki. Najpierw moduł 1.');
    else if (state.forkLeak === 'unknown') block.push('Nie wiadomo, czy lagi są suche. Oznacz ich stan w pierwszym kroku.');
  }
  if (step.widget === 'forkLeak' && state.forkLeak === 'unknown') block.push('Oznacz stan lag.');
  if (step.widget === 'rearBrake' && rearModuleMode(state.profile.rear) === 'provisional') {
    block.push('Potwierdź w dzień: tarcza czy bęben.');
  }
  if (isRearModule(mod.id) && step.widget !== 'rearBrake' && rearModuleMode(state.profile.rear) === 'provisional') {
    warn.push('Tylna tarcza nie jest jeszcze potwierdzona w świetle dnia.');
  }

  const openFlags = state.redFlags.filter((f) => f.moduleId === mod.id && f.stepId === step.id);
  if (openFlags.length) block.push(...openFlags.map((f) => `Czerwona flaga: ${f.label}`));

  if (block.length) return { level: 'block', reasons: block };
  return warn.length ? { level: 'warn', reasons: warn } : { level: 'ok', reasons: [] };
}

/** Ostrzeżenia przy wejściu do modułu (kolejność prac). */
export function moduleNotice(state: AppState, id: ModuleId): Gate {
  const reasons: string[] = [];
  if (id === 'pads_front' && isLeaking(state)) {
    return { level: 'block', reasons: ['Laga cieknie. Możesz czytać, ale montaż nowych klocków jest zablokowany do czasu naprawy lagi.'] };
  }
  if (id === 'pads_front' && !state.forkServiceDone && state.forkLeak === 'unknown') reasons.push('Najpierw sprawdź lagi. Cieknąca laga zniszczy nowe klocki.');
  if (id === 'fluid_front' && !state.progress.pads_front.finishedAt) reasons.push('Zalecana kolejność: klocki przód, potem płyn. Cofanie tłoczków miesza płyn w układzie.');
  if (id === 'fluid_rear' && !state.progress.pads_rear.finishedAt) reasons.push('Zalecana kolejność: klocki tył, potem płyn.');
  if (isRearModule(id) && rearModuleMode(state.profile.rear) === 'provisional') reasons.push('Tarcza widoczna na zdjęciu. Potwierdź ją w dzień.');
  return reasons.length ? { level: 'warn', reasons } : { level: 'ok', reasons };
}

export function canFinishModule(state: AppState, id: ModuleId): Gate {
  const mod = MODULE_BY_ID[id];
  const p = state.progress[id];
  const missing = mod.steps.filter((s) => !p.done.includes(s.id));
  const critical = missing.filter((s) => s.critical);
  const flags = state.redFlags.filter((f) => f.moduleId === id);
  const reasons = [
    ...flags.map((f) => `Otwarta czerwona flaga: ${f.label}`),
    ...critical.map((s) => `Bramka krytyczna: ${s.title}`),
    ...missing.filter((s) => !s.critical).map((s) => `Niezamknięty krok: ${s.title}`),
  ];
  return reasons.length ? { level: 'block', reasons } : { level: 'ok', reasons: [] };
}

/** Pierwszy krok, który da się teraz robić. */
export function nextStepIndex(state: AppState, mod: ModuleDef): number {
  const done = state.progress[mod.id].done;
  const i = mod.steps.findIndex((s) => !done.includes(s.id));
  return i === -1 ? mod.steps.length - 1 : i;
}

/** Kroki, które przestają być ważne, gdy cofasz dany krok. */
export function dependentSteps(mod: ModuleDef, stepId: string): string[] {
  const out = new Set<string>([stepId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const s of mod.steps) {
      if (!out.has(s.id) && s.requires?.some((r) => out.has(r))) { out.add(s.id); grew = true; }
    }
  }
  return [...out];
}

export function bagFor(selected: ModuleId[], rear: RearBrake): ToolItem[] {
  const active = new Set(selected.filter((m) => workableModules(rear).includes(m)));
  return TOOL_ITEMS.filter((t) => t.modules.some((m) => active.has(m)));
}

const mm = (v: string | null | undefined) => { const n = Number.parseFloat((v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
/** Ocena tarczy tylko z dwóch liczb użytkownika: pomiaru i wybitego minimum. */
export function discVerdict(measured: string | null | undefined, stamp: string | null | undefined): 'ok' | 'worn' | null {
  const m = mm(measured), min = mm(stamp);
  return m === null || min === null ? null : m > min ? 'ok' : 'worn';
}
