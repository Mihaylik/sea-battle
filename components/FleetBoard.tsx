'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { shipCells, placeable } from '../lib/game';
import type { CellValue } from '../lib/game';
import { CELL, TEXT } from '../lib/ui';
import type { Orient } from '../hooks/useSeaBattle';

interface Props {
  cells: CellValue[];
  placing: boolean;
  shots: boolean[];
  sunk: Set<number>;
  orient: Orient;
  currentLen: number | null;
  onPlace: (i: number) => void;
  onRotate: (o: Orient) => void;
}

export function FleetBoard({
  cells,
  placing,
  shots,
  sunk,
  orient,
  currentLen,
  onPlace,
  onRotate,
}: Props) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  // Scroll over the grid to rotate the ship being placed.
  useEffect(() => {
    if (!placing) return;
    const el = gridRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY === 0) return;
      onRotate(e.deltaY > 0 ? 'v' : 'h');
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [placing, onRotate]);

  // Empty cells where the current ship (length + orientation) cannot be anchored
  const blocked = useMemo(() => {
    const out = new Set<number>();
    if (!placing || currentLen === null) return out;
    cells.forEach((shipId, i) => {
      if (shipId !== null) return;
      const cs = shipCells(i, currentLen, orient === 'h');
      if (!cs || !placeable(cells, cs)) out.add(i);
    });
    return out;
  }, [placing, cells, currentLen, orient]);

  // Hover preview during placement (only for a valid anchor)
  let preview = new Set<number>();
  if (placing && hover !== null && currentLen !== null && !blocked.has(hover)) {
    const cs = shipCells(hover, currentLen, orient === 'h');
    if (cs && placeable(cells, cs)) preview = new Set(cs);
  }

  return (
    <section className="board-panel">
      <div className="board-title">
        {placing ? TEXT.fleetTitlePlacing : TEXT.fleetTitle}
      </div>
      <div className="grid" ref={gridRef}>
        {cells.map((shipId, i) => {
          const cls: string[] = [CELL.base];
          if (placing) {
            if (shipId !== null) cls.push(CELL.ship);
            else if (preview.has(i)) cls.push(CELL.preview);
            else if (blocked.has(i)) cls.push(CELL.previewBad);
            cls.push(CELL.clickable);
          } else if (shots[i]) {
            if (shipId !== null && sunk.has(i)) cls.push(CELL.sunk);
            else cls.push(shipId !== null ? CELL.hit : CELL.miss);
          } else if (shipId !== null) {
            cls.push(CELL.ship);
          }
          return (
            <div
              key={i}
              className={cls.join(' ')}
              onClick={placing ? () => onPlace(i) : undefined}
              onMouseEnter={placing ? () => setHover(i) : undefined}
              onMouseLeave={placing ? () => setHover(null) : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}