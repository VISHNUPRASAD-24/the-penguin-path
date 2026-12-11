export type GamePhase =
  | 'start'
  | 'intro'
  | 'playing'
  | 'paused'
  | 'ending'
  | 'gameover'
  | 'village'
  | 'map'
  | 'characters'
  | 'equipment'
  | 'shop';

export type LaneIndex = -1 | 0 | 1;

export type InputAction = 'left' | 'right' | 'jump' | 'slide' | 'aurora_dash';

export type PreviewPose = 'idle' | 'run' | 'jump' | 'swim' | 'glide';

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

// --- World Map Destinations ---
export type DestinationId =
  | 'antarctic_home'
  | 'frozen_forest'
  | 'ice_valley'
  | 'ocean_depths'
  | 'crystal_caves'
  | 'blizzard_mountains'
  | 'aurora_kingdom';

export interface DestinationDef {
  id: DestinationId;
  name: string;
  regionLabel: string;
  description: string;
  cost: number;
  startStageOffset: number;
  biomeTheme: ChapterId;
  mapCoords: { x: number; y: number }; // percentage on illustrated continent map
  accentHex: string;
  skyTopHex: string;
  skyBottomHex: string;
}

export const DESTINATIONS: DestinationDef[] = [
  {
    id: 'antarctic_home',
    name: 'Antarctic Home',
    regionLabel: 'Starting Coast',
    description: 'Sunlit snow trails beside frozen lakes where every journey begins.',
    cost: 0,
    startStageOffset: 0,
    biomeTheme: 2,
    mapCoords: { x: 20, y: 74 },
    accentHex: '#38bdf8',
    skyTopHex: '#3b82b6',
    skyBottomHex: '#cbe8f7',
  },
  {
    id: 'frozen_forest',
    name: 'Frozen Forest',
    regionLabel: 'Timberland Basin',
    description: 'Winding trails through snow-dusted pines and fallen mossy logs.',
    cost: 45,
    startStageOffset: 575,
    biomeTheme: 3,
    mapCoords: { x: 32, y: 54 },
    accentHex: '#2dd4bf',
    skyTopHex: '#3f8f96',
    skyBottomHex: '#c6ebe4',
  },
  {
    id: 'ice_valley',
    name: 'Ice Valley',
    regionLabel: 'Glacial Flumes',
    description: 'Mirror-smooth turquoise rivers, ice arches, and frozen waterfalls.',
    cost: 90,
    startStageOffset: 85,
    biomeTheme: 4,
    mapCoords: { x: 48, y: 66 },
    accentHex: '#22d3ee',
    skyTopHex: '#288ab8',
    skyBottomHex: '#baeefc',
  },
  {
    id: 'ocean_depths',
    name: 'Ocean Depths',
    regionLabel: 'Polar Trench',
    description: 'Dive off coastal ice shelves into coral reefs and shark-patrolled waters.',
    cost: 140,
    startStageOffset: 185,
    biomeTheme: 4,
    mapCoords: { x: 64, y: 79 },
    accentHex: '#0ea5e9',
    skyTopHex: '#0a4a78',
    skyBottomHex: '#249ec7',
  },
  {
    id: 'crystal_caves',
    name: 'Crystal Caves',
    regionLabel: 'Amethyst Grotto',
    description: 'Luminous ice-vaulted caverns with fragile crystal bridges and glowing spires.',
    cost: 200,
    startStageOffset: 140,
    biomeTheme: 4,
    mapCoords: { x: 56, y: 40 },
    accentHex: '#818cf8',
    skyTopHex: '#1b497a',
    skyBottomHex: '#5fd4f5',
  },
  {
    id: 'blizzard_mountains',
    name: 'Blizzard Mountains',
    regionLabel: 'High Ridge',
    description: 'Steep climbs, sweeping snowboard slopes, and howling polar snowstorms.',
    cost: 270,
    startStageOffset: 435,
    biomeTheme: 7,
    mapCoords: { x: 75, y: 48 },
    accentHex: '#f59e0b',
    skyTopHex: '#5a789b',
    skyBottomHex: '#f4c59b',
  },
  {
    id: 'aurora_kingdom',
    name: 'Aurora Kingdom',
    regionLabel: 'Northern Crown',
    description: 'Starlit polar paths beneath shimmering emerald and violet ribbons.',
    cost: 360,
    startStageOffset: 1025,
    biomeTheme: 6,
    mapCoords: { x: 80, y: 20 },
    accentHex: '#34d399',
    skyTopHex: '#0f1e3c',
    skyBottomHex: '#26697a',
  },
];

