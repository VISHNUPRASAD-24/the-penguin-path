import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ACHIEVEMENTS,
  ActiveChallenge,
  AchievementDef,
  ChapterId,
  CollectibleType,
  DESTINATIONS,
  DestinationDef,
  DestinationId,
  EQUIPMENT_ITEMS,
  EquipmentId,
  EquipmentSlot,
  GamePhase,
  GameStats,
  GearAccessoryId,
  HeadAccessoryId,
  InputAction,
  LANES,
  LANE_WIDTH,
  LaneIndex,
  MovementZone,
  ObstacleType,
  PENGUIN_SKINS,
  PathTheme,
  PenguinSkinId,
  PreviewPose,
  STORAGE_KEYS,
  ScarfAccessoryId,
  ScarfColor,
  TrailEffectId,
  TransitionLandmarkType,
  VILLAGE_ITEMS,
  VillageItemId,
  VillageProgress,
  WeatherType,
} from '../types/game';
import { soundEngine } from './audio';
import {
  BackgroundAvalancheInstance,
  CollapsingBridgeInstance,
  CollectibleInstance,
  ObstacleInstance,
  PenguinRig,
  RescueZoneInstance,
  SharkRig,
  SharedAssets,
  UnderwaterChunkProps,
  VillageDiorama,
  applyPenguinAppearance,
  OCEAN_FLOOR_Y,
  OCEAN_SURFACE_Y,
  buildBackgroundAvalancheMesh,
  buildBranchForkMesh,
  buildBrokenIceGapMesh,
  buildCollapsingBridgeMesh,
  buildCollectibleMesh,
  buildGlowingIceCaveMesh,
  buildObstacleMesh,
  buildOceanEntryMesh,
  buildOceanExitMesh,
  buildSiblingRouteStrip,
  buildTransitionLandmarkMesh,
  buildUnderwaterChunkProps,
  createBabyPenguin,
  createDetailedMountain,
  createFrozenWaterfall,
  createIceberg,
  createOceanSurfaceMaterial,
  createPenguin,
  createRockOutcrop,
  createSharedAssets,
  createStorybookCloud,
  createStorybookShark,
  createVillageDiorama,
} from './models';
import {
  createDownhillSlopeTexture,
  createFrozenRiverTexture,
  createFrozenRiverTrackTexture,
  createIceCrackTexture,
  createOceanSandTrackTexture,
  createRadialShadowTexture,
  createSkyDomeTexture,
  createSnowTrackTexture,
  createSnowflakeTexture,
  createSunRayTexture,
} from './textures';

const ENABLE_RESCUE_EVENTS = false;

interface CrackPanelInstance {
  mesh: THREE.Mesh;
  lane: LaneIndex;
  zOffset: number;
  triggered: boolean;
}

interface BranchSnowDropInstance {
  clump: THREE.Mesh;
  shadowRing: THREE.Mesh;
  lane: LaneIndex;
  zOffset: number;
  fallProgress: number;
  active: boolean;
}

interface AuroraTrailSegment {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface TrackChunk {
  group: THREE.Group;
  trackMesh: THREE.Mesh;
  curbs: THREE.Mesh[];
  edgeShadows: THREE.Mesh[];
  rivers: THREE.Mesh[];
  zone: MovementZone;
  oceanRole: 'none' | 'entry' | 'swim' | 'exit';
  dStart: number;
  dEnd: number;
  obstacles: ObstacleInstance[];
  collectibles: CollectibleInstance[];
  rescueZones: RescueZoneInstance[];
  pathGate: THREE.Group | null;
  transitionLandmark: THREE.Group | null;
  branchFork: THREE.Group | null;
  siblingStrip: THREE.Group | null;
  iceCaveGroup: THREE.Group | null;
  collapsingBridge: CollapsingBridgeInstance | null;
  crackPanels: CrackPanelInstance[];
  branchSnowDrops: BranchSnowDropInstance[];
  avalanche: BackgroundAvalancheInstance | null;
  underwaterProps: UnderwaterChunkProps | null;
  gapMesh: THREE.Group | null;
  hasBrokenIceGap: boolean;
  isForkChunk: boolean;
  forkTriggered: boolean;
  isGateChunk: boolean;
  gateTriggered: boolean;
  chunkIndex: number;
  sideItems: THREE.Object3D[];
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface CloudInstance {
  group: THREE.Group;
  speed: number;
  baseX: number;
}

interface ChapterVisualConfig {
  fogHex: number;
  fogDensity: number;
  skyTintHex: number;
  keyHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  rimIntensity: number;
  trackTintHex: number;
  curbTintHex: number;
  riverTintHex: number;
  snowOpacity: number;
  snowSize: number;
  windX: number;
  auroraOpacity: number;
  starOpacity: number;
  sunPos: [number, number, number];
  sunColorHex: number;
  sunVisible: boolean;
}

const CHAPTER_VISUALS: Record<ChapterId, ChapterVisualConfig> = {
  1: {
    // THE COLONY: warm morning polar blue, welcoming snow village
    fogHex: 0x90cbe6,
    fogDensity: 0.0042,
    skyTintHex: 0xffffff,
    keyHex: 0xffebd1,
    keyIntensity: 1.48,
    hemiSkyHex: 0x9bd2f2,
    hemiGroundHex: 0x2b5575,
    hemiIntensity: 0.96,
    rimHex: 0x5ad2f0,
    rimIntensity: 0.68,
    trackTintHex: 0xffffff,
    curbTintHex: 0xf4f8fc,
    riverTintHex: 0xffffff,
    snowOpacity: 0.65,
    snowSize: 0.22,
    windX: -0.4,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [-54, 34, -210],
    sunColorHex: 0xffe29a,
    sunVisible: true,
  },
  2: {
    // THE UNKNOWN: crisp high mountain trail, vast slate-blue peaks
    fogHex: 0x85b9dc,
    fogDensity: 0.0046,
    skyTintHex: 0xf0f6fc,
    keyHex: 0xfff1dc,
    keyIntensity: 1.5,
    hemiSkyHex: 0x94c9ec,
    hemiGroundHex: 0x2f5372,
    hemiIntensity: 0.94,
    rimHex: 0x6cd8f5,
    rimIntensity: 0.72,
    trackTintHex: 0xeef7ff,
    curbTintHex: 0xeaf2fa,
    riverTintHex: 0xf0faff,
    snowOpacity: 0.7,
    snowSize: 0.23,
    windX: -0.8,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [-42, 30, -210],
    sunColorHex: 0xffe7ab,
    sunVisible: true,
  },
  3: {
    // THE FROZEN FOREST: sage-teal winter woods with dappled golden shafts
    fogHex: 0x84c2c7,
    fogDensity: 0.0052,
    skyTintHex: 0xe4f5f2,
    keyHex: 0xffecd0,
    keyIntensity: 1.42,
    hemiSkyHex: 0x9bd8d3,
    hemiGroundHex: 0x214a44,
    hemiIntensity: 0.92,
    rimHex: 0x70e4d4,
    rimIntensity: 0.74,
    trackTintHex: 0xe6f9f6,
    curbTintHex: 0xedf8f5,
    riverTintHex: 0xdff5f1,
    snowOpacity: 0.72,
    snowSize: 0.24,
    windX: -0.5,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [-32, 36, -210],
    sunColorHex: 0xffdfa2,
    sunVisible: true,
  },
  4: {
    // THE ICE VALLEY: radiant turquoise lakes, icebergs & waterfalls
    fogHex: 0x74c6e6,
    fogDensity: 0.0044,
    skyTintHex: 0xe8f9ff,
    keyHex: 0xfef5e4,
    keyIntensity: 1.55,
    hemiSkyHex: 0x82daf6,
    hemiGroundHex: 0x165274,
    hemiIntensity: 0.98,
    rimHex: 0x48ebff,
    rimIntensity: 0.92,
    trackTintHex: 0xdcf7ff,
    curbTintHex: 0xeef9ff,
    riverTintHex: 0xe6fbff,
    snowOpacity: 0.62,
    snowSize: 0.21,
    windX: -0.6,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [-24, 38, -210],
    sunColorHex: 0xfff0be,
    sunVisible: true,
  },
  5: {
    // THE BLIZZARD: challenging heavy windblown snowfall & storm mist (readable silhouette contrast)
    fogHex: 0x7694b2,
    fogDensity: 0.014,
    skyTintHex: 0x9ab4cf,
    keyHex: 0xd9e8f8,
    keyIntensity: 1.15,
    hemiSkyHex: 0x8ba7c4,
    hemiGroundHex: 0x273f58,
    hemiIntensity: 0.88,
    rimHex: 0x99d6f4,
    rimIntensity: 0.65,
    trackTintHex: 0xd4e6f5,
    curbTintHex: 0xd8e4f0,
    riverTintHex: 0xbcd4e8,
    snowOpacity: 0.95,
    snowSize: 0.34,
    windX: -5.8,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [-50, 22, -210],
    sunColorHex: 0xdbeafe,
    sunVisible: false,
  },
  6: {
    // THE AURORA: magical starry night with glowing northern lights
    fogHex: 0x102040,
    fogDensity: 0.0056,
    skyTintHex: 0x21355e,
    keyHex: 0xaad6ff,
    keyIntensity: 0.96,
    hemiSkyHex: 0x4574b8,
    hemiGroundHex: 0x102344,
    hemiIntensity: 0.82,
    rimHex: 0x34d399,
    rimIntensity: 1.15,
    trackTintHex: 0xa0d8f2,
    curbTintHex: 0x9ec0de,
    riverTintHex: 0x7cb8d8,
    snowOpacity: 0.68,
    snowSize: 0.22,
    windX: -0.5,
    auroraOpacity: 0.72,
    starOpacity: 0.92,
    sunPos: [45, 42, -210],
    sunColorHex: 0xd8f0ff,
    sunVisible: false,
  },
  7: {
    // THE SUMMIT: glorious golden-peach mountain sunrise above the world
    fogHex: 0xd9a88c,
    fogDensity: 0.0036,
    skyTintHex: 0xffdfc2,
    keyHex: 0xffc88a,
    keyIntensity: 1.66,
    hemiSkyHex: 0xffd1ae,
    hemiGroundHex: 0x3b486e,
    hemiIntensity: 1.02,
    rimHex: 0xffae63,
    rimIntensity: 1.08,
    trackTintHex: 0xfff0de,
    curbTintHex: 0xfdf2e9,
    riverTintHex: 0xffe4cc,
    snowOpacity: 0.5,
    snowSize: 0.2,
    windX: -0.3,
    auroraOpacity: 0,
    starOpacity: 0,
    sunPos: [0, 19, -205],
    sunColorHex: 0xffbe6b,
    sunVisible: true,
  },
};

const CHUNK_LENGTH = 26;
const CHUNK_COUNT = 7;
const BASE_SPEED = 14.5;
const MAX_SPEED = 30.5;
const SPEED_ACCEL = 0.14;
const JUMP_VELOCITY = 13.0;
const GRAVITY = 34.5;
const SLIDE_DURATION = 0.72;
const AURORA_DASH_DURATION = 2.8;
const AURORA_TRAIL_COLORS = [0x34d399, 0x22d3ee, 0xa855f7] as const;

interface JourneyStage {
  biome: ChapterId;
  zone: MovementZone;
  start: number;
  end: number;
  landmark: TransitionLandmarkType | null;
  sharkChase?: boolean;
}

const CYCLE_STAGES: ReadonlyArray<JourneyStage> = [
  { biome: 2, zone: 'running', start: 0, end: 85, landmark: null },
  { biome: 4, zone: 'river_sliding', start: 85, end: 185, landmark: 'frozen_bridge' },
  { biome: 4, zone: 'underwater', start: 185, end: 315, landmark: null, sharkChase: false },
  { biome: 2, zone: 'uphill', start: 315, end: 435, landmark: 'mountain_tunnel' },
  { biome: 7, zone: 'downhill', start: 435, end: 575, landmark: 'summit_gate' },
  { biome: 3, zone: 'forest_winding', start: 575, end: 715, landmark: 'forest_entrance' },
  { biome: 4, zone: 'underwater', start: 715, end: 875, landmark: null, sharkChase: true },
  { biome: 5, zone: 'running', start: 875, end: 1025, landmark: 'blizzard_pass' },
  { biome: 6, zone: 'river_sliding', start: 1025, end: 1175, landmark: 'aurora_portal' },
  { biome: 2, zone: 'uphill', start: 1175, end: 1280, landmark: 'mountain_tunnel' },
];
const CYCLE_TOTAL_DISTANCE = 1280;
const SWIM_MIN_Y = OCEAN_FLOOR_Y + 0.45; // -4.20
const SWIM_NEUTRAL_Y = -2.55;
const SWIM_MAX_Y = OCEAN_SURFACE_Y - 0.85; // -1.20

const _vec3 = new THREE.Vector3();
const _targetFogColor = new THREE.Color();
const _targetSkyTint = new THREE.Color();
const _targetKeyColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetTrackTint = new THREE.Color();
const _targetCurbTint = new THREE.Color();
const _targetRiverTint = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _oceanShallowFog = new THREE.Color(0x1689b2);
const _oceanDeepFog = new THREE.Color(0x073b66);
const _oceanShallowSky = new THREE.Color(0x21a2cc);
const _oceanDeepSky = new THREE.Color(0x063054);
const _oceanShallowHemiSky = new THREE.Color(0x64ebff);
const _oceanDeepHemiSky = new THREE.Color(0x2899d0);
const _oceanShallowHemiGround = new THREE.Color(0x0a496b);
const _oceanDeepHemiGround = new THREE.Color(0x031f3b);
const _oceanFogColor = new THREE.Color(0x126e98);
const _oceanSkyColor = new THREE.Color(0x167ca8);
const _oceanKeyColor = new THREE.Color(0x96f0ff);
const _oceanHemiSky = new THREE.Color(0x47cae8);
const _oceanHemiGround = new THREE.Color(0x083b59);
const _oceanRimColor = new THREE.Color(0x6af2ff);
const _bubbleParticleColor = new THREE.Color(0xcff8ff);
const _snowParticleColor = new THREE.Color(0xffffff);

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh || (child as THREE.LineSegments).isLineSegments) {
      (child as THREE.Mesh).geometry.dispose();
    }
  });
}

function readStoredInt(key: string): number {
  try {
    const val = localStorage.getItem(key);
    const parsed = val ? parseInt(val, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredInt(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(Math.floor(value)));
  } catch {
    // Ignore storage quota errors
  }
}

function readStoredScarfColor(): ScarfColor {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCARF_COLOR);
    return raw === 'mustard' ? 'mustard' : 'red';
  } catch {
    return 'red';
  }
}

function readVillageProgress(): VillageProgress {
  const validSkinIds = new Set<PenguinSkinId>(PENGUIN_SKINS.map((s) => s.id));
  const validDestIds = new Set<DestinationId>(DESTINATIONS.map((d) => d.id));
  const validEquipIds = new Set<EquipmentId>(EQUIPMENT_ITEMS.map((e) => e.id));
  const fallbackScarf: ScarfAccessoryId =
    readStoredScarfColor() === 'mustard' ? 'scarf_mustard' : 'scarf_crimson';

  const defaults: VillageProgress = {
    fishBank: 0,
    unlockedItems: [],
    unlockedSkins: ['classic'],
    equippedSkin: 'classic',
    unlockedAchievements: [],
    totalRescuedAllTime: 0,
    totalRuns: 0,
    unlockedDestinations: ['antarctic_home'],
    selectedDestination: 'antarctic_home',
    unlockedEquipment: ['scarf_crimson', 'scarf_mustard'],
    equippedHead: 'none',
    equippedScarf: fallbackScarf,
    equippedGear: 'none',
    equippedTrail: 'none',
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VILLAGE);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<VillageProgress>;

    const unlockedSkinsRaw = Array.isArray(parsed.unlockedSkins)
      ? parsed.unlockedSkins.filter((id): id is PenguinSkinId => validSkinIds.has(id))
      : [];
    if (!unlockedSkinsRaw.includes('classic')) unlockedSkinsRaw.unshift('classic');

    const equippedSkin: PenguinSkinId =
      parsed.equippedSkin && validSkinIds.has(parsed.equippedSkin)
        ? parsed.equippedSkin
        : 'classic';
    if (!unlockedSkinsRaw.includes(equippedSkin)) unlockedSkinsRaw.push(equippedSkin);

    const unlockedDestinationsRaw = Array.isArray(parsed.unlockedDestinations)
      ? parsed.unlockedDestinations.filter((id): id is DestinationId => validDestIds.has(id))
      : [];
    if (!unlockedDestinationsRaw.includes('antarctic_home')) {
      unlockedDestinationsRaw.unshift('antarctic_home');
    }
    const selectedDestination: DestinationId =
      parsed.selectedDestination &&
      validDestIds.has(parsed.selectedDestination) &&
      unlockedDestinationsRaw.includes(parsed.selectedDestination)
        ? parsed.selectedDestination
        : 'antarctic_home';

    const unlockedEquipmentRaw = Array.isArray(parsed.unlockedEquipment)
      ? parsed.unlockedEquipment.filter((id): id is EquipmentId => validEquipIds.has(id))
      : [];
    if (!unlockedEquipmentRaw.includes('scarf_crimson')) unlockedEquipmentRaw.push('scarf_crimson');
    if (!unlockedEquipmentRaw.includes('scarf_mustard')) unlockedEquipmentRaw.push('scarf_mustard');

    const equippedHead: HeadAccessoryId =
      parsed.equippedHead &&
      (parsed.equippedHead === 'none' || unlockedEquipmentRaw.includes(parsed.equippedHead))
        ? parsed.equippedHead
        : 'none';
    const equippedScarf: ScarfAccessoryId =
      parsed.equippedScarf && unlockedEquipmentRaw.includes(parsed.equippedScarf)
        ? parsed.equippedScarf
        : fallbackScarf;
    const equippedGear: GearAccessoryId =
      parsed.equippedGear &&
      (parsed.equippedGear === 'none' || unlockedEquipmentRaw.includes(parsed.equippedGear))
        ? parsed.equippedGear
        : 'none';
    const equippedTrail: TrailEffectId =
      parsed.equippedTrail &&
      (parsed.equippedTrail === 'none' || unlockedEquipmentRaw.includes(parsed.equippedTrail))
        ? parsed.equippedTrail
        : 'none';

    return {
      fishBank: typeof parsed.fishBank === 'number' ? Math.max(0, parsed.fishBank) : 0,
      unlockedItems: Array.isArray(parsed.unlockedItems) ? parsed.unlockedItems : [],
      unlockedSkins: unlockedSkinsRaw,
      equippedSkin,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      totalRescuedAllTime:
        typeof parsed.totalRescuedAllTime === 'number' ? parsed.totalRescuedAllTime : 0,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      unlockedDestinations: unlockedDestinationsRaw,
      selectedDestination,
      unlockedEquipment: unlockedEquipmentRaw,
      equippedHead,
      equippedScarf,
      equippedGear,
      equippedTrail,
    };
  } catch {
    return defaults;
  }
}

function writeVillageProgress(progress: VillageProgress): void {
  try {
    localStorage.setItem(STORAGE_KEYS.VILLAGE, JSON.stringify(progress));
  } catch {
    // Ignore storage error
  }
}

