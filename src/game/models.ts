import * as THREE from 'three';
import {
  CollectibleType,
  GearAccessoryId,
  HeadAccessoryId,
  LANE_WIDTH,
  ObstacleType,
  PENGUIN_SKINS,
  PenguinSkinId,
  ScarfAccessoryId,
  ScarfColor,
  TransitionLandmarkType,
  VillageItemId,
} from '../types/game';

export interface PenguinRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  torsoMesh: THREE.Mesh;
  bellyMesh: THREE.Mesh;
  tailMesh: THREE.Mesh;
  faceMesh: THREE.Mesh;
  beakMesh: THREE.Mesh;
  cheeks: THREE.Mesh[];
  scarfGroup: THREE.Group;
  scarfTailA: THREE.Mesh;
  scarfTailB: THREE.Mesh;
  leftFlipper: THREE.Group;
  rightFlipper: THREE.Group;
  leftFoot: THREE.Group;
  rightFoot: THREE.Group;
  shieldBubble: THREE.Mesh;
  contactShadow: THREE.Mesh;
  materials: PenguinMaterials;
  // Species-specific anatomical features
  emperorPatchGroup: THREE.Group;
  emperorBeakStripe: THREE.Mesh;
  kingPatchGroup: THREE.Group;
  gentooStripeGroup: THREE.Group;
  adelieEyeRingGroup: THREE.Group;
  rockhopperCrestGroup: THREE.Group;
  // Equipment anchors & accessory groups
  headAccessoryAnchor: THREE.Group;
  gearAnchor: THREE.Group;
  headAccessories: Record<Exclude<HeadAccessoryId, 'none'>, THREE.Group>;
  gearAccessories: Record<Exclude<GearAccessoryId, 'none'>, THREE.Group>;
  snowboardGroup: THREE.Group;
}

export interface PenguinMaterials {
  plumage: THREE.MeshStandardMaterial;
  belly: THREE.MeshStandardMaterial;
  beakAndFeet: THREE.MeshStandardMaterial;
  feet: THREE.MeshStandardMaterial;
  scarf: THREE.MeshStandardMaterial;
  scarfTrim: THREE.MeshStandardMaterial;
  eyeBlack: THREE.MeshStandardMaterial;
  eyeWhite: THREE.MeshBasicMaterial;
  cheek: THREE.MeshStandardMaterial;
  shield: THREE.MeshPhysicalMaterial;
}

const SCARF_COLOR_CONFIG: Record<ScarfAccessoryId, { main: number; trim: number; emissive: number }> = {
  scarf_crimson: { main: 0xdc4c4c, trim: 0xb93838, emissive: 0x000000 },
  scarf_mustard: { main: 0xeab308, trim: 0xc28e06, emissive: 0x000000 },
  scarf_glacier: { main: 0x22d3ee, trim: 0x0ea5e9, emissive: 0x083344 },
  scarf_aurora: { main: 0x34d399, trim: 0xa855f7, emissive: 0x0f5132 },
};

export function applyPenguinScarfColor(rig: PenguinRig, color: ScarfColor): void {
  const scarfId: ScarfAccessoryId = color === 'mustard' ? 'scarf_mustard' : 'scarf_crimson';
  applyPenguinScarfAccessory(rig, scarfId);
}

export function applyPenguinScarfAccessory(rig: PenguinRig, scarfId: ScarfAccessoryId): void {
  const cfg = SCARF_COLOR_CONFIG[scarfId] ?? SCARF_COLOR_CONFIG.scarf_crimson;
  rig.materials.scarf.color.setHex(cfg.main);
  rig.materials.scarf.emissive.setHex(cfg.emissive);
  rig.materials.scarf.emissiveIntensity = cfg.emissive > 0 ? 0.28 : 0;
  rig.materials.scarfTrim.color.setHex(cfg.trim);
  rig.materials.scarfTrim.emissive.setHex(cfg.emissive > 0 ? 0x581c87 : 0x000000);
  rig.materials.scarfTrim.emissiveIntensity = cfg.emissive > 0 ? 0.32 : 0;
}

interface SpeciesProportions {
  sx: number;
  sy: number;
  sz: number;
  headScale: [number, number, number];
  beakScale: [number, number, number];
  beakPos: [number, number, number];
  showFacePatch: boolean;
  showCheeks: boolean;
}

const SPECIES_PROPORTIONS: Record<PenguinSkinId, SpeciesProportions> = {
  classic: {
    sx: 1.0,
    sy: 1.0,
    sz: 1.0,
    headScale: [1.0, 1.0, 1.0],
    beakScale: [1.0, 1.0, 1.0],
    beakPos: [0, -0.035, -0.39],
    showFacePatch: true,
    showCheeks: true,
  },
  emperor: {
    sx: 1.15,
    sy: 1.14,
    sz: 1.15,
    headScale: [0.98, 0.96, 1.0],
    beakScale: [0.84, 0.72, 1.38],
    beakPos: [0, -0.04, -0.42],
    showFacePatch: false,
    showCheeks: false,
  },
  king: {
    sx: 0.9,
    sy: 1.24,
    sz: 0.92,
    headScale: [0.92, 1.04, 0.96],
    beakScale: [0.76, 0.64, 1.56],
    beakPos: [0, -0.045, -0.45],
    showFacePatch: false,
    showCheeks: false,
  },
  gentoo: {
    sx: 1.02,
    sy: 1.05,
    sz: 1.0,
    headScale: [1.0, 0.98, 1.0],
    beakScale: [1.02, 0.92, 1.14],
    beakPos: [0, -0.035, -0.41],
    showFacePatch: true,
    showCheeks: false,
  },
  adelie: {
    sx: 0.95,
    sy: 0.92,
    sz: 0.98,
    headScale: [0.98, 0.95, 1.0],
    beakScale: [0.94, 0.88, 0.84],
    beakPos: [0, -0.04, -0.37],
    showFacePatch: false,
    showCheeks: false,
  },
  rockhopper: {
    sx: 0.94,
    sy: 0.92,
    sz: 0.96,
    headScale: [0.98, 0.96, 0.98],
    beakScale: [1.02, 0.94, 0.92],
    beakPos: [0, -0.035, -0.38],
    showFacePatch: true,
    showCheeks: false,
  },
  little_blue: {
    sx: 0.82,
    sy: 0.78,
    sz: 0.84,
    headScale: [0.96, 0.94, 0.96],
    beakScale: [0.82, 0.76, 0.82],
    beakPos: [0, -0.04, -0.36],
    showFacePatch: true,
    showCheeks: true,
  },
};

export interface PenguinAppearanceOptions {
  skinId: PenguinSkinId;
  head?: HeadAccessoryId;
  scarf?: ScarfAccessoryId;
  gear?: GearAccessoryId;
}

export function applyPenguinAppearance(
  rig: PenguinRig,
  options: PenguinAppearanceOptions
): void {
  const skin = PENGUIN_SKINS.find((s) => s.id === options.skinId) ?? PENGUIN_SKINS[0];
  const props = SPECIES_PROPORTIONS[skin.id] ?? SPECIES_PROPORTIONS.classic;

  rig.materials.plumage.color.setHex(skin.plumageHex);
  rig.materials.belly.color.setHex(skin.bellyHex);
  rig.materials.beakAndFeet.color.setHex(skin.beakHex);
  rig.materials.feet.color.setHex(skin.feetHex);

  // Scarf color comes from equipped scarf accessory
  applyPenguinScarfAccessory(rig, options.scarf ?? 'scarf_crimson');

  // Anatomical body scaling while keeping feet anchored at y = -0.58 inside bodyPivot
  const dy = props.sy - 1;
  rig.torsoMesh.scale.set(props.sx, props.sy, props.sz);
  rig.torsoMesh.position.set(0, dy * 0.42, 0);

  rig.bellyMesh.scale.set(props.sx, props.sy, props.sz);
  rig.bellyMesh.position.set(0, -0.04 + dy * 0.42, -0.18 * props.sz);

  rig.tailMesh.position.set(0, -0.34 + dy * 0.2, 0.42 * props.sz);

  rig.headGroup.position.set(0, 0.54 + dy * 0.86, -0.02);
  rig.headGroup.scale.set(
    props.headScale[0] * (0.92 + props.sx * 0.08),
    props.headScale[1] * (0.94 + props.sy * 0.06),
    props.headScale[2] * (0.92 + props.sz * 0.08)
  );

  rig.faceMesh.visible = props.showFacePatch;
  rig.cheeks.forEach((c) => {
    c.visible = props.showCheeks;
  });

  rig.beakMesh.scale.set(...props.beakScale);
  rig.beakMesh.position.set(...props.beakPos);

  rig.scarfGroup.position.set(0, 0.34 + dy * 0.72, 0);
  rig.scarfGroup.scale.set(props.sx * 0.98, 1.0, props.sz * 0.98);

  rig.leftFlipper.position.set(-0.46 * props.sx, 0.2 + dy * 0.46, 0);
  rig.leftFlipper.scale.set(1, 0.94 + props.sy * 0.06, 1);
  rig.rightFlipper.position.set(0.46 * props.sx, 0.2 + dy * 0.46, 0);
  rig.rightFlipper.scale.set(1, 0.94 + props.sy * 0.06, 1);

  rig.leftFoot.position.set(-0.19 * props.sx, -0.58, 0.02);
  rig.rightFoot.position.set(0.19 * props.sx, -0.58, 0.02);
  const footScale = skin.id === 'little_blue' ? 0.84 : skin.id === 'emperor' ? 1.12 : 1.0;
  rig.leftFoot.scale.setScalar(footScale);
  rig.rightFoot.scale.setScalar(footScale);

  // Species-exclusive anatomy
  rig.emperorPatchGroup.visible = skin.id === 'emperor';
  rig.emperorBeakStripe.visible = skin.id === 'emperor';
  rig.kingPatchGroup.visible = skin.id === 'king';
  rig.gentooStripeGroup.visible = skin.id === 'gentoo';
  rig.adelieEyeRingGroup.visible = skin.id === 'adelie';
  rig.rockhopperCrestGroup.visible = skin.id === 'rockhopper';

  // Head & Body Gear Accessories + per-species fit tuning
  const headId = options.head ?? 'none';
  const gearId = options.gear ?? 'none';

  // Slightly lift head hats on Rockhopper so yellow eyebrow crests still peek cleanly
  rig.headAccessoryAnchor.position.set(0, skin.id === 'rockhopper' ? 0.03 : 0, 0);
  (Object.keys(rig.headAccessories) as Array<Exclude<HeadAccessoryId, 'none'>>).forEach((key) => {
    rig.headAccessories[key].visible = key === headId;
  });

  rig.gearAnchor.position.set(0, dy * 0.42, 0);
  rig.gearAnchor.scale.set(props.sx, props.sy, props.sz);
  (Object.keys(rig.gearAccessories) as Array<Exclude<GearAccessoryId, 'none'>>).forEach((key) => {
    rig.gearAccessories[key].visible = key === gearId;
  });
}

export function applyPenguinSkin(
  rig: PenguinRig,
  skinId: PenguinSkinId,
  scarfColor: ScarfColor = 'red'
): void {
  applyPenguinAppearance(rig, {
    skinId,
    scarf: scarfColor === 'mustard' ? 'scarf_mustard' : 'scarf_crimson',
  });
}

