'use client';

import type { CellValue } from '../lib/game';
import { CELL, TEXT } from '../lib/ui';

interface Props {
  cells: CellValue[];
  placing: boolean;
  shots: boolean[];
  sunk: Set<number>;
  miss: Set<number>;
  clickable: boolean;
  onFire: (i: number) => void;
}

export function EnemyBoard({ cells, placing, shots, sunk, miss, clickable, onFire }: Props) {
  return (
    <section className="board-panel">
      <div className="board-title">
        {placing ? TEXT.enemyTitlePlacing : TEXT.enemyTitle}
      </div>
      <div className="grid">
        {cells.map((shipId, i) => {
          const cls: string[] = [CELL.base];
          if (sunk.has(i)) cls.push(CELL.sunk);
          else if (miss.has(i)) cls.push(CELL.miss);
          else if (shots[i]) cls.push(shipId !== null ? CELL.hit : CELL.miss);
          else if (clickable) cls.push(CELL.clickable);
          return <div key={i} className={cls.join(' ')} onClick={() => onFire(i)} />;
        })}
      </div>
    </section>
  );
}