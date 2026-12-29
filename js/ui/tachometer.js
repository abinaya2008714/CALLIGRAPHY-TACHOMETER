/**
 * Tachometer renders the G1336 Calligraphy Tachometer dial on the canvas
 * and updates the DOM HUD readouts for Stroke RPM and Ink Flow.
 */
export class Tachometer {
  constructor() {
    this.rpmElement = document.getElementById('hud-rpm');
    this.inkElement = document.getElementById('hud-ink');
    this.displayRpm = 0;
    this.maxRpm = 6000;
  }

  update(dt, player, gameState) {
    const throttle = gameState ? gameState.stats.shaftThrottle : 1.0;
    const maxSpeed = player.baseSpeed * player.surgeMultiplier;
    const targetRpm = Math.round((player.getSpeed() / maxSpeed) * this.maxRpm * throttle);
    this.displayRpm += (targetRpm - this.displayRpm) * Math.min(1, dt * 12);
    this.throttle = throttle;

    if (this.rpmElement) {
      this.rpmElement.textContent = String(Math.round(this.displayRpm)).padStart(4, '0');
    }
    if (this.inkElement) {
      this.inkElement.textContent = `${Math.round(player.ink)}%`;
    }
  }

  render(ctx, width, height) {
    const radius = 54;
    const cx = width - radius - 28;
    const cy = height - radius - 28;
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const ratio = Math.min(1, this.displayRpm / this.maxRpm);
    const jitter = ratio > 0.7 ? Math.sin(performance.now() * 0.025) * 0.025 : 0;
    const needleAngle = startAngle + ratio * (endAngle - startAngle) + jitter;

    ctx.save();

    // Dial background
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 17, 21, 0.78)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.stroke();

    // Active arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 8, startAngle, needleAngle);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ratio > 0.75 ? '#c94a4a' : '#d4af37';
    ctx.stroke();

    // Needle
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(needleAngle) * (radius - 14),
      cy + Math.sin(needleAngle) * (radius - 14)
    );
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#eef0f4';
    ctx.stroke();

    // Center cap & label
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();

    ctx.fillStyle = 'rgba(238, 240, 244, 0.6)';
    ctx.font = '600 9px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`G1336 · ${(this.throttle ?? 1).toFixed(2)}x`, cx, cy + 26);

    ctx.restore();
  }
}