export class PenguinGameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private onPhaseChange: (phase: GamePhase) => void;
  private onStatsUpdate: (stats: GameStats) => void;
  private onVillageUpdate: (progress: VillageProgress) => void;
  private onContextLost: (lost: boolean) => void;

  private phase: GamePhase = 'start';
  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private elapsedTime = 0;

  // Lighting & Atmosphere refs
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private skyDomeMat!: THREE.MeshBasicMaterial;
  private sunMesh!: THREE.Mesh;
  private auroraArc!: THREE.Mesh;
  private auroraMat!: THREE.MeshBasicMaterial;
  private auroraArcSecondary!: THREE.Mesh;
  private auroraMatSecondary!: THREE.MeshBasicMaterial;
  private starPoints!: THREE.Points;
  private starMat!: THREE.PointsMaterial;
  private fogExp!: THREE.FogExp2;

  // World & shared resources
  private sharedAssets!: SharedAssets;
  private snowTrackTex!: THREE.CanvasTexture;
  private frozenRiverTrackTex!: THREE.CanvasTexture;
  private downhillTrackTex!: THREE.CanvasTexture;
  private oceanSandTex!: THREE.CanvasTexture;
  private sunRayTex!: THREE.CanvasTexture;
  private iceCrackTex!: THREE.CanvasTexture;
  private riverTex!: THREE.CanvasTexture;
  private skyTex!: THREE.CanvasTexture;
  private shadowTex!: THREE.CanvasTexture;
  private flakeTex!: THREE.CanvasTexture;
  private disposables: Array<{ dispose: () => void }> = [];

  private penguinRig!: PenguinRig;
  private disposePenguin!: () => void;
  private showcasePedestal!: THREE.Group;
  private showcaseCrystalRing!: THREE.Mesh;
  private sharkRig!: SharkRig;
  private oceanSurfaceShaderMat!: THREE.ShaderMaterial;
  private splashRingMesh!: THREE.Mesh;
  private splashRingTimer = 0;
  private scarfColor: ScarfColor = readStoredScarfColor();
  private chunks: TrackChunk[] = [];
  private worldTrackGroup = new THREE.Group();
  private mountainGroup = new THREE.Group();
  private clouds: CloudInstance[] = [];
  private villageDiorama!: VillageDiorama;
  private gameoverChicks: THREE.Group[] = [];

  private snowParticles!: THREE.Points;
  private snowPositions!: Float32Array;
  private snowMat!: THREE.PointsMaterial;
  private burstPool: BurstParticle[] = [];
  private burstGeo!: THREE.BufferGeometry;
  private burstMats: {
    snow: THREE.MeshBasicMaterial;
    gold: THREE.MeshBasicMaterial;
    cyan: THREE.MeshBasicMaterial;
  } = {
    snow: new THREE.MeshBasicMaterial({ color: 0xfcfaf5 }),
    gold: new THREE.MeshBasicMaterial({ color: 0xf4c752 }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x7bcdf2 }),
  };

  // Pooled Aurora Dash ribbon trail
  private auroraTrailPool: AuroraTrailSegment[] = [];
  private auroraTrailGeo!: THREE.BufferGeometry;
  private auroraTrailMats: THREE.MeshBasicMaterial[] = [];
  private auroraTrailSpawnAccum = 0;
  private auroraTrailColorIdx = 0;

  // Player state
  private targetLane: LaneIndex = 0;
  private currentX = 0;
  private posY = 0;
  private velY = 0;
  private isGrounded = true;
  private isSliding = false;
  private isGliding = false;
  private slideTimer = 0;
  private bufferedSlide = false;
  private landSquashTimer = 0;
  private runCycle = 0;
  private crashTimer = 0;
  private cameraShake = 0;

  // Climate & Movement Zone progression state
  private currentChapter: ChapterId = 2;
  private highestChapter: ChapterId = 2;
  private currentZone: MovementZone = 'running';
  private downhillBlend = 0;
  private uphillBlend = 0;
  private forestBlend = 0;
  private riverBlend = 0;
  private underwaterBlend = 0;
  private underwaterPhase: 'above' | 'diving_in' | 'submerged' | 'breaching_out' = 'above';
  private swimVelX = 0;
  private swimVelY = 0;
  private swimSurge = 0;
  private heldUnderwater = { left: false, right: false, up: false, down: false, surge: false };
  private sharkActive = false;
  private sharkDanger = 0;
  private kelpSlowTimer = 0;
  private sharkWarningAccum = 0;
  private spawnedTransitionKeys = new Set<string>();

  // Branching Path, Interactive Event, and Aurora Dash states
  private activeBranch: 'none' | 'safe' | 'adventure' = 'none';
  private branchChunksRemaining = 0;
  private eventCooldownChunks = 2;
  private windGustTimer = 0;
  private windGustDir: -1 | 1 = -1;
  private windGustCooldown = 12;
  private windSwayOffset = 0;
  private inIceCave = false;
  private auroraEnergy = 0;
  private auroraDashRemaining = 0;

  // Run stats
  private speed = BASE_SPEED;
  private distance = 0;
  private bonusScore = 0;
  private fishCount = 0;
  private featherCount = 0;
  private rescuedCount = 0;
  private magnetTimer = 0;
  private boostTimer = 0;
  private hasShield = false;
  private lastCrashReason = '';
  private chunksSpawned = 0;

  // Modular Feature States (kept compatible)
  private currentPath: PathTheme = 'frostbite_canyon';
  private pathsExplored = new Set<PathTheme>(['frostbite_canyon']);
  private activeChallenge: ActiveChallenge | null = null;

  private blizzardSurvived = false;
  private auroraVisited = false;
  private adventureBranchTaken = false;
  private windX = -0.4;
  private stageDistanceOffset = 0;
  private equippedTrailAccum = 0;
  private previewYaw = Math.PI - 0.34;
  private previewPose: PreviewPose = 'idle';
  private previewRunCycle = 0;
  private previewTrailOverride: TrailEffectId | undefined = undefined;

  private villageProgress: VillageProgress = readVillageProgress();
  private newlyUnlockedAchievements: AchievementDef[] = [];
  private lastAchievementBonusCoins = 0;

  private highScore = readStoredInt(STORAGE_KEYS.HIGH_SCORE);
  private bestDistance = readStoredInt(STORAGE_KEYS.BEST_DISTANCE);
  private bestFish = readStoredInt(STORAGE_KEYS.BEST_FISH);
  private isNewBest = false;
  private hudEmitAccum = 0;

  // Shared chunk geometries/materials
  private chunkTrackGeo!: THREE.PlaneGeometry;
  private chunkTrackMat!: THREE.MeshStandardMaterial;
  private riverTrackMat!: THREE.MeshPhysicalMaterial;
  private downhillTrackMat!: THREE.MeshStandardMaterial;
  private oceanTrackMat!: THREE.MeshStandardMaterial;
  private sunRayMat!: THREE.MeshBasicMaterial;
  private crackPanelMat!: THREE.MeshBasicMaterial;
  private snowDropShadowMat!: THREE.MeshBasicMaterial;
  private chunkCurbGeo!: THREE.CylinderGeometry;
  private chunkCurbMat!: THREE.MeshStandardMaterial;
  private chunkEdgeShadowGeo!: THREE.PlaneGeometry;
  private chunkEdgeShadowMat!: THREE.MeshBasicMaterial;
  private chunkRiverGeo!: THREE.PlaneGeometry;
  private chunkRiverMat!: THREE.MeshStandardMaterial;
  private chunkHillGeo!: THREE.SphereGeometry;
  private chunkHillMat!: THREE.MeshStandardMaterial;
  private emptyChunksCreated = 0;

  constructor(
    container: HTMLElement,
    callbacks: {
      onPhaseChange: (phase: GamePhase) => void;
      onStatsUpdate: (stats: GameStats) => void;
      onVillageUpdate: (progress: VillageProgress) => void;
      onContextLost: (lost: boolean) => void;
    }
  ) {
    this.container = container;
    this.onPhaseChange = callbacks.onPhaseChange;
    this.onStatsUpdate = callbacks.onStatsUpdate;
    this.onVillageUpdate = callbacks.onVillageUpdate;
    this.onContextLost = callbacks.onContextLost;

    // Detect software WebGL once via GPU renderer string
    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8ecae6);
    this.fogExp = new THREE.FogExp2(0x90cbe6, 0.0044);
    this.scene.fog = this.fogExp;

    const aspect =
      (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(56, aspect, 0.2, 340);
    this.camera.position.set(0.45, 2.35, 4.55);
    this.camera.lookAt(0, 1.35, -16);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    this.scene.add(this.worldTrackGroup);

    this.initTexturesAndAssets();
    this.initLighting();
    this.initSkyAndHorizon();
    this.initPenguin();
    this.initVillageDiorama();
    this.initGameOverChicks();
    this.initSnowParticles();
    this.initBurstPool();
    this.initAuroraTrailPool();
    this.initTrackChunks();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleWebGLContextLost);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleWebGLContextRestored
    );

    this.emitStats();
    this.onVillageUpdate({ ...this.villageProgress });
    this.lastTimestamp = performance.now();
    this.scheduleNextTick();
  }

  private initTexturesAndAssets(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.snowTrackTex = createSnowTrackTexture(maxAniso);
    this.frozenRiverTrackTex = createFrozenRiverTrackTexture(maxAniso);
    this.downhillTrackTex = createDownhillSlopeTexture(maxAniso);
    this.oceanSandTex = createOceanSandTrackTexture(maxAniso);
    this.sunRayTex = createSunRayTexture();
    this.iceCrackTex = createIceCrackTexture();
    this.riverTex = createFrozenRiverTexture(maxAniso);
    this.skyTex = createSkyDomeTexture();
    this.shadowTex = createRadialShadowTexture();
    this.flakeTex = createSnowflakeTexture();

    this.sharedAssets = createSharedAssets(this.shadowTex);

    this.chunkTrackGeo = new THREE.PlaneGeometry(9.0, CHUNK_LENGTH);
    this.chunkTrackMat = new THREE.MeshStandardMaterial({
      map: this.snowTrackTex,
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.06,
      envMapIntensity: 1.05,
    });

    this.riverTrackMat = new THREE.MeshPhysicalMaterial({
      map: this.frozenRiverTrackTex,
      color: 0xe6fbff,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
    });

    this.downhillTrackMat = new THREE.MeshStandardMaterial({
      map: this.downhillTrackTex,
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.02,
      envMapIntensity: 0.88,
    });

    this.oceanTrackMat = new THREE.MeshStandardMaterial({
      map: this.oceanSandTex,
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.75,
    });

    this.oceanSurfaceShaderMat = createOceanSurfaceMaterial();
    this.disposables.push(this.oceanSurfaceShaderMat);

    this.sunRayMat = new THREE.MeshBasicMaterial({
      map: this.sunRayTex,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.crackPanelMat = new THREE.MeshBasicMaterial({
      map: this.iceCrackTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    this.snowDropShadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f2744,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Smooth rounded snow-white borders framing the icy teal running road
    this.chunkCurbGeo = new THREE.CylinderGeometry(0.62, 0.72, CHUNK_LENGTH, 12);
    this.chunkCurbGeo.rotateX(Math.PI / 2);
    this.chunkCurbMat = new THREE.MeshStandardMaterial({
      color: 0xf2f7fb,
      roughness: 0.84,
      metalness: 0.0,
    });

    // Deeper blue road-edge shadow strips grounding the snow border against the frozen lake
    this.chunkEdgeShadowGeo = new THREE.PlaneGeometry(1.4, CHUNK_LENGTH);
    this.chunkEdgeShadowMat = new THREE.MeshBasicMaterial({
      color: 0x104461,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    // Wide Arctic teal & turquoise frozen lakes flanking the road
    this.chunkRiverGeo = new THREE.PlaneGeometry(36, CHUNK_LENGTH);
    this.chunkRiverMat = new THREE.MeshStandardMaterial({
      map: this.riverTex,
      roughness: 0.16,
      metalness: 0.12,
      envMapIntensity: 1.15,
    });

    // Distant slate-powder blue glacial hills beyond the frozen lakes
    this.chunkHillGeo = new THREE.SphereGeometry(6.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    this.chunkHillGeo.scale(1.3, 0.62, 1.45);
    this.chunkHillMat = new THREE.MeshStandardMaterial({
      color: 0x76a2c4,
      roughness: 0.86,
      metalness: 0.02,
    });

    this.disposables.push(
      this.snowTrackTex,
      this.frozenRiverTrackTex,
      this.downhillTrackTex,
      this.oceanSandTex,
      this.sunRayTex,
      this.iceCrackTex,
      this.riverTex,
      this.skyTex,
      this.shadowTex,
      this.flakeTex,
      this.chunkTrackGeo,
      this.chunkTrackMat,
      this.riverTrackMat,
      this.downhillTrackMat,
      this.oceanTrackMat,
      this.sunRayMat,
      this.crackPanelMat,
      this.snowDropShadowMat,
      this.chunkCurbGeo,
      this.chunkCurbMat,
      this.chunkEdgeShadowGeo,
      this.chunkEdgeShadowMat,
      this.chunkRiverGeo,
      this.chunkRiverMat,
      this.chunkHillGeo,
      this.chunkHillMat
    );
  }

  private initLighting(): void {
    // Natural Arctic sky powder-blue + deep slate-teal shadow bounce
    this.hemiLight = new THREE.HemisphereLight(0x9bd2f2, 0x2b5575, 0.96);
    this.scene.add(this.hemiLight);

    // Balanced warm daylight sunlight (avoids washed-out white overexposure)
    this.keyLight = new THREE.DirectionalLight(0xffebd1, 1.5);
    this.keyLight.position.set(-18, 28, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.radius = 3;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 75;
    const d = 16;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Cool turquoise-cyan rim light for icy surface & golden fish edge highlights
    this.rimLight = new THREE.DirectionalLight(0x5ad2f0, 0.7);
    this.rimLight.position.set(14, 11, -24);
    this.scene.add(this.rimLight);
  }

  private initSkyAndHorizon(): void {
    const skyGeo = new THREE.SphereGeometry(260, 24, 16);
    this.skyDomeMat = new THREE.MeshBasicMaterial({
      map: this.skyTex,
      color: 0xffffff,
      side: THREE.BackSide,
      fog: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, this.skyDomeMat);
    this.scene.add(skyDome);
    this.disposables.push(skyGeo, this.skyDomeMat);

    // Subtle warm golden sun disc + soft halo
    const sunGeo = new THREE.CircleGeometry(12, 24);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffe29a,
      fog: false,
    });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.sunMesh.position.set(-54, 34, -210);
    this.sunMesh.lookAt(0, 4, 0);
    this.scene.add(this.sunMesh);
    this.disposables.push(sunGeo, sunMat);

    // Aurora Borealis dual ribbons for Chapter 6: The Aurora
    const auroraGeo = new THREE.TorusGeometry(95, 7.2, 10, 44, Math.PI * 0.92);
    this.auroraMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
    });
    this.auroraArc = new THREE.Mesh(auroraGeo, this.auroraMat);
    this.auroraArc.position.set(0, 34, -132);
    this.auroraArc.rotation.z = 0.12;
    this.auroraArc.rotation.x = 0.25;
    this.scene.add(this.auroraArc);
    this.disposables.push(auroraGeo, this.auroraMat);

    const auroraGeo2 = new THREE.TorusGeometry(114, 5.8, 10, 44, Math.PI * 0.88);
    this.auroraMatSecondary = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
    });
    this.auroraArcSecondary = new THREE.Mesh(auroraGeo2, this.auroraMatSecondary);
    this.auroraArcSecondary.position.set(12, 42, -155);
    this.auroraArcSecondary.rotation.z = -0.15;
    this.auroraArcSecondary.rotation.x = 0.28;
    this.scene.add(this.auroraArcSecondary);
    this.disposables.push(auroraGeo2, this.auroraMatSecondary);

    const starCount = 120;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 230;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 15;
      starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      size: 1.8,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.0,
      fog: false,
      depthWrite: false,
    });
    this.starPoints = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.starPoints);
    this.disposables.push(starGeo, this.starMat);

    // 3-Layer Detailed Arctic Mountain World (visible slate-blue rock cliffs beneath snow peaks + distant glaciers)
    // Layer 1: Closer rocky cliffs & snowy ridges
    const nearCount = 12;
    for (let i = 0; i < nearCount; i++) {
      const angle = (i / nearCount) * Math.PI * 2;
      const dist = 104 + (i % 2) * 14;
      const x = Math.sin(angle) * dist;
      const z = Math.cos(angle) * dist - 40;
      if (z < -70 && Math.abs(x) < 20) continue;

      const m = createDetailedMountain(
        this.sharedAssets,
        i + 1.1,
        0.72 + (i % 3) * 0.14,
        0.95 + (i % 2) * 0.16,
        false
      );
      m.position.set(x, -1.5, z);
      m.rotation.y = angle + 0.5;
      this.mountainGroup.add(m);
    }

    // Layer 2: Main towering snow & rock mountain massif
    const midCount = 14;
    for (let i = 0; i < midCount; i++) {
      const angle = ((i + 0.4) / midCount) * Math.PI * 2;
      const dist = 146 + (i % 3) * 12;
      const x = Math.sin(angle) * dist;
      const z = Math.cos(angle) * dist - 48;
      if (z < -100 && Math.abs(x) < 16) continue;

      const m = createDetailedMountain(
        this.sharedAssets,
        i * 1.7 + 4.2,
        1.02 + (i % 3) * 0.18,
        1.15 + (i % 2) * 0.18,
        false
      );
      m.position.set(x, -2.0, z);
      m.rotation.y = angle;
      this.mountainGroup.add(m);
    }

    // Layer 3: Distant misty glacier peaks fading into atmospheric fog
    const farCount = 16;
    for (let i = 0; i < farCount; i++) {
      const angle = ((i + 0.25) / farCount) * Math.PI * 2;
      const dist = 194 + (i % 2) * 16;
      const x = Math.sin(angle) * dist;
      const z = Math.cos(angle) * dist - 55;

      const m = createDetailedMountain(
        this.sharedAssets,
        i * 2.3 + 9.0,
        1.28 + (i % 3) * 0.2,
        1.35 + (i % 2) * 0.2,
        true
      );
      m.position.set(x, -2.5, z);
      m.rotation.y = angle - 0.3;
      this.mountainGroup.add(m);
    }

    this.scene.add(this.mountainGroup);

    // Soft puffy clouds drifting slowly in the pastel blue sky
    const cloudSpecs: Array<{ x: number; y: number; z: number; scale: number; speed: number }> = [
      { x: -65, y: 28, z: -155, scale: 1.5, speed: 0.7 },
      { x: -18, y: 34, z: -175, scale: 1.8, speed: 0.55 },
      { x: 42, y: 27, z: -145, scale: 1.4, speed: 0.82 },
      { x: 90, y: 36, z: -168, scale: 1.9, speed: 0.6 },
      { x: -102, y: 35, z: -130, scale: 1.6, speed: 0.65 },
      { x: 14, y: 25, z: -118, scale: 1.25, speed: 0.9 },
      { x: -45, y: 38, z: -98, scale: 1.35, speed: 0.75 },
      { x: 64, y: 33, z: -108, scale: 1.5, speed: 0.68 },
    ];
    for (const spec of cloudSpecs) {
      const group = createStorybookCloud();
      group.position.set(spec.x, spec.y, spec.z);
      group.scale.setScalar(spec.scale);
      this.scene.add(group);
      this.clouds.push({ group, speed: spec.speed, baseX: spec.x });
    }
  }

  private initPenguin(): void {
    const { rig, dispose } = createPenguin(this.shadowTex);
    this.penguinRig = rig;
    this.disposePenguin = dispose;
    this.syncPenguinAppearance();
    this.scene.add(this.penguinRig.root);

    this.initShowcasePedestal();

    this.sharkRig = createStorybookShark(this.sharedAssets);
    this.sharkRig.group.visible = false;
    this.scene.add(this.sharkRig.group);

    const splashGeo = new THREE.RingGeometry(0.45, 1.05, 24);
    splashGeo.rotateX(-Math.PI / 2);
    this.splashRingMesh = new THREE.Mesh(splashGeo, this.sharedAssets.oceanSurfaceMat);
    this.splashRingMesh.visible = false;
    this.scene.add(this.splashRingMesh);
    this.disposables.push(splashGeo);
  }

  private initShowcasePedestal(): void {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);
    group.visible = false;

    const baseStoneGeo = new THREE.CylinderGeometry(1.22, 1.42, 0.1, 8);
    const baseStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e4d73,
      roughness: 0.62,
      metalness: 0.12,
    });
    const baseStone = new THREE.Mesh(baseStoneGeo, baseStoneMat);
    baseStone.position.y = 0.05;
    baseStone.receiveShadow = true;
    group.add(baseStone);

    const crystalCoreGeo = new THREE.CylinderGeometry(1.04, 1.18, 0.11, 8);
    const crystalCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.88,
    });
    const crystalCore = new THREE.Mesh(crystalCoreGeo, crystalCoreMat);
    crystalCore.position.y = 0.135;
    group.add(crystalCore);

    const topSnowGeo = new THREE.CylinderGeometry(0.98, 1.02, 0.06, 16);
    const topSnowMat = new THREE.MeshStandardMaterial({
      color: 0xeef9ff,
      roughness: 0.82,
      metalness: 0.02,
    });
    const topSnow = new THREE.Mesh(topSnowGeo, topSnowMat);
    topSnow.position.y = 0.19;
    topSnow.receiveShadow = true;
    group.add(topSnow);

    const ringGeo = new THREE.TorusGeometry(1.01, 0.024, 10, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.21;
    group.add(ring);
    this.showcaseCrystalRing = ring;

    const shardGeo = new THREE.ConeGeometry(0.11, 0.34, 5);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.36,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.26;
      const shard = new THREE.Mesh(shardGeo, shardMat);
      shard.position.set(Math.cos(angle) * 1.15, 0.16, Math.sin(angle) * 1.15);
      shard.rotation.z = -Math.cos(angle) * 0.28;
      shard.rotation.x = Math.sin(angle) * 0.28;
      shard.scale.setScalar(i % 2 === 0 ? 1.05 : 0.78);
      group.add(shard);
    }

    this.showcasePedestal = group;
    this.scene.add(group);
    this.disposables.push(
      baseStoneGeo,
      baseStoneMat,
      crystalCoreGeo,
      crystalCoreMat,
      topSnowGeo,
      topSnowMat,
      ringGeo,
      ringMat,
      shardGeo,
      shardMat
    );
  }

  private syncPenguinAppearance(): void {
    applyPenguinAppearance(this.penguinRig, {
      skinId: this.villageProgress.equippedSkin,
      head: this.villageProgress.equippedHead,
      scarf: this.villageProgress.equippedScarf,
      gear: this.villageProgress.equippedGear,
    });
  }

  private getSelectedDestinationDef(): DestinationDef {
    return (
      DESTINATIONS.find((d) => d.id === this.villageProgress.selectedDestination) ?? DESTINATIONS[0]
    );
  }

  public getScarfColor(): ScarfColor {
    return this.scarfColor;
  }

  public setScarfColor(color: ScarfColor): void {
    this.scarfColor = color;
    try {
      localStorage.setItem(STORAGE_KEYS.SCARF_COLOR, color);
    } catch {
      // Ignore storage error
    }
    const scarfId: ScarfAccessoryId = color === 'mustard' ? 'scarf_mustard' : 'scarf_crimson';
    this.villageProgress = {
      ...this.villageProgress,
      equippedScarf: scarfId,
    };
    writeVillageProgress(this.villageProgress);
    this.syncPenguinAppearance();
    this.onVillageUpdate({ ...this.villageProgress });
  }

  private initVillageDiorama(): void {
    this.villageDiorama = createVillageDiorama(this.sharedAssets, this.shadowTex);
    this.villageDiorama.group.visible = false;
    this.villageDiorama.updateVisibility(
      this.villageProgress.unlockedItems,
      this.villageProgress.totalRescuedAllTime
    );
    this.scene.add(this.villageDiorama.group);
  }

  private initGameOverChicks(): void {
    for (let i = 0; i < 6; i++) {
      const chick = createBabyPenguin();
      chick.visible = false;
      this.scene.add(chick);
      this.gameoverChicks.push(chick);
    }
  }

  private initSnowParticles(): void {
    const count = 320;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 18 + 0.5;
      positions[i * 3 + 2] = Math.random() * 65 - 52;
    }
    this.snowPositions = positions;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.snowMat = new THREE.PointsMaterial({
      size: 0.24,
      map: this.flakeTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.snowParticles = new THREE.Points(geo, this.snowMat);
    this.scene.add(this.snowParticles);
    this.disposables.push(geo, this.snowMat);
  }

  private initBurstPool(): void {
    this.burstGeo = new THREE.SphereGeometry(0.11, 8, 8);
    this.disposables.push(
      this.burstGeo,
      this.burstMats.snow,
      this.burstMats.gold,
      this.burstMats.cyan
    );
    for (let i = 0; i < 42; i++) {
      const mesh = new THREE.Mesh(this.burstGeo, this.burstMats.snow);
      mesh.visible = false;
      this.scene.add(mesh);
      this.burstPool.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
      });
    }
  }

  private initAuroraTrailPool(): void {
    this.auroraTrailGeo = new THREE.PlaneGeometry(0.92, 0.34);
    this.auroraTrailGeo.rotateX(-Math.PI / 2);
    this.disposables.push(this.auroraTrailGeo);

    for (const hex of AURORA_TRAIL_COLORS) {
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.auroraTrailMats.push(mat);
      this.disposables.push(mat);
    }

    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(
        this.auroraTrailGeo,
        this.auroraTrailMats[i % this.auroraTrailMats.length]
      );
      mesh.visible = false;
      this.scene.add(mesh);
      this.auroraTrailPool.push({
        mesh,
        life: 0,
        maxLife: 0.45,
      });
    }
  }

  private spawnAuroraRibbon(x: number, y: number): void {
    for (let i = 0; i < this.auroraTrailPool.length; i++) {
      const seg = this.auroraTrailPool[i];
      if (seg.life <= 0) {
        seg.mesh.material =
          this.auroraTrailMats[this.auroraTrailColorIdx % this.auroraTrailMats.length];
        this.auroraTrailColorIdx++;
        seg.mesh.position.set(x, Math.max(0.16, y + 0.28), 0.35);
        seg.mesh.rotation.set(0, (Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.2);
        seg.mesh.scale.set(1.0, 1.0, 1.8);
        seg.mesh.visible = true;
        seg.maxLife = 0.48;
        seg.life = seg.maxLife;
        return;
      }
    }
  }

  private updateAuroraTrail(dt: number, activeSpeed: number): void {
    for (const seg of this.auroraTrailPool) {
      if (seg.life <= 0) continue;
      seg.life -= dt;
      if (seg.life <= 0) {
        seg.mesh.visible = false;
        continue;
      }
      const ratio = seg.life / seg.maxLife;
      seg.mesh.position.z += activeSpeed * dt;
      seg.mesh.position.y += dt * 0.35;
      seg.mesh.scale.set(0.6 + ratio * 0.65, 1, 1.2 + (1 - ratio) * 2.2);
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    kind: 'snow' | 'gold' | 'cyan',
    count = 8
  ): void {
    const mat = this.burstMats[kind];
    let spawned = 0;
    for (let i = 0; i < this.burstPool.length && spawned < count; i++) {
      const p = this.burstPool[i];
      if (p.life <= 0) {
        p.mesh.material = mat;
        p.mesh.position.set(x, y, z);
        p.mesh.scale.setScalar(0.8 + Math.random() * 0.6);
        p.mesh.visible = true;
        p.vx = (Math.random() - 0.5) * 5.8;
        p.vy = 2.0 + Math.random() * 4.5;
        p.vz = (Math.random() - 0.5) * 3.5 + 1.8;
        p.maxLife = 0.32 + Math.random() * 0.22;
        p.life = p.maxLife;
        spawned++;
      }
    }
  }

  private initTrackChunks(): void {
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const chunk = this.createEmptyChunk();
      chunk.group.position.z = CHUNK_LENGTH * 0.5 - i * CHUNK_LENGTH;
      this.populateChunkContent(chunk, i < 2);
      this.worldTrackGroup.add(chunk.group);
      this.chunks.push(chunk);
    }
  }

  private createEmptyChunk(): TrackChunk {
    const group = new THREE.Group();
    this.emptyChunksCreated++;

    const track = new THREE.Mesh(this.chunkTrackGeo, this.chunkTrackMat);
    track.rotation.x = -Math.PI / 2;
    track.receiveShadow = true;
    group.add(track);

    const curbs: THREE.Mesh[] = [];
    const edgeShadows: THREE.Mesh[] = [];
    const rivers: THREE.Mesh[] = [];

    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(this.chunkCurbGeo, this.chunkCurbMat);
      curb.position.set(side * 4.82, -0.22, 0);
      curb.receiveShadow = true;
      curb.castShadow = true;
      group.add(curb);
      curbs.push(curb);

      const edgeShadow = new THREE.Mesh(this.chunkEdgeShadowGeo, this.chunkEdgeShadowMat);
      edgeShadow.rotation.x = -Math.PI / 2;
      edgeShadow.position.set(side * 5.6, -0.32, 0);
      group.add(edgeShadow);
      edgeShadows.push(edgeShadow);

      const river = new THREE.Mesh(this.chunkRiverGeo, this.chunkRiverMat);
      river.rotation.x = -Math.PI / 2;
      river.position.set(side * 23.0, -0.34, 0);
      river.receiveShadow = true;
      group.add(river);
      rivers.push(river);
    }

    return {
      group,
      trackMesh: track,
      curbs,
      edgeShadows,
      rivers,
      zone: 'running',
      oceanRole: 'none',
      dStart: 0,
      dEnd: 0,
      obstacles: [],
      collectibles: [],
      rescueZones: [],
      pathGate: null,
      transitionLandmark: null,
      branchFork: null,
      siblingStrip: null,
      iceCaveGroup: null,
      collapsingBridge: null,
      crackPanels: [],
      branchSnowDrops: [],
      avalanche: null,
      underwaterProps: null,
      gapMesh: null,
      hasBrokenIceGap: false,
      isForkChunk: false,
      forkTriggered: false,
      isGateChunk: false,
      gateTriggered: false,
      chunkIndex: 0,
      sideItems: [],
    };
  }

  private clearChunkEntities(chunk: TrackChunk): void {
    chunk.trackMesh.visible = true;
    chunk.curbs.forEach((c) => {
      c.visible = true;
    });
    chunk.edgeShadows.forEach((es) => {
      es.visible = true;
    });
    chunk.rivers.forEach((r) => {
      r.visible = true;
    });
    chunk.oceanRole = 'none';

    for (const obs of chunk.obstacles) {
      chunk.group.remove(obs.group);
      disposeObjectTree(obs.group);
    }
    chunk.obstacles = [];

    for (const col of chunk.collectibles) {
      chunk.group.remove(col.group);
      disposeObjectTree(col.group);
    }
    chunk.collectibles = [];

    for (const rz of chunk.rescueZones) {
      chunk.group.remove(rz.group);
      disposeObjectTree(rz.group);
    }
    chunk.rescueZones = [];

    if (chunk.pathGate) {
      chunk.group.remove(chunk.pathGate);
      disposeObjectTree(chunk.pathGate);
      chunk.pathGate = null;
    }

    if (chunk.transitionLandmark) {
      chunk.group.remove(chunk.transitionLandmark);
      disposeObjectTree(chunk.transitionLandmark);
      chunk.transitionLandmark = null;
    }

    if (chunk.branchFork) {
      chunk.group.remove(chunk.branchFork);
      disposeObjectTree(chunk.branchFork);
      chunk.branchFork = null;
    }

    if (chunk.siblingStrip) {
      chunk.group.remove(chunk.siblingStrip);
      disposeObjectTree(chunk.siblingStrip);
      chunk.siblingStrip = null;
    }

    if (chunk.iceCaveGroup) {
      chunk.group.remove(chunk.iceCaveGroup);
      disposeObjectTree(chunk.iceCaveGroup);
      chunk.iceCaveGroup = null;
    }

    if (chunk.collapsingBridge) {
      chunk.group.remove(chunk.collapsingBridge.group);
      disposeObjectTree(chunk.collapsingBridge.group);
      chunk.collapsingBridge = null;
    }

    for (const panel of chunk.crackPanels) {
      chunk.group.remove(panel.mesh);
      panel.mesh.geometry.dispose();
    }
    chunk.crackPanels = [];

    for (const drop of chunk.branchSnowDrops) {
      chunk.group.remove(drop.clump);
      chunk.group.remove(drop.shadowRing);
      drop.clump.geometry.dispose();
      drop.shadowRing.geometry.dispose();
    }
    chunk.branchSnowDrops = [];

    if (chunk.avalanche) {
      chunk.group.remove(chunk.avalanche.group);
      disposeObjectTree(chunk.avalanche.group);
      chunk.avalanche = null;
    }

    if (chunk.underwaterProps) {
      chunk.group.remove(chunk.underwaterProps.group);
      disposeObjectTree(chunk.underwaterProps.group);
      chunk.underwaterProps = null;
    }

    if (chunk.gapMesh) {
      chunk.group.remove(chunk.gapMesh);
      disposeObjectTree(chunk.gapMesh);
      chunk.gapMesh = null;
    }

    for (const item of chunk.sideItems) {
      chunk.group.remove(item);
      disposeObjectTree(item);
    }
    chunk.sideItems = [];

    chunk.hasBrokenIceGap = false;
    chunk.isForkChunk = false;
    chunk.forkTriggered = false;
    chunk.isGateChunk = false;
    chunk.gateTriggered = false;
  }

  private populateSideScenery(chunk: TrackChunk, biome: ChapterId, seed: number): void {
    for (const side of [-1, 1]) {
      // Distant glacial hill silhouette
      const hill = new THREE.Mesh(this.chunkHillGeo, this.chunkHillMat);
      hill.position.set(side * 34.5, -0.45, 0);
      hill.receiveShadow = true;
      chunk.group.add(hill);
      chunk.sideItems.push(hill);

      if (biome === 2 || biome === 1) {
        // SNOWY MOUNTAIN REGION: rugged rock outcrops, snow-dusted pines & distant glacial spires
        const rock = createRockOutcrop(this.sharedAssets, 1.1 + (seed % 2) * 0.25);
        rock.position.set(side * 9.8, -0.2, side > 0 ? -5.0 : 3.0);
        rock.rotation.y = side * 0.7 + seed;
        chunk.group.add(rock);
        chunk.sideItems.push(rock);

        for (const tz of [-7.5, 5.5]) {
          const tree = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
          tree.group.position.set(side * 7.8, -0.05, tz);
          tree.group.scale.setScalar(0.9 + (seed % 2) * 0.14);
          chunk.group.add(tree.group);
          chunk.sideItems.push(tree.group);
        }

        if ((seed + (side > 0 ? 1 : 0)) % 2 === 0) {
          const iceberg = createIceberg(this.sharedAssets, 1.05 + (seed % 2) * 0.2);
          iceberg.position.set(side * 19.0, -0.35, side > 0 ? 4.0 : -4.5);
          chunk.group.add(iceberg);
          chunk.sideItems.push(iceberg);
        }
      } else if (biome === 3) {
        // FROZEN FOREST: dense snow-covered pine groves flanking the trail
        const treeSpecs = [
          { x: side * 6.8, z: -9.5, s: 1.05 },
          { x: side * 8.6, z: -5.5, s: 1.28 },
          { x: side * 7.0, z: -1.0, s: 0.98 },
          { x: side * 9.2, z: 3.0, s: 1.22 },
          { x: side * 7.1, z: 7.0, s: 1.1 },
          { x: side * 10.6, z: 9.8, s: 1.32 },
        ];
        for (const spec of treeSpecs) {
          const tree = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
          tree.group.position.set(spec.x, -0.05, spec.z);
          tree.group.scale.setScalar(spec.s);
          chunk.group.add(tree.group);
          chunk.sideItems.push(tree.group);
        }
        const rock = createRockOutcrop(this.sharedAssets, 0.9);
        rock.position.set(side * 11.2, -0.2, -3.0);
        chunk.group.add(rock);
        chunk.sideItems.push(rock);
      } else if (biome === 4) {
        // ICE VALLEY: crystal icebergs, turquoise waterfalls & rocky shore outcrops
        for (let b = 0; b < 2; b++) {
          const iceberg = createIceberg(this.sharedAssets, 1.05 + ((seed + b) % 3) * 0.22);
          iceberg.position.set(
            side * (14.5 + b * 6.5),
            -0.35,
            b === 0 ? (side > 0 ? 5.2 : -5.0) : side > 0 ? -6.5 : 6.0
          );
          iceberg.rotation.y = seed + b * 1.4;
          chunk.group.add(iceberg);
          chunk.sideItems.push(iceberg);
        }
        const waterfall = createFrozenWaterfall(this.sharedAssets);
        waterfall.position.set(side * 28.5, -0.35, 0);
        waterfall.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        waterfall.scale.setScalar(1.08);
        chunk.group.add(waterfall);
        chunk.sideItems.push(waterfall);

        const rock = createRockOutcrop(this.sharedAssets, 1.0);
        rock.position.set(side * 9.5, -0.2, 0);
        chunk.group.add(rock);
        chunk.sideItems.push(rock);
      } else if (biome === 5) {
        // HEAVY BLIZZARD: rugged wind-swept rock spires & stark snow-dusted pines
        const rock = createRockOutcrop(this.sharedAssets, 1.25);
        rock.position.set(side * 9.2, -0.15, -4.0);
        chunk.group.add(rock);
        chunk.sideItems.push(rock);

        const tree = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
        tree.group.position.set(side * 8.2, -0.05, 5.0);
        tree.group.scale.setScalar(1.0);
        chunk.group.add(tree.group);
        chunk.sideItems.push(tree.group);

        const iceberg = createIceberg(this.sharedAssets, 1.15);
        iceberg.position.set(side * 18.0, -0.35, 1.0);
        chunk.group.add(iceberg);
        chunk.sideItems.push(iceberg);
      } else if (biome === 6) {
        // AURORA NIGHT: luminous crystal spires & tranquil pines under the northern lights
        const iceberg = createIceberg(this.sharedAssets, 1.2 + (seed % 2) * 0.25);
        iceberg.position.set(side * 15.5, -0.35, side > 0 ? -4.5 : 4.5);
        chunk.group.add(iceberg);
        chunk.sideItems.push(iceberg);

        for (const tz of [-6.0, 5.5]) {
          const tree = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
          tree.group.position.set(side * 8.0, -0.05, tz);
          tree.group.scale.setScalar(1.02);
          chunk.group.add(tree.group);
          chunk.sideItems.push(tree.group);
        }
      } else {
        // MOUNTAIN SUMMIT WITH SUNRISE: golden-lit mountain rocks, sparkling icebergs & pines
        const rock = createRockOutcrop(this.sharedAssets, 1.18);
        rock.position.set(side * 9.4, -0.2, -3.5);
        chunk.group.add(rock);
        chunk.sideItems.push(rock);

        const iceberg = createIceberg(this.sharedAssets, 1.1);
        iceberg.position.set(side * 17.5, -0.35, 4.0);
        chunk.group.add(iceberg);
        chunk.sideItems.push(iceberg);

        const tree = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
        tree.group.position.set(side * 8.1, -0.05, 6.0);
        tree.group.scale.setScalar(0.95);
        chunk.group.add(tree.group);
        chunk.sideItems.push(tree.group);
      }
    }
  }

  private getStageForDistance(dist: number): {
    biome: ChapterId;
    zone: MovementZone;
    stageIdx: number;
    cycleIndex: number;
    landmark: TransitionLandmarkType | null;
    sharkChase: boolean;
  } {
    const safeDist = Math.max(0, dist);
    const cycleIndex = Math.floor(safeDist / CYCLE_TOTAL_DISTANCE);
    const localDist = safeDist % CYCLE_TOTAL_DISTANCE;
    let stageIdx = CYCLE_STAGES.length - 1;
    for (let i = 0; i < CYCLE_STAGES.length; i++) {
      if (localDist < CYCLE_STAGES[i].end) {
        stageIdx = i;
        break;
      }
    }
    const stage = CYCLE_STAGES[stageIdx];
    const landmark =
      cycleIndex === 0 && stageIdx === 0
        ? null
        : cycleIndex > 0 && stageIdx === 0
          ? 'mountain_tunnel'
          : stage.landmark;
    return {
      biome: stage.biome,
      zone: stage.zone,
      stageIdx,
      cycleIndex,
      landmark,
      sharkChase: Boolean(stage.sharkChase),
    };
  }

  private applyChunkZoneStyling(chunk: TrackChunk, zone: MovementZone): void {
    chunk.zone = zone;
    if (zone === 'underwater') {
      chunk.trackMesh.material = this.oceanTrackMat;
      chunk.curbs.forEach((curb, idx) => {
        const side = idx === 0 ? -1 : 1;
        curb.position.set(side * 5.05, -0.36, 0);
        curb.scale.set(0.92, 0.45, 1);
      });
    } else if (zone === 'river_sliding') {
      chunk.trackMesh.material = this.riverTrackMat;
      chunk.curbs.forEach((curb, idx) => {
        const side = idx === 0 ? -1 : 1;
        curb.position.set(side * 4.95, -0.34, 0);
        curb.scale.set(0.85, 0.55, 1);
      });
    } else if (zone === 'downhill' || zone === 'uphill') {
      chunk.trackMesh.material = this.downhillTrackMat;
      chunk.curbs.forEach((curb, idx) => {
        const side = idx === 0 ? -1 : 1;
        curb.position.set(side * 4.82, -0.22, 0);
        curb.scale.set(1.05, 1.0, 1);
      });
    } else if (zone === 'forest_winding') {
      chunk.trackMesh.material = this.chunkTrackMat;
      chunk.curbs.forEach((curb, idx) => {
        const side = idx === 0 ? -1 : 1;
        curb.position.set(side * 4.48, -0.2, 0);
        curb.scale.set(1.18, 1.05, 1);
      });
    } else {
      chunk.trackMesh.material = this.chunkTrackMat;
      chunk.curbs.forEach((curb, idx) => {
        const side = idx === 0 ? -1 : 1;
        curb.position.set(side * 4.82, -0.22, 0);
        curb.scale.set(1, 1, 1);
      });
    }
  }

  private populateChunkContent(chunk: TrackChunk, safeIntro: boolean): void {
    this.clearChunkEntities(chunk);
    const chunkIdx = this.chunksSpawned; // 0-based chunk index
    this.chunksSpawned++;
    chunk.chunkIndex = this.chunksSpawned;
    chunk.dStart = (chunkIdx - 1) * CHUNK_LENGTH;
    chunk.dEnd = chunkIdx * CHUNK_LENGTH;

    const dest = this.getSelectedDestinationDef();
    const dMid = Math.max(0, (chunk.dStart + chunk.dEnd) * 0.5) + this.stageDistanceOffset;
    const { biome, zone, stageIdx, cycleIndex, landmark, sharkChase } =
      this.getStageForDistance(dMid);
    const prevStage = this.getStageForDistance(
      Math.max(this.stageDistanceOffset, dMid - CHUNK_LENGTH)
    );
    const effectiveZone: MovementZone = safeIntro && zone === 'underwater' ? 'running' : zone;
    this.applyChunkZoneStyling(chunk, effectiveZone);

    // Determine exact ocean entry / submerged swim / ocean exit role
    if (!safeIntro) {
      if (dest.id === 'ocean_depths' && chunkIdx === 2) {
        chunk.oceanRole = 'entry';
      } else if (zone === 'underwater' && prevStage.zone !== 'underwater') {
        chunk.oceanRole = 'entry';
      } else if (zone === 'underwater') {
        chunk.oceanRole = 'swim';
      } else if (prevStage.zone === 'underwater') {
        chunk.oceanRole = 'exit';
      }
    }

    if (chunk.oceanRole !== 'none') {
      // Hide all road/curb/edge-shadow/flat-river strips so there is zero road appearance
      chunk.trackMesh.visible = false;
      chunk.curbs.forEach((c) => {
        c.visible = false;
      });
      chunk.edgeShadows.forEach((es) => {
        es.visible = false;
      });
      chunk.rivers.forEach((r) => {
        r.visible = false;
      });

      if (chunk.oceanRole === 'entry') {
        chunk.underwaterProps = buildOceanEntryMesh(
          this.sharedAssets,
          this.chunkTrackMat,
          this.chunkCurbMat,
          this.oceanTrackMat,
          this.oceanSurfaceShaderMat,
          this.sunRayMat,
          CHUNK_LENGTH,
          this.chunksSpawned
        );
        chunk.group.add(chunk.underwaterProps.group);

        // Coastal guide fish leading off the ice cliff down into the turquoise ocean
        const diveArc: Array<{ z: number; y: number; type: CollectibleType }> = [
          { z: 9.0, y: 0.72, type: 'fish' },
          { z: 5.5, y: 0.78, type: 'fish' },
          { z: 2.2, y: 1.05, type: 'special_fish' },
          { z: -2.0, y: -1.45, type: 'fish' },
          { z: -6.2, y: -2.35, type: 'special_fish' },
          { z: -10.0, y: -2.55, type: 'fish' },
        ];
        for (const pt of diveArc) {
          const col = buildCollectibleMesh(pt.type, this.sharedAssets, 0, pt.y);
          col.group.position.set(0, pt.y, pt.z);
          chunk.group.add(col.group);
          chunk.collectibles.push(col);
        }
        return;
      }

      if (chunk.oceanRole === 'exit') {
        chunk.underwaterProps = buildOceanExitMesh(
          this.sharedAssets,
          this.chunkTrackMat,
          this.chunkCurbMat,
          this.oceanTrackMat,
          this.oceanSurfaceShaderMat,
          this.sunRayMat,
          CHUNK_LENGTH,
          this.chunksSpawned
        );
        chunk.group.add(chunk.underwaterProps.group);

        // Celebratory rising fish arc breaching out of the water onto the snowy shore
        const breachArc: Array<{ z: number; y: number; type: CollectibleType }> = [
          { z: 9.5, y: -2.15, type: 'fish' },
          { z: 5.5, y: -1.25, type: 'fish' },
          { z: 1.4, y: 0.95, type: 'special_fish' },
          { z: -2.2, y: 1.65, type: 'aurora_energy' },
          { z: -6.5, y: 0.75, type: 'fish' },
          { z: -10.0, y: 0.75, type: 'fish' },
        ];
        for (const pt of breachArc) {
          const col = buildCollectibleMesh(pt.type, this.sharedAssets, 0, pt.y);
          col.group.position.set(0, pt.y, pt.z);
          chunk.group.add(col.group);
          chunk.collectibles.push(col);
        }
        return;
      }

      // Open Underwater Swimming Chunk: wide ocean terrain, reefs, sunbeams, kelp & schooling fish
      chunk.underwaterProps = buildUnderwaterChunkProps(
        this.sharedAssets,
        this.oceanTrackMat,
        this.oceanSurfaceShaderMat,
        this.sunRayMat,
        CHUNK_LENGTH,
        this.chunksSpawned
      );
      chunk.group.add(chunk.underwaterProps.group);

      const rz = -1.2;
      const pool: ObstacleType[] = sharkChase
        ? ['sea_kelp', 'coral_cluster', 'underwater_ice_spike', 'underwater_rock']
        : ['coral_cluster', 'underwater_rock', 'underwater_ice_spike', 'sea_kelp'];
      const obsCount = sharkChase ? (Math.random() < 0.65 ? 2 : 1) : Math.random() < 0.45 ? 2 : 1;
      const lanes = [...LANES].sort(() => Math.random() - 0.5);
      const blocked = new Set<LaneIndex>();

      for (let i = 0; i < obsCount; i++) {
        const lane = lanes[i];
        blocked.add(lane);
        const type = pool[Math.floor(Math.random() * pool.length)];
        const obs = buildObstacleMesh(type, this.sharedAssets, lane);
        const organicX = lane * LANE_WIDTH + (Math.random() - 0.5) * 0.45;
        obs.group.position.set(organicX, OCEAN_FLOOR_Y, rz);
        chunk.group.add(obs.group);
        chunk.obstacles.push(obs);

        // Swim-over or swim-under reward tropical fish
        const guideY = type === 'underwater_ice_spike' ? SWIM_MIN_Y + 0.52 : SWIM_MAX_Y - 0.28;
        const guideFish = buildCollectibleMesh('special_fish', this.sharedAssets, lane, guideY);
        guideFish.group.position.set(organicX, guideY, rz);
        chunk.group.add(guideFish.group);
        chunk.collectibles.push(guideFish);
      }

      const openLane = LANES.find((l) => !blocked.has(l)) ?? 0;
      const swimDepthChoices = [SWIM_MIN_Y + 0.65, SWIM_NEUTRAL_Y, SWIM_MAX_Y - 0.35];
      const swimY = swimDepthChoices[this.chunksSpawned % swimDepthChoices.length];
      for (const [idx, dz] of [4.2, 0, -4.2].entries()) {
        const colType: CollectibleType =
          idx === 1 ? (Math.random() < 0.45 ? 'aurora_energy' : 'special_fish') : 'fish';
        const colX = openLane * LANE_WIDTH + (idx - 1) * 0.25;
        const col = buildCollectibleMesh(colType, this.sharedAssets, openLane, swimY);
        col.group.position.set(colX, swimY, rz + dz);
        chunk.group.add(col.group);
        chunk.collectibles.push(col);
      }
      return;
    }

    this.populateSideScenery(chunk, biome, this.chunksSpawned);

    if (zone === 'forest_winding') {
      // Extra close snow-covered pines framing the narrower winding forest trail
      for (const side of [-1, 1]) {
        for (const tz of [-10, -2, 6]) {
          const nearPine = buildObstacleMesh('frozen_tree', this.sharedAssets, 0);
          nearPine.group.position.set(side * 5.85, -0.05, tz);
          nearPine.group.scale.setScalar(0.92 + ((this.chunksSpawned + tz) % 2) * 0.16);
          chunk.group.add(nearPine.group);
          chunk.sideItems.push(nearPine.group);
        }
      }
    }

    if (safeIntro) {
      const lane: LaneIndex = 0;
      for (let z = 6; z >= -8; z -= 3.5) {
        const colType: CollectibleType =
          this.chunksSpawned === 2 && z === -1 ? 'aurora_energy' : 'fish';
        const col = buildCollectibleMesh(colType, this.sharedAssets, lane, 0.72);
        col.group.position.set(lane * LANE_WIDTH, 0.72, z);
        chunk.group.add(col.group);
        chunk.collectibles.push(col);
      }
      return;
    }

    // Scenic transition passage between climate & movement zones
    const transitionKey = `${cycleIndex}-${stageIdx}`;
    if (!this.spawnedTransitionKeys.has(transitionKey) && landmark) {
      this.spawnedTransitionKeys.add(transitionKey);
      chunk.transitionLandmark = buildTransitionLandmarkMesh(landmark, this.sharedAssets);
      if (chunk.transitionLandmark) {
        chunk.transitionLandmark.position.set(0, 0, 0);
        chunk.group.add(chunk.transitionLandmark);
      }

      for (const dz of [5.5, 2.0, -1.5, -5.0]) {
        const colType: CollectibleType = dz === -1.5 ? 'aurora_energy' : 'fish';
        const col = buildCollectibleMesh(colType, this.sharedAssets, 0, 0.75);
        col.group.position.set(0, 0.75, dz);
        chunk.group.add(col.group);
        chunk.collectibles.push(col);
      }
      return;
    }

    // Active branch route state for this chunk
    const branchMode = this.branchChunksRemaining > 0 ? this.activeBranch : 'none';
    if (this.branchChunksRemaining > 0) {
      this.branchChunksRemaining--;
      const siblingType = branchMode === 'safe' ? 'adventure' : 'safe';
      const siblingSide: -1 | 1 = branchMode === 'safe' ? 1 : -1;
      chunk.siblingStrip = buildSiblingRouteStrip(
        this.sharedAssets,
        siblingType,
        siblingSide,
        CHUNK_LENGTH
      );
      chunk.group.add(chunk.siblingStrip);
      if (this.branchChunksRemaining === 0) {
        this.activeBranch = 'none';
      }
    } else if (
      this.chunksSpawned >= 9 &&
      this.chunksSpawned % 13 === 0 &&
      this.eventCooldownChunks <= 0
    ) {
      // Visually clear Y-fork intersection: Left = Safe Route, Right = Adventure Route
      chunk.isForkChunk = true;
      chunk.branchFork = buildBranchForkMesh(this.sharedAssets);
      chunk.group.add(chunk.branchFork);
      this.eventCooldownChunks = 2;

      for (const dz of [4.5, 0.5, -3.5]) {
        const safeFish = buildCollectibleMesh('fish', this.sharedAssets, -1, 0.72);
        safeFish.group.position.set(-LANE_WIDTH, 0.72, dz);
        chunk.group.add(safeFish.group);
        chunk.collectibles.push(safeFish);

        const advType: CollectibleType = dz === 0.5 ? 'aurora_energy' : 'fish';
        const advCol = buildCollectibleMesh(advType, this.sharedAssets, 1, 0.75);
        advCol.group.position.set(LANE_WIDTH, 0.75, dz);
        chunk.group.add(advCol.group);
        chunk.collectibles.push(advCol);
      }
      return;
    }

    if (this.eventCooldownChunks > 0) {
      this.eventCooldownChunks--;
    }

    // Broken Ice Gap Platforms for Penguin Gliding (in Downhill or snowy Running stages)
    if (
      branchMode === 'none' &&
      this.eventCooldownChunks <= 0 &&
      (zone === 'downhill' || (zone === 'running' && this.distance > 110)) &&
      Math.random() < 0.34
    ) {
      chunk.hasBrokenIceGap = true;
      chunk.trackMesh.visible = false;
      chunk.curbs.forEach((c) => {
        c.visible = false;
      });
      chunk.rivers.forEach((r) => {
        r.visible = false;
      });
      chunk.gapMesh = buildBrokenIceGapMesh(this.sharedAssets, CHUNK_LENGTH);
      chunk.group.add(chunk.gapMesh);
      this.eventCooldownChunks = 3;

      const glideLane = LANES[Math.floor(Math.random() * LANES.length)];
      const skyArc: Array<{ z: number; y: number; type: CollectibleType }> = [
        { z: 4.5, y: 1.55, type: 'fish' },
        { z: 0.0, y: 2.45, type: 'aurora_energy' },
        { z: -4.5, y: 1.65, type: 'special_fish' },
      ];
      for (const pt of skyArc) {
        const col = buildCollectibleMesh(pt.type, this.sharedAssets, glideLane, pt.y);
        col.group.position.set(glideLane * LANE_WIDTH, pt.y, pt.z);
        chunk.group.add(col.group);
        chunk.collectibles.push(col);
      }
      return;
    }

    // Interactive Environmental Events (strictly max 1 active event per chunk)
    let eventSpawnedOnChunk = false;
    let snowDropLane: LaneIndex | null = null;

    if (branchMode === 'none' && this.eventCooldownChunks <= 0) {
      const roll = Math.random();
      if (
        zone === 'running' &&
        (biome === 4 || biome === 2) &&
        this.distance > 130 &&
        roll < 0.26
      ) {
        // Event: Collapsing Frozen Bridge (1 glowing hazard lane drops, 2 stay solid)
        const hazardLane = LANES[Math.floor(Math.random() * LANES.length)];
        chunk.collapsingBridge = buildCollapsingBridgeMesh(this.sharedAssets, hazardLane);
        chunk.group.add(chunk.collapsingBridge.group);
        this.eventCooldownChunks = 3;

        let placedAurora = false;
        for (const lane of LANES) {
          if (lane === hazardLane) continue;
          for (const dz of [3.0, -3.0]) {
            const colType: CollectibleType =
              !placedAurora && dz === -3.0 ? 'aurora_energy' : 'fish';
            if (colType === 'aurora_energy') placedAurora = true;
            const col = buildCollectibleMesh(colType, this.sharedAssets, lane, 0.75);
            col.group.position.set(lane * LANE_WIDTH, 0.75, dz);
            chunk.group.add(col.group);
            chunk.collectibles.push(col);
          }
        }
        return;
      } else if (
        (dest.id === 'crystal_caves' && chunkIdx <= 3) ||
        ((biome === 2 || biome === 4 || biome === 6) &&
          zone !== 'downhill' &&
          zone !== 'uphill' &&
          roll < 0.36)
      ) {
        // Event: Glowing Ice Cave overhead
        chunk.iceCaveGroup = buildGlowingIceCaveMesh(this.sharedAssets);
        chunk.group.add(chunk.iceCaveGroup);
        this.eventCooldownChunks = 3;
        eventSpawnedOnChunk = true;
      } else if (
        (zone === 'river_sliding' && roll < 0.72) ||
        (biome === 4 && roll < 0.65)
      ) {
        // Event: Cracking Ice beneath the penguin
        const panelGeo = new THREE.PlaneGeometry(2.1, 2.9);
        for (const zOff of [3.5, -5.5]) {
          const lane = LANES[Math.floor(Math.random() * LANES.length)];
          const mesh = new THREE.Mesh(panelGeo.clone(), this.crackPanelMat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.set(lane * LANE_WIDTH, 0.035, zOff);
          chunk.group.add(mesh);
          chunk.crackPanels.push({ mesh, lane, zOffset: zOff, triggered: false });
        }
        panelGeo.dispose();
        this.eventCooldownChunks = 2;
        eventSpawnedOnChunk = true;
      } else if (zone === 'forest_winding' && roll < 0.65) {
        // Event: Falling snow clump from overhanging pine branches (telegraphed ring)
        snowDropLane = LANES[Math.floor(Math.random() * LANES.length)];
        const clump = new THREE.Mesh(
          new THREE.SphereGeometry(0.58, 12, 10),
          this.sharedAssets.snowMat
        );
        clump.position.set(snowDropLane * LANE_WIDTH, 4.6, -2.0);
        clump.castShadow = true;
        chunk.group.add(clump);

        const shadowRing = new THREE.Mesh(
          new THREE.RingGeometry(0.52, 0.86, 18),
          this.snowDropShadowMat
        );
        shadowRing.rotation.x = -Math.PI / 2;
        shadowRing.position.set(snowDropLane * LANE_WIDTH, 0.04, -2.0);
        chunk.group.add(shadowRing);

        chunk.branchSnowDrops.push({
          clump,
          shadowRing,
          lane: snowDropLane,
          zOffset: -2.0,
          fallProgress: 0,
          active: true,
        });
        this.eventCooldownChunks = 2;
        eventSpawnedOnChunk = true;
      } else if ((biome === 2 || biome === 5 || biome === 7) && roll < 0.65) {
        // Event: Background snow avalanche sliding down flanking mountain cliffs
        const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
        chunk.avalanche = buildBackgroundAvalancheMesh(this.sharedAssets, side);
        chunk.group.add(chunk.avalanche.group);
        this.eventCooldownChunks = 2;
        eventSpawnedOnChunk = true;
      }
    }

    // Zone-specific obstacle pools
    let obstaclePool: ObstacleType[] = ['ice_block', 'snowball', 'falling_icicle'];
    if (zone === 'river_sliding') {
      obstaclePool = ['river_ice_floe', 'ice_arch', 'ice_block'];
    } else if (zone === 'downhill') {
      obstaclePool = ['snow_drift_ramp', 'snowball', 'ice_block', 'falling_icicle'];
    } else if (zone === 'uphill') {
      obstaclePool = ['boulder', 'ice_block', 'snowball'];
    } else if (zone === 'forest_winding') {
      obstaclePool = ['frozen_tree', 'fallen_log', 'snowball'];
    } else if (biome === 2) {
      obstaclePool = ['ice_block', 'snowball'];
    } else if (biome === 3) {
      obstaclePool = ['frozen_tree', 'snowball', 'ice_block'];
    } else if (biome === 5) {
      obstaclePool = ['ice_block', 'snowball', 'falling_icicle'];
    }

    const rz = -1.5;
    const candidateLanes = LANES.filter((l) => l !== snowDropLane);
    const shuffledLanes = [...candidateLanes].sort(() => Math.random() - 0.5);

    // Fair difficulty curve (never blocks all 3 lanes)
    let twoObstacleChance =
      this.distance > 180 ? Math.min(0.42, (this.distance - 180) / 900 + 0.16) : 0;
    if (biome === 5) {
      twoObstacleChance = Math.min(twoObstacleChance, 0.28);
    }
    if (branchMode === 'safe') {
      twoObstacleChance = 0;
    } else if (branchMode === 'adventure') {
      twoObstacleChance = 0.78;
    }

    const maxObsForChunk = snowDropLane !== null ? 1 : 2;
    const obstacleCount = Math.min(
      maxObsForChunk,
      Math.random() < twoObstacleChance ? 2 : 1
    );
    const blockedLanes = new Set<LaneIndex>();
    if (snowDropLane !== null) blockedLanes.add(snowDropLane);

    for (let i = 0; i < obstacleCount && i < shuffledLanes.length; i++) {
      const lane = shuffledLanes[i];
      blockedLanes.add(lane);
      const type = obstaclePool[Math.floor(Math.random() * obstaclePool.length)];
      const obs = buildObstacleMesh(type, this.sharedAssets, lane);
      obs.group.position.set(lane * LANE_WIDTH, 0, rz);
      chunk.group.add(obs.group);
      chunk.obstacles.push(obs);

      if ((type === 'ice_block' || type === 'fallen_log' || type === 'boulder') && Math.random() < 0.55) {
        const arcOffsets = [
          { dz: 2.2, y: 1.45 },
          { dz: 0, y: 2.02 },
          { dz: -2.2, y: 1.45 },
        ];
        for (const pt of arcOffsets) {
          const fish = buildCollectibleMesh('fish', this.sharedAssets, lane, pt.y);
          fish.group.position.set(lane * LANE_WIDTH, pt.y, rz + pt.dz);
          chunk.group.add(fish.group);
          chunk.collectibles.push(fish);
        }
      }
    }

    const openLane = LANES.find((l) => !blockedLanes.has(l)) ?? 0;
    const spawnAurora =
      branchMode === 'adventure' ||
      chunk.iceCaveGroup !== null ||
      (Math.random() < 0.36 && !eventSpawnedOnChunk) ||
      Math.random() < 0.28;

    if (spawnAurora) {
      const aurora = buildCollectibleMesh('aurora_energy', this.sharedAssets, openLane, 0.85);
      aurora.group.position.set(openLane * LANE_WIDTH, 0.85, rz);
      chunk.group.add(aurora.group);
      chunk.collectibles.push(aurora);

      for (const dz of [3.2, -3.2]) {
        const fish = buildCollectibleMesh('fish', this.sharedAssets, openLane, 0.72);
        fish.group.position.set(openLane * LANE_WIDTH, 0.72, rz + dz);
        chunk.group.add(fish.group);
        chunk.collectibles.push(fish);
      }

      if (branchMode === 'adventure') {
        const bonusFeather = buildCollectibleMesh('feather', this.sharedAssets, openLane, 0.95);
        bonusFeather.group.position.set(openLane * LANE_WIDTH, 0.95, rz - 6.0);
        chunk.group.add(bonusFeather.group);
        chunk.collectibles.push(bonusFeather);
      }
    } else if (Math.random() < 0.22 && this.distance > 120) {
      const feather = buildCollectibleMesh('feather', this.sharedAssets, openLane, 0.92);
      feather.group.position.set(openLane * LANE_WIDTH, 0.92, rz);
      chunk.group.add(feather.group);
      chunk.collectibles.push(feather);
    } else if (branchMode === 'safe' || Math.random() < 0.84) {
      for (const dz of [2.6, 0, -2.6]) {
        const fish = buildCollectibleMesh('fish', this.sharedAssets, openLane, 0.72);
        fish.group.position.set(openLane * LANE_WIDTH, 0.72, rz + dz);
        chunk.group.add(fish.group);
        chunk.collectibles.push(fish);
      }
    }
  }

  // --- Menu Screens, World Map, Species, Equipment, & Shop Management ---
  public setMenuScreen(
    screen: 'start' | 'map' | 'characters' | 'equipment' | 'shop' | 'village'
  ): void {
    const isVillageDiorama = screen === 'shop' || screen === 'village';
    const isShowcasePedestal = screen === 'characters' || screen === 'equipment';
    this.phase = screen;
    this.worldTrackGroup.visible = !isVillageDiorama;
    this.villageDiorama.group.visible = isVillageDiorama;
    this.showcasePedestal.visible = isShowcasePedestal;
    this.sharkRig.group.visible = false;
    this.gameoverChicks.forEach((c) => {
      c.visible = false;
    });

    if (isVillageDiorama) {
      this.villageDiorama.updateVisibility(
        this.villageProgress.unlockedItems,
        this.villageProgress.totalRescuedAllTime
      );
      this.penguinRig.root.position.set(0, 0, 0.8);
      this.penguinRig.root.rotation.set(0, 0, 0);
      this.penguinRig.root.scale.set(1, 1, 1);
      this.penguinRig.bodyPivot.position.set(0, 0.74, 0);
      this.penguinRig.bodyPivot.rotation.set(0, 0, 0);
      this.penguinRig.headGroup.rotation.set(0, 0, 0);
      this.penguinRig.shieldBubble.visible = false;
      this.penguinRig.snowboardGroup.visible = false;
      this.syncPenguinAppearance();
    } else {
      this.penguinRig.root.position.set(0, isShowcasePedestal ? 0.22 : 0, 0);
      this.penguinRig.shieldBubble.visible = false;
      this.penguinRig.snowboardGroup.visible = false;
      if (screen === 'start' || screen === 'map') {
        this.previewPose = 'idle';
      }
      if (isShowcasePedestal) {
        this.previewYaw = Math.PI - 0.28;
      }
      this.previewTrailOverride = undefined;
      this.syncPenguinAppearance();
    }
    this.onPhaseChange(screen);
    this.emitStats();
  }

  public addPreviewYawDelta(dxPixels: number): void {
    this.previewYaw += dxPixels * 0.012;
  }

  public resetPreviewYaw(): void {
    this.previewYaw = Math.PI - 0.28;
  }

  public setPreviewYaw(yawRadians: number): void {
    this.previewYaw = yawRadians;
  }

  public setPreviewPose(pose: PreviewPose): void {
    this.previewPose = pose;
    this.previewRunCycle = 0;
  }

  public enterVillage(): void {
    this.setMenuScreen('village');
  }

  public exitVillage(): void {
    this.setMenuScreen('start');
  }

  public buyVillageItem(id: VillageItemId): boolean {
    if (this.villageProgress.unlockedItems.includes(id)) return false;
    const item = VILLAGE_ITEMS.find((i) => i.id === id);
    if (!item || this.villageProgress.fishBank < item.cost) return false;

    this.villageProgress = {
      ...this.villageProgress,
      fishBank: this.villageProgress.fishBank - item.cost,
      unlockedItems: [...this.villageProgress.unlockedItems, id],
    };
    writeVillageProgress(this.villageProgress);
    this.villageDiorama.updateVisibility(
      this.villageProgress.unlockedItems,
      this.villageProgress.totalRescuedAllTime
    );
    soundEngine.playPurchase();
    this.onVillageUpdate({ ...this.villageProgress });
    this.emitStats();
    return true;
  }

  public buyDestination(id: DestinationId): boolean {
    if (this.villageProgress.unlockedDestinations.includes(id)) return false;
    const dest = DESTINATIONS.find((d) => d.id === id);
    if (!dest || this.villageProgress.fishBank < dest.cost) return false;

    this.villageProgress = {
      ...this.villageProgress,
      fishBank: this.villageProgress.fishBank - dest.cost,
      unlockedDestinations: [...this.villageProgress.unlockedDestinations, id],
      selectedDestination: id,
    };
    writeVillageProgress(this.villageProgress);
    soundEngine.playPurchase();
    this.onVillageUpdate({ ...this.villageProgress });
    this.emitStats();
    return true;
  }

  public selectDestination(id: DestinationId): boolean {
    if (!this.villageProgress.unlockedDestinations.includes(id)) return false;
    this.villageProgress = {
      ...this.villageProgress,
      selectedDestination: id,
    };
    writeVillageProgress(this.villageProgress);
    soundEngine.playPathSelect();
    this.onVillageUpdate({ ...this.villageProgress });
    this.emitStats();
    return true;
  }

  public buyOrEquipSkin(id: PenguinSkinId): boolean {
    if (this.villageProgress.unlockedSkins.includes(id)) {
      this.villageProgress = { ...this.villageProgress, equippedSkin: id };
      writeVillageProgress(this.villageProgress);
      this.syncPenguinAppearance();
      soundEngine.playPathSelect();
      this.onVillageUpdate({ ...this.villageProgress });
      return true;
    }
    const skin = PENGUIN_SKINS.find((s) => s.id === id);
    if (!skin || this.villageProgress.fishBank < skin.cost) return false;

    this.villageProgress = {
      ...this.villageProgress,
      fishBank: this.villageProgress.fishBank - skin.cost,
      unlockedSkins: [...this.villageProgress.unlockedSkins, id],
      equippedSkin: id,
    };
    writeVillageProgress(this.villageProgress);
    this.syncPenguinAppearance();
    soundEngine.playPurchase();
    this.onVillageUpdate({ ...this.villageProgress });
    this.emitStats();
    return true;
  }

  public buyOrEquipEquipment(id: EquipmentId): boolean {
    const item = EQUIPMENT_ITEMS.find((e) => e.id === id);
    if (!item) return false;

    const alreadyOwned = this.villageProgress.unlockedEquipment.includes(id);
    if (!alreadyOwned && this.villageProgress.fishBank < item.cost) {
      return false;
    }

    const nextUnlocked = alreadyOwned
      ? this.villageProgress.unlockedEquipment
      : [...this.villageProgress.unlockedEquipment, id];
    const nextBank = alreadyOwned
      ? this.villageProgress.fishBank
      : this.villageProgress.fishBank - item.cost;

    let nextProgress: VillageProgress = {
      ...this.villageProgress,
      fishBank: nextBank,
      unlockedEquipment: nextUnlocked,
    };

    if (item.slot === 'head') {
      nextProgress = { ...nextProgress, equippedHead: id as HeadAccessoryId };
    } else if (item.slot === 'scarf') {
      nextProgress = { ...nextProgress, equippedScarf: id as ScarfAccessoryId };
      if (id === 'scarf_crimson' || id === 'scarf_mustard') {
        this.scarfColor = id === 'scarf_mustard' ? 'mustard' : 'red';
        try {
          localStorage.setItem(STORAGE_KEYS.SCARF_COLOR, this.scarfColor);
        } catch {
          // Ignore storage error
        }
      }
    } else if (item.slot === 'gear') {
      nextProgress = { ...nextProgress, equippedGear: id as GearAccessoryId };
    } else if (item.slot === 'trail') {
      nextProgress = { ...nextProgress, equippedTrail: id as TrailEffectId };
    }

    this.villageProgress = nextProgress;
    writeVillageProgress(this.villageProgress);
    this.syncPenguinAppearance();
    if (alreadyOwned) {
      soundEngine.playPathSelect();
    } else {
      soundEngine.playPurchase();
    }
    this.onVillageUpdate({ ...this.villageProgress });
    this.emitStats();
    return true;
  }

  public unequipEquipmentSlot(slot: EquipmentSlot): void {
    if (slot === 'head') {
      this.villageProgress = { ...this.villageProgress, equippedHead: 'none' };
    } else if (slot === 'gear') {
      this.villageProgress = { ...this.villageProgress, equippedGear: 'none' };
    } else if (slot === 'trail') {
      this.villageProgress = { ...this.villageProgress, equippedTrail: 'none' };
    } else {
      return;
    }
    writeVillageProgress(this.villageProgress);
    this.syncPenguinAppearance();
    soundEngine.playPathSelect();
    this.onVillageUpdate({ ...this.villageProgress });
  }

  public previewAppearanceTemporary(options?: {
    skinId?: PenguinSkinId;
    head?: HeadAccessoryId;
    scarf?: ScarfAccessoryId;
    gear?: GearAccessoryId;
    trail?: TrailEffectId;
  }): void {
    if (!options) {
      this.previewTrailOverride = undefined;
      this.syncPenguinAppearance();
      return;
    }
    this.previewTrailOverride = options.trail;
    applyPenguinAppearance(this.penguinRig, {
      skinId: options.skinId ?? this.villageProgress.equippedSkin,
      head: options.head ?? this.villageProgress.equippedHead,
      scarf: options.scarf ?? this.villageProgress.equippedScarf,
      gear: options.gear ?? this.villageProgress.equippedGear,
    });
  }

  public start(): void {
    this.previewTrailOverride = undefined;
    this.showcasePedestal.visible = false;
    this.villageDiorama.group.visible = false;
    this.worldTrackGroup.visible = true;
    this.resetRunState();
    this.phase = 'playing';
    this.lastTimestamp = performance.now();
    this.onPhaseChange('playing');
    this.emitStats();
  }

  public pause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.onPhaseChange('paused');
    }
  }

  public resume(): void {
    if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTimestamp = performance.now();
      this.onPhaseChange('playing');
    }
  }

  public restart(): void {
    this.start();
  }

  public returnHome(): void {
    this.previewTrailOverride = undefined;
    this.showcasePedestal.visible = false;
    this.villageDiorama.group.visible = false;
    this.worldTrackGroup.visible = true;
    this.resetRunState();
    this.phase = 'start';
    this.previewPose = 'idle';
    this.previewYaw = Math.PI - 0.34;
    this.onPhaseChange('start');
    this.emitStats();
  }

  private resetRunState(): void {
    this.targetLane = 0;
    this.currentX = 0;
    this.posY = 0;
    this.velY = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.isGliding = false;
    this.slideTimer = 0;
    this.bufferedSlide = false;
    this.landSquashTimer = 0;
    this.runCycle = 0;
    this.crashTimer = 0;
    this.cameraShake = 0;

    const dest = this.getSelectedDestinationDef();
    this.stageDistanceOffset = dest.startStageOffset;
    this.currentChapter = dest.biomeTheme;
    this.highestChapter = dest.biomeTheme;
    this.currentZone = 'running';
    this.downhillBlend = 0;
    this.uphillBlend = 0;
    this.forestBlend = 0;
    this.riverBlend = 0;
    this.underwaterBlend = 0;
    this.underwaterPhase = 'above';
    this.swimVelX = 0;
    this.swimVelY = 0;
    this.swimSurge = 0;
    this.splashRingTimer = 0;
    this.splashRingMesh.visible = false;
    this.heldUnderwater = { left: false, right: false, up: false, down: false, surge: false };
    this.sharkActive = false;
    this.sharkDanger = 0;
    this.kelpSlowTimer = 0;
    this.sharkWarningAccum = 0;
    this.spawnedTransitionKeys.clear();

    this.activeBranch = 'none';
    this.branchChunksRemaining = 0;
    this.eventCooldownChunks = 2;
    this.windGustTimer = 0;
    this.windGustDir = -1;
    this.windGustCooldown = 12;
    this.windSwayOffset = 0;
    this.inIceCave = false;
    this.auroraEnergy = 0;
    this.auroraDashRemaining = 0;
    this.auroraTrailSpawnAccum = 0;
    this.equippedTrailAccum = 0;

    this.speed = BASE_SPEED;
    this.distance = 0;
    this.bonusScore = 0;
    this.fishCount = 0;
    this.featherCount = 0;
    this.rescuedCount = 0;
    this.magnetTimer = 0;
    this.boostTimer = 0;
    this.hasShield = false;
    this.lastCrashReason = '';
    this.isNewBest = false;
    this.chunksSpawned = 0;
    this.newlyUnlockedAchievements = [];
    this.lastAchievementBonusCoins = 0;

    this.currentPath = 'frostbite_canyon';
    this.pathsExplored = new Set<PathTheme>(['frostbite_canyon']);
    this.activeChallenge = null;

    this.blizzardSurvived = false;
    this.auroraVisited = dest.biomeTheme === 6;
    this.adventureBranchTaken = false;
    this.windX = -0.4;
    this.syncPenguinAppearance();

    this.mountainGroup.position.y = 0;
    this.mountainGroup.visible = true;
    for (const cloud of this.clouds) {
      cloud.group.visible = true;
    }
    this.sharkRig.group.visible = false;
    this.penguinRig.root.position.set(0, 0, 0);
    this.penguinRig.root.rotation.set(0, 0, 0);
    this.penguinRig.root.scale.set(1, 1, 1);
    this.penguinRig.bodyPivot.position.set(0, 0.74, 0);
    this.penguinRig.bodyPivot.rotation.set(0, 0, 0);
    this.penguinRig.headGroup.rotation.set(0, 0, 0);
    this.penguinRig.leftFlipper.rotation.set(0, 0, -0.28);
    this.penguinRig.rightFlipper.rotation.set(0, 0, 0.28);
    this.penguinRig.leftFoot.rotation.set(0, 0, 0);
    this.penguinRig.rightFoot.rotation.set(0, 0, 0);
    this.penguinRig.shieldBubble.visible = false;
    this.penguinRig.snowboardGroup.visible = false;
    this.penguinRig.snowboardGroup.rotation.set(0, 0, 0);
    this.gameoverChicks.forEach((c) => {
      c.visible = false;
    });
    this.auroraTrailPool.forEach((seg) => {
      seg.life = 0;
      seg.mesh.visible = false;
    });

    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      chunk.group.position.set(0, 0, CHUNK_LENGTH * 0.5 - i * CHUNK_LENGTH);
      chunk.group.rotation.set(0, 0, 0);
      chunk.group.scale.set(1, 1, 1);
      this.populateChunkContent(chunk, i < 2);
    }
  }

  public setUnderwaterHeldInput(input: {
    left: boolean;
    right: boolean;
    up: boolean;
    down: boolean;
    surge: boolean;
  }): void {
    this.heldUnderwater.left = input.left;
    this.heldUnderwater.right = input.right;
    this.heldUnderwater.up = input.up;
    this.heldUnderwater.down = input.down;
    this.heldUnderwater.surge = input.surge;
  }

  public handleAction(action: InputAction): void {
    if (this.phase !== 'playing') return;

    const isSubmerged = this.underwaterPhase === 'submerged';
    const isDiving = this.underwaterPhase === 'diving_in';

    if (isSubmerged) {
      if (action === 'left') {
        this.swimVelX = THREE.MathUtils.clamp(this.swimVelX - 4.8, -8.5, 8.5);
        soundEngine.playLaneSwitch();
      } else if (action === 'right') {
        this.swimVelX = THREE.MathUtils.clamp(this.swimVelX + 4.8, -8.5, 8.5);
        soundEngine.playLaneSwitch();
      } else if (action === 'jump') {
        this.swimVelY = THREE.MathUtils.clamp(this.swimVelY + 3.8, -5.2, 5.2);
        this.swimSurge = Math.max(this.swimSurge, 0.85);
        this.spawnBurst(this.currentX, this.posY + 0.35, 0.45, 'cyan', 5);
        soundEngine.playLaneSwitch();
      } else if (action === 'slide') {
        this.swimVelY = THREE.MathUtils.clamp(this.swimVelY - 3.8, -5.2, 5.2);
        this.spawnBurst(this.currentX, this.posY + 0.35, 0.45, 'cyan', 5);
        soundEngine.playLaneSwitch();
      } else if (action === 'aurora_dash') {
        if (this.auroraEnergy >= 100 && this.auroraDashRemaining <= 0) {
          this.auroraEnergy = 0;
          this.auroraDashRemaining = AURORA_DASH_DURATION;
          soundEngine.playAuroraDash();
          this.spawnBurst(this.currentX, this.posY + 0.45, 0, 'cyan', 14);
          this.emitStats();
        }
      }
      return;
    }

    if (isDiving) {
      if (action === 'left') {
        this.swimVelX = THREE.MathUtils.clamp(this.swimVelX - 3.5, -6.5, 6.5);
      } else if (action === 'right') {
        this.swimVelX = THREE.MathUtils.clamp(this.swimVelX + 3.5, -6.5, 6.5);
      }
      return;
    }

    if (action === 'left') {
      if (this.targetLane > -1) {
        this.targetLane = (this.targetLane - 1) as LaneIndex;
        soundEngine.playLaneSwitch();
      }
    } else if (action === 'right') {
      if (this.targetLane < 1) {
        this.targetLane = (this.targetLane + 1) as LaneIndex;
        soundEngine.playLaneSwitch();
      }
    } else if (action === 'jump') {
      if (this.isGrounded) {
        this.isGrounded = false;
        this.isSliding = false;
        this.isGliding = false;
        this.slideTimer = 0;
        this.bufferedSlide = false;
        const nearGap = this.isNearGapTakeoff();
        this.velY = nearGap ? JUMP_VELOCITY * 1.07 : JUMP_VELOCITY;
        this.spawnBurst(this.currentX, 0.15, 0, 'snow', 5);
        soundEngine.playJump();
      } else if (!this.isGliding) {
        // Mid-air Up/Jump spreads flippers into Penguin Glide
        this.isGliding = true;
        this.velY = Math.max(this.velY, -1.2);
        this.spawnBurst(this.currentX, this.posY + 0.35, 0, 'cyan', 5);
        soundEngine.playGlideWhoosh();
      }
    } else if (action === 'slide') {
      if (!this.isGrounded) {
        this.isGliding = false;
        this.velY = Math.min(this.velY, -21);
        this.bufferedSlide = true;
      } else if (!this.isSliding) {
        this.isSliding = true;
        this.slideTimer = SLIDE_DURATION;
        this.spawnBurst(this.currentX, 0.2, 0.3, 'snow', 5);
        soundEngine.playSlide();
      } else {
        this.slideTimer = Math.max(this.slideTimer, SLIDE_DURATION * 0.75);
      }
    } else if (action === 'aurora_dash') {
      if (this.auroraEnergy >= 100 && this.auroraDashRemaining <= 0) {
        this.auroraEnergy = 0;
        this.auroraDashRemaining = AURORA_DASH_DURATION;
        soundEngine.playAuroraDash();
        this.spawnBurst(this.currentX, this.posY + 0.65, 0, 'cyan', 14);
        this.emitStats();
      }
    }
  }

  private isOverBrokenIceGap(): boolean {
    for (const chunk of this.chunks) {
      if (!chunk.hasBrokenIceGap) continue;
      const localZ = -chunk.group.position.z;
      if (Math.abs(localZ) < 6.6) {
        return true;
      }
    }
    return false;
  }

  private isNearGapTakeoff(): boolean {
    for (const chunk of this.chunks) {
      if (!chunk.hasBrokenIceGap) continue;
      const localZ = -chunk.group.position.z;
      if (localZ >= 4.2 && localZ <= 13.4) {
        return true;
      }
    }
    return false;
  }

  private getCurrentScore(): number {
    return Math.floor(this.distance * 2 + this.bonusScore);
  }

  private getWeatherForChapter(chapter: ChapterId): WeatherType {
    if (chapter === 5) return 'blizzard';
    if (chapter === 6) return 'aurora';
    if (chapter === 3 || chapter === 4) return 'snowfall';
    return 'sunny';
  }

  private emitStats(): void {
    const score = this.getCurrentScore();
    const multiplier = this.boostTimer > 0 || this.auroraDashRemaining > 0 ? 2 : 1;
    this.onStatsUpdate({
      score,
      distance: Math.floor(this.distance),
      fishCount: this.fishCount,
      featherCount: this.featherCount,
      rescuedCount: this.rescuedCount,
      speed: Math.round(this.speed * 10) / 10,
      multiplier,
      highScore: Math.max(this.highScore, score),
      bestDistance: Math.max(this.bestDistance, Math.floor(this.distance)),
      bestFish: Math.max(this.bestFish, this.fishCount),
      isNewBest: this.isNewBest,
      powerUps: {
        magnetRemaining: this.magnetTimer,
        boostRemaining: this.boostTimer,
        hasShield: this.hasShield,
      },
      currentPath: this.currentPath,
      pathsExplored: Array.from(this.pathsExplored),
      pathPrompt: {
        active: false,
        distanceRemaining: 0,
        selectedLane: this.targetLane,
      },
      activeChallenge: this.activeChallenge ? { ...this.activeChallenge } : null,
      weather: this.getWeatherForChapter(this.currentChapter),
      blizzardSurvived: this.blizzardSurvived,
      auroraVisited: this.auroraVisited,
      newlyUnlockedAchievements: this.newlyUnlockedAchievements,
      achievementBonusCoins: this.lastAchievementBonusCoins,
      fishBank: this.villageProgress.fishBank,
      lastCrashReason: this.lastCrashReason,
      chapter: this.currentChapter,
      chapterName: '',
      highestChapter: this.highestChapter,
      activeRoute: this.activeBranch === 'adventure' ? 'unknown' : 'familiar',
      routeBanner: null,
      branchIntersectionActive: false,
      transitionBanner: null,
      introProgress: 0,
      endingProgress: 0,
      summitReached: false,
      movementZone: this.isGliding ? 'gliding' : this.currentZone,
      auroraEnergy: Math.round(this.auroraEnergy),
      auroraDashRemaining: this.auroraDashRemaining,
      sharkDanger: this.sharkActive ? Math.round(this.sharkDanger * 100) / 100 : 0,
      selectedDestination: this.villageProgress.selectedDestination,
    });
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => {
        if (!this.disposed) this.tick();
      });
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.elapsedTime += dt;

    if (
      this.phase === 'start' ||
      this.phase === 'map' ||
      this.phase === 'characters' ||
      this.phase === 'equipment'
    ) {
      this.updateStartIdle(dt);
      const previewChapter = this.getSelectedDestinationDef().biomeTheme;
      this.updateAtmosphereForChapter(dt, previewChapter);
    } else if (this.phase === 'village' || this.phase === 'shop') {
      this.updateVillageShowcase(dt);
      this.updateAtmosphereForChapter(dt, 2);
    } else if (this.phase === 'playing') {
      this.updateGameplay(dt);
    } else if (this.phase === 'gameover') {
      this.updateGameOver(dt);
    }

    this.updateClouds(dt);
    this.updateSnowParticles(dt);
    this.updateBurstParticles(dt);
    this.updateAuroraTrail(dt, this.phase === 'playing' ? this.speed : 0);

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextTick();
  }

  private updateClouds(dt: number): void {
    for (const cloud of this.clouds) {
      cloud.group.position.x += cloud.speed * dt;
      if (cloud.group.position.x > 130) {
        cloud.group.position.x = -130;
      }
    }
  }

  private emitEquippedTrail(dt: number, x: number, y: number, active: boolean): void {
    const trail =
      this.previewTrailOverride !== undefined
        ? this.previewTrailOverride
        : this.villageProgress.equippedTrail;
    if (!active || trail === 'none') return;
    this.equippedTrailAccum += dt;

    if (trail === 'trail_aurora') {
      if (this.equippedTrailAccum >= 0.065) {
        this.equippedTrailAccum = 0;
        this.spawnAuroraRibbon(x, y);
      }
    } else if (trail === 'trail_glowing_ice') {
      if (this.equippedTrailAccum >= 0.06) {
        this.equippedTrailAccum = 0;
        this.spawnAuroraRibbon(x, y);
        this.spawnBurst(x + (Math.random() - 0.5) * 0.45, Math.max(0.18, y + 0.35), 0.35, 'cyan', 1);
      }
    } else if (trail === 'trail_snow') {
      if (this.equippedTrailAccum >= 0.055) {
        this.equippedTrailAccum = 0;
        this.spawnBurst(x + (Math.random() - 0.5) * 0.55, Math.max(0.15, y + 0.25), 0.4, 'snow', 2);
      }
    } else if (trail === 'trail_bubble') {
      if (this.equippedTrailAccum >= 0.065) {
        this.equippedTrailAccum = 0;
        this.spawnBurst(x + (Math.random() - 0.5) * 0.5, Math.max(0.2, y + 0.45), 0.42, 'cyan', 2);
      }
    }
  }

  private updateStartIdle(dt: number): void {
    const t = this.elapsedTime;
    const rig = this.penguinRig;
    const isCloseShowcase = this.phase === 'characters' || this.phase === 'equipment';
    const isPreviewActive =
      this.phase === 'start' || this.phase === 'characters' || this.phase === 'equipment';
    const baseY = isCloseShowcase ? 0.22 : 0;

    this.showcasePedestal.visible = isCloseShowcase;
    if (isCloseShowcase) {
      this.showcasePedestal.rotation.y += dt * 0.14;
      const ringMat = this.showcaseCrystalRing.material as THREE.MeshBasicMaterial;
      ringMat.opacity = 0.72 + Math.sin(t * 2.6) * 0.18;
    }

    rig.root.position.set(0, baseY, 0);
    rig.root.rotation.set(0, this.previewYaw, 0);
    rig.root.scale.set(1, 1, 1);

    if (this.previewPose === 'run') {
      this.previewRunCycle += dt * 11.5;
      const stride = Math.sin(this.previewRunCycle);
      const bob = Math.abs(stride) * 0.085;
      rig.bodyPivot.position.y = 0.74 + bob;
      rig.bodyPivot.rotation.set(-0.14, 0, stride * 0.09);
      rig.headGroup.rotation.set(0.05, Math.sin(t * 2.2) * 0.08, 0);
      rig.leftFoot.rotation.x = stride * 0.68;
      rig.rightFoot.rotation.x = -stride * 0.68;
      rig.leftFlipper.rotation.set(-stride * 0.4, 0, -0.32 + Math.cos(this.previewRunCycle) * 0.25);
      rig.rightFlipper.rotation.set(stride * 0.4, 0, 0.32 - Math.cos(this.previewRunCycle) * 0.25);
    } else if (this.previewPose === 'jump') {
      const hop = Math.abs(Math.sin(t * 3.1));
      rig.root.position.y = baseY + hop * 0.5;
      rig.bodyPivot.position.y = 0.76;
      rig.bodyPivot.rotation.set(Math.cos(t * 3.1) * 0.16, 0, 0);
      rig.headGroup.rotation.set(-0.08, 0, 0);
      rig.leftFoot.rotation.x = -0.35;
      rig.rightFoot.rotation.x = -0.35;
      rig.leftFlipper.rotation.set(0, 0, -1.25);
      rig.rightFlipper.rotation.set(0, 0, 1.25);
    } else if (this.previewPose === 'swim') {
      const stroke = Math.sin(t * 7.5);
      const strokeCos = Math.cos(t * 7.5);
      rig.root.position.y = baseY + 0.35 + Math.sin(t * 2.4) * 0.08;
      rig.bodyPivot.position.y = 0.64;
      rig.bodyPivot.rotation.set(-1.32, 0, Math.sin(t * 2.6) * 0.12);
      rig.headGroup.rotation.set(0.78, 0, 0);
      rig.leftFlipper.rotation.set(-strokeCos * 0.4, 0, -1.0 + stroke * 0.44);
      rig.rightFlipper.rotation.set(-strokeCos * 0.4, 0, 1.0 - stroke * 0.44);
      rig.leftFoot.rotation.x = 0.55 + Math.sin(t * 11) * 0.28;
      rig.rightFoot.rotation.x = 0.55 - Math.sin(t * 11) * 0.28;
    } else if (this.previewPose === 'glide') {
      const flutter = Math.sin(t * 9.5) * 0.08;
      rig.root.position.y = baseY + 0.38 + Math.sin(t * 2.2) * 0.07;
      rig.bodyPivot.position.y = 0.72;
      rig.bodyPivot.rotation.set(-0.56, 0, Math.sin(t * 1.8) * 0.1);
      rig.headGroup.rotation.set(0.42, 0, 0);
      rig.leftFlipper.rotation.set(0.12, 0, -1.52 + flutter);
      rig.rightFlipper.rotation.set(0.12, 0, 1.52 - flutter);
      rig.leftFoot.rotation.x = 0.55;
      rig.rightFoot.rotation.x = 0.55;
    } else {
      rig.bodyPivot.position.y = 0.74 + Math.sin(t * 2.6) * 0.028;
      rig.bodyPivot.rotation.set(0, 0, Math.sin(t * 1.4) * 0.02);
      rig.headGroup.rotation.set(
        Math.sin(t * 1.5) * 0.04,
        Math.sin(t * 1.1) * 0.16,
        Math.sin(t * 1.6) * 0.05
      );
      rig.leftFoot.rotation.set(0, 0, 0);
      rig.rightFoot.rotation.set(0, 0, 0);
      rig.leftFlipper.rotation.set(0, 0, -0.28 + Math.sin(t * 2.6) * 0.1);
      rig.rightFlipper.rotation.set(0, 0, 0.28 - Math.sin(t * 2.6) * 0.1);
    }

    rig.scarfTailA.rotation.y = 0.26 + Math.sin(t * 4.2) * 0.1;
    rig.scarfTailB.rotation.y = -0.08 + Math.cos(t * 3.8) * 0.12;
    (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity = Math.max(
      0.18,
      0.62 - (rig.root.position.y - baseY) * 0.35
    );
    rig.contactShadow.position.y = baseY + 0.02 - rig.root.position.y;

    if (isPreviewActive && (this.previewPose !== 'idle' || this.phase === 'equipment')) {
      this.emitEquippedTrail(dt, 0, rig.root.position.y + 0.18, true);
    }

    const aspect = this.camera.aspect || 1;
    const isNarrow = aspect < 0.95;
    const targetFov = isCloseShowcase ? (isNarrow ? 45 : 42) : 48;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
    this.camera.updateProjectionMatrix();

    if (isCloseShowcase) {
      const targetCamZ = isNarrow ? 5.35 : 4.45;
      const targetCamY = isNarrow ? 1.24 : 1.38;
      const lookY = isNarrow ? 0.66 : 0.88;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, 0.0, 5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, 5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 5, dt);
      this.camera.lookAt(0, lookY, 0);
    } else {
      const targetX = aspect >= 1.1 ? -0.45 + Math.sin(t * 0.3) * 0.12 : 0.0;
      const targetLookX = aspect >= 1.1 ? -0.45 : 0.0;
      const targetLookY = isNarrow ? 0.72 : 0.95;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetX, 3.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 1.56, 4, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, isNarrow ? 5.1 : 4.6, 4, dt);
      this.camera.lookAt(targetLookX, targetLookY, 0);
    }
  }

  private updateVillageShowcase(dt: number): void {
    const t = this.elapsedTime;
    this.penguinRig.bodyPivot.position.y = 0.74 + Math.sin(t * 3.0) * 0.03;
    this.penguinRig.headGroup.rotation.y = Math.sin(t * 1.1) * 0.2;
    this.penguinRig.leftFlipper.rotation.z = -0.28 + Math.sin(t * 3.0) * 0.14;
    this.penguinRig.rightFlipper.rotation.z = 0.28 - Math.sin(t * 3.0) * 0.14;

    this.villageDiorama.campfireFlame.scale.set(
      1 + Math.sin(t * 12) * 0.08,
      1 + Math.cos(t * 15) * 0.16,
      1 + Math.sin(t * 12) * 0.08
    );
    this.villageDiorama.chicks.forEach((chick, idx) => {
      if (chick.visible) {
        chick.position.y = Math.abs(Math.sin(t * 4.2 + idx * 1.1)) * 0.14;
      }
    });

    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      Math.sin(t * 0.25) * 2.2,
      3,
      dt
    );
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 4.4, 4, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 9.2, 4, dt);
    this.camera.lookAt(0, 1.1, -1.8);
  }

  private updateAtmosphereForChapter(dt: number, chapter: ChapterId): void {
    const cfg = CHAPTER_VISUALS[chapter];
    const blend = Math.min(1, dt * 1.35);
    const uw = this.underwaterBlend;

    _targetFogColor.setHex(cfg.fogHex);
    _targetSkyTint.setHex(cfg.skyTintHex);
    _targetKeyColor.setHex(cfg.keyHex);
    _targetHemiSky.setHex(cfg.hemiSkyHex);
    _targetHemiGround.setHex(cfg.hemiGroundHex);
    _targetRimColor.setHex(cfg.rimHex);
    _targetTrackTint.setHex(cfg.trackTintHex);
    _targetCurbTint.setHex(cfg.curbTintHex);
    _targetRiverTint.setHex(cfg.riverTintHex);
    _targetSunColor.setHex(cfg.sunColorHex);

    const targetRimIntensity = this.inIceCave ? cfg.rimIntensity + 0.55 : cfg.rimIntensity;
    if (this.inIceCave) {
      _targetRimColor.setHex(0x34d399);
    }

    const depthT = THREE.MathUtils.clamp((-this.posY - 1.1) / 3.0, 0, 1);

    if (uw > 0.005) {
      _oceanFogColor.copy(_oceanShallowFog).lerp(_oceanDeepFog, depthT);
      _oceanSkyColor.copy(_oceanShallowSky).lerp(_oceanDeepSky, depthT);
      _oceanHemiSky.copy(_oceanShallowHemiSky).lerp(_oceanDeepHemiSky, depthT);
      _oceanHemiGround.copy(_oceanShallowHemiGround).lerp(_oceanDeepHemiGround, depthT);

      _targetFogColor.lerp(_oceanFogColor, uw);
      _targetSkyTint.lerp(_oceanSkyColor, uw);
      _targetKeyColor.lerp(_oceanKeyColor, uw);
      _targetHemiSky.lerp(_oceanHemiSky, uw);
      _targetHemiGround.lerp(_oceanHemiGround, uw);
      _targetRimColor.lerp(_oceanRimColor, uw);
    }

    const targetFogDensity = THREE.MathUtils.lerp(
      cfg.fogDensity,
      0.0205 + depthT * 0.0055,
      uw
    );
    this.fogExp.density = THREE.MathUtils.damp(this.fogExp.density, targetFogDensity, 2.4, dt);
    this.fogExp.color.lerp(_targetFogColor, blend);
    (this.scene.background as THREE.Color).lerp(_targetFogColor, blend);
    this.skyDomeMat.color.lerp(_targetSkyTint, blend);

    this.keyLight.color.lerp(_targetKeyColor, blend);
    this.keyLight.intensity = THREE.MathUtils.damp(
      this.keyLight.intensity,
      THREE.MathUtils.lerp(cfg.keyIntensity, 1.38 - depthT * 0.25, uw),
      1.8,
      dt
    );
    this.hemiLight.color.lerp(_targetHemiSky, blend);
    this.hemiLight.groundColor.lerp(_targetHemiGround, blend);
    this.hemiLight.intensity = THREE.MathUtils.damp(
      this.hemiLight.intensity,
      THREE.MathUtils.lerp(cfg.hemiIntensity, 1.12 - depthT * 0.16, uw),
      1.8,
      dt
    );
    this.rimLight.color.lerp(_targetRimColor, blend);
    this.rimLight.intensity = THREE.MathUtils.damp(
      this.rimLight.intensity,
      THREE.MathUtils.lerp(targetRimIntensity, 1.1, uw),
      2.5,
      dt
    );

    this.chunkTrackMat.color.lerp(_targetTrackTint, blend);
    this.downhillTrackMat.color.lerp(_targetTrackTint, blend);
    this.chunkCurbMat.color.lerp(_targetCurbTint, blend);
    this.chunkRiverMat.color.lerp(_targetRiverTint, blend);

    const submergedShaderVal =
      this.underwaterPhase === 'submerged' || this.camera.position.y < OCEAN_SURFACE_Y
        ? 1.0
        : uw;
    this.oceanSurfaceShaderMat.uniforms.uTime.value = this.elapsedTime;
    this.oceanSurfaceShaderMat.uniforms.uSubmerged.value = THREE.MathUtils.damp(
      this.oceanSurfaceShaderMat.uniforms.uSubmerged.value,
      submergedShaderVal,
      7.0,
      dt
    );
    (this.oceanSurfaceShaderMat.uniforms.uFogColor.value as THREE.Color).copy(this.fogExp.color);
    this.oceanSurfaceShaderMat.uniforms.uFogDensity.value = this.fogExp.density;

    const hideAboveScenery = this.underwaterPhase === 'submerged' && uw > 0.72;
    this.mountainGroup.visible = !hideAboveScenery;
    for (const cloud of this.clouds) {
      cloud.group.visible = !hideAboveScenery;
    }

    const gustWindBoost = this.windGustTimer > 0 ? this.windGustDir * 10.5 : 0;
    this.snowMat.opacity = THREE.MathUtils.damp(
      this.snowMat.opacity,
      THREE.MathUtils.lerp(cfg.snowOpacity, 0.82, uw),
      1.8,
      dt
    );
    this.snowMat.size = THREE.MathUtils.damp(
      this.snowMat.size,
      THREE.MathUtils.lerp(cfg.snowSize, 0.24, uw),
      1.8,
      dt
    );
    this.snowMat.color.copy(_snowParticleColor).lerp(_bubbleParticleColor, uw);
    this.windX = THREE.MathUtils.damp(
      this.windX,
      THREE.MathUtils.lerp(cfg.windX + gustWindBoost, 0.22, uw),
      2.8,
      dt
    );

    // Aurora ribbons undulate gently during Chapter 6 or during Aurora Dash
    const targetAuroraOpacity =
      uw > 0.5
        ? 0
        : this.auroraDashRemaining > 0
          ? Math.max(cfg.auroraOpacity, 0.52)
          : cfg.auroraOpacity;
    this.auroraMat.opacity = THREE.MathUtils.damp(this.auroraMat.opacity, targetAuroraOpacity, 1.8, dt);
    this.auroraMatSecondary.opacity = THREE.MathUtils.damp(
      this.auroraMatSecondary.opacity,
      targetAuroraOpacity * 0.78,
      1.8,
      dt
    );
    this.starMat.opacity = THREE.MathUtils.damp(
      this.starMat.opacity,
      uw > 0.4 ? 0 : cfg.starOpacity,
      1.4,
      dt
    );
    if (this.auroraMat.opacity > 0.02) {
      this.auroraArc.rotation.z = 0.12 + Math.sin(this.elapsedTime * 0.45) * 0.08;
      this.auroraArcSecondary.rotation.z = -0.14 + Math.cos(this.elapsedTime * 0.38) * 0.08;
    }

    this.sunMesh.visible = cfg.sunVisible && uw < 0.45;
    if (this.sunMesh.visible) {
      this.sunMesh.position.x = THREE.MathUtils.damp(this.sunMesh.position.x, cfg.sunPos[0], 1.4, dt);
      this.sunMesh.position.y = THREE.MathUtils.damp(this.sunMesh.position.y, cfg.sunPos[1], 1.4, dt);
      this.sunMesh.position.z = cfg.sunPos[2];
      this.sunMesh.lookAt(0, 4, 0);
      (this.sunMesh.material as THREE.MeshBasicMaterial).color.lerp(_targetSunColor, blend);
    }
  }

  private triggerOceanSplash(surfaceY: number, particleCount: number): void {
    soundEngine.playWaterSplash();
    this.spawnBurst(this.currentX, surfaceY + 0.08, 0.25, 'cyan', particleCount);
    this.spawnBurst(
      this.currentX,
      surfaceY + 0.16,
      0.15,
      'snow',
      Math.max(5, Math.floor(particleCount * 0.55))
    );
    this.splashRingTimer = 0.52;
    this.splashRingMesh.visible = true;
    this.splashRingMesh.position.set(this.currentX, surfaceY + 0.06, 0.1);
    this.splashRingMesh.scale.setScalar(0.55);
  }

  private getActiveChunk(): TrackChunk | null {
    for (const chunk of this.chunks) {
      if (Math.abs(chunk.group.position.z) <= CHUNK_LENGTH * 0.5) {
        return chunk;
      }
    }
    return null;
  }

  private updateGameplay(dt: number): void {
    // Smooth, uninterrupted climate & movement zone transitions based on distance traveled + destination offset
    const stage = this.getStageForDistance(this.distance + this.stageDistanceOffset);
    const prevShark = this.sharkActive;

    if (stage.biome !== this.currentChapter) {
      if (this.currentChapter === 5) this.blizzardSurvived = true;
      this.currentChapter = stage.biome;
      if (stage.biome > this.highestChapter) this.highestChapter = stage.biome;
      if (stage.biome === 6) this.auroraVisited = true;
    }
    this.currentZone = stage.zone;

    const activeChunk = this.getActiveChunk();
    const activeRole = activeChunk ? activeChunk.oceanRole : 'none';
    const localZ = activeChunk ? -activeChunk.group.position.z : 0;

    // Physical Ocean Entry (dive off icy coastal cliff) & Ocean Exit (breach up icy shelf)
    if (this.underwaterPhase === 'above') {
      if (activeRole === 'entry' && localZ <= 2.2) {
        this.underwaterPhase = 'diving_in';
        this.isGrounded = false;
        this.isSliding = false;
        this.isGliding = false;
        this.bufferedSlide = false;
        this.velY = this.posY > 0.25 ? Math.min(this.velY, 4.8) : 4.2;
        this.swimVelX = (this.targetLane * LANE_WIDTH - this.currentX) * 2.0;
      } else if (activeRole === 'swim') {
        this.underwaterPhase = 'diving_in';
        this.isGrounded = false;
        this.isSliding = false;
        this.isGliding = false;
        this.velY = -6.5;
      }
    } else if (this.underwaterPhase === 'submerged') {
      if (activeRole === 'exit' && localZ <= 1.2) {
        this.underwaterPhase = 'breaching_out';
        this.posY = OCEAN_SURFACE_Y + 0.14;
        this.velY = 10.6;
        this.isGrounded = false;
        this.isSliding = false;
        this.isGliding = false;
        this.targetLane = Math.round(
          THREE.MathUtils.clamp(this.currentX / LANE_WIDTH, -1, 1)
        ) as LaneIndex;
        this.triggerOceanSplash(OCEAN_SURFACE_Y, 16);
      } else if (activeRole === 'none' && this.currentZone !== 'underwater') {
        this.underwaterPhase = 'breaching_out';
        this.posY = OCEAN_SURFACE_Y + 0.14;
        this.velY = 10.6;
        this.isGrounded = false;
        this.targetLane = Math.round(
          THREE.MathUtils.clamp(this.currentX / LANE_WIDTH, -1, 1)
        ) as LaneIndex;
        this.triggerOceanSplash(OCEAN_SURFACE_Y, 14);
      }
    }

    // Shark Chase activation strictly while submerged (escapes cleanly upon ocean breach)
    const nextShark = this.underwaterPhase === 'submerged' && stage.sharkChase;
    if (!prevShark && nextShark) {
      this.sharkActive = true;
      this.sharkDanger = 0.28;
      this.sharkWarningAccum = 0;
      this.sharkRig.group.visible = true;
      this.sharkRig.group.position.set(
        this.currentX - 1.6,
        THREE.MathUtils.clamp(this.posY + 0.25, OCEAN_FLOOR_Y + 0.8, OCEAN_SURFACE_Y - 0.75),
        5.8
      );
      soundEngine.playSharkWarning();
    } else if (prevShark && !nextShark) {
      this.sharkActive = false;
      this.sharkDanger = 0;
      this.kelpSlowTimer = 0;
      this.sharkRig.group.visible = false;
      this.bonusScore += 200;
      this.spawnBurst(this.currentX, Math.max(0.6, this.posY + 1.1), 0, 'gold', 12);
    }

    const allowSlope = this.underwaterPhase === 'above' && activeRole === 'none';
    this.downhillBlend = THREE.MathUtils.damp(
      this.downhillBlend,
      allowSlope && this.currentZone === 'downhill' ? 1 : 0,
      2.4,
      dt
    );
    this.uphillBlend = THREE.MathUtils.damp(
      this.uphillBlend,
      allowSlope && this.currentZone === 'uphill' ? 1 : 0,
      2.4,
      dt
    );
    this.forestBlend = THREE.MathUtils.damp(
      this.forestBlend,
      this.currentZone === 'forest_winding' ? 1 : 0,
      2.5,
      dt
    );
    this.riverBlend = THREE.MathUtils.damp(
      this.riverBlend,
      this.currentZone === 'river_sliding' ? 1 : 0,
      2.8,
      dt
    );
    const targetUwBlend =
      this.underwaterPhase === 'submerged'
        ? 1
        : this.underwaterPhase === 'diving_in'
          ? 0.52
          : 0;
    this.underwaterBlend = THREE.MathUtils.damp(this.underwaterBlend, targetUwBlend, 4.2, dt);

    // Interactive Wind Gusts in Blizzard / Summit ridges
    if (this.windGustTimer > 0) {
      this.windGustTimer = Math.max(0, this.windGustTimer - dt);
      this.windSwayOffset = THREE.MathUtils.damp(
        this.windSwayOffset,
        this.windGustDir * 0.28,
        3.2,
        dt
      );
    } else {
      this.windSwayOffset = THREE.MathUtils.damp(this.windSwayOffset, 0, 5.0, dt);
      if (this.currentChapter === 5 || this.currentChapter === 7) {
        this.windGustCooldown -= dt;
        if (this.windGustCooldown <= 0 && !this.inIceCave && this.underwaterBlend < 0.3) {
          this.windGustTimer = 3.0;
          this.windGustDir = Math.random() < 0.5 ? -1 : 1;
          this.windGustCooldown = 14 + Math.random() * 5;
        }
      }
    }

    this.updateAtmosphereForChapter(dt, this.currentChapter);

    // Smooth, balanced speed ramp + downhill/uphill/swim-surge/kelp slowdown
    this.speed = Math.min(MAX_SPEED, this.speed + SPEED_ACCEL * dt);
    if (this.kelpSlowTimer > 0) {
      this.kelpSlowTimer = Math.max(0, this.kelpSlowTimer - dt);
    }
    const swimSpeedFactor =
      this.underwaterPhase === 'submerged' ? 0.93 + this.swimSurge * 0.16 : 1.0;
    let activeSpeed =
      this.speed *
      (1 + this.downhillBlend * 0.12 - this.uphillBlend * 0.07) *
      swimSpeedFactor *
      (this.kelpSlowTimer > 0 ? 0.72 : 1.0);
    if (this.boostTimer > 0) {
      activeSpeed = Math.min(MAX_SPEED + 8, activeSpeed * 1.32);
    }
    if (this.auroraDashRemaining > 0) {
      this.auroraDashRemaining = Math.max(0, this.auroraDashRemaining - dt);
      activeSpeed = Math.min(MAX_SPEED + 12, activeSpeed * 1.42);
      this.auroraTrailSpawnAccum += dt;
      if (this.auroraTrailSpawnAccum >= 0.032) {
        this.auroraTrailSpawnAccum = 0;
        this.spawnAuroraRibbon(this.currentX + this.windSwayOffset, this.posY);
      }
    } else {
      this.emitEquippedTrail(dt, this.currentX + this.windSwayOffset, this.posY, true);
    }

    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);

    if (this.splashRingTimer > 0) {
      this.splashRingTimer = Math.max(0, this.splashRingTimer - dt);
      const p = 1 - this.splashRingTimer / 0.52;
      this.splashRingMesh.scale.setScalar(0.55 + p * 3.2);
      this.splashRingMesh.position.z += activeSpeed * dt * 0.65;
      if (this.splashRingTimer <= 0) {
        this.splashRingMesh.visible = false;
      }
    }

    const distDelta = activeSpeed * dt;
    this.distance += distDelta;

    let lateralDelta = 0;

    if (this.underwaterPhase === 'diving_in') {
      // Smooth forward plunge off the ice cliff into the turquoise ocean below
      this.swimVelX *= Math.exp(-2.0 * dt);
      this.currentX = THREE.MathUtils.clamp(
        this.currentX + this.swimVelX * dt,
        -LANE_WIDTH * 1.45,
        LANE_WIDTH * 1.45
      );
      lateralDelta = this.swimVelX * 0.25;
      this.velY -= GRAVITY * 0.92 * dt;
      this.posY += this.velY * dt;
      this.isGrounded = false;
      this.isSliding = false;
      this.isGliding = false;

      if (this.posY <= OCEAN_SURFACE_Y - 0.18) {
        this.underwaterPhase = 'submerged';
        this.swimVelY = -4.2;
        this.swimSurge = 0.9;
        this.velY = -4.2;
        this.triggerOceanSplash(OCEAN_SURFACE_Y, 18);
      }
    } else if (this.underwaterPhase === 'submerged') {
      // Genuine 3D underwater swimming: hydrodynamic drag, buoyancy, smooth left/right/up/down control
      const steerX = (this.heldUnderwater.right ? 1 : 0) - (this.heldUnderwater.left ? 1 : 0);
      const steerY = (this.heldUnderwater.up ? 1 : 0) - (this.heldUnderwater.down ? 1 : 0);
      if (steerX !== 0) {
        this.swimVelX += steerX * 22.5 * dt;
      }
      if (steerY !== 0) {
        this.swimVelY += steerY * 16.5 * dt;
      } else if (activeRole === 'exit' && localZ <= 9.5) {
        // Gently guide upward along the icy underwater exit shelf toward surface breach
        const exitTargetY = THREE.MathUtils.lerp(this.posY, SWIM_MAX_Y + 0.55, 0.45);
        this.swimVelY += (exitTargetY - this.posY) * 4.5 * dt;
      } else {
        // Soft neutral buoyancy toward comfortable mid-water swimming depth
        this.swimVelY += (SWIM_NEUTRAL_Y - this.posY) * 1.35 * dt;
      }

      this.swimVelX *= Math.exp(-3.6 * dt);
      this.swimVelY *= Math.exp(-4.2 * dt);
      this.swimVelX = THREE.MathUtils.clamp(this.swimVelX, -8.5, 8.5);
      this.swimVelY = THREE.MathUtils.clamp(this.swimVelY, -5.2, 5.2);

      this.currentX += this.swimVelX * dt;
      const maxSwimX = LANE_WIDTH * 1.48;
      if (this.currentX < -maxSwimX) {
        this.currentX = -maxSwimX;
        this.swimVelX = Math.max(0, this.swimVelX);
      } else if (this.currentX > maxSwimX) {
        this.currentX = maxSwimX;
        this.swimVelX = Math.min(0, this.swimVelX);
      }
      lateralDelta = this.swimVelX * 0.28;

      const prevY = this.posY;
      this.posY += this.swimVelY * dt + Math.sin(this.elapsedTime * 3.1) * 0.12 * dt;
      const swimCeiling = activeRole === 'exit' && localZ <= 9.5 ? OCEAN_SURFACE_Y - 0.1 : SWIM_MAX_Y;
      if (this.posY < SWIM_MIN_Y) {
        this.posY = SWIM_MIN_Y;
        this.swimVelY = Math.max(0, this.swimVelY);
      } else if (this.posY > swimCeiling) {
        this.posY = swimCeiling;
        this.swimVelY = Math.min(0, this.swimVelY);
      }
      this.velY = (this.posY - prevY) / Math.max(dt, 0.001);
      this.isGrounded = false;
      this.isSliding = false;
      this.isGliding = false;

      if (this.heldUnderwater.surge) {
        this.swimSurge = Math.max(this.swimSurge, 0.72);
      }
      this.swimSurge = Math.max(0, this.swimSurge - dt * 1.15);

      if (Math.random() < 0.36) {
        this.spawnBurst(
          this.currentX + (Math.random() - 0.5) * 0.35,
          this.posY + 0.35,
          0.5,
          'cyan',
          1
        );
      }
    } else {
      // Standard land / frozen river / snowboarding / breaching-out movement
      const targetX = this.targetLane * LANE_WIDTH;
      const steerDamp = this.riverBlend > 0.5 ? 9.5 : this.isGliding ? 11.0 : 14.0;
      this.currentX = THREE.MathUtils.damp(this.currentX, targetX, steerDamp, dt);
      lateralDelta = targetX - this.currentX;

      const overGap = this.underwaterPhase === 'above' && this.isOverBrokenIceGap();

      if (!this.isGrounded) {
        if (overGap && this.velY < 1.8 && !this.isGliding) {
          this.isGliding = true;
          soundEngine.playGlideWhoosh();
        }
        const fallGravity = this.isGliding && this.velY < 0 ? GRAVITY * 0.28 : GRAVITY;
        this.velY -= fallGravity * dt;
        if (this.isGliding) {
          this.velY = Math.max(this.velY, -3.2);
          if (Math.random() < 0.35) {
            this.spawnBurst(this.currentX + (Math.random() - 0.5) * 0.9, this.posY + 0.55, 0.25, 'cyan', 1);
          }
        }
        this.posY += this.velY * dt;

        if (this.posY <= 0) {
          if (overGap) {
            if (this.auroraDashRemaining > 0 || this.boostTimer > 0) {
              this.posY = 0.35;
              this.velY = 0;
            } else if (this.hasShield) {
              this.hasShield = false;
              this.posY = 0.4;
              this.velY = 14.2;
              this.isGliding = true;
              this.spawnBurst(this.currentX, 0.6, 0, 'cyan', 12);
              soundEngine.playShieldBreak();
              this.emitStats();
            } else {
              this.triggerGameOver('cracked_ice');
              return;
            }
          } else {
            this.posY = 0;
            this.velY = 0;
            this.isGrounded = true;
            this.isGliding = false;
            this.underwaterPhase = 'above';
            this.landSquashTimer = 0.22;
            this.spawnBurst(this.currentX, 0.12, 0, 'snow', 5);
            if (this.bufferedSlide) {
              this.bufferedSlide = false;
              this.isSliding = true;
              this.slideTimer = SLIDE_DURATION;
              soundEngine.playSlide();
            }
          }
        }
      } else if (overGap) {
        if (this.auroraDashRemaining > 0 || this.boostTimer > 0) {
          this.posY = 0.35;
          this.isGrounded = false;
          this.isGliding = true;
        } else if (this.hasShield) {
          this.hasShield = false;
          this.isGrounded = false;
          this.velY = 14.2;
          this.isGliding = true;
          this.spawnBurst(this.currentX, 0.6, 0, 'cyan', 12);
          soundEngine.playShieldBreak();
          this.emitStats();
        } else {
          this.triggerGameOver('cracked_ice');
          return;
        }
      }

      if (this.landSquashTimer > 0) {
        this.landSquashTimer = Math.max(0, this.landSquashTimer - dt);
      }

      if (this.isSliding) {
        this.slideTimer -= dt;
        if (Math.random() < 0.35) {
          this.spawnBurst(this.currentX, 0.18, 0.35, 'snow', 1);
        }
        if (this.slideTimer <= 0) {
          this.isSliding = false;
        }
      }

      // Gentle snow/ice spray while carving on frozen river or downhill slope
      if (this.isGrounded && Math.abs(lateralDelta) > 0.35 && Math.random() < 0.45) {
        if (this.riverBlend > 0.5) {
          this.spawnBurst(this.currentX, 0.12, 0.3, 'cyan', 1);
        } else if (this.downhillBlend > 0.5) {
          this.spawnBurst(this.currentX, 0.12, 0.3, 'snow', 1);
        }
      }
    }

    // Seamless downhill / uphill slope & winding curve math
    const slopeFactor = this.downhillBlend * 0.17 - this.uphillBlend * 0.145;
    const pitchAngle = Math.atan(slopeFactor);
    const curveAmp =
      this.downhillBlend * 2.8 + (1 - this.downhillBlend) * this.forestBlend * 2.1;
    const curvePhaseNow = this.distance * 0.036;
    const curveAt = (z: number) =>
      curveAmp * (Math.sin((this.distance - z) * 0.036) - Math.sin(curvePhaseNow));
    const curveYawAtZero = Math.atan(curveAmp * 0.036 * Math.cos(curvePhaseNow));

    this.penguinRig.snowboardGroup.visible =
      this.downhillBlend > 0.35 && this.underwaterPhase === 'above';
    this.animatePenguinRun(dt, activeSpeed, lateralDelta, pitchAngle, curveYawAtZero);

    // Move Track Chunks endlessly & apply seamless slope/curve transforms
    let minZ = Infinity;
    for (const chunk of this.chunks) {
      chunk.group.position.z += activeSpeed * dt;
      if (chunk.group.position.z < minZ) {
        minZ = chunk.group.position.z;
      }

      if (chunk.isForkChunk && !chunk.forkTriggered && chunk.group.position.z >= -0.2) {
        chunk.forkTriggered = true;
        this.activeBranch = this.targetLane <= 0 ? 'safe' : 'adventure';
        if (this.activeBranch === 'adventure') {
          this.adventureBranchTaken = true;
        }
        this.branchChunksRemaining = 3;
        soundEngine.playPathSelect();
      }
    }

    for (const chunk of this.chunks) {
      if (chunk.group.position.z > CHUNK_LENGTH * 1.1) {
        chunk.group.position.z = minZ - CHUNK_LENGTH;
        minZ = chunk.group.position.z;
        this.populateChunkContent(chunk, false);
      }
    }

    for (const chunk of this.chunks) {
      const cz = chunk.group.position.z;
      const zFront = cz + CHUNK_LENGTH * 0.5;
      const zBack = cz - CHUNK_LENGTH * 0.5;
      const xFront = curveAt(zFront);
      const xBack = curveAt(zBack);
      const yFront = zFront * slopeFactor;
      const yBack = zBack * slopeFactor;
      const dx = xBack - xFront;
      const yaw = -Math.atan2(dx, CHUNK_LENGTH);

      chunk.group.position.x = (xFront + xBack) * 0.5;
      chunk.group.position.y = (yFront + yBack) * 0.5;
      chunk.group.rotation.order = 'YXZ';
      chunk.group.rotation.y = yaw;
      chunk.group.rotation.x = -pitchAngle;
      chunk.group.scale.z =
        Math.abs(dx) > 0.001 || Math.abs(pitchAngle) > 0.001
          ? Math.hypot(dx, CHUNK_LENGTH) / (CHUNK_LENGTH * Math.cos(pitchAngle))
          : 1;
    }

    this.mountainGroup.position.y = -this.downhillBlend * 7.5 + this.uphillBlend * 6.5;

    this.updateEntitiesAndCollisions(dt, activeSpeed);

    // Update Shark Chase animation & danger proximity cleanly underwater
    if (this.sharkActive) {
      this.sharkDanger = Math.max(0.18, this.sharkDanger - 0.026 * dt);
      if (this.sharkDanger > 0.68) {
        this.sharkWarningAccum += dt;
        if (this.sharkWarningAccum >= 1.8) {
          this.sharkWarningAccum = 0;
          soundEngine.playSharkWarning();
        }
      }
      const sideSign = this.currentX >= 0 ? -1 : 1;
      const targetSharkX =
        this.currentX * 0.72 + sideSign * 1.55 + Math.sin(this.elapsedTime * 2.1) * 0.42;
      const targetSharkY = THREE.MathUtils.clamp(
        this.posY + 0.18 + Math.cos(this.elapsedTime * 2.4) * 0.2,
        OCEAN_FLOOR_Y + 0.75,
        OCEAN_SURFACE_Y - 0.75
      );
      const targetSharkZ = THREE.MathUtils.lerp(4.95, 2.35, this.sharkDanger);

      this.sharkRig.group.position.x = THREE.MathUtils.damp(
        this.sharkRig.group.position.x,
        targetSharkX,
        4.5,
        dt
      );
      this.sharkRig.group.position.y = THREE.MathUtils.damp(
        this.sharkRig.group.position.y,
        targetSharkY,
        5.0,
        dt
      );
      this.sharkRig.group.position.z = THREE.MathUtils.damp(
        this.sharkRig.group.position.z,
        targetSharkZ,
        4.0,
        dt
      );
      this.sharkRig.group.rotation.y = Math.atan2(
        this.sharkRig.group.position.x - this.currentX,
        this.sharkRig.group.position.z
      );
      const tailPhase = this.elapsedTime * (10.5 + this.sharkDanger * 4.5);
      this.sharkRig.tailPivot.rotation.y = Math.sin(tailPhase) * 0.46;
      this.sharkRig.bodyPivot.rotation.y = -Math.sin(tailPhase - 0.6) * 0.09;
      this.sharkRig.bodyPivot.rotation.z = Math.sin(this.elapsedTime * 4.2) * 0.08;
      this.sharkRig.leftFin.rotation.z = -0.2 + Math.sin(this.elapsedTime * 5.2) * 0.12;
      this.sharkRig.rightFin.rotation.z = 0.2 - Math.sin(this.elapsedTime * 5.2) * 0.12;

      if (Math.random() < 0.25) {
        this.spawnBurst(
          this.sharkRig.group.position.x,
          this.sharkRig.group.position.y + 0.1,
          this.sharkRig.group.position.z + 1.2,
          'cyan',
          1
        );
      }
    }

    // Smooth third-person chase camera blending seamlessly into underwater follow perspective
    const uwCamT = this.underwaterBlend;
    const dashFovBoost = this.auroraDashRemaining > 0 ? 5.2 : 0;
    const landFov =
      56 +
      ((activeSpeed - BASE_SPEED) / (MAX_SPEED - BASE_SPEED)) * 5.0 +
      dashFovBoost +
      (this.isGliding ? 2.8 : 0);
    const swimFov = 60 + this.swimSurge * 3.0 + dashFovBoost;
    const targetFov = THREE.MathUtils.lerp(landFov, swimFov, uwCamT);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.5, dt);
    this.camera.updateProjectionMatrix();

    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.5);
    }
    const shakeX = this.cameraShake > 0 ? Math.sin(this.elapsedTime * 48) * this.cameraShake * 0.14 : 0;

    const landCamX = this.currentX * 0.56;
    const landCamY = 4.35 + this.posY * 0.4 + this.downhillBlend * 1.15 - this.uphillBlend * 0.65;
    const landCamZ = 7.1;
    const landLookX = this.currentX * 0.32 + curveAt(-10.5) * 0.45;
    const landLookY = 1.3 + this.posY * 0.3 - slopeFactor * 10.5;
    const landLookZ = -10.5;

    const swimCamX = this.currentX * 0.72 + Math.sin(this.elapsedTime * 1.4) * 0.06;
    const swimCamY = Math.min(
      OCEAN_SURFACE_Y - 0.32,
      this.posY + 1.55 + Math.sin(this.elapsedTime * 1.9) * 0.08
    );
    const swimCamZ = this.sharkActive ? 7.85 : 6.45;
    const swimLookX = this.currentX * 0.62;
    const swimLookY = this.posY + 0.32;
    const swimLookZ = -10.0;

    const targetCamX = THREE.MathUtils.lerp(landCamX, swimCamX, uwCamT) + shakeX;
    const targetCamY = THREE.MathUtils.lerp(landCamY, swimCamY, uwCamT);
    const targetCamZ = THREE.MathUtils.lerp(landCamZ, swimCamZ, uwCamT);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 8, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, 6.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 6, dt);
    this.camera.lookAt(
      THREE.MathUtils.lerp(landLookX, swimLookX, uwCamT),
      THREE.MathUtils.lerp(landLookY, swimLookY, uwCamT),
      THREE.MathUtils.lerp(landLookZ, swimLookZ, uwCamT)
    );

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitStats();
    }
  }

  private animatePenguinRun(
    dt: number,
    activeSpeed: number,
    lateralDelta: number,
    pitchAngle: number,
    curveYaw: number
  ): void {
    const rig = this.penguinRig;
    rig.root.position.set(this.currentX + this.windSwayOffset, this.posY, 0);
    rig.root.rotation.order = 'YXZ';
    rig.root.rotation.x = -pitchAngle;
    rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, -curveYaw * 0.55, 10, dt);

    // Subtle landing squash & bounce recovery
    if (this.landSquashTimer > 0) {
      const p = Math.sin((this.landSquashTimer / 0.22) * Math.PI);
      rig.root.scale.set(1 + p * 0.09, 1 - p * 0.14, 1 + p * 0.09);
    } else {
      rig.root.scale.x = THREE.MathUtils.damp(rig.root.scale.x, 1, 18, dt);
      rig.root.scale.y = THREE.MathUtils.damp(rig.root.scale.y, 1, 18, dt);
      rig.root.scale.z = THREE.MathUtils.damp(rig.root.scale.z, 1, 18, dt);
    }

    if (this.underwaterPhase === 'submerged') {
      rig.contactShadow.position.y = OCEAN_FLOOR_Y + 0.06 - this.posY;
      const distFromFloor = Math.max(0, this.posY - OCEAN_FLOOR_Y);
      rig.contactShadow.scale.setScalar(Math.max(0.55, 1.15 - distFromFloor * 0.14));
      (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(
        0.34 - distFromFloor * 0.06,
        0.04,
        0.34
      );
    } else if (this.underwaterPhase === 'diving_in') {
      (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity = 0;
    } else {
      rig.contactShadow.position.y = 0.02 - this.posY;
      const shadowScale = Math.max(0.45, 1 - this.posY * 0.24);
      rig.contactShadow.scale.setScalar(shadowScale);
      const overGap = this.isOverBrokenIceGap();
      (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity = overGap
        ? 0
        : Math.max(0.16, 0.55 - this.posY * 0.15);
    }

    rig.shieldBubble.visible = this.hasShield || this.boostTimer > 0;
    if (rig.shieldBubble.visible) {
      rig.shieldBubble.rotation.y += dt * 1.8;
    }

    const gustScarf = this.windGustTimer > 0 ? this.windGustDir * 0.42 : 0;
    rig.scarfTailA.rotation.y = 0.24 + gustScarf + Math.sin(this.elapsedTime * 14) * 0.22;
    rig.scarfTailA.rotation.x = -0.36 - (activeSpeed / MAX_SPEED) * 0.24;
    rig.scarfTailB.rotation.y = -0.1 + gustScarf + Math.cos(this.elapsedTime * 12) * 0.22;
    rig.scarfTailB.rotation.x = -0.44 - (activeSpeed / MAX_SPEED) * 0.24;

    // Streamlined Head-First Dive-In Pose
    if (this.underwaterPhase === 'diving_in') {
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.56, 14, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0, 12, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.x,
        THREE.MathUtils.clamp(-1.05 + this.velY * 0.065, -1.78, -0.48),
        14,
        dt
      );
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        -lateralDelta * 0.14,
        12,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -0.45, 14, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 0.45, 14, dt);
      rig.leftFlipper.rotation.x = 0.72;
      rig.rightFlipper.rotation.x = 0.72;
      rig.leftFoot.rotation.x = 0.65;
      rig.rightFoot.rotation.x = 0.65;
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 12, dt);
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.75, 14, dt);
      return;
    }

    // Underwater Swimming Pose (horizontal streamline, rhythmic flipper strokes, flutter kick & pitch/bank)
    if (this.underwaterPhase === 'submerged') {
      const strokeFreq = 8.4 + this.swimSurge * 3.8;
      const stroke = Math.sin(this.elapsedTime * strokeFreq);
      const strokeCos = Math.cos(this.elapsedTime * strokeFreq);
      const flutter = Math.sin(this.elapsedTime * (12.5 + this.swimSurge * 4.5));
      rig.bodyPivot.position.y = THREE.MathUtils.damp(
        rig.bodyPivot.position.y,
        0.5 + strokeCos * 0.025,
        14,
        dt
      );
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.y,
        THREE.MathUtils.clamp(-this.swimVelX * 0.048, -0.32, 0.32),
        10,
        dt
      );
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.x,
        -1.42 + THREE.MathUtils.clamp(this.swimVelY * 0.085, -0.42, 0.42),
        12,
        dt
      );
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        THREE.MathUtils.clamp(-this.swimVelX * 0.07, -0.45, 0.45),
        12,
        dt
      );
      rig.leftFlipper.rotation.z = -1.02 + stroke * 0.48;
      rig.rightFlipper.rotation.z = 1.02 - stroke * 0.48;
      rig.leftFlipper.rotation.x = -strokeCos * 0.42;
      rig.rightFlipper.rotation.x = -strokeCos * 0.42;
      rig.leftFoot.rotation.x = 0.58 + flutter * 0.34;
      rig.rightFoot.rotation.x = 0.58 - flutter * 0.34;
      rig.headGroup.rotation.y = THREE.MathUtils.damp(
        rig.headGroup.rotation.y,
        THREE.MathUtils.clamp(-this.swimVelX * 0.025, -0.18, 0.18),
        12,
        dt
      );
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.88, 12, dt);
      return;
    }

    if (this.isSliding) {
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.44, 18, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0, 16, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, -1.26, 18, dt);
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        -lateralDelta * 0.11,
        14,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -1.1, 16, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 1.1, 16, dt);
      rig.leftFoot.rotation.x = 0.45;
      rig.rightFoot.rotation.x = 0.45;
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 14, dt);
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.85, 14, dt);
      return;
    }

    // Aurora Dash aerodynamic belly-glide (when grounded)
    if (this.auroraDashRemaining > 0 && this.isGrounded) {
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.5, 16, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0, 14, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, -1.12, 16, dt);
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        -lateralDelta * 0.16,
        14,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -1.18, 16, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 1.18, 16, dt);
      rig.leftFoot.rotation.x = 0.55;
      rig.rightFoot.rotation.x = 0.55;
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 14, dt);
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.78, 14, dt);
      return;
    }

    // Heroic Penguin Gliding Pose (flippers spread wide over icy chasms)
    if (!this.isGrounded && this.isGliding) {
      const wingFlutter = Math.sin(this.elapsedTime * 11) * 0.08;
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.72, 14, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0, 12, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, -0.62, 12, dt);
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        -lateralDelta * 0.18,
        14,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(
        rig.leftFlipper.rotation.z,
        -1.52 + wingFlutter,
        14,
        dt
      );
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(
        rig.rightFlipper.rotation.z,
        1.52 - wingFlutter,
        14,
        dt
      );
      rig.leftFlipper.rotation.x = 0.12;
      rig.rightFlipper.rotation.x = 0.12;
      rig.leftFoot.rotation.x = 0.55;
      rig.rightFoot.rotation.x = 0.55;
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 12, dt);
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.45, 12, dt);
      return;
    }

    rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0, 14, dt);

    if (!this.isGrounded) {
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.77, 14, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.y,
        this.downhillBlend > 0.4 ? 0.52 : 0,
        10,
        dt
      );
      rig.headGroup.rotation.y = THREE.MathUtils.damp(
        rig.headGroup.rotation.y,
        this.downhillBlend > 0.4 ? -0.45 : 0,
        10,
        dt
      );
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.x,
        THREE.MathUtils.clamp(this.velY * 0.024, -0.25, 0.24),
        12,
        dt
      );
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rig.bodyPivot.rotation.z,
        -lateralDelta * 0.11,
        14,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -1.28, 12, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 1.28, 12, dt);
      rig.leftFoot.rotation.x = -0.32;
      rig.rightFoot.rotation.x = -0.32;
      return;
    }

    // Mountain Downhill snowboarding pose
    if (this.downhillBlend > 0.45) {
      const boardCarve = Math.sin(this.elapsedTime * 3.2) * 0.06 - lateralDelta * 0.22;
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.72, 16, dt);
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0.68, 12, dt);
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, -0.6, 12, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, -0.08, 14, dt);
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(rig.bodyPivot.rotation.z, boardCarve, 14, dt);
      rig.snowboardGroup.rotation.z = THREE.MathUtils.damp(
        rig.snowboardGroup.rotation.z,
        boardCarve * 0.65,
        14,
        dt
      );
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -0.92, 14, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 0.92, 14, dt);
      rig.leftFlipper.rotation.x = 0.08;
      rig.rightFlipper.rotation.x = -0.08;
      rig.leftFoot.rotation.x = 0.05;
      rig.rightFoot.rotation.x = -0.05;
      return;
    }

    // Frozen River ice-skating glide pose
    if (this.riverBlend > 0.45) {
      const skateSway = Math.sin(this.elapsedTime * 3.8) * 0.14 - lateralDelta * 0.2;
      rig.bodyPivot.position.y = THREE.MathUtils.damp(
        rig.bodyPivot.position.y,
        0.69 + Math.abs(Math.sin(this.elapsedTime * 3.8)) * 0.03,
        16,
        dt
      );
      rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, skateSway * 0.65, 12, dt);
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, -skateSway * 0.35, 12, dt);
      rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, -0.22, 14, dt);
      rig.bodyPivot.rotation.z = THREE.MathUtils.damp(rig.bodyPivot.rotation.z, skateSway, 14, dt);
      rig.leftFlipper.rotation.z = THREE.MathUtils.damp(rig.leftFlipper.rotation.z, -0.78, 14, dt);
      rig.rightFlipper.rotation.z = THREE.MathUtils.damp(rig.rightFlipper.rotation.z, 0.78, 14, dt);
      rig.leftFlipper.rotation.x = -skateSway * 0.6;
      rig.rightFlipper.rotation.x = skateSway * 0.6;
      rig.leftFoot.rotation.x = Math.sin(this.elapsedTime * 3.8) * 0.28;
      rig.rightFoot.rotation.x = -Math.sin(this.elapsedTime * 3.8) * 0.28;
      return;
    }

    // Standard running stride (with stronger climbing lean & arm pump during Uphill climbs)
    const climbing = this.uphillBlend > 0.45;
    rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, 0, 14, dt);
    rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 14, dt);
    this.runCycle += dt * activeSpeed * (climbing ? 1.02 : 0.86);
    const bob = Math.abs(Math.sin(this.runCycle)) * (climbing ? 0.11 : 0.085);
    const waddle = Math.sin(this.runCycle) * (climbing ? 0.12 : 0.095);

    rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0.74 + bob, 20, dt);
    rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
      rig.bodyPivot.rotation.x,
      climbing ? -0.32 : -0.12,
      14,
      dt
    );
    rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
      rig.bodyPivot.rotation.z,
      waddle - lateralDelta * 0.13,
      16,
      dt
    );

    const stride = Math.sin(this.runCycle);
    rig.leftFoot.rotation.x = stride * (climbing ? 0.82 : 0.68);
    rig.rightFoot.rotation.x = -stride * (climbing ? 0.82 : 0.68);
    rig.leftFlipper.rotation.z = -0.32 + Math.cos(this.runCycle) * (climbing ? 0.34 : 0.26);
    rig.rightFlipper.rotation.z = 0.32 - Math.cos(this.runCycle) * (climbing ? 0.34 : 0.26);
    rig.leftFlipper.rotation.x = -stride * (climbing ? 0.56 : 0.4);
    rig.rightFlipper.rotation.x = stride * (climbing ? 0.56 : 0.4);
  }

  private updateEntitiesAndCollisions(dt: number, activeSpeed: number): void {
    const isSubmerged = this.underwaterPhase === 'submerged';
    const pMinY = isSubmerged ? this.posY + 0.06 : this.posY;
    const pMaxY = isSubmerged
      ? this.posY + 0.74
      : this.posY + (this.isSliding ? 0.75 : 1.52);
    const pHalfW = 0.33;
    const pHalfD = 0.33;
    this.inIceCave = false;

    for (const chunk of this.chunks) {
      const chunkZ = chunk.group.position.z;
      const chunkX = chunk.group.position.x;
      const chunkYaw = chunk.group.rotation.y;
      const cosYaw = Math.cos(chunkYaw);
      const sinYaw = Math.sin(chunkYaw);

      if (chunk.underwaterProps) {
        for (const kelp of chunk.underwaterProps.kelpBlades) {
          kelp.rotation.z = Math.sin(this.elapsedTime * 2.2 + kelp.position.z) * 0.15;
        }
        for (const school of chunk.underwaterProps.ambientFish) {
          const sx = Math.sin(this.elapsedTime * school.speed + school.phase) * 1.15;
          const sy = Math.cos(this.elapsedTime * 1.65 + school.phase) * 0.3;
          const sz = Math.cos(this.elapsedTime * school.speed * 0.7 + school.phase) * 1.25;
          school.mesh.position.set(school.baseX + sx, school.baseY + sy, school.baseZ + sz);
          school.mesh.rotation.y =
            Math.cos(this.elapsedTime * school.speed + school.phase) * 0.42;
        }
      }

      if (chunk.iceCaveGroup && Math.abs(chunkZ) < 11.5) {
        this.inIceCave = true;
      }

      // Interactive Background Snow Avalanche
      if (chunk.avalanche) {
        chunk.avalanche.progress = Math.min(1, chunk.avalanche.progress + dt * 0.36);
        const p = chunk.avalanche.progress;
        chunk.avalanche.group.position.y = THREE.MathUtils.lerp(13.0, 0.4, p);
        chunk.avalanche.group.position.x = THREE.MathUtils.lerp(
          chunk.avalanche.side * 23,
          chunk.avalanche.side * 12.5,
          p
        );
      }

      // Interactive Cracking Ice Panels
      for (const panel of chunk.crackPanels) {
        if (panel.triggered) continue;
        const localX = panel.lane * LANE_WIDTH;
        const localZ = panel.zOffset;
        const worldX = chunkX + localX * cosYaw + localZ * sinYaw;
        const worldZ = chunkZ - localX * sinYaw + localZ * cosYaw;
        if (
          Math.abs(worldX - this.currentX) < 1.1 &&
          Math.abs(worldZ) < 1.4 &&
          this.posY < 0.45
        ) {
          panel.triggered = true;
          panel.mesh.scale.setScalar(1.18);
          this.cameraShake = 0.22;
          this.spawnBurst(this.currentX, 0.14, 0, 'cyan', 9);
          soundEngine.playIceCrack();
        }
      }

      // Interactive Collapsing Frozen Bridge
      if (chunk.collapsingBridge) {
        const bridge = chunk.collapsingBridge;
        if (!bridge.triggered && chunkZ > -18.5) {
          bridge.triggered = true;
          soundEngine.playIceCrack();
          this.spawnBurst(bridge.hazardLane * LANE_WIDTH, 0.2, chunkZ, 'cyan', 10);
        }
        if (bridge.triggered && bridge.dropProgress < 1) {
          bridge.dropProgress = Math.min(1, bridge.dropProgress + dt * 2.2);
          bridge.hazardSlab.position.y = -bridge.dropProgress * 2.8;
          bridge.hazardSlab.rotation.x = bridge.dropProgress * 0.35;
        }
        const hazardX = chunkX + bridge.hazardLane * LANE_WIDTH * cosYaw;
        if (
          bridge.dropProgress > 0.25 &&
          Math.abs(chunkZ) < 4.1 &&
          Math.abs(this.currentX - hazardX) < 0.98 &&
          this.posY < 0.36
        ) {
          this.triggerGameOver('cracked_ice');
          return;
        }
      }

      // Interactive Falling Snow from Tree Branches
      for (const drop of chunk.branchSnowDrops) {
        if (!drop.active) continue;
        const localX = drop.lane * LANE_WIDTH;
        const localZ = drop.zOffset;
        const worldX = chunkX + localX * cosYaw + localZ * sinYaw;
        const worldZ = chunkZ - localX * sinYaw + localZ * cosYaw;
        if (worldZ > -22) {
          drop.fallProgress = Math.min(1, drop.fallProgress + dt * 1.45);
          const clumpY = THREE.MathUtils.lerp(4.6, 0.38, drop.fallProgress * drop.fallProgress);
          drop.clump.position.y = clumpY;
          drop.shadowRing.scale.setScalar(0.7 + drop.fallProgress * 0.45);

          if (
            Math.abs(worldZ) < 0.95 &&
            Math.abs(worldX - this.currentX) < 0.88 &&
            clumpY < pMaxY &&
            clumpY + 0.48 > pMinY
          ) {
            drop.active = false;
            drop.clump.visible = false;
            this.triggerGameOver('snowball');
            return;
          }

          if (drop.fallProgress >= 1) {
            drop.active = false;
            drop.clump.visible = false;
            drop.shadowRing.visible = false;
            this.spawnBurst(worldX, 0.2, worldZ, 'snow', 8);
          }
        }
      }

      if (ENABLE_RESCUE_EVENTS) {
        for (const rz of chunk.rescueZones) {
          if (rz.rescued) continue;
          const worldZ = chunkZ + rz.group.position.z;
          const worldX = rz.lane * LANE_WIDTH;
          if (
            Math.abs(worldX - this.currentX) < 1.2 &&
            Math.abs(worldZ) < 1.35 &&
            this.posY < 2.2
          ) {
            rz.rescued = true;
            rz.group.visible = false;
            this.rescuedCount += 1;
            this.bonusScore += 150;
            soundEngine.playRescue();
            this.emitStats();
          }
        }
      }

      // Obstacles (Note: Aurora Dash never grants invincibility or skips obstacles)
      for (const obs of chunk.obstacles) {
        if (obs.hit) continue;

        if (obs.type === 'snowball' && obs.rollChild) {
          obs.group.position.z += 2.6 * dt;
          obs.rollChild.rotation.x += 4.8 * dt;
        }

        if (obs.type === 'sea_kelp' && obs.swayChild) {
          obs.swayChild.rotation.z =
            Math.sin(this.elapsedTime * 2.8 + obs.group.position.z) * 0.14;
        }

        if (obs.type === 'falling_icicle' && obs.icicleCluster) {
          const worldZ = chunkZ + obs.group.position.z;
          const dropT = THREE.MathUtils.clamp((38 - Math.abs(worldZ)) / 20, 0, 1);
          obs.icicleCluster.position.y = THREE.MathUtils.lerp(3.1, 2.55, dropT);
        }

        const localX = obs.group.position.x;
        const localZ = obs.group.position.z;
        const obsWorldX = chunkX + localX * cosYaw + localZ * sinYaw;
        const obsWorldZ = chunkZ - localX * sinYaw + localZ * cosYaw;

        if (Math.abs(obsWorldZ) > 3.0) continue;

        const obsMinY = obs.group.position.y + obs.minY;
        const obsMaxY = obs.group.position.y + obs.maxY;
        const overlapX = Math.abs(this.currentX - obsWorldX) < pHalfW + obs.width * 0.42;
        const overlapZ = Math.abs(obsWorldZ) < pHalfD + obs.depth * 0.42;
        const overlapY = pMaxY > obsMinY + 0.08 && pMinY < obsMaxY - 0.08;

        if (overlapX && overlapZ && overlapY) {
          obs.hit = true;
          if (this.boostTimer > 0) {
            obs.group.visible = false;
            this.spawnBurst(obsWorldX, 0.8, 0, 'gold', 10);
          } else if (this.hasShield) {
            this.hasShield = false;
            obs.group.visible = false;
            this.spawnBurst(obsWorldX, 0.85, 0, 'cyan', 12);
            soundEngine.playShieldBreak();
            this.emitStats();
          } else if (obs.type === 'sea_kelp' && this.sharkActive) {
            this.kelpSlowTimer = 0.85;
            this.sharkDanger = Math.min(1, this.sharkDanger + 0.36);
            this.cameraShake = 0.34;
            this.spawnBurst(obsWorldX, this.posY + 0.6, 0, 'cyan', 8);
            soundEngine.playSharkWarning();
            if (this.sharkDanger >= 0.99) {
              this.triggerGameOver('sea_kelp');
              return;
            }
            this.emitStats();
          } else {
            this.triggerGameOver(obs.type);
            return;
          }
        }
      }

      // Collectibles (with smooth rotation, subtle sparkle, and collection animation)
      for (const col of chunk.collectibles) {
        if (col.collected) {
          if (col.collectAnim > 0) {
            col.collectAnim = Math.max(0, col.collectAnim - dt);
            const p = 1 - col.collectAnim / 0.2;
            col.group.position.y += dt * 2.4;
            col.group.rotation.y += dt * 10;
            col.group.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.55 - p * 0.45);
            if (col.collectAnim <= 0) {
              col.group.visible = false;
              col.group.scale.setScalar(1);
            }
          }
          continue;
        }

        col.group.rotation.y += dt * 2.8;
        if (col.sparkleGroup) {
          col.sparkleGroup.rotation.z += dt * 1.8;
          const pulse = 0.88 + Math.sin(this.elapsedTime * 5.0 + col.group.position.z) * 0.14;
          col.sparkleGroup.scale.setScalar(pulse);
        }
        const bobOffset = Math.sin(this.elapsedTime * 3.5 + col.group.position.z) * 0.09;

        const localX = col.group.position.x;
        const localZ = col.group.position.z;
        const worldX = chunkX + localX * cosYaw + localZ * sinYaw;
        const worldZ = chunkZ - localX * sinYaw + localZ * cosYaw;

        if (
          this.magnetTimer > 0 &&
          (col.type === 'fish' ||
            col.type === 'special_fish' ||
            col.type === 'feather' ||
            col.type === 'aurora_energy') &&
          worldZ > -14 &&
          worldZ < 2.2
        ) {
          _vec3.set(
            this.currentX - worldX,
            this.posY + 0.7 - col.group.position.y,
            0 - worldZ
          );
          const dist = _vec3.length();
          if (dist < 14) {
            const pull = Math.min(1, dt * (11 + activeSpeed * 0.25));
            col.group.position.x += _vec3.x * pull;
            col.group.position.y += _vec3.y * pull;
            col.group.position.z += _vec3.z * pull;
          }
        } else {
          col.group.position.y = col.baseY + bobOffset;
        }

        const curLocalX = col.group.position.x;
        const curLocalZ = col.group.position.z;
        const curWorldX = chunkX + curLocalX * cosYaw + curLocalZ * sinYaw;
        const curWorldZ = chunkZ - curLocalX * sinYaw + curLocalZ * cosYaw;
        const curY = col.group.position.y;

        if (
          Math.abs(curWorldX - this.currentX) < 0.98 &&
          Math.abs(curWorldZ) < 1.1 &&
          curY >= pMinY - 0.35 &&
          curY <= pMaxY + 0.65
        ) {
          col.collected = true;
          col.collectAnim = 0.2;
          this.applyCollectible(col.type, curWorldX, curY);
        }
      }
    }
  }

  private applyCollectible(type: CollectibleType, x: number, y: number): void {
    const mult = this.boostTimer > 0 || this.auroraDashRemaining > 0 ? 2 : 1;
    if (type === 'fish') {
      this.fishCount += 1;
      this.bonusScore += 25 * mult;
      if (this.sharkActive) {
        this.sharkDanger = Math.max(0.16, this.sharkDanger - 0.05);
      }
      this.spawnBurst(x, y, 0, 'gold', 6);
      soundEngine.playFish();
    } else if (type === 'special_fish') {
      this.fishCount += 2;
      this.bonusScore += 65 * mult;
      this.auroraEnergy = Math.min(100, this.auroraEnergy + 10);
      if (this.sharkActive) {
        this.sharkDanger = Math.max(0.16, this.sharkDanger - 0.12);
      }
      this.spawnBurst(x, y, 0, 'gold', 10);
      soundEngine.playSpecialFish();
    } else if (type === 'feather') {
      this.featherCount += 1;
      this.bonusScore += 120 * mult;
      this.spawnBurst(x, y, 0, 'gold', 10);
      soundEngine.playFeather();
    } else if (type === 'aurora_energy') {
      this.auroraEnergy = Math.min(100, this.auroraEnergy + 25);
      this.bonusScore += 45 * mult;
      this.spawnBurst(x, y, 0, 'cyan', 9);
      soundEngine.playAuroraCollect();
    } else if (type === 'magnet') {
      this.magnetTimer = 8.0;
      this.bonusScore += 50;
      soundEngine.playPowerUp();
    } else if (type === 'shield') {
      this.hasShield = true;
      this.bonusScore += 50;
      soundEngine.playPowerUp();
    } else if (type === 'boost') {
      this.boostTimer = 5.0;
      this.bonusScore += 80;
      soundEngine.playPowerUp();
    }
    this.emitStats();
  }

  private evaluateAchievements(finalDist: number): AchievementDef[] {
    const earned: string[] = [];
    if (finalDist >= 150) earned.push('first_steps');
    if (finalDist >= 350) earned.push('flock_guardian');
    if (this.adventureBranchTaken) earned.push('abyss_runner');
    if (this.blizzardSurvived) earned.push('storm_survivor');
    if (this.auroraVisited) earned.push('aurora_witness');
    if (this.fishCount >= 35) earned.push('fish_collector');

    const newlyUnlocked: AchievementDef[] = [];
    for (const id of earned) {
      if (!this.villageProgress.unlockedAchievements.includes(id)) {
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) newlyUnlocked.push(def);
      }
    }
    return newlyUnlocked;
  }

  private triggerGameOver(obstacleType: ObstacleType): void {
    const reasonMap: Record<ObstacleType, string> = {
      ice_block: 'Tumbled into an ice block',
      snowball: 'Rolled over by a giant snowball',
      cracked_ice: 'Fell into an icy chasm',
      frozen_tree: 'Bumped a snowy pine',
      falling_icicle: 'Clipped by low hanging icicles',
      river_ice_floe: 'Hit a jagged river ice floe',
      ice_arch: 'Clipped a low crystal ice arch',
      snow_drift_ramp: 'Crashed into a snow ridge mound',
      fallen_log: 'Tripped over a fallen forest log',
      coral_cluster: 'Bumped a bright ocean coral reef',
      sea_kelp: this.sharkActive
        ? 'Caught by the shark after tangling in kelp'
        : 'Tangled in dense sea kelp',
      underwater_rock: 'Struck a sunken seabed boulder',
      underwater_ice_spike: 'Clipped a submerged iceberg spire',
      boulder: 'Collided with a mountain boulder',
    };
    this.lastCrashReason = reasonMap[obstacleType];
    this.phase = 'gameover';
    this.crashTimer = 0;
    this.cameraShake = 0.65;
    this.spawnBurst(this.currentX, this.posY + 0.8, 0, 'snow', 14);
    soundEngine.playCrash();

    const finalScore = this.getCurrentScore();
    const finalDist = Math.floor(this.distance);
    if (finalScore > this.highScore) {
      this.highScore = finalScore;
      this.isNewBest = true;
      writeStoredInt(STORAGE_KEYS.HIGH_SCORE, finalScore);
    }
    if (finalDist > this.bestDistance) {
      this.bestDistance = finalDist;
      writeStoredInt(STORAGE_KEYS.BEST_DISTANCE, finalDist);
    }
    if (this.fishCount > this.bestFish) {
      this.bestFish = this.fishCount;
      writeStoredInt(STORAGE_KEYS.BEST_FISH, this.fishCount);
    }

    this.newlyUnlockedAchievements = this.evaluateAchievements(finalDist);
    this.lastAchievementBonusCoins = this.newlyUnlockedAchievements.reduce(
      (sum, a) => sum + a.rewardCoins,
      0
    );
    const updatedAchievements = [
      ...this.villageProgress.unlockedAchievements,
      ...this.newlyUnlockedAchievements.map((a) => a.id),
    ];
    this.villageProgress = {
      ...this.villageProgress,
      fishBank: this.villageProgress.fishBank + this.fishCount + this.lastAchievementBonusCoins,
      totalRescuedAllTime: this.villageProgress.totalRescuedAllTime + this.rescuedCount,
      totalRuns: this.villageProgress.totalRuns + 1,
      unlockedAchievements: updatedAchievements,
    };
    writeVillageProgress(this.villageProgress);
    this.onVillageUpdate({ ...this.villageProgress });

    this.emitStats();
    this.onPhaseChange('gameover');
  }

  private updateGameOver(dt: number): void {
    this.crashTimer += dt;
    const t = Math.min(this.crashTimer * 2.4, 1);
    this.penguinRig.bodyPivot.rotation.x = THREE.MathUtils.lerp(0, -1.2, t);
    this.penguinRig.bodyPivot.rotation.y = THREE.MathUtils.lerp(0, Math.PI * 0.9, t);
    this.penguinRig.bodyPivot.position.y = THREE.MathUtils.lerp(0.74, 0.45, t);
    this.penguinRig.leftFlipper.rotation.z = -1.15;
    this.penguinRig.rightFlipper.rotation.z = 1.15;

    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.2);
    }
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      this.currentX * 0.55,
      5,
      dt
    );
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 3.5, 5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 5.7, 5, dt);
    this.camera.lookAt(this.currentX * 0.35, 0.9, -2.5);
  }

  private updateSnowParticles(dt: number): void {
    const positions = this.snowPositions;
    const isBubbles = this.underwaterPhase === 'submerged' || this.underwaterBlend > 0.55;
    const fallRate = isBubbles ? -1.45 : 2.0;
    const forwardDrift =
      this.phase === 'playing'
        ? this.speed * (this.auroraDashRemaining > 0 ? 0.85 : 0.45)
        : 1.5;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += (this.windX + Math.sin(this.elapsedTime + i) * 0.45) * dt;
      positions[i + 1] -= (fallRate + (isBubbles ? -0.18 : 0.28) * (i % 5)) * dt;
      positions[i + 2] += forwardDrift * dt;

      if (positions[i] < -22) positions[i] += 44;
      if (positions[i] > 22) positions[i] -= 44;

      if (!isBubbles) {
        if (positions[i + 1] < 0.2) {
          positions[i + 1] = 18.5;
          positions[i] = (Math.random() - 0.5) * 44;
        }
      } else {
        if (positions[i + 1] > OCEAN_SURFACE_Y - 0.15 || positions[i + 1] < OCEAN_FLOOR_Y + 0.15) {
          positions[i + 1] = OCEAN_FLOOR_Y + 0.25 + Math.random() * 0.85;
          positions[i] = (Math.random() - 0.5) * 32;
        }
      }
      if (positions[i + 2] > 12) {
        positions[i + 2] = -52;
      }
    }
    this.snowParticles.geometry.attributes.position.needsUpdate = true;
  }

  private updateBurstParticles(dt: number): void {
    for (const p of this.burstPool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 6 * dt;
      p.mesh.rotation.y += 6 * dt;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(ratio);
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
  };

  private handleWebGLContextLost = (e: Event): void => {
    e.preventDefault();
    this.onContextLost(true);
  };

  private handleWebGLContextRestored = (): void => {
    this.onContextLost(false);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleWebGLContextLost);
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.handleWebGLContextRestored
    );

    for (const chunk of this.chunks) {
      this.clearChunkEntities(chunk);
      chunk.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh || (child as THREE.LineSegments).isLineSegments) {
          const geo = (child as THREE.Mesh).geometry;
          if (
            geo !== this.chunkTrackGeo &&
            geo !== this.chunkCurbGeo &&
            geo !== this.chunkEdgeShadowGeo &&
            geo !== this.chunkRiverGeo &&
            geo !== this.chunkHillGeo
          ) {
            geo.dispose();
          }
        }
      });
      this.worldTrackGroup.remove(chunk.group);
    }
    this.chunks = [];

    this.mountainGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh || (child as THREE.LineSegments).isLineSegments) {
        (child as THREE.Mesh).geometry.dispose();
      }
    });

    for (const cloud of this.clouds) {
      this.scene.remove(cloud.group);
      cloud.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry.dispose();
          if (!Array.isArray(mesh.material)) mesh.material.dispose();
        }
      });
    }
    this.clouds = [];

    this.gameoverChicks.forEach((c) => {
      c.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).geometry.dispose();
      });
    });

    this.villageDiorama.dispose();
    disposeObjectTree(this.sharkRig.group);
    this.disposePenguin();
    this.sharedAssets.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.envRT?.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
