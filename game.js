import {
  kartFitsTrack,
  kartHitsObstacle,
  kartTouchesCollectible,
} from "./js/collision.js";
import { updateCollectibles } from "./js/collectibles.js";
import { createControls } from "./js/controls.js";
import { updateObstacles } from "./js/obstacles.js";
import {
  createGameState,
  getLevelList,
  KART_START,
  LEVEL_CONFIGS,
  togglePause,
  TOTAL_LEVELS,
} from "./js/game-state.js";
import {
  isLevelCompleted,
  isLevelUnlocked,
  loadProgress,
  markLevelCompleted,
} from "./js/progression.js";
import {
  ACHIEVEMENTS,
  loadScoring,
  recordRunResult,
} from "./js/scoring.js";
import {
  loadCompletedChallenges,
  recordChallengeCompletions,
  SPEED_ZONES,
} from "./js/challenges.js";
import { Renderer } from "./js/renderer.js";

const COLLISION_INVULNERABILITY = 1.5;

export class Game {
  constructor(
    canvas,
    statusElement,
    onError,
    restartButton = null,
    nextLevelButton = null,
    levelLabel = null,
    levelNote = null,
    levelSelectElements = null,
  ) {
    this.statusElement = statusElement;
    this.onError = onError;
    this.progress = loadProgress(TOTAL_LEVELS);
    this.scoring = loadScoring();
    this.completedChallenges = loadCompletedChallenges();
    this.levelCompletedHandled = false;
    this.wasRunningBeforeLevelSelect = false;
    this.state = createGameState(1);
    this.state.mode = "menu";
    this.renderer = new Renderer(canvas);
    this.restartButton = restartButton;
    this.nextLevelButton = nextLevelButton;
    this.levelLabel = levelLabel;
    this.levelNote = levelNote;
    this.levelSelectElements = levelSelectElements;
    this.hud = {
      level: document.querySelector("#hud-level"),
      score: document.querySelector("#hud-score"),
      timer: document.querySelector("#hud-timer"),
      speed: document.querySelector("#hud-speed"),
      lives: document.querySelector("#hud-lives"),
      rewards: document.querySelector("#hud-rewards"),
      freezeStatus: document.querySelector("#hud-freeze-status"),
      freezeBar: document.querySelector("#hud-freeze-bar"),
      obstacleStatus: document.querySelector("#hud-obstacle-status"),
      lapBar: document.querySelector("#hud-lap-bar"),
    };
    this.handleRestart = () => this.restart();
    this.handleNextLevel = () => this.advanceToNextLevel();
    this.handleOpenLevelSelect = () => this.openLevelSelect();
    this.handleCloseLevelSelect = () => this.closeLevelSelect();
    this.handleOpenMenu = () => this.openMainMenu();
    this.handlePauseToggle = () => {
      togglePause(this.state);
      this.syncScreens();
      this.updateStatus();
    };
    this.controls = createControls(
      () => {
        togglePause(this.state);
        this.syncScreens();
      },
      this.handleRestart,
    );
    this.restartButton?.addEventListener("click", this.handleRestart);
    this.nextLevelButton?.addEventListener("click", this.handleNextLevel);
    this.levelSelectElements?.openButton?.addEventListener("click", this.handleOpenLevelSelect);
    this.levelSelectElements?.closeButton?.addEventListener("click", this.handleCloseLevelSelect);
    this.screens = {
      menu: document.querySelector("#menu-screen"),
      pause: document.querySelector("#pause-screen"),
      win: document.querySelector("#level-complete-screen"),
      lose: document.querySelector("#game-over-screen"),
      winEyebrow: document.querySelector("#win-eyebrow"),
      winTitle: document.querySelector("#win-title"),
      winSummary: document.querySelector("#win-summary"),
      winBreakdown: document.querySelector("#win-breakdown"),
      winNext: document.querySelector("#win-next-button"),
      loseSummary: document.querySelector("#lose-summary"),
    };
    this.bindScreenButtons();
    this.renderLevelSelect();
    this.syncScreens();
    this.updateLevelControls();
    this.previousTime = 0;
    this.frameId = 0;
    this.running = false;
    this.frame = this.frame.bind(this);
  }

