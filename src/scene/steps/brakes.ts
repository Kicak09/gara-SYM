import type { V3 } from '../kit';
import { crack, flow, ghost, glow, hide, mv, par, scene, seq, set, shake, show, tag, tight, torque, un, use, view, wait, type Clip, type Patch, type Scene, type View } from '../script';
import { closeLid, dive, F, foot, hangF, hangR, HUNG, HUNG_R, openLid, R, squeeze, STAND, unhangF, unhangR, upright, v } from './lib';

export const FRONT = { k: 'F' as const, cal: 'calF', mc: 'mcF', lever: 'leverF', hose: 'hoseF', bleed: 'bleedF', ...F, hang: hangF, unhang: unhangF, hung: HUNG, press: squeeze, hold: { r: [0, 13, 0] } as Patch, disc: 'wheelF',
  at: v([0.46, 0.38, 0.03], 40, 8, 0.85), open: v([0.39, 0.485, 0.1], 52, 6, 0.42), top: v('mcF', -72, 44, 0.42), bl: v('calF_bleeder', -22, 14, 0.42), face: v([0.62, 0.36, 0.05], 12, 6, 0.7), wideBleed: v([0.42, 0.55, 0.16], 14, 10, 1.75) };
export const REAR = { k: 'R' as const, cal: 'calR', mc: 'mcR', lever: 'pedal', hose: 'hoseR', bleed: 'bleedR', ...R, hang: hangR, unhang: unhangR, hung: HUNG_R, press: foot, hold: { r: [0, 0, -8] } as Patch, disc: 'wheelR',
  at: v([-0.64, 0.4, 0.02], 22, 16, 0.9), open: v([-0.555, 0.52, 0.14], -30, -4, 0.45), top: v('mcR', 20, 34, 0.4), bl: v('calR_bleeder', 25, 26, 0.42), face: v([-0.66, 0.36, 0.02], 4, 8, 0.8), wideBleed: v([-0.45, 0.42, 0.16], 12, 12, 1.35) };
type Side = typeof FRONT | typeof REAR;

const LEVEL = { r: [0, -14, 0] as V3 };                       // skręt, przy którym zbiorniczek stoi poziomo mimo stopki bocznej
const OLD_LOW = { p: [0, -0.007, 0] as V3 }, UP: Patch = { p: [0, 0.002, 0] };
const PANEL: Record<string, Patch> = { sideR: { vis: 0 }, muffler: { ghost: 1 } };