export function createPenguin(shadowTexture: THREE.Texture): {
  rig: PenguinRig;
  dispose: () => void;
} {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.74;
  root.add(bodyPivot);

  const mats: PenguinMaterials = {
    plumage: new THREE.MeshStandardMaterial({
      color: 0x263445,
      roughness: 0.68,
      metalness: 0.03,
    }),
    belly: new THREE.MeshStandardMaterial({
      color: 0xf9fbfd,
      roughness: 0.84,
      metalness: 0.0,
    }),
    beakAndFeet: new THREE.MeshStandardMaterial({
      color: 0xf59247,
      roughness: 0.45,
      metalness: 0.02,
    }),
    feet: new THREE.MeshStandardMaterial({
      color: 0xf59247,
      roughness: 0.48,
      metalness: 0.02,
    }),
    scarf: new THREE.MeshStandardMaterial({
      color: SCARF_COLOR_CONFIG.scarf_crimson.main,
      roughness: 0.86,
      metalness: 0.0,
    }),
    scarfTrim: new THREE.MeshStandardMaterial({
      color: SCARF_COLOR_CONFIG.scarf_crimson.trim,
      roughness: 0.82,
      metalness: 0.04,
    }),
    eyeBlack: new THREE.MeshStandardMaterial({
      color: 0x131922,
      roughness: 0.14,
      metalness: 0.1,
    }),
    eyeWhite: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    cheek: new THREE.MeshStandardMaterial({
      color: 0xf8a6b6,
      roughness: 0.84,
      metalness: 0.0,
    }),
    shield: new THREE.MeshPhysicalMaterial({
      color: 0x5ee6fa,
      emissive: 0x1e8bb0,
      emissiveIntensity: 0.2,
      roughness: 0.15,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  };

  const geos: THREE.BufferGeometry[] = [];
  const extraMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    extraMats.push(m);
    return m;
  };

  // 1. Torso
  const torsoGeo = trackGeo(new THREE.SphereGeometry(0.49, 24, 18));
  torsoGeo.scale(1.04, 1.18, 0.96);
  const torsoMesh = new THREE.Mesh(torsoGeo, mats.plumage);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyPivot.add(torsoMesh);

  // 2. Belly patch
  const bellyGeo = trackGeo(new THREE.SphereGeometry(0.44, 22, 16));
  bellyGeo.scale(0.86, 1.05, 0.68);
  const bellyMesh = new THREE.Mesh(bellyGeo, mats.belly);
  bellyMesh.position.set(0, -0.04, -0.18);
  bellyMesh.receiveShadow = true;
  bodyPivot.add(bellyMesh);

  // 3. Tail tuft
  const tailGeo = trackGeo(new THREE.SphereGeometry(0.16, 14, 12));
  tailGeo.scale(1.0, 0.8, 1.35);
  const tailMesh = new THREE.Mesh(tailGeo, mats.plumage);
  tailMesh.position.set(0, -0.34, 0.42);
  tailMesh.rotation.x = 0.35;
  tailMesh.castShadow = true;
  bodyPivot.add(tailMesh);

  // 4. Expressive Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.54, -0.02);
  bodyPivot.add(headGroup);

  const headGeo = trackGeo(new THREE.SphereGeometry(0.38, 24, 18));
  headGeo.scale(1.05, 0.96, 0.98);
  const head = new THREE.Mesh(headGeo, mats.plumage);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  const faceGeo = trackGeo(new THREE.SphereGeometry(0.31, 20, 16));
  faceGeo.scale(0.9, 0.82, 0.58);
  const faceMesh = new THREE.Mesh(faceGeo, mats.belly);
  faceMesh.position.set(0, -0.04, -0.18);
  headGroup.add(faceMesh);

  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.066, 14, 12));
  const catchGeoMain = trackGeo(new THREE.SphereGeometry(0.023, 10, 10));
  const catchGeoSub = trackGeo(new THREE.SphereGeometry(0.011, 8, 8));
  const cheekGeo = trackGeo(new THREE.SphereGeometry(0.058, 12, 10));
  cheekGeo.scale(1.25, 0.78, 0.45);
  const cheeks: THREE.Mesh[] = [];

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, mats.eyeBlack);
    eye.position.set(side * 0.155, 0.05, -0.305);
    headGroup.add(eye);

    const catchMain = new THREE.Mesh(catchGeoMain, mats.eyeWhite);
    catchMain.position.set(side * 0.168, 0.074, -0.362);
    headGroup.add(catchMain);

    const catchSub = new THREE.Mesh(catchGeoSub, mats.eyeWhite);
    catchSub.position.set(side * 0.142, 0.035, -0.364);
    headGroup.add(catchSub);

    const cheek = new THREE.Mesh(cheekGeo, mats.cheek);
    cheek.position.set(side * 0.225, -0.045, -0.27);
    headGroup.add(cheek);
    cheeks.push(cheek);
  }

  const beakGeo = trackGeo(new THREE.SphereGeometry(0.11, 16, 12));
  beakGeo.scale(1.1, 0.72, 1.55);
  const beakMesh = new THREE.Mesh(beakGeo, mats.beakAndFeet);
  beakMesh.position.set(0, -0.035, -0.39);
  beakMesh.castShadow = true;
  headGroup.add(beakMesh);

  // --- Species-Specific Anatomical Features ---
  // Emperor: Golden-yellow auricular ear & neck gradient patches + pink-orange mandible accent
  const emperorGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbb03b, roughness: 0.62, metalness: 0.02 })
  );
  const emperorCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.74, metalness: 0.0 })
  );
  const emperorPinkStripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf47260, roughness: 0.42, metalness: 0.04 })
  );
  const emperorPatchGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const earPatch = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 14, 12)),
      emperorGoldMat
    );
    earPatch.scale.set(0.42, 1.35, 1.05);
    earPatch.position.set(side * 0.34, -0.08, -0.09);
    earPatch.rotation.z = side * -0.22;
    emperorPatchGroup.add(earPatch);

    const neckGlow = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 12, 10)),
      emperorCreamMat
    );
    neckGlow.scale.set(0.65, 1.1, 0.72);
    neckGlow.position.set(side * 0.22, -0.24, -0.2);
    emperorPatchGroup.add(neckGlow);
  }
  emperorPatchGroup.visible = false;
  headGroup.add(emperorPatchGroup);

  const emperorBeakStripe = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.055, 12, 10)),
    emperorPinkStripeMat
  );
  emperorBeakStripe.scale.set(0.85, 0.38, 1.85);
  emperorBeakStripe.position.set(0, -0.065, -0.45);
  emperorBeakStripe.visible = false;
  headGroup.add(emperorBeakStripe);

  // King: Vivid teardrop orange ear-to-chest crest patches + curved beak accent
  const kingOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.56, metalness: 0.02 })
  );
  const kingPatchGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const earSpoon = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.145, 14, 12)),
      kingOrangeMat
    );
    earSpoon.scale.set(0.45, 1.48, 0.92);
    earSpoon.position.set(side * 0.33, -0.06, -0.07);
    earSpoon.rotation.z = side * -0.28;
    kingPatchGroup.add(earSpoon);

    const bibFlare = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 12, 10)),
      kingOrangeMat
    );
    bibFlare.scale.set(0.85, 0.9, 0.58);
    bibFlare.position.set(side * 0.14, -0.25, -0.24);
    kingPatchGroup.add(bibFlare);
  }
  const kingBeakAccent = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.05, 10, 8)),
    kingOrangeMat
  );
  kingBeakAccent.scale.set(0.88, 0.42, 1.65);
  kingBeakAccent.position.set(0, -0.068, -0.45);
  kingPatchGroup.add(kingBeakAccent);
  kingPatchGroup.visible = false;
  headGroup.add(kingPatchGroup);

  // Gentoo: Signature bright white headband stripe across the crown from eye to eye
  const gentooStripeGroup = new THREE.Group();
  const crownBandGeo = trackGeo(new THREE.TorusGeometry(0.35, 0.068, 10, 22, Math.PI * 1.05));
  const crownBand = new THREE.Mesh(crownBandGeo, mats.belly);
  crownBand.position.set(0, 0.04, -0.04);
  crownBand.rotation.z = -0.025;
  crownBand.rotation.x = 0.24;
  gentooStripeGroup.add(crownBand);
  for (const side of [-1, 1]) {
    const flare = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 8)), mats.belly);
    flare.scale.set(0.65, 1.15, 1.1);
    flare.position.set(side * 0.25, 0.14, -0.21);
    gentooStripeGroup.add(flare);
  }
  gentooStripeGroup.visible = false;
  headGroup.add(gentooStripeGroup);

  // Adélie: Crisp white orbital eye rings around black head
  const adelieEyeRingGroup = new THREE.Group();
  const ringGeo = trackGeo(new THREE.TorusGeometry(0.078, 0.022, 8, 18));
  for (const side of [-1, 1]) {
    const eyeRing = new THREE.Mesh(ringGeo, mats.eyeWhite);
    eyeRing.position.set(side * 0.155, 0.05, -0.342);
    eyeRing.rotation.y = side * 0.22;
    adelieEyeRingGroup.add(eyeRing);
  }
  adelieEyeRingGroup.visible = false;
  headGroup.add(adelieEyeRingGroup);

  // Rockhopper: Spiky golden-yellow eyebrow crests + dark head crest tuft
  const crestGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48, metalness: 0.04 })
  );
  const rockhopperCrestGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const feather = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.042 - i * 0.005, 0.26 + i * 0.04, 7)),
        crestGoldMat
      );
      feather.position.set(side * (0.21 + i * 0.055), 0.19 + i * 0.035, -0.18 + i * 0.11);
      feather.rotation.z = -side * (0.78 + i * 0.18);
      feather.rotation.x = -0.35 - i * 0.14;
      rockhopperCrestGroup.add(feather);
    }
  }
  for (let t = -1; t <= 1; t++) {
    const spike = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.052, 0.2, 6)), mats.plumage);
    spike.position.set(t * 0.07, 0.37, 0.02 - Math.abs(t) * 0.04);
    spike.rotation.z = -t * 0.24;
    spike.rotation.x = -0.25;
    rockhopperCrestGroup.add(spike);
  }
  rockhopperCrestGroup.visible = false;
  headGroup.add(rockhopperCrestGroup);

  // 5. Cozy Winter Scarf (grouped so it moves cleanly with neck height)
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 0.34, 0);
  bodyPivot.add(scarfGroup);

  const scarfRingGeo = trackGeo(new THREE.TorusGeometry(0.34, 0.088, 14, 26));
  const scarfRing = new THREE.Mesh(scarfRingGeo, mats.scarf);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 0, -0.01);
  scarfRing.castShadow = true;
  scarfGroup.add(scarfRing);

  const scarfKnotGeo = trackGeo(new THREE.SphereGeometry(0.095, 14, 12));
  scarfKnotGeo.scale(1.15, 0.95, 0.9);
  const scarfKnot = new THREE.Mesh(scarfKnotGeo, mats.scarfTrim);
  scarfKnot.position.set(0.14, -0.01, 0.28);
  scarfGroup.add(scarfKnot);

  const scarfTailGeo = trackGeo(new THREE.CapsuleGeometry(0.046, 0.34, 6, 12));
  scarfTailGeo.rotateX(Math.PI / 2);
  scarfTailGeo.translate(0, 0, 0.19);
  const scarfTailA = new THREE.Mesh(scarfTailGeo, mats.scarf);
  scarfTailA.position.set(0.16, 0, 0.22);
  scarfTailA.rotation.set(-0.22, 0.26, 0);
  scarfTailA.castShadow = true;
  scarfGroup.add(scarfTailA);

  const scarfTailB = new THREE.Mesh(scarfTailGeo, mats.scarfTrim);
  scarfTailB.scale.set(0.88, 0.9, 0.78);
  scarfTailB.position.set(0.07, -0.03, 0.24);
  scarfTailB.rotation.set(-0.34, -0.08, 0);
  scarfTailB.castShadow = true;
  scarfGroup.add(scarfTailB);

  // 6. Flippers
  const flipperGeo = trackGeo(new THREE.SphereGeometry(0.15, 16, 12));
  flipperGeo.scale(0.45, 1.85, 0.88);
  flipperGeo.translate(0, -0.22, 0);

  const leftFlipper = new THREE.Group();
  leftFlipper.position.set(-0.46, 0.2, 0);
  const leftFlipperMesh = new THREE.Mesh(flipperGeo, mats.plumage);
  leftFlipperMesh.castShadow = true;
  leftFlipper.add(leftFlipperMesh);
  leftFlipper.rotation.z = -0.28;
  bodyPivot.add(leftFlipper);

  const rightFlipper = new THREE.Group();
  rightFlipper.position.set(0.46, 0.2, 0);
  const rightFlipperMesh = new THREE.Mesh(flipperGeo, mats.plumage);
  rightFlipperMesh.castShadow = true;
  rightFlipper.add(rightFlipperMesh);
  rightFlipper.rotation.z = 0.28;
  bodyPivot.add(rightFlipper);

  // 7. Rounded Feet
  const footGeo = trackGeo(new THREE.SphereGeometry(0.12, 14, 10));
  footGeo.scale(0.92, 0.48, 1.35);
  footGeo.translate(0, -0.1, -0.05);

  const leftFoot = new THREE.Group();
  leftFoot.position.set(-0.19, -0.58, 0.02);
  const leftFootMesh = new THREE.Mesh(footGeo, mats.feet);
  leftFootMesh.castShadow = true;
  leftFoot.add(leftFootMesh);
  bodyPivot.add(leftFoot);

  const rightFoot = new THREE.Group();
  rightFoot.position.set(0.19, -0.58, 0.02);
  const rightFootMesh = new THREE.Mesh(footGeo, mats.feet);
  rightFootMesh.castShadow = true;
  rightFoot.add(rightFootMesh);
  bodyPivot.add(rightFoot);

  // --- Equipment: Head Accessories (parented to headGroup via headAccessoryAnchor) ---
  const headAccessoryAnchor = new THREE.Group();
  headGroup.add(headAccessoryAnchor);

  const capBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x22a6e0, roughness: 0.82, metalness: 0.02 })
  );
  const capPomMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.0 })
  );
  const hatLeatherMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9c6638, roughness: 0.72, metalness: 0.05 })
  );
  const hatFurMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe9dfd3, roughness: 0.92, metalness: 0.0 })
  );
  const hatBandMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68, metalness: 0.08 })
  );
  const goggleFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.45, metalness: 0.3 })
  );
  const goggleLensMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7ae3f7,
      emissive: 0x0e7490,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 0.95,
      transparent: true,
      opacity: 0.88,
    })
  );
  const headbandMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.78, metalness: 0.04 })
  );
  const crystalGemMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.52,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
    })
  );

  // 1) Winter Cap
  const winterCapGroup = new THREE.Group();
  const capDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.365, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    capBlueMat
  );
  capDome.position.set(0, 0.12, 0.02);
  capDome.rotation.x = 0.16;
  capDome.castShadow = true;
  winterCapGroup.add(capDome);
  const capCuff = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.355, 0.068, 10, 24)), capPomMat);
  capCuff.rotation.x = Math.PI / 2 + 0.16;
  capCuff.position.set(0, 0.14, 0.01);
  winterCapGroup.add(capCuff);
  const capPom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 14, 12)), capPomMat);
  capPom.position.set(0, 0.49, 0.1);
  capPom.castShadow = true;
  winterCapGroup.add(capPom);
  winterCapGroup.visible = false;
  headAccessoryAnchor.add(winterCapGroup);

  // 2) Polar Explorer Hat
  const explorerHatGroup = new THREE.Group();
  const hatCrown = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 0.24, 16)),
    hatLeatherMat
  );
  hatCrown.position.set(0, 0.33, 0.02);
  hatCrown.castShadow = true;
  explorerHatGroup.add(hatCrown);
  const hatBrim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.5, 0.52, 0.045, 20)),
    hatLeatherMat
  );
  hatBrim.position.set(0, 0.22, 0.01);
  hatBrim.rotation.x = 0.06;
  hatBrim.castShadow = true;
  explorerHatGroup.add(hatBrim);
  const hatBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.348, 0.348, 0.06, 16)),
    hatBandMat
  );
  hatBand.position.set(0, 0.26, 0.02);
  explorerHatGroup.add(hatBand);
  for (const side of [-1, 1]) {
    const earFlap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 12, 10)), hatFurMat);
    earFlap.scale.set(0.45, 1.35, 0.85);
    earFlap.position.set(side * 0.36, 0.1, 0.04);
    explorerHatGroup.add(earFlap);
  }
  explorerHatGroup.visible = false;
  headAccessoryAnchor.add(explorerHatGroup);

  // 3) Glacier Aviator Goggles
  const gogglesGroup = new THREE.Group();
  const strap = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.375, 0.032, 8, 24)), goggleFrameMat);
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, 0.13, 0);
  gogglesGroup.add(strap);
  const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.03, 0.04)), goggleFrameMat);
  bridge.position.set(0, 0.13, -0.35);
  gogglesGroup.add(bridge);
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.088, 0.018, 8, 16)),
      goggleFrameMat
    );
    rim.position.set(side * 0.13, 0.13, -0.35);
    rim.rotation.y = side * -0.18;
    gogglesGroup.add(rim);
    const lens = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14)),
      goggleLensMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.rotation.z = side * 0.18;
    lens.position.set(side * 0.13, 0.13, -0.35);
    gogglesGroup.add(lens);
  }
  gogglesGroup.visible = false;
  headAccessoryAnchor.add(gogglesGroup);

  // 4) Aurora Headband
  const headbandGroup = new THREE.Group();
  const bandMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.365, 0.055, 10, 24)),
    headbandMat
  );
  bandMesh.rotation.x = Math.PI / 2 + 0.12;
  bandMesh.position.set(0, 0.15, 0);
  headbandGroup.add(bandMesh);
  const bandGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.075, 0)), crystalGemMat);
  bandGem.scale.set(0.85, 1.15, 0.55);
  bandGem.position.set(0.24, 0.18, -0.28);
  headbandGroup.add(bandGem);
  headbandGroup.visible = false;
  headAccessoryAnchor.add(headbandGroup);

  // --- Equipment: Body Accessories (parented to bodyPivot via gearAnchor) ---
  const gearAnchor = new THREE.Group();
  bodyPivot.add(gearAnchor);

  const canvasPackMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb97441, roughness: 0.76, metalness: 0.04 })
  );
  const packTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.82, metalness: 0.05 })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4c752, roughness: 0.3, metalness: 0.65 })
  );
  const parkaMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f6e8c, roughness: 0.72, metalness: 0.04 })
  );
  const crystalPackMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x264b6e, roughness: 0.48, metalness: 0.18 })
  );

  // 1) Adventure Backpack
  const backpackGroup = new THREE.Group();
  const packMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.5, 0.28)), canvasPackMat);
  packMain.position.set(0, 0.02, 0.45);
  packMain.castShadow = true;
  backpackGroup.add(packMain);
  const packFlap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.14, 0.3)), packTrimMat);
  packFlap.position.set(0, 0.22, 0.46);
  backpackGroup.add(packFlap);
  const packBedroll = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 12)),
    hatFurMat
  );
  packBedroll.rotation.z = Math.PI / 2;
  packBedroll.position.set(0, 0.33, 0.45);
  backpackGroup.add(packBedroll);
  const packBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, 0.05)), brassMat);
  packBuckle.position.set(0, 0.12, 0.61);
  backpackGroup.add(packBuckle);
  for (const side of [-1, 1]) {
    const strapLoop = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.032, 8, 16)),
      packTrimMat
    );
    strapLoop.rotation.y = Math.PI / 2;
    strapLoop.position.set(side * 0.22, 0.1, 0.22);
    backpackGroup.add(strapLoop);
  }
  backpackGroup.visible = false;
  gearAnchor.add(backpackGroup);

  // 2) Explorer Parka Vest Outfit
  const outfitGroup = new THREE.Group();
  const vestShell = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(0.39, 0.51, 0.66, 20, 1, true, Math.PI * 0.18, Math.PI * 1.64)
    ),
    parkaMat
  );
  vestShell.rotation.y = Math.PI;
  vestShell.position.set(0, -0.04, 0);
  vestShell.castShadow = true;
  outfitGroup.add(vestShell);
  const furCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.38, 0.072, 10, 22)), hatFurMat);
  furCollar.rotation.x = Math.PI / 2;
  furCollar.position.set(0, 0.28, 0.01);
  outfitGroup.add(furCollar);
  const belt = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.495, 0.042, 8, 22)), packTrimMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.set(0, -0.22, 0);
  outfitGroup.add(belt);
  const beltBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.1, 0.06)), brassMat);
  beltBuckle.position.set(0, -0.22, -0.5);
  outfitGroup.add(beltBuckle);
  outfitGroup.visible = false;
  gearAnchor.add(outfitGroup);

  // 3) Crystal Lantern Pack
  const crystalPackGroup = new THREE.Group();
  const cFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.48, 0.22)), crystalPackMat);
  cFrame.position.set(0, 0.02, 0.44);
  cFrame.castShadow = true;
  crystalPackGroup.add(cFrame);
  const cShard = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.19, 0)), crystalGemMat);
  cShard.scale.set(0.85, 1.4, 0.85);
  cShard.position.set(0, 0.12, 0.56);
  crystalPackGroup.add(cShard);
  for (const side of [-1, 1]) {
    const sideShard = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.24, 5)), crystalGemMat);
    sideShard.position.set(side * 0.17, 0.26, 0.5);
    sideShard.rotation.z = -side * 0.35;
    crystalPackGroup.add(sideShard);
    const strapLoop = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.03, 8, 16)),
      crystalPackMat
    );
    strapLoop.rotation.y = Math.PI / 2;
    strapLoop.position.set(side * 0.22, 0.1, 0.22);
    crystalPackGroup.add(strapLoop);
  }
  crystalPackGroup.visible = false;
  gearAnchor.add(crystalPackGroup);

  const shieldGeo = trackGeo(new THREE.SphereGeometry(0.95, 20, 16));
  const shieldBubble = new THREE.Mesh(shieldGeo, mats.shield);
  shieldBubble.position.set(0, 0.78, 0);
  shieldBubble.visible = false;
  root.add(shieldBubble);

  // Cute stylized storybook snowboard for Mountain Downhill zone
  const snowboardGroup = new THREE.Group();
  snowboardGroup.position.set(0, 0.055, 0);
  const boardDeckMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e88b8, roughness: 0.24, metalness: 0.14 })
  );
  const boardTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59247, roughness: 0.42, metalness: 0.08 })
  );
  const boardShape = createRoundedRectShape(0.46, 1.55, 0.21);
  const boardGeo = trackGeo(
    new THREE.ExtrudeGeometry(boardShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );
  boardGeo.rotateX(Math.PI / 2);
  boardGeo.center();
  const boardMesh = new THREE.Mesh(boardGeo, boardDeckMat);
  boardMesh.castShadow = true;
  snowboardGroup.add(boardMesh);

  const stripeGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.075, 1.18));
  const stripeMesh = new THREE.Mesh(stripeGeo, boardTrimMat);
  snowboardGroup.add(stripeMesh);
  snowboardGroup.visible = false;
  root.add(snowboardGroup);

  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.5, 1.5));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    rig: {
      root,
      bodyPivot,
      headGroup,
      torsoMesh,
      bellyMesh,
      tailMesh,
      faceMesh,
      beakMesh,
      cheeks,
      scarfGroup,
      scarfTailA,
      scarfTailB,
      leftFlipper,
      rightFlipper,
      leftFoot,
      rightFoot,
      shieldBubble,
      contactShadow,
      materials: mats,
      emperorPatchGroup,
      emperorBeakStripe,
      kingPatchGroup,
      gentooStripeGroup,
      adelieEyeRingGroup,
      rockhopperCrestGroup,
      headAccessoryAnchor,
      gearAnchor,
      headAccessories: {
        winter_cap: winterCapGroup,
        explorer_hat: explorerHatGroup,
        goggles: gogglesGroup,
        headband: headbandGroup,
      },
      gearAccessories: {
        adventure_backpack: backpackGroup,
        explorer_outfit: outfitGroup,
        crystal_pack: crystalPackGroup,
      },
      snowboardGroup,
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      extraMats.forEach((m) => m.dispose());
    },
  };
}

