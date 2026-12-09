// Game configuration — adjust the rules here.

export const config = {
  // Board size (NxN grid)
  size: 10,
  // Fleet composition: ship lengths
  ships: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1],
  // Minimum gap between ships (in cells)
  gap: 1,
  // Delay between the bot's shots, ms
  botDelayMs: 400,
  // Default for the "Fill killed ship space" setting: paint a sunk ship's
  // cells and the gap buffer around it as sunk on the enemy board
  fillSunkShips: true,
} as const;