const STORAGE_KEY = "time-freeze-kart-progress-v1";

function createDefaultProgress() {
  return {
    unlockedLevel: 1,
    completedLevels: [],
  };
}

function normalizeProgress(raw, totalLevels) {
  if (!raw || typeof raw !== "object") {
    return createDefaultProgress();
  }

  const maxLevel = Math.max(1, totalLevels);
  const completedSet = new Set();
  if (Array.isArray(raw.completedLevels)) {
    for (const value of raw.completedLevels) {
      const level = Number(value);
      if (Number.isInteger(level) && level >= 1 && level <= maxLevel) {
        completedSet.add(level);
      }
    }
  }

  let unlockedLevel = Number(raw.unlockedLevel);
  if (!Number.isInteger(unlockedLevel) || unlockedLevel < 1) {
    unlockedLevel = 1;
  }

  // Ensure sequential unlocking stays consistent with completed levels.
  let highestSequential = 1;
  while (completedSet.has(highestSequential) && highestSequential < maxLevel) {
    highestSequential += 1;
  }

  unlockedLevel = Math.min(maxLevel, Math.max(1, unlockedLevel, highestSequential));

  return {
    unlockedLevel,
    completedLevels: Array.from(completedSet).sort((a, b) => a - b),
  };
}

export function loadProgress(totalLevels = 4) {
  try {
    const serialized = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!serialized) {
      return createDefaultProgress();
    }
    return normalizeProgress(JSON.parse(serialized), totalLevels);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress, totalLevels = 4) {
  const normalized = normalizeProgress(progress, totalLevels);
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or privacy-mode errors so gameplay continues.
  }
  return normalized;
}

export function isLevelUnlocked(progress, level) {
  return level === 1 || level <= (progress?.unlockedLevel ?? 1);
}

export function isLevelCompleted(progress, level) {
  return Array.isArray(progress?.completedLevels) && progress.completedLevels.includes(level);
}

export function markLevelCompleted(progress, level, totalLevels = 4) {
  const normalized = normalizeProgress(progress, totalLevels);
  if (level >= 1 && level <= totalLevels && !normalized.completedLevels.includes(level)) {
    normalized.completedLevels.push(level);
    normalized.completedLevels.sort((a, b) => a - b);
  }
  if (level >= normalized.unlockedLevel && level < totalLevels) {
    normalized.unlockedLevel = level + 1;
  }
  return saveProgress(normalized, totalLevels);
}

export function resetProgress(totalLevels = 4) {
  const fresh = createDefaultProgress();
  return saveProgress(fresh, totalLevels);
}
