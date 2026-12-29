/**
 * PressureGauge continuously monitors mechanical pressure from the shaft/flywheel
 * simulation and triggers warnings as pressure approaches its critical redline.
 */
export class PressureGauge {
  constructor() {
    this.pressure = 18; // PSI (0 - 100)
    this.maxPressure = 100;
    this.warningThreshold = 75;
    this.criticalThreshold = 90;
    this.warningState = 'NOMINAL'; // 'NOMINAL' | 'WARNING' | 'CRITICAL'
    this.pulseTime = 0;
  }

  update(dt, shaftSim, shaftThrottle, inInkSpill = false, level = 1) {
    this.pulseTime += dt;

    const avgLoad =
      shaftSim.units.length > 0
        ? shaftSim.units.reduce((sum, u) => sum + u.loadRatio, 0) / shaftSim.units.length
        : 0;

    const hazardSpike = inInkSpill ? 14 : 0;
    const level5Surge = level >= 5 ? 16 : 0;
    const targetPressure = Math.min(
      this.maxPressure,
      15 + avgLoad * 70 * Math.max(0.6, shaftThrottle * 0.85) + (shaftSim.anyRedlining ? 18 : 0) + hazardSpike + level5Surge
    );

    const riseRate = level >= 5 ? 4.8 : 3.2;
    const rate = targetPressure > this.pressure ? riseRate : 1.8;
    this.pressure += (targetPressure - this.pressure) * Math.min(1, dt * rate);

    if (this.pressure >= this.criticalThreshold) {
      this.warningState = 'CRITICAL';
    } else if (this.pressure >= this.warningThreshold) {
      this.warningState = 'WARNING';
    } else {
      this.warningState = 'NOMINAL';
    }
  }

  render(ctx, width, height) {
    const radius = 46;
    const cx = radius + 28;
    const cy = height - radius - 28;
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const ratio = Math.min(1, this.pressure / this.maxPressure);
    const flutter = this.pressure >= 65 ? Math.sin(this.pulseTime * 22) * 0.03 : 0;
    const needleAngle = startAngle + ratio * (endAngle - startAngle) + flutter;

    ctx.save();

    // Dial housing
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 17, 21, 0.8)';
    ctx.fill();

    const pulse = this.warningState === 'CRITICAL' ? 0.5 + 0.5 * Math.sin(this.pulseTime * 10) : 1;
    ctx.lineWidth = this.warningState === 'CRITICAL' ? 2.5 : 1.5;
    ctx.strokeStyle =
      this.warningState === 'CRITICAL'
        ? `rgba(201, 74, 74, ${0.5 + 0.5 * pulse})`
        : this.warningState === 'WARNING'
          ? 'rgba(224, 139, 54, 0.85)'
          : 'rgba(212, 175, 55, 0.35)';
    ctx.stroke();

    // Pressure arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 7, startAngle, needleAngle);
    ctx.lineWidth = 4;
    ctx.strokeStyle =
      this.warningState === 'CRITICAL'
        ? '#c94a4a'
        : this.warningState === 'WARNING'
          ? '#e08b36'
          : '#d4af37';
    ctx.stroke();

    // Needle
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(needleAngle) * (radius - 12),
      cy + Math.sin(needleAngle) * (radius - 12)
    );
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#eef0f4';
    ctx.stroke();

    // Center cap & PSI readout
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();

    ctx.fillStyle = '#eef0f4';
    ctx.font = '700 10px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(this.pressure)} PSI`, cx, cy + 20);

    // Warning banner above gauge when approaching/at critical redline
    if (this.warningState !== 'NOMINAL') {
      const msg = this.warningState === 'CRITICAL' ? 'CRITICAL REDLINE' : 'HIGH PRESSURE';
      ctx.fillStyle = this.warningState === 'CRITICAL' ? '#c94a4a' : '#e08b36';
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.fillText(msg, cx, cy - radius - 10);
    }

    ctx.restore();
  }
}
