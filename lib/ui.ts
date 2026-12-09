// Display strings, legend, and cell class names.

export const TEXT = {
  title: '⚓ Sea Battle',
  subtitlePlacing:
    'Deploy your fleet — ships keep a 1-cell gap; scroll over the grid to rotate',
  subtitlePlaying: 'Enemy fleet is hidden — find and sink it',
  fleetTitlePlacing: 'Your fleet — deploying',
  fleetTitle: 'Your fleet',
  enemyTitlePlacing: 'Enemy waters — hidden',
  enemyTitle: 'Enemy waters',
  horizontal: '↔ Horizontal',
  vertical: '↕ Vertical',
  undo: 'Undo',
  random: '🎲 Random',
  start: '▶ Start',
  settings: '⚙ Settings',
  fillSunk: 'Fill killed ship space',
  newGame: 'New game',
} as const;

// In-game feedback messages (used by the game hook)
export const MSG = {
  deploy: (len: number) => `Deploy your fleet — click a cell to place the ${len}-cell ship`,
  placed: (next: number) => `Ship placed — now place the ${next}-cell ship`,
  allPlaced: 'All ships deployed — press ▶ Start when ready',
  invalid: 'Invalid placement — the ship must fit and keep a 1-cell gap',
  randomized: 'Fleet deployed randomly — press ▶ Start when ready',
  start: 'Fleet deployed — your turn, click on enemy waters',
  undo: (len: number) => `Ship removed — place the ${len}-cell ship`,
  playerTurn: 'Your turn — click a cell on the enemy field',
  hit: 'Hit! Fire again',
  sunk: 'Enemy ship sunk! Fire again',
  miss: 'Miss — the bot is taking aim…',
  botHit: 'The bot hit your ship — it shoots again',
  win: 'You sank the enemy fleet — victory!',
  lose: 'The bot sank your whole fleet. You lose!',
} as const;

export interface LegendItem {
  label: string;
  color: string;
  placingOnly?: boolean;
}

export const LEGEND: LegendItem[] = [
  { label: 'water', color: '#16436e' },
  { label: 'ship', color: '#3d7ec2' },
  { label: 'hit', color: '#c0392b' },
  { label: 'sunk', color: '#7b1f14' },
  { label: 'preview', color: '#1f9d6b', placingOnly: true },
];

export const CELL = {
  base: 'cell',
  ship: 'ship',
  hit: 'hit',
  miss: 'miss',
  sunk: 'sunk',
  preview: 'preview',
  previewBad: 'preview-bad',
  clickable: 'clickable',
} as const;