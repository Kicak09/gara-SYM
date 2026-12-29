import type { AppState, ModuleId } from '../src/types';
import { appReducer } from '../src/engine/state';
import { MODULE_BY_ID } from '../src/data/procedures';
import { SPEC_BY_ID } from '../src/data/specs';

export const AT = '2026-01-01T10:00:00.000Z';
export const confirmSpec = (s: AppState, id: string, value = '1') => appReducer(s, { type: 'SPEC', id, value, source: 'test', at: AT });
export const confirmAllSpecs = (s: AppState) => Object.keys(SPEC_BY_ID).reduce((acc, id) => confirmSpec(acc, id), s);

/** Odhacza punkty i próbuje zamknąć krok, tak jak zrobiłby to użytkownik. */
export function doStep(state: AppState, module: ModuleId, stepId: string): AppState {
  const step = MODULE_BY_ID[module].steps.find((x) => x.id === stepId)!;
  const ticked = (step.confirm ?? []).reduce((s, _, index) => appReducer(s, { type: 'CONFIRM', module, step: stepId, index }), state);
  return appReducer(ticked, { type: 'STEP_DONE', module, step: stepId });
}
export const doAll = (state: AppState, module: ModuleId, until?: string): AppState => {
  let s = state;
  for (const step of MODULE_BY_ID[module].steps) {
    if (step.id === until) break;
    s = doStep(s, module, step.id);
  }
  return s;
};
