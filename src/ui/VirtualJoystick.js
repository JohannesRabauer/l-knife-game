export default class VirtualJoystick {
  constructor(scene, x, y, radius = 55) {
    this.scene = scene;
    this.baseX = x;
    this.baseY = y;
    this.radius = radius;
    this.vector = { x: 0, y: 0 };
    this.pointerId = null;

    this.baseGfx = scene.add.graphics().setScrollFactor(0).setDepth(100);
    this.thumbGfx = scene.add.graphics().setScrollFactor(0).setDepth(101);
    this.drawBase();
    this.drawThumb(0, 0);

    this.hitZone = scene.add
      .zone(x, y, radius * 2.6, radius * 2.6)
      .setScrollFactor(0)
      .setInteractive();

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);

    scene.input.on('pointerdown', this.onPointerDown);
    scene.input.on('pointermove', this.onPointerMove);
    scene.input.on('pointerup', this.onPointerUp);
    scene.input.on('pointerupoutside', this.onPointerUp);
  }

  drawBase() {
    const g = this.baseGfx;
    g.clear();
    g.fillStyle(0x0a1a26, 0.35);
    g.fillCircle(this.baseX, this.baseY, this.radius);
    g.lineStyle(3, 0xffffff, 0.4);
    g.strokeCircle(this.baseX, this.baseY, this.radius);
  }

  drawThumb(dx, dy) {
    const g = this.thumbGfx;
    g.clear();
    g.fillStyle(0xffffff, 0.55);
    g.fillCircle(this.baseX + dx, this.baseY + dy, this.radius * 0.45);
  }

  onPointerDown(pointer) {
    if (this.pointerId !== null) return;
    const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.baseX, this.baseY);
    if (dist <= this.radius * 1.5) {
      this.pointerId = pointer.id;
      this.updateFromPointer(pointer);
    }
  }

  onPointerMove(pointer) {
    if (pointer.id !== this.pointerId) return;
    this.updateFromPointer(pointer);
  }

  onPointerUp(pointer) {
    if (pointer.id !== this.pointerId) return;
    this.pointerId = null;
    this.vector.x = 0;
    this.vector.y = 0;
    this.drawThumb(0, 0);
  }

  updateFromPointer(pointer) {
    let dx = pointer.x - this.baseX;
    let dy = pointer.y - this.baseY;
    const dist = Math.hypot(dx, dy);
    const max = this.radius;
    if (dist > max) {
      dx = (dx / dist) * max;
      dy = (dy / dist) * max;
    }
    this.drawThumb(dx, dy);
    this.vector.x = dx / max;
    this.vector.y = dy / max;
  }

  reposition(x, y) {
    this.baseX = x;
    this.baseY = y;
    this.drawBase();
    this.drawThumb(this.vector.x * this.radius, this.vector.y * this.radius);
    this.hitZone.setPosition(x, y);
  }

  destroy() {
    this.scene.input.off('pointerdown', this.onPointerDown);
    this.scene.input.off('pointermove', this.onPointerMove);
    this.scene.input.off('pointerup', this.onPointerUp);
    this.scene.input.off('pointerupoutside', this.onPointerUp);
    this.baseGfx.destroy();
    this.thumbGfx.destroy();
    this.hitZone.destroy();
  }
}
