import { MODULE_BY_ID } from '../../data/procedures';
import type { ModuleId } from '../../types';
import { FLUIDS, PADS } from './brakes';
import { CHAIN, OIL, WASH, WINTER } from './care';
import { FORKS } from './forks';
import { BRAKE_SCENES } from './manual-brakes';
import { CHASSIS_SCENES } from './manual-chassis';
import { CONTROL_SCENES } from './manual-controls';
import { ELECTRIC_SCENES } from './manual-electrics';
import { ENGINE_SCENES } from './manual-engine';
import { SERVICE_SCENES } from './manual-service';
import { after, scene, wait, type Scene, type States } from '../script';

export const SCENES: Record<string, Scene> = { ...FORKS, ...PADS, ...FLUIDS, ...CHAIN, ...OIL, ...WASH, ...WINTER, ...SERVICE_SCENES, ...CONTROL_SCENES, ...ELECTRIC_SCENES, ...CHASSIS_SCENES, ...BRAKE_SCENES, ...ENGINE_SCENES };

const FALLBACK = scene({ t: [0, 0.55, 0], az: 40, el: 12, d: 3.4 }, wait(1));
const cache = new Map<string, States>();
/** Scena kroku i stan motocykla po wszystkich wcześniejszych krokach tej pracy. */
export function sceneFor(module: ModuleId, i: number): { scene: Scene; before: States } {
  const steps = MODULE_BY_ID[module].steps;
  const before = (n: number): States => {
    if (n <= 0) return new Map();
    const key = `${module}:${n}`, hit = cache.get(key); if (hit) return hit;
    const st = after(before(n - 1), SCENES[steps[n - 1]!.id] ?? FALLBACK); cache.set(key, st); return st;
  };
  return { scene: SCENES[steps[i]!.id] ?? FALLBACK, before: before(i) };
}