export interface SharedAssets {
  iceCrystalMat: THREE.MeshPhysicalMaterial;
  iceOutlineMat: THREE.LineBasicMaterial;
  icicleMat: THREE.MeshPhysicalMaterial;
  iceFrostMat: THREE.MeshStandardMaterial;
  snowMat: THREE.MeshStandardMaterial;
  snowShadowMat: THREE.MeshStandardMaterial;
  darkIceMat: THREE.MeshStandardMaterial;
  rockSlateMat: THREE.MeshStandardMaterial;
  rockDarkMat: THREE.MeshStandardMaterial;
  chasmMat: THREE.MeshBasicMaterial;
  trunkMat: THREE.MeshStandardMaterial;
  pineMat: THREE.MeshStandardMaterial;
  pineDeepMat: THREE.MeshStandardMaterial;
  fishMat: THREE.MeshStandardMaterial;
  fishFinMat: THREE.MeshStandardMaterial;
  fishEyeMat: THREE.MeshBasicMaterial;
  sparkleMat: THREE.MeshBasicMaterial;
  featherMat: THREE.MeshStandardMaterial;
  magnetRedMat: THREE.MeshStandardMaterial;
  magnetSilverMat: THREE.MeshStandardMaterial;
  shieldIconMat: THREE.MeshPhysicalMaterial;
  boostIconMat: THREE.MeshStandardMaterial;
  warningMat: THREE.MeshBasicMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  auroraCrystalMat: THREE.MeshPhysicalMaterial;
  auroraVioletMat: THREE.MeshPhysicalMaterial;
  coralPinkMat: THREE.MeshStandardMaterial;
  coralOrangeMat: THREE.MeshStandardMaterial;
  coralVioletMat: THREE.MeshStandardMaterial;
  kelpGreenMat: THREE.MeshStandardMaterial;
  oceanSurfaceMat: THREE.MeshBasicMaterial;
  sharkBodyMat: THREE.MeshStandardMaterial;
  sharkBellyMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSharedAssets(shadowTexture: THREE.Texture): SharedAssets {
  // Transparent turquoise-blue reflective ice blocks
  const iceCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x22c3de,
    emissive: 0x0b526d,
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.84,
  });
  const iceOutlineMat = new THREE.LineBasicMaterial({
    color: 0x0b4263,
    transparent: true,
    opacity: 0.82,
  });
  // Translucent cyan pointed icicles with crisp reflection
  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ce8fb,
    emissive: 0x157293,
    emissiveIntensity: 0.16,
    roughness: 0.1,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.85,
  });
  const iceFrostMat = new THREE.MeshStandardMaterial({
    color: 0x8ad8f0,
    roughness: 0.34,
    metalness: 0.04,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    roughness: 0.82,
    metalness: 0.0,
  });
  const snowShadowMat = new THREE.MeshStandardMaterial({
    color: 0x90bad9,
    roughness: 0.86,
    metalness: 0.0,
  });
  const darkIceMat = new THREE.MeshStandardMaterial({
    color: 0x1a5f82,
    roughness: 0.32,
    metalness: 0.08,
  });
  const rockSlateMat = new THREE.MeshStandardMaterial({
    color: 0x415b76,
    roughness: 0.88,
    metalness: 0.04,
    flatShading: true,
  });
  const rockDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2d4259,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const chasmMat = new THREE.MeshBasicMaterial({
    color: 0x10354d,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c4132,
    roughness: 0.9,
    metalness: 0.0,
  });
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x255c47,
    roughness: 0.82,
    metalness: 0.02,
  });
  const pineDeepMat = new THREE.MeshStandardMaterial({
    color: 0x1c4738,
    roughness: 0.84,
    metalness: 0.02,
  });
  // Metallic golden-orange collectible fish
  const fishMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.24,
    roughness: 0.16,
    metalness: 0.86,
    envMapIntensity: 1.4,
  });
  const fishFinMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 0.18,
    roughness: 0.22,
    metalness: 0.78,
    envMapIntensity: 1.3,
  });
  const fishEyeMat = new THREE.MeshBasicMaterial({
    color: 0x1a202c,
  });
  const sparkleMat = new THREE.MeshBasicMaterial({
    color: 0xfff5b8,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const featherMat = new THREE.MeshStandardMaterial({
    color: 0xf4c752,
    emissive: 0xd9a738,
    emissiveIntensity: 0.2,
    roughness: 0.28,
    metalness: 0.45,
  });
  const magnetRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc4c4c,
    roughness: 0.45,
    metalness: 0.12,
  });
  const magnetSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf5,
    roughness: 0.3,
    metalness: 0.4,
  });
  const shieldIconMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ce8fb,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  const boostIconMat = new THREE.MeshStandardMaterial({
    color: 0xf8d568,
    roughness: 0.25,
    metalness: 0.35,
  });
  const warningMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.62,
  });
  const auroraCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.48,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    envMapIntensity: 1.5,
  });
  const auroraVioletMat = new THREE.MeshPhysicalMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.36,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.85,
  });

  const coralPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf4607a,
    roughness: 0.56,
    metalness: 0.02,
  });
  const coralOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf58442,
    roughness: 0.54,
    metalness: 0.02,
  });
  const coralVioletMat = new THREE.MeshStandardMaterial({
    color: 0xa96bf2,
    roughness: 0.58,
    metalness: 0.02,
  });
  const kelpGreenMat = new THREE.MeshStandardMaterial({
    color: 0x1b8a6b,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const oceanSurfaceMat = new THREE.MeshBasicMaterial({
    color: 0x5be0fa,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sharkBodyMat = new THREE.MeshStandardMaterial({
    color: 0x33658a,
    roughness: 0.44,
    metalness: 0.08,
  });
  const sharkBellyMat = new THREE.MeshStandardMaterial({
    color: 0xeef7fc,
    roughness: 0.62,
    metalness: 0.02,
  });

  const allMats: THREE.Material[] = [
    iceCrystalMat,
    iceOutlineMat,
    icicleMat,
    iceFrostMat,
    snowMat,
    snowShadowMat,
    darkIceMat,
    rockSlateMat,
    rockDarkMat,
    chasmMat,
    trunkMat,
    pineMat,
    pineDeepMat,
    fishMat,
    fishFinMat,
    fishEyeMat,
    sparkleMat,
    featherMat,
    magnetRedMat,
    magnetSilverMat,
    shieldIconMat,
    boostIconMat,
    warningMat,
    shadowMat,
    auroraCrystalMat,
    auroraVioletMat,
    coralPinkMat,
    coralOrangeMat,
    coralVioletMat,
    kelpGreenMat,
    oceanSurfaceMat,
    sharkBodyMat,
    sharkBellyMat,
  ];

  return {
    iceCrystalMat,
    iceOutlineMat,
    icicleMat,
    iceFrostMat,
    snowMat,
    snowShadowMat,
    darkIceMat,
    rockSlateMat,
    rockDarkMat,
    chasmMat,
    trunkMat,
    pineMat,
    pineDeepMat,
    fishMat,
    fishFinMat,
    fishEyeMat,
    sparkleMat,
    featherMat,
    magnetRedMat,
    magnetSilverMat,
    shieldIconMat,
    boostIconMat,
    warningMat,
    shadowMat,
    auroraCrystalMat,
    auroraVioletMat,
    coralPinkMat,
    coralOrangeMat,
    coralVioletMat,
    kelpGreenMat,
    oceanSurfaceMat,
    sharkBodyMat,
    sharkBellyMat,
    dispose: () => {
      allMats.forEach((m) => m.dispose());
    },
  };
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export interface ObstacleInstance {
  group: THREE.Group;
  type: ObstacleType;
  lane: -1 | 0 | 1;
  width: number;
  minY: number;
  maxY: number;
  depth: number;
  rollChild?: THREE.Object3D;
  icicleCluster?: THREE.Object3D;
  swayChild?: THREE.Object3D;
  hit: boolean;
}

export function buildObstacleMesh(
  type: ObstacleType,
  assets: SharedAssets,
  lane: -1 | 0 | 1
): ObstacleInstance {
  const group = new THREE.Group();

  if (type === 'ice_block') {
    // Transparent turquoise-blue reflective beveled ice blocks with rounded edges & dark blue outlines
    const baseRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.14, 16),
      assets.darkIceMat
    );
    baseRim.scale.set(1.0, 1.0, 0.62);
    baseRim.position.y = 0.07;
    baseRim.receiveShadow = true;
    group.add(baseRim);

    const mainShape = createRoundedRectShape(1.02, 0.78, 0.18);
    const mainGeo = new THREE.ExtrudeGeometry(mainShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.11,
      bevelSegments: 4,
    });
    mainGeo.center();
    const mainBlock = new THREE.Mesh(mainGeo, assets.iceCrystalMat);
    mainBlock.position.set(0, 0.56, 0);
    mainBlock.castShadow = true;
    mainBlock.receiveShadow = true;
    group.add(mainBlock);

    const mainEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mainGeo, 26),
      assets.iceOutlineMat
    );
    mainEdges.position.copy(mainBlock.position);
    group.add(mainEdges);

    // Flanking rounded turquoise ice crystals
    const sideShape = createRoundedRectShape(0.42, 0.52, 0.12);
    const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.09,
      bevelSegments: 3,
    });
    sideGeo.center();

    const leftBlock = new THREE.Mesh(sideGeo, assets.iceCrystalMat);
    leftBlock.position.set(-0.62, 0.4, 0.06);
    leftBlock.rotation.z = 0.14;
    leftBlock.castShadow = true;
    group.add(leftBlock);

    const leftEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(sideGeo, 26),
      assets.iceOutlineMat
    );
    leftEdges.position.copy(leftBlock.position);
    leftEdges.rotation.copy(leftBlock.rotation);
    group.add(leftEdges);

    const rightBlock = new THREE.Mesh(sideGeo, assets.iceCrystalMat);
    rightBlock.position.set(0.62, 0.38, -0.05);
    rightBlock.rotation.z = -0.16;
    rightBlock.castShadow = true;
    group.add(rightBlock);

    const rightEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(sideGeo, 26),
      assets.iceOutlineMat
    );
    rightEdges.position.copy(rightBlock.position);
    rightEdges.rotation.copy(rightBlock.rotation);
    group.add(rightEdges);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.35), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.5,
      minY: 0,
      maxY: 1.04,
      depth: 0.95,
      hit: false,
    };
  }

  if (type === 'snowball') {
    // Soft snow-white rounded snowball with natural blue shadow contours
    const rollChild = new THREE.Group();
    rollChild.position.y = 0.76;
    group.add(rollChild);

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.75, 22, 18), assets.snowMat);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    rollChild.add(sphere);

    // Subtle sculpted blue-shaded snow drifts so rolling motion & volume pop cleanly
    const driftGeo = new THREE.SphereGeometry(0.28, 12, 10);
    driftGeo.scale(1.2, 0.65, 1.15);
    const offsets: [number, number, number][] = [
      [0.48, 0.32, 0.24],
      [-0.46, -0.24, 0.4],
      [0.14, -0.48, -0.42],
      [-0.34, 0.42, -0.34],
    ];
    for (const [ox, oy, oz] of offsets) {
      const p = new THREE.Mesh(driftGeo, assets.snowShadowMat);
      p.position.set(ox, oy, oz);
      rollChild.add(p);
    }

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.35,
      minY: 0,
      maxY: 1.38,
      depth: 1.35,
      rollChild,
      hit: false,
    };
  }

  if (type === 'cracked_ice') {
    const chasm = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.75), assets.chasmMat);
    chasm.rotation.x = -Math.PI / 2;
    chasm.position.y = 0.03;
    group.add(chasm);

    return {
      group,
      type,
      lane,
      width: 1.65,
      minY: 0,
      maxY: 0.45,
      depth: 1.4,
      hit: false,
    };
  }

  if (type === 'frozen_tree') {
    // Detailed forest-green pine tree with sturdy bark & snow-white bough caps
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.9, 10), assets.trunkMat);
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    group.add(trunk);

    const tiers = [
      { y: 1.15, r: 1.05, h: 1.15, mat: assets.pineDeepMat },
      { y: 1.85, r: 0.86, h: 1.05, mat: assets.pineMat },
      { y: 2.48, r: 0.66, h: 0.92, mat: assets.pineDeepMat },
      { y: 3.02, r: 0.44, h: 0.78, mat: assets.pineMat },
    ];
    for (const tier of tiers) {
      const bough = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 12), tier.mat);
      bough.position.y = tier.y;
      bough.castShadow = true;
      bough.receiveShadow = true;
      group.add(bough);

      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r * 0.72, tier.h * 0.42, 12),
        assets.snowMat
      );
      snowCap.position.y = tier.y + tier.h * 0.28;
      group.add(snowCap);
    }

    return {
      group,
      type,
      lane,
      width: 1.4,
      minY: 0,
      maxY: 3.4,
      depth: 1.2,
      hit: false,
    };
  }

  if (type === 'river_ice_floe') {
    // Low jagged floating ice shelf for Frozen River Sliding (jumpable or steer around)
    const baseSlab = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.12, 0.34, 7),
      assets.iceFrostMat
    );
    baseSlab.scale.set(1.05, 1.0, 0.72);
    baseSlab.position.y = 0.17;
    baseSlab.castShadow = true;
    baseSlab.receiveShadow = true;
    group.add(baseSlab);

    const shardA = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.78, 5), assets.iceCrystalMat);
    shardA.position.set(-0.34, 0.56, 0.06);
    shardA.rotation.z = 0.22;
    shardA.castShadow = true;
    group.add(shardA);

    const shardB = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.65, 5), assets.icicleMat);
    shardB.position.set(0.38, 0.48, -0.08);
    shardB.rotation.z = -0.24;
    shardB.castShadow = true;
    group.add(shardB);

    const snowRim = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), assets.snowMat);
    snowRim.scale.set(1.25, 0.32, 0.85);
    snowRim.position.set(0, 0.34, 0);
    group.add(snowRim);

    return {
      group,
      type,
      lane,
      width: 1.55,
      minY: 0,
      maxY: 0.9,
      depth: 1.05,
      hit: false,
    };
  }

  if (type === 'ice_arch') {
    // Single-lane crystal ice arch (clear underneath if sliding, steer around or slide under)
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, 0, 0),
      new THREE.Vector3(-0.92, 1.55, 0),
      new THREE.Vector3(0, 1.92, 0),
      new THREE.Vector3(0.92, 1.55, 0),
      new THREE.Vector3(1.05, 0, 0),
    ]);
    const archMesh = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 14, 0.3, 7, false),
      assets.iceCrystalMat
    );
    archMesh.castShadow = true;
    group.add(archMesh);

    const snowCap = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 12, 0.2, 6, false),
      assets.snowMat
    );
    snowCap.position.y = 0.16;
    group.add(snowCap);

    for (const sx of [-0.95, 0.95]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.3, 7), assets.darkIceMat);
      base.position.set(sx, 0.15, 0);
      group.add(base);
    }

    const warnStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.72), assets.warningMat);
    warnStrip.rotation.x = -Math.PI / 2;
    warnStrip.position.y = 0.025;
    group.add(warnStrip);

    return {
      group,
      type,
      lane,
      width: 1.55,
      minY: 1.02,
      maxY: 2.35,
      depth: 0.75,
      hit: false,
    };
  }

  if (type === 'snow_drift_ramp') {
    // Sculpted alpine snow-and-rock mound on downhill slopes
    const moundGeo = new THREE.SphereGeometry(0.92, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
    moundGeo.scale(1.15, 0.95, 0.92);
    const mound = new THREE.Mesh(moundGeo, assets.snowMat);
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);

    const rockCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), assets.rockSlateMat);
    rockCore.position.set(0.32, 0.34, 0.14);
    rockCore.castShadow = true;
    group.add(rockCore);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.55,
      minY: 0,
      maxY: 0.92,
      depth: 1.15,
      hit: false,
    };
  }

  if (type === 'fallen_log') {
    // Snow-dusted fallen pine log across a single lane in the Frozen Forest (jumpable)
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.4, 1.95, 10),
      assets.trunkMat
    );
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.36;
    log.castShadow = true;
    log.receiveShadow = true;
    group.add(log);

    const snowBlanket = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 1.45, 6, 10),
      assets.snowMat
    );
    snowBlanket.rotation.z = Math.PI / 2;
    snowBlanket.position.y = 0.58;
    group.add(snowBlanket);

    const twig = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 7), assets.pineDeepMat);
    twig.position.set(0.68, 0.68, 0.1);
    twig.rotation.z = -0.45;
    group.add(twig);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.1), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.65,
      minY: 0,
      maxY: 0.82,
      depth: 0.9,
      hit: false,
    };
  }

  if (type === 'coral_cluster') {
    const baseRock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.15, 0.36, 9),
      assets.rockSlateMat
    );
    baseRock.position.y = 0.18;
    baseRock.receiveShadow = true;
    group.add(baseRock);

    const branchSpecs: Array<{
      x: number;
      z: number;
      h: number;
      r: number;
      rz: number;
      mat: THREE.Material;
    }> = [
      { x: -0.45, z: 0.12, h: 1.18, r: 0.18, rz: 0.24, mat: assets.coralPinkMat },
      { x: 0.0, z: -0.08, h: 1.44, r: 0.22, rz: -0.04, mat: assets.coralOrangeMat },
      { x: 0.46, z: 0.1, h: 1.1, r: 0.17, rz: -0.28, mat: assets.coralVioletMat },
      { x: -0.18, z: 0.25, h: 0.92, r: 0.15, rz: 0.14, mat: assets.coralOrangeMat },
    ];
    for (const b of branchSpecs) {
      const stalk = new THREE.Mesh(
        new THREE.CapsuleGeometry(b.r, b.h * 0.62, 6, 10),
        b.mat
      );
      stalk.position.set(b.x, 0.3 + b.h * 0.48, b.z);
      stalk.rotation.z = b.rz;
      stalk.castShadow = true;
      group.add(stalk);

      const bud = new THREE.Mesh(new THREE.SphereGeometry(b.r * 1.18, 10, 8), b.mat);
      bud.position.set(b.x - Math.sin(b.rz) * 0.22, 0.34 + b.h * 0.85, b.z + 0.08);
      group.add(bud);
    }

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.35), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.5,
      minY: 0,
      maxY: 1.62,
      depth: 1.0,
      hit: false,
    };
  }

  if (type === 'sea_kelp') {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), assets.rockDarkMat);
    mound.scale.set(1.25, 0.42, 1.0);
    mound.position.y = 0.14;
    group.add(mound);

    const swayChild = new THREE.Group();
    swayChild.position.y = 0.2;
    group.add(swayChild);

    const bladeGeo = new THREE.PlaneGeometry(0.36, 2.25, 2, 6);
    bladeGeo.translate(0, 1.12, 0);
    const bladeXOffsets = [-0.46, -0.16, 0.16, 0.46];
    for (let i = 0; i < bladeXOffsets.length; i++) {
      const blade = new THREE.Mesh(bladeGeo, assets.kelpGreenMat);
      blade.position.set(bladeXOffsets[i], 0, (i % 2 === 0 ? 1 : -1) * 0.14);
      blade.rotation.y = i * 0.58;
      blade.rotation.z = (i - 1.5) * 0.1;
      swayChild.add(blade);
    }

    return {
      group,
      type,
      lane,
      width: 1.48,
      minY: 0,
      maxY: 2.38,
      depth: 0.98,
      swayChild,
      hit: false,
    };
  }

  if (type === 'underwater_rock') {
    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), assets.rockSlateMat);
    mainRock.scale.set(1.2, 1.05, 0.95);
    mainRock.position.set(0, 0.68, 0);
    mainRock.castShadow = true;
    mainRock.receiveShadow = true;
    group.add(mainRock);

    const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), assets.rockDarkMat);
    sideRock.position.set(-0.62, 0.4, 0.18);
    group.add(sideRock);

    const anemone = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), assets.coralPinkMat);
    anemone.scale.set(1.15, 0.65, 1.15);
    anemone.position.set(0.34, 1.38, 0.08);
    group.add(anemone);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.5), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.52,
      minY: 0,
      maxY: 1.62,
      depth: 1.08,
      hit: false,
    };
  }

  if (type === 'underwater_ice_spike') {
    // Hanging submerged iceberg spire descending from the ocean surface (swim low underneath)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.78, 0.95, 8), assets.iceFrostMat);
    cap.position.y = 4.32;
    group.add(cap);

    const mainSpike = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.25, 7), assets.icicleMat);
    mainSpike.rotation.x = Math.PI;
    mainSpike.position.set(0, 3.05, 0);
    mainSpike.castShadow = true;
    group.add(mainSpike);

    for (const sx of [-0.54, 0.54]) {
      const sideSpike = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.55, 6), assets.iceCrystalMat);
      sideSpike.rotation.x = Math.PI;
      sideSpike.position.set(sx, 3.35, 0);
      group.add(sideSpike);
    }

    return {
      group,
      type,
      lane,
      width: 1.55,
      minY: 2.02,
      maxY: 4.55,
      depth: 0.95,
      hit: false,
    };
  }

  if (type === 'boulder') {
    // Rugged snow-capped mountain boulder for uphill climbs (jump over or dodge)
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 1), assets.rockDarkMat);
    stone.scale.set(1.16, 0.88, 0.96);
    stone.position.y = 0.54;
    stone.castShadow = true;
    stone.receiveShadow = true;
    group.add(stone);

    const snowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
      assets.snowMat
    );
    snowCap.scale.set(1.12, 0.65, 0.92);
    snowCap.position.y = 0.72;
    group.add(snowCap);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.4), assets.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    return {
      group,
      type,
      lane,
      width: 1.48,
      minY: 0,
      maxY: 1.05,
      depth: 1.05,
      hit: false,
    };
  }

  // falling_icicle: Slate-blue rock & dark-ice archway with detailed pointed translucent cyan icicles
  const archSpan = 2.15;
  const rockBaseGeo = new THREE.DodecahedronGeometry(0.32, 0);
  rockBaseGeo.scale(1.1, 0.72, 1.0);
  for (const sx of [-1, 1]) {
    const rockBase = new THREE.Mesh(rockBaseGeo, assets.rockSlateMat);
    rockBase.position.set((sx * archSpan) / 2, 0.18, 0);
    rockBase.castShadow = true;
    group.add(rockBase);
  }

  const pillarGeo = new THREE.CylinderGeometry(0.15, 0.22, 2.55, 8);
  const leftPillar = new THREE.Mesh(pillarGeo, assets.darkIceMat);
  leftPillar.position.set(-archSpan / 2, 1.4, 0);
  leftPillar.castShadow = true;
  group.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, assets.darkIceMat);
  rightPillar.position.set(archSpan / 2, 1.4, 0);
  rightPillar.castShadow = true;
  group.add(rightPillar);

  const crossBeam = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, archSpan + 0.15, 6, 12),
    assets.darkIceMat
  );
  crossBeam.rotation.z = Math.PI / 2;
  crossBeam.position.set(0, 2.74, 0);
  crossBeam.castShadow = true;
  group.add(crossBeam);

  const beamSnowCap = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.17, archSpan + 0.1, 6, 10),
    assets.snowMat
  );
  beamSnowCap.rotation.z = Math.PI / 2;
  beamSnowCap.position.set(0, 2.9, 0);
  group.add(beamSnowCap);

  // Detailed pointed translucent cyan icicles with multifaceted collars
  const icicleCluster = new THREE.Group();
  icicleCluster.position.set(0, 2.55, 0);
  const icicleSpecs = [
    { x: -0.62, len: 1.28, r: 0.16 },
    { x: -0.22, len: 1.48, r: 0.2 },
    { x: 0.22, len: 1.44, r: 0.19 },
    { x: 0.62, len: 1.26, r: 0.16 },
  ];
  for (const spec of icicleSpecs) {
    const icicle = new THREE.Mesh(
      new THREE.ConeGeometry(spec.r, spec.len, 7),
      assets.icicleMat
    );
    icicle.rotation.x = Math.PI;
    icicle.position.set(spec.x, -spec.len / 2, 0);
    icicle.castShadow = true;
    icicleCluster.add(icicle);

    // Secondary ridge collar at root of icicle for crisp detail
    const collar = new THREE.Mesh(
      new THREE.ConeGeometry(spec.r * 1.25, spec.len * 0.36, 7),
      assets.iceFrostMat
    );
    collar.rotation.x = Math.PI;
    collar.rotation.y = 0.4;
    collar.position.set(spec.x, -spec.len * 0.18, 0);
    icicleCluster.add(collar);
  }
  group.add(icicleCluster);

  const warnStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.76), assets.warningMat);
  warnStrip.rotation.x = -Math.PI / 2;
  warnStrip.position.y = 0.025;
  group.add(warnStrip);

  return {
    group,
    type: 'falling_icicle',
    lane,
    width: 1.65,
    minY: 1.05,
    maxY: 3.0,
    depth: 0.8,
    icicleCluster,
    hit: false,
  };
}

