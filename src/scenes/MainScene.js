import Island from '../world/Island.js';
import Campfire from '../world/Campfire.js';
import Player from '../entities/Player.js';
import SpawnSystem from '../systems/SpawnSystem.js';
import SoundSystem from '../systems/SoundSystem.js';
import { loadSave, writeSave } from '../systems/SaveSystem.js';

export default class MainScene extends Phaser.Scene {
  constructor() {
    super('MainScene');
  }

  create() {
    const saved = loadSave();

    this.day = saved?.day ?? 1;
    this.isSleeping = false;
    this.soundSystem = new SoundSystem();

    this.islandSeed = saved?.islandSeed ?? Math.floor(Math.random() * 1e9);
    this.island = new Island(this, this.islandSeed);
    if (saved?.islandRadius) {
      this.island.radius = saved.islandRadius;
      this.island.redraw();
    }

    this.campfire = new Campfire(this, 0, 70);

    this.spawnSeed = saved?.spawnSeed ?? Math.floor(Math.random() * 1e9);
    this.spawnSystem = new SpawnSystem(this, this.island, this.spawnSeed);
    this.spawnSystem.setDay(this.day);

    const startX = saved?.playerX ?? 0;
    const startY = saved?.playerY ?? 130;
    this.player = new Player(this, startX, startY);
    this.player.growthStage = saved?.growthStage ?? 0;
    this.player.weapon.tierIndex = saved?.weaponTier ?? 0;
    this.player.hp = saved?.hp ?? this.player.maxHp;
    this.player.onHurt = () => this.soundSystem.playPlayerHurt();
    this.player.applyTransform();

    this.cameras.main.startFollow(this.player.container, true, 0.12, 0.12);
    this.cameras.main.setZoom(1);

    this.onMonsterDeath = (monster) => this.handleMonsterDeath(monster);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasdKeys = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.on('keydown-SPACE', () => this.requestAttack());

    this.scene.launch('UIScene', { mainScene: this });
    this.uiScene = this.scene.get('UIScene');

    this.saveTimer = this.time.addEvent({ delay: 8000, loop: true, callback: () => this.saveGame() });
    window.addEventListener('pagehide', () => this.saveGame());
  }

  update(time, delta) {
    this.campfire.update(time);

    if (this.isSleeping) {
      return;
    }

    let kx = 0;
    let ky = 0;
    if (this.cursors.left.isDown || this.wasdKeys.A.isDown) kx -= 1;
    if (this.cursors.right.isDown || this.wasdKeys.D.isDown) kx += 1;
    if (this.cursors.up.isDown || this.wasdKeys.W.isDown) ky -= 1;
    if (this.cursors.down.isDown || this.wasdKeys.S.isDown) ky += 1;
    if (kx !== 0 || ky !== 0) {
      this.player.moveVector.x = kx;
      this.player.moveVector.y = ky;
    }

    this.player.update(time, delta, this.island);
    this.spawnSystem.update(time, delta, this.player, this.campfire, this.onMonsterDeath);

    if (this.player.isDefeated()) {
      this.player.respawnAt(this.campfire.x, this.campfire.y + 60, time);
    }
  }

  requestAttack() {
    if (this.isSleeping) return;
    const hit = this.player.attack(this.spawnSystem.monsters, this.time.now);
    if (hit) {
      this.soundSystem.playHit();
    } else {
      this.soundSystem.playAttack();
    }
  }

  requestSleep() {
    if (this.isSleeping) return;
    if (!this.campfire.isPlayerNear(this.player.x, this.player.y)) return;

    this.isSleeping = true;
    this.soundSystem.playSleep();
    this.cameras.main.flash(400, 10, 20, 40);
    this.time.delayedCall(500, () => {
      this.advanceDay();
      this.isSleeping = false;
    });
  }

  advanceDay() {
    this.day += 1;
    this.island.growOneDay();
    this.player.growOneDay();
    this.spawnSystem.setDay(this.day);
    this.soundSystem.playDawn();
    if (this.uiScene?.showDayBanner) {
      const grownUp = this.player.isAdult() ? ' (ausgewachsen!)' : '';
      this.uiScene.showDayBanner(`Tag ${this.day}${grownUp}`);
    }
    this.saveGame();
  }

  handleMonsterDeath(monster) {
    this.soundSystem.playMonsterDeath();
    if (!this.player.weapon.isMaxTier() && Math.random() < 0.35) {
      this.player.weapon.upgrade();
      this.soundSystem.playPickup();
      if (this.uiScene?.showDayBanner) {
        this.uiScene.showDayBanner(`Neue Waffe: ${this.player.weapon.tier.name}!`);
      }
    }
    this.saveGame();
  }

  saveGame() {
    writeSave({
      day: this.day,
      islandRadius: this.island.radius,
      islandSeed: this.islandSeed,
      spawnSeed: this.spawnSeed,
      growthStage: this.player.growthStage,
      weaponTier: this.player.weapon.tierIndex,
      hp: this.player.hp,
      playerX: this.player.x,
      playerY: this.player.y,
    });
  }
}
