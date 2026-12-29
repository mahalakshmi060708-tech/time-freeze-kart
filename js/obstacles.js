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
      y: 119,
      axis: "y",
      min: 65,
      max: 119,
      direction: -1,
      speed: 22.5,
      width: 22,
      height: 12,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "slider",
      x: 790,
      y: 270,
      baseX: 830,
      baseY: 270,
      axis: "x",
      range: 40,
      frequency: 0.4,
      phase: Math.PI * 1.5,
      width: 20,
      height: 32,
      radius: 28,
      spawnRemaining: 0,
    },
  ];
}

export function createLevelTwoObstacles() {
  return [
    {
      id: 1,
      kind: "slider",
      x: 420,
      y: 64,
      baseX: 420,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.35,
      phase: -Math.PI / 2,
      width: 30,
      height: 8,
      radius: 20,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "slider",
      x: 420,
      y: 120,
      baseX: 420,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.35,
      phase: Math.PI / 2,
      width: 30,
      height: 8,
      radius: 20,
      spawnRemaining: 0,
    },
    {
      id: 3,
      kind: "slider",
      x: 700,
      y: 64,
      baseX: 700,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.6,
      phase: -Math.PI / 2,
      width: 24,
      height: 10,
      radius: 19,
      spawnRemaining: 0,
    },
    {
      id: 4,
      kind: "slider",
      x: 870,
      y: 270,
      baseX: 830,
      baseY: 270,
      axis: "x",
      range: 40,
      frequency: 1.1,
      phase: Math.PI / 2,
      width: 18,
      height: 28,
      radius: 24,
      spawnRemaining: 0,
    },
    {
      id: 5,
      kind: "slider",
      x: 560,
      y: 418,
      baseX: 560,
      baseY: 448,
      axis: "y",
      range: 30,
      frequency: 1.2,
      phase: -Math.PI / 2,
      width: 26,
      height: 12,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 6,
      kind: "slider",
      x: 182,
      y: 350,
      baseX: 136,
      baseY: 350,
      axis: "x",
      range: 46,
      frequency: 1.3,
      phase: Math.PI / 2,
      width: 12,
      height: 28,
      radius: 22,
      spawnRemaining: 0,
    },
  ];
}

export function createLevelThreeObstacles() {
  return [
    {
      id: 1,
      kind: "movingGate",
      x: 400,
      y: 64,
      baseX: 400,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.1,
      phase: -Math.PI / 2,
      width: 30,
      height: 8,
      radius: 20,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "movingGate",
      x: 400,
      y: 120,
      baseX: 400,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.1,
      phase: Math.PI / 2,
      width: 30,
      height: 8,
      radius: 20,
      spawnRemaining: 0,
    },
    {
      id: 3,
      kind: "rotatingBarrier",
      x: 650,
      y: 65,
      angle: 0,
      angularSpeed: 1.6,
      width: 48,
      height: 6,
      radius: 27,
      spawnRemaining: 0,
    },
    {
      id: 4,
      kind: "movingGate",
      x: 790,
      y: 280,
      baseX: 830,
      baseY: 280,
      axis: "x",
      range: 40,
      frequency: 1.25,
      phase: -Math.PI / 2,
      width: 8,
      height: 30,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 5,
      kind: "movingGate",
      x: 870,
      y: 280,
      baseX: 830,
      baseY: 280,
      axis: "x",
      range: 40,
      frequency: 1.25,
      phase: Math.PI / 2,
      width: 8,
      height: 30,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 6,
      kind: "rotatingBarrier",
      x: 560,
      y: 476,
      angle: 0,
      angularSpeed: -1.7,
      width: 48,
      height: 6,
      radius: 27,
      spawnRemaining: 0,
    },
  ];
}

export function createLevelFourObstacles() {
  return [
    {
      id: 1,
      kind: "movingGate",
      x: 370,
      y: 64,
      baseX: 370,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.45,
      phase: -Math.PI / 2,
      width: 34,
      height: 8,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 2,
      kind: "movingGate",
      x: 370,
      y: 120,
      baseX: 370,
      baseY: 92,
      axis: "y",
      range: 28,
      frequency: 1.45,
      phase: Math.PI / 2,
      width: 34,
      height: 8,
      radius: 22,
      spawnRemaining: 0,
    },
    {
      id: 3,
      kind: "rotatingBarrier",
      x: 625,
      y: 65,
      angle: 0,
      angularSpeed: 2.15,
      width: 60,
      height: 8,
      radius: 32,
      spawnRemaining: 0,
    },
    {
      id: 4,
      kind: "movingGate",
      x: 790,
      y: 280,
      baseX: 830,
      baseY: 280,
      axis: "x",
      range: 40,
      frequency: 1.55,
      phase: -Math.PI / 2,
      width: 8,
      height: 32,
      radius: 24,
      spawnRemaining: 0,
    },
    {
      id: 5,
      kind: "movingGate",
      x: 870,
      y: 280,
      baseX: 830,
      baseY: 280,
      axis: "x",
      range: 40,
      frequency: 1.55,
      phase: Math.PI / 2,
      width: 8,
      height: 32,
      radius: 24,
      spawnRemaining: 0,
    },
    {
      id: 6,
      kind: "rotatingBarrier",
      x: 550,
      y: 476,
      angle: 0,
      angularSpeed: -2.35,
      width: 60,
      height: 8,
      radius: 32,
      spawnRemaining: 0,
    },
    {
      id: 7,
      kind: "roadblock",
      x: 136,
      y: 350,
      axis: "y",
      min: 318,
      max: 382,
      direction: 1,
      speed: 102,
      width: 24,
      height: 18,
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

  if (hazard.kind === "slider" || hazard.kind === "movingGate") {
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
