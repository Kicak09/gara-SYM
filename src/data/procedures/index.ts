import type { ModuleDef, ModuleId, BleedMethod, Step } from '../../types';
import { forks } from './forks';
import { padsFront, padsRear } from './pads';
import { fluidFront, fluidRear } from './fluid';
import { chain, oil, wash, winter } from './care';
import { MANUAL_JOBS } from './manual';

export const MODULES: ModuleDef[] = [forks, padsFront, padsRear, fluidFront, fluidRear, chain, oil, wash, winter, ...MANUAL_JOBS];
export const BASIC_JOBS: ModuleDef[] = MODULES.filter((m) => m.kind !== 'manual');
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<ModuleId, ModuleDef>;
/** Skąd przyszła praca i dokąd prowadzi przycisk powrotu. */
export const listOf = (m: ModuleDef): string => (m.kind === 'manual' ? `serwis/${m.group}` : '');
export const STAGE_LABEL: Record<NonNullable<Step['stage']>, string> = {
  A: 'Etap A: parking, demontaż',
  B: 'Etap B: czysty stół w domu',
  C: 'Etap C: parking, montaż',
  J: 'Jesień: odstawiasz',
  W: 'Wiosna: ruszasz',
};

export const BLEED_METHODS: Record<BleedMethod, { label: string; steps: string[] }> = {
  classic: {
    label: 'Klasyczne pompowanie',
    steps: ['Napompuj i przytrzymaj wciśniętą klamkę lub dźwignię.', 'Otwórz odpowietrznik na ćwierć obrotu. Klamka się zapadnie.', 'Zamknij odpowietrznik.', 'Dopiero teraz puść. Powtarzaj i dolewaj płynu.'],
  },
  check_valve: {
    label: 'Wężyk z zaworkiem',
    steps: ['Zaworek ustaw strzałką w stronę słoiczka.', 'Otwórz odpowietrznik na ćwierć obrotu.', 'Naciskaj i puszczaj powoli. Zaworek nie wpuszcza powietrza z powrotem.', 'Zamknij odpowietrznik przy wciśniętej klamce lub dźwigni.'],
  },
  syringe: {
    label: 'Strzykawka',
    steps: ['Połącz strzykawkę wężykiem z odpowietrznikiem.', 'Otwórz odpowietrznik i ciągnij powoli.', 'Zamknij odpowietrznik, zanim odłączysz strzykawkę.', 'Pęcherzyki przy gwincie odpowietrznika to często powietrze z zewnątrz, nie z układu.'],
  },
};
