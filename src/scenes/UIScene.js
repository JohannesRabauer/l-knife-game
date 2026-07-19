import VirtualJoystick from '../ui/VirtualJoystick.js';
import AttackButton from '../ui/AttackButton.js';
import { WEAPON_TIERS } from '../config/constants.js';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  init(data) {
    this.mainScene = data.mainScene;
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.joystick = new VirtualJoystick(this, 100, h - 100, 55);
    this.attackButton = new AttackButton(this, w - 90, h - 100, 46, () => {
      this.mainScene.requestAttack();
    });

    this.hudText = this.add
      .text(16, 12, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#00000090',
        strokeThickness: 4,
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.hpBarBg = this.add.graphics().setScrollFactor(0).setDepth(100);
    this.hpBarFg = this.add.graphics().setScrollFactor(0).setDepth(101);

    this.muteButton = this.add
      .text(w - 40, 16, '🔊', { fontSize: '26px' })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive({ useHandCursor: true });
    this.muteButton.on('pointerdown', () => {
      const muted = this.mainScene.soundSystem.toggleMute();
      this.muteButton.setText(muted ? '🔇' : '🔊');
    });

    this.sleepButton = this.add
      .text(w / 2, h - 175, '🔥 Schlafen', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#ffffff',
        backgroundColor: '#d9622b',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive({ useHandCursor: true });
    this.sleepButton.setVisible(false);
    this.sleepButton.on('pointerdown', () => {
      this.mainScene.requestSleep();
    });

    this.dayBanner = this.add
      .text(w / 2, h / 2 - 60, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '36px',
        color: '#ffffff',
        stroke: '#00000090',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(150)
      .setAlpha(0);

    this.startOverlay = this.add
      .rectangle(0, 0, w, h, 0x0a1a26, 0.6)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(200)
      .setInteractive();
    this.startText = this.add
      .text(w / 2, h / 2, 'Tippen zum Start', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(201);
    this.startOverlay.once('pointerdown', () => {
      this.mainScene.soundSystem.ensureContext();
      this.mainScene.soundSystem.startMusic();
      this.startOverlay.destroy();
      this.startText.destroy();
    });

    this.scale.on('resize', this.handleResize, this);
  }

  handleResize(gameSize) {
    const w = gameSize.width;
    const h = gameSize.height;
    this.joystick.reposition(100, h - 100);
    this.attackButton.reposition(w - 90, h - 100);
    this.muteButton.setPosition(w - 40, 16);
    this.sleepButton.setPosition(w / 2, h - 175);
    this.dayBanner.setPosition(w / 2, h / 2 - 60);
    if (this.startOverlay && this.startOverlay.active) {
      this.startOverlay.setSize(w, h);
      this.startText.setPosition(w / 2, h / 2);
    }
  }

  showDayBanner(text) {
    this.dayBanner.setText(text);
    this.dayBanner.setAlpha(1);
    this.tweens.add({
      targets: this.dayBanner,
      alpha: 0,
      delay: 1200,
      duration: 600,
    });
  }

  update() {
    const main = this.mainScene;
    if (!main || !main.player) return;

    main.player.moveVector.x = this.joystick.vector.x;
    main.player.moveVector.y = this.joystick.vector.y;

    const tier = WEAPON_TIERS[main.player.weapon.tierIndex];
    this.hudText.setText(`Tag ${main.day}   •   ${tier.name}   •   Insel-Radius ${Math.round(main.island.radius)}`);

    const barX = 16;
    const barY = 40;
    const barW = 200;
    const barH = 16;
    this.hpBarBg.clear();
    this.hpBarBg.fillStyle(0x000000, 0.4);
    this.hpBarBg.fillRoundedRect(barX, barY, barW, barH, 6);
    this.hpBarFg.clear();
    const pct = Phaser.Math.Clamp(main.player.hp / main.player.maxHp, 0, 1);
    this.hpBarFg.fillStyle(pct > 0.35 ? 0x5fd35f : 0xe0483f, 1);
    this.hpBarFg.fillRoundedRect(barX, barY, barW * pct, barH, 6);

    const nearFire = main.campfire.isPlayerNear(main.player.x, main.player.y);
    this.sleepButton.setVisible(nearFire && !main.isSleeping);
  }
}
