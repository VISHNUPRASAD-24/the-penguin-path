export type GamePhase =
  | 'start'
  | 'intro'
  | 'playing'
  | 'paused'
  | 'ending'
  | 'gameover'
  | 'village';

export type LaneIndex = -1 | 0 | 1;

export type InputAction = 'left' | 'right' | 'jump' | 'slide' | 'aurora_dash';

export type MovementZone =
  | 'running'
  | 'river_sliding'
  | 'downhill'
  | 'uphill'
  | 'forest_winding'
  | 'underwater'
  | 'gliding';

export type ObstacleType =
  | 'ice_block'
  | 'snowball'
  | 'cracked_ice'
  | 'frozen_tree'
  | 'falling_icicle'
  | 'river_ice_floe'
  | 'ice_arch'
  | 'snow_drift_ramp'
  | 'fallen_log'
  | 'coral_cluster'
  | 'sea_kelp'
  | 'underwater_rock'
  | 'underwater_ice_spike'
  | 'boulder';

export type CollectibleType =
  | 'fish'
  | 'special_fish'
  | 'feather'
  | 'magnet'
  | 'shield'
  | 'boost'
  | 'aurora_energy';

export type PathTheme = 'glacier_ridge' | 'frostbite_canyon' | 'aurora_abyss';

export type WeatherType = 'sunny' | 'snowfall' | 'blizzard' | 'aurora';

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type RouteChoice = 'familiar' | 'unknown';

export type TransitionLandmarkType =
  | 'mountain_tunnel'
  | 'forest_entrance'
  | 'frozen_bridge'
  | 'blizzard_pass'
  | 'aurora_portal'
  | 'summit_gate';

export interface ChapterDef {
  id: ChapterId;
  name: string;
  subtitle: string;
  startDistance: number;
  quote: string;
  transitionLandmark: TransitionLandmarkType | null;
}

export const SUMMIT_TARGET_DISTANCE = 1480;

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    name: 'The Colony',
    subtitle: 'Where Everyone Walks',
    startDistance: 0,
    quote: 'Every footprint begins where everyone else walks.',
    transitionLandmark: null,
  },
  {
    id: 2,
    name: 'The Unknown',
    subtitle: 'Beyond the Familiar Ridge',
    startDistance: 160,
    quote: 'Different directions can lead to beautiful destinations.',
    transitionLandmark: 'mountain_tunnel',
  },
  {
    id: 3,
    name: 'The Frozen Forest',
    subtitle: 'Quiet Snow-Dusted Pines',
    startDistance: 340,
    quote: "Being different doesn't mean being lost.",
    transitionLandmark: 'forest_entrance',
  },
  {
    id: 4,
    name: 'The Ice Valley',
    subtitle: 'Turquoise Glaciers & Bridges',
    startDistance: 540,
    quote: "Don't compare your journey with someone else's.",
    transitionLandmark: 'frozen_bridge',
  },
  {
    id: 5,
    name: 'The Blizzard',
    subtitle: 'Winds of the High Pass',
    startDistance: 760,
    quote: 'Keep moving, even when the path is unfamiliar.',
    transitionLandmark: 'blizzard_pass',
  },
  {
    id: 6,
    name: 'The Aurora',
    subtitle: 'Beneath the Northern Lights',
    startDistance: 980,
    quote: 'Even the darkest nights glow for those who keep going.',
    transitionLandmark: 'aurora_portal',
  },
  {
    id: 7,
    name: 'The Summit',
    subtitle: 'Sunrise Above the World',
    startDistance: 1220,
    quote: 'Look how far one brave step can take you.',
    transitionLandmark: 'summit_gate',
  },
];

export type PenguinSkinId = 'classic' | 'emperor' | 'aurora' | 'blizzard_ace';

export type VillageItemId =
  | 'igloo_cozy'
  | 'igloo_crystal'
  | 'igloo_aurora'
  | 'deco_lanterns'
  | 'deco_snowman'
  | 'deco_totem'
  | 'deco_hearth'
  | 'deco_pines';

export interface ActivePowerUps {
  magnetRemaining: number; // seconds
  boostRemaining: number;  // seconds
  hasShield: boolean;
}

export interface PathChoicePrompt {
  active: boolean;
  distanceRemaining: number;
  selectedLane: LaneIndex;
}