// --- Penguin Species Collection ---
export type PenguinSkinId =
  | 'classic'
  | 'emperor'
  | 'king'
  | 'gentoo'
  | 'adelie'
  | 'rockhopper'
  | 'little_blue';

export interface PenguinSkinDef {
  id: PenguinSkinId;
  name: string;
  speciesTag: string;
  tagline: string;
  traits: string;
  cost: number;
  plumageHex: number;
  bellyHex: number;
  scarfHex: number;
  beakHex: number;
  feetHex: number;
  accentHex: number;
}

export const PENGUIN_SKINS: PenguinSkinDef[] = [
  {
    id: 'classic',
    name: 'Pip the Explorer',
    speciesTag: 'Storybook Explorer',
    tagline: 'Nimble coastal trailblazer with classic slate plumage and balanced stride.',
    traits: 'Balanced Build · Default Explorer',
    cost: 0,
    plumageHex: 0x263445,
    bellyHex: 0xf9fbfd,
    scarfHex: 0xdc4c4c,
    beakHex: 0xf59247,
    feetHex: 0xf59247,
    accentHex: 0x7bcdf2,
  },
  {
    id: 'emperor',
    name: 'Emperor Penguin',
    speciesTag: 'Aptenodytes forsteri',
    tagline: 'Broad, powerful Antarctic sovereign with golden-orange ear and neck gradients.',
    traits: 'Large Heavy Build · Golden Neck Patches',
    cost: 75,
    plumageHex: 0x161d29,
    bellyHex: 0xfbf8ee,
    scarfHex: 0xf59e0b,
    beakHex: 0x1a202c,
    feetHex: 0x262e3d,
    accentHex: 0xfbb03b,
  },
  {
    id: 'king',
    name: 'King Penguin',
    speciesTag: 'Aptenodytes patagonicus',
    tagline: 'Tall, graceful swimmer marked with vivid teardrop orange patches and long curved beak.',
    traits: 'Tall Slender Build · Vivid Orange Ear Crest',
    cost: 130,
    plumageHex: 0x2b3b4e,
    bellyHex: 0xfdfcf8,
    scarfHex: 0xf97316,
    beakHex: 0x1c2430,
    feetHex: 0x2a3342,
    accentHex: 0xff7a21,
  },
  {
    id: 'gentoo',
    name: 'Gentoo Penguin',
    speciesTag: 'Pygoscelis papua',
    tagline: 'Energetic ice sprinter featuring a bright white crown band and coral-orange beak.',
    traits: 'Athletic Build · White Crown Stripe',
    cost: 185,
    plumageHex: 0x1d2938,
    bellyHex: 0xffffff,
    scarfHex: 0x38bdf8,
    beakHex: 0xf96332,
    feetHex: 0xf97316,
    accentHex: 0xffffff,
  },
  {
    id: 'adelie',
    name: 'Adélie Penguin',
    speciesTag: 'Pygoscelis adeliae',
    tagline: 'Compact, spirited mountaineer with a solid jet-black head and crisp white eye rings.',
    traits: 'Compact Build · White Eye Rings',
    cost: 240,
    plumageHex: 0x121822,
    bellyHex: 0xf8fafc,
    scarfHex: 0x22d3ee,
    beakHex: 0x27272a,
    feetHex: 0xf3a683,
    accentHex: 0xffffff,
  },
  {
    id: 'rockhopper',
    name: 'Rockhopper Penguin',
    speciesTag: 'Eudyptes chrysocome',
    tagline: 'Feisty cliff jumper crowned with spiky golden-yellow eyebrow crest feathers.',
    traits: 'Spunky Crest · Golden Eyebrow Plumes',
    cost: 310,
    plumageHex: 0x1f2937,
    bellyHex: 0xf8fafc,
    scarfHex: 0xeab308,
    beakHex: 0xe0522b,
    feetHex: 0xf6a67e,
    accentHex: 0xfacc15,
  },
  {
    id: 'little_blue',
    name: 'Little Blue Penguin',
    speciesTag: 'Eudyptula minor',
    tagline: 'Small, swift coastal diver dressed in shimmering indigo-blue feathers.',
    traits: 'Compact Dwarf Build · Indigo-Blue Plumage',
    cost: 375,
    plumageHex: 0x2b5a8c,
    bellyHex: 0xf1f7fc,
    scarfHex: 0x67e8f9,
    beakHex: 0x28384a,
    feetHex: 0xf4b69c,
    accentHex: 0x60a5fa,
  },
];

