import type { V3 } from '../kit';
import { hide, mv, par, seq, set, shake, show, type Clip, type Patch, type View } from '../script';

const D = Math.PI / 180, RAKE = 25;
/** Przesunięcie w świecie zapisane w układzie przodu, który jest pochylony razem z widelcem. `lift` to uniesienie przodu w stopniach. */
export const fw = (x: number, y: number, z = 0, lift = 0): V3 => { const c = Math.cos((RAKE + lift) * D), s = Math.sin((RAKE + lift) * D); return [x * c + y * s, -x * s + y * c, z]; };
/** Obrót koła przedniego, po którym leży płasko tarczą do góry. */
export const FLAT: V3 = [-90, RAKE, 0];

/** Na stopce bocznej, na stojaku pod główką ramy, na stojaku pod wahaczem, trzymany pionowo. */
export const STAND: Record<string, Patch> = { pose: { r: [6, 0, 0] }, string: { p: [0, 0, -0.055] } };
export const LIFT = 2.4;
const FOLD: Patch = { r: [0, 0, -78] };
export const LIFTED: Record<string, Patch> = { pose: { r: [0, 0, LIFT] }, sideStand: FOLD, headStand: { vis: 1, p: [0, 0.02, 0] }, axleStand: { vis: 1, p: [0, 0.022, 0] }, chockR: { vis: 1 }, string: { p: [0, 0.03, 0] } };
export const REAR_UP: Record<string, Patch> = { pose: { r: [0, 0, -1.6] }, sideStand: FOLD, rearStand: { vis: 1, p: [0, 0.035, 0] } };
export const upright = (d = 1): Clip => mv('pose', { r: [0, 0, 0] }, d);
export const lean = (d = 1): Clip => mv('pose', { r: [6, 0, 0] }, d);

const LOW = ['legR', 'legL', 'dustR', 'dustL', 'leakR', 'leakL', 'damperBoltR', 'damperBoltL', 'wheelF', 'axleF', 'axleNutF', 'spacerR', 'spacerL', 'fender', 'fenderBoltR1', 'fenderBoltR2', 'fenderBoltR3', 'fenderBoltL1', 'fenderBoltL2', 'fenderBoltL3', 'calF', 'calBoltF1', 'calBoltF2'];
/** Ugięcie przodu: rury schodzą w golenie, koło zostaje na ziemi. */
export const dive = (n = 3, d = 3): Clip => par(shake(LOW, { p: [0, 0.042, 0] }, n, d), shake('pose', { p: [0, -0.038, 0], r: [0, 0, -1.6] }, n, d));
export const squeeze = (n = 3, d = 2.4): Clip => shake('leverF', { r: [0, 14, 0] }, n, d);
export const foot = (n = 3, d = 2.4): Clip => shake('pedal', { r: [0, 0, -9] }, n, d);

export const F = { bolts: ['calBoltF1', 'calBoltF2'], pins: ['calF_pin1', 'calF_pin2'], old: ['calF_padOut', 'calF_padIn'], neu: ['calF_newOut', 'calF_newIn'], fender: ['fenderBoltR1', 'fenderBoltR2', 'fenderBoltR3', 'fenderBoltL1', 'fenderBoltL2', 'fenderBoltL3'] };
export const R = { bolts: ['calBoltR1', 'calBoltR2'], pins: ['calR_pin1'], old: ['calR_padOut', 'calR_padIn'], neu: ['calR_newOut', 'calR_newIn'] };

