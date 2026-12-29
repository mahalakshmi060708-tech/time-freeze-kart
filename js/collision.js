export function circleHitsCircle(first, second) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  const combinedRadius = first.radius + second.radius;
  return dx * dx + dy * dy < combinedRadius * combinedRadius;
}

export function clampToTrack(position, radius, width, height) {
  return {
    x: Math.max(radius, Math.min(width - radius, position.x)),
    y: Math.max(radius, Math.min(height - radius, position.y)),
  };
}