// --- Equipment & Customisation Shop ---
export type EquipmentSlot = 'head' | 'scarf' | 'gear' | 'trail';

export type HeadAccessoryId = 'none' | 'winter_cap' | 'explorer_hat' | 'goggles' | 'headband';
export type ScarfAccessoryId = 'scarf_crimson' | 'scarf_mustard' | 'scarf_glacier' | 'scarf_aurora';
export type GearAccessoryId = 'none' | 'adventure_backpack' | 'explorer_outfit' | 'crystal_pack';
export type TrailEffectId = 'none' | 'trail_aurora' | 'trail_snow' | 'trail_bubble' | 'trail_glowing_ice';

export type EquipmentId = HeadAccessoryId | ScarfAccessoryId | GearAccessoryId | TrailEffectId;

export interface EquipmentItemDef {
  id: EquipmentId;
  slot: EquipmentSlot;
  name: string;
  description: string;
  cost: number;
  swatchHex: string;
}

export const EQUIPMENT_ITEMS: EquipmentItemDef[] = [
  // Head Accessories
  {
    id: 'winter_cap',
    slot: 'head',
    name: 'Frost Pom-Pom Cap',
    description: 'Thick cable-knit polar beanie topped with a snowy wool pom-pom.',
    cost: 45,
    swatchHex: '#38bdf8',
  },
  {
    id: 'headband',
    slot: 'head',
    name: 'Aurora Ear Headband',
    description: 'Cozy fleece band woven with luminous teal-and-violet crest trim.',
    cost: 55,
    swatchHex: '#2dd4bf',
  },
  {
    id: 'explorer_hat',
    slot: 'head',
    name: 'Polar Explorer Hat',
    description: 'Fur-trimmed expedition hat built for gale-force mountain ridges.',
    cost: 75,
    swatchHex: '#b47b48',
  },
  {
    id: 'goggles',
    slot: 'head',
    name: 'Glacier Aviator Goggles',
    description: 'Tinted cyan snow goggles strapped snugly across the brow.',
    cost: 90,
    swatchHex: '#67e8f9',
  },

  // Colourful Scarves
  {
    id: 'scarf_crimson',
    slot: 'scarf',
    name: 'Crimson Trail Scarf',
    description: 'Classic warm crimson knitted scarf.',
    cost: 0,
    swatchHex: '#dc4c4c',
  },
  {
    id: 'scarf_mustard',
    slot: 'scarf',
    name: 'Mustard Gold Scarf',
    description: 'Sun-warmed amber wool scarf.',
    cost: 0,
    swatchHex: '#eab308',
  },
  {
    id: 'scarf_glacier',
    slot: 'scarf',
    name: 'Glacier Mint Scarf',
    description: 'Crisp turquoise-cyan woven scarf with icy shimmer.',
    cost: 40,
    swatchHex: '#22d3ee',
  },
  {
    id: 'scarf_aurora',
    slot: 'scarf',
    name: 'Aurora Prism Scarf',
    description: 'Enchanted emerald-and-amethyst polar ribbon scarf.',
    cost: 85,
    swatchHex: '#34d399',
  },

  // Body Accessories (Backpacks & Outfits)
  {
    id: 'adventure_backpack',
    slot: 'gear',
    name: 'Adventure Backpack',
    description: 'Canvas expedition rucksack with rolled bedroll and brass clasps.',
    cost: 95,
    swatchHex: '#c27d48',
  },
  {
    id: 'explorer_outfit',
    slot: 'gear',
    name: 'Explorer Parka Vest',
    description: 'Insulated slate-teal expedition vest with fur collar and belt.',
    cost: 130,
    swatchHex: '#1f6e8c',
  },
  {
    id: 'crystal_pack',
    slot: 'gear',
    name: 'Crystal Lantern Pack',
    description: 'Ice-forged expedition pack carrying a glowing turquoise crystal.',
    cost: 165,
    swatchHex: '#38bdf8',
  },

  // Special Effects (Trails)
  {
    id: 'trail_snow',
    slot: 'trail',
    name: 'Snow Particle Trail',
    description: 'Kicks up a crisp swirl of glistening powder snowflakes as you dash.',
    cost: 80,
    swatchHex: '#f1f5f9',
  },
  {
    id: 'trail_bubble',
    slot: 'trail',
    name: 'Bubble Trail',
    description: 'Leaves playful iridescent sea-foam bubbles floating in your wake.',
    cost: 110,
    swatchHex: '#7dd3fc',
  },
  {
    id: 'trail_glowing_ice',
    slot: 'trail',
    name: 'Glowing Ice Trail',
    description: 'Etches luminous cyan ice crystals beneath every glide and stride.',
    cost: 140,
    swatchHex: '#22d3ee',
  },
  {
    id: 'trail_aurora',
    slot: 'trail',
    name: 'Aurora Trail',
    description: 'Streams radiant emerald and violet northern light ribbons behind you.',
    cost: 175,
    swatchHex: '#34d399',
  },
];

