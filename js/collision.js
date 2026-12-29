export function circleHitsCircle(first, second) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  const combinedRadius = first.radius + second.radius;
  return dx * dx + dy * dy <= combinedRadius * combinedRadius;
}

function boxForKart(kart) {
  return {
    x: kart.x,
    y: kart.y,
    angle: kart.angle,
    width: kart.hitboxLength,
    height: kart.hitboxWidth,
  };
}

function circleHitsBox(circle, box) {
  const dx = circle.x - box.x;
  const dy = circle.y - box.y;
  const cosine = Math.cos(box.angle);
  const sine = Math.sin(box.angle);
  const localX = dx * cosine + dy * sine;
  const localY = -dx * sine + dy * cosine;
  const closestX = Math.max(-box.width / 2, Math.min(box.width / 2, localX));
  const closestY = Math.max(-box.height / 2, Math.min(box.height / 2, localY));
  const offsetX = localX - closestX;
  const offsetY = localY - closestY;
  return offsetX * offsetX + offsetY * offsetY <= circle.radius * circle.radius;
}

function boxProjectionRadius(box, axisX, axisY) {
  const cosine = Math.cos(box.angle);
  const sine = Math.sin(box.angle);
  return box.width / 2 * Math.abs(axisX * cosine + axisY * sine)
    + box.height / 2 * Math.abs(-axisX * sine + axisY * cosine);
}

function boxesIntersect(first, second) {
  const firstCosine = Math.cos(first.angle);
  const firstSine = Math.sin(first.angle);
  const secondCosine = Math.cos(second.angle);
  const secondSine = Math.sin(second.angle);
  const axes = [
    [firstCosine, firstSine],
    [-firstSine, firstCosine],
    [secondCosine, secondSine],
    [-secondSine, secondCosine],
  ];
  const distanceX = second.x - first.x;
  const distanceY = second.y - first.y;

  for (const [axisX, axisY] of axes) {
    const distance = Math.abs(distanceX * axisX + distanceY * axisY);
    if (distance > boxProjectionRadius(first, axisX, axisY)
      + boxProjectionRadius(second, axisX, axisY)) {
      return false;
    }
  }
  return true;
}

function boxIntersectsRoundedRect(box, rectangle) {
  const radius = Math.min(rectangle.radius, rectangle.width / 2, rectangle.height / 2);
  const centerX = rectangle.x + rectangle.width / 2;
  const centerY = rectangle.y + rectangle.height / 2;
  const horizontalCore = {
    x: centerX,
    y: centerY,
    angle: 0,
    width: rectangle.width - radius * 2,
    height: rectangle.height,
  };
  const verticalCore = {
    x: centerX,
    y: centerY,
    angle: 0,
    width: rectangle.width,
    height: rectangle.height - radius * 2,
  };

  if (boxesIntersect(box, horizontalCore) || boxesIntersect(box, verticalCore)) {
    return true;
  }

  const cornerCenters = [
    [rectangle.x + radius, rectangle.y + radius],
    [rectangle.x + rectangle.width - radius, rectangle.y + radius],
    [rectangle.x + radius, rectangle.y + rectangle.height - radius],
    [rectangle.x + rectangle.width - radius, rectangle.y + rectangle.height - radius],
  ];
  return cornerCenters.some(([x, y]) => circleHitsBox({ x, y, radius }, box));
}

export function kartHitsObstacle(kart, obstacle) {
  if (obstacle.kind === "patrol") {
    return circleHitsBox(obstacle, boxForKart(kart));
  }
  return boxesIntersect(boxForKart(kart), {
    x: obstacle.x,
    y: obstacle.y,
    angle: obstacle.angle || 0,
    width: obstacle.width,
    height: obstacle.height,
  });
}

export function kartTouchesCollectible(kart, collectible) {
  return circleHitsBox(collectible, boxForKart(kart));
}

export function kartFitsTrack(kart, margin = 2) {
  const cosine = Math.cos(kart.angle);
  const sine = Math.sin(kart.angle);
  const halfLength = kart.hitboxLength / 2;
  const halfWidth = kart.hitboxWidth / 2;
  const samplePoints = [
    [0, 0],
    [halfLength, halfWidth],
    [halfLength, -halfWidth],
    [-halfLength, halfWidth],
    [-halfLength, -halfWidth],
    [halfLength, 0],
    [-halfLength, 0],
    [0, halfWidth],
    [0, -halfWidth],
  ];

  const staysWithinOuterTrack = samplePoints.every(([localX, localY]) => isOnTrack({
    x: kart.x + localX * cosine - localY * sine,
    y: kart.y + localX * sine + localY * cosine,
  }, margin));
  if (!staysWithinOuterTrack) {
    return false;
  }

  return !boxIntersectsRoundedRect(boxForKart(kart), {
    x: 190 - margin,
    y: 126 - margin,
    width: 580 + margin * 2,
    height: 288 + margin * 2,
    radius: 104 + margin,
  });
}

function containsRoundedRect(point, rectangle) {
  const radius = Math.min(rectangle.radius, rectangle.width / 2, rectangle.height / 2);
  const centerX = Math.max(
    rectangle.x + radius,
    Math.min(rectangle.x + rectangle.width - radius, point.x),
  );
  const centerY = Math.max(
    rectangle.y + radius,
    Math.min(rectangle.y + rectangle.height - radius, point.y),
  );
  const dx = point.x - centerX;
  const dy = point.y - centerY;
  return dx * dx + dy * dy <= radius * radius;
}

export function isOnTrack(position, margin = 0) {
  const outerTrack = {
    x: 65 + margin,
    y: 57 + margin,
    width: 830 - margin * 2,
    height: 426 - margin * 2,
    radius: 150 - margin,
  };
  const innerGrass = {
    x: 190 - margin,
    y: 126 - margin,
    width: 580 + margin * 2,
    height: 288 + margin * 2,
    radius: 104 + margin,
  };

  return containsRoundedRect(position, outerTrack)
    && !containsRoundedRect(position, innerGrass);
}
