import { config } from './config';

export const SIZE = config.size;
// Fleet: one 4-cell, two 3-cell, three 2-cell and four 1-cell ships
export const SHIPS = config.ships;

const MAX_SHIP_ATTEMPTS = 500;
const MAX_FLEET_RETRIES = 100;

export type CellValue = number | null;

export interface Ship {
  id: number;
  len: number;
  cells: number[];
  hits: number;
}

export interface Board {
  cells: CellValue[];
  ships: Ship[];
  shots: boolean[];
}

export type FireResult = 'miss' | 'hit' | 'sunk' | 'win' | null;

export interface FireOutcome {
  board: Board;
  result: FireResult;
  shipLen?: number;
}

function idx(r: number, c: number): number {
  return r * SIZE + c;
}

// Cells for a ship anchored at i, or null if it would leave the board
export function shipCells(i: number, len: number, horizontal: boolean): number[] | null {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const cells: number[] = [];
  for (let k = 0; k < len; k++) {
    const rr = horizontal ? r : r + k;
    const cc = horizontal ? c + k : c;
    if (rr >= SIZE || cc >= SIZE) return null;
    cells.push(idx(rr, cc));
  }
  return cells;
}

// Cells within `gap` of the given cells, excluding the cells themselves
export function gapBuffer(cells: number[], gap: number): Set<number> {
  const own = new Set(cells);
  const out = new Set<number>();
  for (const i of cells) {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    for (let dr = -gap; dr <= gap; dr++) {
      for (let dc = -gap; dc <= gap; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
        const n = idx(nr, nc);
        if (!own.has(n)) out.add(n);
      }
    }
  }
  return out;
}

// True if the cells are empty AND every surrounding cell (incl. diagonals)
// within the configured gap is water: each ship must keep a gap around it.
export function placeable(cells: CellValue[], cs: number[]): boolean {
  for (const i of cs) if (cells[i] !== null) return false;
  for (const n of gapBuffer(cs, config.gap)) if (cells[n] !== null) return false;
  return true;
}

export function emptyBoard(): Board {
  return {
    cells: new Array(SIZE * SIZE).fill(null),
    ships: [],
    shots: new Array(SIZE * SIZE).fill(false),
  };
}

// Try to place ship `id` at a random valid spot; returns null if no spot found
export function placeRandomShip(
  cells: CellValue[],
  id: number
): { cells: CellValue[]; ship: Ship } | null {
  for (let attempt = 0; attempt < MAX_SHIP_ATTEMPTS; attempt++) {
    const cs = shipCells(
      Math.floor(Math.random() * SIZE * SIZE),
      SHIPS[id],
      Math.random() < 0.5
    );
    if (cs && placeable(cells, cs)) {
      const next = cells.slice();
      cs.forEach((j) => (next[j] = id));
      return { cells: next, ship: { id, len: SHIPS[id], cells: cs, hits: 0 } };
    }
  }
  return null;
}

function tryPlaceFleet(): { cells: CellValue[]; ships: Ship[] } | null {
  let cells: CellValue[] = new Array(SIZE * SIZE).fill(null);
  const ships: Ship[] = [];
  for (let id = 0; id < SHIPS.length; id++) {
    const res = placeRandomShip(cells, id);
    if (!res) return null;
    cells = res.cells;
    ships.push(res.ship);
  }
  return { cells, ships };
}

export function randomBoard(): Board {
  for (let t = 0; t < MAX_FLEET_RETRIES; t++) {
    const res = tryPlaceFleet();
    if (res) {
      return {
        cells: res.cells,
        ships: res.ships,
        shots: new Array(SIZE * SIZE).fill(false),
      };
    }
  }
  throw new Error('Could not place the fleet');
}

// Immutable: returns a new board. Result: 'miss' | 'hit' | 'sunk' | 'win' | null
export function fire(board: Board, i: number): FireOutcome {
  if (board.shots[i]) return { board, result: null };
  const shots = board.shots.slice();
  shots[i] = true;
  const shipId = board.cells[i];
  if (shipId === null) return { board: { ...board, shots }, result: 'miss' };
  const ships = board.ships.map((s) => ({ ...s }));
  ships[shipId].hits++;
  const next: Board = { ...board, shots, ships };
  if (ships[shipId].hits === ships[shipId].len) {
    const allSunk = ships.every((s) => s.hits === s.len);
    return { board: next, result: allSunk ? 'win' : 'sunk', shipLen: ships[shipId].len };
  }
  return { board: next, result: 'hit' };
}

function neighbors(i: number): number[] {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out: number[] = [];
  if (r > 0) out.push(idx(r - 1, c));
  if (r < SIZE - 1) out.push(idx(r + 1, c));
  if (c > 0) out.push(idx(r, c - 1));
  if (c < SIZE - 1) out.push(idx(r, c + 1));
  return out;
}

// Simple bot: random shots; on a hit, target neighboring cells from a queue.
// Pure functions — the queue lives in game state.

export function botChoose(
  board: Board,
  queue: number[]
): { index: number; queue: number[] } {
  const rest = queue.slice();
  while (rest.length > 0) {
    const i = rest.pop()!;
    if (!board.shots[i]) return { index: i, queue: rest };
  }
  const free: number[] = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (!board.shots[i]) free.push(i);
  return { index: free[Math.floor(Math.random() * free.length)], queue: rest };
}

// After a shot: queue neighbors on a hit, drop the sunk ship's cells on a sink.
export function botLearn(
  board: Board,
  queue: number[],
  i: number,
  result: FireResult
): number[] {
  if (result === 'hit') {
    return [...queue, ...neighbors(i).filter((n) => !board.shots[n])];
  }
  if (result === 'sunk') {
    const sid = board.cells[i];
    if (sid !== null) {
      const sunkCells = new Set(board.ships[sid].cells);
      return queue.filter((q) => !sunkCells.has(q));
    }
  }
  return queue;
}

// Cell indices of fully sunk ships
export function sunkCells(board: Board): Set<number> {
  const out = new Set<number>();
  for (const s of board.ships) {
    if (s.hits === s.len) s.cells.forEach((c) => out.add(c));
  }
  return out;
}

// Sunk ship cells plus the gap buffer around them (rendered as miss — no ship
// can ever occupy those cells)
export function sunkArea(
  board: Board,
  gap: number
): { sunk: Set<number>; miss: Set<number> } {
  const sunk = sunkCells(board);
  const miss = new Set<number>();
  for (const s of board.ships) {
    if (s.hits !== s.len) continue;
    for (const n of gapBuffer(s.cells, gap)) miss.add(n);
  }
  return { sunk, miss };
}