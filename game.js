import { clampToTrack, circleHitsCircle } from "./js/collision.js";
import { createControls } from "./js/controls.js";
import { createGameState, KART_START, togglePause } from "./js/game-state.js";
import { Renderer } from "./js/renderer.js";

const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 540;

export class Game {
  constructor(canvas, statusElement, onError) {
    this.statusElement = statusElement;
    this.onError = onError;
    this.state = createGameState();
    this.renderer = new Renderer(canvas);
    this.controls = createControls(() => togglePause(this.state));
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
    this.state.freezeActive = input.freeze && this.state.mode === "running";
    this.state.collisionFlash = Math.max(0, this.state.collisionFlash - delta);

    if (this.state.mode !== "running") {
      return;
    }

    this.state.elapsed += delta;
    const { player } = this.state;
    player.isMoving = input.x !== 0 || input.y !== 0;
    player.animationTime += delta;
    if (player.isMoving) {
      const targetAngle = Math.atan2(input.y, input.x);
      const angleDifference = Math.atan2(
        Math.sin(targetAngle - player.angle),
        Math.cos(targetAngle - player.angle),
      );
      player.angle += angleDifference * Math.min(1, delta * 16);
      player.wheelSpin = (player.wheelSpin + delta * 14) % (Math.PI * 2);
    }
    const targetSteering = player.isMoving ? input.x * 0.38 : 0;
    player.steeringAngle += (targetSteering - player.steeringAngle) * Math.min(1, delta * 14);
    player.x += input.x * player.speed * delta;
    player.y += input.y * player.speed * delta;
    const bounded = clampToTrack(player, player.radius, WORLD_WIDTH, WORLD_HEIGHT);
    player.x = bounded.x;
    player.y = bounded.y;

    if (!this.state.freezeActive) {
      for (const hazard of this.state.hazards) {
        hazard.y = hazard.baseY + Math.sin(this.state.elapsed * 1.4 + hazard.phase) * hazard.amplitude;
      }
    }

    for (const hazard of this.state.hazards) {
      if (circleHitsCircle(player, hazard)) {
        this.state.collisions += 1;
        this.state.collisionFlash = 0.65;
        Object.assign(player, KART_START, { isMoving: false, steeringAngle: 0 });
        break;
      }
    }
  }

  updateStatus() {
    if (this.state.mode === "paused") {
      this.statusElement.textContent = "Paused — press Esc or P to resume.";
    } else if (this.state.freezeActive) {
      this.statusElement.textContent = "Time frozen — let go of Space to resume the bumpers.";
    } else {
      this.statusElement.textContent = "Race around the track and avoid the moving bumpers.";
    }
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
    this.controls.destroy();
    this.renderer.destroy();
  }
}
