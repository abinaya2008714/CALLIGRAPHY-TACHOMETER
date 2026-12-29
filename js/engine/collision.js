/**
 * Collision helpers for circle-vs-circle, circle-vs-AABB, and parchment bounds.
 */
export function resolveCircleCollision(entity, obstacleX, obstacleY, obstacleRadius) {
  const dx = entity.x - obstacleX;
  const dy = entity.y - obstacleY;
  const dist = Math.hypot(dx, dy);
  const minDist = entity.radius + obstacleRadius;

  if (dist < minDist && dist > 0.0001) {
    const overlap = minDist - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
    return true;
  }
  return false;
}

export function resolveRectCollision(entity, rect) {
  const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const dist = Math.hypot(dx, dy);

  if (dist < entity.radius && dist > 0.0001) {
    const overlap = entity.radius - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
    return true;
  }
  return false;
}

export function clampToParchmentBounds(entity, bounds, marginX = 20, marginY = 16) {
  entity.x = Math.max(marginX + entity.radius, Math.min(bounds.width - marginX - entity.radius, entity.x));
  entity.y = Math.max(marginY + entity.radius, Math.min(bounds.height - marginY - entity.radius, entity.y));
}