export interface CollectibleInstance {
  group: THREE.Group;
  type: CollectibleType;
  lane: -1 | 0 | 1;
  baseY: number;
  collected: boolean;
  collectAnim: number;
  sparkleGroup?: THREE.Group;
}

export function buildCollectibleMesh(
  type: CollectibleType,
  assets: SharedAssets,
  lane: -1 | 0 | 1,
  baseY = 0.75
): CollectibleInstance {
  const group = new THREE.Group();
  group.position.y = baseY;
  let sparkleGroup: THREE.Group | undefined;

  if (type === 'fish') {
    // Cute stylized metallic golden-orange fish with forked tail & golden sparkle
    const bodyGeo = new THREE.SphereGeometry(0.24, 16, 12);
    bodyGeo.scale(1.48, 0.9, 0.56);
    const body = new THREE.Mesh(bodyGeo, assets.fishMat);
    body.castShadow = true;
    group.add(body);

    // Cute forked golden tail
    const tailTop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), assets.fishFinMat);
    tailTop.rotation.z = -Math.PI * 0.62;
    tailTop.scale.set(1.0, 1.0, 0.42);
    tailTop.position.set(-0.34, 0.08, 0);
    group.add(tailTop);

    const tailBot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), assets.fishFinMat);
    tailBot.rotation.z = -Math.PI * 0.38;
    tailBot.scale.set(1.0, 1.0, 0.42);
    tailBot.position.set(-0.34, -0.08, 0);
    group.add(tailBot);

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 6), assets.fishFinMat);
    dorsal.scale.set(1.2, 1.0, 0.45);
    dorsal.rotation.z = 0.35;
    dorsal.position.set(0.0, 0.24, 0);
    group.add(dorsal);

    // Cute eyes on both sides
    const eyeGeo = new THREE.SphereGeometry(0.036, 8, 8);
    for (const sz of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, assets.fishEyeMat);
      eye.position.set(0.18, 0.05, sz * 0.11);
      group.add(eye);
    }

    // Subtle golden sparkle halo & twinkling diamonds
    sparkleGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.016, 6, 20),
      assets.sparkleMat
    );
    sparkleGroup.add(ring);
    const starGeo = new THREE.OctahedronGeometry(0.055, 0);
    const starOffsets: [number, number, number][] = [
      [0.36, 0.28, 0.05],
      [-0.32, 0.3, -0.05],
      [0.05, -0.36, 0.05],
    ];
    for (const [sx, sy, sz] of starOffsets) {
      const star = new THREE.Mesh(starGeo, assets.sparkleMat);
      star.position.set(sx, sy, sz);
      sparkleGroup.add(star);
    }
    group.add(sparkleGroup);
  } else if (type === 'feather') {
    const vaneGeo = new THREE.SphereGeometry(0.32, 12, 10);
    vaneGeo.scale(0.45, 1.55, 0.16);
    const vane = new THREE.Mesh(vaneGeo, assets.featherMat);
    vane.rotation.z = -0.3;
    group.add(vane);

    const quill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6),
      assets.fishFinMat
    );
    quill.rotation.z = -0.3;
    group.add(quill);
  } else if (type === 'magnet') {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.085, 10, 18, Math.PI),
      assets.magnetRedMat
    );
    arc.position.y = 0.05;
    group.add(arc);
  } else if (type === 'shield') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), assets.shieldIconMat);
    core.scale.set(1.0, 1.2, 0.55);
    group.add(core);
  } else if (type === 'aurora_energy') {
    // Glowing emerald-cyan-violet Aurora Crystal orb
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      assets.auroraCrystalMat
    );
    crystal.scale.set(0.85, 1.32, 0.85);
    crystal.castShadow = true;
    group.add(crystal);

    sparkleGroup = new THREE.Group();
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.025, 8, 22),
      assets.auroraVioletMat
    );
    orbit.rotation.x = 1.05;
    sparkleGroup.add(orbit);

    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.018, 8, 20),
      assets.sparkleMat
    );
    orbit2.rotation.y = 1.1;
    sparkleGroup.add(orbit2);
    group.add(sparkleGroup);
  } else if (type === 'special_fish') {
    // Vivid tropical reef fish (radiant coral-teal-gold) found underwater & in bonus arcs
    const bodyGeo = new THREE.SphereGeometry(0.27, 16, 12);
    bodyGeo.scale(1.55, 1.02, 0.56);
    const body = new THREE.Mesh(bodyGeo, assets.coralOrangeMat);
    body.castShadow = true;
    group.add(body);

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14),
      assets.auroraCrystalMat
    );
    stripe.rotation.z = Math.PI / 2;
    stripe.scale.set(1.0, 1.0, 0.62);
    group.add(stripe);

    const tailFan = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 6), assets.fishFinMat);
    tailFan.rotation.z = -Math.PI * 0.5;
    tailFan.scale.set(1.0, 1.0, 0.36);
    tailFan.position.set(-0.42, 0, 0);
    group.add(tailFan);

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), assets.coralPinkMat);
    dorsal.scale.set(1.3, 1.0, 0.4);
    dorsal.rotation.z = 0.38;
    dorsal.position.set(0.02, 0.28, 0);
    group.add(dorsal);

    const eyeGeo = new THREE.SphereGeometry(0.042, 8, 8);
    for (const sz of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, assets.fishEyeMat);
      eye.position.set(0.22, 0.06, sz * 0.12);
      group.add(eye);
    }

    sparkleGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.022, 6, 22),
      assets.sparkleMat
    );
    sparkleGroup.add(ring);
    group.add(sparkleGroup);
  } else {
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), assets.boostIconMat);
    star.scale.set(0.85, 1.35, 0.85);
    group.add(star);
  }

  return {
    group,
    type,
    lane,
    baseY,
    collected: false,
    collectAnim: 0,
    sparkleGroup,
  };
}

