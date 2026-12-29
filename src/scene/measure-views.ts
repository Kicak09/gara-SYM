import type { ToolSizeKey } from '../types';

/** Zbliżenia do pomiaru: kąt poziomy, kąt pionowy, odległość. Wyliczone na modelu tak, żeby nic nie zasłaniało łba ani szczęk suwmiarki. */
export const CLOSE_UP: Partial<Record<ToolSizeKey, [number, number, number]>> = {
  forkUpperPinchBoltMm: [45, 35, 0.44], forkLowerPinchBoltMm: [45, 25, 0.44], forkTopCapMm: [45, 45, 0.44],
  forkBottomDamperAllenMm: [75, -5, 0.44], frontFenderBolts: [45, 35, 0.44], frontAxleNutAndBoltMm: [120, 5, 0.44],
  handlebarClampBolts: [-45, 45, 0.44], barEndScrews: [-120, 35, 0.44], stemNut: [30, 55, 0.44],
  steeringRingNut: [30, 55, 0.44], frontCaliperMountBoltsMm: [45, 35, 0.44], frontCaliperPadPinMm: [45, 35, 0.44],
  frontBleederValveHexMm: [-30, 15, 0.44], rearCaliperMountBoltsMm: [45, 35, 0.44], rearCaliperPadPinMm: [45, 25, 0.44],
  rearBleederValveHexMm: [15, 35, 0.44], masterCylinderCoverScrewsType: [-30, 25, 0.44], brakeHoseBolt: [45, 35, 0.44],
  masterClampBolts: [-45, 25, 0.44], brakeLeverPivot: [-30, 45, 0.44], rearPumpBolts: [45, 25, 0.44],
  discBolts: [15, 35, 0.44], brakePedalBolt: [45, 25, 0.44], stopSwitchNut: [15, 35, 0.44],
  rearAxleNutMm: [150, 35, 0.44], chainAdjusterMm: [-135, 25, 0.44], sprocketCoverBolts: [150, 45, 0.44],
  frontSprocketBolts: [150, 45, 0.44], rearSprocketNuts: [150, 35, 0.44], shockBolts: [135, 35, 0.44],
  shockPreloadRing: [15, 35, 0.44], swingarmPivot: [45, 15, 0.44], rearHoseClip: [45, -5, 0.44],
  oilDrainBoltMm: [30, -5, 0.44], oilStrainerCapMm: [150, 35, 0.44], sparkPlug: [-135, 15, 0.44],
  seatBolts: [-60, 45, 0.44], airboxScrews: [-30, 45, 0.44], headCoverBolts: [45, 35, 0.44],
  fuelPumpBolts: [0, 35, 0.44], fuelUnitScrews: [-15, 35, 0.44], injectorBolt: [-165, 35, 0.44],
  intakeClamp: [135, -5, 0.44], throttleAdjuster: [120, 25, 0.44], clutchAdjuster: [45, 35, 0.44],
  switchScrews: [-135, -5, 0.44], batteryTerminals: [-30, 35, 0.44], starterBolts: [45, 35, 0.44],
  starterCableNut: [15, 15, 0.44], coilBolts: [135, 25, 0.44], hornBolt: [105, 35, 0.44],
  headlightBolts: [45, 25, 0.44], winkerScrew: [60, 5, 0.44], exhaustNuts: [45, 25, 0.44],
  mufflerBolt: [60, 15, 0.44], engineFrontBolts: [45, 35, 0.44], engineRearBolts: [45, 35, 0.44],
  gearLeverBolt: [135, 25, 0.44], engineCoverBolts: [45, 35, 0.44], clutchSpringBolts: [45, 35, 0.44],
  clutchNut: [45, 35, 0.44], oilPumpScrews: [45, 35, 0.44], shiftBolts: [45, 35, 0.44],
  flywheelNut: [-150, 35, 0.44], statorBolts: [15, 35, 0.44], tappetNut: [60, 45, 0.44],
  headNuts: [-105, 45, 0.44], headSideBolts: [45, 35, 0.44], camChainTensioner: [-45, 45, 0.44],
  camSprocketBolts: [45, 35, 0.44], crankcaseBolts: [0, 35, 0.44],
};