  start() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.frameId = requestAnimationFrame(this.frame);
  }

  frame(timestamp) {
    if (!this.running) {
      return;
    }

    try {
      const delta = this.previousTime
        ? Math.min((timestamp - this.previousTime) / 1000, 0.05)
        : 0;
      this.previousTime = timestamp;
      this.update(delta);
      this.renderer.render(this.state);
      this.updateStatus();
      this.frameId = requestAnimationFrame(this.frame);
    } catch (error) {
      this.stop();
      this.onError(error);
    }
  }

  update(delta) {
    const input = this.controls.read();
    this.state.collisionFlash = Math.max(0, this.state.collisionFlash - delta);

    if (this.state.mode !== "running") {
      return;
    }

    this.state.collisionNoticeTimer = Math.max(0, this.state.collisionNoticeTimer - delta);
    this.state.boundaryNoticeTimer = Math.max(0, this.state.boundaryNoticeTimer - delta);
    this.state.lapNoticeTimer = Math.max(0, this.state.lapNoticeTimer - delta);
    this.state.elapsed += delta;
    if (this.state.timeLimit > 0 && this.state.elapsed >= this.state.timeLimit) {
      this.state.mode = "lost";
      this.state.lossReason = "time";
      return;
    }
    this.updateFreeze(input.activateFreeze, delta);
    const { player } = this.state;
    const previousPosition = { x: player.x, y: player.y };
    player.invulnerabilityRemaining = Math.max(0, player.invulnerabilityRemaining - delta);
    updateCollectibles(this.state, delta);
    if (input.throttle > 0) {
      if (player.speed < 0) {
        player.speed = Math.min(0, player.speed + player.braking * delta);
      } else {
        const boostFactor = this.state.speedBoostTimer > 0 ? 1.32 : 1;
        player.speed = Math.min(player.maxSpeed * boostFactor, player.speed + player.acceleration * boostFactor * delta);
      }
    } else if (input.throttle < 0) {
      if (player.speed > 0) {
        player.speed = Math.max(0, player.speed - player.braking * delta);
      } else {
        player.speed = Math.max(-player.reverseMaxSpeed, player.speed - player.reverseAcceleration * delta);
      }
    } else if (player.speed > 0) {
      player.speed = Math.max(0, player.speed - player.drag * delta);
    } else {
      player.speed = Math.min(0, player.speed + player.drag * delta);
    }

    player.isMoving = Math.abs(player.speed) > 2;
    player.animationTime += delta;
    const speedRatio = Math.min(Math.abs(player.speed) / player.maxSpeed, 1);
    const travelDirection = player.speed < 0 ? -1 : 1;
    const steeringStrength = 0.2 + speedRatio * 0.8;
    const nextAngle = Math.atan2(
      Math.sin(player.angle + input.steer * player.turnRate * steeringStrength * travelDirection * delta),
      Math.cos(player.angle + input.steer * player.turnRate * steeringStrength * travelDirection * delta),
    );
    if (kartFitsTrack({ ...player, angle: nextAngle })) {
      player.angle = nextAngle;
    } else if (input.steer !== 0) {
      this.state.boundaryNoticeTimer = Math.max(this.state.boundaryNoticeTimer, 0.8);
    }
    player.wheelSpin = (player.wheelSpin + Math.abs(player.speed) * delta * 0.06) % (Math.PI * 2);

    const targetSteering = input.steer * 0.48;
    player.steeringAngle += (targetSteering - player.steeringAngle) * Math.min(1, delta * 14);
    const movementX = Math.cos(player.angle) * player.speed * delta;
    const movementY = Math.sin(player.angle) * player.speed * delta;
    const candidate = { x: player.x + movementX, y: player.y + movementY };
    if (kartFitsTrack({ ...player, ...candidate })) {
      player.x = candidate.x;
      player.y = candidate.y;
    } else {
      let safeFraction = 0;
      let unsafeFraction = 1;
      for (let step = 0; step < 10; step += 1) {
        const fraction = (safeFraction + unsafeFraction) / 2;
        const testPosition = {
          x: player.x + movementX * fraction,
          y: player.y + movementY * fraction,
        };
        if (kartFitsTrack({ ...player, ...testPosition })) {
          safeFraction = fraction;
        } else {
          unsafeFraction = fraction;
        }
      }
      player.x += movementX * safeFraction;
      player.y += movementY * safeFraction;
      player.speed *= 0.88;
      this.state.boundaryNoticeTimer = Math.max(this.state.boundaryNoticeTimer, 0.8);
    }

    if (this.state.speedBoostTimer > 0) {
      this.state.speedBoostTimer = Math.max(0, this.state.speedBoostTimer - delta);
    }
    for (const zone of SPEED_ZONES) {
      const dx = player.x - zone.x;
      const dy = player.y - zone.y;
      if (dx * dx + dy * dy <= zone.radius * zone.radius && this.state.speedBoostTimer <= 0.2) {
        this.state.speedBoostTimer = zone.duration;
        this.state.speedZonesHit += 1;
      }
    }

    if (!this.state.freezeActive) {
      if (this.state.obstacleResumeScale < 1) {
        this.state.obstacleResumeScale = Math.min(1, this.state.obstacleResumeScale + delta * 1.05);
      }
      updateObstacles(
        this.state,
        delta * this.state.obstacleResumeScale * 0.72,
        this.state.obstacleSpawningEnabled,
      );
    }

    let obstacleCollision = false;
    if (player.invulnerabilityRemaining === 0) {
      obstacleCollision = this.state.hazards.some((hazard) => {
        if (!kartHitsObstacle(player, hazard)) {
          return false;
        }

        this.state.collisions += 1;
        this.state.collisionFlash = 0.65;
        this.state.collisionNoticeTimer = COLLISION_INVULNERABILITY;
        player.invulnerabilityRemaining = COLLISION_INVULNERABILITY;
        Object.assign(player, KART_START, {
          speed: 0,
          isMoving: false,
          steeringAngle: 0,
          wheelSpin: 0,
        });
        this.state.lapStarted = false;
        if (this.state.collisions >= this.state.maxCollisions) {
          this.state.mode = "lost";
          this.state.lossReason = "collisions";
        }
        return true;
      });
    }

    if (!obstacleCollision) {
      for (const collectible of this.state.collectibles) {
        if (!collectible.collected && kartTouchesCollectible(player, collectible)) {
          collectible.collected = true;
          collectible.respawnTimer = 10;
          this.state.itemsCollected += 1;
          this.state.score += 100;
          this.state.collectNoticeTimer = 1.4;
          if (this.state.freezeActive) {
            this.state.freezeChainCount += 1;
            this.state.freezeRemaining = Math.min(
              this.state.freezeDuration + 1.5,
              this.state.freezeRemaining + 0.75,
            );
            this.state.score += 50;
            this.state.energyRecoveryNoticeTimer = 1.6;
          } else if (this.state.freezeCooldownRemaining > 0) {
            this.state.freezeCooldownRemaining = Math.max(
              0,
              this.state.freezeCooldownRemaining - 1.2,
            );
            this.state.energyRecoveryNoticeTimer = 1.6;
          }
        }
      }
      this.updateFinishLine(previousPosition);
    }
  }

  updateFinishLine(previousPosition) {
    const { player, finishLine } = this.state;
    const movementY = player.y - previousPosition.y;
    if (previousPosition.y <= finishLine.y
      || player.y > finishLine.y
      || movementY >= 0
      || Math.sin(player.angle) > -0.5) {
      return;
    }

    const crossingFraction = (finishLine.y - previousPosition.y) / movementY;
    const crossingX = previousPosition.x + (player.x - previousPosition.x) * crossingFraction;
    if (Math.abs(crossingX - finishLine.x) > finishLine.halfWidth) {
      return;
    }

    if (!this.state.lapStarted) {
      this.state.lapStarted = true;
      this.state.lapNoticeTimer = 2.8;
    } else {
      this.state.mode = "won";
      if (!this.levelCompletedHandled) {
        this.levelCompletedHandled = true;
        this.progress = markLevelCompleted(this.progress, this.state.level, TOTAL_LEVELS);
        const result = recordRunResult(
          this.scoring,
          this.state,
          this.progress.completedLevels.length,
        );
        this.scoring = result.scoring;
        const challengeResult = recordChallengeCompletions(this.completedChallenges, this.state);
        this.completedChallenges = challengeResult.completedIds;
        this.state.lastChallengesBonus = challengeResult.bonusTotal;
        this.state.score = result.breakdown.total + challengeResult.bonusTotal;
        this.state.lastScoreBreakdown = result.breakdown;
        this.state.lastNewBest = result.isNewBest;
        this.state.lastUnlockedAchievements = result.newlyUnlockedAchievements;
        this.renderLevelSelect();
      }
    }
  }

  updateFreeze(activate, delta) {
    const state = this.state;
    if (state.freezePulse > 0) {
      state.freezePulse = Math.max(0, state.freezePulse - delta);
    }
    if (state.energyRecoveryNoticeTimer > 0) {
      state.energyRecoveryNoticeTimer = Math.max(0, state.energyRecoveryNoticeTimer - delta);
    }
    if (state.freezeNoticeTimer > 0) {
      state.freezeNoticeTimer = Math.max(0, state.freezeNoticeTimer - delta);
      if (state.freezeNoticeTimer === 0 && state.freezeNotice !== "ready") {
        state.freezeNotice = "";
      }
    }

    if (state.freezeActive) {
      state.freezeRemaining = Math.max(0, state.freezeRemaining - delta);
      if (state.freezeRemaining === 0) {
        state.freezeActive = false;
        state.obstacleResumeScale = 0.15;
        state.freezeCooldownRemaining = state.freezeCooldown;
        state.freezeNotice = "expired";
        state.freezeNoticeTimer = 2.4;
      }
      return;
    }

    if (state.freezeCooldownRemaining > 0) {
      state.freezeCooldownRemaining = Math.max(0, state.freezeCooldownRemaining - delta);
      if (state.freezeCooldownRemaining === 0) {
        state.freezeNotice = "ready";
        state.freezeNoticeTimer = 2.4;
      }
    }

    if (activate && state.freezeCooldownRemaining === 0) {
      state.freezeActive = true;
      state.freezeRemaining = state.freezeDuration;
      state.freezePulse = 0.6;
      state.freezeChainCount = 0;
      state.obstacleResumeScale = 1;
      state.freezeUses += 1;
      state.freezeNotice = "activated";
      state.freezeNoticeTimer = 0;
    }
  }

  updateStatus() {
    this.updateLevelControls();
    this.updateHud();
    this.syncScreens();
    if (this.state.mode === "won") {
      const breakdown = this.state.lastScoreBreakdown;
      const scoreSummary = breakdown
        ? ` Score: ${breakdown.total}${this.state.lastNewBest ? " (New Best!)" : ""} · Reward: ${breakdown.rewardTitle}.`
        : "";
      const achSummary = this.state.lastUnlockedAchievements?.length
        ? ` Achievement unlocked: ${this.state.lastUnlockedAchievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id).join(", ")}.`
        : "";
      this.statusElement.textContent = this.state.level < TOTAL_LEVELS
        ? `Level ${this.state.level} clear! Level ${this.state.level + 1} is unlocked.${scoreSummary}${achSummary}`
        : `Level ${TOTAL_LEVELS} complete! All circuits mastered.${scoreSummary}${achSummary}`;
    } else if (this.state.mode === "menu") {
      this.statusElement.textContent = "Welcome! Start the race or pick an unlocked level.";
    } else if (this.state.mode === "lost") {
      this.statusElement.textContent = this.state.lossReason === "time"
        ? "Time is up! Restart the pressure lap and try a quicker route."
        : `Level over — ${this.state.maxCollisions} crashes. Press R or Restart Level to try again.`;
    } else if (this.state.mode === "paused") {
      this.statusElement.textContent = "Paused — press Esc or P to resume.";
    } else if (this.state.collisionNoticeTimer > 0) {
      this.statusElement.textContent = this.state.freezeActive
        ? "Crash! Time freeze continues; collision shield active."
        : "Crash! Brief collision shield active.";
    } else if (this.state.energyRecoveryNoticeTimer > 0) {
      this.statusElement.textContent = this.state.freezeActive
        ? `Freeze combo x${this.state.freezeChainCount}! +0.75s freeze & +50 bonus.`
        : "Chrono energy recovered! Freeze cooldown reduced.";
    } else if (this.state.freezeActive && this.state.freezeRemaining <= 1.2) {
      this.statusElement.textContent = `Time freeze ending in ${this.state.freezeRemaining.toFixed(1)}s — get ready!`;
    } else if (this.state.freezeActive) {
      this.statusElement.textContent = "Time freeze active! Obstacles are stopped; keep driving.";
    } else if (this.state.lapNoticeTimer > 0) {
      this.statusElement.textContent = "Lap started! Complete the circuit and cross the checkered finish.";
    } else if (this.state.collectNoticeTimer > 0) {
      this.statusElement.textContent = "Chrono shard collected! +100 points.";
    } else if (this.state.boundaryNoticeTimer > 0) {
      this.statusElement.textContent = "Track edge! Speed reduced; stay on the asphalt.";
    } else if (this.state.freezeNotice === "expired" && this.state.freezeNoticeTimer > 0) {
      this.statusElement.textContent = "Time freeze expired. Recharging now.";
    } else if (this.state.freezeCooldownRemaining > 0) {
      this.statusElement.textContent = `Time freeze recharging — ${Math.ceil(this.state.freezeCooldownRemaining)}s until ready.`;
    } else if (this.state.spawnNoticeTimer > 0) {
      this.statusElement.textContent = `New ${this.state.spawnNotice} entering the track — watch ahead.`;
    } else if (this.state.level === 2) {
      this.statusElement.textContent = `Level 2: wait for a safe gap and freeze at the right moment. ${this.state.maxCollisions} crashes or ${this.state.timeLimit} seconds ends the run.`;
    } else {
      this.statusElement.textContent = "Complete one circuit; freeze hazards with Space. Three crashes ends the level.";
    }
  }

  updateHud() {
    const hud = this.hud;
    if (!hud) {
      return;
    }

    const s = this.state;
    if (hud.level) {
      hud.level.textContent = `${s.level} · ${s.levelName}`;
    }
    if (hud.score) {
      hud.score.textContent = String(s.score);
    }
    if (hud.timer) {
      const displaySeconds = s.timeLimit > 0
        ? Math.max(0, Math.ceil(s.timeLimit - s.elapsed))
        : Math.floor(s.elapsed);
      const mins = Math.floor(displaySeconds / 60);
      const secs = String(displaySeconds % 60).padStart(2, "0");
      hud.timer.textContent = s.timeLimit > 0 ? `${mins}:${secs} left` : `${mins}:${secs}`;
      hud.timer.dataset.warning = String(s.timeLimit > 0 && displaySeconds <= 15);
    }
    if (hud.speed) {
      hud.speed.textContent = `${Math.round(Math.abs(s.player.speed))} km/h`;
    }
    if (hud.lives) {
      const remaining = Math.max(0, s.maxCollisions - s.collisions);
      const lost = Math.max(0, s.maxCollisions - remaining);
      hud.lives.textContent = `${"●".repeat(remaining)}${"○".repeat(lost)}`;
      hud.lives.dataset.warning = String(remaining <= 1);
    }
    if (hud.rewards) {
      const rewardCount = Object.keys(this.scoring?.rewards ?? {}).length;
      hud.rewards.textContent = `${s.itemsCollected} shards · ${rewardCount}/${TOTAL_LEVELS}`;
    }

    if (hud.freezeStatus && hud.freezeBar) {
      if (s.freezeActive) {
        const pct = Math.max(0, Math.min(100, (s.freezeRemaining / s.freezeDuration) * 100));
        hud.freezeStatus.dataset.state = "active";
        hud.freezeStatus.textContent = `ACTIVE ${s.freezeRemaining.toFixed(1)}s`;
        hud.freezeBar.dataset.state = "active";
        hud.freezeBar.style.width = `${pct}%`;
      } else if (s.freezeCooldownRemaining > 0) {
        const pct = Math.max(0, Math.min(100, (1 - s.freezeCooldownRemaining / s.freezeCooldown) * 100));
        hud.freezeStatus.dataset.state = "cooldown";
        hud.freezeStatus.textContent = `COOL ${s.freezeCooldownRemaining.toFixed(1)}s`;
        hud.freezeBar.dataset.state = "cooldown";
        hud.freezeBar.style.width = `${pct}%`;
      } else {
        hud.freezeStatus.dataset.state = "ready";
        hud.freezeStatus.textContent = "READY";
        hud.freezeBar.dataset.state = "ready";
        hud.freezeBar.style.width = "100%";
      }
    }

    if (hud.obstacleStatus) {
      hud.obstacleStatus.dataset.state = s.freezeActive ? "frozen" : "moving";
      hud.obstacleStatus.textContent = s.freezeActive ? "FROZEN" : "MOVING";
    }

    if (hud.lapBar) {
      let progressPct = 0;
      if (s.mode === "won") {
        progressPct = 100;
      } else if (s.lapStarted) {
        // Approximate clockwise progress around the rectangular track center (480, 270).
        const angle = Math.atan2(s.player.y - 270, s.player.x - 480);
        const normalized = ((angle + Math.PI) / (Math.PI * 2)) * 100;
        progressPct = Math.max(8, Math.min(96, normalized));
      }
      hud.lapBar.style.width = `${progressPct}%`;
    }
  }

  updateLevelControls() {
    if (this.levelLabel) {
      this.levelLabel.textContent = `LEVEL ${this.state.level} · ${this.state.levelName}`;
    }
    if (this.levelNote) {
      this.levelNote.textContent = LEVEL_CONFIGS[this.state.level]?.note ?? "";
    }
    if (this.nextLevelButton) {
      this.nextLevelButton.hidden = !(this.state.level < TOTAL_LEVELS && this.state.mode === "won");
    }
  }

  renderLevelSelect() {
    const grid = this.levelSelectElements?.grid;
    if (!grid) {
      return;
    }

    const completedCount = this.progress.completedLevels.length;
    const achievementCount = this.scoring.achievements.length;
    if (this.levelSelectElements?.summary) {
      this.levelSelectElements.summary.textContent = completedCount === TOTAL_LEVELS
        ? `All ${TOTAL_LEVELS} levels completed! · ${achievementCount}/${ACHIEVEMENTS.length} achievements unlocked.`
        : `${completedCount} of ${TOTAL_LEVELS} completed · Level ${this.progress.unlockedLevel} unlocked · ${achievementCount}/${ACHIEVEMENTS.length} achievements.`;
    }

    grid.innerHTML = "";
    for (const item of getLevelList()) {
      const completed = isLevelCompleted(this.progress, item.level);
      const unlocked = isLevelUnlocked(this.progress, item.level);
      const state = completed ? "completed" : unlocked ? "unlocked" : "locked";
      const badgeText = completed ? "✓ Completed" : unlocked ? "Unlocked" : "Locked";

      const card = document.createElement("article");
      card.className = "level-card";
      card.dataset.state = state;
      card.dataset.level = String(item.level);
      card.setAttribute("role", "listitem");

      const top = document.createElement("div");
      top.className = "level-card-top";
      const number = document.createElement("span");
      number.className = "level-card-number";
      number.textContent = `LEVEL ${item.level}`;
      const badge = document.createElement("span");
      badge.className = "level-badge";
      badge.dataset.state = state;
      badge.textContent = badgeText;
      top.append(number, badge);

      const title = document.createElement("h3");
      title.className = "level-card-title";
      title.textContent = item.name;

      const note = document.createElement("p");
      note.className = "level-card-note";
      note.textContent = unlocked
        ? item.note
        : `Complete Level ${item.level - 1} to unlock this circuit.`;

      const meta = document.createElement("div");
      meta.className = "level-card-meta";
      const freezeMeta = document.createElement("span");
      freezeMeta.textContent = `Freeze: ${item.freezeDuration}s`;
      const crashMeta = document.createElement("span");
      crashMeta.textContent = `Max crashes: ${item.maxCollisions}`;
      meta.append(freezeMeta, crashMeta);
      if (item.timeLimit > 0) {
        const timeMeta = document.createElement("span");
        timeMeta.textContent = `Limit: ${item.timeLimit}s`;
        meta.append(timeMeta);
      }
      const bestScore = this.scoring.bestScores[String(item.level)] ?? 0;
      if (bestScore > 0) {
        const bestMeta = document.createElement("span");
        bestMeta.textContent = `Best: ${bestScore}`;
        meta.append(bestMeta);
      }
      const rewardTitle = this.scoring.rewards[String(item.level)];
      if (rewardTitle) {
        const rewardMeta = document.createElement("span");
        rewardMeta.textContent = `Reward: ${rewardTitle}`;
        meta.append(rewardMeta);
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "level-card-button";
      button.disabled = !unlocked;
      button.textContent = completed
        ? "Replay level"
        : unlocked
          ? this.state.level === item.level
            ? "Play current"
            : "Play level"
          : "Locked";
      button.addEventListener("click", () => {
        if (isLevelUnlocked(this.progress, item.level)) {
          this.startLevel(item.level);
          this.closeLevelSelect(false);
        }
      });

      card.append(top, title, note, meta, button);
      grid.append(card);
    }
  }

  bindScreenButtons() {
    document.querySelector("#pause-toggle")?.addEventListener("click", this.handlePauseToggle);
    document.querySelector("#menu-start-button")?.addEventListener("click", () => {
      this.startLevel(this.progress.unlockedLevel || 1);
    });
    document.querySelector("#menu-levels-button")?.addEventListener("click", this.handleOpenLevelSelect);
    document.querySelector("#level-select-menu")?.addEventListener("click", this.handleOpenMenu);

    document.querySelector("#pause-resume-button")?.addEventListener("click", () => {
      if (this.state.mode === "paused") {
        this.state.mode = "running";
        this.syncScreens();
        this.updateStatus();
      }
    });
    document.querySelector("#pause-restart-button")?.addEventListener("click", this.handleRestart);
    document.querySelector("#pause-levels-button")?.addEventListener("click", this.handleOpenLevelSelect);
    document.querySelector("#pause-menu-button")?.addEventListener("click", this.handleOpenMenu);

    document.querySelector("#win-next-button")?.addEventListener("click", this.handleNextLevel);
    document.querySelector("#win-replay-button")?.addEventListener("click", this.handleRestart);
    document.querySelector("#win-levels-button")?.addEventListener("click", this.handleOpenLevelSelect);
    document.querySelector("#win-menu-button")?.addEventListener("click", this.handleOpenMenu);

    document.querySelector("#lose-retry-button")?.addEventListener("click", this.handleRestart);
    document.querySelector("#lose-levels-button")?.addEventListener("click", this.handleOpenLevelSelect);
    document.querySelector("#lose-menu-button")?.addEventListener("click", this.handleOpenMenu);
  }

  openMainMenu() {
    if (this.levelSelectElements?.overlay) {
      this.levelSelectElements.overlay.hidden = true;
    }
    this.wasRunningBeforeLevelSelect = false;
    this.state.mode = "menu";
    this.syncScreens();
    this.updateStatus();
  }

  syncScreens() {
    const sc = this.screens;
    if (!sc) {
      return;
    }
    const levelsOpen = Boolean(this.levelSelectElements?.overlay && !this.levelSelectElements.overlay.hidden);
    if (sc.menu) {
      sc.menu.hidden = levelsOpen || this.state.mode !== "menu";
    }
    if (sc.pause) {
      sc.pause.hidden = levelsOpen || this.state.mode !== "paused";
    }
    if (sc.win) {
      sc.win.hidden = levelsOpen || this.state.mode !== "won";
      if (this.state.mode === "won") {
        const b = this.state.lastScoreBreakdown;
        const campaignDone = this.progress.completedLevels.length >= TOTAL_LEVELS;
        if (sc.winEyebrow) {
          sc.winEyebrow.textContent = campaignDone
            ? "ALL 4 LEVELS MASTERED"
            : `LEVEL ${this.state.level} CLEAR`;
        }
        if (sc.winTitle) {
          sc.winTitle.textContent = campaignDone
            ? "Campaign Complete!"
            : this.state.level < TOTAL_LEVELS
              ? "Finish Line Reached!"
              : "Final Circuit Cleared!";
        }
        if (sc.winSummary) {
          sc.winSummary.textContent = b
            ? `Total Score: ${b.total}${this.state.lastNewBest ? " (New Best!)" : ""} · Reward: ${b.rewardTitle}`
            : `Level ${this.state.level} completed!`;
        }
        if (sc.winBreakdown && b) {
          sc.winBreakdown.innerHTML = `
            <span>Finish bonus</span><strong>+${b.finishBonus}</strong>
            <span>Collectibles</span><strong>+${b.collectibleBonus}</strong>
            <span>Avoidance bonus</span><strong>+${b.obstacleAvoidanceBonus}</strong>
            <span>Time bonus</span><strong>+${b.timeBonus}</strong>
            <span>Freeze efficiency</span><strong>+${b.freezeEfficiencyBonus}</strong>
            <span>Total</span><strong>${b.total}</strong>
          `;
        }
        if (sc.winNext) {
          sc.winNext.hidden = this.state.level >= TOTAL_LEVELS;
        }
      }
    }
    if (sc.lose) {
      sc.lose.hidden = levelsOpen || this.state.mode !== "lost";
      if (this.state.mode === "lost" && sc.loseSummary) {
        sc.loseSummary.textContent = this.state.lossReason === "time"
          ? `Time expired on Level ${this.state.level}. Score: ${this.state.score}.`
          : `Out of lives (${this.state.maxCollisions} crashes) on Level ${this.state.level}. Score: ${this.state.score}.`;
      }
    }
  }

  openLevelSelect() {
    const overlay = this.levelSelectElements?.overlay;
    if (!overlay) {
      return;
    }
    this.wasRunningBeforeLevelSelect = this.state.mode === "running";
    if (this.wasRunningBeforeLevelSelect) {
      this.state.mode = "paused";
    }
    this.renderLevelSelect();
    overlay.hidden = false;
    this.syncScreens();
  }

  closeLevelSelect(resumeIfRunning = true) {
    const overlay = this.levelSelectElements?.overlay;
    if (!overlay) {
      return;
    }
    overlay.hidden = true;
    if (resumeIfRunning && this.wasRunningBeforeLevelSelect && this.state.mode === "paused") {
      this.state.mode = "running";
    }
    this.wasRunningBeforeLevelSelect = false;
    this.syncScreens();
    this.updateStatus();
  }

  advanceToNextLevel() {
    const nextLevel = this.state.level + 1;
    if (this.state.mode === "won" && nextLevel <= TOTAL_LEVELS && isLevelUnlocked(this.progress, nextLevel)) {
      this.startLevel(nextLevel);
    }
  }

  startLevel(level) {
    if (!isLevelUnlocked(this.progress, level)) {
      return false;
    }
    this.levelCompletedHandled = false;
    this.state = createGameState(level);
    this.previousTime = 0;
    this.renderLevelSelect();
    this.updateStatus();
    return true;
  }

  restart() {
    this.startLevel(this.state.level);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
    this.controls.destroy();
    this.restartButton?.removeEventListener("click", this.handleRestart);
    this.nextLevelButton?.removeEventListener("click", this.handleNextLevel);
    this.levelSelectElements?.openButton?.removeEventListener("click", this.handleOpenLevelSelect);
    this.levelSelectElements?.closeButton?.removeEventListener("click", this.handleCloseLevelSelect);
    this.renderer.destroy();
  }
}