const outPads = (s: Side): Clip => seq(...s.pins.map((p) => seq(hide(p.replace('pin', 'plug'), 0.2), un(p, { tool: 'hexkey', out: 0.09, d: 1.2 }))), par(...s.old.map((p, i) => mv(p, { p: [0, -0.075, i ? -0.018 : 0.018] }, 1))), mv(s.cal + '_spring', { p: [0, 0.03, 0] }, 0.4));
const noPads = (s: Side): Record<string, Patch> => ({ ...Object.fromEntries([...s.old, `${s.cal}_spring`, ...s.pins, ...s.pins.map((p) => p.replace('pin', 'plug'))].map((p) => [p, { vis: 0 }])) });
const inPads = (s: Side): Clip => seq(show(`${s.cal}_spring`, 0.2), mv(`${s.cal}_spring`, { p: [0, 0, 0] }, 0.5), set(s.neu, { p: [0, -0.075, 0] }), show(s.neu, 0.3), tag(s.neu[0]!, 'Okładziną do tarczy', 'info', [0, 0.02, 0], 1.6), mv(s.neu, { p: [0, 0, 0] }, 1.3), ...s.pins.map((p) => seq(set(p, { out: 0.09, turn: -900 }), tight(p, { tool: 'hexkey', d: 1.1 }), show(p.replace('pin', 'plug'), 0.2))));
const retract = (s: Side): Clip => seq(mv(`${s.mc}_lid`, { p: [0, 0.008, 0] }, 0.5), tag(`${s.cal}_pistons`, 'Powoli i równo', 'info', [0, 0.03, 0]), par(mv(`${s.cal}_pistons`, { p: [0, 0, 0.012] }, 2.6), mv(`${s.cal}_padOut`, { p: [0, 0, 0.012] }, 2.6)), view(s.top), wait(0.6), openLid(s.k), mv(`${s.mc}_old`, UP, 0.9), tag(`${s.mc}_old`, 'Poziom rośnie: odessij nadmiar', 'stop', [0, 0.01, 0]), par(use('syringe', `${s.mc}_old`, { axis: [0.1, 1, 0.1], off: [0.01, 0.002, 0], d: 1.8 }), mv(`${s.mc}_old`, OLD_LOW, 1.8)), closeLid(s.k));
/** Obrócenie zacisku do kamery i smar na prowadnicach oraz plecach płytki. */
const grease = (s: Side): Clip => seq(use('grease', `${s.cal}_slides`, { axis: [0.6, 0.7, 0.4], rub: [0.02, 0.02, 0], n: 2, d: 1.8 }), glow(`${s.cal}_slides`, 'ok', 1.2), tag(`${s.cal}_slides`, 'Prowadnice: cienko', 'ok', [0, 0, 0]));
const compare = scene(v([0, 0.94, -2.52], 0, 52, 0.42), seq(par(tag('padsOld', 'Stary', 'info', [0, 0.01, -0.03], 1.6), tag('padsNew', 'Nowy', 'ok', [0, 0.01, -0.03], 1.6)), par(mv('padsNew', { p: [-0.12, 0.012, 0] }, 1.4), mv('padsOld', { p: [0.12, 0, 0] }, 1.4)), tag('mat', 'Obrys, otwory i uszy muszą się zgadzać', 'info', [0, 0.01, -0.02]), glow('padsNew', 'ok', 1.4), par(mv('padsNew', { p: [-0.065, 0, 0] }, 1), mv('padsOld', { p: [0.065, 0, 0] }, 1)), wait(1.2)), { padsOld: { vis: 1, p: [0.065, 0, 0] }, padsNew: { vis: 1, p: [-0.065, 0, 0] }, mat: { vis: 1 } });
const NO_BENCH: Record<string, Patch> = { padsOld: { vis: 0 }, padsNew: { vis: 0 }, mat: { vis: 0 } };
const ride = (s: Side, d = 4): Clip => { const front = s.k === 'F'; return par(mv(front ? 'wheelF' : 'wheelR', { r: [0, 0, -1080] }, d), ...(front ? [] : [mv('chain', { turn: 126 }, d)]), s.press(3, d)); };

const pads = (s: Side) => ({ out: outPads(s), in: inPads(s), retract: retract(s), grease: grease(s) });
const PF = pads(FRONT), PR = pads(REAR);
const C = 'cardboard';

