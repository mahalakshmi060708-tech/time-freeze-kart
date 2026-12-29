const SCORING_STORAGE_KEY = "time-freeze-kart-scores-v1";

export const LEVEL_REWARDS = Object.freeze({
  1: { id: "first_lap_badge", title: "First Lap Badge", finishBonus: 250 },
  2: { id: "pressure_tamer", title: "Pressure Tamer", finishBonus: 500 },
  3: { id: "gauntlet_runner", title: "Gauntlet Runner", finishBonus: 750 },
  4: { id: "chrono_champion", title: "Chrono Champion", finishBonus: 1000 },
});

export const ACHIEVEMENTS = Object.freeze([
  { id: "first_finish", title: "Checkered Flag", description: "Finish any level." },
  { id: "clean_driver", title: "Clean Driver", description: "Finish a level with zero crashes." },
  { id: "freeze_master", title: "Freeze Master", description: "Finish a level using 1 freeze or fewer." },
  { id: "collector", title: "Shard Collector", description: "Collect 3 or more chrono shards in one run." },
  { id: "speed_runner", title: "Speed Runner", description: "Finish a timed level with 30s+ remaining." },
  { id: "all_circuits", title: "Grand Champion", description: "Complete all 4 levels." },
]);

function createDefaultScoring() {
  return {
    bestScores: {},
    rewards: {},
    achievements: [],
  };
}

function normalizeScoring(raw) {
  if (!raw || typeof raw !== "object") {
    return createDefaultScoring();
  }

  const bestScores = {};
  if (raw.bestScores && typeof raw.bestScores === "object") {
    for (const [level, score] of Object.entries(raw.bestScores)) {
      const numericScore = Number(score);
      if (Number.isFinite(numericScore) && numericScore >= 0) {
        bestScores[level] = Math.round(numericScore);
      }
    }
  }

  const rewards = {};
  if (raw.rewards && typeof raw.rewards === "object") {
    for (const [level, rewardTitle] of Object.entries(raw.rewards)) {
      if (typeof rewardTitle === "string" && rewardTitle.length > 0) {
        rewards[level] = rewardTitle;
      }
    }
  }

  const validAchievementIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const achievements = Array.isArray(raw.achievements)
    ? Array.from(new Set(raw.achievements.filter((id) => validAchievementIds.has(id))))
    : [];

  return { bestScores, rewards, achievements };
}

export function loadScoring() {
  try {
    const serialized = globalThis.localStorage?.getItem(SCORING_STORAGE_KEY);
    if (!serialized) {
      return createDefaultScoring();
    }
    return normalizeScoring(JSON.parse(serialized));
  } catch {
    return createDefaultScoring();
  }
}

export function saveScoring(scoring) {
  const normalized = normalizeScoring(scoring);
  try {
    globalThis.localStorage?.setItem(SCORING_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
  return normalized;
}

export function calculateRunScore(state) {
  const levelReward = LEVEL_REWARDS[state.level] ?? {
    id: `level_${state.level}_badge`,
    title: `Level ${state.level} Clear`,
    finishBonus: state.level * 250,
  };

  const collectibleBonus = (state.itemsCollected || 0) * 100;
  const finishBonus = levelReward.finishBonus;
  const obstacleAvoidanceBonus = Math.max(0, (state.maxCollisions || 0) - (state.collisions || 0)) * 150;
  const timeRemaining = state.timeLimit > 0 ? Math.max(0, state.timeLimit - (state.elapsed || 0)) : 0;
  const timeBonus = Math.round(timeRemaining * 10);
  const freezeEfficiencyBonus = Math.max(0, 3 - (state.freezeUses || 0)) * 100;

  const total = collectibleBonus + finishBonus + obstacleAvoidanceBonus + timeBonus + freezeEfficiencyBonus;

  return {
    collectibleBonus,
    finishBonus,
    obstacleAvoidanceBonus,
    timeBonus,
    timeRemaining: Math.round(timeRemaining),
    freezeEfficiencyBonus,
    total,
    rewardTitle: levelReward.title,
  };
}

export function evaluateAchievements(state, completedLevelsCount, existingAchievements = []) {
  const unlocked = new Set(existingAchievements);
  const newlyUnlocked = [];

  const grant = (id) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlocked.push(id);
    }
  };

  grant("first_finish");
  if ((state.collisions || 0) === 0) {
    grant("clean_driver");
  }
  if ((state.freezeUses || 0) <= 1) {
    grant("freeze_master");
  }
  if ((state.itemsCollected || 0) >= 3) {
    grant("collector");
  }
  if (state.timeLimit > 0 && state.timeLimit - (state.elapsed || 0) >= 30) {
    grant("speed_runner");
  }
  if (completedLevelsCount >= 4) {
    grant("all_circuits");
  }

  return {
    achievements: Array.from(unlocked),
    newlyUnlocked,
  };
}

export function recordRunResult(scoring, state, completedLevelsCount = 1) {
  const current = normalizeScoring(scoring);
  const breakdown = calculateRunScore(state);
  const levelKey = String(state.level);
  const previousBest = current.bestScores[levelKey] ?? 0;
  const isNewBest = breakdown.total > previousBest;

  if (isNewBest) {
    current.bestScores[levelKey] = breakdown.total;
  }
  current.rewards[levelKey] = breakdown.rewardTitle;

  const achievementResult = evaluateAchievements(
    state,
    completedLevelsCount,
    current.achievements,
  );
  current.achievements = achievementResult.achievements;

  const saved = saveScoring(current);
  return {
    scoring: saved,
    breakdown,
    isNewBest,
    bestScore: saved.bestScores[levelKey],
    newlyUnlockedAchievements: achievementResult.newlyUnlocked,
  };
}
