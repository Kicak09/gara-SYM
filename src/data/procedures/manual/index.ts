import type { ManualGroup, ModuleDef } from '../../../types';
import { SERVICE } from './service';
import { CONTROLS } from './controls';
import { ELECTRICS } from './electrics';
import { CHASSIS } from './chassis';
import { BRAKES } from './brakes';
import { ENGINE } from './engine';

export const MANUAL_JOBS: ModuleDef[] = [...SERVICE, ...ELECTRICS, ...CONTROLS, ...CHASSIS, ...BRAKES, ...ENGINE];
export const GROUPS: { id: ManualGroup; label: string }[] = [
  { id: 'service', label: 'Silnik z zewnątrz' },
  { id: 'electrics', label: 'Elektryka' },
  { id: 'controls', label: 'Sterowanie' },
  { id: 'chassis', label: 'Podwozie' },
  { id: 'brakes', label: 'Hamulce' },
  { id: 'engine', label: 'Wnętrze silnika' },
];
export const LEVEL: Record<1 | 2 | 3 | 4, string> = { 1: 'łatwe', 2: 'średnie', 3: 'trudne', 4: 'dla warsztatu' };
