import { useEffect, useRef, useState } from 'react';
import { ADDONS, ADDON_BY_ID, FIT_HINT, FIT_LABEL, GROUP_LABEL, HIDDEN_MODS, type Addon, type AddonFit, type AddonGroup, type AddonLink } from '../data/addons';
import { toggleAddon, wearing } from '../engine/addons';
import { go, useApp } from '../hooks/app';
import { useInsets, useStage } from '../three/stage';
import { Badge, Icon, Note, type Tone } from '../components/ui';
import { ViewButtons } from '../components/ViewButtons';

const FIT_TONE: Record<AddonFit, Tone> = { stock: 'ok', model: 'ok', universal: 'warn', sister: 'warn' };
const GROUPS = Object.keys(GROUP_LABEL) as AddonGroup[];
const HOME = { t: [0, 0.62, 0] as [number, number, number], az: 38, el: 13, d: 3.5 };

const Links = ({ links }: { links: AddonLink[] }) => links.length === 0 ? null : (
  <ul className="space-y-1">{links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-2 text-wolf underline underline-offset-4"><Icon name="link" className="size-5" />{l.label}</a></li>)}</ul>
);

export function Addons({ id }: { id?: string }) {
  const { state, dispatch } = useApp();
  const { stage } = useStage();
  const sheet = useRef<HTMLElement>(null);
  const item = id ? ADDON_BY_ID[id] : undefined;
  const [group, setGroup] = useState<AddonGroup | 'inne'>(item?.group ?? 'wiatr');
  useInsets(sheet, 72);
  const on = state.addons;
  useEffect(() => {
    if (!stage) return;
    // Otwarta karta przymierza część od razu, nawet gdy jeszcze jej nie zostawiono na motocyklu.
    const list = item && !on.includes(item.id) ? toggleAddon(on, item.id) : on, w = wearing(list);
    stage.wear(w.on, w.off);
  }, [stage, item, on]);
  useEffect(() => { stage?.rest(item ? item.view : HOME); }, [stage, item]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-(--nav-top) z-10 flex lg:right-[27rem] items-start justify-between gap-3 p-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
        <div><h1 className="hud-text text-4xl">Dodatki</h1><p className="hud-text">{on.length ? `Na motocyklu: ${on.length}` : 'Przymierz na swoim Wolfie'}</p></div>
        <ViewButtons />
      </header>
      <section ref={sheet} className="sheet" aria-label="Dodatki do motocykla">
        {item ? <Detail a={item} on={on.includes(item.id)} toggle={() => dispatch({ type: 'ADDON', id: item.id })} back={() => { setGroup(item.group); go('dodatki'); }} /> : (
          <>
            <div className="flex gap-2 overflow-x-auto p-4 pb-3" role="group" aria-label="Rodzaj dodatku">
              {[...GROUPS, 'inne' as const].map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={`min-h-12 shrink-0 rounded-full border px-4 font-semibold ${group === g ? 'border-wolf bg-wolf text-bg' : 'border-line bg-raised'}`}>{g === 'inne' ? 'Niewidoczne z zewnątrz' : GROUP_LABEL[g]}</button>
              ))}
            </div>
            <div className="sheet-scroll">
              {group === 'inne' ? (
                <ul className="space-y-5">{HIDDEN_MODS.map((m) => <li key={m.name}><h2 className="text-xl">{m.name}</h2><p className="text-base text-mute">{m.en}</p><p className="mt-1 max-w-prose">{m.text}</p><Links links={m.links} /></li>)}</ul>
              ) : (
                <ul className="divide-y divide-line">{ADDONS.filter((a) => a.group === group).map((a) => <Row key={a.id} a={a} on={on.includes(a.id)} toggle={() => { dispatch({ type: 'ADDON', id: a.id }); stage?.look(a.view); }} />)}</ul>
              )}
              {on.length > 0 && <button type="button" className="btn btn-quiet mt-3 w-full" onClick={() => { dispatch({ type: 'ADDONS_CLEAR' }); stage?.look(HOME); }}>Zdejmij wszystko ({on.length})</button>}
            </div>
          </>
        )}
      </section>
    </>
  );
}

function Row({ a, on, toggle }: { a: Addon; on: boolean; toggle: () => void }) {
  return (
    <li className="flex items-center gap-2">
      <button type="button" onClick={() => go(`dodatki/${a.id}`)} className="min-h-16 min-w-0 flex-1 py-2 text-left active:bg-raised">
        <span className="block font-head text-xl leading-tight">{a.name}</span><span className={`text-base ${FIT_TONE[a.fit] === 'ok' ? 'text-ok' : 'text-warn'}`}>{FIT_LABEL[a.fit]}</span>
      </button>
      <button type="button" role="switch" aria-checked={on} aria-label={`${a.name}: pokaż na motocyklu`} onClick={toggle} className="flex min-h-12 w-16 shrink-0 items-center justify-center">
        <span className={`flex h-8 w-14 items-center rounded-full border-2 p-1 ${on ? 'justify-end border-wolf bg-wolf' : 'justify-start border-line bg-bg'}`}><span className={`size-5 rounded-full ${on ? 'bg-bg' : 'bg-mute'}`} /></span>
      </button>
    </li>
  );
}

function Detail({ a, on, toggle, back }: { a: Addon; on: boolean; toggle: () => void; back: () => void }) {
  return (
    <>
      <div className="flex items-start gap-2 p-4 pb-2">
        <button type="button" className="hud-btn" aria-label="Wróć do listy dodatków" onClick={back}><Icon name="back" /></button>
        <div className="min-w-0 flex-1"><h2 className="text-2xl">{a.name}</h2><p className="text-base text-mute">{a.en}</p></div>
      </div>
      <div className="sheet-scroll space-y-4">
        <p className="max-w-prose text-lg leading-snug">{a.gives}</p>
        <div><Badge tone={FIT_TONE[a.fit]}>{FIT_LABEL[a.fit]}</Badge><p className="mt-1 text-base text-mute">{FIT_HINT[a.fit]}</p></div>
        <p className="max-w-prose">{a.known}</p>
        {a.needs && <p className="text-base">Zakłada się razem z: {ADDON_BY_ID[a.needs]!.name.toLowerCase()}.</p>}
        <div><h3 className="text-xl">Zanim kupisz</h3><ul className="mt-1 list-disc space-y-1 pl-5">{a.check.map((c) => <li key={c}>{c}</li>)}</ul></div>
        {a.law && <Note tone="warn" title="Przepisy"><p>{a.law}</p></Note>}
        {a.price && <p className="text-base"><span className="font-semibold">Cena: </span>{a.price}</p>}
        <Links links={a.links} />
      </div>
      <div className="border-t border-line p-3"><button type="button" className={`btn min-h-14 w-full justify-center text-lg ${on ? 'btn-quiet' : 'btn-main'}`} onClick={toggle}>{on ? 'Zdejmij z motocykla' : 'Zostaw na motocyklu'}</button></div>
    </>
  );
}
