export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });
export const FREEZE_DURATION = 3;
export const FREEZE_COOLDOWN = 7;

export function createGameState() {
  return {
    mode: "running",
    elapsed: 0,
    obstacleTime: 0,
    collisions: 0,
    collisionFlash: 0,
    freezeActive: false,
    freezeRemaining: 0,
    freezeCooldownRemaining: 0,
    freezeNotice: "ready",
    freezeNoticeTimer: 0,
    player: {
      ...KART_START,
      radius: 17,
      boundaryRadius: 20,
      speed: 0,
      maxSpeed: 260,
      reverseMaxSpeed: 90,
      acceleration: 360,
      reverseAcceleration: 210,
      braking: 620,
      drag: 155,
      turnRate: 2.6,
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