/**
 * Multi-ridge stylized 3D snowy mountain with visible rocky slate-blue cliffs
 * beneath layered snow peaks (never a simple triangle).
 */
export function createDetailedMountain(
  assets: SharedAssets,
  seed: number,
  heightScale = 1.0,
  widthScale = 1.0,
  distant = false
): THREE.Group {
  const mountain = new THREE.Group();
  const rockMat = distant ? assets.rockSlateMat : assets.rockDarkMat;
  const secondaryRockMat = assets.rockSlateMat;
  const peakSnowMat = distant ? assets.snowShadowMat : assets.snowMat;

  // Sculpted asymmetric primary ridge mass (faceted craggy profile)
  const buildCrag = (
    radius: number,
    height: number,
    radialSegs: number,
    mat: THREE.Material,
    snowCapMat: THREE.Material,
    x: number,
    z: number,
    rotY: number
  ) => {
    const ridgeGeo = new THREE.CylinderGeometry(radius * 0.14, radius, height, radialSegs, 3);
    const pos = ridgeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const normY = (vy + height * 0.5) / height;
      const noise =
        Math.sin(vx * 0.35 + seed * 1.7 + vz * 0.22) * 0.18 +
        Math.cos(vz * 0.28 - seed * 2.1) * 0.14;
      const scaleOut = 1 + noise * (1 - normY * 0.45);
      pos.setXYZ(i, vx * scaleOut, vy, vz * scaleOut);
    }
    ridgeGeo.computeVertexNormals();

    const rockMesh = new THREE.Mesh(ridgeGeo, mat);
    rockMesh.position.set(x, height * 0.5 - 2, z);
    rockMesh.rotation.y = rotY;
    mountain.add(rockMesh);

    // Layered snow ridge draping the upper 45% of the peak
    const snowH = height * 0.48;
    const snowGeo = new THREE.CylinderGeometry(
      radius * 0.1,
      radius * 0.54,
      snowH,
      radialSegs,
      2
    );
    const sPos = snowGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const vx = sPos.getX(i);
      const vy = sPos.getY(i);
      const vz = sPos.getZ(i);
      const drip = Math.sin(Math.atan2(vz, vx) * 4 + seed) * (snowH * 0.12);
      if (vy < 0) {
        sPos.setY(i, vy + drip);
      }
    }
    snowGeo.computeVertexNormals();
    const snowMesh = new THREE.Mesh(snowGeo, snowCapMat);
    snowMesh.position.set(x, height - snowH * 0.48 - 1.9, z);
    snowMesh.rotation.y = rotY;
    mountain.add(snowMesh);
  };

  // Main summit ridge + 2 shoulder ridges + rocky buttress foothills
  buildCrag(19 * widthScale, 42 * heightScale, 9, rockMat, peakSnowMat, 0, 0, seed * 0.7);
  buildCrag(
    14 * widthScale,
    30 * heightScale,
    8,
    secondaryRockMat,
    peakSnowMat,
    -11 * widthScale,
    4 * widthScale,
    seed * 1.3 + 1.1
  );
  buildCrag(
    15 * widthScale,
    33 * heightScale,
    8,
    secondaryRockMat,
    peakSnowMat,
    12 * widthScale,
    -3 * widthScale,
    seed * 1.9 + 2.2
  );

  // Exposed rocky foothill outcrop at base
  const buttressGeo = new THREE.DodecahedronGeometry(9.5 * widthScale, 1);
  buttressGeo.scale(1.3, 0.75 * heightScale, 1.0);
  const buttress = new THREE.Mesh(buttressGeo, rockMat);
  buttress.position.set(2 * widthScale, 3.2 * heightScale, 9 * widthScale);
  buttress.rotation.y = seed;
  mountain.add(buttress);

  return mountain;
}

export function createRockOutcrop(assets: SharedAssets, scale = 1.0): THREE.Group {
  const group = new THREE.Group();
  const specs: Array<{ x: number; y: number; z: number; r: number; sx: number; sy: number }> = [
    { x: 0, y: 0.55, z: 0, r: 0.95, sx: 1.25, sy: 0.95 },
    { x: -0.75, y: 0.35, z: 0.35, r: 0.62, sx: 1.1, sy: 0.8 },
    { x: 0.72, y: 0.38, z: -0.28, r: 0.58, sx: 1.0, sy: 0.85 },
  ];
  for (const s of specs) {
    const geo = new THREE.DodecahedronGeometry(s.r, 0);
    geo.scale(s.sx, s.sy, 1.0);
    const rock = new THREE.Mesh(geo, assets.rockSlateMat);
    rock.position.set(s.x, s.y, s.z);
    rock.rotation.set(0.2, s.x, 0.15);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }
  const snowTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
    assets.snowMat
  );
  snowTop.scale.set(1.3, 0.45, 0.95);
  snowTop.position.set(0, 1.15, 0);
  group.add(snowTop);

  group.scale.setScalar(scale);
  return group;
}

export function createIceberg(assets: SharedAssets, scale = 1.0): THREE.Group {
  const group = new THREE.Group();

  const baseGeo = new THREE.CylinderGeometry(1.15, 1.55, 0.85, 7);
  const base = new THREE.Mesh(baseGeo, assets.darkIceMat);
  base.position.y = 0.25;
  group.add(base);

  const spireGeo = new THREE.ConeGeometry(1.05, 2.15, 6);
  const spire = new THREE.Mesh(spireGeo, assets.iceCrystalMat);
  spire.position.set(-0.18, 1.45, 0.1);
  spire.rotation.y = 0.35;
  group.add(spire);

  const shoulderGeo = new THREE.ConeGeometry(0.75, 1.45, 5);
  const shoulder = new THREE.Mesh(shoulderGeo, assets.iceFrostMat);
  shoulder.position.set(0.58, 1.0, -0.2);
  shoulder.rotation.z = -0.18;
  group.add(shoulder);

  const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), assets.snowMat);
  snowCap.scale.set(1.2, 0.42, 1.0);
  snowCap.position.set(-0.1, 2.25, 0.08);
  group.add(snowCap);

  group.scale.setScalar(scale);
  return group;
}

export function createFrozenWaterfall(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();

  // Tall slate rock cliff backing
  const cliffGeo = new THREE.DodecahedronGeometry(3.2, 1);
  cliffGeo.scale(1.15, 1.7, 0.85);
  const cliff = new THREE.Mesh(cliffGeo, assets.rockDarkMat);
  cliff.position.set(0, 4.2, -0.6);
  group.add(cliff);

  const cliffSide = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 1), assets.rockSlateMat);
  cliffSide.scale.set(1.1, 1.45, 0.8);
  cliffSide.position.set(-2.0, 3.0, -0.1);
  group.add(cliffSide);

  const cliffSnow = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
    assets.snowMat
  );
  cliffSnow.scale.set(1.3, 0.55, 0.95);
  cliffSnow.position.set(-0.4, 7.6, -0.4);
  group.add(cliffSnow);

  // Cascading frozen turquoise-cyan ice ribbons
  const chuteOffsets = [-0.65, 0.15, 0.85];
  chuteOffsets.forEach((cx, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, 7.3, 0.7),
      new THREE.Vector3(cx + (idx - 1) * 0.15, 4.5, 1.35),
      new THREE.Vector3(cx + (idx - 1) * 0.25, 1.6, 1.75),
      new THREE.Vector3(cx + (idx - 1) * 0.3, 0.0, 2.1),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 14, 0.42 - idx * 0.04, 8, false);
    const tube = new THREE.Mesh(tubeGeo, idx === 1 ? assets.icicleMat : assets.iceCrystalMat);
    group.add(tube);
  });

  // Frothy snow/ice splash mound at frozen lake surface
  const splash = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), assets.snowMat);
  splash.scale.set(1.4, 0.4, 0.95);
  splash.position.set(0.15, 0.05, 2.05);
  group.add(splash);

  return group;
}

export function createStorybookCloud(): THREE.Group {
  const cloud = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xf7fbff,
    transparent: true,
    opacity: 0.88,
    fog: false,
  });

  const puffs: Array<{ x: number; y: number; z: number; r: number; sx?: number; sy?: number }> = [
    { x: 0, y: 0.45, z: 0, r: 2.3, sx: 1.25, sy: 0.88 },
    { x: -1.9, y: 0.15, z: 0.25, r: 1.75, sx: 1.15, sy: 0.85 },
    { x: 2.0, y: 0.1, z: -0.2, r: 1.85, sx: 1.2, sy: 0.85 },
    { x: -0.8, y: 1.05, z: -0.15, r: 1.45, sx: 1.0, sy: 0.9 },
    { x: 1.05, y: 0.85, z: 0.18, r: 1.35, sx: 1.05, sy: 0.85 },
  ];

  for (const puff of puffs) {
    const geo = new THREE.SphereGeometry(puff.r, 14, 12);
    geo.scale(puff.sx ?? 1, puff.sy ?? 1, 0.82);
    const mesh = new THREE.Mesh(geo, cloudMat);
    mesh.position.set(puff.x, puff.y, puff.z);
    cloud.add(mesh);
  }
  return cloud;
}

export function createBabyPenguin(): THREE.Group {
  const group = new THREE.Group();

  const downMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.85,
    metalness: 0.0,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xfcfaf5,
    roughness: 0.85,
    metalness: 0.0,
  });
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xf59247,
    roughness: 0.48,
    metalness: 0.02,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x161c26,
    roughness: 0.15,
    metalness: 0.1,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), downMat);
  body.scale.set(1.0, 1.15, 0.95);
  body.position.y = 0.34;
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), faceMat);
  belly.scale.set(0.84, 1.0, 0.65);
  belly.position.set(0, 0.32, -0.1);
  group.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), downMat);
  head.position.set(0, 0.65, -0.02);
  head.castShadow = true;
  group.add(head);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), faceMat);
  face.scale.set(0.88, 0.82, 0.58);
  face.position.set(0, 0.63, -0.12);
  group.add(face);

  const eyeGeo = new THREE.SphereGeometry(0.036, 8, 8);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.09, 0.67, -0.19);
    group.add(eye);
  }

  const beak = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), orangeMat);
  beak.scale.set(1.0, 0.7, 1.45);
  beak.position.set(0, 0.62, -0.25);
  group.add(beak);

  const footGeo = new THREE.SphereGeometry(0.075, 10, 8);
  footGeo.scale(0.95, 0.45, 1.3);
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, orangeMat);
    foot.position.set(side * 0.11, 0.03, -0.02);
    group.add(foot);
  }

  const flipperGeo = new THREE.SphereGeometry(0.08, 8, 8);
  flipperGeo.scale(0.42, 1.7, 0.8);
  for (const side of [-1, 1]) {
    const flipper = new THREE.Mesh(flipperGeo, downMat);
    flipper.position.set(side * 0.27, 0.37, 0);
    flipper.rotation.z = side * 0.45;
    group.add(flipper);
  }

  return group;
}

export interface RescueZoneInstance {
  group: THREE.Group;
  chick: THREE.Group;
  ring: THREE.Mesh;
  lane: -1 | 0 | 1;
  rescued: boolean;
}

export function buildRescueZoneMesh(lane: -1 | 0 | 1): RescueZoneInstance {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.05, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const chick = createBabyPenguin();
  group.add(chick);

  return {
    group,
    chick,
    ring,
    lane,
    rescued: false,
  };
}

export function buildPathGateMesh(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();
  const divGeo = new THREE.BoxGeometry(0.28, 0.3, 4.0);
  for (const divX of [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5]) {
    const div = new THREE.Mesh(divGeo, assets.snowMat);
    div.position.set(divX, 0.15, 0.8);
    group.add(div);
  }
  return group;
}

export interface ColonyPenguinRig {
  group: THREE.Group;
  body: THREE.Group;
  leftFlipper: THREE.Mesh;
  rightFlipper: THREE.Mesh;
  phaseOffset: number;
}

export function createColonyPenguin(
  assets: SharedAssets,
  scale = 0.88,
  phaseOffset = 0
): ColonyPenguinRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.52;
  group.add(body);

  const torsoMat = assets.rockDarkMat;
  const torsoGeo = new THREE.SphereGeometry(0.32, 10, 8);
  torsoGeo.scale(1.0, 1.22, 0.94);
  const torso = new THREE.Mesh(torsoGeo, torsoMat);
  torso.castShadow = true;
  body.add(torso);

  const bellyGeo = new THREE.SphereGeometry(0.28, 10, 8);
  bellyGeo.scale(0.84, 1.04, 0.65);
  const belly = new THREE.Mesh(bellyGeo, assets.snowMat);
  belly.position.set(0, -0.02, -0.12);
  body.add(belly);

  const headGeo = new THREE.SphereGeometry(0.23, 10, 8);
  const head = new THREE.Mesh(headGeo, torsoMat);
  head.position.set(0, 0.42, -0.01);
  head.castShadow = true;
  body.add(head);

  const faceGeo = new THREE.SphereGeometry(0.18, 8, 8);
  faceGeo.scale(0.88, 0.82, 0.58);
  const face = new THREE.Mesh(faceGeo, assets.snowMat);
  face.position.set(0, 0.4, -0.12);
  body.add(face);

  const beak = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), assets.boostIconMat);
  beak.scale.set(1.0, 0.7, 1.4);
  beak.position.set(0, 0.39, -0.24);
  body.add(beak);

  const flipperGeo = new THREE.SphereGeometry(0.095, 8, 6);
  flipperGeo.scale(0.45, 1.7, 0.85);
  flipperGeo.translate(0, -0.13, 0);

  const leftFlipper = new THREE.Mesh(flipperGeo, torsoMat);
  leftFlipper.position.set(-0.3, 0.14, 0);
  leftFlipper.rotation.z = -0.24;
  body.add(leftFlipper);

  const rightFlipper = new THREE.Mesh(flipperGeo, torsoMat);
  rightFlipper.position.set(0.3, 0.14, 0);
  rightFlipper.rotation.z = 0.24;
  body.add(rightFlipper);

  const footGeo = new THREE.SphereGeometry(0.075, 8, 6);
  footGeo.scale(0.95, 0.45, 1.3);
  for (const sx of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, assets.boostIconMat);
    foot.position.set(sx * 0.12, 0.03, -0.03);
    group.add(foot);
  }

  group.scale.setScalar(scale);
  return { group, body, leftFlipper, rightFlipper, phaseOffset };
}

