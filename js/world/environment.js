/**
 * AdventureEnvironment renders the single-screen 2D parchment & ink-wash world,
 * ambient floating motes, and interactive calligraphy seal nodes.
 */
export class AdventureEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.motes = this.#createMotes(36);
    this.seals = this.#createSeals();
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.seals = this.#createSeals();
  }

  #createMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 12,
        vy: -6 - Math.random() * 14,
        alpha: 0.15 + Math.random() * 0.35,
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
      { x: cx, y: cy + 140, radius: 26, label: 'G1336', active: false },
    ];
  }

  update(dt, player) {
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

    for (const seal of this.seals) {
      const dist = Math.hypot(player.x - seal.x, player.y - seal.y);
      seal.active = dist <= seal.radius + player.radius + 8;
    }
  }

  render(ctx) {
    // Subtle calligraphy ruling grid
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.05)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = 0; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Calligraphy seal nodes
    for (const seal of this.seals) {
      ctx.beginPath();
      ctx.arc(seal.x, seal.y, seal.radius, 0, Math.PI * 2);
      ctx.strokeStyle = seal.active ? 'rgba(212, 175, 55, 0.9)' : 'rgba(212, 175, 55, 0.25)';
      ctx.lineWidth = seal.active ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = seal.active ? 'rgba(212, 175, 55, 0.16)' : 'rgba(212, 175, 55, 0.04)';
      ctx.fill();

      ctx.fillStyle = seal.active ? '#d4af37' : 'rgba(238, 240, 244, 0.45)';
      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(seal.label, seal.x, seal.y);
    }

    // Ambient ink motes
    for (const mote of this.motes) {
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${mote.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
