export function createCollectibles() {
  return [
    { id: 1, x: 260, y: 92, radius: 11, phase: 0.2, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 2, x: 640, y: 92, radius: 11, phase: 1.3, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 3, x: 830, y: 180, radius: 11, phase: 2.4, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 4, x: 700, y: 448, radius: 11, phase: 3.5, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 5, x: 320, y: 448, radius: 11, phase: 4.6, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 6, x: 136, y: 215, radius: 11, phase: 5.7, collected: false, respawnTimer: 0, spawnRemaining: 0 },
    { id: 7, x: 136, y: 420, radius: 11, phase: 6.8, collected: false, respawnTimer: 0, spawnRemaining: 0 },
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