export function createColonyIgloo(assets: SharedAssets, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    assets.snowMat
  );
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.72, 0.28, 14),
    assets.snowShadowMat
  );
  rim.position.y = 0.14;
  g.add(rim);

  const tunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.58, 1.05, 10, 1, false, 0, Math.PI),
    assets.snowMat
  );
  tunnel.rotation.z = Math.PI / 2;
  tunnel.rotation.y = Math.PI / 2;
  tunnel.position.set(0, 0, 1.35);
  g.add(tunnel);

  const doorway = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 10),
    assets.sparkleMat
  );
  doorway.position.set(0, 0.3, 1.88);
  g.add(doorway);

  g.scale.setScalar(scale);
  return g;
}

export function buildTransitionLandmarkMesh(
  type: TransitionLandmarkType,
  assets: SharedAssets
): THREE.Group {
  const group = new THREE.Group();

  if (type === 'mountain_tunnel') {
    // Wide sculpted rock & snow tunnel arch spanning over all 3 lanes (clear height 4.4m)
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.95, 0, 0),
      new THREE.Vector3(-4.5, 3.6, 0),
      new THREE.Vector3(0, 5.1, 0),
      new THREE.Vector3(4.5, 3.6, 0),
      new THREE.Vector3(4.95, 0, 0),
    ]);
    for (const zOff of [-3.6, 0, 3.6]) {
      const arch = new THREE.Mesh(
        new THREE.TubeGeometry(archCurve, 18, 0.92, 8, false),
        assets.rockDarkMat
      );
      arch.position.z = zOff;
      arch.castShadow = true;
      group.add(arch);

      const snowRidge = new THREE.Mesh(
        new THREE.TubeGeometry(archCurve, 16, 0.62, 7, false),
        assets.snowMat
      );
      snowRidge.position.set(0, 0.35, zOff);
      group.add(snowRidge);
    }

    // Rock side walls connecting tunnel ribs
    const wallGeo = new THREE.BoxGeometry(1.1, 3.4, 8.8);
    for (const sx of [-1, 1]) {
      const wall = new THREE.Mesh(wallGeo, assets.rockSlateMat);
      wall.position.set(sx * 5.05, 1.7, 0);
      group.add(wall);

      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), assets.sparkleMat);
      lantern.position.set(sx * 4.2, 2.5, 3.4);
      group.add(lantern);
    }
    return group;
  }

  if (type === 'forest_entrance') {
    // Twin snow-dusted timber archway with evergreen bough garland
    const postGeo = new THREE.CylinderGeometry(0.28, 0.36, 4.6, 10);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, assets.trunkMat);
      post.position.set(sx * 4.75, 2.3, 0);
      post.castShadow = true;
      group.add(post);

      const pineCluster = buildObstacleMesh('frozen_tree', assets, 0).group;
      pineCluster.position.set(sx * 5.85, -0.05, 0.4);
      pineCluster.scale.setScalar(1.35);
      group.add(pineCluster);

      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), assets.sparkleMat);
      lantern.position.set(sx * 4.35, 3.25, 0.3);
      group.add(lantern);
    }

    const lintel = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 9.6, 6, 10),
      assets.trunkMat
    );
    lintel.rotation.z = Math.PI / 2;
    lintel.position.set(0, 4.55, 0);
    lintel.castShadow = true;
    group.add(lintel);

    const garland = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.26, 9.2, 6, 10),
      assets.pineMat
    );
    garland.rotation.z = Math.PI / 2;
    garland.position.set(0, 4.3, 0.16);
    group.add(garland);

    const snowTop = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.22, 9.3, 6, 10),
      assets.snowMat
    );
    snowTop.rotation.z = Math.PI / 2;
    snowTop.position.set(0, 4.82, 0);
    group.add(snowTop);
    return group;
  }

  if (type === 'frozen_bridge') {
    // Sculpted translucent turquoise ice bridge parapets & crystal arches
    const railGeo = new THREE.BoxGeometry(0.42, 0.95, 16);
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(railGeo, assets.iceCrystalMat);
      rail.position.set(sx * 4.75, 0.48, 0);
      rail.castShadow = true;
      group.add(rail);

      for (const zP of [-6, 0, 6]) {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.38, 3.1, 7),
          assets.icicleMat
        );
        pillar.position.set(sx * 4.85, 1.55, zP);
        group.add(pillar);

        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), assets.sparkleMat);
        cap.position.set(sx * 4.85, 3.3, zP);
        group.add(cap);
      }
    }

    const spanCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.85, 2.9, 0),
      new THREE.Vector3(-2.6, 4.8, 0),
      new THREE.Vector3(0, 5.4, 0),
      new THREE.Vector3(2.6, 4.8, 0),
      new THREE.Vector3(4.85, 2.9, 0),
    ]);
    const span = new THREE.Mesh(
      new THREE.TubeGeometry(spanCurve, 16, 0.28, 7, false),
      assets.icicleMat
    );
    group.add(span);
    return group;
  }

  if (type === 'blizzard_pass') {
    // Dramatic rugged slate cliff pillars framing the storm pass
    for (const sx of [-1, 1]) {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 2.3, 7.2, 7),
        assets.rockDarkMat
      );
      spire.position.set(sx * 5.8, 3.2, 0);
      spire.rotation.z = sx * 0.14;
      group.add(spire);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(1.3, 2.1, 7),
        assets.snowMat
      );
      cap.position.set(sx * 5.3, 6.9, 0);
      group.add(cap);
    }
    return group;
  }

  if (type === 'aurora_portal') {
    // Shimmering crystal glacier arch framing the night aurora sky
    const portalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.8, 0, 0),
      new THREE.Vector3(-4.2, 3.9, 0),
      new THREE.Vector3(0, 5.5, 0),
      new THREE.Vector3(4.2, 3.9, 0),
      new THREE.Vector3(4.8, 0, 0),
    ]);
    const portal = new THREE.Mesh(
      new THREE.TubeGeometry(portalCurve, 20, 0.55, 7, false),
      assets.icicleMat
    );
    group.add(portal);

    const halo = new THREE.Mesh(
      new THREE.TubeGeometry(portalCurve, 20, 0.2, 6, false),
      assets.sparkleMat
    );
    halo.position.z = 0.25;
    group.add(halo);
    return group;
  }

  // summit_gate: Golden-lit stone & snow ridge gateway leading up to the sunrise summit
  for (const sx of [-1, 1]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.44, 4.8, 8),
      assets.rockSlateMat
    );
    col.position.set(sx * 4.75, 2.4, 0);
    col.castShadow = true;
    group.add(col);

    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), assets.fishMat);
    beacon.position.set(sx * 4.75, 5.05, 0);
    group.add(beacon);
  }
  const beam = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.3, 9.8, 6, 10),
    assets.fishMat
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.set(0, 4.65, 0);
  group.add(beam);
  return group;
}

export function buildRouteIntersectionMesh(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();

  // Gentle snow lane dividers separating Familiar (Left/Center) vs Unknown (Right)
  const divGeo = new THREE.CapsuleGeometry(0.16, 6.2, 6, 8);
  divGeo.rotateX(Math.PI / 2);
  const divider = new THREE.Mesh(divGeo, assets.snowMat);
  divider.position.set(LANE_WIDTH * 0.5, 0.12, 0);
  group.add(divider);

  // Familiar path lantern post on left shoulder
  const famPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 2.5, 8),
    assets.trunkMat
  );
  famPost.position.set(-4.5, 1.25, 2.2);
  group.add(famPost);

  const famOrb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), assets.icicleMat);
  famOrb.position.set(-4.5, 2.65, 2.2);
  group.add(famOrb);

  // Unknown path golden beacon post on right shoulder
  const unkPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 2.7, 8),
    assets.darkIceMat
  );
  unkPost.position.set(4.5, 1.35, 2.2);
  group.add(unkPost);

  const unkBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), assets.fishMat);
  unkBeacon.position.set(4.5, 2.9, 2.2);
  group.add(unkBeacon);

  // Subtle glowing track chevron strips showing Familiar (cyan) vs Unknown (gold)
  const famStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.1),
    assets.warningMat
  );
  famStrip.rotation.x = -Math.PI / 2;
  famStrip.position.set(-LANE_WIDTH * 0.5, 0.03, 2.6);
  group.add(famStrip);

  const unkStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.1),
    assets.sparkleMat
  );
  unkStrip.rotation.x = -Math.PI / 2;
  unkStrip.position.set(LANE_WIDTH, 0.03, 2.6);
  group.add(unkStrip);

  return group;
}

export function createSummitOverlook(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();

  const peakPlateau = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 15.0, 4.4, 12),
    assets.rockDarkMat
  );
  peakPlateau.position.set(0, -2.2, -4);
  peakPlateau.receiveShadow = true;
  group.add(peakPlateau);

  const snowCap = new THREE.Mesh(
    new THREE.CylinderGeometry(8.2, 8.7, 0.55, 12),
    assets.snowMat
  );
  snowCap.position.set(0, -0.25, -4);
  snowCap.receiveShadow = true;
  group.add(snowCap);

  // Small summit cairn / wooden trail marker at overlook edge
  const cairnBase = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.65, 0),
    assets.rockSlateMat
  );
  cairnBase.position.set(-2.4, 0.35, -7.8);
  group.add(cairnBase);

  const cairnTop = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.38, 0),
    assets.rockSlateMat
  );
  cairnTop.position.set(-2.4, 0.95, -7.8);
  group.add(cairnTop);

  return group;
}

export interface VillageDiorama {
  group: THREE.Group;
  itemGroups: Record<VillageItemId, THREE.Group>;
  chicks: THREE.Group[];
  campfireFlame: THREE.Mesh;
  updateVisibility: (unlocked: VillageItemId[], rescuedCount: number) => void;
  dispose: () => void;
}

export function createVillageDiorama(
  assets: SharedAssets,
  shadowTexture: THREE.Texture
): VillageDiorama {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const groundGeo = new THREE.CylinderGeometry(16, 18, 1.2, 24);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2fa,
    roughness: 0.84,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  group.add(ground);
  disposables.push(groundGeo, groundMat);

  const pondGeo = new THREE.CircleGeometry(3.2, 20);
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x2285a8,
    roughness: 0.2,
    metalness: 0.08,
  });
  const pond = new THREE.Mesh(pondGeo, pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-4.5, 0.02, 2.2);
  group.add(pond);
  disposables.push(pondGeo, pondMat);

  const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde29e });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c4132, roughness: 0.88 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x415b76, roughness: 0.9 });
  const auroraGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x5ee6fa,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  disposables.push(warmGlowMat, woodMat, stoneMat, auroraGlassMat);

  const makeIgloo = (domeMat: THREE.Material, x: number, z: number, scale: number, rotY: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      domeMat
    );
    dome.castShadow = true;
    dome.receiveShadow = true;
    g.add(dome);

    const tunnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.62, 1.1, 12, 1, false, 0, Math.PI),
      domeMat
    );
    tunnel.rotation.z = Math.PI / 2;
    tunnel.rotation.y = Math.PI / 2;
    tunnel.position.set(0, 0.0, 1.45);
    g.add(tunnel);

    const doorway = new THREE.Mesh(new THREE.CircleGeometry(0.45, 12), warmGlowMat);
    doorway.position.set(0, 0.32, 1.98);
    g.add(doorway);

    return g;
  };

  const iglooCozy = makeIgloo(assets.snowMat, -4.6, -4.2, 1.05, 0.45);
  group.add(iglooCozy);

  const iglooCrystal = makeIgloo(assets.iceCrystalMat, 4.8, -3.6, 1.15, -0.5);
  group.add(iglooCrystal);

  const iglooAurora = makeIgloo(auroraGlassMat, 0.2, -6.8, 1.35, 0);
  const spire = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), assets.featherMat);
  spire.position.set(0, 2.25, 0);
  iglooAurora.add(spire);
  group.add(iglooAurora);

  const decoLanterns = new THREE.Group();
  const lanternCoords: [number, number][] = [
    [-2.4, 1.4],
    [2.6, 1.6],
    [-2.8, -1.8],
    [2.8, -1.6],
  ];
  for (const [lx, lz] of lanternCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 8), woodMat);
    post.position.set(lx, 0.675, lz);
    post.castShadow = true;
    decoLanterns.add(post);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), warmGlowMat);
    lamp.position.set(lx, 1.42, lz);
    decoLanterns.add(lamp);
  }
  group.add(decoLanterns);

  const decoSnowman = new THREE.Group();
  decoSnowman.position.set(3.8, 0, 1.4);
  decoSnowman.rotation.y = -0.5;
  const sBot = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), assets.snowMat);
  sBot.position.y = 0.48;
  sBot.castShadow = true;
  decoSnowman.add(sBot);
  const sMid = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), assets.snowMat);
  sMid.position.y = 1.15;
  sMid.castShadow = true;
  decoSnowman.add(sMid);
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), assets.snowMat);
  sHead.position.y = 1.66;
  sHead.castShadow = true;
  decoSnowman.add(sHead);
  const sScarf = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.06, 10, 18), assets.magnetRedMat);
  sScarf.rotation.x = Math.PI / 2;
  sScarf.position.y = 1.44;
  decoSnowman.add(sScarf);
  group.add(decoSnowman);

  const decoHearth = new THREE.Group();
  decoHearth.position.set(-1.6, 0, 2.2);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), stoneMat);
    stone.position.set(Math.cos(ang) * 0.52, 0.12, Math.sin(ang) * 0.52);
    decoHearth.add(stone);
  }
  const campfireFlame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 10), warmGlowMat);
  campfireFlame.position.y = 0.35;
  decoHearth.add(campfireFlame);
  group.add(decoHearth);

  const decoPines = new THREE.Group();
  const pineCoords: [number, number, number][] = [
    [-7.4, -1.2, 0.9],
    [-6.6, -5.8, 1.1],
    [7.2, -1.8, 1.0],
    [6.4, -6.0, 0.85],
  ];
  for (const [px, pz, ps] of pineCoords) {
    const tree = buildObstacleMesh('frozen_tree', assets, 0).group;
    tree.position.set(px, 0, pz);
    tree.scale.setScalar(ps);
    decoPines.add(tree);
  }
  group.add(decoPines);

  const decoTotem = new THREE.Group();
  decoTotem.position.set(-5.8, 0, -0.4);
  const totemBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.5, 12), assets.darkIceMat);
  totemBase.position.y = 0.25;
  decoTotem.add(totemBase);
  const totemShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 2.2, 12),
    assets.iceCrystalMat
  );
  totemShaft.position.y = 1.6;
  totemShaft.castShadow = true;
  decoTotem.add(totemShaft);
  const totemCrown = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), assets.shieldIconMat);
  totemCrown.position.y = 3.0;
  decoTotem.add(totemCrown);
  group.add(decoTotem);

  const heroPadMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
  });
  const heroPad = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), heroPadMat);
  heroPad.rotation.x = -Math.PI / 2;
  heroPad.position.set(0, 0.02, 0.8);
  group.add(heroPad);
  disposables.push(heroPad.geometry, heroPadMat);

  const chicks: THREE.Group[] = [];
  const chickOffsets: [number, number, number][] = [
    [-2.4, 0, 0.6],
    [2.1, 0, 0.3],
    [-0.9, 0, -1.6],
    [1.3, 0, -1.8],
    [-3.1, 0, -2.4],
    [2.9, 0, -2.2],
  ];
  for (let i = 0; i < chickOffsets.length; i++) {
    const [cx, cy, cz] = chickOffsets[i];
    const chick = createBabyPenguin();
    chick.position.set(cx, cy, cz);
    chick.rotation.y = Math.atan2(-cx, 1.2 - cz);
    chick.visible = false;
    group.add(chick);
    chicks.push(chick);
  }

  const itemGroups: Record<VillageItemId, THREE.Group> = {
    igloo_cozy: iglooCozy,
    igloo_crystal: iglooCrystal,
    igloo_aurora: iglooAurora,
    deco_lanterns: decoLanterns,
    deco_snowman: decoSnowman,
    deco_hearth: decoHearth,
    deco_pines: decoPines,
    deco_totem: decoTotem,
  };

  return {
    group,
    itemGroups,
    chicks,
    campfireFlame,
    updateVisibility: (unlocked: VillageItemId[], rescuedTotal: number) => {
      (Object.keys(itemGroups) as VillageItemId[]).forEach((key) => {
        itemGroups[key].visible = unlocked.includes(key);
      });
      const shownChicks = Math.min(chicks.length, Math.max(1, rescuedTotal));
      chicks.forEach((c, idx) => {
        c.visible = idx < shownChicks;
      });
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}

/**
 * Visually clear Y-fork intersection without any text or popups:
 * Left = Calm cyan-lantern Safe Route; Right = Golden-crystal Adventure Route.
 */
export function buildBranchForkMesh(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();

  // Central snow & pine divider island splitting Left (Safe) vs Right (Adventure)
  const islandBase = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.48, 8.5, 6, 10),
    assets.snowMat
  );
  islandBase.rotation.x = Math.PI / 2;
  islandBase.scale.set(1.05, 0.45, 1.0);
  islandBase.position.set(0, 0.14, -7.2);
  group.add(islandBase);

  const markerPine = buildObstacleMesh('frozen_tree', assets, 0).group;
  markerPine.position.set(0, 0.05, -8.5);
  markerPine.scale.setScalar(0.75);
  group.add(markerPine);

  // Left (Safe Route) soft icy-blue lantern beacon posts
  for (const lz of [2.5, -4.5]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 2.3, 8),
      assets.trunkMat
    );
    post.position.set(-4.35, 1.15, lz);
    group.add(post);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), assets.icicleMat);
    orb.position.set(-4.35, 2.45, lz);
    group.add(orb);
  }

  // Right (Adventure Route) shimmering golden & aurora beacons
  for (const rz of [2.5, -4.5]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 2.6, 8),
      assets.darkIceMat
    );
    post.position.set(4.35, 1.3, rz);
    group.add(post);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), assets.fishMat);
    gem.position.set(4.35, 2.85, rz);
    group.add(gem);
  }

  // Subtle floor path chevrons guiding Left (icy cyan) vs Right (warm gold)
  const safeStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), assets.warningMat);
  safeStrip.rotation.x = -Math.PI / 2;
  safeStrip.position.set(-LANE_WIDTH, 0.03, 1.0);
  group.add(safeStrip);

  const advStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), assets.sparkleMat);
  advStrip.rotation.x = -Math.PI / 2;
  advStrip.position.set(LANE_WIDTH, 0.03, 1.0);
  group.add(advStrip);

  return group;
}

