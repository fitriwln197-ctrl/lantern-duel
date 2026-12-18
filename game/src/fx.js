// Particles, floating score popups, expanding rings and screen shake.
export class Fx {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.rings = [];
    this.trauma = 0;
    this.time = 0;
  }

  burst(x, y, colors, count = 36, speed = 320) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.25 + Math.random() * 0.9);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 90,
        life: 0.55 + Math.random() * 0.65,
        age: 0,
        size: 3 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * Math.PI,
        rect: Math.random() < 0.55,
      });
    }
  }

  confetti(x, y, count = 90) {
    this.burst(x, y, ['#ffd94d', '#ff5a3c', '#1e9be0', '#2fbf71', '#f5b301', '#ffffff'], count, 460);
  }

  popup(x, y, text, color = '#ffd94d', size = 40) {
    this.popups.push({ x, y, text, color, size, age: 0, life: 1.35 });
  }

  ring(x, y, color = '#ffd94d', maxR = 150) {
    this.rings.push({ x, y, color, maxR, age: 0, life: 0.55 });
  }

  shake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  update(dt) {
    this.time += dt;
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 620 * dt;
      p.vx *= 1 - 1.6 * dt;
      p.spin += dt * 7;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const p of this.popups) p.age += dt;
    this.popups = this.popups.filter((p) => p.age < p.life);
    for (const r of this.rings) r.age += dt;
    this.rings = this.rings.filter((r) => r.age < r.life);
    this.trauma = Math.max(0, this.trauma - dt * 2.4);
  }

  draw(ctx) {
    for (const r of this.rings) {
      const t = r.age / r.life;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 7 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 18 + (r.maxR - 18) * t, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.particles) {
      const t = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.6);
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      if (p.rect) ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (const p of this.popups) {
      const t = p.age / p.life;
      const rise = 74 * (1 - Math.pow(1 - t, 2));
      const scale = p.age < 0.16 ? 0.6 + (p.age / 0.16) * 0.55 : 1.15 - Math.min(0.15, (p.age - 0.16) * 0.3);
      ctx.save();
      ctx.globalAlpha = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
      ctx.translate(p.x, p.y - rise);
      ctx.scale(scale, scale);
      ctx.font = `900 ${p.size}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(10, 30, 26, 0.9)';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }

  shakeOffset() {
    const s = this.trauma * this.trauma * 16;
    return { x: (Math.random() * 2 - 1) * s, y: (Math.random() * 2 - 1) * s };
  }
}
