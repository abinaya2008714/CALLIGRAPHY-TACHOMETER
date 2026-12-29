/**
 * FeedbackSystem renders real-time visual and textual warnings for excessive shaft speeds,
 * approaching flywheel redlines, critical pressure levels, ink spill hazards,
 * and successful mechanical stabilizations.
 */
export class FeedbackSystem {
  constructor() {
    this.activeAlert = null; // { text, color, severity }
    this.stabilizedTimer = 0;
    this.wasUnstable = false;
    this.pulseTime = 0;
  }

  update(dt, { gameState, shaftSim, pressureGauge, player }) {
    this.pulseTime += dt;
    this.stabilizedTimer = Math.max(0, this.stabilizedTimer - dt);

    const approachingRedline = shaftSim.units.some((u) => u.loadRatio >= 0.85 && !u.isRedlining);
    const excessiveShaft = gameState.stats.shaftThrottle >= 2.0;

    if (pressureGauge.warningState === 'CRITICAL') {
      this.activeAlert = { text: 'CRITICAL PRESSURE — RELEASE VALVE OR THROTTLE DOWN!', color: '#c94a4a', severity: 3 };
      this.wasUnstable = true;
    } else if (shaftSim.anyRedlining) {
      this.activeAlert = { text: 'FLYWHEEL REDLINE EXCEEDED — REDUCE SHAFT SPEED!', color: '#c94a4a', severity: 3 };
      this.wasUnstable = true;
    } else if (player.inInkSpill) {
      this.activeAlert = { text: 'INK SPILL HAZARD — MOVEMENT RESTRICTED & PRESSURE RISING!', color: '#e08b36', severity: 2 };
      this.wasUnstable = true;
    } else if (approachingRedline) {
      this.activeAlert = { text: 'APPROACHING FLYWHEEL REDLINE — MODERATE THROTTLE', color: '#e08b36', severity: 2 };
      this.wasUnstable = true;
    } else if (excessiveShaft) {
      this.activeAlert = { text: 'EXCESSIVE SHAFT SPEED — HIGH MECHANICAL LOAD', color: '#e08b36', severity: 1 };
      this.wasUnstable = true;
    } else {
      if (this.wasUnstable && pressureGauge.pressure < 70 && shaftSim.syncPercent >= 90) {
        this.stabilizedTimer = 2.2;
        this.wasUnstable = false;
      }
      this.activeAlert = null;
    }
  }

  render(ctx, width, height) {
    ctx.save();

    // Critical screen-edge vignette
    if (this.activeAlert && this.activeAlert.severity === 3) {
      const alpha = 0.14 + 0.1 * Math.sin(this.pulseTime * 9);
      ctx.strokeStyle = `rgba(201, 74, 74, ${alpha * 2.5})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, width, height);
    }

    const banner = this.activeAlert
      ? { text: this.activeAlert.text, color: this.activeAlert.color }
      : this.stabilizedTimer > 0
        ? { text: 'MECHANICAL SYSTEM STABILIZED · OPTIMAL SYNC', color: '#81c784' }
        : null;

    if (banner) {
      ctx.font = '700 12px "Segoe UI", sans-serif';
      const w = Math.min(width - 48, ctx.measureText(banner.text).width + 28);
      const x = width / 2 - w / 2;
      const y = height - 86;

      ctx.fillStyle = 'rgba(15, 17, 21, 0.86)';
      ctx.strokeStyle = banner.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = banner.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(banner.text, width / 2, y + 14);
    }

    ctx.restore();
  }
}
