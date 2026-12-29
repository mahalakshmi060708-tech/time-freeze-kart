const CHALLENGES_STORAGE_KEY = "time-freeze-kart-challenges-v1";

export const SPEED_ZONES = Object.freeze([
  { id: "north_boost", x: 480, y: 92, radius: 36, boostMultiplier: 1.32, duration: 2.2 },
  { id: "east_boost", x: 830, y: 380, radius: 36, boostMultiplier: 1.32, duration: 2.2 },
]);

export const CHALLENGES = Object.freeze([
  {
    id: "clean_sector",
    title: "Zero-Contact Run",
    description: "Complete a level with zero obstacle collisions.",
    bonus: 300,
  },
  {
    id: "limited_energy",
    title: "Limited Energy",
    description: "Finish a level using 1 Time Freeze or fewer.",
    bonus: 350,
  },
  {
    id: "speed_zone_master",
    title: "Apex Sprinter",
    description: "Trigger a temporary speed zone and reach the finish line.",
    bonus: 250,
  },
]);

function normalizeChallenges(raw) {
  const validIds = new Set(CHALLENGES.map((c) => c.id));
  if (!Array.isArray(raw)) {
    return [];
  }
  return Array.from(new Set(raw.filter((id) => validIds.has(id))));
}

export function loadCompletedChallenges() {
  try {
    const serialized = globalThis.localStorage?.getItem(CHALLENGES_STORAGE_KEY);
    if (!serialized) {
      return [];
    }
    return normalizeChallenges(JSON.parse(serialized));
  } catch {
    return [];
  }
}

export function saveCompletedChallenges(completedIds) {
  const normalized = normalizeChallenges(completedIds);
  try {
    globalThis.localStorage?.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage errors.
  }
  return normalized;
}

export function evaluateChallenges(state) {
  const earned = [];
  if ((state.collisions || 0) === 0) {
    earned.push(CHALLENGES[0]);
  }
  if ((state.freezeUses || 0) <= 1) {
    earned.push(CHALLENGES[1]);
  }
  if ((state.speedZonesHit || 0) > 0) {
    earned.push(CHALLENGES[2]);
  }
  return earned;
}

export function recordChallengeCompletions(existingIds, state) {
  const completed = new Set(normalizeChallenges(existingIds));
  const earned = evaluateChallenges(state);
  const newlyCompleted = [];
  let bonusTotal = 0;

  for (const challenge of earned) {
    bonusTotal += challenge.bonus;
    if (!completed.has(challenge.id)) {
      completed.add(challenge.id);
      newlyCompleted.push(challenge);
    }
  }

  return {
    completedIds: saveCompletedChallenges(Array.from(completed)),
    newlyCompleted,
    bonusTotal,
  };
}
