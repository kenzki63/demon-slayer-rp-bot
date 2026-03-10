// ─── Demon Slayer Corps Ranks ──────────────────────────────────────────────────
const RANKS = [
  'Mizunoto',   // rank 1 (lowest)
  'Mizunoe',
  'Kanoto',
  'Kanoe',
  'Tsuchinoto',
  'Tsuchinoe',
  'Hinoto',
  'Hinoe',
  'Kinoto',
  'Kinoe',      // rank 10 (highest non-Hashira)
  'Hashira',    // rank 11 (elite)
];

// ─── Breath Styles ────────────────────────────────────────────────────────────
const BREATH_STYLES = [
  'Breath of Water',
  'Breath of Flame',
  'Breath of Thunder',
  'Breath of Wind',
  'Breath of Stone',
  'Breath of Sun',
  'Breath of Love',
  'Breath of Mist',
  'Breath of Beast',
  'Breath of Insect',
  'Breath of Serpent',
  'Breath of Sound',
  'Breath of Flower',
  'Breath of Moon',
  // Custom/Original Breath
  'Original Breath',
];

// ─── Lore Characters (cannot be freely taken — special) ──────────────────────
const CANON_CHARACTERS = [
  'tanjiro', 'nezuko', 'zenitsu', 'inosuke',
  'giyu', 'shinobu', 'rengoku', 'tengen',
  'mitsuri', 'gyomei', 'sanemi', 'muichiro',
  'obanai', 'kanao', 'genya', 'aoi',
  'muzan', 'akaza', 'doma', 'kokushibo',
  'hantengu', 'gyokko', 'gyutaro', 'daki',
  'yoriichi',
];

// ─── Stat Defaults By Rank ────────────────────────────────────────────────────
const RANK_BASE_STATS = {
  Mizunoto:   { hp: 100, atk: 10, def: 5,  spd: 10 },
  Mizunoe:    { hp: 110, atk: 12, def: 6,  spd: 11 },
  Kanoto:     { hp: 120, atk: 14, def: 7,  spd: 12 },
  Kanoe:      { hp: 135, atk: 16, def: 8,  spd: 13 },
  Tsuchinoto: { hp: 150, atk: 18, def: 9,  spd: 14 },
  Tsuchinoe:  { hp: 170, atk: 20, def: 10, spd: 15 },
  Hinoto:     { hp: 190, atk: 23, def: 11, spd: 16 },
  Hinoe:      { hp: 215, atk: 26, def: 12, spd: 17 },
  Kinoto:     { hp: 240, atk: 30, def: 14, spd: 18 },
  Kinoe:      { hp: 270, atk: 35, def: 16, spd: 20 },
  Hashira:    { hp: 400, atk: 55, def: 25, spd: 30 },
};

// ─── Missions Pool ────────────────────────────────────────────────────────────
const MISSIONS = [
  {
    id: 'mission_01',
    name: 'Village Patrol',
    description: 'Patrol the mountain village and report any demon sightings.',
    difficulty: 'Easy',
    rewardXp: 50,
    rewardCoins: 20,
    durationMs: 30 * 60 * 1000, // 30 min
    minRank: 'Mizunoto',
  },
  {
    id: 'mission_02',
    name: 'Forest Purge',
    description: 'Clear the Onikami Forest of demons terrorizing travelers.',
    difficulty: 'Medium',
    rewardXp: 100,
    rewardCoins: 50,
    durationMs: 60 * 60 * 1000, // 1 hour
    minRank: 'Kanoto',
  },
  {
    id: 'mission_03',
    name: 'Mugen Train Guard',
    description: 'Guard the Mugen Train passengers from demon attacks overnight.',
    difficulty: 'Hard',
    rewardXp: 200,
    rewardCoins: 100,
    durationMs: 2 * 60 * 60 * 1000, // 2 hours
    minRank: 'Hinoe',
  },
  {
    id: 'mission_04',
    name: 'Entertainment District Intel',
    description: 'Infiltrate the Entertainment District and locate the demon threat.',
    difficulty: 'Hard',
    rewardXp: 250,
    rewardCoins: 120,
    durationMs: 2 * 60 * 60 * 1000,
    minRank: 'Hinoe',
  },
  {
    id: 'mission_05',
    name: 'Swordsmith Village Defense',
    description: 'Defend the Swordsmith Village from an incoming demon assault.',
    difficulty: 'Expert',
    rewardXp: 400,
    rewardCoins: 200,
    durationMs: 3 * 60 * 60 * 1000,
    minRank: 'Kinoe',
  },
  {
    id: 'mission_06',
    name: 'Infinity Castle Raid',
    description: 'Enter the Infinity Castle and confront Upper Moon demons.',
    difficulty: 'Legendary',
    rewardXp: 800,
    rewardCoins: 400,
    durationMs: 6 * 60 * 60 * 1000,
    minRank: 'Hashira',
  },
];

// ─── XP Required Per Level ────────────────────────────────────────────────────
function xpToNextLevel(level) {
  return Math.floor(100 * Math.pow(1.4, level - 1));
}

function getRankFromLevel(level) {
  if (level >= 50) return 'Hashira';
  if (level >= 40) return 'Kinoe';
  if (level >= 35) return 'Kinoto';
  if (level >= 30) return 'Hinoe';
  if (level >= 25) return 'Hinoto';
  if (level >= 20) return 'Tsuchinoe';
  if (level >= 15) return 'Tsuchinoto';
  if (level >= 10) return 'Kanoe';
  if (level >= 7) return 'Kanoto';
  if (level >= 4) return 'Mizunoe';
  return 'Mizunoto';
}

module.exports = {
  RANKS,
  BREATH_STYLES,
  CANON_CHARACTERS,
  RANK_BASE_STATS,
  MISSIONS,
  xpToNextLevel,
  getRankFromLevel,
};
