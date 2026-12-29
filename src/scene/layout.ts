import type { V3 } from './kit';

/** Śruby, które odkręca się razem. `at` to miejsca łbów w układzie części nadrzędnej, `axis` pokazuje, w którą stronę wychodzą. */
export interface Ring { at: V3[]; axis: V3; r: number; kind: 'hex' | 'socket' | 'phillips'; len: number }
const X: V3 = [0, 0, 1], L: V3 = [0, 0, -1], U: V3 = [0, 1, 0], DN: V3 = [0, -1, 0];
const ring = (axis: V3, at: V3[], r = 0.0048, kind: Ring['kind'] = 'hex', len = 0.024): Ring => ({ at, axis, r, kind, len });
const zed = (z: number, p: [number, number][]): V3[] => p.map(([x, y]) => [x, y, z]);
const round = (c: V3, r: number, n: number, axis: 'z' | 'y' = 'z', a0 = 0.4): V3[] => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r; return axis === 'z' ? [c[0] + u, c[1] + v, c[2]] : [c[0] + u, c[1], c[2] + v]; });

/** Środki wałów w bloku silnika: korbowy, sprzęgła, zdawczy, bęben biegów, pompa oleju. */
export const SHAFT = { crank: [0.115, 0.368], clutch: [0.024, 0.372], out: [-0.0715, 0.392], drum: [-0.005, 0.305], pump: [0.112, 0.307] } as const;
/** Cylinder stoi na bloku w tym punkcie i jest pochylony do przodu. */
export const TOP = { p: [0.13, 0.47, 0] as V3, tilt: -0.2 };

export const RINGS: Record<string, Ring> = {
  coverRBolts: ring(X, zed(0.1175, [[0.195, 0.31], [0.213, 0.385], [0.16, 0.447], [0.04, 0.459], [-0.044, 0.408], [-0.05, 0.34], [0.004, 0.292], [0.12, 0.28]])),
  coverLBolts: ring(L, zed(-0.1135, [[0.195, 0.31], [0.212, 0.392], [0.15, 0.45], [0.035, 0.444], [-0.004, 0.38], [0.03, 0.302], [0.12, 0.282]])),
  sprocketCoverBolts: ring(L, zed(-0.117, [[-0.03, 0.437], [-0.112, 0.35]])),
  sprocketPlateBolts: ring(L, zed(-0.094, [[-0.0715, 0.405], [-0.0715, 0.379]]), 0.0036, 'hex', 0.012),
  caseBolts: ring(L, [...zed(-0.087, [[0.21, 0.31], [0.225, 0.40], [0.12, 0.467], [0.0, 0.465]]), ...zed(-0.065, [[-0.10, 0.42], [-0.10, 0.34], [-0.04, 0.285]]), ...zed(-0.087, [[0.1, 0.27]])], 0.0045, 'hex', 0.06),
  lifterBolts: ring(X, round([SHAFT.clutch[0], SHAFT.clutch[1], 0.1365], 0.026, 4), 0.0042, 'hex', 0.02),
  pumpBolts: ring(X, round([SHAFT.pump[0], SHAFT.pump[1], 0.0985], 0.0165, 3), 0.003, 'phillips', 0.014),
  stopperBolt: ring(X, [[0.032, 0.288, 0.096]], 0.0042, 'hex', 0.014),
  drumBolt: ring(X, [[SHAFT.drum[0], SHAFT.drum[1], 0.1]], 0.0038, 'hex', 0.014),
  statorBolts: ring(X, round([SHAFT.crank[0], SHAFT.crank[1], -0.0985], 0.021, 3), 0.0032, 'hex', 0.014),
  headCoverBolts: ring(U, [[0.047, 0.176, 0.043], [-0.047, 0.176, 0.043], [-0.047, 0.176, -0.043], [0.047, 0.176, -0.043]]),
  headSideBolts: ring(X, [[-0.024, 0.13, 0.0775], [0.024, 0.13, 0.0775], [0, 0.168, 0.0775]], 0.0042),
  headNuts: ring(U, [[0.036, 0.1345, 0.036], [-0.036, 0.1345, -0.036], [-0.036, 0.1345, 0.036], [0.036, 0.1345, -0.036]], 0.0068, 'hex', 0.03),
  headEarBolts: ring(U, [[0.032, 0.1105, 0.0785], [-0.032, 0.1105, 0.0785]], 0.0045, 'hex', 0.03),
  camGearBolts: ring(X, [[0.0105, 0.147, 0.0605], [-0.0105, 0.147, 0.0605]], 0.0034, 'hex', 0.012),
  tensionerBolts: ring([-1, 0, 0], [[-0.077, 0.066, 0.047], [-0.077, 0.066, 0.069]], 0.0036, 'hex', 0.016),
  starterBolts: ring(X, [[-0.028, 0.5, 0.049], [0.028, 0.5, 0.049]], 0.0045, 'hex', 0.02),
  airCoverScrews: ring(U, [[-0.265, 0.766, 0.058], [-0.395, 0.7825, 0.058], [-0.395, 0.7825, -0.058], [-0.265, 0.766, -0.058]], 0.0036, 'phillips', 0.016),
  seatBolts: ring(U, [[-0.592, 0.822, 0.05], [-0.592, 0.822, -0.05]], 0.0055, 'hex', 0.03),
  fuelPumpBolts: ring(DN, round([0.0, 0.7865, 0], 0.036, 8, 'y'), 0.0034, 'hex', 0.012),
  fuelUnitScrews: ring(DN, round([0.112, 0.7665, -0.078], 0.021, 4, 'y'), 0.0028, 'phillips', 0.012),
  barClampBolts: ring(U, [[0.324, 1.0055, 0.032], [0.348, 1.0055, 0.032], [0.348, 1.0055, -0.032], [0.324, 1.0055, -0.032]], 0.0042, 'socket', 0.034),
  discFBolts: ring(X, round([0, 0, 0.0608], 0.0295, 5, 'z', 0.3), 0.005, 'socket', 0.02),
  discRBolts: ring(X, round([0, 0, 0.0758], 0.0295, 5, 'z', 0.3), 0.005, 'socket', 0.02),
  sprocketRNuts: ring(L, round([0, 0, -0.0855], 0.056, 4, 'z', 0.8), 0.0062, 'hex', 0.026),
  pipeNuts: ring([1, -0.04, 0], [[0.2165, 0.588, 0.02], [0.2165, 0.588, -0.044]], 0.0052, 'hex', 0.022),
  engineFrontBolts: ring(X, [[0.258, 0.405, 0.062], [0.232, 0.31, 0.062]], 0.006, 'hex', 0.12),
  engineRearBolts: ring(X, [[-0.105, 0.47, 0.108], [-0.112, 0.335, 0.108]], 0.0068, 'hex', 0.21),
  mcFBolts: ring([-1, 0, 0], [[0.3075, 1.0665, 0.172], [0.3075, 1.0395, 0.172]], 0.0038, 'hex', 0.024),
  pumpRBolts: ring(X, [[-0.272, 0.466, 0.1185], [-0.272, 0.414, 0.1185]], 0.0042, 'socket', 0.026),
};
