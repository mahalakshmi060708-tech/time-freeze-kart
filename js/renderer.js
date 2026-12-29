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

function drawKartWheel(context, x, y, steering, spin) {
  context.save();
  context.translate(x, y);
  context.rotate(steering);

  context.fillStyle = "#171b23";
  context.beginPath();
  context.roundRect(-7, -5, 14, 10, 3);
  context.fill();
  context.strokeStyle = "#59616c";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = "#858b91";
  context.fillRect(-4, -3.4, 8, 1);
  context.fillRect(-4, 2.4, 8, 1);

  context.rotate(spin);
  context.fillStyle = "#c8d0d4";
  context.beginPath();
  context.arc(0, 0, 2.7, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#424952";
  context.lineWidth = 0.8;
  for (let spoke = 0; spoke < 4; spoke += 1) {
    context.rotate(Math.PI / 2);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, 2.1);
    context.stroke();
  }
  context.restore();
}

export function drawKart(context, player) {
  const bob = player.isMoving ? Math.sin(player.animationTime * 18) * 0.65 : 0;
  const spin = player.wheelSpin || 0;
  const steering = player.steeringAngle || 0;

  context.save();
  context.translate(player.x, player.y + bob);
  context.rotate(player.angle);

  if (player.invulnerabilityRemaining > 0) {
    const shieldAlpha = 0.5 + (Math.sin(player.animationTime * 14) + 1) * 0.16;
    context.strokeStyle = `rgba(130, 236, 255, ${shieldAlpha})`;
    context.lineWidth = 2.5;
    context.setLineDash([5, 4]);
    context.beginPath();
    context.ellipse(1, 0, 38, 27, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }

  if (player.isMoving) {
    const trailShift = (player.animationTime * 26) % 12;
    context.lineCap = "round";
    for (let streak = 0; streak < 3; streak += 1) {
      const x = -31 - trailShift - streak * 6;
      context.strokeStyle = streak === 0
        ? "rgb(255 241 190 / 75%)"
        : "rgb(142 228 220 / 38%)";
      context.lineWidth = streak === 0 ? 2 : 1.4;
      context.beginPath();
      context.moveTo(x, -8 + streak * 8);
      context.lineTo(x - 7, -8 + streak * 8);
      context.stroke();
    }

    context.fillStyle = "rgb(255 183 94 / 72%)";
    context.beginPath();
    context.arc(-29, 0, 2 + Math.sin(player.animationTime * 20) * 0.6, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = "rgb(17 24 31 / 34%)";
  context.beginPath();
  context.ellipse(1, 5, 30, 20, 0, 0, Math.PI * 2);
  context.fill();

  drawKartWheel(context, -16, -16, 0, spin);
  drawKartWheel(context, -16, 16, 0, spin);
  drawKartWheel(context, 16, -16, steering, spin);
  drawKartWheel(context, 16, 16, steering, spin);

  context.fillStyle = "#242b34";
  context.beginPath();
  context.roundRect(-26, -18, 12, 36, 4);
  context.fill();
  context.fillStyle = "#a9b3b8";
  context.fillRect(-28, -14, 3, 28);

  context.fillStyle = "#ae2949";
  context.beginPath();
  context.moveTo(-23, -10);
  context.quadraticCurveTo(-17, -16, -5, -14);
  context.lineTo(8, -12);
  context.lineTo(18, -9);
  context.lineTo(28, -6);
  context.quadraticCurveTo(34, 0, 28, 6);
  context.lineTo(18, 9);
  context.lineTo(8, 12);
  context.lineTo(-5, 14);
  context.quadraticCurveTo(-17, 16, -23, 10);
  context.quadraticCurveTo(-27, 0, -23, -10);
  context.closePath();
  const bodyGradient = context.createLinearGradient(0, -15, 0, 15);
  bodyGradient.addColorStop(0, "#ff7180");
  bodyGradient.addColorStop(0.52, "#eb4968");
  bodyGradient.addColorStop(1, "#bd294d");
  context.fillStyle = bodyGradient;
  context.fill();
  context.strokeStyle = "#8c203c";
  context.lineWidth = 1.5;
  context.stroke();

  context.fillStyle = "#ffb8a2";
  context.beginPath();
  context.moveTo(9, -8);
  context.lineTo(23, -4);
  context.lineTo(23, 4);
  context.lineTo(9, 8);
  context.closePath();
  context.fill();
  context.fillStyle = "#fff1c9";
  context.beginPath();
  context.moveTo(19, -2);
  context.lineTo(28, -1.3);
  context.lineTo(28, 1.3);
  context.lineTo(19, 2);
  context.closePath();
  context.fill();

  context.fillStyle = "#313944";
  context.beginPath();
  context.ellipse(-3, 0, 10, 8.5, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#141a23";
  context.beginPath();
  context.ellipse(-1, 0, 7.5, 6.5, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(1, 0, 6.5, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#fff0bc";
  context.lineWidth = 1.5;
  context.stroke();
  context.fillStyle = "#eef8f7";
  context.beginPath();
  context.ellipse(3, -1, 4, 3, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#344252";
  context.beginPath();
  context.ellipse(5, -1, 2.4, 2.2, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#e7edf0";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(11, 0, 4, -Math.PI * 0.7, Math.PI * 0.7);
  context.stroke();
  context.fillStyle = "#c8d0d4";
  context.beginPath();
  context.arc(11, 0, 1.3, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#f8f2df";
  context.beginPath();
  context.arc(-16, 0, 5.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#303946";
  context.font = "800 6px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("7", -16, 0.2);

  context.fillStyle = "#fff1a7";
  context.beginPath();
  context.arc(26, -5, 1.8, 0, Math.PI * 2);
  context.arc(26, 5, 1.8, 0, Math.PI * 2);
  context.fill();
  context.textAlign = "start";
  context.textBaseline = "alphabetic";
  context.restore();
}

function drawStripedPanel(context, width, height, bodyColor, stripeColor, outlineColor) {
  context.beginPath();
  context.roundRect(-width / 2, -height / 2, width, height, Math.min(7, height / 2));
  context.fillStyle = bodyColor;
  context.fill();

  context.save();
  context.beginPath();
  context.roundRect(-width / 2, -height / 2, width, height, Math.min(7, height / 2));
  context.clip();
  context.strokeStyle = stripeColor;
  context.lineWidth = Math.max(4, height * 0.32);
  for (let offset = -width / 2 - height; offset <= width / 2 + height; offset += 14) {
    context.beginPath();
    context.moveTo(offset, -height / 2);
    context.lineTo(offset + height, height / 2);
    context.stroke();
  }
  context.restore();

  context.beginPath();
  context.roundRect(-width / 2, -height / 2, width, height, Math.min(7, height / 2));
  context.strokeStyle = outlineColor;
  context.lineWidth = 2;
  context.stroke();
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
    this.drawFinishLine(context, state);
    this.drawFreezeEffect(context, state);
    this.drawCollectibles(context, state);
    this.drawHazards(context, state);
    drawKart(context, state.player);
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

  drawFreezeEffect(context, state) {
    if (!state.freezeActive) {
      return;
    }

    const pulse = 0.055 + (Math.sin(state.elapsed * 8) + 1) * 0.012;
    context.fillStyle = `rgba(100, 220, 255, ${pulse})`;
    context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    context.strokeStyle = `rgba(156, 239, 255, ${0.48 + pulse})`;
    context.lineWidth = 5;
    context.strokeRect(8, 8, WORLD_WIDTH - 16, WORLD_HEIGHT - 16);
  }

  drawFinishLine(context, state) {
    const { x, y, width } = state.finishLine;
    const columns = 12;
    const cellWidth = width / columns;
    const cellHeight = 6;
    const left = x - width / 2;
    context.save();
    for (let row = 0; row < 2; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        context.fillStyle = (row + column) % 2 === 0 ? "#f5f5ee" : "#18212a";
        context.fillRect(
          left + column * cellWidth,
          y - cellHeight + row * cellHeight,
          cellWidth + 0.2,
          cellHeight,
        );
      }
    }
    context.fillStyle = "#f5f5ee";
    context.font = "700 7px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("START / FINISH", x, y - 9);
    context.restore();
  }

  drawCollectibles(context, state) {
    for (const collectible of state.collectibles) {
      if (collectible.collected) {
        continue;
      }

      const isEnergy = collectible.type === "energy";
      const bob = Math.sin(state.elapsed * 3 + collectible.phase) * 2.2;
      context.save();
      context.translate(collectible.x, collectible.y + bob);
      context.rotate(Math.sin(state.elapsed * 1.5 + collectible.phase) * 0.16);
      context.shadowColor = isEnergy ? "#ffc65e" : "#74efff";
      context.shadowBlur = 12;

      context.strokeStyle = isEnergy ? "rgb(255 227 160 / 85%)" : "rgb(197 251 255 / 80%)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
      context.stroke();

      const gem = context.createLinearGradient(-9, -11, 9, 11);
      gem.addColorStop(0, isEnergy ? "#fff6d5" : "#e5ffff");
      gem.addColorStop(0.42, isEnergy ? "#ffd46a" : "#75ebf6");
      gem.addColorStop(1, isEnergy ? "#d76b32" : "#3288cf");
      context.fillStyle = gem;
      context.beginPath();
      context.moveTo(0, -12);
      context.lineTo(9, -4);
      context.lineTo(7, 7);
      context.lineTo(0, 12);
      context.lineTo(-7, 7);
      context.lineTo(-9, -4);
      context.closePath();
      context.fill();
      context.strokeStyle = isEnergy ? "#fff2c2" : "#efffff";
      context.lineWidth = 1.5;
      context.stroke();

      context.shadowBlur = 0;
      context.strokeStyle = isEnergy ? "rgb(255 255 255 / 90%)" : "rgb(255 255 255 / 75%)";
      context.lineWidth = 1;
      context.beginPath();
      if (isEnergy) {
        context.moveTo(2, -8);
        context.lineTo(-3, 0);
        context.lineTo(1, 0);
        context.lineTo(-2, 8);
        context.lineTo(5, -2);
        context.lineTo(1, -2);
      } else {
        context.moveTo(0, -8);
        context.lineTo(0, 7);
        context.moveTo(-5, -2);
        context.lineTo(0, 2);
        context.lineTo(5, -2);
      }
      context.stroke();

      if (collectible.spawnRemaining > 0) {
        context.globalAlpha = collectible.spawnRemaining / 0.75;
        context.strokeStyle = "#eaffff";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, 15 + (0.75 - collectible.spawnRemaining) * 10, 0, Math.PI * 2);
        context.stroke();
      }
      context.restore();
    }
  }

  drawHazards(context, state) {
    for (const hazard of state.hazards) {
      if (hazard.spawnRemaining > 0) {
        this.drawSpawnRing(context, hazard, state);
      }

      if (hazard.kind === "roadblock") {
        this.drawRoadblock(context, hazard, state.freezeActive);
      } else if (hazard.kind === "rotatingBarrier") {
        this.drawRotatingBarrier(context, hazard, state.freezeActive);
      } else if (hazard.kind === "slider") {
        this.drawSlider(context, hazard, state.freezeActive);
      } else if (hazard.kind === "movingGate") {
        this.drawMovingGate(context, hazard, state.freezeActive);
      } else {
        this.drawPatrol(context, hazard, state);
      }
    }
  }

  drawSpawnRing(context, hazard, state) {
    const progress = 1 - hazard.spawnRemaining / 0.9;
    context.save();
    context.globalAlpha = Math.max(0, 1 - progress);
    context.strokeStyle = state.freezeActive ? "#dffcff" : "#ffe38a";
    context.lineWidth = 2;
    context.setLineDash([6, 5]);
    context.beginPath();
    context.arc(hazard.x, hazard.y, hazard.radius + 5 + progress * 12, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }

  drawRoadblock(context, hazard, frozen) {
    context.save();
    context.translate(hazard.x, hazard.y);
    context.rotate(hazard.angle || 0);
    context.shadowColor = frozen ? "#7ce6fa" : "rgb(0 0 0 / 45%)";
    context.shadowBlur = frozen ? 16 : 7;
    drawStripedPanel(
      context,
      hazard.width,
      hazard.height,
      frozen ? "#8deafa" : "#f4c54b",
      frozen ? "#dffcff" : "#303844",
      frozen ? "#f5feff" : "#fff0bc",
    );
    context.shadowBlur = 0;
    context.fillStyle = frozen ? "#eaffff" : "#e85055";
    context.beginPath();
    context.arc(0, -hazard.height * 0.31, 2.8, 0, Math.PI * 2);
    context.arc(0, hazard.height * 0.31, 2.8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawRotatingBarrier(context, hazard, frozen) {
    context.save();
    context.translate(hazard.x, hazard.y);
    context.rotate(hazard.angle);
    context.shadowColor = frozen ? "#7ce6fa" : "rgb(0 0 0 / 48%)";
    context.shadowBlur = frozen ? 17 : 8;
    drawStripedPanel(
      context,
      hazard.width,
      hazard.height,
      frozen ? "#7fe5f5" : "#343b45",
      frozen ? "#e9fdff" : "#f2c64f",
      frozen ? "#f5feff" : "#f8f2df",
    );
    context.shadowBlur = 0;
    for (const end of [-1, 1]) {
      context.fillStyle = frozen ? "#e8fdff" : "#ed5b5c";
      context.beginPath();
      context.arc(end * (hazard.width / 2 - 4), 0, 3.2, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = frozen ? "#f3feff" : "#35414c";
    context.beginPath();
    context.arc(0, 0, 7, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = frozen ? "#72e7ff" : "#f6d46b";
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }

  drawSlider(context, hazard, frozen) {
    context.save();
    context.translate(hazard.x, hazard.y);
    context.shadowColor = frozen ? "#7ce6fa" : "rgb(0 0 0 / 42%)";
    context.shadowBlur = frozen ? 15 : 6;
    drawStripedPanel(
      context,
      hazard.width,
      hazard.height,
      frozen ? "#4db9cf" : "#397d91",
      frozen ? "#dffcff" : "#f6cc5b",
      frozen ? "#f5feff" : "#d9f3f5",
    );
    context.shadowBlur = 0;
    context.fillStyle = frozen ? "#f1feff" : "#e9f4e8";
    for (const direction of [-1, 1]) {
      context.beginPath();
      context.moveTo(direction * 13, 0);
      context.lineTo(direction * 7, -5);
      context.lineTo(direction * 7, 5);
      context.closePath();
      context.fill();
    }
    context.restore();
  }

  drawMovingGate(context, hazard, frozen) {
    context.save();
    context.translate(hazard.x, hazard.y);
    context.shadowColor = frozen ? "#8cefff" : "#ff9f4d";
    context.shadowBlur = frozen ? 17 : 9;
    drawStripedPanel(
      context,
      hazard.width,
      hazard.height,
      frozen ? "#72dcec" : "#d96f3d",
      frozen ? "#edfdff" : "#ffe18a",
      frozen ? "#f5feff" : "#fff0ce",
    );
    context.shadowBlur = 0;
    context.fillStyle = frozen ? "#f4feff" : "#fff5d8";
    const alongX = hazard.width >= hazard.height;
    for (const direction of [-1, 1]) {
      context.beginPath();
      if (alongX) {
        context.arc(direction * (hazard.width / 2 - 3), 0, Math.min(2.5, hazard.height / 3), 0, Math.PI * 2);
      } else {
        context.arc(0, direction * (hazard.height / 2 - 3), Math.min(2.5, hazard.width / 3), 0, Math.PI * 2);
      }
      context.fill();
    }
    context.restore();
  }

  drawPatrol(context, hazard, state) {
    const frozen = state.freezeActive;
    const orbitAngle = state.obstacleTime * 3.5 + hazard.id;
    context.save();
    context.shadowColor = frozen ? "#7ce6fa" : "rgb(0 0 0 / 40%)";
    context.shadowBlur = frozen ? 16 : 5;
    context.beginPath();
    context.fillStyle = frozen ? "#7ce6fa" : "#f06b4f";
    context.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = frozen ? "#e5fcff" : "#fff1d7";
    context.lineWidth = frozen ? 4 : 3;
    context.stroke();
    context.shadowBlur = 0;
    context.beginPath();
    context.strokeStyle = frozen ? "rgb(255 255 255 / 90%)" : "rgb(255 241 215 / 65%)";
    context.lineWidth = 1.5;
    context.arc(hazard.x, hazard.y, hazard.radius * 0.62, orbitAngle, orbitAngle + Math.PI * 1.35);
    context.stroke();
    context.beginPath();
    context.fillStyle = "#fff8e9";
    context.arc(
      hazard.x + Math.cos(orbitAngle) * hazard.radius * 0.63,
      hazard.y + Math.sin(orbitAngle) * hazard.radius * 0.63,
      3,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
  }

  drawHud(context, state) {
    context.fillStyle = "rgb(11 17 24 / 78%)";
    context.beginPath();
    context.roundRect(24, 20, 260, 78, 12);
    context.fill();
    context.fillStyle = "#f3f6fb";
    context.font = "700 15px system-ui, sans-serif";
    const timeLabel = state.timeLimit > 0
      ? `LEFT  ${Math.max(0, state.timeLimit - state.elapsed).toFixed(1)}s`
      : `TIME  ${state.elapsed.toFixed(1)}s`;
    context.fillText(`L${state.level}  ${timeLabel}`, 42, 46);
    context.textAlign = "right";
    context.fillText(
      `${state.player.speed < 0 ? "REV" : "SPD"}  ${Math.round(Math.abs(state.player.speed))}`,
      250,
      46,
    );
    context.textAlign = "start";
    context.fillStyle = state.player.invulnerabilityRemaining > 0 ? "#9deaff" : "#70e0c2";
    context.font = "700 11px system-ui, sans-serif";
    context.fillText(
      `HITS ${state.collisions}/${state.maxCollisions}  ·  LAP ${state.lapStarted ? "1/1" : "START"}`,
      42,
      68,
    );
    context.fillStyle = state.freezeActive ? "#78d8f3" : "#d8e6ef";
    const pickupText = state.level >= 3
      ? `CELLS ${state.energyCellsCollected}/${state.requiredEnergyCells}  ·  ENERGY ${state.energyCharges}  ·  ${state.score} PTS`
      : `SHARDS ${state.itemsCollected}  ·  SCORE ${state.score}`;
    context.fillText(pickupText, 42, 88);
    this.drawFreezeMeter(context, state);

    if (state.collisionFlash > 0 && state.mode === "running") {
      this.drawOverlay(context, "BONK!", "Use Time Freeze to pass a moving obstacle");
    }
    if (state.mode === "paused") {
      this.drawOverlay(context, "PAUSED", "Press Esc or P to continue");
    } else if (state.mode === "won") {
      this.drawOverlay(
        context,
        state.level === 4 ? "CHAMPION!" : `LEVEL ${state.level} CLEAR!`,
        state.level === 4
          ? "Final gauntlet conquered. Press R to race again"
          : state.level < 4
          ? `Level ${state.level + 1} is unlocked — select Next Level`
          : "You mastered the tempo circuit. Press R to race again",
      );
    } else if (state.mode === "lost") {
      this.drawOverlay(
        context,
        state.level === 4 ? "FINAL RUN FAILED" : state.lossReason === "time" ? "TIME UP" : "CRASH LIMIT",
        state.lossReason === "time"
          ? state.level === 4
            ? "Time expired. Press R or Restart Level to retry"
            : "The blockers beat the clock. Press R to retry"
          : `${state.maxCollisions} crashes. Press R or Restart Level to retry`,
      );
    }
  }

  drawFreezeMeter(context, state) {
    const x = 694;
    const y = 20;
    const width = 242;
    const height = 66;
    context.fillStyle = "rgb(11 17 24 / 84%)";
    context.beginPath();
    context.roundRect(x, y, width, height, 12);
    context.fill();

    context.fillStyle = "#d8e6ef";
    context.font = "700 12px system-ui, sans-serif";
    context.fillText("TIME FREEZE", x + 16, y + 23);

    let label = "READY";
    let amount = 1;
    let color = "#70e0c2";
    if (state.freezeActive) {
      label = `FROZEN  ${state.freezeRemaining.toFixed(1)}s`;
      amount = state.freezeRemaining / state.freezeDuration;
      color = "#78d8f3";
    } else if (state.freezeCooldownRemaining > 0) {
      label = `RECHARGE  ${Math.ceil(state.freezeCooldownRemaining)}s`;
      amount = 1 - state.freezeCooldownRemaining / state.freezeCooldown;
      color = "#f4c66a";
    }

    context.textAlign = "right";
    context.fillStyle = color;
    context.fillText(label, x + width - 15, y + 23);
    context.textAlign = "start";

    context.fillStyle = "rgb(255 255 255 / 18%)";
    context.beginPath();
    context.roundRect(x + 15, y + 39, width - 30, 9, 4);
    context.fill();
    const fillWidth = (width - 30) * Math.max(0, Math.min(1, amount));
    if (fillWidth > 0) {
      context.fillStyle = color;
      context.beginPath();
      context.roundRect(x + 15, y + 39, fillWidth, 9, 4);
      context.fill();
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
