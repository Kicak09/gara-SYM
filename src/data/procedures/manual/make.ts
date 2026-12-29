import type { ManualGroup, ManualId, ModuleDef, Step } from '../../../types';

type Extra = Omit<Step, 'id' | 'title' | 'body' | 'warn'> & { stop?: string; care?: string };
export interface StepDraft { id: string; title: string; body: string[]; x: Extra }
/** Krok w zwartym zapisie: `stop` i `care` to ostrzeżenia, reszta jak w Step. */
export const st = (id: string, title: string, body: string[], x: Extra = {}): StepDraft => ({ id, title, body, x });

export interface JobHead { id: ManualId; group: ManualGroup; level: 1 | 2 | 3 | 4; title: string; short: string; intro: string; basis: string; shop?: string }
let order = 20;
/** Kroki idą po kolei: każdy następny wymaga poprzedniego. */
export function job(h: JobHead, drafts: StepDraft[]): ModuleDef {
  const steps = drafts.map(({ id, title, body, x: { stop, care, ...rest } }, i): Step => ({
    id, title, body, ...(i ? { requires: [drafts[i - 1]!.id] } : {}), ...rest,
    ...(stop || care ? { warn: [...(stop ? [{ level: 'stop' as const, text: stop }] : []), ...(care ? [{ level: 'caution' as const, text: care }] : [])] } : {}),
  }));
  return { ...h, kind: 'manual', code: 'S', order: order++, steps };
}