/** Przedni zacisk: zsunięcie z tarczy i zawieszenie na sznurku, i powrót. */
const SLIDE = fw(-0.085, 0.02), SIDE = fw(-0.12, 0.03, 0.09), HANG = fw(-0.155, 0.17, 0.1);
export const HUNG: Record<string, Patch> = { calF: { p: HANG }, string: { vis: 1 }, calBoltF1: { vis: 0, out: 0.08, turn: -900 }, calBoltF2: { vis: 0, out: 0.08, turn: -900 } };
export const hangF = (): Clip => seq(mv('calF', { p: SLIDE }, 0.9), mv('calF', { p: SIDE }, 0.6), mv('calF', { p: HANG }, 0.9), show('string', 0.4));
export const unhangF = (): Clip => seq(hide('string', 0.3), mv('calF', { p: SIDE }, 0.8), mv('calF', { p: SLIDE }, 0.6), mv('calF', { p: [0, 0, 0] }, 0.9));
/** Tylny zacisk schodzi z tarczy do góry i na bok. */
export const HUNG_R: Record<string, Patch> = { calR: { p: [0.1, 0.16, 0.12], r: [0, 0, 0] }, calBoltR1: { vis: 0, out: 0.08, turn: -900 }, calBoltR2: { vis: 0, out: 0.08, turn: -900 } };
export const hangR = (): Clip => seq(mv('calR', { p: [0.03, 0.085, 0] }, 0.9), mv('calR', { p: [0.06, 0.12, 0.1] }, 0.7), mv('calR', { p: [0.1, 0.16, 0.12] }, 0.6));
export const unhangR = (): Clip => seq(mv('calR', { p: [0.06, 0.12, 0.1] }, 0.6), mv('calR', { p: [0.03, 0.085, 0] }, 0.7), mv('calR', { p: [0, 0, 0] }, 0.9));

/** Laga na stole: widoczne tylko wymienione części, reszta schowana. */
export const BF = ['bfLeg', 'bfTube', 'bfDamper', 'bfSpring', 'bfSpacer', 'bfCap', 'bfBolt', 'bfCopper', 'bfBush', 'bfWasher', 'bfOld', 'bfSeal', 'bfClip', 'bfDust', 'bfFilm', 'bfPvc', 'bfOil'];
export const UPR: Patch = { vis: 1, p: [0.35, 0.002, 0], r: [0, 0, 90] };
export function bench(parts: string[], at: Patch = { vis: 1, p: [0, 0, 0], r: [0, 0, 0] }, more: Record<string, Patch> = {}): Record<string, Patch> {
  const b: Record<string, Patch> = { bf: at, mat: { vis: 1 }, stream2: { vis: 0 }, ruler: { vis: 0 } };
  for (const id of BF) b[id] = { p: [0, 0, 0], r: [0, 0, 0], out: 0, turn: 0, ghost: 0, vis: parts.includes(id) ? 1 : 0, ...(id === 'bfOil' ? { lvl: 1 } : {}) };
  return { ...b, ...more };
}
export const WHOLE = ['bfLeg', 'bfTube', 'bfDamper', 'bfSpring', 'bfSpacer', 'bfCap', 'bfBolt', 'bfCopper', 'bfBush', 'bfWasher', 'bfClip', 'bfDust'];

export const v = (t: View['t'], az: number, el: number, d: number): View => ({ t, az, el, d });
/** Otwarta albo zamknięta przednia pompa. */
export const LID = ['mcF_lid', 'mcF_membrane', 'mcF_screw1', 'mcF_screw2'], LID_R = ['mcR_lid', 'mcR_membrane', 'mcR_screw1', 'mcR_screw2'];
export const openLid = (k: 'F' | 'R'): Clip => seq(mv(`mc${k}_lid`, { p: [0, 0.09, 0] }, 0.7), par(mv(`mc${k}_lid`, { p: [0.06, 0.12, 0], vis: 0 }, 0.5), mv(`mc${k}_membrane`, { p: [0, 0.07, 0] }, 0.6)), mv(`mc${k}_membrane`, { p: [0.05, 0.1, 0], vis: 0 }, 0.4));
export const closeLid = (k: 'F' | 'R'): Clip => seq(set(`mc${k}_membrane`, { p: [0, 0.07, 0] }), show(`mc${k}_membrane`, 0.2), mv(`mc${k}_membrane`, { p: [0, 0, 0] }, 0.6), set(`mc${k}_lid`, { p: [0, 0.09, 0] }), show(`mc${k}_lid`, 0.2), mv(`mc${k}_lid`, { p: [0, 0, 0] }, 0.6));
