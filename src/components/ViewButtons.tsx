import { useEffect, useState } from 'react';
import { useStage } from '../three/stage';
import { Icon } from './ui';

/** Przybliżanie i powrót kamery bez gestów. Powrót pojawia się dopiero, gdy ktoś poruszy kamerą. */
export function ViewButtons() {
  const { stage } = useStage();
  const [moved, setMoved] = useState(false);
  useEffect(() => { if (!stage) return; stage.onMoved = setMoved; return () => { stage.onMoved = null; }; }, [stage]);
  if (!stage) return null;
  return (
    <div className="pointer-events-auto flex gap-2">
      {moved && <button type="button" className="hud-btn" onClick={() => stage.recenter()}><Icon name="target" className="size-5" />Wróć</button>}
      <button type="button" className="hud-btn" aria-label="Obróć motocykl" onClick={() => stage.nudge({ az: 45 })}><Icon name="replay" className="size-5" /></button>
      <button type="button" className="hud-btn" aria-label="Przybliż" onClick={() => stage.nudge({ zoom: 0.8 })}><Icon name="plus" className="size-5" /></button>
    </div>
  );
}
