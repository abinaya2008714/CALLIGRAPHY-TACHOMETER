/**
 * ScoringSystem rewards safe flywheel operation, controlled central pressure,
 * avoiding ink spills, and completing mechanical level challenges efficiently.
 */
export class ScoringSystem {
  constructor() {
    this.score = 0;
    this.multiplier = 1.0;
    this.scoreElement = document.getElementById('hud-score');
    this.awardedLevels = new Set();
  }

  update(dt, { shaftSim, pressureGauge, player, tutorialLevel }) {
    const safeFlywheels = !shaftSim.anyRedlining;
    const safePressure = pressureGauge.pressure < 75;
    const cleanPath = !player.inInkSpill;

    if (safeFlywheels && safePressure && cleanPath) {
      this.multiplier = Math.min(3.0, this.multiplier + dt * 0.15);
      const baseRate = player.isMoving ? 24 : 10;
      this.score += baseRate * this.multiplier * dt;
    } else {
      this.multiplier = 1.0;
    }

    // Level completion bonuses
    const levelChecks = [
      [1, tutorialLevel.completed],
      [2, tutorialLevel.level2Completed],
      [3, tutorialLevel.level3Completed],
      [4, tutorialLevel.level4Completed],
      [5, tutorialLevel.level5Completed],
    ];
    for (const [lvl, done] of levelChecks) {
      if (done && !this.awardedLevels.has(lvl)) {
        this.awardedLevels.add(lvl);
        this.score += 500 * lvl;
      }
    }

    if (this.scoreElement) {
      this.scoreElement.textContent = String(Math.floor(this.score)).padStart(5, '0');
    }
  }
}
