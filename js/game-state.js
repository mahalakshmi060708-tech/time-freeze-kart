export function createGameState() {
  return {
    mode: "running",
    elapsed: 0,
    collisions: 0,
    collisionFlash: 0,
    freezeActive: false,
    player: {
      x: 180,
      y: 270,
      radius: 17,
      speed: 270,
      angle: 0,
    },
    hazards: [
      { x: 430, baseY: 210, y: 210, radius: 20, phase: 0 },
      { x: 660, baseY: 340, y: 340, radius: 20, phase: 2.1 },
      { x: 805, baseY: 220, y: 220, radius: 20, phase: 4.2 },
    ],
  };
}

export function togglePause(state) {
  if (state.mode === "running") {
    state.mode = "paused";
  } else if (state.mode === "paused") {
    state.mode = "running";
  }
}
