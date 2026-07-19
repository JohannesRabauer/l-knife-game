import { WEAPON_TIERS } from '../config/constants.js';

// Zeichnet die Waffe immer "nach rechts zeigend" in lokalen Koordinaten.
// Die Blickrichtung (links/rechts) wird vom Player-Container über den
// Skalierungsfaktor (facing * scale) gespiegelt, hier muss also nichts
// weiter berücksichtigt werden.
export default class Weapon {
  constructor(scene) {
    this.scene = scene;
    this.tierIndex = 0;
    this.graphics = scene.add.graphics();
    this.swinging = false;
    this.swingStart = 0;
  }

  get tier() {
    return WEAPON_TIERS[this.tierIndex];
  }

  upgrade() {
    if (this.tierIndex < WEAPON_TIERS.length - 1) {
      this.tierIndex++;
      return true;
    }
    return false;
  }

  isMaxTier() {
    return this.tierIndex >= WEAPON_TIERS.length - 1;
  }

  swing() {
    this.swinging = true;
    this.swingStart = this.scene.time.now;
  }

  updateAnim() {
    const g = this.graphics;
    g.clear();
    const tier = this.tier;

    let angleDeg = -15;
    if (this.swinging) {
      const t = Phaser.Math.Clamp((this.scene.time.now - this.swingStart) / tier.swingMs, 0, 1);
      angleDeg = Phaser.Math.Linear(-75, 95, t);
      if (t >= 1) this.swinging = false;
    }

    g.save();
    g.translateCanvas(14, -2);
    g.rotateCanvas(Phaser.Math.DegToRad(angleDeg));

    if (tier.id === 'bottle') {
      g.fillStyle(tier.accent, 1);
      g.fillRoundedRect(-4, -2, 8, 20, 3);
      g.fillStyle(tier.color, 1);
      g.fillRoundedRect(-5, -18, 10, 18, 3);
      g.fillStyle(tier.accent, 1);
      g.fillRect(-2, -24, 4, 6);
    } else {
      const bladeLen = 20 + this.tierIndex * 3;
      g.fillStyle(tier.accent, 1);
      g.fillRoundedRect(-2.5, 2, 5, 12, 2);
      g.fillStyle(0x5a5a5a, 1);
      g.fillRect(-8, 0, 16, 4);
      g.fillStyle(tier.color, 1);
      g.fillRect(-3, -bladeLen, 6, bladeLen);
      g.fillTriangle(-3, -bladeLen, 3, -bladeLen, 0, -bladeLen - 8);
    }

    g.restore();
  }
}
