/**
 * DetailedHUD updates the top HUD readouts for current level, remaining time,
 * individual shaft speed & sync, coupled flywheel RPM vs. redline limits,
 * and overall mechanical system status.
 */
export class DetailedHUD {
  constructor() {
    this.levelEl = document.getElementById('hud-level');
    this.timeEl = document.getElementById('hud-time');
    this.shaftEl = document.getElementById('hud-shaft');
    this.flywheelEl = document.getElementById('hud-flywheel');
    this.statusEl = document.getElementById('hud-status');
  }

  update({ gameState, shaftSim, pressureGauge, player, tutorialLevel }) {
    const level = gameState.stats.level;
    if (this.levelEl) this.levelEl.textContent = `${level}`;

    // Remaining time for active timed level challenge
    let remaining = '--';
    if (level === 2 && !tutorialLevel.level2Completed) {
      remaining = `${Math.max(0, 5.0 - tutorialLevel.level2HoldTimer).toFixed(1)}s`;
    } else if (level === 3 && !tutorialLevel.level3Completed) {
      remaining = `${Math.max(0, 7.0 - tutorialLevel.level3HoldTimer).toFixed(1)}s`;
    } else if (level === 4 && !tutorialLevel.level4Completed) {
      remaining = `${Math.max(0, 8.0 - tutorialLevel.level4HoldTimer).toFixed(1)}s`;
    } else if (level === 5 && !tutorialLevel.level5Completed) {
      remaining = `${Math.max(0, 10.0 - tutorialLevel.level5HoldTimer).toFixed(1)}s`;
    }
    if (this.timeEl) this.timeEl.textContent = remaining;

    // Individual shaft speed & synchronization
    if (this.shaftEl) {
      this.shaftEl.textContent = `${gameState.stats.shaftThrottle.toFixed(2)}x · ${shaftSim.syncPercent}%`;
    }

    // Peak coupled flywheel RPM vs. redline limit
    if (this.flywheelEl && shaftSim.units.length > 0) {
      const peakUnit = shaftSim.units.reduce((max, u) => (u.loadRatio > max.loadRatio ? u : max), shaftSim.units[0]);
      const rpm = Math.round(Math.abs(peakUnit.angularVelocity) * 60);
      const redlineRpm = Math.round(peakUnit.redline * 60);
      this.flywheelEl.textContent = `${rpm} / ${redlineRpm}`;
    }

    // Mechanical system status
    if (this.statusEl) {
      let status = 'NOMINAL';
      let color = '#81c784';
      if (shaftSim.anyRedlining || pressureGauge.warningState === 'CRITICAL') {
        status = 'CRITICAL';
        color = '#c94a4a';
      } else if (player.inInkSpill) {
        status = 'INK HAZARD';
        color = '#e08b36';
      } else if (pressureGauge.warningState === 'WARNING') {
        status = 'WARNING';
        color = '#e08b36';
      }
      this.statusEl.textContent = status;
      this.statusEl.style.color = color;
    }
  }
}
