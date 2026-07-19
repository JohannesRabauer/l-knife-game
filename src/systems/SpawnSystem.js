import Ghost from '../entities/Ghost.js';
import Skeleton from '../entities/Skeleton.js';
import IceTyrant from '../entities/IceTyrant.js';
import { MONSTER_DEFS, MAX_MONSTERS_BASE, MAX_MONSTERS_PER_ISLAND_RADIUS } from '../config/constants.js';

const CLASS_MAP = { ghost: Ghost, skeleton: Skeleton, iceTyrant: IceTyrant };

function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default class SpawnSystem {
  constructor(scene, island, seed = Date.now()) {
    this.scene = scene;
    this.island = island;
    this.monsters = [];
    this.rng = mulberry32(seed & 0xffffffff);
    this.spawnTimer = 0;
    this.spawnIntervalMs = 3500;
    this.day = 1;
  }

  setDay(day) {
    this.day = day;
  }

  maxMonsters() {
    return Math.round(MAX_MONSTERS_BASE + MAX_MONSTERS_PER_ISLAND_RADIUS * this.island.radius);
  }

  eligibleTypes() {
    return Object.entries(MONSTER_DEFS).filter(([, def]) => {
      if (this.day < def.minDay) return false;
      if (def.minIslandRadius && this.island.radius < def.minIslandRadius) return false;
      return true;
    });
  }

  update(time, delta, player, campfire, onDeath) {
    for (const monster of this.monsters) {
      monster.update(time, delta, player, this.island);
    }
    this.monsters = this.monsters.filter((monster) => monster.alive);

    this.spawnTimer += delta;
    if (this.spawnTimer >= this.spawnIntervalMs) {
      this.spawnTimer = 0;
      if (this.monsters.length < this.maxMonsters()) {
        this.trySpawn(player, campfire, onDeath);
      }
    }
  }

  trySpawn(player, campfire, onDeath) {
    const eligible = this.eligibleTypes();
    if (eligible.length === 0) return;

    const weighted = [];
    for (const [id, def] of eligible) {
      const weight = def.rare ? 1 : 6;
      for (let i = 0; i < weight; i++) weighted.push(id);
    }
    const id = weighted[Math.floor(this.rng() * weighted.length)];
    const Cls = CLASS_MAP[id];

    let point = null;
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = this.island.randomLandPoint(this.rng, 4, 0.92);
      const distPlayer = Phaser.Math.Distance.Between(candidate.x, candidate.y, player.x, player.y);
      const distFire = Phaser.Math.Distance.Between(candidate.x, candidate.y, campfire.x, campfire.y);
      if (distPlayer > 180 && distFire > 120) {
        point = candidate;
        break;
      }
    }
    if (!point) return;

    const monster = new Cls(this.scene, point.x, point.y, this.day);
    monster.onDeath = onDeath;
    this.monsters.push(monster);
  }

  clearAll() {
    for (const monster of this.monsters) {
      if (monster.alive) monster.container.destroy();
    }
    this.monsters = [];
  }
}
