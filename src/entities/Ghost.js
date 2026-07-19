import Monster from './Monster.js';
import { MONSTER_DEFS } from '../config/constants.js';

export default class Ghost extends Monster {
  constructor(scene, x, y, day) {
    super(scene, MONSTER_DEFS.ghost, x, y, day);
    this.aggroRange = 240;
    this.contactRange = 20;
    this.bobSeed = Math.random() * 1000;
  }

  draw() {
    const g = this.gfx;
    g.clear();
    g.fillStyle(0xffffff, 0.22);
    g.fillEllipse(0, 12, 30, 8);
    g.fillStyle(this.def.color, 0.92);
    g.fillCircle(0, -6, 14);
    g.fillRect(-14, -6, 28, 14);
    g.fillTriangle(-14, 8, -6, 8, -10, 17);
    g.fillTriangle(-4, 8, 4, 8, 0, 17);
    g.fillTriangle(6, 8, 14, 8, 10, 17);
    g.fillStyle(0x30506b, 0.9);
    g.fillCircle(-5, -8, 2.2);
    g.fillCircle(5, -8, 2.2);
  }

  animate(time) {
    this.gfx.y = Math.sin((time + this.bobSeed) / 220) * 4;
  }
}
