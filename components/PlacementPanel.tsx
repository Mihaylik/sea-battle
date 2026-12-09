'use client';

import { SHIPS } from '../lib/game';
import { TEXT } from '../lib/ui';
import type { Orient } from '../hooks/useSeaBattle';

interface Props {
  placed: number;
  orient: Orient;
  onToggleOrient: () => void;
  onUndo: () => void;
  onRandomize: () => void;
  onStart: () => void;
}

export function PlacementPanel({
  placed,
  orient,
  onToggleOrient,
  onUndo,
  onRandomize,
  onStart,
}: Props) {
  const complete = placed === SHIPS.length;
  return (
    <div className="placement">
      <div className="ship-list">
        {SHIPS.map((len, id) => (
          <span
            key={id}
            className={`ship-chip${id < placed ? ' done' : id === placed ? ' current' : ''}`}
          >
            {len}
          </span>
        ))}
      </div>
      <div className="placement-controls">
        <button onClick={onToggleOrient}>
          {orient === 'h' ? TEXT.horizontal : TEXT.vertical}
        </button>
        <button onClick={onUndo} disabled={placed === 0}>{TEXT.undo}</button>
        <button onClick={onRandomize}>{TEXT.random}</button>
        {complete && (
          <button className="start" onClick={onStart}>{TEXT.start}</button>
        )}
      </div>
    </div>
  );
}