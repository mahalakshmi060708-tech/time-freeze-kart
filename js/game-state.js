import { createLevelOneObstacles, FIRST_OBSTACLE_SPAWN } from "./obstacles.js";
import { createCollectibles } from "./collectibles.js";

export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });
export const FINISH_LINE = Object.freeze({ x: 136, y: 250, halfWidth: 48, width: 108 });
export const FREEZE_DURATION = 5;
export const FREEZE_COOLDOWN = 2.5;
export const MAX_LEVEL_COLLISIONS = 3;

export function createGameState() {
  return {
    mode: "running",
    level: 1,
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
    lapStarted: false,
    lapNoticeTimer: 0,
    finishLine: FINISH_LINE,
    maxCollisions: MAX_LEVEL_COLLISIONS,
    obstacleSpawningEnabled: false,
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
      maxSpeed: 210,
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
    hazards: createLevelOneObstacles(),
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
