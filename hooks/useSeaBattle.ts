'use client';

import { useCallback, useEffect, useReducer } from 'react';
import {
  SHIPS,
  emptyBoard,
  fire,
  placeRandomShip,
  placeable,
  randomBoard,
  shipCells,
  botChoose,
  botLearn,
} from '../lib/game';
import type { Board } from '../lib/game';
import { config } from '../lib/config';
import { MSG } from '../lib/ui';

export type Orient = 'h' | 'v';
export type Phase = 'placing' | 'playing';
export type Turn = 'player' | 'bot';
export type Result = 'win' | 'lose' | null;

export interface GameState {
  phase: Phase;
  // The player's fleet board: filled while placing, shot at during play
  player: Board;
  // The bot's hidden fleet board: the player shoots at it
  enemy: Board;
  // Bot AI targeting queue
  queue: number[];
  turn: Turn;
  message: string;
  result: Result;
  // Increments on every bot shot so the bot-turn effect re-fires on hits
  botTick: number;
}

export type Action =
  | { type: 'place'; index: number; orient: Orient }
  | { type: 'undo' }
  | { type: 'randomize' }
  | { type: 'start' }
  | { type: 'fire'; index: number }
  | { type: 'botMove'; index: number; queue: number[] }
  | { type: 'newGame' };

function initialState(): GameState {
  return {
    phase: 'placing',
    player: emptyBoard(),
    enemy: randomBoard(),
    queue: [],
    turn: 'player',
    message: MSG.deploy(SHIPS[0]),
    result: null,
    botTick: 0,
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'newGame':
      return initialState();

    case 'place': {
      const done = state.player.ships.length;
      if (state.phase !== 'placing' || done >= SHIPS.length) return state;
      const cs = shipCells(action.index, SHIPS[done], action.orient === 'h');
      if (!cs || !placeable(state.player.cells, cs)) {
        return { ...state, message: MSG.invalid };
      }
      const cells = state.player.cells.slice();
      cs.forEach((j) => (cells[j] = done));
      const ships = [...state.player.ships, { id: done, len: SHIPS[done], cells: cs, hits: 0 }];
      return {
        ...state,
        player: { ...state.player, cells, ships },
        message:
          ships.length === SHIPS.length ? MSG.allPlaced : MSG.placed(ships.length),
      };
    }

    case 'undo': {
      const ships = state.player.ships;
      if (!ships.length) return state;
      const cells = state.player.cells.slice();
      ships[ships.length - 1].cells.forEach((j) => (cells[j] = null));
      const next = ships.slice(0, -1);
      return {
        ...state,
        player: { ...state.player, cells, ships: next },
        message: MSG.undo(SHIPS[next.length]),
      };
    }

    case 'randomize': {
      let { cells, ships } = state.player;
      for (let id = ships.length; id < SHIPS.length; id++) {
        const res = placeRandomShip(cells, id);
        if (!res) break; // practically unreachable on a 10x10 board
        cells = res.cells;
        ships = [...ships, res.ship];
      }
      return {
        ...state,
        player: { ...state.player, cells, ships },
        message: MSG.randomized,
      };
    }

    case 'start': {
      if (state.phase !== 'placing' || state.player.ships.length !== SHIPS.length) {
        return state;
      }
      return { ...state, phase: 'playing', message: MSG.start };
    }

    case 'fire': {
      if (state.phase !== 'playing' || state.turn !== 'player' || state.result) {
        return state;
      }
      const res = fire(state.enemy, action.index);
      if (res.result === null) return state;
      if (res.result === 'win') {
        return { ...state, enemy: res.board, result: 'win', message: MSG.win };
      }
      if (res.result === 'miss') {
        return { ...state, enemy: res.board, turn: 'bot', message: MSG.miss };
      }
      return {
        ...state,
        enemy: res.board,
        message: res.result === 'sunk' ? MSG.sunk : MSG.hit,
      };
    }

    case 'botMove': {
      if (state.phase !== 'playing' || state.turn !== 'bot' || state.result) {
        return state;
      }
      const res = fire(state.player, action.index);
      const base: GameState = {
        ...state,
        player: res.board,
        queue: botLearn(res.board, action.queue, action.index, res.result),
        botTick: state.botTick + 1,
      };
      if (res.result === 'win') {
        return { ...base, result: 'lose', message: MSG.lose };
      }
      if (res.result === 'hit') {
        return { ...base, message: MSG.botHit };
      }
      return { ...base, turn: 'player', message: MSG.playerTurn };
    }
  }
}

export function useSeaBattle() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  // Bot turn is data-driven: whenever it's the bot's turn, schedule its next
  // shot. The shot is chosen here (outside the reducer) and passed in as an
  // action so the reducer stays pure. botTick re-triggers after a hit, when
  // the bot keeps the turn.
  useEffect(() => {
    if (state.phase !== 'playing' || state.turn !== 'bot' || state.result) return;
    const timer = setTimeout(() => {
      const { index, queue } = botChoose(state.player, state.queue);
      dispatch({ type: 'botMove', index, queue });
    }, config.botDelayMs);
    return () => clearTimeout(timer);
  }, [state.phase, state.turn, state.result, state.botTick, state.player, state.queue]);

  const place = useCallback(
    (index: number, orient: Orient) => dispatch({ type: 'place', index, orient }),
    []
  );
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const randomize = useCallback(() => dispatch({ type: 'randomize' }), []);
  const start = useCallback(() => dispatch({ type: 'start' }), []);
  const fireAt = useCallback((index: number) => dispatch({ type: 'fire', index }), []);
  const newGame = useCallback(() => dispatch({ type: 'newGame' }), []);

  return { state, place, undo, randomize, start, fireAt, newGame };
}