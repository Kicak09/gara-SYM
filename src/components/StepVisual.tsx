import { useState } from 'react';
import type { VisualRef } from '../types';
import { BikeView } from './BikeView';
import { CaliperSvg } from './CaliperSvg';
import { ForkSvg } from './ForkSvg';
import { HydraulicSvg } from './HydraulicSvg';
import { SupportSvg } from './SupportSvg';
import { Segmented } from './ui';

const TYPICAL = 'Układ typowy. Porównaj ze schematem OEM swojej wersji.';

export function StepVisual({ visual }: { visual: VisualRef }) {
  const [exploded, setExploded] = useState(visual.kind === 'fork' && !!visual.exploded);
  switch (visual.kind) {
    case 'bike': return <BikeView focus={visual.focus} />;
    case 'support': return <figure className="panel"><SupportSvg /><figcaption className="mt-2 text-base text-mute">Rura jest najniżej, więc szeroka deska oprze się na niej, a nie na silniku.</figcaption></figure>;
    case 'fork': return (
      <figure className="space-y-3">
        <Segmented label="Widok lagi" value={exploded ? 'e' : 'a'} onChange={(v) => setExploded(v === 'e')} options={[{ id: 'a', label: 'Złożona' }, { id: 'e', label: 'Rozłożona' }]} />
        <div className="panel"><ForkSvg exploded={exploded} focus={visual.focus} /></div>
        <figcaption className="text-base text-mute">{TYPICAL}</figcaption>
      </figure>
    );
    case 'caliper': return <figure className="panel"><CaliperSvg focus={visual.focus} /><figcaption className="mt-2 text-base text-mute">Widok z góry. {TYPICAL}</figcaption></figure>;
    case 'hydraulic': return <figure className="panel"><HydraulicSvg axis={visual.axis} c={{ reservoir: 80, old: 40, air: 0, bleeder: 'closed', lever: 'released', hose: true, method: 'classic' }} /></figure>;
  }
}
