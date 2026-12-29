/**
 * Player represents the calligraphy nib/brush-spirit moving across the single-screen canvas.
 * Its velocity and surge state drive the G1336 Calligraphy Tachometer.
 */
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 12;
    this.baseSpeed = 240;
    this.surgeMultiplier = 1.75;
    this.ink = 100;
    this.trail = [];
  }

  update(dt, input, bounds, gameState) {
    let move = input.getMovementVector();

    // Allow mouse-drag steering when no keyboard direction is pressed
    if (move.x === 0 && move.y === 0 && input.pointer.isDown) {
      const dx = input.pointer.x - this.x;
      const dy = input.pointer.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        move = { x: dx / dist, y: dy / dist };
      }
    }

    const surging = input.isSurgePressed() && this.ink > 2 && (move.x !== 0 || move.y !== 0);
    const speed = this.baseSpeed * (surging ? this.surgeMultiplier : 1);

    // Smooth acceleration & damping
    const targetVx = move.x * speed;
    const targetVy = move.y * speed;
    const smoothing = Math.min(1, dt * 10);
    this.vx += (targetVx - this.vx) * smoothing;
    this.vy += (targetVy - this.vy) * smoothing;

    const prevX = this.x;
    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp to single-screen bounds
    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y));

    if (gameState) {
      gameState.stats.distanceTraveled += Math.hypot(this.x - prevX, this.y - prevY);
    }

    // Ink resource management
    if (surging) {
      this.ink = Math.max(0, this.ink - 28 * dt);
    } else {
      this.ink = Math.min(100, this.ink + 14 * dt);
    }

    // Record ink trail
    const currentSpeed = Math.hypot(this.vx, this.vy);
    if (currentSpeed > 15) {
      this.trail.push({
        x: this.x,
        y: this.y,
        alpha: 0.75,
        r: surging ? 6 : 4,
      });
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 1.4;
      if (this.trail[i].alpha <= 0) {
        this.trail.splice(i, 1);
      }
    }
  }

  getSpeed() {
    return Math.hypot(this.vx, this.vy);
  }

  render(ctx) {
    ctx.save();

    // Ink trail
    for (const point of this.trail) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${point.alpha * 0.45})`;
      ctx.fill();
    }

    // Player nib core
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#eef0f4';
    ctx.stroke();

    ctx.restore();
  }
}
