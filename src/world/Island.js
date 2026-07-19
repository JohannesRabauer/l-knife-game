import { TILE_SIZE, ISLAND_START_RADIUS, ISLAND_GROWTH_MIN, ISLAND_GROWTH_MAX } from '../config/constants.js';

function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp255(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export default class Island {
  constructor(scene, seed = 1337) {
    this.scene = scene;
    this.radius = ISLAND_START_RADIUS;
    this.growthRand = mulberry32(seed);

    // Feste Rausch-Terme fürs Wackeln der Küstenlinie (deterministisch, ändert sich nicht bei jedem Wachstum)
    const shapeRand = mulberry32(seed + 99);
    this.noiseTerms = [];
    for (let i = 0; i < 5; i++) {
      this.noiseTerms.push({
        freq: 2 + i * 2 + Math.floor(shapeRand() * 2),
        phase: shapeRand() * Math.PI * 2,
        amp: 0.16 / (i + 1),
      });
    }

    this.graphics = scene.add.graphics();
    this.graphics.setDepth(0);
    this.redraw();
  }

  radiusAt(angle) {
    let mod = 1;
    for (const t of this.noiseTerms) {
      mod += t.amp * Math.sin(angle * t.freq + t.phase);
    }
    return this.radius * mod;
  }

  edgeInfoAt(worldX, worldY) {
    const gx = worldX / TILE_SIZE;
    const gy = worldY / TILE_SIZE;
    const dist = Math.sqrt(gx * gx + gy * gy);
    const angle = Math.atan2(gy, gx);
    return { dist, edge: this.radiusAt(angle) };
  }

  isWalkable(worldX, worldY) {
    const { dist, edge } = this.edgeInfoAt(worldX, worldY);
    return dist <= edge - 0.35;
  }

  growOneDay() {
    const growth =
      ISLAND_GROWTH_MIN + Math.floor(this.growthRand() * (ISLAND_GROWTH_MAX - ISLAND_GROWTH_MIN + 1));
    this.radius += growth;
    this.redraw();
    return this.radius;
  }

  randomLandPoint(rng, minDistTiles = 3, maxFactor = 0.9) {
    const angle = rng() * Math.PI * 2;
    const edge = this.radiusAt(angle);
    const maxDist = Math.max(minDistTiles + 1, edge * maxFactor);
    const dist = minDistTiles + rng() * (maxDist - minDistTiles);
    return { x: Math.cos(angle) * dist * TILE_SIZE, y: Math.sin(angle) * dist * TILE_SIZE };
  }

  redraw() {
    this.graphics.clear();
    const maxR = Math.ceil(this.radius * 1.35) + 2;
    const tileRand = mulberry32(4242);

    for (let gy = -maxR; gy <= maxR; gy++) {
      for (let gx = -maxR; gx <= maxR; gx++) {
        const dist = Math.sqrt(gx * gx + gy * gy);
        const angle = Math.atan2(gy, gx);
        const edge = this.radiusAt(angle);
        if (dist > edge) continue;

        const x = gx * TILE_SIZE;
        const y = gy * TILE_SIZE;
        const jitter = tileRand() * 16 - 8;
        let color;

        if (dist > edge - 1.15) {
          // Sandstreifen am Ufer
          color = Phaser.Display.Color.GetColor(
            clamp255(226 + jitter),
            clamp255(202 + jitter),
            clamp255(140 + jitter * 0.6)
          );
        } else {
          const nearWater = Phaser.Math.Clamp((edge - dist) / Math.max(edge, 1), 0, 1);
          color = Phaser.Display.Color.GetColor(
            clamp255(58 + jitter * 0.5),
            clamp255(140 + jitter + nearWater * 22),
            clamp255(58 + jitter * 0.5)
          );
        }

        this.graphics.fillStyle(color, 1);
        this.graphics.fillRect(x - TILE_SIZE / 2, y - TILE_SIZE / 2, TILE_SIZE + 1, TILE_SIZE + 1);

        if (dist <= edge - 1.7 && tileRand() < 0.035) {
          this.drawDecor(x, y, tileRand);
        }
      }
    }
  }

  drawDecor(x, y, rng) {
    const g = this.graphics;
    if (rng() < 0.65) {
      g.fillStyle(0x3f8f3f, 1);
      for (let i = 0; i < 3; i++) {
        const ox = (rng() - 0.5) * 10;
        g.fillTriangle(x + ox, y + 8, x + ox - 3, y - 6, x + ox + 3, y - 6);
      }
    } else {
      g.fillStyle(0x9a9a9a, 1);
      g.fillCircle(x + (rng() - 0.5) * 6, y + (rng() - 0.5) * 6, 5 + rng() * 3);
    }
  }
}
