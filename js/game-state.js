import { createInitialObstacles, FIRST_OBSTACLE_SPAWN } from "./obstacles.js";
import { createCollectibles } from "./collectibles.js";

export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });
export const FREEZE_DURATION = 3;
export const FREEZE_COOLDOWN = 7;

export function createGameState() {
  return {
    mode: "running",
    elapsed: 0,
    obstacleTime: 0,
    obstacleSpawnTimer: FIRST_OBSTACLE_SPAWN,
    spawnSequence: 0,
    nextHazardId: 5,
    spawnNotice: "",
    spawnNoticeTimer: 0,
    collisions: 0,
    collisionFlash: 0,
    collisionNoticeTimer: 0,
    boundaryNoticeTimer: 0,
    collectNoticeTimer: 0,
    itemsCollected: 0,
    score: 0,
    freezeActive: false,
    freezeRemaining: 0,
    freezeCooldownRemaining: 0,
    freezeNotice: "ready",
    freezeNoticeTimer: 0,
    player: {
      ...KART_START,
      radius: 17,
      hitboxLength: 56,
      hitboxWidth: 38,
      invulnerabilityRemaining: 0,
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
    hazards: createInitialObstacles(),
    collectibles: createCollectibles(),
  };
}

export function togglePause(state) {
  if (state.mode === "running") {
    state.mode = "paused";
  } else if (state.mode === "paused") {
    state.mode = "running";
  }
}