// --- Village Shop Items ---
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
  rewardCoins: number;
}

export interface VillageProgress {
  fishBank: number;
  unlockedItems: VillageItemId[];
  unlockedSkins: PenguinSkinId[];
  equippedSkin: PenguinSkinId;
  unlockedAchievements: string[];
  totalRescuedAllTime: number;
  totalRuns: number;
  unlockedDestinations: DestinationId[];
  selectedDestination: DestinationId;
  unlockedEquipment: EquipmentId[];
  equippedHead: HeadAccessoryId;
  equippedScarf: ScarfAccessoryId;
  equippedGear: GearAccessoryId;
  equippedTrail: TrailEffectId;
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
  achievementBonusCoins: number;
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
  selectedDestination: DestinationId;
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
    rewardCoins: 15,
  },
  {
    id: 'flock_guardian',
    title: 'Deep Diver',
    description: 'Travel 350m across the Antarctic path',
    rewardCoins: 25,
  },
  {
    id: 'abyss_runner',
    title: 'Adventure Pathfinder',
    description: 'Take the golden Adventure branch route',
    rewardCoins: 25,
  },
  {
    id: 'storm_survivor',
    title: 'Storm Chaser',
    description: 'Outlast an Antarctic blizzard',
    rewardCoins: 35,
  },
  {
    id: 'aurora_witness',
    title: 'Under the Aurora',
    description: 'Run beneath the nighttime aurora',
    rewardCoins: 40,
  },
  {
    id: 'fish_collector',
    title: 'Silver Harvest',
    description: 'Collect 35 fish in a single run',
    rewardCoins: 30,
  },
];

export interface VillageShopItem {
  id: VillageItemId;
  category: 'igloo' | 'decoration';
  name: string;
  description: string;
  cost: number;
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

export type ScarfColor = 'red' | 'mustard';

export const STORAGE_KEYS = {
  HIGH_SCORE: 'penguin_path_high_score',
  BEST_DISTANCE: 'penguin_path_best_distance',
  BEST_FISH: 'penguin_path_best_fish',
  MUTED: 'penguin_path_muted',
  VILLAGE: 'penguin_path_village_v1',
  SCARF_COLOR: 'penguin_path_scarf_color',
} as const;
