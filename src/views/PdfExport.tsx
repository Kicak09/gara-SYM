import { useCallback, useEffect, useRef, useState } from 'react';
import type { ModuleDef } from '../types';
import { completeness } from '../engine/prepare';
import { go, useApp } from '../hooks/app';
import { useStage } from '../three/stage';
import { Icon, Note, PageTitle } from '../components/ui';

type Work = { at: 'busy'; done: number; total: number; title: string } | { at: 'ready'; file: File; url: string; pages: number; pictures: number } | { at: 'error' };
const slug = (s: string) => s.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Instrukcja obrazkowa do wydruku albo na telefon, złożona z klatek animacji. */
export function PdfExport({ mod }: { mod: ModuleDef }) {
  const { state } = useApp();
  const { stage, mod: lib, status } = useStage();
  const [work, setWork] = useState<Work>({ at: 'busy', done: 0, total: 0, title: '' }), [round, setRound] = useState(0);
  const latest = useRef(state); latest.current = state;
  const c = completeness(state, [mod.id]), missing = c.sizes.total - c.sizes.done;
  const wait = status === 'loading' || status === 'idle';
  useEffect(() => {
    if (wait) return;
    const stop = new AbortController(); let url = '';
    setWork({ at: 'busy', done: 0, total: 0, title: '' });
    void (async () => {
      try {
        const { makeGuide } = await import('../pdf');
        const g = await makeGuide({ mod, state: latest.current, three: stage && lib ? { stage, lib } : null, signal: stop.signal, onProgress: (done, total, title) => { if (!stop.signal.aborted) setWork({ at: 'busy', done, total, title }); } });
        if (stop.signal.aborted) return;
        const file = new File([g.bytes as BlobPart], `wolf-${slug(mod.title)}.pdf`, { type: 'application/pdf' }); url = URL.createObjectURL(file);
        setWork({ at: 'ready', file, url, pages: g.pages, pictures: g.pictures });
      } catch { if (!stop.signal.aborted) setWork({ at: 'error' }); }
    })();
    return () => { stop.abort(); if (url) URL.revokeObjectURL(url); };
  }, [wait, stage, lib, mod, round]);
  const share = useCallback(() => { if (work.at === 'ready') void navigator.share({ files: [work.file], title: mod.title }).catch(() => undefined); }, [work, mod]);
  const canShare = work.at === 'ready' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [work.file] });
  return (
    <div className="fixed inset-0 z-20 overflow-y-auto bg-bg">
      <div className="mx-auto max-w-xl space-y-6 px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <button type="button" className="hud-btn" onClick={() => go(`praca/${mod.id}`)}><Icon name="back" />Przygotowanie</button>
        <PageTitle sub={mod.title}>Instrukcja obrazkowa w PDF</PageTitle>
        <div aria-live="polite">
          {work.at === 'busy' && (
            <div className="panel space-y-3">
              <p className="font-semibold">{work.total ? `Obrazek ${work.done} z ${work.total}` : 'Przygotowuję model'}</p>
              <div className="h-2 overflow-hidden rounded bg-raised"><div className="h-full origin-left bg-wolf" style={{ transform: `scaleX(${work.total ? work.done / work.total : 0})` }} /></div>
              <p className="min-h-6 text-mute">{work.title}</p>
            </div>
          )}
          {work.at === 'error' && <Note tone="stop" title="Nie udało się złożyć pliku"><p>Zamknij inne karty i spróbuj jeszcze raz.</p><button type="button" className="btn btn-main mt-3" onClick={() => setRound(round + 1)}>Spróbuj ponownie</button></Note>}
          {work.at === 'ready' && (
            <div className="panel space-y-4">
              <p className="flex items-center gap-3 text-xl"><Icon name="file" className="size-8 text-wolf" /><span>Gotowe<span className="num block text-base text-mute">strony: {work.pages}{work.pictures > 0 && `, obrazki: ${work.pictures}, ${(work.file.size / 1048576).toLocaleString('pl-PL', { maximumFractionDigits: 1 })} MB`}</span></span></p>
              <a className="btn btn-main min-h-14 w-full text-lg" href={work.url} download={work.file.name}>Zapisz PDF</a>
              {canShare && <button type="button" className="btn btn-quiet w-full" onClick={share}><Icon name="share" className="size-5" />Udostępnij lub wydrukuj</button>}
              <a className="btn btn-quiet w-full" href={work.url} target="_blank" rel="noreferrer">Otwórz podgląd</a>
              {work.pictures === 0 && <p className="text-mute">To urządzenie nie pokazuje grafiki 3D, więc w pliku jest sam tekst.</p>}
            </div>
          )}
        </div>
        {missing > 0 && <Note tone="warn"><p>Do tej pracy brakuje jeszcze rozmiarów: {missing}. W pliku będą obrazki tych śrub i miejsce na wynik pomiaru.</p><button type="button" className="btn btn-quiet mt-3" onClick={() => go(`ustawienia/klucze/${mod.id}`)}>Uzupełnij najpierw rozmiary</button></Note>}
        <p className="text-mute">W pliku są narzędzia, dobór kluczy i każdy krok w obrazkach z modelu 3D, razem z Twoimi zapisanymi rozmiarami. Nie ma w nim numeru VIN ani zdjęć.</p>
      </div>
    </div>
  );
}
