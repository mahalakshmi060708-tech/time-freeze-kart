export const MAX_OBSTACLES = 7;
export const FIRST_OBSTACLE_SPAWN = 5;
export const OBSTACLE_SPAWN_INTERVAL = 7.5;

export function createInitialObstacles() {
  return [
    {
      id: 1,
      kind: "roadblock",
      x: 470,
      y: 92,
      axis: "x",
      min: 335,
      max: 600,
      direction: 1,
      speed: 54,
      width: 22,
      height: 34,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "rotatingBarrier",
      x: 830,
      y: 270,
      angle: 0,
      angularSpeed: 1.1,
      width: 78,
      height: 14,
      radius: 40,
      spawnRemaining: 0,
    },
    {
      id: 3,
      kind: "slider",
      x: 540,
      y: 448,
      baseX: 540,
      baseY: 448,
      axis: "y",
      range: 12,
      frequency: 2.1,
      phase: 1.4,
      width: 50,
      height: 22,
      radius: 28,
      spawnRemaining: 0,
    },
    {
      id: 4,
      kind: "patrol",
      x: 136,
      y: 350,
      axis: "y",
      min: 326,
      max: 374,
      frequency: 0.65,
      phase: 0.45,
      radius: 16,
      spawnRemaining: 0,
    },
  ];
}

export function createLevelOneObstacles() {
  return [
    {
      id: 1,
      kind: "roadblock",
      x: 470,
      y: 92,
      axis: "x",
      min: 415,
      max: 525,
      direction: 1,
      speed: 24,
      width: 22,
      height: 34,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "rotatingBarrier",
      x: 830,
      y: 270,
      angle: 0,
      angularSpeed: 0.38,
      width: 68,
      height: 12,
      radius: 35,
      spawnRemaining: 0,
    },
    {
      id: 3,
      kind: "slider",
      x: 540,
      y: 448,
      baseX: 540,
      baseY: 448,
      axis: "y",
      range: 8,
      frequency: 0.65,
      phase: 1.4,
      width: 46,
      height: 20,
      radius: 26,
      spawnRemaining: 0,
    },
  ];
}

function createSpawnedObstacle(sequence, id) {
  const spawnRemaining = 0.9;
  if (sequence % 3 === 0) {
    return {
      id,
      kind: "rotatingBarrier",
      x: 700,
      y: 94,
      angle: 0.4,
      angularSpeed: -1.35,
      width: 72,
      height: 12,
      radius: 37,
      spawnRemaining,
      spawnLabel: "rotating barrier",
    };
  }
  if (sequence % 3 === 1) {
    return {
      id,
      kind: "roadblock",
      x: 830,
      y: 360,
      axis: "y",
      min: 315,
      max: 390,
      direction: -1,
      speed: 72,
      width: 42,
      height: 20,
      radius: 25,
      spawnRemaining,
      spawnLabel: "moving roadblock",
    };
  }
  return {
    id,
    kind: "slider",
    x: 320,
    y: 448,
    baseX: 320,
    baseY: 448,
    axis: "y",
    range: 12,
    frequency: 1.55,
    phase: 2.1,
    width: 48,
    height: 20,
    radius: 27,
    spawnRemaining,
    spawnLabel: "sliding hazard",
  };
}

function moveObstacle(hazard, obstacleTime, delta) {
  if (hazard.kind === "roadblock") {
    const position = hazard[hazard.axis] + hazard.direction * hazard.speed * delta;
    if (position >= hazard.max) {
      hazard[hazard.axis] = hazard.max;
      hazard.direction = -1;
    } else if (position <= hazard.min) {
      hazard[hazard.axis] = hazard.min;
      hazard.direction = 1;
    } else {
      hazard[hazard.axis] = position;
    }
    return;
  }

  if (hazard.kind === "rotatingBarrier") {
    hazard.angle = (hazard.angle + hazard.angularSpeed * delta) % (Math.PI * 2);
    return;
  }

  if (hazard.kind === "slider") {
    hazard[hazard.axis === "x" ? "x" : "y"] = hazard[hazard.axis === "x" ? "baseX" : "baseY"]
      + Math.sin(obstacleTime * hazard.frequency + hazard.phase) * hazard.range;
    return;
  }

  const cycle = ((obstacleTime * hazard.frequency + hazard.phase) % 2 + 2) % 2;
  const progress = cycle <= 1 ? cycle : 2 - cycle;
  hazard[hazard.axis] = hazard.min + (hazard.max - hazard.min) * progress;
}

export function updateObstacles(state, delta, allowSpawning = true) {
  state.obstacleTime += delta;
  state.spawnNoticeTimer = Math.max(0, state.spawnNoticeTimer - delta);

  for (const hazard of state.hazards) {
    hazard.spawnRemaining = Math.max(0, hazard.spawnRemaining - delta);
    moveObstacle(hazard, state.obstacleTime, delta);
  }

  if (!allowSpawning) {
    return;
  }

  if (state.hazards.length >= MAX_OBSTACLES) {
    state.obstacleSpawnTimer = OBSTACLE_SPAWN_INTERVAL;
    return;
  }

  state.obstacleSpawnTimer = Math.max(0, state.obstacleSpawnTimer - delta);
  if (state.obstacleSpawnTimer > 0) {
    return;
  }

  const obstacle = createSpawnedObstacle(state.spawnSequence, state.nextHazardId);
  state.hazards.push(obstacle);
  state.spawnSequence += 1;
  state.nextHazardId += 1;
  state.obstacleSpawnTimer = OBSTACLE_SPAWN_INTERVAL;
  state.spawnNotice = obstacle.spawnLabel;
  state.spawnNoticeTimer = 2.2;
}