export const PADS: Record<string, Scene> = {
  'pf-leak': scene(v([0.52, 0.55, 0], 62, 8, 1.25), seq(use('cloth', 'tubeR', { rub: [-0.05, 0.11, 0], axis: [0.2, 0.1, 1], off: [0, -0.02, 0.02], d: 1.6 }), dive(3, 3), tag('dustR', 'Sucho?', 'ok', [0, 0.02, 0]), tag('dustL', 'Sucho?', 'ok', [0, 0.02, 0]), wait(1)), STAND),
  'pf-prep': scene(v([0.35, 0.45, 0], 34, 14, 2.5), seq(show('chockR', 0.3), set(C, { p: [0, 0, 0.6] }), show(C, 0.2), mv(C, { p: [0, 0, 0] }, 0.9), show(['cover', 'water'], 0.4), tag('water', 'Woda pod ręką', 'info', [0, 0.2, 0]), mv('steer', LEVEL, 1), view(v('mcF', -62, 20, 0.7)), wait(0.8), tag('mcF', 'Zbiorniczek poziomo', 'ok', [0, 0.03, 0]), wait(1))),
  'pf-pin': scene(FRONT.at, seq(hide(['calF_plug1', 'calF_plug2'], 0.4), par(tag('calF_pin1', 'Zerwij opór, zostaw wkręcone', 'info', [0, 0, 0], 3), crack(F.pins, { tool: 'hexkey' })), wait(0.6)), { steer: { r: [0, 0, 0] } }),
  'pf-off': scene(FRONT.at, seq(un(F.bolts, { ang: 200 }), hangF(), tag('string', 'Na sznurku', 'ok', [0, -0.05, 0]), tag('leverF', 'Klamki nie dotykaj', 'stop'), wait(1.2))),
  'pf-out': scene(FRONT.open, seq(tag('calF', 'Zdjęcie, zanim wyjmiesz', 'info', [0, 0.05, 0], 1.6), PF.out, use('gauge', 'calF_padOut', { axis: [0.2, 1, 0.1], off: [0.01, 0.0, 0], d: 1.6 }), tag('calF_padOut', 'Zmierz okładzinę', 'info', [0, -0.03, 0]), wait(0.8)), HUNG),
  'pf-contam': scene(v([0.5, 0.42, 0.08], 45, 10, 0.75), seq(glow(F.old, 'stop', 2), tag('calF_padIn', 'Tłusta plama? Wymiana, nie mycie', 'stop', [0, -0.02, 0]), wait(1.4), use('spray', 'wheelF', { axis: [0.2, 0.4, 1], off: [0.05, 0.1, 0.07], d: 1.2 }), use('cloth', 'wheelF', { axis: [0, 0, 1], off: [0.05, 0.09, 0.07], rub: [0.05, 0.03, 0], d: 1.8 }), tag('wheelF', 'Tarcza odtłuszczona', 'ok', [0.08, 0.07, 0.06]), wait(0.6))),
  'pf-disc': scene(FRONT.face, seq(...([[0.08, 0.09], [0.12, -0.02], [0.05, -0.11]] as const).map(([x, y]) => use('gauge', 'wheelF', { axis: [x, y, 0.35], off: [x * 0.95, y * 0.95, 0.06], d: 1.1 })), tag('wheelF', 'Szukaj napisu MIN. TH.', 'info', [0.03, 0.05, 0.06]), glow('wheelF', 'info', 1.4), wait(0.6)), noPads(FRONT)),
  'pf-clean': scene(FRONT.open, seq(use('spray', 'calF_pistons', { axis: [0.9, 0.3, 0.2], off: [0.05, 0, -0.01], d: 1.2 }), use('brush', 'calF_pistons', { axis: [1, 0.3, 0], off: [0.03, 0, -0.012], rub: [0, 0.03, 0], n: 5, d: 2 }), glow('calF_pistons', 'ok', 1.4), tag('calF_pistons', 'Osłony suche i całe', 'ok', [0, 0.03, 0]), wait(0.6))),
  'pf-back': scene(FRONT.open, PF.retract, { calF_padOut: { vis: 1, p: [0, 0, 0] } }),
  'pf-compare': compare,
  'pf-grease': scene(FRONT.open, seq(PF.grease, set('calF_newOut', { p: [0, -0.09, 0.02] }), show('calF_newOut', 0.3), use('grease', 'calF_newOut', { axis: [0.3, 0.5, 1], off: [0, 0, 0.008], rub: [0, 0.015, 0], n: 2, d: 1.4 }), tag('calF_newOut', 'Tył płytki: odrobina', 'info', [0, -0.02, 0]), tag('calF_pistons', 'Okładzina i tarcza: nigdy', 'stop', [0, 0.05, -0.04]), wait(1)), { ...NO_BENCH, calF_padOut: { vis: 0 } }),
  'pf-install': scene(FRONT.open, seq(PF.in, wait(0.6))),
  'pf-on': scene(FRONT.at, seq(unhangF(), torque(F.bolts, { ang: 200 }), ...F.pins.map((p) => tight(p, { tool: 'hexkey', d: 0.8 })), tag('calF', 'Najpierw śruby zacisku, potem pin', 'ok', [0, 0.06, 0]), wait(0.8))),
  'pf-pump': scene(v('leverF', 48, 14, 0.8), seq(par(shake('leverF', { r: [0, 24, 0] }, 2, 1.8), tag('leverF', 'Najpierw wpada do manetki', 'info', [0, 0, 0], 1.7)), view(FRONT.at), par(mv('calF_pistons', { p: [0, 0, 0] }, 1.6), shake('leverF', { r: [0, 17, 0] }, 2, 1.6)), view(v('leverF', 48, 14, 0.8)), wait(0.6), par(squeeze(3, 2.2), glow('leverF', 'ok', 2.2)), tag('leverF', 'Twardy opór', 'ok'), wait(0.6))),
  'pf-bed': scene(v([0.1, 0.5, 0], 30, 9, 2.8), seq(tag('wheelF', 'Łagodnie, z przerwami na ostygnięcie', 'info', [0, 0.2, 0.06]), ride(FRONT)), { pose: { r: [0, 0, 0] }, sideStand: { r: [0, 0, -78] }, chockR: { vis: 0 }, cover: { vis: 0 }, water: { vis: 0 }, [C]: { vis: 0 } }),

  'pr-confirm': scene(v([-0.6, 0.38, 0.08], 14, 10, 1.1), seq(tag('calR', 'Zacisk', 'ok', [0, 0.05, 0]), glow('calR', 'ok', 1.4), tag('wheelR', 'Nawiercana tarcza', 'ok', [0.08, -0.03, 0.05]), wait(1.2), tag('mcR', 'Zbiorniczek pod panelem', 'info'), wait(1.4)), { ...STAND, ...PANEL }),
  'pr-cool': scene(v([-0.5, 0.36, 0.1], 24, 8, 1.4), seq(glow('muffler', 'stop'), glow('pipe', 'stop'), tag('muffler', 'Gorący! Odczekaj', 'stop', [0, 0.05, 0]), wait(3)), { muffler: { ghost: 0 }, sideR: { vis: 1 } }),
  'pr-access': scene(v([-0.52, 0.4, 0.1], 18, 10, 1.4), seq(show('chockF', 0.4), tag('chockF', 'Kliny pod przednie koło', 'ok', [-0.3, 0.05, 0], 1.6), wait(1.2), shake('muffler', { p: [0, 0, 0.02] }, 2, 1.4), tag('muffler', 'Zasłania? Odkręć obejmę i podwieś', 'info', [0, 0.05, 0], 2), wait(1.6), ghost('muffler'), glow('calR', 'ok', 1.6), tag('calR', 'Tu będziesz pracować', 'ok', [0, 0.05, 0]), wait(1.2))),
  'pr-reservoir': scene(v([-0.25, 0.6, 0.1], 14, 12, 0.95), seq(mv('sideR', { p: [0, 0.03, 0.18] }, 1.1), hide('sideR', 0.4), glow('mcR', 'info', 2), tag('mcR', 'Tylny zbiorniczek', 'ok', [0, 0.03, 0]), view(REAR.top), wait(1.8))),
  'pr-disc': scene(REAR.face, seq(...([[0.09, -0.05], [-0.02, -0.11], [-0.1, 0.0]] as const).map(([x, y]) => use('gauge', 'wheelR', { axis: [x, y, 0.35], off: [x * 0.9, y * 0.9, 0.08], d: 1.1 })), tag('wheelR', 'Szukaj napisu MIN. TH.', 'info', [0.04, -0.05, 0.08]), wait(0.8))),
  'pr-out': scene(REAR.at, seq(hide('calR_plug1', 0.3), crack('calR_pin1', { tool: 'hexkey' }), un(R.bolts, { ang: 120 }), hangR(), show('string', 0.3), view(REAR.open), wait(0.6), PR.out, tag('axleNutR', 'Osi koła nie ruszaj', 'stop'), tag('calR_padOut', 'Zmierz okładzinę', 'info', [0, -0.03, 0]), wait(1)), { string: { p: [-0.945, 0.03, 0.0], vis: 0 } }),
  'pr-back': scene(REAR.open, seq(use('brush', 'calR_pistons', { axis: [0, -1, 0.2], off: [0, -0.03, -0.012], rub: [0.02, 0, 0], n: 5, d: 1.8 }), PR.retract), { ...noPads(REAR), calR_padOut: { vis: 1, p: [0, 0, 0] } }),
  'pr-compare': compare,
  'pr-install': scene(REAR.open, seq(PR.grease, PR.in, view(REAR.at), hide('string', 0.2), unhangR(), torque(R.bolts, { ang: 120 }), tag('calR', 'Śruby zacisku, potem pin', 'ok', [0, 0.06, 0]), wait(0.8)), { ...NO_BENCH, calR_padOut: { vis: 0 } }),
  'pr-pump': scene(v('pedal', 28, 20, 0.8), seq(par(mv('calR_pistons', { p: [0, 0, 0] }, 1.2), shake('pedal', { r: [0, 0, -16] }, 2, 1.6)), par(foot(3, 2.2), glow('pedal', 'ok', 2.2)), tag('pedal', 'Twardy opór', 'ok', [0.05, 0, 0.05]), wait(0.6))),
  'pr-bed': scene(v([-0.1, 0.5, 0], 24, 9, 2.8), seq(tag('wheelR', 'Łagodnie, z przerwami na ostygnięcie', 'info', [0, 0.2, 0.06]), ride(REAR)), { pose: { r: [0, 0, 0] }, sideStand: { r: [0, 0, -78] }, chockF: { vis: 0 }, muffler: { ghost: 0 }, sideR: { vis: 1, p: [0, 0, 0] } }),
};

