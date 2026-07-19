export default class AttackButton {
  constructor(scene, x, y, radius = 46, onPress) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.onPress = onPress;
    this.pointerId = null;

    this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(100);
    this.draw(false);

    this.zone = scene.add.zone(x, y, radius * 2.2, radius * 2.2).setScrollFactor(0).setInteractive();
    this.zone.on('pointerdown', this.handleDown, this);
    this.zone.on('pointerup', this.handleUp, this);
    this.zone.on('pointerout', this.handleUp, this);
  }

  draw(pressed) {
    const g = this.gfx;
    g.clear();
    g.fillStyle(0xff5f4d, pressed ? 0.85 : 0.65);
    g.fillCircle(this.x, this.y, this.radius);
    g.lineStyle(3, 0xffffff, 0.6);
    g.strokeCircle(this.x, this.y, this.radius);
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(this.x - 3, this.y - 18, 6, 24);
    g.fillTriangle(this.x - 3, this.y - 18, this.x + 3, this.y - 18, this.x, this.y - 26);
    g.fillRect(this.x - 9, this.y + 4, 18, 4);
  }

  handleDown(pointer) {
    this.pointerId = pointer.id;
    this.draw(true);
    if (this.onPress) this.onPress();
  }

  handleUp(pointer) {
    if (this.pointerId !== null && pointer && pointer.id !== this.pointerId) return;
    this.pointerId = null;
    this.draw(false);
  }

  reposition(x, y) {
    this.x = x;
    this.y = y;
    this.draw(false);
    this.zone.setPosition(x, y);
  }

  destroy() {
    this.zone.destroy();
    this.gfx.destroy();
  }
}
