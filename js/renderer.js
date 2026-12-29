const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 540;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("This browser could not create a 2D canvas context.");
    }
    this.pixelRatio = 1;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(bounds.width * this.pixelRatio);
    const pixelHeight = Math.round(bounds.height * this.pixelRatio);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }

    const scale = Math.min(bounds.width / WORLD_WIDTH, bounds.height / WORLD_HEIGHT);
    const offsetX = (bounds.width - WORLD_WIDTH * scale) / 2;
    const offsetY = (bounds.height - WORLD_HEIGHT * scale) / 2;
    this.context.setTransform(
      this.pixelRatio * scale, 0, 0, this.pixelRatio * scale,
      this.pixelRatio * offsetX, this.pixelRatio * offsetY,
    );
  }

  render(state) {
    const { context, canvas, pixelRatio } = this;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);

    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / WORLD_WIDTH, bounds.height / WORLD_HEIGHT);
    const offsetX = (bounds.width - WORLD_WIDTH * scale) / 2;
    const offsetY = (bounds.height - WORLD_HEIGHT * scale) / 2;
    context.setTransform(
      pixelRatio * scale, 0, 0, pixelRatio * scale,
      pixelRatio * offsetX, pixelRatio * offsetY,
    );

    this.drawTrack(context);
    this.drawHazards(context, state);
    this.drawKart(context, state.player);
    this.drawHud(context, state);
  }

  drawTrack(context) {
    context.fillStyle = "#39764e";
    context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    context.fillStyle = "#b8c5a5";
    context.fillRect(42, 42, 876, 456);
    context.fillStyle = "#3e454d";
    context.fillRect(58, 58, 844, 424);

    context.strokeStyle = "#f4e8a7";
    context.lineWidth = 3;
    context.setLineDash([22, 18]);
    context.strokeRect(82, 82, 796, 376);
    context.setLineDash([]);

    context.fillStyle = "#d9e3cf";
    context.fillRect(116, 255, 12, 72);
    context.fillStyle = "#26313c";
    context.font = "700 14px system-ui, sans-serif";
    context.fillText("START", 92, 345);
  }

  drawHazards(context, state) {
    for (const hazard of state.hazards) {
      context.beginPath();
      context.fillStyle = state.freezeActive ? "#78d8f3" : "#f06b4f";
      context.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#fff1d7";
      context.lineWidth = 3;
      context.stroke();
      context.beginPath();
      context.fillStyle = "rgb(255 255 255 / 55%)";
      context.arc(hazard.x - 6, hazard.y - 7, 5, 0, Math.PI * 2);
      context.fill();
    }
  }

  drawKart(context, player) {
    context.save();
    context.translate(player.x, player.y);
    context.rotate(player.angle);
    context.fillStyle = "#e84d68";
    context.beginPath();
    context.roundRect(-22, -13, 44, 26, 8);
    context.fill();
    context.fillStyle = "#8ee4dc";
    context.beginPath();
    context.roundRect(-7, -9, 17, 18, 5);
    context.fill();
    context.fillStyle = "#272a35";
    context.fillRect(-15, -17, 10, 5);
    context.fillRect(9, -17, 10, 5);
    context.fillRect(-15, 12, 10, 5);
    context.fillRect(9, 12, 10, 5);
    context.restore();
  }

  drawHud(context, state) {
    context.fillStyle = "rgb(11 17 24 / 78%)";
    context.beginPath();
    context.roundRect(24, 20, 244, 62, 12);
    context.fill();
    context.fillStyle = "#f3f6fb";
    context.font = "700 15px system-ui, sans-serif";
    context.fillText(`TIME  ${state.elapsed.toFixed(1)}s`, 42, 46);
    context.fillStyle = state.freezeActive ? "#78d8f3" : "#70e0c2";
    context.fillText(state.freezeActive ? "TIME FROZEN" : `BUMPERS HIT  ${state.collisions}`, 42, 68);

    if (state.mode === "paused") {
      this.drawOverlay(context, "PAUSED", "Press Esc or P to continue");
    }
    if (state.collisionFlash > 0) {
      this.drawOverlay(context, "BONK!", "Watch out for the moving bumpers");
    }
  }

  drawOverlay(context, heading, subtitle) {
    context.fillStyle = "rgb(9 14 20 / 62%)";
    context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    context.textAlign = "center";
    context.fillStyle = "#ffffff";
    context.font = "800 42px system-ui, sans-serif";
    context.fillText(heading, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 5);
    context.fillStyle = "#d8e3ef";
    context.font = "16px system-ui, sans-serif";
    context.fillText(subtitle, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 28);
    context.textAlign = "start";
  }

  destroy() {
    this.resizeObserver.disconnect();
  }
}
