import type { AppState, ModuleDef, ModuleId, Spec } from '../types';
import { FASTENERS, fastenersOf, type Fastener } from '../data/fasteners';
import { MEASUREMENTS, type MeasurementDef } from '../data/measurements';
import { isConfirmed, SPECS } from '../data/specs';
import { TOOL_ITEMS, type ToolCategory, type ToolItem } from '../data/tools';

export interface Preparation {
  /** Bez tego nie zaczynaj. */
  need: Record<ToolCategory, ToolItem[]>;
  /** Ułatwia pracę, ale da się bez tego. */
  easier: ToolItem[];
  fasteners: Fastener[];
  measures: MeasurementDef[];
  specs: Spec[];
}
/** Wszystko, co trzeba mieć i wiedzieć przed jedną pracą. */
export function prepare(id: ModuleId): Preparation {
  const items = TOOL_ITEMS.filter((t) => t.modules.includes(id)), must = items.filter((t) => !t.optional.includes(id));
  const of = (c: ToolCategory) => must.filter((t) => t.category === c);
  return {
    need: { tools: of('tools'), chem: of('chem'), safety: of('safety'), parts: of('parts') }, easier: items.filter((t) => t.optional.includes(id)),
    fasteners: fastenersOf(id), measures: MEASUREMENTS.filter((m) => m.modules.includes(id)), specs: SPECS.filter((s) => s.modules.includes(id)),
  };
}

export interface Count { done: number; total: number }
export interface Completeness { sizes: Count; measures: Count; specs: Count; all: Count }
const count = <T,>(list: T[], ok: (x: T) => boolean): Count => ({ done: list.filter(ok).length, total: list.length });
/** Ile danych jest już domkniętych dla podanych prac. */
export function completeness(state: AppState, jobs: ModuleId[]): Completeness {
  const any = (list: ModuleId[]) => list.some((m) => jobs.includes(m));
  const sizes = count(FASTENERS.filter((f) => any(f.jobs)), (f) => !!state.toolSizes[f.key]);
  const measures = count(MEASUREMENTS.filter((m) => any(m.modules)), (m) => !!state.measurements[m.id]?.value);
  const specs = count(SPECS.filter((s) => any(s.modules)), (s) => isConfirmed(s.id, state.specOverrides, state.profile.origin));
  return { sizes, measures, specs, all: { done: sizes.done + measures.done + specs.done, total: sizes.total + measures.total + specs.total } };
}

/** Krok, w którym robi się dany pomiar. */
export const stepOfMeasure = (mod: ModuleDef, id: string) => mod.steps.find((s) => s.measure?.includes(id)) ?? null;
