import boldUrl from './fonts/bold.ttf?url';
import headUrl from './fonts/head.ttf?url';
import textUrl from './fonts/regular.ttf?url';
import { buildGuide, type GuideInput } from './guide';
import { readFont } from './writer';

const load = async (name: string, url: string) => { const r = await fetch(url); if (!r.ok) throw new Error('Brak czcionki'); return readFont(name, new Uint8Array(await r.arrayBuffer())); };
let fonts: Promise<GuideInput['fonts']> | null = null;
/** Scena 3D jest jedna, więc następna instrukcja czeka, aż poprzednia ją odda. */
let busy: Promise<unknown> = Promise.resolve();

/** Instrukcja obrazkowa jednej pracy jako plik PDF. Powstaje w całości na urządzeniu. */
export function makeGuide(input: Omit<GuideInput, 'fonts'>) {
  const run = busy.then(() => { input.signal?.throwIfAborted(); return make(input); });
  busy = run.catch(() => undefined); return run;
}
async function make(input: Omit<GuideInput, 'fonts'>) {
  fonts ??= Promise.all([load('Barlow-Regular', textUrl), load('Barlow-SemiBold', boldUrl), load('BarlowCondensed-SemiBold', headUrl)]).then(([text, bold, head]) => ({ text, bold, head }));
  try { return await buildGuide({ ...input, fonts: await fonts }); } catch (e) { fonts = null; throw e; }
}
