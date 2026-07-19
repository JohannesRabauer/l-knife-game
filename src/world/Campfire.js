import { TILE_SIZE } from '../config/constants.js';

export default class Campfire {
  constructor(scene, x = 0, y = 70) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.interactRadius = TILE_SIZE * 1.9;

    this.graphics = scene.add.graphics();
    this.graphics.setDepth(5);
    this.flameGraphics = scene.add.graphics();
    this.flameGraphics.setDepth(6);

    this.drawBase();
  }

  drawBase() {
    const g = this.graphics;
    g.clear();
    g.fillStyle(0x000000, 0.18);
    g.fillEllipse(this.x, this.y + 6, 60, 22);
    g.fillStyle(0x6b4326, 1);
    g.fillRect(this.x - 16, this.y + 2, 32, 6);
    g.fillRect(this.x - 12, this.y - 4, 32, 6);
    g.fillStyle(0x8d8d8d, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.fillCircle(this.x + Math.cos(a) * 24, this.y + Math.sin(a) * 15, 5);
    }
  }

  update(time) {
    const g = this.flameGraphics;
    g.clear();
    const wobble = Math.sin(time / 90) * 3;
    const wobble2 = Math.cos(time / 130) * 2;
    g.fillStyle(0xffb347, 0.95);
    g.fillTriangle(this.x - 10, this.y - 2, this.x + 10, this.y - 2, this.x + wobble, this.y - 28);
    g.fillStyle(0xff5f3f, 0.9);
    g.fillTriangle(this.x - 6, this.y - 2, this.x + 6, this.y - 2, this.x + wobble2, this.y - 16);
    g.fillStyle(0xffe08a, 0.85);
    g.fillCircle(this.x + wobble * 0.4, this.y - 10, 4);
  }

  isPlayerNear(px, py) {
    return Phaser.Math.Distance.Between(px, py, this.x, this.y) <= this.interactRadius;
  }
}
