import {
  DAYS_TO_ADULT,
  PLAYER_MIN_SCALE,
  PLAYER_MAX_SCALE,
  PLAYER_MAX_HP,
  PLAYER_INVULN_MS,
} from '../config/constants.js';
import Weapon from './Weapon.js';

export default class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.growthStage = 0;
    this.hp = PLAYER_MAX_HP;
    this.maxHp = PLAYER_MAX_HP;
    this.facing = 1;
    this.moveVector = { x: 0, y: 0 };
    this.speed = 130;
    this.attackCooldownUntil = 0;
    this.invulnUntil = 0;
    this.onHurt = null;

    this.container = scene.add.container(x, y);
    this.container.setDepth(10);

    this.bodyGfx = scene.add.graphics();
    this.drawBody();
    this.container.add(this.bodyGfx);

    this.weapon = new Weapon(scene);
    this.container.add(this.weapon.graphics);

    this.applyTransform();
  }

  get x() {
    return this.container.x;
  }

  get y() {
    return this.container.y;
  }

  get scale() {
    const t = Phaser.Math.Clamp(this.growthStage / DAYS_TO_ADULT, 0, 1);
    return PLAYER_MIN_SCALE + (PLAYER_MAX_SCALE - PLAYER_MIN_SCALE) * t;
  }

  drawBody() {
    const g = this.bodyGfx;
    g.clear();
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(0, 20, 26, 10);
    g.fillStyle(0x3a5a8a, 1);
    g.fillRoundedRect(-9, 6, 7, 16, 2);
    g.fillRoundedRect(2, 6, 7, 16, 2);
    g.fillStyle(0xd98b4a, 1);
    g.fillRoundedRect(-11, -14, 22, 22, 6);
    g.fillStyle(0xe6a26b, 1);
    g.fillCircle(-12, -2, 5);
    g.fillCircle(12, -2, 5);
    g.fillStyle(0xf3c99b, 1);
    g.fillCircle(0, -24, 11);
    g.fillStyle(0x5b3a29, 1);
    g.fillEllipse(0, -31, 20, 10);
    g.fillStyle(0x2b2b2b, 1);
    g.fillCircle(-4, -24, 1.6);
    g.fillCircle(4, -24, 1.6);
  }

  applyTransform() {
    const s = this.scale;
    this.container.setScale(this.facing * s, s);
  }

  update(time, delta, island) {
    const dt = delta / 1000;
    const { x: mvx, y: mvy } = this.moveVector;
    const len = Math.hypot(mvx, mvy);

    if (len > 0.01) {
      const nx = mvx / len;
      const ny = mvy / len;
      const newX = this.container.x + nx * this.speed * dt;
      const newY = this.container.y + ny * this.speed * dt;
      if (island.isWalkable(newX, this.container.y)) this.container.x = newX;
      if (island.isWalkable(this.container.x, newY)) this.container.y = newY;
      if (Math.abs(nx) > 0.05) this.facing = nx > 0 ? 1 : -1;
    }

    this.applyTransform();
    this.weapon.updateAnim();

    if (this.invulnUntil && time > this.invulnUntil) {
      this.invulnUntil = 0;
      this.container.setAlpha(1);
    }
  }

  canAttack(time) {
    return time >= this.attackCooldownUntil;
  }

  attack(monsters, time) {
    if (!this.canAttack(time)) return false;
    const tier = this.weapon.tier;
    this.attackCooldownUntil = time + tier.swingMs + 90;
    this.weapon.swing();

    const range = tier.range * this.scale;
    let hitAny = false;
    for (const monster of monsters) {
      if (!monster.alive) continue;
      const dx = monster.x - this.x;
      const dy = monster.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > range) continue;
      const dot = (dx / (dist || 1)) * this.facing;
      if (dot < -0.25) continue;
      monster.takeDamage(tier.damage);
      hitAny = true;
    }
    return hitAny;
  }

  takeDamage(amount, time) {
    if (this.invulnUntil && time < this.invulnUntil) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnUntil = time + PLAYER_INVULN_MS;
    this.container.setAlpha(0.45);
    if (this.onHurt) this.onHurt();
    return true;
  }

  isDefeated() {
    return this.hp <= 0;
  }

  respawnAt(x, y, time) {
    this.hp = this.maxHp;
    this.container.setPosition(x, y);
    this.invulnUntil = time + PLAYER_INVULN_MS * 1.5;
    this.container.setAlpha(0.45);
  }

  growOneDay() {
    this.growthStage = Math.min(this.growthStage + 1, DAYS_TO_ADULT);
  }

  isAdult() {
    return this.growthStage >= DAYS_TO_ADULT;
  }
}
