import { useState } from 'react';
import { HOTSPOT_BY_ID, HOTSPOTS } from '../data/photos';
import { usePhotos, type PhotoView } from '../hooks/usePhotos';
import { BikeSvg, SCHEMATIC_POINTS } from './BikeSvg';
import { Segmented } from './ui';
import { MODULE_BY_ID } from '../data/procedures';
import { go } from '../hooks/app';

type Points = Record<string, { x: number; y: number }>;

const Pins = ({ points, focus, active, onPick }: { points: Points; focus?: string[]; active: string | null; onPick: (id: string) => void }) => (
  <>
    {Object.entries(points).filter(([id]) => HOTSPOT_BY_ID[id] && (!focus || focus.includes(id))).map(([id, p]) => {
      const h = HOTSPOT_BY_ID[id]!;
      return (
        <button key={id} type="button" aria-label={h.label} aria-pressed={active === id} onClick={() => onPick(id)}
          className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <span className={`block rounded-full border-2 border-bg ring-2 ${active === id ? 'size-7' : 'size-4'} ${h.danger ? 'bg-stop ring-stop' : 'bg-ink ring-bg'}`} />
        </button>
      );
    })}
  </>
);

/** Ten sam zestaw punktów na schemacie i na zdjęciu użytkownika. */
export function BikeView({ focus, editable = false }: { focus?: string[]; editable?: boolean }) {
  const { views, setHotspot } = usePhotos();
  const [mode, setMode] = useState<'svg' | 'photo'>('svg');
  const [picked, setPicked] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [placing, setPlacing] = useState<string | null>(null);

  // Kadry całego motocykla: dzienne przed wieczornymi, a przy kroku najpierw te, na których widać szukany punkt.
  const photos = views.filter((v) => v.url && ['02', '03', '03b', '03c', '03d'].includes(v.slot.id));
  const score = (v: PhotoView) => (focus ? focus.filter((f) => v.hotspots[f]).length * 10 : 0) + (v.slot.dusk ? 0 : 1) + (v.own ? 1 : 0);
  const best = [...photos].sort((a, b) => score(b) - score(a))[0];
  const view = photos.find((v) => v.slot.id === slotId) ?? best;
  const points = mode === 'svg' ? SCHEMATIC_POINTS : view?.hotspots ?? {};
  const visible = Object.keys(points).filter((id) => !focus || focus.includes(id));
  const active = picked && visible.includes(picked) ? picked : focus?.find((f) => visible.includes(f)) ?? null;
  const spot = active ? HOTSPOT_BY_ID[active] : null;

  return (
    <div className="space-y-3">
      <Segmented label="Widok motocykla" value={mode} onChange={setMode} options={[{ id: 'svg', label: 'Schemat' }, { id: 'photo', label: 'Mój motocykl' }]} />
      {mode === 'svg' && <div className="relative overflow-hidden rounded-lg bg-panel"><BikeSvg /><Pins points={points} focus={focus} active={active} onPick={setPicked} /></div>}
      {mode === 'photo' && !view && (
        <div className="panel space-y-3 text-center">
          <p>Nie ma jeszcze zdjęć. Dodaj je z telefonu, zostaną tylko w nim.</p>
          <button type="button" className="btn btn-main" onClick={() => go('motocykl')}>Dodaj zdjęcia</button>
        </div>
      )}
      {mode === 'photo' && view && (
        <>
          <div className="relative mx-auto w-fit overflow-hidden rounded-lg bg-panel">
            <img src={view.url!} alt={view.slot.title} className={`block max-h-[70dvh] max-w-full ${placing ? 'cursor-crosshair' : ''}`}
              onClick={(e) => {
                if (!placing) return;
                const r = e.currentTarget.getBoundingClientRect();
                void setHotspot(view, placing, { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                setPicked(placing); setPlacing(null);
              }} />
            {!placing && <Pins points={points} focus={focus} active={active} onPick={setPicked} />}
          </div>
          {view.slot.dusk && !view.own && <p className="text-base text-warn">Zdjęcie wieczorne. Dodaj dzienne, żeby punkty były dokładne.</p>}
          {focus && !visible.length && <p className="text-base text-mute">Na tym zdjęciu tego miejsca nie widać. Zobacz schemat.</p>}
          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((v) => (
                <button key={v.slot.id} type="button" aria-pressed={v === view} onClick={() => setSlotId(v.slot.id)}
                  className={`btn shrink-0 ${v === view ? 'border border-wolf bg-raised text-wolf' : 'btn-quiet'}`}>{v.slot.title}</button>
              ))}
            </div>
          )}
          {editable && (
            <label className="block space-y-1">
              <span className="text-base text-mute">{placing ? 'Dotknij zdjęcia w tym miejscu.' : 'Popraw położenie punktu'}</span>
              <select className="field" value={placing ?? ''} onChange={(e) => setPlacing(e.target.value || null)}>
                <option value="">Wybierz punkt</option>
                {HOTSPOTS.map((h) => <option key={h.id} value={h.id}>{h.label}</option>)}
              </select>
            </label>
          )}
        </>
      )}
      {spot ? (
        <div className={`panel border-l-4 ${spot.danger ? 'border-stop' : 'border-wolf'}`} aria-live="polite">
          <h3 className="text-2xl">{spot.label}</h3>
          <p>{spot.text}</p>
          {!focus && spot.module && <button type="button" className="btn btn-quiet mt-3" onClick={() => go(`praca/${spot.module}`)}>Otwórz: {MODULE_BY_ID[spot.module].short}</button>}
        </div>
      ) : !focus && (mode === 'svg' || view) && <p className="text-base text-mute">Dotknij punktu, żeby zobaczyć, co tam jest.</p>}
    </div>
  );
}
