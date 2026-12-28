export type ZoneId = 'about' | 'experience' | 'skills' | 'projects' | 'contact';

export type SideQuestId =
  | 'meadow-memory'
  | 'support-triage'
  | 'bridge-stack'
  | 'bug-spotter'
  | 'blossom-catch';

export type QuestGameType = 'memory' | 'triage' | 'stack' | 'bugs' | 'blossoms';

export type QuestStatus = 'pending' | 'completed' | 'skipped';

export interface BiomePalette {
  name: string;
  skyHex: number;
  fogHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  sunHex: number;
  groundHex: number;
  foliageHexes: number[];
}

export interface WorldZone {
  id: ZoneId;
  order: number; // 0..4 sequential order
  number: string;
  title: string;
  subtitle: string;
  /** Angle along the circular ring road where x = sin(angle) * R, z = cos(angle) * R */
  ringAngle: number;
  padPosition: [number, number]; // [x, z] on the ring road
  landmarkPosition: [number, number]; // [x, z] outside the ring road inside its biome
  padRadius: number;
  accentHex: number;
  accentCss: string;
  signRotationY: number;
  biome: BiomePalette;
  sideQuestId: SideQuestId;
}

export interface SideQuest {
  id: SideQuestId;
  zoneId: ZoneId;
  levelNumber: string;
  number: string;
  title: string;
  locationLabel: string;
  shortGoal: string;
  completionNote: string;
  gameType: QuestGameType;
  ringAngle: number;
  padPosition: [number, number]; // [x, z] on the ring road
  propPosition: [number, number]; // [x, z] safely on the outer shoulder
  accentHex: number;
  accentCss: string;
}

export const RING_ROAD = {
  radius: 38.0,
  width: 4.4,
};

const padAt = (angle: number): [number, number] => [
  Math.sin(angle) * RING_ROAD.radius,
  Math.cos(angle) * RING_ROAD.radius,
];

const radialAt = (angle: number, r: number): [number, number] => [
  Math.sin(angle) * r,
  Math.cos(angle) * r,
];

export const WORLD_PALETTE = {
  sky: 0x9ed7e3,
  fog: 0xb8e3ec,
  grassBase: 0x6f9458,
  grassDark: 0x527340,
  grassHill: 0x5f824b,
  sage: 0x6d8e5f,
  darkSage: 0x3e5939,
  cream: 0xf7efe0,
  road: 0xe6cda0,
  roadBorder: 0xc9af82,
  peach: 0xe88f74,
  peachDark: 0xcc7257,
  warmBrown: 0x3f3126,
  woodLight: 0xa27047,
  woodDark: 0x64432a,
  water: 0x52b5c7,
  tire: 0x22201f,
  chrome: 0xd9dde0,
  white: 0xffffff,
};

export const WORLD_BOUNDS = {
  playableRadius: 68,
  terrainSize: 280,
};

/**
 * Sequential travel order around the 5 worlds:
 * 01 About -> 02 Experience -> 03 Skills -> 04 Projects -> 05 Contact
 * Angles are laid out consecutively counter-clockwise along the ring road
 * so the car drives forward from biome to biome in order without backtracking!
 */
export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'about',
    order: 0,
    number: '01',
    title: 'The First Steps',
    subtitle: 'About',
    ringAngle: 0.0,
    padPosition: padAt(0.0),
    landmarkPosition: radialAt(0.0, 47.0),
    padRadius: 3.4,
    accentHex: 0x4b6e42,
    accentCss: '#3E5C36',
    signRotationY: 0.0,
    sideQuestId: 'meadow-memory',
    biome: {
      name: 'Sunlit Meadow',
      skyHex: 0x9ed7e3,
      fogHex: 0xb8e3ec,
      hemiSkyHex: 0xd5eff6,
      hemiGroundHex: 0x597546,
      sunHex: 0xffebc8,
      groundHex: 0x6f9458,
      foliageHexes: [0x557b47, 0x476a3b, 0x699056, 0x7ba05f],
    },
  },
  {
    id: 'experience',
    order: 1,
    number: '02',
    title: 'The Support Trail',
    subtitle: 'Experience',
    ringAngle: 1.256,
    padPosition: padAt(1.256),
    landmarkPosition: radialAt(1.256, 47.0),
    padRadius: 3.4,
    accentHex: 0xc96b45,
    accentCss: '#B35332',
    signRotationY: 1.256,
    sideQuestId: 'support-triage',
    biome: {
      name: 'Amber Grove',
      skyHex: 0xf1c9ac,
      fogHex: 0xf4d6be,
      hemiSkyHex: 0xfde2cc,
      hemiGroundHex: 0x8d5b35,
      sunHex: 0xffcfa0,
      groundHex: 0xa68352,
      foliageHexes: [0xc97b3b, 0xb85e36, 0xd8a04b, 0x966037],
    },
  },
  {
    id: 'skills',
    order: 2,
    number: '03',
    title: "The Builder's Bridge",
    subtitle: 'Skills',
    ringAngle: 2.513,
    padPosition: padAt(2.513),
    landmarkPosition: radialAt(2.513, 47.2),
    padRadius: 3.4,
    accentHex: 0x358291,
    accentCss: '#286A78',
    signRotationY: 2.513,
    sideQuestId: 'bridge-stack',
    biome: {
      name: 'Mint Cove',
      skyHex: 0x97dce3,
      fogHex: 0xb7e7ec,
      hemiSkyHex: 0xcdf2f6,
      hemiGroundHex: 0x3b6d6a,
      sunHex: 0xfff3db,
      groundHex: 0x578e7f,
      foliageHexes: [0x3f7b6d, 0x508e80, 0x336560, 0x6ba595],
    },
  },
  {
    id: 'projects',
    order: 3,
    number: '04',
    title: 'The Project Peaks',
    subtitle: 'Projects',
    ringAngle: -2.513,
    padPosition: padAt(-2.513),
    landmarkPosition: radialAt(-2.513, 47.2),
    padRadius: 3.4,
    accentHex: 0x455b66,
    accentCss: '#384D57',
    signRotationY: -2.513,
    sideQuestId: 'bug-spotter',
    biome: {
      name: 'Pine Ridge',
      skyHex: 0xb0c4de,
      fogHex: 0xc6d5e8,
      hemiSkyHex: 0xd9e5f3,
      hemiGroundHex: 0x44525c,
      sunHex: 0xf4e4cf,
      groundHex: 0x5b6e68,
      foliageHexes: [0x344e4a, 0x435f59, 0x2c4240, 0x537067],
    },
  },
  {
    id: 'contact',
    order: 4,
    number: '05',
    title: 'The Next Portal',
    subtitle: 'Contact',
    ringAngle: -1.256,
    padPosition: padAt(-1.256),
    landmarkPosition: radialAt(-1.256, 46.8),
    padRadius: 3.5,
    accentHex: 0xd16e64,
    accentCss: '#B3534A',
    signRotationY: -1.256,
    sideQuestId: 'blossom-catch',
    biome: {
      name: 'Blossom Garden',
      skyHex: 0xf5c2bb,
      fogHex: 0xf8d3cd,
      hemiSkyHex: 0xffe4e0,
      hemiGroundHex: 0x7c595e,
      sunHex: 0xffd3bc,
      groundHex: 0x809166,
      foliageHexes: [0xe8a098, 0xf2bbb4, 0xd98883, 0x7d9666],
    },
  },
];

