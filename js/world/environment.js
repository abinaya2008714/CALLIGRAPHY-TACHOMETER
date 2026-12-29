import {
  resolveCircleCollision,
  resolveRectCollision,
  clampToParchmentBounds,
} from '../engine/collision.js';
import { ShaftSimulation } from '../engine/shaftSimulation.js';

/**
 * AdventureEnvironment renders the Scroll Parchment Studio Environment:
 * aged parchment with scroll dowels, decorative calligraphy flourishes,
 * antique writing rigs, interconnected shafts, and rotating flywheels.
 */
export class AdventureEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.level = 1;
    this.wheelAngle = 0;
    this.hazardTime = 0;
    this.equipmentBoost = 0;
    this.nearbyEquipment = null;
    this.activationRipples = [];
    this.bgCache = null;
    this.motes = this.#createMotes(32);
    this.seals = this.#createSeals();
    this.flywheels = this.#createFlywheels();
    this.inkSpills = this.#createInkSpills();
    this.shaftSim = new ShaftSimulation(this.flywheels);
  }

  setLevel(level) {
    if (this.level === level) return;
    this.level = level;
    this.seals = this.#createSeals();
    this.flywheels = this.#createFlywheels();
    this.inkSpills = this.#createInkSpills();
    this.shaftSim.setUnits(this.flywheels);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.bgCache = null;
    this.seals = this.#createSeals();
    this.flywheels = this.#createFlywheels();
    this.inkSpills = this.#createInkSpills();
    this.shaftSim.setUnits(this.flywheels);
  }

  #createMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        alpha: 0.15 + Math.random() * 0.28,
      });
    }
    return motes;
  }

  #createSeals() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    return [
      { x: cx - 220, y: cy - 110, radius: 22, label: 'I', active: false },
      { x: cx + 220, y: cy - 110, radius: 22, label: 'II', active: false },
      { x: cx, y: cy + 145, radius: 26, label: 'G1336', active: false },
    ];
  }

  #createFlywheels() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    if (this.level >= 3) {
      return [
        { x: cx - 310, y: cy - 160, radius: 44, spokes: 6, ratio: 1.1, redline: 5.8 },
        { x: cx - 155, y: cy - 195, radius: 30, spokes: 5, ratio: -1.65, redline: 7.4 },
        { x: cx + 285, y: cy - 150, radius: 50, spokes: 8, ratio: 0.95, redline: 5.2 },
        { x: cx + 170, y: cy + 165, radius: 36, spokes: 6, ratio: -1.35, redline: 6.4 },
        { x: cx - 225, y: cy + 145, radius: 34, spokes: 5, ratio: 1.3, redline: 6.2 },
        { x: cx + 305, y: cy + 45, radius: 28, spokes: 4, ratio: -1.8, redline: 7.0 },
        { x: cx - 40, y: cy - 140, radius: 26, spokes: 4, ratio: 1.4, redline: 6.8, independent: true },
        { x: cx + 45, y: cy + 130, radius: 26, spokes: 4, ratio: -1.4, redline: 6.8, independent: true },
      ];
    }
    if (this.level >= 2) {
      return [
        { x: cx - 300, y: cy - 155, radius: 44, spokes: 6, ratio: 1.05, redline: 6.0 },
        { x: cx - 150, y: cy - 190, radius: 30, spokes: 5, ratio: -1.6, redline: 7.8 },
        { x: cx + 275, y: cy - 145, radius: 50, spokes: 8, ratio: 0.9, redline: 5.4 },
        { x: cx + 165, y: cy + 165, radius: 36, spokes: 6, ratio: -1.3, redline: 6.8 },
        { x: cx - 220, y: cy + 145, radius: 34, spokes: 5, ratio: 1.25, redline: 6.5 },
        { x: cx + 295, y: cy + 45, radius: 28, spokes: 4, ratio: -1.75, redline: 7.5 },
      ];
    }
    return [
      { x: cx - 290, y: cy - 150, radius: 46, spokes: 6, ratio: 1, redline: 6.5 },
      { x: cx - 150, y: cy - 190, radius: 30, spokes: 5, ratio: -1.5, redline: 8.5 },
      { x: cx + 270, y: cy - 140, radius: 52, spokes: 8, ratio: 0.85, redline: 5.8 },
      { x: cx + 155, y: cy + 165, radius: 36, spokes: 6, ratio: -1.2, redline: 7.2 },
    ];
  }

  #createInkSpills() {
    const cx = this.width / 2;
    const cy = this.height / 2;
    if (this.level >= 4) {
      return [
        { baseX: cx - 110, baseY: cy + 55, x: cx - 110, y: cy + 55, radius: 36, ampX: 140, ampY: 60, speed: 1.85, phase: 0, erratic: true },
        { baseX: cx + 130, baseY: cy - 45, x: cx + 130, y: cy - 45, radius: 34, ampX: 70, ampY: 120, speed: 2.1, phase: 1.2, erratic: true },
        { baseX: cx, baseY: cy - 85, x: cx, y: cy - 85, radius: 30, ampX: 155, ampY: 45, speed: 1.65, phase: 2.5, erratic: true },
        { baseX: cx - 35, baseY: cy + 125, x: cx - 35, y: cy + 125, radius: 32, ampX: 135, ampY: 35, speed: 1.95, phase: 0.9, erratic: true },
      ];
    }
    if (this.level >= 2) {
      return [
        { baseX: cx - 120, baseY: cy + 65, x: cx - 120, y: cy + 65, radius: 36, ampX: 115, ampY: 25, speed: 1.45, phase: 0 },
        { baseX: cx + 135, baseY: cy - 45, x: cx + 135, y: cy - 45, radius: 32, ampX: 35, ampY: 105, speed: 1.7, phase: 1.4 },
        { baseX: cx, baseY: cy - 95, x: cx, y: cy - 95, radius: 28, ampX: 135, ampY: 15, speed: 1.25, phase: 2.8 },
        { baseX: cx - 40, baseY: cy + 135, x: cx - 40, y: cy + 135, radius: 30, ampX: 120, ampY: 0, speed: 1.55, phase: 0.7 },
      ];
    }
    return [
      { baseX: cx - 120, baseY: cy + 65, x: cx - 120, y: cy + 65, radius: 34, ampX: 90, ampY: 20, speed: 1.1, phase: 0 },
      { baseX: cx + 135, baseY: cy - 45, x: cx + 135, y: cy - 45, radius: 30, ampX: 25, ampY: 85, speed: 1.4, phase: 1.6 },
      { baseX: cx, baseY: cy - 95, x: cx, y: cy - 95, radius: 26, ampX: 110, ampY: 0, speed: 0.9, phase: 3.1 },
    ];
  }

  getMechanicalObstacles() {
    const inkX = this.width * 0.14;
    const inkY = this.height * 0.78;
    const rigX = this.width / 2;
    const rigY = 74;
    return [
      { x: inkX - 24, y: inkY - 12, w: 48, h: 24 },
      { x: rigX - 40, y: rigY - 6, w: 80, h: 12 },
    ];
  }

  resolveCollisions(player) {
    clampToParchmentBounds(player, { width: this.width, height: this.height }, 20, 16);

    for (const fw of this.flywheels) {
      resolveCircleCollision(player, fw.x, fw.y, fw.radius);
    }

    for (const rect of this.getMechanicalObstacles()) {
      resolveRectCollision(player, rect);
    }

    player.inInkSpill = this.inkSpills.some(
      (spill) => Math.hypot(player.x - spill.x, player.y - spill.y) < spill.radius + player.radius * 0.5
    );
  }

  update(dt, player, input, gameState, pressureGauge) {
    this.hazardTime += dt;
    for (const spill of this.inkSpills) {
      if (spill.erratic) {
        spill.x =
          spill.baseX +
          (Math.sin(this.hazardTime * spill.speed + spill.phase) * 0.7 +
            Math.cos(this.hazardTime * spill.speed * 1.7 + spill.phase) * 0.3) *
            spill.ampX;
        spill.y =
          spill.baseY +
          (Math.cos(this.hazardTime * spill.speed + spill.phase) * 0.7 +
            Math.sin(this.hazardTime * spill.speed * 1.4 + spill.phase) * 0.3) *
            spill.ampY;
      } else {
        spill.x = spill.baseX + Math.sin(this.hazardTime * spill.speed + spill.phase) * spill.ampX;
        spill.y = spill.baseY + Math.cos(this.hazardTime * spill.speed + spill.phase) * spill.ampY;
      }
    }

    this.equipmentBoost = Math.max(0, this.equipmentBoost - dt * 1.5);
    const throttle = gameState ? gameState.stats.shaftThrottle : 1.0;
    const level3Wave = this.level >= 3 ? Math.sin(this.hazardTime * 0.9) * 0.65 : 0;
    const level4SpeedMult = this.level >= 5 ? 1.5 : this.level >= 4 ? 1.35 : 1.0;
    const targetSpeed =
      (0.4 + (player.getSpeed() / player.baseSpeed) * 2.4 + this.equipmentBoost * 4 + level3Wave) *
      throttle *
      level4SpeedMult;
    this.shaftSim.update(dt, targetSpeed);
    this.wheelAngle = this.shaftSim.units[0]?.angle ?? 0;

    // Check proximity to mechanical tachometer equipment (flywheels, inkwell, pressure release)
    this.nearbyEquipment = null;
    for (const fw of this.flywheels) {
      if (Math.hypot(player.x - fw.x, player.y - fw.y) <= fw.radius + player.radius + 20) {
        this.nearbyEquipment = { x: fw.x, y: fw.y - fw.radius - 14, label: '[E / Click] Spin Flywheel', type: 'flywheel' };
        break;
      }
    }
    if (!this.nearbyEquipment) {
      const inkX = this.width * 0.14;
      const inkY = this.height * 0.78;
      if (Math.hypot(player.x - inkX, player.y - inkY) <= 44) {
        this.nearbyEquipment = { x: inkX, y: inkY - 36, label: '[E / Click] Refill Ink', type: 'ink' };
      }
    }
    if (!this.nearbyEquipment) {
      const rigX = this.width / 2;
      const rigY = 74;
      if (Math.hypot(player.x - rigX, player.y - rigY) <= 56) {
        this.nearbyEquipment = { x: rigX, y: rigY + 26, label: '[E / Click] Release Pressure', type: 'vent' };
      }
    }

    const clickedStation =
      this.nearbyEquipment &&
      input &&
      input.pointer.justPressed &&
      Math.hypot(input.pointer.x - this.nearbyEquipment.x, input.pointer.y - this.nearbyEquipment.y) <= 65;

    if (this.nearbyEquipment && input && (input.isInteractJustPressed() || clickedStation)) {
      this.activationRipples.push({
        x: this.nearbyEquipment.x,
        y: this.nearbyEquipment.y,
        r: 8,
        alpha: 0.9,
        color: this.nearbyEquipment.type === 'vent' ? '#81c784' : '#d4af37',
      });
      if (this.nearbyEquipment.type === 'flywheel') {
        this.equipmentBoost = 1.5;
      } else if (this.nearbyEquipment.type === 'ink') {
        player.ink = 100;
      } else if (this.nearbyEquipment.type === 'vent' && pressureGauge) {
        pressureGauge.pressure = Math.max(15, pressureGauge.pressure - 28);
      }
    }

    for (const mote of this.motes) {
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      if (mote.y < -10) {
        mote.y = this.height + 10;
        mote.x = Math.random() * this.width;
      }
      if (mote.x < -10) mote.x = this.width + 10;
      if (mote.x > this.width + 10) mote.x = -10;
    }

    for (let i = this.activationRipples.length - 1; i >= 0; i--) {
      const rp = this.activationRipples[i];
      rp.r += dt * 75;
      rp.alpha -= dt * 1.6;
      if (rp.alpha <= 0) this.activationRipples.splice(i, 1);
    }

    for (const seal of this.seals) {
      const dist = Math.hypot(player.x - seal.x, player.y - seal.y);
      seal.active = dist <= seal.radius + player.radius + 8;
    }
  }

  render(ctx) {
    if (!this.bgCache) {
      this.bgCache = document.createElement('canvas');
      this.bgCache.width = this.width;
      this.bgCache.height = this.height;
      const bgCtx = this.bgCache.getContext('2d');
      this.#renderParchment(bgCtx);
      this.#renderCalligraphyBackground(bgCtx);
    }
    ctx.drawImage(this.bgCache, 0, 0);
    this.#renderInkSpills(ctx);
    this.#renderShaftsAndFlywheels(ctx);
    this.#renderAntiqueRigs(ctx);
    this.#renderSeals(ctx);
    this.#renderMotes(ctx);
    this.#renderInteractionPrompt(ctx);
  }

  #renderInkSpills(ctx) {
    ctx.save();
    for (const spill of this.inkSpills) {
      const spread = Math.sin(this.hazardTime * 2.5 + spill.phase) * 3;
      const r = spill.radius + spread;
      ctx.beginPath();
      ctx.arc(spill.x, spill.y, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 18, 24, 0.2)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(spill.x, spill.y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 18, 24, 0.56)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 18, 24, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    for (const rp of this.activationRipples) {
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  #renderInteractionPrompt(ctx) {
    if (!this.nearbyEquipment) return;
    const { x, y, label } = this.nearbyEquipment;
    ctx.save();
    ctx.font = '600 12px "Segoe UI", sans-serif';
    const textW = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(15, 17, 21, 0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - textW / 2 - 10, y - 12, textW + 20, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d4af37';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
    ctx.restore();
  }

  #renderParchment(ctx) {
    const grad = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      Math.min(this.width, this.height) * 0.15,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.75
    );
    grad.addColorStop(0, '#f3e7c9');
    grad.addColorStop(0.65, '#dfd0ab');
    grad.addColorStop(1, '#b99f72');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Left & Right wooden scroll dowels with brass caps
    const dowelW = 16;
    const drawDowel = (x) => {
      const dGrad = ctx.createLinearGradient(x, 0, x + dowelW, 0);
      dGrad.addColorStop(0, '#4a321f');
      dGrad.addColorStop(0.5, '#7a5436');
      dGrad.addColorStop(1, '#3b2616');
      ctx.fillStyle = dGrad;
      ctx.fillRect(x, 0, dowelW, this.height);

      ctx.fillStyle = '#c89d3c';
      ctx.fillRect(x - 2, 18, dowelW + 4, 14);
      ctx.fillRect(x - 2, this.height - 32, dowelW + 4, 14);
    };

    drawDowel(0);
    drawDowel(this.width - dowelW);
  }

  #renderCalligraphyBackground(ctx) {
    ctx.save();

    // Faint calligraphy baseline & ascender/descender ruling
    ctx.strokeStyle = 'rgba(92, 67, 40, 0.11)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let y = 72; y < this.height - 40; y += step) {
      ctx.beginPath();
      ctx.moveTo(32, y);
      ctx.lineTo(this.width - 32, y);
      ctx.stroke();
    }

    // Decorative sweeping calligraphy flourishes
    ctx.strokeStyle = 'rgba(58, 39, 24, 0.12)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.width * 0.16, this.height * 0.72);
    ctx.bezierCurveTo(
      this.width * 0.32,
      this.height * 0.28,
      this.width * 0.68,
      this.height * 0.82,
      this.width * 0.84,
      this.height * 0.32
    );
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.width * 0.22, this.height * 0.24);
    ctx.quadraticCurveTo(
      this.width * 0.5,
      this.height * 0.12,
      this.width * 0.78,
      this.height * 0.26
    );
    ctx.stroke();

    // Watermark studio script
    ctx.fillStyle = 'rgba(65, 44, 24, 0.08)';
    ctx.font = 'italic 700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('G1336 Atelier', this.width / 2, this.height / 2 + 10);

    ctx.restore();
  }

  #renderShaftsAndFlywheels(ctx) {
    ctx.save();

    // Interconnected brass/iron shafts between flywheels
    const pairs =
      this.level >= 2
        ? [
            [0, 1],
            [1, 2],
            [2, 5],
            [5, 3],
            [3, 4],
            [4, 0],
          ]
        : [
            [0, 1],
            [1, 2],
            [2, 3],
            [0, 3],
          ];
    for (const [aIdx, bIdx] of pairs) {
      const a = this.flywheels[aIdx];
      const b = this.flywheels[bIdx];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(62, 49, 36, 0.55)';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(205, 166, 78, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Connected rotating flywheels
    for (let idx = 0; idx < this.flywheels.length; idx++) {
      const fw = this.flywheels[idx];
      const unit = this.shaftSim.units[idx];
      const angle = fw.independent
        ? this.hazardTime * fw.ratio * 2.2
        : unit?.angle ?? this.wheelAngle * fw.ratio;
      const loadRatio = unit?.loadRatio ?? 0;
      const rimColor = loadRatio >= 1.0 ? '#c94a4a' : loadRatio >= 0.8 ? '#e08b36' : '#5a4228';
      ctx.save();
      ctx.translate(fw.x, fw.y);
      ctx.rotate(angle);

      // Outer rim
      ctx.beginPath();
      ctx.arc(0, 0, fw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, fw.radius - 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#c89d3c';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Spokes
      for (let i = 0; i < fw.spokes; i++) {
        const a = (i / fw.spokes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (fw.radius - 4), Math.sin(a) * (fw.radius - 4));
        ctx.strokeStyle = '#6f5132';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Hub
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#c89d3c';
      ctx.fill();
      ctx.strokeStyle = '#3b2616';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  #renderAntiqueRigs(ctx) {
    ctx.save();

    // Antique Inkwell & Quill Rig (left-lower studio desk)
    const inkX = this.width * 0.14;
    const inkY = this.height * 0.78;
    ctx.fillStyle = '#3a2b1e';
    ctx.fillRect(inkX - 24, inkY - 12, 48, 24);
    ctx.strokeStyle = '#c89d3c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inkX - 24, inkY - 12, 48, 24);

    // Inkwell bottle
    ctx.beginPath();
    ctx.arc(inkX - 8, inkY - 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#181a20';
    ctx.fill();
    ctx.strokeStyle = '#c89d3c';
    ctx.stroke();

    // Quill feather
    ctx.beginPath();
    ctx.moveTo(inkX - 6, inkY - 4);
    ctx.quadraticCurveTo(inkX + 18, inkY - 34, inkX + 32, inkY - 42);
    ctx.strokeStyle = '#f5eedc';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Brass Drafting Arm Rig (top-center)
    const rigX = this.width / 2;
    const rigY = 74;
    ctx.fillStyle = '#4a3522';
    ctx.fillRect(rigX - 40, rigY - 6, 80, 12);
    ctx.strokeStyle = '#c89d3c';
    ctx.strokeRect(rigX - 40, rigY - 6, 80, 12);

    ctx.restore();
  }

  #renderSeals(ctx) {
    ctx.save();
    for (let i = this.activationRipples.length - 1; i >= 0; i--) {
      const rp = this.activationRipples[i];
      rp.r += dt * 75;
      rp.alpha -= dt * 1.6;
      if (rp.alpha <= 0) this.activationRipples.splice(i, 1);
    }

    for (const seal of this.seals) {
      ctx.beginPath();
      ctx.arc(seal.x, seal.y, seal.radius, 0, Math.PI * 2);
      ctx.strokeStyle = seal.active ? '#9e2a2b' : 'rgba(158, 42, 43, 0.45)';
      ctx.lineWidth = seal.active ? 3 : 1.5;
      ctx.stroke();

      ctx.fillStyle = seal.active ? 'rgba(158, 42, 43, 0.28)' : 'rgba(158, 42, 43, 0.1)';
      ctx.fill();

      ctx.fillStyle = seal.active ? '#6d1718' : 'rgba(82, 42, 32, 0.7)';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(seal.label, seal.x, seal.y);
    }
    ctx.restore();
  }

  #renderMotes(ctx) {
    ctx.save();
    for (const mote of this.motes) {
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 130, 40, ${mote.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
