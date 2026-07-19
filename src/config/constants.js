// Balancing-Werte fürs Insel-Abenteuer

export const SAVE_KEY = 'insel-abenteuer-save-v1';

export const TILE_SIZE = 32;

// Spieler-Wachstum: Skalierungsfaktor je Tag (bis "ausgewachsen")
export const DAYS_TO_ADULT = 15;
export const PLAYER_MIN_SCALE = 0.55;
export const PLAYER_MAX_SCALE = 1.15;

// Insel-Wachstum
export const ISLAND_START_RADIUS = 6;
export const ISLAND_GROWTH_MIN = 1;
export const ISLAND_GROWTH_MAX = 2;

// Waffen-Tiers, aufsteigend
export const WEAPON_TIERS = [
  { id: 'bottle', name: 'Flasche', damage: 6, range: 46, swingMs: 260, color: 0x8fd6c4, accent: 0x5fae9a },
  { id: 'woodSword', name: 'Holzschwert', damage: 11, range: 54, swingMs: 240, color: 0xb5834b, accent: 0x7a5530 },
  { id: 'ironSword', name: 'Eisenschwert', damage: 18, range: 60, swingMs: 220, color: 0xc3cbd4, accent: 0x8b93a0 },
  { id: 'silverSword', name: 'Silberschwert', damage: 27, range: 66, swingMs: 200, color: 0xe7ecf2, accent: 0xaab3c0 },
  { id: 'crystalSword', name: 'Kristallschwert', damage: 40, range: 72, swingMs: 180, color: 0x7fd8ff, accent: 0x3fa9d9 },
];

// Monster-Definitionen
export const MONSTER_DEFS = {
  ghost: {
    name: 'Geist',
    minDay: 1,
    baseHp: 14,
    baseDamage: 4,
    speed: 55,
    xpDrop: 4,
    color: 0xdff3ff,
  },
  skeleton: {
    name: 'Skelett',
    minDay: 3,
    baseHp: 24,
    baseDamage: 7,
    speed: 42,
    xpDrop: 7,
    color: 0xf1ecd8,
  },
  iceTyrant: {
    name: 'Eis-Tyrann',
    minDay: 8,
    minIslandRadius: 11,
    baseHp: 95,
    baseDamage: 16,
    speed: 50,
    xpDrop: 30,
    color: 0xaee9ff,
    rare: true,
  },
};

// Schwierigkeitsskalierung: pro Tag steigen HP/Schaden der Monster leicht
export const DIFFICULTY_HP_PER_DAY = 0.06; // +6% HP je Tag
export const DIFFICULTY_DMG_PER_DAY = 0.04; // +4% Schaden je Tag

export const MAX_MONSTERS_BASE = 4;
export const MAX_MONSTERS_PER_ISLAND_RADIUS = 0.6;

export const PLAYER_MAX_HP = 100;
export const PLAYER_INVULN_MS = 1200;
