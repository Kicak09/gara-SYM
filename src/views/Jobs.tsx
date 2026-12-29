import { MODULES } from '../data/procedures';
import { bagFor, isLeaking, isRearModule, moduleNotice, nextStepIndex, rearModuleMode } from '../engine/rules';
import { go, useApp } from '../hooks/app';
import { Badge, Icon, PageTitle } from '../components/ui';

export function Jobs() {
  const { state } = useApp();
  const open = MODULES.filter((m) => !state.progress[m.id].finishedAt && !(isRearModule(m.id) && rearModuleMode(state.profile.rear) === 'info_only'));
  const next = open[0];
  const nextStep = next && next.steps[nextStepIndex(state, next)];
  const bagLeft = bagFor(state.selectedModules, state.profile.rear).filter((t) => !state.packed.includes(t.id)).length;
  return (
    <>
      <PageTitle sub="Żółty SB125Ni, 2012. Przerabiany, bez stopki centralnej.">Wolf 125</PageTitle>

      {state.redFlags.length > 0 && (
        <section className="mb-5 space-y-2">
          {state.redFlags.map((f) => (
            <button key={f.id} type="button" onClick={() => go(`dziennik/${encodeURIComponent(f.id)}`)} className="flex w-full items-center gap-3 rounded-lg border border-stop bg-stop/12 p-4 text-left">
              <Icon name="flag" className="size-7 text-stop" /><span className="min-w-0 flex-1"><strong className="block text-stop">{f.label}</strong><span className="text-base">Otwórz notatkę dla mechanika</span></span><Icon name="next" />
            </button>
          ))}
        </section>
      )}

      {next && nextStep && (
        <section className="mb-6 rounded-xl bg-wolf p-5 text-bg">
          <p className="font-semibold">Następny krok, {next.short.toLowerCase()}</p>
          <h2 className="mt-1 text-3xl">{nextStep.title}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn bg-bg text-ink active:bg-panel" onClick={() => go(`praca/${next.id}`)}>{state.progress[next.id].done.length ? 'Wróć do pracy' : 'Zacznij'}</button>
            {bagLeft > 0 && <button type="button" className="btn border-2 border-bg/60 active:bg-bg/10" onClick={() => go('torba')}>Spakuj torbę, zostało {bagLeft}</button>}
          </div>
        </section>
      )}

      <h2 className="mb-3 text-2xl">Kolejność prac</h2>
      <ol className="space-y-3">
        {MODULES.map((m) => {
          const p = state.progress[m.id];
          const info = isRearModule(m.id) && rearModuleMode(state.profile.rear) === 'info_only';
          const notice = moduleNotice(state, m.id);
          const pct = Math.round((p.done.length / m.steps.length) * 100);
          return (
            <li key={m.id}>
              <button type="button" onClick={() => go(`praca/${m.id}`)} className="flex w-full items-stretch gap-4 rounded-lg bg-panel p-4 text-left active:bg-raised">
                <span className="num w-10 shrink-0 self-center text-3xl text-wolf">{m.code}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-head text-2xl leading-tight">{m.title}</span>
                  {info ? <span className="text-mute">Tył: bęben. Nie ma tu płynu ani klocków.</span> : (
                    <>
                      <span className="mt-2 block h-2 overflow-hidden rounded bg-bg"><span className={`block h-full ${p.finishedAt ? 'bg-ok' : 'bg-wolf'}`} style={{ width: `${pct}%` }} /></span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-base text-mute">
                        <span className="num">{p.done.length}/{m.steps.length}</span>
                        {p.finishedAt && <Badge tone="ok">Gotowe</Badge>}
                        {isRearModule(m.id) && rearModuleMode(state.profile.rear) === 'provisional' && <Badge tone="warn">Tarcza widoczna na zdjęciu, potwierdź w dzień</Badge>}
                        {m.id === 'pads_front' && isLeaking(state) && <Badge tone="stop">Montaż zablokowany: laga cieknie</Badge>}
                        {m.id === 'pads_front' && state.forkLeak === 'unknown' && notice.level === 'warn' && <Badge tone="warn">Najpierw sprawdź lagi</Badge>}
                      </span>
                    </>
                  )}
                </span>
                <Icon name="next" className="size-6 self-center text-mute" />
              </button>
            </li>
          );
        })}
      </ol>

      <button type="button" onClick={() => go('wersja')} className="mt-6 flex w-full items-center gap-4 rounded-lg border border-line p-4 text-left active:bg-raised">
        <Icon name="bike" className="size-8 text-wolf" />
        <span className="flex-1"><span className="block font-head text-2xl">Który to dokładnie Wolf?</span><span className="text-mute">Porównaj wersje i wskaż swoją.</span></span><Icon name="next" />
      </button>
      <button type="button" onClick={() => go('bhp')} className="mt-3 flex w-full items-center gap-4 rounded-lg border border-line p-4 text-left active:bg-raised">
        <Icon name="flag" className="size-8 text-stop" />
        <span className="flex-1"><span className="block font-head text-2xl">Bezpieczeństwo i odpady</span><span className="text-mute">Rozlany płyn, stary olej, PSZOK.</span></span><Icon name="next" />
      </button>
    </>
  );
}
