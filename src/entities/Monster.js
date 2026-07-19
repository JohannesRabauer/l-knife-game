import { DIFFICULTY_HP_PER_DAY, DIFFICULTY_DMG_PER_DAY } from '../config/constants.js';

export default class Monster {
  constructor(scene, def, x, y, day) {
    this.scene = scene;
    this.def = def;
    this.day = day;

    this.hp = Math.round(def.baseHp * (1 + DIFFICULTY_HP_PER_DAY * Math.max(0, day - 1)));
    this.maxHp = this.hp;
    this.damage = Math.round(def.baseDamage * (1 + DIFFICULTY_DMG_PER_DAY * Math.max(0, day - 1)));
    this.speed = def.speed;

    this.alive = true;
    this.isMoving = false;
    this.aggroRange = 260;
    this.contactRange = 22;
    this.hitCooldownMs = 900;
    this.lastHitPlayerAt = -99999;
    this.hurtFlashUntil = 0;
    this.onDeath = null;

    this.container = scene.add.container(x, y);
    this.container.setDepth(9);
    this.gfx = scene.add.graphics();
    this.container.add(this.gfx);
    this.draw();
  }

  get x() {
    return this.container.x;
  }

  get y() {
    return this.container.y;
  }

  // Von Unterklassen überschrieben
  draw() {}
  animate(_time) {}

  update(time, delta, player, island) {
    if (!this.alive) return;
    const dt = delta / 1000;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    this.isMoving = false;
    if (dist < this.aggroRange && dist > 2) {
      const nx = dx / dist;
      const ny = dy / dist;
      const newX = this.container.x + nx * this.speed * dt;
      const newY = this.container.y + ny * this.speed * dt;
      if (island.isWalkable(newX, newY)) {
        this.container.x = newX;
        this.container.y = newY;
        this.isMoving = true;
      }
      this.container.scaleX = nx < 0 ? -1 : 1;
    }

    if (dist < this.contactRange && time - this.lastHitPlayerAt > this.hitCooldownMs) {
      if (player.takeDamage(this.damage, time)) {
        this.lastHitPlayerAt = time;
      }
    }

    this.gfx.setAlpha(time < this.hurtFlashUntil ? 0.5 : 1);
    this.animate(time);
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.hp -= amount;
    this.hurtFlashUntil = this.scene.time.now + 120;
    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    if (!this.alive) return;
    this.alive = false;
    this.spawnPoof();
    const cb = this.onDeath;
    this.container.destroy();
    if (cb) cb(this);
  }

  spawnPoof() {
    const scene = this.scene;
    const x = this.x;
    const y = this.y;
    const poof = scene.add.graphics();
    poof.setDepth(20);
    let t = 0;
    const timer = scene.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        t += 16;
        const p = Phaser.Math.Clamp(t / 350, 0, 1);
        poof.clear();
        poof.fillStyle(0xffffff, 1 - p);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const r = 6 + p * 22;
          poof.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r, 5 * (1 - p) + 1);
        }
        if (p >= 1) {
          poof.destroy();
          timer.remove();
        }
      },
    });
  }
}
