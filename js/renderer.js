const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 540;

function roundedRectPath(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function drawTree(context, x, y, scale = 1, foliage = "#367e51") {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = "rgb(16 38 29 / 25%)";
  context.beginPath();
  context.ellipse(2, 10, 18, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#79583b";
  context.fillRect(-3, -1, 6, 14);
  context.fillStyle = foliage;
  for (const [leafX, leafY, radius] of [[-8, -8, 10], [5, -12, 12], [0, -22, 10]]) {
    context.beginPath();
    context.arc(leafX, leafY, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = "rgb(221 244 177 / 45%)";
  context.beginPath();
  context.arc(-4, -15, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("This browser could not create a 2D canvas context.");
    }
    this.backgroundCanvas = document.createElement("canvas");
    this.backgroundCanvas.width = WORLD_WIDTH;
    this.backgroundCanvas.height = WORLD_HEIGHT;
    this.backgroundContext = this.backgroundCanvas.getContext("2d");
    if (!this.backgroundContext) {
      throw new Error("The game could not create its background canvas.");
    }
    this.drawBackground();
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

    context.drawImage(this.backgroundCanvas, 0, 0);
    this.drawHazards(context, state);
    this.drawKart(context, state.player);
    this.drawHud(context, state);
  }

  drawBackground() {
    const context = this.backgroundContext;
    const grass = context.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    grass.addColorStop(0, "#6eaa63");
    grass.addColorStop(0.52, "#4f9659");
    grass.addColorStop(1, "#34784d");
    context.fillStyle = grass;
    context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    for (let index = 0; index < 130; index += 1) {
      const x = (index * 173 + 37) % WORLD_WIDTH;
      const y = (index * 97 + 19) % WORLD_HEIGHT;
      context.fillStyle = index % 2 ? "rgb(218 241 166 / 10%)" : "rgb(21 68 45 / 8%)";
      context.beginPath();
      context.ellipse(x, y, 2 + index % 4, 1.5, (index % 5) * 0.3, 0, Math.PI * 2);
      context.fill();
    }

    this.drawTrack(context);
    this.drawOuterScenery(context);
    this.drawInfield(context);
  }

  drawTrack(context) {
    roundedRectPath(context, 54, 46, 852, 448, 160);
    context.fillStyle = "#c8bb83";
    context.fill();

    roundedRectPath(context, 65, 57, 830, 426, 150);
    const asphalt = context.createLinearGradient(0, 58, 0, 480);
    asphalt.addColorStop(0, "#59636a");
    asphalt.addColorStop(0.5, "#424b53");
    asphalt.addColorStop(1, "#343d45");
    context.fillStyle = asphalt;
    context.fill();

    for (let index = 0; index < 105; index += 1) {
      const x = (index * 139 + 73) % WORLD_WIDTH;
      const y = (index * 83 + 67) % WORLD_HEIGHT;
      context.fillStyle = "rgb(255 255 255 / 5%)";
      context.beginPath();
      context.arc(x, y, 0.7 + index % 3 * 0.35, 0, Math.PI * 2);
      context.fill();
    }

    roundedRectPath(context, 66, 58, 828, 424, 148);
    context.lineWidth = 13;
    context.strokeStyle = "#f1ead1";
    context.stroke();
    context.lineWidth = 13;
    context.strokeStyle = "#e94f53";
    context.setLineDash([24, 21]);
    context.stroke();
    context.setLineDash([]);

    roundedRectPath(context, 128, 99, 704, 342, 126);
    context.strokeStyle = "rgb(255 246 209 / 75%)";
    context.lineWidth = 2;
    context.setLineDash([17, 19]);
    context.stroke();
    context.setLineDash([]);

    roundedRectPath(context, 190, 126, 580, 288, 104);
    const infieldGrass = context.createLinearGradient(0, 130, 0, 415);
    infieldGrass.addColorStop(0, "#76ad68");
    infieldGrass.addColorStop(1, "#57945c");
    context.fillStyle = infieldGrass;
    context.fill();

    roundedRectPath(context, 190, 126, 580, 288, 104);
    context.lineWidth = 12;
    context.strokeStyle = "#f1ead1";
    context.stroke();
    context.strokeStyle = "#e94f53";
    context.setLineDash([22, 20]);
    context.stroke();
    context.setLineDash([]);

    this.drawStartLine(context);
  }

  drawStartLine(context) {
    const left = 153;
    const top = 233;
    const squareSize = 8;
    for (let row = 0; row < 9; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        context.fillStyle = (row + column) % 2 === 0 ? "#fffdf3" : "#26323a";
        context.fillRect(left + column * squareSize, top + row * squareSize, squareSize, squareSize);
      }
    }
    context.fillStyle = "#fff4d2";
    context.font = "700 11px system-ui, sans-serif";
    context.fillText("START / FINISH", 91, 322);
    context.fillStyle = "#e7d79a";
    context.font = "700 12px system-ui, sans-serif";
    context.fillText("LAP 01", 152, 214);
  }

  drawOuterScenery(context) {
    const trees = [
      [34, 106, 0.72], [27, 204, 0.82], [33, 330, 0.76], [34, 434, 0.72],
      [926, 106, 0.72], [933, 204, 0.82], [927, 330, 0.76], [926, 434, 0.72],
      [112, 22, 0.62], [278, 22, 0.58], [686, 21, 0.62], [846, 22, 0.58],
      [112, 518, 0.62], [278, 518, 0.58], [686, 519, 0.62], [846, 518, 0.58],
    ];
    for (const [x, y, scale] of trees) {
      drawTree(context, x, y, scale, x % 2 ? "#347c50" : "#438c54");
    }

    context.fillStyle = "#e5d59a";
    context.beginPath();
    context.roundRect(401, 16, 158, 19, 8);
    context.fill();
    context.fillStyle = "#3c5941";
    context.font = "800 10px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("TIME TRIAL PARK", 480, 29);
    context.textAlign = "start";
  }

  drawInfield(context) {
    context.fillStyle = "rgb(33 82 48 / 18%)";
    context.beginPath();
    context.ellipse(480, 274, 104, 58, -0.08, 0, Math.PI * 2);
    context.fill();
    const pond = context.createLinearGradient(0, 222, 0, 324);
    pond.addColorStop(0, "#55b8c3");
    pond.addColorStop(1, "#327f9b");
    context.fillStyle = pond;
    context.beginPath();
    context.ellipse(480, 268, 94, 48, -0.08, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgb(231 246 204 / 75%)";
    context.lineWidth = 3;
    context.stroke();

    context.strokeStyle = "rgb(233 249 221 / 42%)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(430, 262);
    context.quadraticCurveTo(480, 236, 531, 259);
    context.stroke();

    for (const [x, y, scale] of [
      [260, 196, 0.72], [335, 175, 0.55], [652, 187, 0.68],
      [702, 228, 0.58], [260, 347, 0.65], [365, 378, 0.58],
      [641, 355, 0.72], [708, 321, 0.55],
    ]) {
      drawTree(context, x, y, scale, "#438552");
    }

    context.fillStyle = "#e5d59a";
    context.beginPath();
    context.roundRect(392, 347, 176, 29, 10);
    context.fill();
    context.fillStyle = "#415b42";
    context.font = "800 11px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("PIT STOP  ·  01", 480, 366);
    context.textAlign = "start";

    for (let index = 0; index < 18; index += 1) {
      const x = 278 + (index * 31) % 405;
      const y = index % 2 ? 156 + (index % 3) * 5 : 392 - (index % 3) * 5;
      context.fillStyle = index % 3 === 0 ? "#f6d86e" : "#f2eee0";
      context.beginPath();
      context.arc(x, y, 2.2, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = "rgb(246 246 218 / 60%)";
    context.font = "700 9px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("KEEP IT FAST  ·  KEEP IT FUN", 480, 404);
    context.textAlign = "start";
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
