import Monster from './Monster.js';
import { MONSTER_DEFS } from '../config/constants.js';

export default class Skeleton extends Monster {
  constructor(scene, x, y, day) {
    super(scene, MONSTER_DEFS.skeleton, x, y, day);
    this.aggroRange = 220;
    this.contactRange = 22;
  }

  draw() {
    const g = this.gfx;
    g.clear();
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(0, 18, 24, 8);
    g.fillStyle(this.def.color, 1);
    g.fillRect(-6, 2, 4, 14);
    g.fillRect(2, 2, 4, 14);
    g.fillRoundedRect(-8, -12, 16, 16, 3);
    g.fillRect(-11, -10, 5, 3);
    g.fillRect(6, -10, 5, 3);
    g.fillCircle(0, -20, 8);
    g.fillStyle(0x1c1c1c, 1);
    g.fillCircle(-3, -21, 1.6);
    g.fillCircle(3, -21, 1.6);
    g.fillStyle(this.def.color, 1);
    g.fillRect(-3, -16, 6, 2);
  }

  animate(time) {
    this.gfx.y = this.isMoving ? Math.abs(Math.sin(time / 150)) * -2 : 0;
  }
}
