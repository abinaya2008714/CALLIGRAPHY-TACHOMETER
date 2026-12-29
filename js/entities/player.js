/**
 * Player represents the interactive Clockwork Calligraphy Nib sprite
 * with directional movement, idle breathing animation, and ink-trail physics.
 */
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 14;
    this.baseSpeed = 240;
    this.surgeMultiplier = 1.75;
    this.ink = 100;
    this.facingAngle = -Math.PI / 2;
    this.animTime = 0;
    this.isMoving = false;
    this.inInkSpill = false;
    this.trail = [];
  }

  update(dt, input, bounds, gameState) {
    this.animTime += dt;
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
    const spillFactor = this.inInkSpill ? 0.55 : 1;
    const speed = this.baseSpeed * (surging ? this.surgeMultiplier : 1) * spillFactor;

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

    const currentSpeed = this.getSpeed();
    this.isMoving = currentSpeed > 15;

    // Smoothly rotate sprite toward movement direction
    if (this.isMoving) {
      const targetAngle = Math.atan2(this.vy, this.vx);
      let diff = targetAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * Math.min(1, dt * 14);
    }

    // Ink resource management
    if (surging) {
      this.ink = Math.max(0, this.ink - 28 * dt);
    } else {
      this.ink = Math.min(100, this.ink + 14 * dt);
    }

    // Record ink trail
    if (this.isMoving) {
      this.trail.push({
        x: this.x,
        y: this.y,
        alpha: 0.75,
        r: surging ? 5.5 : 3.5,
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
      ctx.fillStyle = `rgba(34, 24, 16, ${point.alpha * 0.45})`;
      ctx.fill();
    }

    // Idle bobbing or movement stride oscillation
    const idleBob = this.isMoving ? Math.sin(this.animTime * 14) * 1.5 : Math.sin(this.animTime * 3) * 2.5;
    const pulse = 0.85 + Math.sin(this.animTime * 4) * 0.15;

    ctx.translate(this.x, this.y + idleBob);
    ctx.rotate(this.facingAngle + Math.PI / 2);

    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
    ctx.fill();

    // Calligraphy Nib Sprite Body (gold & mahogany)
    ctx.beginPath();
    ctx.moveTo(0, -18); // Nib tip
    ctx.lineTo(10, 4);
    ctx.lineTo(6, 13);
    ctx.lineTo(-6, 13);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#3b2616';
    ctx.stroke();

    // Split nib slit
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -3);
    ctx.strokeStyle = '#181a20';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Ink reservoir gem (pulses with ink level)
    ctx.beginPath();
    ctx.arc(0, 2, 3.8 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = this.ink > 25 ? '#9e2a2b' : '#555';
    ctx.fill();
    ctx.strokeStyle = '#eef0f4';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }
}
