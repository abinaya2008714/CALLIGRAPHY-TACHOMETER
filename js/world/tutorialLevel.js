/**
 * TutorialLevel manages Level 1: Guided Tutorial Studio, walking the player
 * through tachometer alignment, shaft speed adjustments, flywheel synchronization,
 * and pressure monitoring.
 */
export class TutorialLevel {
  constructor() {
    this.stepIndex = 0;
    this.completed = false;
    this.level = 1;
    this.transitionTimer = 0;
    this.level2HoldTimer = 0;
    this.level2Completed = false;
    this.level3HoldTimer = 0;
    this.level3Completed = false;
    this.level4HoldTimer = 0;
    this.level4Completed = false;
    this.level5HoldTimer = 0;
    this.level5Completed = false;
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
    if (this.level === 1) {
      if (!this.completed) {
        const current = this.steps[this.stepIndex];
        if (current && current.check(context, dt)) {
          this.stepIndex += 1;
          if (this.stepIndex >= this.steps.length) {
            this.completed = true;
          }
        }
      } else {
        this.transitionTimer += dt;
        if (this.transitionTimer >= 2.5) {
          this.level = 2;
          context.gameState.stats.level = 2;
          context.environment.setLevel(2);
        }
      }
      return;
    }

    // Level 2: Master Atelier challenge
    if (this.level === 2) {
      if (!this.level2Completed) {
        const ok =
          context.gameState.stats.shaftThrottle >= 1.4 &&
          context.environment.shaftSim.syncPercent >= 90 &&
          context.pressureGauge.pressure < 85 &&
          !context.player.inInkSpill;
        this.level2HoldTimer = ok ? this.level2HoldTimer + dt : Math.max(0, this.level2HoldTimer - dt * 0.5);
        if (this.level2HoldTimer >= 5.0) {
          this.level2Completed = true;
          this.transitionTimer = 0;
        }
      } else {
        this.transitionTimer += dt;
        if (this.transitionTimer >= 2.5) {
          this.level = 3;
          context.gameState.stats.level = 3;
          context.environment.setLevel(3);
        }
      }
      return;
    }

    // Level 3: Grand Clockwork Network
    if (this.level === 3) {
      if (!this.level3Completed) {
        const ok =
          context.environment.shaftSim.syncPercent >= 85 &&
          context.pressureGauge.pressure < 88 &&
          !context.player.inInkSpill;
        this.level3HoldTimer = ok ? this.level3HoldTimer + dt : Math.max(0, this.level3HoldTimer - dt * 0.5);
        if (this.level3HoldTimer >= 7.0) {
          this.level3Completed = true;
          this.transitionTimer = 0;
        }
      } else {
        this.transitionTimer += dt;
        if (this.transitionTimer >= 2.5) {
          this.level = 4;
          context.gameState.stats.level = 4;
          context.environment.setLevel(4);
        }
      }
      return;
    }

    // Level 4: Gauntlet of the Grand Nib
    if (this.level === 4) {
      if (!this.level4Completed) {
        const ok =
          context.environment.shaftSim.syncPercent >= 85 &&
          context.pressureGauge.pressure < 90 &&
          !context.player.inInkSpill;
        this.level4HoldTimer = ok ? this.level4HoldTimer + dt : Math.max(0, this.level4HoldTimer - dt * 0.5);
        if (this.level4HoldTimer >= 8.0) {
          this.level4Completed = true;
          this.transitionTimer = 0;
        }
      } else {
        this.transitionTimer += dt;
        if (this.transitionTimer >= 2.5) {
          this.level = 5;
          context.gameState.stats.level = 5;
          context.environment.setLevel(5);
        }
      }
      return;
    }

    // Level 5: Ultimate High-Pressure Finale
    if (!this.level5Completed) {
      const ok =
        context.environment.shaftSim.syncPercent >= 85 &&
        context.pressureGauge.pressure < 90 &&
        !context.player.inInkSpill;
      this.level5HoldTimer = ok ? this.level5HoldTimer + dt : Math.max(0, this.level5HoldTimer - dt * 0.5);
      if (this.level5HoldTimer >= 10.0) {
        this.level5Completed = true;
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
    if (this.level === 5) {
      if (this.level5Completed) {
        ctx.fillStyle = '#81c784';
        ctx.font = '700 13px "Segoe UI", sans-serif';
        ctx.fillText('LEVEL 5 COMPLETE · G1336 SUPREME MASTER', width / 2, y + 21);
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText('All 5 Calligraphy Tachometer Studios mastered under extreme pressure!', width / 2, y + 39);
      } else {
        ctx.fillStyle = '#c94a4a';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.fillText(
          `LEVEL 5 · HIGH-PRESSURE FINALE (${this.level5HoldTimer.toFixed(1)}s / 10.0s)`,
          width / 2,
          y + 20
        );
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText(
          'Rapid pressure surge! Keep Pressure < 90 PSI, Sync >= 85%, and dodge Ink Spills.',
          width / 2,
          y + 38
        );
      }
    } else if (this.level === 4) {
      if (this.level4Completed) {
        ctx.fillStyle = '#81c784';
        ctx.font = '700 13px "Segoe UI", sans-serif';
        ctx.fillText('LEVEL 4 COMPLETE · G1336 GRANDMASTER', width / 2, y + 21);
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText('You have conquered the G1336 Calligraphy Tachometer Atelier!', width / 2, y + 39);
      } else {
        ctx.fillStyle = '#d4af37';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.fillText(
          `LEVEL 4 · GRAND NIB GAUNTLET (${this.level4HoldTimer.toFixed(1)}s / 8.0s)`,
          width / 2,
          y + 20
        );
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText(
          'Throttle valve has 0.85s cooldown! Keep Sync >= 85% and Pressure < 90 PSI.',
          width / 2,
          y + 38
        );
      }
    } else if (this.level === 3) {
      if (this.level3Completed) {
        ctx.fillStyle = '#81c784';
        ctx.font = '700 13px "Segoe UI", sans-serif';
        ctx.fillText('LEVEL 3 COMPLETE · GRAND CLOCKWORK MASTERED', width / 2, y + 21);
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText('All G1336 Calligraphy Tachometer studios calibrated.', width / 2, y + 39);
      } else {
        ctx.fillStyle = '#d4af37';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.fillText(
          `LEVEL 3 · GRAND CLOCKWORK (${this.level3HoldTimer.toFixed(1)}s / 7.0s)`,
          width / 2,
          y + 20
        );
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText(
          'Counter changing shaft speeds: keep Sync >= 85% and Pressure < 88 PSI.',
          width / 2,
          y + 38
        );
      }
    } else if (this.level === 2) {
      if (this.level2Completed) {
        ctx.fillStyle = '#81c784';
        ctx.font = '700 13px "Segoe UI", sans-serif';
        ctx.fillText('LEVEL 2 COMPLETE · MASTER ATELIER SYNCHRONIZED', width / 2, y + 21);
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText('All 6 coupled flywheels and shafts calibrated under pressure.', width / 2, y + 39);
      } else {
        ctx.fillStyle = '#d4af37';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.fillText(
          `LEVEL 2 · MASTER ATELIER (${this.level2HoldTimer.toFixed(1)}s / 5.0s)`,
          width / 2,
          y + 20
        );
        ctx.fillStyle = '#eef0f4';
        ctx.font = '400 11px "Segoe UI", sans-serif';
        ctx.fillText(
          'Hold Throttle >= 1.40x, Sync >= 90%, Pressure < 85 PSI, and avoid Ink Spills.',
          width / 2,
          y + 38
        );
      }
    } else if (this.completed) {
      ctx.fillStyle = '#81c784';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.fillText('LEVEL 1 COMPLETE · ADVANCING TO LEVEL 2...', width / 2, y + 21);
      ctx.fillStyle = '#eef0f4';
      ctx.font = '400 11px "Segoe UI", sans-serif';
      ctx.fillText('Preparing Master Tachometer Atelier...', width / 2, y + 39);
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
