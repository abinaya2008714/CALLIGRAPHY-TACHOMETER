/**
 * TutorialLevel manages Level 1: Guided Tutorial Studio, walking the player
 * through tachometer alignment, shaft speed adjustments, flywheel synchronization,
 * and pressure monitoring.
 */
export class TutorialLevel {
  constructor() {
    this.stepIndex = 0;
    this.completed = false;
    this.pressureHoldTimer = 0;
    this.steps = [
      {
        title: '1/4 · Tachometer Alignment',
        hint: 'Move with WASD/Arrows (or drag mouse) to align with any Calligraphy Seal.',
        check: (ctx) => ctx.environment.seals.some((s) => s.active),
      },
      {
        title: '2/4 · Shaft Speed Adjustment',
        hint: 'Press R / ] (or scroll up) to raise Ink Throttle to 1.25x or higher.',
        check: (ctx) => ctx.gameState.stats.shaftThrottle >= 1.25,
      },
      {
        title: '3/4 · Flywheel Synchronization',
        hint: 'Approach a Flywheel, press E to spin it, and reach 95%+ Sync.',
        check: (ctx) => ctx.environment.equipmentBoost > 0.2 && ctx.environment.shaftSim.syncPercent >= 95,
      },
      {
        title: '4/4 · Pressure Monitoring',
        hint: 'Throttle down (Q / [) to keep Pressure below 75 PSI for 2 seconds.',
        check: (ctx, dt) => {
          if (ctx.pressureGauge.pressure < 75) {
            this.pressureHoldTimer += dt;
          } else {
            this.pressureHoldTimer = 0;
          }
          return this.pressureHoldTimer >= 2.0;
        },
      },
    ];
  }

  update(dt, context) {
    if (this.completed) return;
    const current = this.steps[this.stepIndex];
    if (current && current.check(context, dt)) {
      this.stepIndex += 1;
      if (this.stepIndex >= this.steps.length) {
        this.completed = true;
      }
    }
  }

  render(ctx, width) {
    ctx.save();
    const boxW = Math.min(540, width - 48);
    const boxH = 54;
    const x = width / 2 - boxW / 2;
    const y = 74;

    ctx.fillStyle = 'rgba(15, 17, 21, 0.82)';
    ctx.strokeStyle = this.completed ? '#4caf50' : 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    if (this.completed) {
      ctx.fillStyle = '#81c784';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.fillText('LEVEL 1 COMPLETE · STUDIO CALIBRATED', width / 2, y + 21);
      ctx.fillStyle = '#eef0f4';
      ctx.font = '400 11px "Segoe UI", sans-serif';
      ctx.fillText('Free-play active: experiment with shafts, flywheels, and ink hazards.', width / 2, y + 39);
    } else {
      const step = this.steps[this.stepIndex];
      ctx.fillStyle = '#d4af37';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.fillText(`LEVEL 1 TUTORIAL · ${step.title}`, width / 2, y + 20);
      ctx.fillStyle = '#eef0f4';
      ctx.font = '400 11px "Segoe UI", sans-serif';
      ctx.fillText(step.hint, width / 2, y + 38);
    }

    ctx.restore();
  }
}
