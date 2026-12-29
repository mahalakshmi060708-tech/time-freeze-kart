import {
  createInitialObstacles,
  createLevelOneObstacles,
  createLevelTwoObstacles,
  FIRST_OBSTACLE_SPAWN,
} from "./obstacles.js";
import { createCollectibles } from "./collectibles.js";

export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });
export const FINISH_LINE = Object.freeze({ x: 136, y: 250, halfWidth: 48, width: 108 });
export const FREEZE_DURATION = 5;
export const FREEZE_COOLDOWN = 2.5;
export const MAX_LEVEL_COLLISIONS = 3;

export const LEVEL_CONFIGS = {
  1: {
    name: "FIRST LAP",
    note: "Complete one circuit, freeze hazards, and reach the checkered finish.",
    freezeDuration: FREEZE_DURATION,
    freezeCooldown: FREEZE_COOLDOWN,
    maxCollisions: MAX_LEVEL_COLLISIONS,
    timeLimit: 0,
    maxSpeed: 210,
    createObstacles: createLevelOneObstacles,
  },
  2: {
    name: "PRESSURE LAP",
    note: "Wait for the tight gate to open, then freeze and weave through the remaining blockers.",
    freezeDuration: 2.5,
    freezeCooldown: 4.5,
    maxCollisions: 2,
    timeLimit: 90,
    maxSpeed: 190,
    createObstacles: createLevelTwoObstacles,
  },
  3: {
    name: "CHRONO GAUNTLET",
    note: "Rotating barriers and patrols fill the circuit. Time your freezes carefully.",
    freezeDuration: 2.5,
    freezeCooldown: 5,
    maxCollisions: 2,
    timeLimit: 75,
    maxSpeed: 205,
    createObstacles: createInitialObstacles,
  },
  4: {
    name: "FINAL CIRCUIT",
    note: "Maximum pressure: tight clock, short freeze, and full hazard traffic.",
    freezeDuration: 2,
    freezeCooldown: 5.5,
    maxCollisions: 2,
    timeLimit: 60,
    maxSpeed: 220,
    createObstacles: createInitialObstacles,
  },
};

export const TOTAL_LEVELS = Object.keys(LEVEL_CONFIGS).length;

export function getLevelList() {
  return Object.entries(LEVEL_CONFIGS).map(([key, config]) => ({
    level: Number(key),
    name: config.name,
    note: config.note,
    freezeDuration: config.freezeDuration,
    maxCollisions: config.maxCollisions,
    timeLimit: config.timeLimit,
  }));
}

export function createGameState(level = 1) {
  const config = LEVEL_CONFIGS[level];
  if (!config) {
    throw new RangeError(`Unknown racing level: ${level}`);
  }

  return {
    mode: "running",
    level,
    levelName: config.name,
    timeLimit: config.timeLimit,
    lossReason: "",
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
    maxCollisions: config.maxCollisions,
    obstacleSpawningEnabled: false,
    collectNoticeTimer: 0,
    itemsCollected: 0,
    score: 0,
    freezeUses: 0,
    lastScoreBreakdown: null,
    lastNewBest: false,
    lastUnlockedAchievements: [],
    freezeActive: false,
    freezeRemaining: 0,
    freezeCooldownRemaining: 0,
    freezeDuration: config.freezeDuration,
    freezeCooldown: config.freezeCooldown,
    freezePulse: 0,
    freezeChainCount: 0,
    obstacleResumeScale: 1,
    energyRecoveryNoticeTimer: 0,
    freezeNotice: "ready",
    freezeNoticeTimer: 0,
    player: {
      ...KART_START,
      radius: 17,
      hitboxLength: 56,
      hitboxWidth: 38,
      invulnerabilityRemaining: 0,
      speed: 0,
      maxSpeed: config.maxSpeed,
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
    hazards: config.createObstacles(),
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
