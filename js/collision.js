export function circleHitsCircle(first, second) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  const combinedRadius = first.radius + second.radius;
  return dx * dx + dy * dy < combinedRadius * combinedRadius;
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
