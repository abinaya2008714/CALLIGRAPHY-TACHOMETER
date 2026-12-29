/**
 * ShaftSimulation models rotational speed, acceleration/deceleration,
 * and synchronization across interconnected mechanical flywheel units.
 */
export class ShaftSimulation {
  constructor(units = []) {
    this.masterSpeed = 0; // rad/s
    this.targetMasterSpeed = 0;
    this.accelerationRate = 4.5;
    this.decelerationRate = 2.2;
    this.couplingStrength = 6.0;
    this.syncPercent = 100;
    this.anyRedlining = false;

    this.units = units.map((u, idx) => ({
      id: idx,
      ratio: u.ratio ?? 1,
      redline: u.redline ?? 7.0,
      angle: 0,
      angularVelocity: 0,
      loadRatio: 0,
      isRedlining: false,
      syncError: 0,
    }));
  }

  setUnits(units) {
    this.units = units.map((u, idx) => ({
      id: idx,
      ratio: u.ratio ?? 1,
      redline: u.redline ?? 7.0,
      angle: this.units[idx]?.angle ?? 0,
      angularVelocity: this.units[idx]?.angularVelocity ?? 0,
      loadRatio: 0,
      isRedlining: false,
      syncError: 0,
    }));
  }

  update(dt, targetSpeed) {
    this.targetMasterSpeed = targetSpeed;

    // Acceleration vs. deceleration physics on the master drive shaft
    const rate = targetSpeed > this.masterSpeed ? this.accelerationRate : this.decelerationRate;
    this.masterSpeed += (targetSpeed - this.masterSpeed) * Math.min(1, dt * rate);

    let totalError = 0;
    let redlining = false;
    for (const unit of this.units) {
      const desiredVel = this.masterSpeed * unit.ratio;
      unit.angularVelocity += (desiredVel - unit.angularVelocity) * Math.min(1, dt * this.couplingStrength);
      unit.angle += unit.angularVelocity * dt;

      unit.loadRatio = Math.abs(unit.angularVelocity) / unit.redline;
      unit.isRedlining = unit.loadRatio >= 1.0;
      if (unit.isRedlining) redlining = true;

      const error = Math.abs(desiredVel - unit.angularVelocity);
      unit.syncError = error;
      totalError += error;
    }

    this.anyRedlining = redlining;

    const avgError = this.units.length > 0 ? totalError / this.units.length : 0;
    this.syncPercent = Math.max(0, Math.min(100, Math.round(100 - avgError * 18)));
  }
}
