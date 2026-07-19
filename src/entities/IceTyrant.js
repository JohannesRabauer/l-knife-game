import Monster from './Monster.js';
import { MONSTER_DEFS } from '../config/constants.js';

// Eigenständig gestalteter, an "Eis-Tyrannen" erinnernder Oberboss:
// gedrungene, trollartige Statur statt schlanker Alien-Form, um sich
// bewusst von bekannten Lizenzfiguren abzugrenzen.
export default class IceTyrant extends Monster {
  constructor(scene, x, y, day) {
    super(scene, MONSTER_DEFS.iceTyrant, x, y, day);
    this.aggroRange = 300;
    this.contactRange = 30;
  }

  draw() {
    const g = this.gfx;
    g.clear();
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(0, 26, 46, 14);
    g.fillStyle(0x3f7fae, 1);
    g.fillRoundedRect(-16, 6, 12, 20, 4);
    g.fillRoundedRect(4, 6, 12, 20, 4);
    g.fillStyle(0x6fb3e0, 1);
    g.fillRoundedRect(-20, -20, 40, 30, 10);
    g.fillStyle(0xd7f3ff, 1);
    g.fillTriangle(-22, -16, -12, -24, -14, -4);
    g.fillTriangle(22, -16, 12, -24, 14, -4);
    g.fillStyle(0x8fc7ea, 1);
    g.fillCircle(0, -32, 15);
    g.fillStyle(0xe8faff, 1);
    g.fillTriangle(-10, -42, -2, -48, -6, -30);
    g.fillTriangle(10, -42, 2, -48, 6, -30);
    g.fillStyle(0xff5b5b, 1);
    g.fillCircle(-5, -33, 3);
    g.fillCircle(5, -33, 3);
    g.fillStyle(0x1c3f5c, 1);
    g.fillCircle(0, -3, 5);
  }

  animate(time) {
    this.gfx.y = Math.sin(time / 260) * 2;
  }
}