/**
 * Parallel sibling route strip visible off to the side during branching routes
 * so the alternative path visibly runs alongside before rejoining.
 */
export function buildSiblingRouteStrip(
  assets: SharedAssets,
  siblingType: 'safe' | 'adventure',
  side: -1 | 1,
  chunkLength: number
): THREE.Group {
  const group = new THREE.Group();
  const offsetX = side * 11.8;

  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, chunkLength),
    siblingType === 'safe' ? assets.snowMat : assets.iceFrostMat
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(offsetX, -0.08, 0);
  strip.receiveShadow = true;
  group.add(strip);

  for (const z of [-7, 5]) {
    if (siblingType === 'safe') {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.1, 2.1, 7),
        assets.trunkMat
      );
      post.position.set(offsetX + side * 1.9, 1.0, z);
      group.add(post);

      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), assets.icicleMat);
      orb.position.set(offsetX + side * 1.9, 2.2, z);
      group.add(orb);
    } else {
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 2.4, 5),
        assets.auroraCrystalMat
      );
      spire.position.set(offsetX + side * 1.9, 1.1, z);
      group.add(spire);
    }
  }

  return group;
}

/**
 * Glowing translucent turquoise & amethyst ice cave spanning all 3 lanes overhead.
 */
export function buildGlowingIceCaveMesh(assets: SharedAssets): THREE.Group {
  const group = new THREE.Group();
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.9, 0, 0),
    new THREE.Vector3(-4.5, 4.1, 0),
    new THREE.Vector3(0, 5.6, 0),
    new THREE.Vector3(4.5, 4.1, 0),
    new THREE.Vector3(4.9, 0, 0),
  ]);

  for (const zOff of [-7.5, -2.5, 2.5, 7.5]) {
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 18, 0.95, 7, false),
      assets.iceCrystalMat
    );
    rib.position.z = zOff;
    group.add(rib);

    const crystalCluster = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      zOff % 5 === 0 ? assets.auroraCrystalMat : assets.auroraVioletMat
    );
    crystalCluster.position.set(zOff > 0 ? -3.8 : 3.8, 2.8, zOff);
    group.add(crystalCluster);

    // High overhead icicle accents (always well above jump height > 4.2m)
    for (const ix of [-1.8, 0, 1.8]) {
      const stalactite = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.78, 6),
        assets.icicleMat
      );
      stalactite.rotation.x = Math.PI;
      stalactite.position.set(ix, 4.95 - Math.abs(ix) * 0.15, zOff);
      group.add(stalactite);
    }
  }

  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 20), assets.darkIceMat);
    wall.position.set(sx * 5.15, 1.8, 0);
    group.add(wall);
  }

  return group;
}

export interface CollapsingBridgeInstance {
  group: THREE.Group;
  hazardLane: -1 | 0 | 1;
  hazardSlab: THREE.Mesh;
  triggered: boolean;
  dropProgress: number;
}

export function buildCollapsingBridgeMesh(
  assets: SharedAssets,
  hazardLane: -1 | 0 | 1
): CollapsingBridgeInstance {
  const group = new THREE.Group();

  // Dark chasm beneath the bridge section
  const chasm = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 9.5), assets.chasmMat);
  chasm.rotation.x = -Math.PI / 2;
  chasm.position.y = 0.02;
  group.add(chasm);

  let hazardSlab!: THREE.Mesh;
  for (const lane of [-1, 0, 1] as const) {
    const isHazard = lane === hazardLane;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(LANE_WIDTH - 0.16, 0.24, 9.2),
      isHazard ? assets.auroraVioletMat : assets.iceFrostMat
    );
    slab.position.set(lane * LANE_WIDTH, 0.05, 0);
    slab.receiveShadow = true;
    group.add(slab);
    if (isHazard) {
      hazardSlab = slab;
      const warn = new THREE.Mesh(new THREE.PlaneGeometry(LANE_WIDTH - 0.3, 8.8), assets.warningMat);
      warn.rotation.x = -Math.PI / 2;
      warn.position.set(0, 0.13, 0);
      slab.add(warn);
    }
  }

  // Side ice bridge rails
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.85, 9.6), assets.iceCrystalMat);
    rail.position.set(sx * 4.55, 0.45, 0);
    group.add(rail);
  }

  return {
    group,
    hazardLane,
    hazardSlab,
    triggered: false,
    dropProgress: 0,
  };
}

export interface BackgroundAvalancheInstance {
  group: THREE.Group;
  side: -1 | 1;
  progress: number;
}

export function buildBackgroundAvalancheMesh(
  assets: SharedAssets,
  side: -1 | 1
): BackgroundAvalancheInstance {
  const group = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(1.1 + (i % 3) * 0.45, 10, 8),
      assets.snowMat
    );
    puff.position.set((i - 2.5) * 0.9, (i % 2) * 0.8, (i % 3) * 1.1);
    group.add(puff);
  }
  group.position.set(side * 22, 12, -40);
  return { group, side, progress: 0 };
}

export interface SharkRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  tailPivot: THREE.Group;
  leftFin: THREE.Mesh;
  rightFin: THREE.Mesh;
}

/**
 * Stylized Cartoon Storybook 3D shark that pursues the penguin during underwater chase stages.
 * Faces -Z (same forward direction as the penguin).
 */
export function createStorybookShark(assets: SharedAssets): SharkRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const torsoGeo = new THREE.SphereGeometry(0.66, 16, 14);
  torsoGeo.scale(0.95, 0.88, 2.35);
  const torso = new THREE.Mesh(torsoGeo, assets.sharkBodyMat);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const bellyGeo = new THREE.SphereGeometry(0.56, 14, 10);
  bellyGeo.scale(0.85, 0.56, 2.05);
  const belly = new THREE.Mesh(bellyGeo, assets.sharkBellyMat);
  belly.position.set(0, -0.22, -0.1);
  bodyPivot.add(belly);

  // Tall iconic dorsal fin
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 7), assets.sharkBodyMat);
  dorsal.scale.set(0.32, 1.0, 1.35);
  dorsal.rotation.x = 0.34;
  dorsal.position.set(0, 0.78, 0.15);
  dorsal.castShadow = true;
  bodyPivot.add(dorsal);

  // Swept pectoral fins
  const pecGeo = new THREE.ConeGeometry(0.24, 0.85, 6);
  pecGeo.scale(0.35, 1.0, 0.9);
  const leftFin = new THREE.Mesh(pecGeo, assets.sharkBodyMat);
  leftFin.position.set(-0.62, -0.12, -0.28);
  leftFin.rotation.z = Math.PI * 0.42;
  leftFin.rotation.y = 0.35;
  bodyPivot.add(leftFin);

  const rightFin = new THREE.Mesh(pecGeo, assets.sharkBodyMat);
  rightFin.position.set(0.62, -0.12, -0.28);
  rightFin.rotation.z = -Math.PI * 0.42;
  rightFin.rotation.y = -0.35;
  bodyPivot.add(rightFin);

  // Expressive storybook eyes
  const eyeGeo = new THREE.SphereGeometry(0.085, 10, 8);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, assets.fishEyeMat);
    eye.position.set(sx * 0.42, 0.16, -0.96);
    bodyPivot.add(eye);
  }

  // Stylized toothy grin strip
  const grin = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.045, 6, 12, Math.PI),
    assets.snowMat
  );
  grin.rotation.x = Math.PI * 0.78;
  grin.position.set(0, -0.16, -1.24);
  bodyPivot.add(grin);

  // Articulated sweeping tail fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.02, 1.42);
  bodyPivot.add(tailPivot);

  const upperTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.92, 6), assets.sharkBodyMat);
  upperTail.scale.set(0.25, 1.0, 1.0);
  upperTail.rotation.x = 0.55;
  upperTail.position.set(0, 0.34, 0.32);
  tailPivot.add(upperTail);

  const lowerTail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 6), assets.sharkBodyMat);
  lowerTail.scale.set(0.25, 1.0, 1.0);
  lowerTail.rotation.x = Math.PI - 0.58;
  lowerTail.position.set(0, -0.24, 0.25);
  tailPivot.add(lowerTail);

  return { group, bodyPivot, tailPivot, leftFin, rightFin };
}

export const OCEAN_SURFACE_Y = -0.35;
export const OCEAN_FLOOR_Y = -4.65;

/**
 * Custom GLSL ShaderMaterial for the animated ocean surface (rippling waves, sunlit caustics,
 * underside Snell's-window glow when submerged, and seamless exponential fog falloff).
 */
