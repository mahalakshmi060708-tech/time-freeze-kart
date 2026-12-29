export function createCollectibles(level = 1) {
  if (level === 4) {
    return [
      { id: 201, type: "energy", x: 300, y: 92, radius: 13, phase: 0.3, respawnDelay: 150, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 202, type: "energy", x: 830, y: 205, radius: 13, phase: 1.7, respawnDelay: 150, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 203, type: "energy", x: 620, y: 448, radius: 13, phase: 3.1, respawnDelay: 150, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 204, type: "energy", x: 136, y: 390, radius: 13, phase: 4.5, respawnDelay: 150, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 205, x: 260, y: 92, radius: 11, phase: 0.2, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 206, x: 700, y: 448, radius: 11, phase: 3.5, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 207, x: 136, y: 215, radius: 11, phase: 5.7, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    ];
  }

  if (level === 3) {
    return [
      { id: 101, type: "energy", x: 300, y: 92, radius: 13, phase: 0.3, respawnDelay: 120, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 102, type: "energy", x: 830, y: 205, radius: 13, phase: 1.7, respawnDelay: 120, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 103, type: "energy", x: 620, y: 448, radius: 13, phase: 3.1, respawnDelay: 120, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 104, type: "energy", x: 136, y: 390, radius: 13, phase: 4.5, respawnDelay: 120, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 105, x: 260, y: 92, radius: 11, phase: 0.2, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 106, x: 700, y: 448, radius: 11, phase: 3.5, collected: false, respawnTimer: 0, spawnRemaining: 0 },
      { id: 107, x: 136, y: 215, radius: 11, phase: 5.7, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    ];
  }

  return [
    { id: 1, x: 260, y: 92, radius: 11, phase: 0.2, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 2, x: 640, y: 92, radius: 11, phase: 1.3, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 3, x: 830, y: 180, radius: 11, phase: 2.4, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 4, x: 700, y: 448, radius: 11, phase: 3.5, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 5, x: 320, y: 448, radius: 11, phase: 4.6, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 6, x: 136, y: 215, radius: 11, phase: 5.7, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 7, x: 150, y: 410, radius: 11, phase: 6.8, collected: false, respawnTimer: 0, spawnRemaining: 0 },
  ];
}

export function updateCollectibles(state, delta) {
  state.collectNoticeTimer = Math.max(0, state.collectNoticeTimer - delta);

  for (const collectible of state.collectibles) {
    if (collectible.collected) {
      collectible.respawnTimer = Math.max(0, collectible.respawnTimer - delta);
      if (collectible.respawnTimer === 0) {
        collectible.collected = false;
        collectible.spawnRemaining = 0.75;
      }
    } else {
      collectible.spawnRemaining = Math.max(0, collectible.spawnRemaining - delta);
    }
  }
}
