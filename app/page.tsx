'use client';

import { useState } from 'react';
import { SHIPS, sunkCells, sunkArea } from '../lib/game';
import { config } from '../lib/config';
import { TEXT } from '../lib/ui';
import { useSeaBattle } from '../hooks/useSeaBattle';
import type { Orient } from '../hooks/useSeaBattle';
import { FleetBoard } from '../components/FleetBoard';
import { EnemyBoard } from '../components/EnemyBoard';
import { PlacementPanel } from '../components/PlacementPanel';
import { Legend } from '../components/Legend';
import { SettingsMenu } from '../components/SettingsMenu';

const EMPTY = new Set<number>();

export default function Home() {
  const { state, place, undo, randomize, start, fireAt, newGame } = useSeaBattle();
  const [orient, setOrient] = useState<Orient>('h');
  const [fillSunk, setFillSunk] = useState<boolean>(config.fillSunkShips);

  const { phase, player, enemy, turn, message, result } = state;
  const placing = phase === 'placing';
  const gameOver = result !== null;

  const placed = player.ships.length;
  const currentLen = placed < SHIPS.length ? SHIPS[placed] : null;

  // Your fleet: reveal sunk ships once hit. Enemy fleet: optionally reveal
  // sunk ships and paint their gap buffer as miss.
  const playerSunk = placed === SHIPS.length ? sunkCells(player) : EMPTY;
  const { sunk: enemySunk, miss: enemyMiss } = fillSunk
    ? sunkArea(enemy, config.gap)
    : { sunk: EMPTY, miss: EMPTY };

  return (
    <main className="main">
      <h1>{TEXT.title}</h1>
      <p className="subtitle">{placing ? TEXT.subtitlePlacing : TEXT.subtitlePlaying}</p>

      <div className={`status${gameOver ? (result === 'win' ? ' win' : ' lose') : ''}`}>
        {message}
      </div>

      {placing && (
        <PlacementPanel
          placed={placed}
          orient={orient}
          onToggleOrient={() => setOrient((o) => (o === 'h' ? 'v' : 'h'))}
          onUndo={undo}
          onRandomize={randomize}
          onStart={start}
        />
      )}

      <div className="boards">
        <FleetBoard
          cells={player.cells}
          placing={placing}
          shots={player.shots}
          sunk={playerSunk}
          orient={orient}
          currentLen={currentLen}
          onPlace={(i) => place(i, orient)}
          onRotate={setOrient}
        />
        <EnemyBoard
          cells={enemy.cells}
          placing={placing}
          shots={enemy.shots}
          sunk={enemySunk}
          miss={enemyMiss}
          clickable={!placing && !gameOver && turn === 'player'}
          onFire={fireAt}
        />
      </div>

      <Legend placing={placing} />

      <div className="controls">
        <SettingsMenu fillSunk={fillSunk} onFillSunkChange={setFillSunk} />
        <button className="new-game" onClick={newGame}>{TEXT.newGame}</button>
      </div>
    </main>
  );
}