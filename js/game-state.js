import {
  createLevelOneObstacles,
  createLevelTwoObstacles,
  createLevelThreeObstacles,
  createLevelFourObstacles,
  FIRST_OBSTACLE_SPAWN,
} from "./obstacles.js";
import { createCollectibles } from "./collectibles.js";

export const KART_START = Object.freeze({ x: 136, y: 270, angle: -Math.PI / 2 });
export const FINISH_LINE = Object.freeze({ x: 136, y: 250, halfWidth: 48, width: 108 });
export const FREEZE_DURATION = 5;
export const FREEZE_COOLDOWN = 2.5;
export const MAX_LEVEL_COLLISIONS = 3;

const LEVEL_CONFIGS = {
  1: {
    name: "FIRST LAP",
    freezeDuration: FREEZE_DURATION,
    freezeCooldown: FREEZE_COOLDOWN,
    maxCollisions: MAX_LEVEL_COLLISIONS,
    timeLimit: 0,
    maxSpeed: 210,
    createObstacles: createLevelOneObstacles,
  },
  2: {
    name: "PRESSURE LAP",
    freezeDuration: 2.5,
    freezeCooldown: 4.5,
    maxCollisions: 2,
    timeLimit: 90,
    maxSpeed: 190,
    createObstacles: createLevelTwoObstacles,
  },
  3: {
    name: "TEMPO CIRCUIT",
    freezeDuration: 2,
    freezeCooldown: 6,
    maxCollisions: 2,
    timeLimit: 120,
    maxSpeed: 180,
    requiredEnergyCells: 2,
    maxEnergyCharges: 2,
    createObstacles: createLevelThreeObstacles,
  },
  4: {
    name: "FINAL GAUNTLET",
    freezeDuration: 1.8,
    freezeCooldown: 8.5,
    maxCollisions: 2,
    timeLimit: 150,
    maxSpeed: 185,
    requiredEnergyCells: 3,
    maxEnergyCharges: 1,
    createObstacles: createLevelFourObstacles,
  },
};

export function createGameState(level = 1) {
  const config = LEVEL_CONFIGS[level];
  if (!config) {
    throw new RangeError(`Unknown racing level: ${level}`);
  }

  const hazards = config.createObstacles();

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
    nextHazardId: Math.max(0, ...hazards.map((hazard) => hazard.id)) + 1,
    spawnNotice: "",
    spawnNoticeTimer: 0,
    collisions: 0,
    collisionFlash: 0,
    collisionNoticeTimer: 0,
    boundaryNoticeTimer: 0,
    lapStarted: false,
    lapNoticeTimer: 0,
    lapNoticeText: "",
    finishLine: FINISH_LINE,
    maxCollisions: config.maxCollisions,
    obstacleSpawningEnabled: false,
    collectNoticeTimer: 0,
    collectNoticeText: "",
    itemsCollected: 0,
    score: 0,
    energyCellsCollected: 0,
    energyCharges: 0,
    maxEnergyCharges: config.maxEnergyCharges || 0,
    requiredEnergyCells: config.requiredEnergyCells || 0,
    freezeActive: false,
    freezeRemaining: 0,
    freezeCooldownRemaining: 0,
    freezeDuration: config.freezeDuration,
    freezeCooldown: config.freezeCooldown,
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
    hazards,
    collectibles: createCollectibles(level),
  };
}

export function togglePause(state) {
  if (state.mode === "running") {
    state.mode = "paused";
  } else if (state.mode === "paused") {
    state.mode = "running";
  }
}
