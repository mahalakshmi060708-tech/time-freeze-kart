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
  KART_START,
  togglePause,
} from "./js/game-state.js";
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
  ) {
    this.statusElement = statusElement;
    this.onError = onError;
    this.state = createGameState();
    this.renderer = new Renderer(canvas);
    this.restartButton = restartButton;
    this.nextLevelButton = nextLevelButton;
    this.levelLabel = levelLabel;
    this.levelNote = levelNote;
    this.handleRestart = () => this.restart();
    this.handleNextLevel = () => this.advanceToNextLevel();
    this.controls = createControls(
      () => togglePause(this.state),
      this.handleRestart,
    );
    this.restartButton?.addEventListener("click", this.handleRestart);
    this.nextLevelButton?.addEventListener("click", this.handleNextLevel);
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
        player.speed = Math.min(player.maxSpeed, player.speed + player.acceleration * delta);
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

    if (!this.state.freezeActive) {
      updateObstacles(this.state, delta, this.state.obstacleSpawningEnabled);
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
          collectible.respawnTimer = collectible.respawnDelay ?? 10;
          this.state.itemsCollected += 1;
          this.state.collectNoticeTimer = 1.4;
          if (collectible.type === "energy") {
            this.state.energyCellsCollected += 1;
            if (this.state.energyCharges < this.state.maxEnergyCharges) {
              this.state.energyCharges += 1;
              this.state.score += 200;
              this.state.collectNoticeText = "Energy cell collected! Press Space during recharge to spend its bonus charge.";
            } else {
              this.state.score += 100;
              this.state.collectNoticeText = "Energy bank full — cell converted to 100 points.";
            }
          } else {
            this.state.score += 100;
            this.state.collectNoticeText = "Chrono shard collected! +100 points.";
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
      this.state.lapNoticeText = "Lap started! Navigate the blockers and cross the finish.";
    } else if (this.state.energyCellsCollected < this.state.requiredEnergyCells) {
      this.state.lapNoticeTimer = 3;
      this.state.lapNoticeText = `Collect ${this.state.requiredEnergyCells} energy cells before finishing (${this.state.energyCellsCollected}/${this.state.requiredEnergyCells}).`;
    } else {
      this.state.mode = "won";
    }
  }

  updateFreeze(activate, delta) {
    const state = this.state;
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

    const spendEnergy = activate && state.freezeCooldownRemaining > 0 && state.energyCharges > 0;
    if (spendEnergy) {
      state.energyCharges -= 1;
      state.freezeCooldownRemaining = 0;
    }

    if (activate && state.freezeCooldownRemaining === 0) {
      state.freezeActive = true;
      state.freezeRemaining = state.freezeDuration;
      state.freezeNotice = spendEnergy ? "energy-activated" : "activated";
      state.freezeNoticeTimer = 0;
    }
  }

  updateStatus() {
    this.updateLevelControls();
    if (this.state.mode === "won") {
      this.statusElement.textContent = this.state.level === 1
        ? "Level 1 clear! Level 2 is unlocked. Continue or restart the level."
        : this.state.level === 2
          ? "Level 2 clear! Level 3 is unlocked. Continue or restart the level."
          : this.state.level === 3
            ? "Level 3 clear! The final gauntlet is unlocked. Continue or restart the level."
            : "Champion! You conquered the final gauntlet. Press R to race again.";
    } else if (this.state.mode === "lost") {
      this.statusElement.textContent = this.state.lossReason === "time"
        ? this.state.level === 4
          ? "Final run failed — time is up. Restart and manage your freezes more carefully."
          : `Time is up! Restart Level ${this.state.level} and plan a quicker route.`
        : this.state.level === 4
          ? `Final run failed — ${this.state.maxCollisions} crashes. Restart to try again.`
          : `Level over — ${this.state.maxCollisions} crashes. Press R or Restart Level to try again.`;
    } else if (this.state.mode === "paused") {
      this.statusElement.textContent = "Paused — press Esc or P to resume.";
    } else if (this.state.collisionNoticeTimer > 0) {
      this.statusElement.textContent = this.state.freezeActive
        ? "Crash! Time freeze continues; collision shield active."
        : "Crash! Brief collision shield active.";
    } else if (this.state.freezeActive) {
      this.statusElement.textContent = this.state.freezeNotice === "energy-activated"
        ? "Bonus energy spent! Time Freeze is active; use the opening."
        : "Time freeze active! Obstacles are stopped; keep driving.";
    } else if (this.state.lapNoticeTimer > 0) {
      this.statusElement.textContent = this.state.lapNoticeText;
    } else if (this.state.collectNoticeTimer > 0) {
      this.statusElement.textContent = this.state.collectNoticeText;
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
    } else if (this.state.level === 3) {
      this.statusElement.textContent = `Level 3: collect ${this.state.requiredEnergyCells} energy cells, then finish the lap. ${this.state.maxCollisions} crashes or ${this.state.timeLimit} seconds ends the run.`;
    } else if (this.state.level === 4) {
      this.statusElement.textContent = `Final gauntlet: collect ${this.state.requiredEnergyCells} cells, ration your bonus freeze, and reach the finish. ${this.state.maxCollisions} crashes or ${this.state.timeLimit} seconds ends the run.`;
    } else {
      this.statusElement.textContent = "Complete one circuit; freeze hazards with Space. Three crashes ends the level.";
    }
  }

  updateLevelControls() {
    if (this.levelLabel) {
      this.levelLabel.textContent = `LEVEL ${this.state.level} · ${this.state.levelName}`;
    }
    if (this.levelNote) {
      const levelNotes = {
        1: "Complete one circuit, freeze hazards, and reach the checkered finish.",
        2: "Wait for the tight gate to open, then freeze and weave through the remaining blockers.",
        3: `Collect ${this.state.requiredEnergyCells} energy cells and time your freezes through rotating barriers and alternating gates.`,
        4: `Collect ${this.state.requiredEnergyCells} cells; save your single bonus charge for the faster gate and rotor combinations.`,
      };
      this.levelNote.textContent = levelNotes[this.state.level];
    }
    if (this.nextLevelButton) {
      this.nextLevelButton.hidden = !(this.state.level < 4 && this.state.mode === "won");
    }
  }

  advanceToNextLevel() {
    if (this.state.level < 4 && this.state.mode === "won") {
      this.startLevel(this.state.level + 1);
    }
  }

  startLevel(level) {
    this.state = createGameState(level);
    this.previousTime = 0;
    this.updateStatus();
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
    this.renderer.destroy();
  }
}