export const CAR_SPAWN = {
  ringAngle: 0.0,
  x: 0,
  z: RING_ROAD.radius,
  rotationY: Math.PI / 2,
};

/**
 * Exactly ONE optional mini-game Side Quest per level, placed right along
 * that level's biome stretch. Visitors can play the game OR click Ignore.
 */
export const SIDE_QUESTS: SideQuest[] = [
  {
    id: 'meadow-memory',
    zoneId: 'about',
    levelNumber: '01',
    number: 'SQ 01',
    title: 'Morning Coffee Pairs',
    locationLabel: 'Level 01 · Sunlit Meadow',
    shortGoal: 'Match 3 cozy card pairs to fuel the start of the journey.',
    completionNote: 'Pairs matched! Calm focus and a warm cup set the tone for every chapter.',
    gameType: 'memory',
    ringAngle: 0.34,
    padPosition: padAt(0.34),
    propPosition: radialAt(0.34, 43.6),
    accentHex: 0x4b6e42,
    accentCss: '#3E5C36',
  },
  {
    id: 'support-triage',
    zoneId: 'experience',
    levelNumber: '02',
    number: 'SQ 02',
    title: 'Ticket Triage Sort',
    locationLabel: 'Level 02 · Amber Grove',
    shortGoal: 'Route 4 quick customer inquiries to the right support lane.',
    completionNote: 'All tickets routed! Listening clearly helps turn tough questions into smooth fixes.',
    gameType: 'triage',
    ringAngle: 1.59,
    padPosition: padAt(1.59),
    propPosition: radialAt(1.59, 43.8),
    accentHex: 0xc96b45,
    accentCss: '#B35332',
  },
  {
    id: 'bridge-stack',
    zoneId: 'skills',
    levelNumber: '03',
    number: 'SQ 03',
    title: 'Build the Stack Bridge',
    locationLabel: 'Level 03 · Mint Cove',
    shortGoal: 'Tap the 4 web stack planks in order from Frontend to Database.',
    completionNote: 'Bridge complete! HTML/CSS, JavaScript, PHP, and MySQL working neatly together.',
    gameType: 'stack',
    ringAngle: 2.85,
    padPosition: padAt(2.85),
    propPosition: radialAt(2.85, 43.8),
    accentHex: 0x358291,
    accentCss: '#286A78',
  },
  {
    id: 'bug-spotter',
    zoneId: 'projects',
    levelNumber: '04',
    number: 'SQ 04',
    title: 'Garden Bug Spotter',
    locationLabel: 'Level 04 · Pine Ridge',
    shortGoal: 'Spot and tap 5 peeking garden bugs hiding along the ridge.',
    completionNote: 'All clear! Patient step-by-step debugging keeps every web system running smoothly.',
    gameType: 'bugs',
    ringAngle: -2.17,
    padPosition: padAt(-2.17),
    propPosition: radialAt(-2.17, 43.8),
    accentHex: 0x455b66,
    accentCss: '#384D57',
  },
  {
    id: 'blossom-catch',
    zoneId: 'contact',
    levelNumber: '05',
    number: 'SQ 05',
    title: 'Postcard Blossom Catch',
    locationLabel: 'Level 05 · Blossom Garden',
    shortGoal: 'Collect 5 drifting blossoms to stamp your final postcard.',
    completionNote: 'Postcard stamped! Thank you for exploring every world in Cheska’s Side Quest.',
    gameType: 'blossoms',
    ringAngle: -0.92,
    padPosition: padAt(-0.92),
    propPosition: radialAt(-0.92, 43.6),
    accentHex: 0xd16e64,
    accentCss: '#B3534A',
  },
];

export interface ColliderCircle {
  x: number;
  z: number;
  radius: number;
}