/* ---------- płyn hamulcowy ---------- */
export const fill = (s: Side): Clip => par(use('bottle', `${s.mc}_new`, { axis: [0.55, 0.75, 0.3], off: [0.002, 0.012, 0], d: 1.8 }), seq(set(`${s.mc}_new`, { p: [0, -0.011, 0] }), show(`${s.mc}_new`, 0.2), hide(`${s.mc}_old`, 0.1), mv(`${s.mc}_new`, UP, 1.4)));
export const suck = (s: Side): Clip => par(use('syringe', `${s.mc}_old`, { axis: [0.1, 1, 0.1], off: [0.01, 0.0, 0], d: 2 }), mv(`${s.mc}_old`, { p: [0, -0.011, 0] }, 2));
/** Naciśnij, odkręć, popłynęło, zakręć, puść. */
export const cycle = (s: Side, old: boolean): Clip => { const b = `${s.cal}_bleeder`; return seq(mv(s.lever, s.hold, 0.45), par(use('ring', b, { ang: 40, d: 2 }), seq(mv(b, { turn: -70 }, 0.35), flow(s.hose, 0.65, { old }), flow(s.bleed, 0.65, { old }), mv(b, { turn: 0 }, 0.35))), mv(s.lever, { r: [0, 0, 0] }, 0.45)); };
const bleederPrep = (s: Side): Clip => seq(mv(`${s.cal}_cap`, { p: [-0.0, 0.03, 0] }, 0.6), hide(`${s.cal}_cap`, 0.2), use('cloth', `${s.cal}_bleeder`, { rub: [0.01, 0.01, 0], axis: [0, 0.3, 1], off: [0, 0, 0.01], d: 1 }), par(tag(`${s.cal}_bleeder`, '1. Klucz oczkowy', 'info', [0, 0.02, 0], 1.6), use('ring', `${s.cal}_bleeder`, { ang: 40, d: 1.6 })), show('jar', 0.2), show(s.bleed, 0.5), tag(s.bleed, '2. Wężyk do słoika', 'ok'), par(use('ring', `${s.cal}_bleeder`, { ang: 40, d: 1.6 }), seq(mv(`${s.cal}_bleeder`, { turn: -40 }, 0.6), mv(`${s.cal}_bleeder`, { turn: 0 }, 0.6))), wait(0.8));
const bleed = (s: Side): Clip => seq(tag(s.lever, 'Naciśnij i trzymaj', 'info', [0, 0, 0], 2.6), tag(`${s.cal}_bleeder`, 'Otwórz i zamknij', 'info', [0, 0, 0], 3), cycle(s, true), cycle(s, true), view(s.wideBleed), cycle(s, false), tag(s.bleed, 'Jasny, bez pęcherzyków', 'ok'), cycle(s, false));
const type = (s: Side): Clip => seq(glow(`${s.mc}_lid`, 'info', 2.4), tag(`${s.mc}_lid`, 'Klasa płynu jest wybita na wieczku', 'info', [0, 0.01, 0]), wait(1.8), use('bottle', s.mc, { axis: [0, 1, 0], off: s.k === 'F' ? [-0.1, 0.03, 0.06] : [0.09, 0.03, 0.06], d: 1.6 }), wait(0.4));
const shut = (s: Side): Clip => seq(par(use('ring', `${s.cal}_bleeder`, { dir: 1, ang: 40, d: 1.4 }), glow(`${s.cal}_bleeder`, 'ok', 1.4)), hide([s.bleed, 'jar'], 0.3), show(`${s.cal}_cap`, 0.2), mv(`${s.cal}_cap`, { p: [0, 0, 0] }, 0.5), tag(`${s.cal}_cap`, 'Zakręcony, kapturek na miejscu', 'ok', [0, 0, 0], 1.4), view(s.top), wait(0.6), closeLid(s.k), ...[1, 2].map((n) => tight(`${s.mc}_screw${n}`, { tool: 'driver', d: 0.8 })), wait(0.5));
export const test = (s: Side): Clip => seq(s.press(2, 1.4), mv(s.lever, s.hold, 0.4), tag(s.lever, 'Mocno przez minutę: nie może się zapadać', 'ok', [0, 0, 0]), glow(s.lever, 'ok', 2.6), wait(2.4), mv(s.lever, { r: [0, 0, 0] }, 0.4));
const drop = (on: string, p: V3): Clip => seq(tag(on, 'Kropla? Od razu dużo wody', 'stop', p), use('spray', on, { axis: [0.1, 0.8, 0.6], off: [p[0], p[1] + 0.02, p[2] + 0.03], d: 1.6 }));
const waste: (view0: View, x: number) => Scene = (view0, x) => scene(view0, seq(use('bottle', 'jar', { axis: [0, 1, 0], off: [0.14, 0, 0], d: 2.8 }), tag('jar', 'Do butelki, podpisz i oddaj w PSZOK', 'ok', [0, 0.06, 0]), wait(1)), { jar: { vis: 1, p: [x, 0, 0.35] }, water: { vis: 0 } });
export const screws = (s: Side): Clip => seq(...[1, 2].map((n) => un(`${s.mc}_screw${n}`, { tool: 'driver', d: 1.1 })), openLid(s.k));

