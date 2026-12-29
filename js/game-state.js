export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });

export function createGameState() {
  return {
    mode: "running",
    elapsed: 0,
    collisions: 0,
    collisionFlash: 0,
    freezeActive: false,
    player: {
      ...KART_START,
      radius: 17,
      speed: 270,
      wheelSpin: 0,
      steeringAngle: 0,
      animationTime: 0,
      isMoving: false,
    },
    hazards: [
      { x: 470, baseY: 100, y: 100, radius: 20, amplitude: 20, phase: 0 },
      { x: 830, baseY: 270, y: 270, radius: 20, amplitude: 50, phase: 2.1 },
      { x: 540, baseY: 440, y: 440, radius: 20, amplitude: 20, phase: 4.2 },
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