export interface ActiveChallenge {
  path: PathTheme;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardPoints: number;
  completed: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export interface VillageProgress {
  fishBank: number;
  unlockedItems: VillageItemId[];
  unlockedSkins: PenguinSkinId[];
  equippedSkin: PenguinSkinId;
  unlockedAchievements: string[];
  totalRescuedAllTime: number;
  totalRuns: number;
}

export interface ChapterTransitionBanner {
  chapter: ChapterId;
  name: string;
  quote: string;
}

export interface GameStats {
  score: number;
  distance: number;
  fishCount: number;
  featherCount: number;
  rescuedCount: number;
  speed: number;
  multiplier: number;
  highScore: number;
  bestDistance: number;
  bestFish: number;
  isNewBest: boolean;
  powerUps: ActivePowerUps;
  currentPath: PathTheme;
  pathsExplored: PathTheme[];
  pathPrompt: PathChoicePrompt;
  activeChallenge: ActiveChallenge | null;
  weather: WeatherType;
  blizzardSurvived: boolean;
  auroraVisited: boolean;
  newlyUnlockedAchievements: AchievementDef[];
  fishBank: number;
  lastCrashReason?: string;
  chapter: ChapterId;
  chapterName: string;
  highestChapter: ChapterId;
  activeRoute: RouteChoice;
  routeBanner: RouteChoice | null;
  branchIntersectionActive: boolean;
  transitionBanner: ChapterTransitionBanner | null;
  introProgress: number;
  endingProgress: number;
  summitReached: boolean;
  movementZone: MovementZone;
  auroraEnergy: number;
  auroraDashRemaining: number;
  sharkDanger: number;
}

export const LANE_WIDTH = 2.6;
export const LANES: readonly LaneIndex[] = [-1, 0, 1];

export const PATH_METADATA: Record<
  PathTheme,
  { name: string; difficulty: string; laneHint: string; accentHex: string }
> = {
  glacier_ridge: {
    name: 'Glacier Ridge',
    difficulty: 'Steady',
    laneHint: 'Left · Extra Fish',
    accentHex: '#38bdf8',
  },
  frostbite_canyon: {
    name: 'Frostbite Canyon',
    difficulty: 'Balanced',
    laneHint: 'Center · Rescue Trails',
    accentHex: '#f8fafc',
  },
  aurora_abyss: {
    name: 'Aurora Abyss',
    difficulty: 'Challenging',
    laneHint: 'Right · High Reward',
    accentHex: '#a855f7',
  },
};

export const WEATHER_LABELS: Record<WeatherType, string> = {
  sunny: 'Polar Sun',
  snowfall: 'Snowfall',
  blizzard: 'Blizzard',
  aurora: 'Aurora Night',
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_steps',
    title: 'First Steps on Ice',
    description: 'Travel 150m in a single run',
  },
  {
    id: 'flock_guardian',
    title: 'Flock Guardian',
    description: 'Rescue 3 baby penguins in one run',
  },
  {
    id: 'abyss_runner',
    title: 'Abyss Pathfinder',
    description: 'Brave the Aurora Abyss branch',
  },
  {
    id: 'storm_survivor',
    title: 'Storm Chaser',
    description: 'Outlast an Antarctic blizzard',
  },
  {
    id: 'aurora_witness',
    title: 'Under the Aurora',
    description: 'Run beneath the nighttime aurora',
  },
  {
    id: 'fish_collector',
    title: 'Silver Harvest',
    description: 'Collect 35 fish in a single run',
  },
];

export interface VillageShopItem {
  id: VillageItemId;
  category: 'igloo' | 'decoration';
  name: string;
  description: string;
  cost: number;
}

export interface PenguinSkinDef {
  id: PenguinSkinId;
  name: string;
  tagline: string;
  cost: number;
  plumageHex: number;
  scarfHex: number;
  beakHex: number;
}

export const VILLAGE_ITEMS: VillageShopItem[] = [
  {
    id: 'igloo_cozy',
    category: 'igloo',
    name: 'Cozy Snow Igloo',
    description: 'A classic domed shelter glowing with warm hearthlight.',
    cost: 20,
  },
  {
    id: 'igloo_crystal',
    category: 'igloo',
    name: 'Crystal Ice Dome',
    description: 'Carved from translucent glacial blue ice blocks.',
    cost: 55,
  },
  {
    id: 'igloo_aurora',
    category: 'igloo',
    name: 'Aurora Observatory',
    description: 'A grand skylight dome shimmering under polar stars.',
    cost: 100,
  },
  {
    id: 'deco_lanterns',
    category: 'decoration',
    name: 'Amber Lantern Posts',
    description: 'Warm timber posts guiding lost chicks home.',
    cost: 15,
  },
  {
    id: 'deco_snowman',
    category: 'decoration',
    name: 'Scarf Snowman',
    description: 'A cheerful snow sentinel wearing a spare wool scarf.',
    cost: 25,
  },
  {
    id: 'deco_hearth',
    category: 'decoration',
    name: 'Glacier Campfire',
    description: 'Crackling stone hearth where rescued penguins gather.',
    cost: 40,
  },
  {
    id: 'deco_pines',
    category: 'decoration',
    name: 'Frost Pine Grove',
    description: 'A cluster of snow-dusted Antarctic evergreens.',
    cost: 45,
  },
  {
    id: 'deco_totem',
    category: 'decoration',
    name: 'Sapphire Ice Totem',
    description: 'A sculpted crystalline spire celebrating village unity.',
    cost: 80,
  },
];

export const PENGUIN_SKINS: PenguinSkinDef[] = [
  {
    id: 'classic',
    name: 'Pip the Explorer',
    tagline: 'Slate plumage & crimson trail scarf',
    cost: 0,
    plumageHex: 0x1b283b,
    scarfHex: 0xe11d48,
    beakHex: 0xf97316,
  },
  {
    id: 'emperor',
    name: 'Emperor Frost',
    tagline: 'Royal indigo plumage & golden crest',
    cost: 40,
    plumageHex: 0x1e1b4b,
    scarfHex: 0xf59e0b,
    beakHex: 0xfbbf24,
  },
  {
    id: 'aurora',
    name: 'Aurora Puff',
    tagline: 'Glacier teal plumage & luminous ribbon',
    cost: 75,
    plumageHex: 0x115e59,
    scarfHex: 0x22d3ee,
    beakHex: 0xfb923c,
  },
  {
    id: 'blizzard_ace',
    name: 'Blizzard Ace',
    tagline: 'Silver-frost plumage & sky goggles',
    cost: 120,
    plumageHex: 0x475569,
    scarfHex: 0x38bdf8,
    beakHex: 0xf97316,
  },
];

export type ScarfColor = 'red' | 'mustard';

export const STORAGE_KEYS = {
  HIGH_SCORE: 'penguin_path_high_score',
  BEST_DISTANCE: 'penguin_path_best_distance',
  BEST_FISH: 'penguin_path_best_fish',
  MUTED: 'penguin_path_muted',
  VILLAGE: 'penguin_path_village_v1',
  SCARF_COLOR: 'penguin_path_scarf_color',
} as const;