export const FLUIDS: Record<string, Scene> = {
  'ff-ppe': scene(v([0.35, 0.6, 0], 34, 16, 2.3), seq(set('plasticFilm', { p: [0, 0.25, 0] }), show('plasticFilm', 0.3), mv('plasticFilm', { p: [0, 0, 0] }, 1), show(['cover', 'water'], 0.4), tag('plasticFilm', 'Folia i ręcznik', 'ok', [0, 0.05, 0]), wait(0.6), drop('fender', [0.02, 0.08, 0.05]), wait(0.8)), STAND),
  'ff-type': scene(FRONT.top, type(FRONT), { plasticFilm: { vis: 0 } }),
  'ff-level': scene(v('mcF', -60, 24, 0.8), seq(mv('steer', LEVEL, 1.2), tag('mcF', 'Poziomo', 'ok', [0, 0, 0.02], 1.4), view(v('mcF', -72, 44, 0.4)), wait(0.8), screws(FRONT), tag('mcF_old', 'Ciemny? Najwyższy czas', 'info', [0, 0.005, 0]), wait(0.8))),
  'ff-bleeder': scene(FRONT.bl, bleederPrep(FRONT), { jar: { vis: 0, p: [0, 0, 0] } }),
  'ff-suck': scene(v('mcF', -72, 46, 0.4), seq(suck(FRONT), tag('mcF_old', 'Nie odsłaniaj dna', 'stop', [0, 0, 0], 1.2), use('cloth', 'mcF_old', { rub: [0.012, 0, 0], axis: [0, 1, 0], d: 1.2 }), fill(FRONT), tag('mcF_new', 'Świeży do górnego znaku', 'ok', [0, 0.005, 0]), wait(0.8))),
  'ff-bleed': scene(FRONT.wideBleed, bleed(FRONT)),
  'ff-watch': scene(v('mcF', -72, 46, 0.4), seq(par(squeeze(3, 2.2), mv('mcF_new', { p: [0, -0.008, 0] }, 2.2)), glow('mcF', 'stop', 1.4), tag('mcF_new', 'Niżej już nie wolno', 'stop', [0, 0, 0], 1.5), fill(FRONT), tag('mcF_new', 'Dolewaj co kilka cykli', 'ok'), wait(0.8))),
  'ff-close': scene(FRONT.bl, shut(FRONT)),
  'ff-final': scene(v('leverF', 48, 14, 0.8), test(FRONT), { steer: { r: [0, 0, 0] } }),
  'ff-waste': waste(v([0.5, 0.08, 0.72], 20, 16, 0.75), 0),
  'fr-confirm': scene(v([-0.6, 0.38, 0.08], 14, 10, 1.1), seq(tag('wheelR', 'Tarcza', 'ok', [0.08, -0.03, 0.05]), glow('calR', 'ok', 2), tag('calR', 'Zacisk z odpowietrznikiem', 'ok', [0, 0.05, 0]), wait(2.4)), { ...STAND, ...PANEL }),
  'fr-cool': scene(v([-0.5, 0.36, 0.1], 24, 8, 1.4), seq(glow('muffler', 'stop'), glow('pipe', 'stop'), tag('muffler', 'Płyn na gorącym tłumiku może się zapalić', 'stop', [0, 0.05, 0]), wait(3)), { muffler: { ghost: 0 }, sideR: { vis: 1 } }),
  'fr-ppe': scene(v([-0.6, 0.6, 0], 24, 18, 1.9), seq(set('coverTail', { p: [0, 0.3, 0] }), show('coverTail', 0.3), mv('coverTail', { p: [0, 0, 0] }, 1), set('water', { p: [-1.4, 0, 0.05] }), show('water', 0.3), tag('coverTail', 'Owiewka przykryta', 'ok', [0, 0.05, 0]), drop('wheelR', [0.1, 0.27, 0.06]), wait(0.8))),
  'fr-type': scene(REAR.top, type(REAR), { sideR: { vis: 0 } }),
  'fr-level': scene(v([-0.28, 0.55, 0.1], 16, 14, 1.3), seq(upright(1), tag('mcR', 'Motocykl pionowo', 'ok', [0, 0.03, 0], 1.4), view(v('mcR', 18, 42, 0.36)), wait(0.8), screws(REAR), suck(REAR), fill(REAR), tag('mcR_new', 'Do górnego znaku', 'ok', [0, 0.005, 0]), wait(0.6))),
  'fr-bleeder': scene(REAR.bl, bleederPrep(REAR), { muffler: { ghost: 1 }, jar: { vis: 0, p: [-0.95, 0, 0.02] }, coverTail: { vis: 0 } }),
  'fr-bleed': scene(REAR.wideBleed, bleed(REAR)),
  'fr-close': scene(REAR.bl, shut(REAR)),
  'fr-final': scene(v('pedal', 28, 20, 0.8), seq(mv('sideR', { p: [0, 0, 0] }, 0.8), test(REAR)), { muffler: { ghost: 0 }, sideR: { vis: 1, p: [0, 0.03, 0.18] } }),
  'fr-waste': waste(v([-0.45, 0.08, 0.72], 10, 16, 0.75), -0.95),
};