export function createOceanSurfaceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSubmerged: { value: 0 },
      uFogColor: { value: new THREE.Color(0x1689b2) },
      uFogDensity: { value: 0.018 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      varying float vFogDist;

      void main() {
        vec3 pos = position;
        vec4 worldBase = modelMatrix * vec4(pos, 1.0);
        float wave = sin(worldBase.x * 0.28 + uTime * 2.1) * 0.13
                   + cos(worldBase.z * 0.24 - uTime * 1.8) * 0.11
                   + sin((worldBase.x + worldBase.z) * 0.42 + uTime * 2.7) * 0.05;
        worldBase.y += wave;
        vWorldPos = worldBase.xyz;
        vWave = wave;
        vec4 mvPos = viewMatrix * worldBase;
        vFogDist = length(mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSubmerged;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec3 vWorldPos;
      varying float vWave;
      varying float vFogDist;

      void main() {
        float c1 = sin(vWorldPos.x * 0.85 + uTime * 1.9) * cos(vWorldPos.z * 0.72 - uTime * 1.5);
        float c2 = sin(vWorldPos.x * 1.4 - uTime * 2.4 + vWorldPos.z * 0.65);
        float caustic = smoothstep(0.32, 0.92, 0.5 + 0.35 * c1 + 0.25 * c2);

        vec3 aboveBase = vec3(0.09, 0.58, 0.78);
        vec3 aboveCrest = vec3(0.45, 0.92, 0.99);
        vec3 aboveCol = mix(aboveBase, aboveCrest, clamp(vWave * 3.2 + 0.38, 0.0, 1.0));
        aboveCol += vec3(0.28, 0.38, 0.42) * caustic;

        vec3 underBase = vec3(0.06, 0.44, 0.68);
        vec3 underGlow = vec3(0.42, 0.94, 1.0);
        vec3 underCol = mix(underBase, underGlow, clamp(caustic * 0.82 + vWave * 2.0 + 0.2, 0.0, 1.0));

        vec3 col = mix(aboveCol, underCol, uSubmerged);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDist * vFogDist);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        float alpha = mix(0.86, 0.72, uSubmerged);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export interface UnderwaterAmbientFish {
  mesh: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
}

export interface UnderwaterChunkProps {
  group: THREE.Group;
  ambientFish: UnderwaterAmbientFish[];
  kelpBlades: THREE.Object3D[];
}

function buildSculptedSeabedMesh(
  oceanFloorMat: THREE.Material,
  chunkLength: number,
  seed: number,
  mode: 'full' | 'entry' | 'exit'
): THREE.Mesh {
  const segX = 28;
  const segZ = 8;
  const zLen = mode === 'entry' ? 16.5 : mode === 'exit' ? 13.0 : chunkLength;
  const geo = new THREE.PlaneGeometry(176, zLen, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const absX = Math.abs(x);

    // Gently undulating sand dunes across center + rising underwater ridges & sea mountains on sides
    const sandRipple = Math.sin(x * 0.45 + seed * 0.7) * 0.14 + Math.cos(z * 0.55) * 0.12;
    let ridgeLift = 0;
    if (absX > 6.5) {
      const sideT = Math.min(1, (absX - 6.5) / 28);
      ridgeLift =
        sideT * sideT * 5.8 +
        Math.sin(x * 0.18 + z * 0.25 + seed) * 1.15 * sideT;
    }

    let depthOffset = 0;
    if (mode === 'entry') {
      // Slope from shallow underwater cliff base down to full seabed
      const t = THREE.MathUtils.clamp((zLen * 0.5 - z) / zLen, 0, 1);
      depthOffset = THREE.MathUtils.lerp(2.75, 0, t);
    } else if (mode === 'exit') {
      // Slope from full seabed up toward the icy shore ramp
      const t = THREE.MathUtils.clamp((zLen * 0.5 - z) / zLen, 0, 1);
      depthOffset = THREE.MathUtils.lerp(0, 4.45, t);
    }

    posAttr.setY(i, sandRipple + ridgeLift + depthOffset);
  }
  geo.computeVertexNormals();

  const floorMesh = new THREE.Mesh(geo, oceanFloorMat);
  floorMesh.receiveShadow = true;
  if (mode === 'entry') {
    floorMesh.position.set(0, OCEAN_FLOOR_Y, -4.8);
  } else if (mode === 'exit') {
    floorMesh.position.set(0, OCEAN_FLOOR_Y, 6.9);
  } else {
    floorMesh.position.set(0, OCEAN_FLOOR_Y, 0);
  }
  return floorMesh;
}

function populateSeaLifeAndCorals(
  group: THREE.Group,
  assets: SharedAssets,
  sunRayMat: THREE.MeshBasicMaterial,
  ambientFish: UnderwaterAmbientFish[],
  kelpBlades: THREE.Object3D[],
  zMin: number,
  zMax: number,
  seed: number,
  density: number
): void {
  const coralMats = [assets.coralPinkMat, assets.coralOrangeMat, assets.coralVioletMat];

  // Surrounding coral reefs, underwater mountains & swaying kelp gardens extending outward in all directions
  for (const side of [-1, 1]) {
    for (let k = 0; k < density; k++) {
      const t = (k + 0.5) / density;
      const zOff = THREE.MathUtils.lerp(zMax, zMin, t);
      const distOut = 6.2 + ((seed + k * 3) % 5) * 3.6;
      const baseFloorY = OCEAN_FLOOR_Y + (distOut > 9 ? (distOut - 7) * 0.14 : 0);

      // Underwater rock / reef outcrop
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.1 + (k % 3) * 0.45, 0),
        k % 2 === 0 ? assets.rockSlateMat : assets.rockDarkMat
      );
      rock.scale.set(1.35, 0.85 + (k % 2) * 0.4, 1.2);
      rock.position.set(side * distOut, baseFloorY + 0.35, zOff);
      rock.rotation.y = seed + k * 0.9;
      group.add(rock);

      // Multi-branch coral cluster on top of rocks
      const coralMat = coralMats[(seed + k + (side > 0 ? 1 : 0)) % coralMats.length];
      for (let b = -1; b <= 1; b++) {
        const branch = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.18, 0.72 + Math.abs(b) * 0.25, 5, 8),
          coralMat
        );
        branch.position.set(
          side * (distOut - 0.5) + b * 0.34,
          baseFloorY + 0.95,
          zOff + b * 0.2
        );
        branch.rotation.z = b * 0.26;
        group.add(branch);
      }

      // Tall swaying seaweed / kelp stalks
      const kelpGeo = new THREE.PlaneGeometry(0.42, 3.1 + (k % 2) * 0.75, 2, 6);
      kelpGeo.translate(0, 1.55, 0);
      const kelp = new THREE.Mesh(kelpGeo, assets.kelpGreenMat);
      kelp.position.set(side * (5.4 + (k % 3) * 2.2), OCEAN_FLOOR_Y + 0.1, zOff + 0.9);
      kelp.rotation.y = side * 0.45 + k * 0.3;
      group.add(kelp);
      kelpBlades.push(kelp);
    }

    // Distant underwater sea mountains framing the deep horizon
    const seaMount = new THREE.Mesh(
      new THREE.ConeGeometry(7.2, 8.5 + (seed % 3) * 2.2, 7),
      assets.rockDarkMat
    );
    seaMount.position.set(side * (28 + (seed % 3) * 4), OCEAN_FLOOR_Y + 2.8, (seed % 2 === 0 ? -4 : 4));
    group.add(seaMount);

    // Angled sunlight rays filtering down from the ocean surface
    for (let r = 0; r < 2; r++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.8), sunRayMat);
      const rx = side * (3.2 + r * 5.8);
      const rz = THREE.MathUtils.lerp(zMax, zMin, (r + 0.4) / 2);
      ray.position.set(rx, -1.9, rz);
      ray.rotation.z = side * -0.16;
      ray.rotation.y = side * 0.22;
      group.add(ray);
    }
  }

  // Central overhead sunbeam shaft
  const centerRay = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.2), sunRayMat);
  centerRay.position.set(((seed % 3) - 1) * 2.2, -1.8, (zMin + zMax) * 0.5);
  centerRay.rotation.z = -0.14;
  group.add(centerRay);

  // Small schools of colorful reef fish swimming at varying 3D depths
  const schoolCount = Math.max(3, density + 1);
  const fishMatChoices = [
    assets.coralOrangeMat,
    assets.coralPinkMat,
    assets.fishFinMat,
    assets.auroraCrystalMat,
    assets.coralVioletMat,
  ];
  for (let i = 0; i < schoolCount; i++) {
    const school = new THREE.Group();
    const schoolMat = fishMatChoices[(seed + i) % fishMatChoices.length];
    const side = i % 2 === 0 ? -1 : 1;
    const baseX = side * (2.6 + (i % 4) * 2.4);
    const baseY = OCEAN_FLOOR_Y + 1.15 + (i % 4) * 0.78;
    const baseZ = THREE.MathUtils.lerp(zMax - 1.5, zMin + 1.5, (i + 0.5) / schoolCount);

    const fishInSchool = 3 + (i % 2);
    for (let f = 0; f < fishInSchool; f++) {
      const miniFish = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), schoolMat);
      body.scale.set(0.65, 0.9, 1.6);
      miniFish.add(body);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 5), assets.fishFinMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.z = 0.18;
      miniFish.add(tail);

      miniFish.position.set((f - 1) * 0.36, ((f % 2) - 0.5) * 0.28, f * 0.34);
      school.add(miniFish);
    }
    school.position.set(baseX, baseY, baseZ);
    group.add(school);
    ambientFish.push({
      mesh: school,
      baseX,
      baseY,
      baseZ,
      speed: 1.45 + (i % 3) * 0.45,
      phase: seed * 0.9 + i * 1.4,
    });
  }
}

/**
 * Full-width stylized 3D ocean environment (no road/curbs): sculpted sandy seabed extending
 * in all directions, animated overhead ocean surface, coral reefs, swaying kelp, underwater
 * mountains, sun rays, and colorful swimming fish schools.
 */
export function buildUnderwaterChunkProps(
  assets: SharedAssets,
  oceanFloorMat: THREE.Material,
  oceanSurfaceShaderMat: THREE.Material,
  sunRayMat: THREE.MeshBasicMaterial,
  chunkLength: number,
  seed: number
): UnderwaterChunkProps {
  const group = new THREE.Group();
  const ambientFish: UnderwaterAmbientFish[] = [];
  const kelpBlades: THREE.Object3D[] = [];

  // Continuous 176m-wide sculpted seabed
  const seabed = buildSculptedSeabedMesh(oceanFloorMat, chunkLength, seed, 'full');
  group.add(seabed);

  // Shimmering animated ocean water surface overhead
  const surfaceGeo = new THREE.PlaneGeometry(176, chunkLength, 20, 6);
  surfaceGeo.rotateX(-Math.PI / 2);
  const surfaceMesh = new THREE.Mesh(surfaceGeo, oceanSurfaceShaderMat);
  surfaceMesh.position.set(0, OCEAN_SURFACE_Y, 0);
  group.add(surfaceMesh);

  populateSeaLifeAndCorals(
    group,
    assets,
    sunRayMat,
    ambientFish,
    kelpBlades,
    -chunkLength * 0.46,
    chunkLength * 0.46,
    seed,
    4
  );

  return { group, ambientFish, kelpBlades };
}

/**
 * Ocean Entry Chunk: Snowy ice coastal platform (+13m to +2.2m) ending in a clear icy
 * diving cliff overlooking open shimmering turquoise ocean water stretching ahead (+2.2m to -13m).
 */
export function buildOceanEntryMesh(
  assets: SharedAssets,
  snowTrackMat: THREE.Material,
  snowCurbMat: THREE.Material,
  oceanFloorMat: THREE.Material,
  oceanSurfaceShaderMat: THREE.Material,
  sunRayMat: THREE.MeshBasicMaterial,
  chunkLength: number,
  seed: number
): UnderwaterChunkProps {
  const group = new THREE.Group();
  const ambientFish: UnderwaterAmbientFish[] = [];
  const kelpBlades: THREE.Object3D[] = [];

  // 1. Ice & Snow Coastal Diving Platform (+13 down to +2.2 -> 10.8m long)
  const platLen = 10.8;
  const platCenterZ = chunkLength * 0.5 - platLen * 0.5;
  const platGeo = new THREE.BoxGeometry(9.2, 1.8, platLen);
  const platSlab = new THREE.Mesh(platGeo, assets.iceFrostMat);
  platSlab.position.set(0, -0.92, platCenterZ);
  platSlab.receiveShadow = true;
  group.add(platSlab);

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(9.0, platLen), snowTrackMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.01, platCenterZ);
  deck.receiveShadow = true;
  group.add(deck);

  const curbGeo = new THREE.CylinderGeometry(0.62, 0.72, platLen, 10);
  curbGeo.rotateX(Math.PI / 2);
  for (const sx of [-1, 1]) {
    const curb = new THREE.Mesh(curbGeo, snowCurbMat);
    curb.position.set(sx * 4.82, -0.22, platCenterZ);
    group.add(curb);

    const cliffIce = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 6), assets.iceCrystalMat);
    cliffIce.position.set(sx * 5.8, 0.6, 2.2);
    group.add(cliffIce);
  }

  // Crisp icy diving ledge & cresting shoreline foam right at z = +2.2
  const edgeLip = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.34, 0.55), assets.icicleMat);
  edgeLip.position.set(0, -0.02, 2.2);
  group.add(edgeLip);

  const shoreFoam = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 0.9), assets.snowMat);
  shoreFoam.position.set(0, OCEAN_SURFACE_Y + 0.05, 1.9);
  group.add(shoreFoam);

  // 2. Open Ocean Water Surface starting cleanly ahead of the ice shelf (extending both sides & forward)
  const seaLen = chunkLength * 0.5 + 2.2;
  const seaCenterZ = (2.2 - chunkLength * 0.5) * 0.5;
  const seaGeo = new THREE.PlaneGeometry(176, seaLen, 20, 6);
  seaGeo.rotateX(-Math.PI / 2);
  const seaSurface = new THREE.Mesh(seaGeo, oceanSurfaceShaderMat);
  seaSurface.position.set(0, OCEAN_SURFACE_Y, seaCenterZ);
  group.add(seaSurface);

  // Flanking coastal ocean water beside the platform (+13 to +2.2) so there are no empty gaps
  for (const sx of [-1, 1]) {
    const sideSeaGeo = new THREE.PlaneGeometry(82, platLen, 8, 4);
    sideSeaGeo.rotateX(-Math.PI / 2);
    const sideSea = new THREE.Mesh(sideSeaGeo, oceanSurfaceShaderMat);
    sideSea.position.set(sx * 46.5, OCEAN_SURFACE_Y, platCenterZ);
    group.add(sideSea);
  }

  // 3. Underwater seabed descending & initial coral/fish visible beneath the clear turquoise surface
  const seabed = buildSculptedSeabedMesh(oceanFloorMat, chunkLength, seed, 'entry');
  group.add(seabed);

  populateSeaLifeAndCorals(group, assets, sunRayMat, ambientFish, kelpBlades, -11.5, 0.5, seed, 3);

  return { group, ambientFish, kelpBlades };
}

/**
 * Ocean Exit Chunk: Submerged ocean water & gently rising icy shore ramp (+13m to +1.2m)
 * transitioning smoothly onto the snowy running trail (+1.2m to -13m).
 */
export function buildOceanExitMesh(
  assets: SharedAssets,
  snowTrackMat: THREE.Material,
  snowCurbMat: THREE.Material,
  oceanFloorMat: THREE.Material,
  oceanSurfaceShaderMat: THREE.Material,
  sunRayMat: THREE.MeshBasicMaterial,
  chunkLength: number,
  seed: number
): UnderwaterChunkProps {
  const group = new THREE.Group();
  const ambientFish: UnderwaterAmbientFish[] = [];
  const kelpBlades: THREE.Object3D[] = [];

  // 1. Ocean water surface covering the entry half (+13 down to +1.2)
  const seaLen = chunkLength * 0.5 - 1.2;
  const seaCenterZ = (chunkLength * 0.5 + 1.2) * 0.5;
  const seaGeo = new THREE.PlaneGeometry(176, seaLen, 20, 6);
  seaGeo.rotateX(-Math.PI / 2);
  const seaSurface = new THREE.Mesh(seaGeo, oceanSurfaceShaderMat);
  seaSurface.position.set(0, OCEAN_SURFACE_Y, seaCenterZ);
  group.add(seaSurface);

  // Ascending underwater glacier/sand seabed ramp leading up to the exit ice shelf
  const seabed = buildSculptedSeabedMesh(oceanFloorMat, chunkLength, seed, 'exit');
  group.add(seabed);

  // Sleek glowing ice exit ramp visible underwater as the penguin swims up to breach
  const rampGeo = new THREE.BoxGeometry(9.2, 0.55, 8.5);
  const exitRamp = new THREE.Mesh(rampGeo, assets.iceFrostMat);
  exitRamp.position.set(0, -1.65, 5.2);
  exitRamp.rotation.x = 0.36;
  group.add(exitRamp);

  // 2. Snowy Landing Trail resuming from z = +1.2 to z = -13
  const landLen = chunkLength * 0.5 + 1.2;
  const landCenterZ = (1.2 - chunkLength * 0.5) * 0.5;
  const landBase = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 1.4, landLen),
    assets.iceFrostMat
  );
  landBase.position.set(0, -0.72, landCenterZ);
  group.add(landBase);

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(9.0, landLen), snowTrackMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.01, landCenterZ);
  deck.receiveShadow = true;
  group.add(deck);

  const curbGeo = new THREE.CylinderGeometry(0.62, 0.72, landLen, 10);
  curbGeo.rotateX(Math.PI / 2);
  for (const sx of [-1, 1]) {
    const curb = new THREE.Mesh(curbGeo, snowCurbMat);
    curb.position.set(sx * 4.82, -0.22, landCenterZ);
    group.add(curb);

    const sideIce = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.0, 6), assets.iceCrystalMat);
    sideIce.position.set(sx * 5.8, 0.6, 1.2);
    group.add(sideIce);

    // Coastal water flanking the newly breached shore
    const sideSeaGeo = new THREE.PlaneGeometry(82, landLen, 8, 4);
    sideSeaGeo.rotateX(-Math.PI / 2);
    const sideSea = new THREE.Mesh(sideSeaGeo, oceanSurfaceShaderMat);
    sideSea.position.set(sx * 46.5, OCEAN_SURFACE_Y, landCenterZ);
    group.add(sideSea);
  }

  const shoreFoam = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 0.9), assets.snowMat);
  shoreFoam.position.set(0, OCEAN_SURFACE_Y + 0.05, 1.2);
  group.add(shoreFoam);

  populateSeaLifeAndCorals(group, assets, sunRayMat, ambientFish, kelpBlades, 3.0, 11.8, seed, 2);

  return { group, ambientFish, kelpBlades };
}

/**
 * Builds launch & landing floating ice platforms separated by a crisp 14m open chasm
 * so the penguin jumps and glides from the near ledge to the far snow ledge.
 */
export function buildBrokenIceGapMesh(
  assets: SharedAssets,
  chunkLength: number
): THREE.Group {
  const group = new THREE.Group();
  const halfLen = chunkLength * 0.5;
  const ledgeLen = 5.6;

  // Deep icy ocean abyss visible below the gap
  const abyssWater = new THREE.Mesh(new THREE.PlaneGeometry(14, chunkLength - 2), assets.chasmMat);
  abyssWater.rotation.x = -Math.PI / 2;
  abyssWater.position.set(0, -3.2, 0);
  group.add(abyssWater);

  // Near launch platform (+Z side) & far landing platform (-Z side)
  for (const dir of [1, -1] as const) {
    const centerZ = dir * (halfLen - ledgeLen * 0.5);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 1.1, ledgeLen),
      assets.iceFrostMat
    );
    slab.position.set(0, -0.55, centerZ);
    slab.receiveShadow = true;
    group.add(slab);

    const snowTop = new THREE.Mesh(
      new THREE.BoxGeometry(9.05, 0.16, ledgeLen + 0.08),
      assets.snowMat
    );
    snowTop.position.set(0, -0.02, centerZ);
    snowTop.receiveShadow = true;
    group.add(snowTop);

    // Glowing cyan ice cliff face at the chasm edge so jump timing is unmistakable
    const edgeLip = new THREE.Mesh(
      new THREE.BoxGeometry(9.1, 0.24, 0.36),
      assets.icicleMat
    );
    edgeLip.position.set(0, 0.05, dir * (halfLen - ledgeLen));
    group.add(edgeLip);
  }

  return group;
}
