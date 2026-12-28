import * as THREE from 'three';
import {
  RING_ROAD,
  SIDE_QUESTS,
  WORLD_BOUNDS,
  WORLD_PALETTE,
  WORLD_ZONES,
  type ColliderCircle,
  type SideQuest,
  type SideQuestId,
  type WorldZone,
} from './constants';
import type { WorldMaterials } from './materials';
import {
  createGrassTexture,
  createProjectBoardTexture,
  createRoadTexture,
  createSignpostTexture,
  createZonePadTexture,
} from './textures';

export interface KnockableProp {
  mesh: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  rz: number;
  vrx: number;
  vrz: number;
  radius: number;
  homeX: number;
  homeZ: number;
  restY: number;
}

export interface SideQuestVisual {
  id: SideQuestId;
  beacon: THREE.Object3D;
  beaconBaseY: number;
  padRing: THREE.Mesh;
  padRingMat: THREE.MeshBasicMaterial;
  beaconMat: THREE.MeshStandardMaterial;
  discovered: boolean;
}

export interface WorldBuildResult {
  colliders: ColliderCircle[];
  clickables: THREE.Object3D[];
  zonePads: Map<string, THREE.Mesh>;
  sideQuestVisuals: Map<SideQuestId, SideQuestVisual>;
  clouds: Array<{ mesh: THREE.Object3D; speed: number; baseX: number; range: number }>;
  waterMesh: THREE.Mesh;
  duckMesh: THREE.Object3D | null;
  serverLights: THREE.MeshStandardMaterial[];
  props: KnockableProp[];
  dispose: () => void;
}

function createRadialPatchTexture(hexColor: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.14, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.94)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.8)`);
  grad.addColorStop(0.85, `rgba(${r},${g},${b},0.32)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0.0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSideQuestPadTexture(label: string, accentCss: string, anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = accentCss;
  ctx.setLineDash([18, 12]);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = accentCss;
  ctx.font = 'bold 44px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  return tex;
}

/**
 * Builds the expanded 5-biome circular world inspired by Bruno Simon:
 * five distinct landscapes spaced generously along a 38-unit ring road,
 * scenic roadside lantern bollards, 5 clickable Side Quests between worlds,
 * central CHESKA welcome island, biome trees, drifting clouds, and landmarks.
 */
export function buildPortfolioWorld(
  scene: THREE.Scene,
  materials: WorldMaterials,
  anisotropy: number
): WorldBuildResult {
  const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];
  const colliders: ColliderCircle[] = [];
  const clickables: THREE.Object3D[] = [];
  const zonePads = new Map<string, THREE.Mesh>();
  const sideQuestVisuals = new Map<SideQuestId, SideQuestVisual>();
  const clouds: Array<{ mesh: THREE.Object3D; speed: number; baseX: number; range: number }> = [];
  const props: KnockableProp[] = [];
  const serverLights: THREE.MeshStandardMaterial[] = [];

  const grassTex = createGrassTexture(anisotropy);
  const roadTex = createRoadTexture(anisotropy);
  grassTex.repeat.set(16, 16);
  roadTex.repeat.set(18, 1);
  disposables.push(grassTex, roadTex);

  // 1. Wide base terrain canvas
  const groundGeo = new THREE.PlaneGeometry(WORLD_BOUNDS.terrainSize, WORLD_BOUNDS.terrainSize, 1, 1);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.94,
    metalness: 0.0,
  });
  disposables.push(groundGeo, groundMat);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  // 1b. Five large softly blended biome ground zones around each world landmark!
  const patchGeo = new THREE.PlaneGeometry(58, 58);
  patchGeo.rotateX(-Math.PI / 2);
  disposables.push(patchGeo);
  WORLD_ZONES.forEach((zone, idx) => {
    const patchTex = createRadialPatchTexture(zone.biome.groundHex);
    const patchMat = new THREE.MeshStandardMaterial({
      map: patchTex,
      transparent: true,
      roughness: 0.95,
      depthWrite: false,
    });
    disposables.push(patchTex, patchMat);
    const patch = new THREE.Mesh(patchGeo, patchMat);
    const px = Math.sin(zone.ringAngle) * 44;
    const pz = Math.cos(zone.ringAngle) * 44;
    patch.position.set(px, 0.01 + idx * 0.002, pz);
    patch.receiveShadow = true;
    scene.add(patch);
  });

  // 2. Smooth 128-segment circular Ring Road (radius 38, width 4.4)
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.9,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.roadBorder,
    roughness: 0.92,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  disposables.push(roadMat, curbMat);

  const borderRingGeo = new THREE.RingGeometry(
    RING_ROAD.radius - RING_ROAD.width / 2 - 0.55,
    RING_ROAD.radius + RING_ROAD.width / 2 + 0.55,
    128
  );
  borderRingGeo.rotateX(-Math.PI / 2);
  disposables.push(borderRingGeo);
  const borderRing = new THREE.Mesh(borderRingGeo, curbMat);
  borderRing.position.y = 0.022;
  borderRing.receiveShadow = true;
  scene.add(borderRing);

  const mainRingGeo = new THREE.RingGeometry(
    RING_ROAD.radius - RING_ROAD.width / 2,
    RING_ROAD.radius + RING_ROAD.width / 2,
    128
  );
  mainRingGeo.rotateX(-Math.PI / 2);
  disposables.push(mainRingGeo);
  const mainRing = new THREE.Mesh(mainRingGeo, roadMat);
  mainRing.position.y = 0.036;
  mainRing.receiveShadow = true;
  scene.add(mainRing);

  // Dashed cream road centerlines (gives tremendous sense of speed in close-up camera!)
  const dashCount = 60;
  const dashGeo = new THREE.BoxGeometry(0.18, 0.02, 1.8);
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.85 });
  disposables.push(dashGeo, dashMat);
  const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dashCount; i++) {
    const a = (i / dashCount) * Math.PI * 2;
    dummy.position.set(
      Math.sin(a) * RING_ROAD.radius,
      0.045,
      Math.cos(a) * RING_ROAD.radius
    );
    dummy.rotation.set(0, a + Math.PI / 2, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  }
  dashInst.computeBoundingSphere();
  scene.add(dashInst);

  // Roadside cozy lantern bollards spaced smoothly along the outer shoulder for parallax & speed cues
  const bollardPostGeo = new THREE.CylinderGeometry(0.1, 0.13, 1.15, 8);
  const bollardCapGeo = new THREE.SphereGeometry(0.14, 10, 8);
  disposables.push(bollardPostGeo, bollardCapGeo);
  const bollardCount = 32;
  const bollardPosts = new THREE.InstancedMesh(bollardPostGeo, materials.woodDark, bollardCount);
  const bollardCaps = new THREE.InstancedMesh(bollardCapGeo, materials.windowGlow, bollardCount);
  let bIdx = 0;
  for (let i = 0; i < bollardCount; i++) {
    const a = (i / bollardCount) * Math.PI * 2;
    const isNearZone = WORLD_ZONES.some((z) => {
      let d = Math.abs(z.ringAngle - a);
      if (d > Math.PI) d = Math.PI * 2 - d;
      return d < 0.14;
    });
    const isNearQuest = SIDE_QUESTS.some((q) => {
      let d = Math.abs(q.ringAngle - a);
      if (d > Math.PI) d = Math.PI * 2 - d;
      return d < 0.11;
    });
    if (isNearZone || isNearQuest) continue;
    const side = i % 2 === 0 ? RING_ROAD.radius + RING_ROAD.width / 2 + 1.35 : RING_ROAD.radius - RING_ROAD.width / 2 - 1.35;
    const bx = Math.sin(a) * side;
    const bz = Math.cos(a) * side;

    dummy.position.set(bx, 0.575, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bollardPosts.setMatrixAt(bIdx, dummy.matrix);

    dummy.position.set(bx, 1.22, bz);
    dummy.updateMatrix();
    bollardCaps.setMatrixAt(bIdx, dummy.matrix);
    bIdx++;
  }
  bollardPosts.count = bIdx;
  bollardCaps.count = bIdx;
  bollardPosts.castShadow = true;
  bollardPosts.computeBoundingSphere();
  bollardCaps.computeBoundingSphere();
  scene.add(bollardPosts, bollardCaps);

  // Subtle decorative cream cobblestone ring enclosing the central monument island
  const islandCurbGeo = new THREE.RingGeometry(11.6, 12.1, 64);
  islandCurbGeo.rotateX(-Math.PI / 2);
  disposables.push(islandCurbGeo);
  const islandCurb = new THREE.Mesh(islandCurbGeo, curbMat);
  islandCurb.position.y = 0.03;
  islandCurb.receiveShadow = true;
  scene.add(islandCurb);

  // Scenic connecting boardwalk path from central island down toward the car spawn at (0, 38)
  const spawnPathGeo = new THREE.BoxGeometry(3.2, 0.038, RING_ROAD.radius - 12.2);
  disposables.push(spawnPathGeo);
  const spawnPath = new THREE.Mesh(spawnPathGeo, curbMat);
  spawnPath.position.set(0, 0.025, 12.2 + (RING_ROAD.radius - 12.2) / 2);
  spawnPath.receiveShadow = true;
  scene.add(spawnPath);

  // Driveway spurs outward to each of the 5 zone landmarks
  WORLD_ZONES.forEach((z) => {
    const dx = z.landmarkPosition[0] - z.padPosition[0];
    const dz = z.landmarkPosition[1] - z.padPosition[1];
    const len = Math.hypot(dx, dz) * 0.72;
    const spurGeo = new THREE.BoxGeometry(3.0, 0.04, len);
    disposables.push(spurGeo);
    const spur = new THREE.Mesh(spurGeo, roadMat);
    spur.position.set(z.padPosition[0] + dx * 0.34, 0.028, z.padPosition[1] + dz * 0.34);
    spur.rotation.y = Math.atan2(dx, dz);
    spur.receiveShadow = true;
    scene.add(spur);
  });

  // 3. Central Monument Island: giant "CHESKA" blocks + portrait stand
  buildWelcomeLetters(scene, materials, disposables, colliders);
  buildPortraitStand(scene, materials, anisotropy, disposables, colliders, clickables);

  // 4. Rolling distant hills colored to match their nearest biome!
  const hillGeo = new THREE.SphereGeometry(1, 20, 14);
  disposables.push(hillGeo);
  const hillConfigs = [
    { x: -72, z: -48, sx: 28, sy: 12, sz: 24, col: 0x5c7d48 }, // Meadow
    { x: -30, z: -84, sx: 30, sy: 14, sz: 24, col: 0xc2978c }, // Blossom
    { x: 26, z: -82, sx: 32, sy: 13, sz: 24, col: 0xba8e85 },  // Blossom
    { x: 76, z: -36, sx: 28, sy: 13, sz: 26, col: 0x996d43 },  // Amber Grove
    { x: 82, z: 24, sx: 26, sy: 12, sz: 28, col: 0x4b6260 },   // Pine Ridge
    { x: 46, z: 72, sx: 30, sy: 14, sz: 24, col: 0x455a58 },   // Pine Ridge
    { x: -48, z: 70, sx: 30, sy: 12, sz: 24, col: 0x4b7f72 },  // Mint Cove
    { x: -80, z: 22, sx: 28, sy: 11, sz: 26, col: 0x4e8475 },  // Mint Cove
  ];
  hillConfigs.forEach((h) => {
    const hMat = new THREE.MeshStandardMaterial({
      color: h.col,
      roughness: 0.96,
      metalness: 0.0,
    });
    disposables.push(hMat);
    const hill = new THREE.Mesh(hillGeo, hMat);
    hill.scale.set(h.sx, h.sy, h.sz);
    hill.position.set(h.x, -h.sy * 0.28, h.z);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  // 5. Build the 5 Main Portfolio Worlds around the ring road
  let waterMesh!: THREE.Mesh;

  WORLD_ZONES.forEach((zone) => {
    const padTex = createZonePadTexture(zone.number, zone.subtitle, zone.accentCss, anisotropy);
    disposables.push(padTex);
    const padGeo = new THREE.CircleGeometry(zone.padRadius, 40);
    padGeo.rotateX(-Math.PI / 2);
    const padMat = new THREE.MeshStandardMaterial({
      map: padTex,
      transparent: true,
      opacity: 1,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    disposables.push(padGeo, padMat);

    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(zone.padPosition[0], 0.05, zone.padPosition[1]);
    pad.receiveShadow = true;
    pad.userData = { zoneId: zone.id };
    pad.layers.enable(1);
    scene.add(pad);
    zonePads.set(zone.id, pad);
    clickables.push(pad);

    // Painted wooden signpost placed cleanly on the outer road shoulder
    const signGroup = buildSignpost(zone, materials, anisotropy, disposables);
    const dirX = zone.landmarkPosition[0] - zone.padPosition[0];
    const dirZ = zone.landmarkPosition[1] - zone.padPosition[1];
    const len = Math.hypot(dirX, dirZ) || 1;
    const perpX = -dirZ / len;
    const perpZ = dirX / len;
    signGroup.position.set(
      zone.padPosition[0] + (dirX / len) * 4.2 + perpX * 3.6,
      0,
      zone.padPosition[1] + (dirZ / len) * 4.2 + perpZ * 3.6
    );
    signGroup.rotation.y = zone.ringAngle + Math.PI;
    signGroup.traverse((child) => {
      child.userData = { zoneId: zone.id };
      if ((child as THREE.Mesh).isMesh) {
        child.layers.enable(1);
        clickables.push(child);
      }
    });
    scene.add(signGroup);
    colliders.push({ x: signGroup.position.x, z: signGroup.position.z, radius: 0.7 });

    // Landmark rotated neatly to face inward toward the ring road!
    const faceInwardY = zone.ringAngle + Math.PI;
    if (zone.id === 'about') {
      const cottage = buildAboutCottage(materials, disposables);
      cottage.position.set(zone.landmarkPosition[0], 0, zone.landmarkPosition[1]);
      cottage.rotation.y = faceInwardY;
      cottage.scale.setScalar(1.18);
      attachZoneClick(cottage, zone.id, clickables);
      scene.add(cottage);
    } else if (zone.id === 'experience') {
      const kiosk = buildExperienceKiosk(materials, disposables);
      kiosk.position.set(zone.landmarkPosition[0], 0, zone.landmarkPosition[1]);
      kiosk.rotation.y = faceInwardY;
      kiosk.scale.setScalar(1.18);
      attachZoneClick(kiosk, zone.id, clickables);
      scene.add(kiosk);
    } else if (zone.id === 'skills') {
      const bridgeResult = buildSkillsBridgeAndPond(materials, disposables);
      bridgeResult.group.position.set(zone.landmarkPosition[0], 0, zone.landmarkPosition[1]);
      bridgeResult.group.rotation.y = faceInwardY;
      bridgeResult.group.scale.setScalar(1.2);
      waterMesh = bridgeResult.waterMesh;
      attachZoneClick(bridgeResult.group, zone.id, clickables);
      scene.add(bridgeResult.group);
    } else if (zone.id === 'projects') {
      const pavilion = buildProjectPeaks(materials, anisotropy, disposables);
      pavilion.position.set(zone.landmarkPosition[0], 0, zone.landmarkPosition[1]);
      pavilion.rotation.y = faceInwardY;
      pavilion.scale.setScalar(1.2);
      attachZoneClick(pavilion, zone.id, clickables);
      scene.add(pavilion);
    } else if (zone.id === 'contact') {
      const portal = buildContactPortal(materials, disposables);
      portal.position.set(zone.landmarkPosition[0], 0, zone.landmarkPosition[1]);
      portal.rotation.y = faceInwardY;
      portal.scale.setScalar(1.22);
      attachZoneClick(portal, zone.id, clickables);
      scene.add(portal);
    }
  });

  // 6. Build the 5 charming roadside Side Quests between worlds!
  let duckMesh: THREE.Object3D | null = null;
  SIDE_QUESTS.forEach((quest) => {
    const built = buildSideQuestStop(quest, materials, anisotropy, disposables, serverLights);
    if (built.duck) duckMesh = built.duck;

    const padTex = createSideQuestPadTexture(quest.number, quest.accentCss, anisotropy);
    const padGeo = new THREE.CircleGeometry(2.15, 28);
    padGeo.rotateX(-Math.PI / 2);
    const padMat = new THREE.MeshStandardMaterial({
      map: padTex,
      transparent: true,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const ringGeo = new THREE.RingGeometry(2.15, 2.48, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: quest.accentHex,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    disposables.push(padTex, padGeo, padMat, ringGeo, ringMat);

    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(quest.padPosition[0], 0.052, quest.padPosition[1]);
    pad.receiveShadow = true;
    attachSideQuestClick(pad, quest.id, clickables);
    scene.add(pad);

    const padRing = new THREE.Mesh(ringGeo, ringMat);
    padRing.position.set(quest.padPosition[0], 0.06, quest.padPosition[1]);
    scene.add(padRing);

    built.group.position.set(quest.propPosition[0], 0, quest.propPosition[1]);
    built.group.rotation.y = quest.ringAngle + Math.PI;
    attachSideQuestClick(built.group, quest.id, clickables);
    scene.add(built.group);

    // Floating spinning diamond star marker above undiscovered side quest!
    const beaconGeo = new THREE.OctahedronGeometry(0.45, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffe48f,
      emissive: quest.accentHex,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.2,
    });
    disposables.push(beaconGeo, beaconMat);
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    const beaconBaseY = 3.6;
    beacon.position.set(quest.propPosition[0], beaconBaseY, quest.propPosition[1]);
    attachSideQuestClick(beacon, quest.id, clickables);
    scene.add(beacon);

    sideQuestVisuals.set(quest.id, {
      id: quest.id,
      beacon,
      beaconBaseY,
      padRing,
      padRingMat: ringMat,
      beaconMat,
      discovered: false,
    });
  });

  // 7. Biome-themed Instanced Trees & Wildflowers surrounding all 5 worlds!
  buildBiomeFoliage(scene, materials, disposables);

  // 8. Overhead drifting storybook clouds spanning the wide 38-radius world
  const cloudPuffGeo = new THREE.SphereGeometry(1, 14, 12);
  disposables.push(cloudPuffGeo);
  const cloudCoords = [
    { x: -48, y: 20, z: -42, scale: 3.2, speed: 0.4, range: 12 },
    { x: 34, y: 22, z: -50, scale: 3.8, speed: -0.3, range: 14 },
    { x: -56, y: 19, z: 18, scale: 2.9, speed: 0.35, range: 10 },
    { x: 52, y: 21, z: 22, scale: 3.4, speed: -0.4, range: 12 },
    { x: 0, y: 24, z: -58, scale: 4.0, speed: 0.25, range: 15 },
    { x: -12, y: 20, z: 46, scale: 3.1, speed: 0.32, range: 12 },
  ];
  cloudCoords.forEach((c) => {
    const cg = new THREE.Group();
    const parts = [
      { ox: 0, oy: 0.1, oz: 0, sx: 1.4, sy: 0.85, sz: 0.95 },
      { ox: -1.0, oy: -0.1, oz: 0.1, sx: 0.95, sy: 0.65, sz: 0.85 },
      { ox: 1.05, oy: -0.12, oz: -0.05, sx: 1.05, sy: 0.7, sz: 0.85 },
      { ox: 0.25, oy: 0.42, oz: -0.1, sx: 0.85, sy: 0.62, sz: 0.75 },
    ];
    parts.forEach((p) => {
      const m = new THREE.Mesh(cloudPuffGeo, materials.cloud);
      m.position.set(p.ox, p.oy, p.oz);
      m.scale.set(p.sx, p.sy, p.sz);
      cg.add(m);
    });
    cg.scale.setScalar(c.scale);
    cg.position.set(c.x, c.y, c.z);
    scene.add(cg);
    clouds.push({ mesh: cg, speed: c.speed, baseX: c.x, range: c.range });
  });

  // 9. Cozy decorative props inside the central welcome island
  buildKnockableProps(scene, materials, disposables, props);

  return {
    colliders,
    clickables,
    zonePads,
    sideQuestVisuals,
    clouds,
    waterMesh,
    duckMesh,
    serverLights,
    props,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function attachZoneClick(obj: THREE.Object3D, zoneId: string, clickables: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData = { zoneId };
      child.layers.enable(1);
      clickables.push(child);
    }
  });
}

function attachSideQuestClick(obj: THREE.Object3D, questId: SideQuestId, clickables: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData = { sideQuestId: questId };
      child.layers.enable(1);
      clickables.push(child);
    }
  });
}

function buildSideQuestStop(
  quest: SideQuest,
  materials: WorldMaterials,
  anisotropy: number,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>,
  serverLights: THREE.MeshStandardMaterial[]
): { group: THREE.Group; duck: THREE.Object3D | null } {
  const g = new THREE.Group();
  let duck: THREE.Object3D | null = null;

  // Compact painted wooden base deck
  const baseGeo = new THREE.CylinderGeometry(2.1, 2.3, 0.22, 16);
  disposables.push(baseGeo);
  const base = new THREE.Mesh(baseGeo, materials.creamMatte);
  base.position.y = 0.11;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  if (quest.id === 'meadow-memory') {
    // Cozy miniature coffee cart & steaming ceramic cup
    const bodyGeo = new THREE.BoxGeometry(1.7, 1.05, 1.05);
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8);
    const roofGeo = new THREE.BoxGeometry(2.0, 0.16, 1.35);
    const cupGeo = new THREE.CylinderGeometry(0.22, 0.17, 0.34, 12);
    const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    disposables.push(bodyGeo, poleGeo, roofGeo, cupGeo, wheelGeo);

    const body = new THREE.Mesh(bodyGeo, materials.woodLight);
    body.position.set(0, 0.72, 0);
    body.castShadow = true;
    g.add(body);

    [-0.86, 0.86].forEach((x) => {
      const wheel = new THREE.Mesh(wheelGeo, materials.woodDark);
      wheel.position.set(x, 0.42, 0.25);
      g.add(wheel);

      const pole = new THREE.Mesh(poleGeo, materials.woodDark);
      pole.position.set(x * 0.85, 1.75, 0);
      g.add(pole);
    });

    const roof = new THREE.Mesh(roofGeo, materials.peachMatte);
    roof.position.set(0, 2.48, 0);
    roof.rotation.x = 0.12;
    roof.castShadow = true;
    g.add(roof);

    const cup = new THREE.Mesh(cupGeo, materials.creamPaint);
    cup.position.set(0, 1.42, 0.05);
    g.add(cup);
  } else if (quest.id === 'support-triage') {
    // Cozy support signal post with warm amber lantern beacon & mini satellite dish
    const postGeo = new THREE.CylinderGeometry(0.16, 0.24, 2.5, 10);
    const barGeo = new THREE.BoxGeometry(1.1, 0.12, 0.12);
    const dishGeo = new THREE.SphereGeometry(0.5, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const orbGeo = new THREE.SphereGeometry(0.26, 12, 10);
    disposables.push(postGeo, barGeo, dishGeo, orbGeo);

    const post = new THREE.Mesh(postGeo, materials.woodDark);
    post.position.set(0, 1.45, 0);
    post.castShadow = true;
    g.add(post);

    const bar = new THREE.Mesh(barGeo, materials.woodLight);
    bar.position.set(0, 2.1, 0);
    g.add(bar);

    const dish = new THREE.Mesh(dishGeo, materials.creamPaint);
    dish.position.set(0.45, 2.35, 0.18);
    dish.rotation.x = Math.PI / 2.6;
    g.add(dish);

    const orb = new THREE.Mesh(orbGeo, materials.headlight);
    orb.position.set(0, 2.85, 0);
    g.add(orb);
  } else if (quest.id === 'bridge-stack') {
    // Tiny sage server shed with blinking hosting indicator lights
    const shedGeo = new THREE.BoxGeometry(1.8, 1.9, 1.5);
    const roofGeo = new THREE.ConeGeometry(1.6, 0.95, 4);
    roofGeo.rotateY(Math.PI / 4);
    const rackGeo = new THREE.BoxGeometry(0.9, 1.15, 0.12);
    const ledGeo = new THREE.BoxGeometry(0.16, 0.08, 0.08);
    disposables.push(shedGeo, roofGeo, rackGeo, ledGeo);

    const shed = new THREE.Mesh(shedGeo, materials.sageTrim);
    shed.position.set(0, 1.15, 0);
    shed.castShadow = true;
    g.add(shed);

    const roof = new THREE.Mesh(roofGeo, materials.woodDark);
    roof.position.set(0, 2.55, 0);
    roof.castShadow = true;
    g.add(roof);

    const rack = new THREE.Mesh(rackGeo, materials.tireRubber);
    rack.position.set(0, 1.12, 0.76);
    g.add(rack);

    [0.1, -0.1, -0.3].forEach((oy, idx) => {
      const ledMat = new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0xffe48f : 0x6ce5b1,
        emissive: idx === 1 ? 0xf5a623 : 0x2ec986,
        emissiveIntensity: 1.2,
      });
      disposables.push(ledMat);
      serverLights.push(ledMat);
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(-0.22 + idx * 0.22, 1.25 + oy, 0.83);
      g.add(led);
    });
  } else if (quest.id === 'blossom-catch') {
    // Vintage cream-and-peach postcard mailbox with raised coral flag
    const postGeo = new THREE.CylinderGeometry(0.1, 0.12, 1.4, 8);
    const boxGeo = new THREE.BoxGeometry(0.75, 0.55, 1.25);
    const topGeo = new THREE.CylinderGeometry(0.375, 0.375, 1.25, 12, 1, false, 0, Math.PI);
    topGeo.rotateZ(Math.PI / 2);
    topGeo.rotateY(Math.PI / 2);
    const flagGeo = new THREE.BoxGeometry(0.06, 0.45, 0.24);
    disposables.push(postGeo, boxGeo, topGeo, flagGeo);

    const post = new THREE.Mesh(postGeo, materials.woodDark);
    post.position.set(0, 0.9, 0);
    post.castShadow = true;
    g.add(post);

    const box = new THREE.Mesh(boxGeo, materials.creamPaint);
    box.position.set(0, 1.72, 0);
    box.castShadow = true;
    g.add(box);

    const top = new THREE.Mesh(topGeo, materials.peachPaint);
    top.position.set(0, 2.0, 0);
    g.add(top);

    const flag = new THREE.Mesh(flagGeo, materials.taillight);
    flag.position.set(0.42, 2.15, 0.25);
    g.add(flag);
  } else if (quest.id === 'bug-spotter') {
    // Tiny blue splash pond with bobbing yellow rubber ducky!
    const basinGeo = new THREE.CylinderGeometry(1.55, 1.65, 0.18, 24);
    const duckMat = new THREE.MeshStandardMaterial({ color: 0xf4c93d, roughness: 0.35 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xe67a3e, roughness: 0.4 });
    const bodyGeo = new THREE.SphereGeometry(0.42, 12, 10);
    const headGeo = new THREE.SphereGeometry(0.28, 12, 10);
    const beakGeo = new THREE.ConeGeometry(0.11, 0.24, 8);
    beakGeo.rotateX(Math.PI / 2);
    disposables.push(basinGeo, duckMat, beakMat, bodyGeo, headGeo, beakGeo);

    const basin = new THREE.Mesh(basinGeo, materials.water);
    basin.position.set(0, 0.25, 0);
    g.add(basin);

    const dg = new THREE.Group();
    const dBody = new THREE.Mesh(bodyGeo, duckMat);
    dBody.scale.set(0.95, 0.72, 1.15);
    dBody.position.set(0, 0.28, 0);
    dg.add(dBody);

    const dHead = new THREE.Mesh(headGeo, duckMat);
    dHead.position.set(0, 0.62, 0.3);
    dg.add(dHead);

    const beak = new THREE.Mesh(beakGeo, beakMat);
    beak.position.set(0, 0.58, 0.62);
    dg.add(beak);

    dg.position.set(0, 0.28, 0);
    g.add(dg);
    duck = dg;
  }

  // Tiny nameplate sign beside the side quest
  const signTex = createSignpostTexture(quest.number, quest.title, 'Side Quest', quest.accentCss, anisotropy);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.75 });
  const signGeo = new THREE.BoxGeometry(1.75, 0.85, 0.08);
  disposables.push(signTex, signMat, signGeo);
  const sign = new THREE.Mesh(signGeo, [
    materials.woodLight,
    materials.woodLight,
    materials.woodLight,
    materials.woodLight,
    signMat,
    signMat,
  ]);
  sign.position.set(0, 0.85, 1.9);
  sign.rotation.x = -0.35;
  sign.castShadow = true;
  g.add(sign);

  return { group: g, duck };
}

function buildSignpost(
  zone: WorldZone,
  materials: WorldMaterials,
  anisotropy: number,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Group {
  const g = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 2.5, 10);
  disposables.push(postGeo);
  const post = new THREE.Mesh(postGeo, materials.woodDark);
  post.position.y = 1.25;
  post.castShadow = true;
  g.add(post);

  const boardTex = createSignpostTexture(zone.number, zone.title, zone.biome.name, zone.accentCss, anisotropy);
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.72 });
  const backGeo = new THREE.BoxGeometry(3.2, 1.55, 0.14);
  disposables.push(boardTex, boardMat, backGeo);

  const board = new THREE.Mesh(backGeo, [
    materials.woodLight,
    materials.woodLight,
    materials.woodLight,
    materials.woodLight,
    boardMat,
    boardMat,
  ]);
  board.position.y = 2.45;
  board.castShadow = true;
  g.add(board);

  return g;
}

function buildWelcomeLetters(
  scene: THREE.Scene,
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>,
  colliders: ColliderCircle[]
) {
  const letterPatterns: Record<string, string[]> = {
    C: ['1111', '1000', '1000', '1000', '1111'],
    H: ['1001', '1001', '1111', '1001', '1001'],
    E: ['1111', '1000', '1110', '1000', '1111'],
    S: ['1111', '1000', '1111', '0001', '1111'],
    K: ['1001', '1010', '1100', '1010', '1001'],
    A: ['0110', '1001', '1111', '1001', '1001'],
  };

  const word = ['C', 'H', 'E', 'S', 'K', 'A'];
  const unit = 0.52;
  const gap = 0.56;
  const cubeGeo = new THREE.BoxGeometry(unit, unit, 0.68);
  disposables.push(cubeGeo);

  const letterWidth = 4 * unit;
  const totalWidth = word.length * letterWidth + (word.length - 1) * gap;
  const startX = -totalWidth / 2 + unit / 2;

  const group = new THREE.Group();
  word.forEach((char, cIdx) => {
    const mat = cIdx % 2 === 0 ? materials.creamPaint : materials.peachPaint;
    const rows = letterPatterns[char];
    const baseX = startX + cIdx * (letterWidth + gap);

    rows.forEach((row, rIdx) => {
      for (let xIdx = 0; xIdx < row.length; xIdx++) {
        if (row[xIdx] === '1') {
          const block = new THREE.Mesh(cubeGeo, mat);
          block.position.set(
            baseX + xIdx * unit,
            (rows.length - 1 - rIdx) * unit + unit / 2,
            0
          );
          block.castShadow = true;
          block.receiveShadow = true;
          group.add(block);
        }
      }
    });

    colliders.push({ x: baseX + letterWidth * 0.4, z: 1.5, radius: 0.72 });
  });

  const plinthGeo = new THREE.BoxGeometry(totalWidth + 1.0, 0.16, 1.5);
  disposables.push(plinthGeo);
  const plinth = new THREE.Mesh(plinthGeo, materials.sageTrim);
  plinth.position.set(0, 0.08, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  group.position.set(0, 0, 1.5);
  scene.add(group);
}

function buildPortraitStand(
  scene: THREE.Scene,
  materials: WorldMaterials,
  anisotropy: number,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>,
  colliders: ColliderCircle[],
  clickables: THREE.Object3D[]
) {
  const g = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.12, 0.14, 2.5, 10);
  disposables.push(postGeo);
  [-1.1, 1.1].forEach((x) => {
    const post = new THREE.Mesh(postGeo, materials.woodDark);
    post.position.set(x, 1.25, 0);
    post.castShadow = true;
    g.add(post);
  });

  const frameGeo = new THREE.BoxGeometry(3.0, 3.0, 0.24);
  disposables.push(frameGeo);
  const frame = new THREE.Mesh(frameGeo, materials.peachPaint);
  frame.position.set(0, 3.1, 0);
  frame.castShadow = true;
  g.add(frame);

  const loader = new THREE.TextureLoader();
  const portraitTex = loader.load('/assets/aistudio/me_cdaef6b3.jpg');
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  portraitTex.anisotropy = Math.max(1, anisotropy);
  const portraitMat = new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.45 });
  const photoGeo = new THREE.PlaneGeometry(2.55, 2.55);
  disposables.push(portraitTex, portraitMat, photoGeo);

  const frontPhoto = new THREE.Mesh(photoGeo, portraitMat);
  frontPhoto.position.set(0, 3.1, 0.13);
  g.add(frontPhoto);

  const backPhoto = new THREE.Mesh(photoGeo, portraitMat);
  backPhoto.position.set(0, 3.1, -0.13);
  backPhoto.rotation.y = Math.PI;
  g.add(backPhoto);

  g.position.set(0, 0, -3.8);
  attachZoneClick(g, 'about', clickables);
  scene.add(g);
  colliders.push({ x: 0, z: -3.8, radius: 1.4 });
}

function buildAboutCottage(
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Group {
  const g = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(5.6, 0.35, 4.8);
  const wallGeo = new THREE.BoxGeometry(4.4, 2.5, 3.6);
  const roofGeo = new THREE.ConeGeometry(3.75, 2.15, 4);
  roofGeo.rotateY(Math.PI / 4);
  const doorGeo = new THREE.BoxGeometry(0.95, 1.55, 0.12);
  const winGeo = new THREE.BoxGeometry(0.85, 0.8, 0.12);
  const chimneyGeo = new THREE.BoxGeometry(0.65, 1.65, 0.65);
  disposables.push(baseGeo, wallGeo, roofGeo, doorGeo, winGeo, chimneyGeo);

  const base = new THREE.Mesh(baseGeo, materials.woodLight);
  base.position.y = 0.175;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  const walls = new THREE.Mesh(wallGeo, materials.creamMatte);
  walls.position.set(0, 1.6, -0.15);
  walls.castShadow = true;
  walls.receiveShadow = true;
  g.add(walls);

  const roof = new THREE.Mesh(roofGeo, materials.sageTrim);
  roof.position.set(0, 3.85, -0.15);
  roof.castShadow = true;
  g.add(roof);

  const door = new THREE.Mesh(doorGeo, materials.peachMatte);
  door.position.set(0, 1.12, 1.66);
  g.add(door);

  [-1.3, 1.3].forEach((x) => {
    const win = new THREE.Mesh(winGeo, materials.windowGlow);
    win.position.set(x, 1.7, 1.66);
    g.add(win);
  });

  const chimney = new THREE.Mesh(chimneyGeo, materials.woodDark);
  chimney.position.set(1.1, 3.9, -0.7);
  chimney.castShadow = true;
  g.add(chimney);

  return g;
}

function buildExperienceKiosk(
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Group {
  const g = new THREE.Group();
  const deckGeo = new THREE.BoxGeometry(5.2, 0.3, 3.8);
  const deskGeo = new THREE.BoxGeometry(3.8, 1.15, 1.4);
  const pillarGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.9, 10);
  const awningGeo = new THREE.BoxGeometry(4.9, 0.25, 2.8);
  const mastGeo = new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8);
  const beaconGeo = new THREE.SphereGeometry(0.26, 14, 12);
  disposables.push(deckGeo, deskGeo, pillarGeo, awningGeo, mastGeo, beaconGeo);

  const deck = new THREE.Mesh(deckGeo, materials.woodLight);
  deck.position.y = 0.15;
  deck.receiveShadow = true;
  deck.castShadow = true;
  g.add(deck);

  const desk = new THREE.Mesh(deskGeo, materials.creamMatte);
  desk.position.set(0, 0.85, 0.2);
  desk.castShadow = true;
  g.add(desk);

  [-1.9, 1.9].forEach((x) => {
    const p1 = new THREE.Mesh(pillarGeo, materials.woodDark);
    p1.position.set(x, 1.6, -0.8);
    p1.castShadow = true;
    g.add(p1);
    const p2 = new THREE.Mesh(pillarGeo, materials.woodDark);
    p2.position.set(x, 1.6, 0.9);
    p2.castShadow = true;
    g.add(p2);
  });

  const awning = new THREE.Mesh(awningGeo, materials.peachMatte);
  awning.position.set(0, 3.1, 0.05);
  awning.rotation.x = 0.18;
  awning.castShadow = true;
  g.add(awning);

  const mast = new THREE.Mesh(mastGeo, materials.chrome);
  mast.position.set(1.8, 4.4, -0.8);
  g.add(mast);

  const beacon = new THREE.Mesh(beaconGeo, materials.headlight);
  beacon.position.set(1.8, 6.1, -0.8);
  g.add(beacon);

  return g;
}

function buildSkillsBridgeAndPond(
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): { group: THREE.Group; waterMesh: THREE.Mesh } {
  const g = new THREE.Group();
  const pondGeo = new THREE.CylinderGeometry(4.1, 4.1, 0.12, 32);
  disposables.push(pondGeo);
  const waterMesh = new THREE.Mesh(pondGeo, materials.water);
  waterMesh.scale.set(1.25, 1, 0.92);
  waterMesh.position.y = 0.06;
  waterMesh.receiveShadow = true;
  g.add(waterMesh);

  const plankGeo = new THREE.BoxGeometry(2.6, 0.14, 0.56);
  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.15, 8);
  disposables.push(plankGeo, postGeo);

  for (let i = -5; i <= 5; i++) {
    const t = i / 5;
    const z = t * 3.1;
    const y = Math.cos(t * 1.1) * 1.15 + 0.12;
    const plank = new THREE.Mesh(plankGeo, materials.woodLight);
    plank.position.set(0, y, z);
    plank.rotation.x = Math.sin(t * 1.1) * 0.25;
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);

    if (i % 2 === 0) {
      [-1.18, 1.18].forEach((x) => {
        const post = new THREE.Mesh(postGeo, materials.woodDark);
        post.position.set(x, y + 0.55, z);
        post.castShadow = true;
        g.add(post);
      });
    }
  }

  return { group: g, waterMesh };
}

function buildProjectPeaks(
  materials: WorldMaterials,
  anisotropy: number,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Group {
  const g = new THREE.Group();
  const peak1Geo = new THREE.ConeGeometry(2.6, 4.8, 6);
  const peak2Geo = new THREE.ConeGeometry(2.1, 3.6, 6);
  const peakCapGeo = new THREE.ConeGeometry(1.0, 1.55, 6);
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x455c59, roughness: 0.85 });
  disposables.push(peak1Geo, peak2Geo, peakCapGeo, slateMat);

  const peak1 = new THREE.Mesh(peak1Geo, slateMat);
  peak1.position.set(-1.3, 2.4, -1.6);
  peak1.castShadow = true;
  g.add(peak1);

  const cap1 = new THREE.Mesh(peakCapGeo, materials.creamMatte);
  cap1.position.set(-1.3, 4.0, -1.6);
  g.add(cap1);

  const peak2 = new THREE.Mesh(peak2Geo, materials.sageTrim);
  peak2.position.set(1.5, 1.8, -1.9);
  peak2.castShadow = true;
  g.add(peak2);

  const boards = [
    {
      x: -1.75,
      z: 1.4,
      ry: 0.16,
      title: 'Legal & Compliance',
      sub: 'Integrated legal and compliance management module.',
      tech: 'PHP · MySQL/MariaDB · Bootstrap',
      accent: '#384D57',
    },
    {
      x: 1.75,
      z: 1.4,
      ry: -0.16,
      title: 'Employee Health & Clinic',
      sub: 'Clinic management module inside BCP HRMS.',
      tech: 'PHP · MySQL/MariaDB · JavaScript',
      accent: '#C97B63',
    },
  ];

  const boardGeo = new THREE.BoxGeometry(2.75, 1.95, 0.14);
  const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8);
  disposables.push(boardGeo, legGeo);

  boards.forEach((b) => {
    const tex = createProjectBoardTexture(b.title, b.sub, b.tech, b.accent, anisotropy);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 });
    disposables.push(tex, mat);

    const easel = new THREE.Group();
    const legL = new THREE.Mesh(legGeo, materials.woodDark);
    legL.position.set(-0.9, 1.0, -0.18);
    legL.rotation.x = 0.14;
    easel.add(legL);

    const legR = new THREE.Mesh(legGeo, materials.woodDark);
    legR.position.set(0.9, 1.0, -0.18);
    legR.rotation.x = 0.14;
    easel.add(legR);

    const panel = new THREE.Mesh(boardGeo, [
      materials.woodLight,
      materials.woodLight,
      materials.woodLight,
      materials.woodLight,
      mat,
      materials.creamMatte,
    ]);
    panel.position.set(0, 1.65, 0);
    panel.rotation.x = -0.1;
    panel.castShadow = true;
    easel.add(panel);

    easel.position.set(b.x, 0, b.z);
    easel.rotation.y = b.ry;
    g.add(easel);
  });

  return g;
}

function buildContactPortal(
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Group {
  const g = new THREE.Group();
  const pillarGeo = new THREE.BoxGeometry(0.65, 3.8, 0.65);
  const archGeo = new THREE.TorusGeometry(2.6, 0.34, 12, 28, Math.PI);
  const blossomGeo = new THREE.DodecahedronGeometry(0.36, 0);
  const lanternGeo = new THREE.SphereGeometry(0.26, 12, 10);
  const wallGeo = new THREE.BoxGeometry(2.2, 1.15, 0.52);
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf2b5ae, roughness: 0.78 });
  disposables.push(pillarGeo, archGeo, blossomGeo, lanternGeo, wallGeo, blossomMat);

  [-2.6, 2.6].forEach((x) => {
    const pillar = new THREE.Mesh(pillarGeo, materials.woodLight);
    pillar.position.set(x, 1.9, 0);
    pillar.castShadow = true;
    g.add(pillar);

    const sideWall = new THREE.Mesh(wallGeo, materials.creamMatte);
    sideWall.position.set(x + (x < 0 ? -1.4 : 1.4), 0.575, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    g.add(sideWall);

    const lantern = new THREE.Mesh(lanternGeo, materials.windowGlow);
    lantern.position.set(x, 3.95, 0.35);
    g.add(lantern);
  });

  const arch = new THREE.Mesh(archGeo, materials.woodDark);
  arch.position.set(0, 3.65, 0);
  arch.castShadow = true;
  g.add(arch);

  for (let i = 0; i <= 10; i++) {
    const angle = (i / 10) * Math.PI;
    const bloom = new THREE.Mesh(blossomGeo, i % 2 === 0 ? blossomMat : materials.peachMatte);
    bloom.position.set(
      Math.cos(angle) * 2.62,
      3.65 + Math.sin(angle) * 2.62,
      i % 3 === 0 ? 0.34 : -0.26
    );
    bloom.scale.setScalar(0.85 + (i % 3) * 0.22);
    g.add(bloom);
  }

  return g;
}

function getNearestZoneColor(x: number, z: number, seed: number): number {
  const angle = Math.atan2(x, z);
  let bestZone = WORLD_ZONES[0];
  let bestDiff = Infinity;
  for (const zItem of WORLD_ZONES) {
    let diff = Math.abs(zItem.ringAngle - angle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < bestDiff) {
      bestDiff = diff;
      bestZone = zItem;
    }
  }
  const palette = bestZone.biome.foliageHexes;
  return palette[seed % palette.length];
}

function buildBiomeFoliage(
  scene: THREE.Scene,
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
) {
  const treePositions: Array<{ x: number; z: number; scale: number; isCone: boolean; color: number }> = [];

  // Outer biome forest rings (outside the 38-radius ring road!)
  const outerCount = 110;
  for (let i = 0; i < outerCount; i++) {
    const a = (i / outerCount) * Math.PI * 2 + (i % 5) * 0.018;
    const r = 49.5 + (i % 6) * 4.4;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    // Keep clear margin around every zone landmark
    const nearLandmark = WORLD_ZONES.some(
      (zItem) => Math.hypot(x - zItem.landmarkPosition[0], z - zItem.landmarkPosition[1]) < 8.5
    );
    if (nearLandmark) continue;
    const isCone = Math.sin(a) > 0.15 && Math.cos(a) > -0.15 ? true : i % 3 === 0;
    treePositions.push({
      x,
      z,
      scale: 0.9 + ((i * 19) % 10) * 0.06,
      isCone,
      color: getNearestZoneColor(x, z, i),
    });
  }

  // Scenic inner meadow groves tucked safely between the central island (r>16) and the road (r<31)
  const innerCount = 42;
  for (let i = 0; i < innerCount; i++) {
    const a = (i / innerCount) * Math.PI * 2 + 0.05;
    // Keep the welcoming center boulevard (a near 0) completely open
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.22) continue;
    const r = 17.5 + (i % 4) * 3.6;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    treePositions.push({
      x,
      z,
      scale: 0.78 + ((i * 13) % 8) * 0.055,
      isCone: i % 3 === 0,
      color: getNearestZoneColor(x, z, i),
    });
  }

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 2.3, 8);
  const canopyRoundGeo = new THREE.DodecahedronGeometry(1.55, 1);
  const canopyConeGeo = new THREE.ConeGeometry(1.2, 3.8, 8);
  disposables.push(trunkGeo, canopyRoundGeo, canopyConeGeo);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, materials.woodDark, treePositions.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const roundTrees = treePositions.filter((t) => !t.isCone);
  const coneTrees = treePositions.filter((t) => t.isCone);

  const roundInst = new THREE.InstancedMesh(canopyRoundGeo, materials.leafBase, roundTrees.length);
  roundInst.castShadow = true;
  roundInst.receiveShadow = true;

  const coneInst = new THREE.InstancedMesh(canopyConeGeo, materials.leafBase, coneTrees.length);
  coneInst.castShadow = true;
  coneInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  treePositions.forEach((t, i) => {
    dummy.position.set(t.x, 1.15 * t.scale, t.z);
    dummy.scale.setScalar(t.scale);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
  });
  trunkInst.computeBoundingSphere();
  scene.add(trunkInst);

  roundTrees.forEach((t, i) => {
    dummy.position.set(t.x, 3.05 * t.scale, t.z);
    dummy.scale.set(t.scale * 1.1, t.scale * 0.95, t.scale * 1.1);
    dummy.rotation.set(0.08 * (i % 3), i * 1.1, 0);
    dummy.updateMatrix();
    roundInst.setMatrixAt(i, dummy.matrix);
    roundInst.setColorAt(i, tmpColor.setHex(t.color));
  });
  roundInst.computeBoundingSphere();
  scene.add(roundInst);

  coneTrees.forEach((t, i) => {
    dummy.position.set(t.x, 3.4 * t.scale, t.z);
    dummy.scale.setScalar(t.scale);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    coneInst.setMatrixAt(i, dummy.matrix);
    coneInst.setColorAt(i, tmpColor.setHex(t.color));
  });
  coneInst.computeBoundingSphere();
  scene.add(coneInst);

  // Wildflower & petal scatter along the shoulders of all 5 worlds (strictly off the driving ring!)
  const flowerCount = 240;
  const flowerGeo = new THREE.CylinderGeometry(0.18, 0.08, 0.14, 6);
  disposables.push(flowerGeo);
  const flowerInst = new THREE.InstancedMesh(flowerGeo, materials.leafBase, flowerCount);
  const flowerColors = [
    new THREE.Color(0xe68970),
    new THREE.Color(0xf7efe0),
    new THREE.Color(0xebb85e),
    new THREE.Color(0xf2b5ae),
  ];

  let fPlaced = 0;
  for (let i = 0; i < flowerCount; i++) {
    const a = i * 2.39996;
    const isInner = i % 2 === 0;
    const r = isInner ? 14.0 + ((i * 3.7) % 19.5) : 42.2 + ((i * 4.3) % 14.5);
    const fx = Math.sin(a) * r;
    const fz = Math.cos(a) * r;
    dummy.position.set(fx, 0.09, fz);
    dummy.scale.setScalar(0.8 + (i % 4) * 0.18);
    dummy.rotation.set(0, i * 0.5, 0);
    dummy.updateMatrix();
    flowerInst.setMatrixAt(fPlaced, dummy.matrix);
    flowerInst.setColorAt(fPlaced, flowerColors[i % flowerColors.length]);
    fPlaced++;
  }
  flowerInst.count = fPlaced;
  flowerInst.computeBoundingSphere();
  scene.add(flowerInst);
}

function buildKnockableProps(
  scene: THREE.Scene,
  materials: WorldMaterials,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>,
  props: KnockableProp[]
) {
  const coneGeo = new THREE.ConeGeometry(0.32, 0.85, 12);
  const baseGeo = new THREE.BoxGeometry(0.62, 0.09, 0.62);
  const crateGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
  const pinGeo = new THREE.CylinderGeometry(0.14, 0.24, 1.05, 12);
  disposables.push(coneGeo, baseGeo, crateGeo, pinGeo);

  const coneSpots: Array<[number, number]> = [
    [-6.6, 5.8],
    [6.6, 5.8],
    [-7.2, -5.2],
    [7.2, -5.2],
  ];
  coneSpots.forEach(([x, z]) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(baseGeo, materials.creamMatte);
    base.position.y = 0.045;
    base.castShadow = true;
    g.add(base);

    const cone = new THREE.Mesh(coneGeo, materials.peachPaint);
    cone.position.y = 0.51;
    cone.castShadow = true;
    g.add(cone);

    g.position.set(x, 0, z);
    scene.add(g);
    props.push({
      mesh: g, x, y: 0, z, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, vrx: 0, vrz: 0,
      radius: 0.42, homeX: x, homeZ: z, restY: 0,
    });
  });

  const crateSpots: Array<[number, number]> = [
    [5.2, -3.6],
    [6.1, -3.2],
    [5.6, -2.3],
  ];
  crateSpots.forEach(([x, z]) => {
    const crate = new THREE.Mesh(crateGeo, materials.woodLight);
    crate.position.set(x, 0.425, z);
    crate.castShadow = true;
    crate.receiveShadow = true;
    scene.add(crate);
    props.push({
      mesh: crate, x, y: 0.425, z, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, vrx: 0, vrz: 0,
      radius: 0.55, homeX: x, homeZ: z, restY: 0.425,
    });
  });

  const pinOriginX = -5.6;
  const pinOriginZ = -2.6;
  const pinOffsets: Array<[number, number]> = [
    [0, 0], [-0.55, -0.7], [0.55, -0.7], [-1.1, -1.4], [0, -1.4], [1.1, -1.4],
  ];
  pinOffsets.forEach(([ox, oz]) => {
    const px = pinOriginX + ox;
    const pz = pinOriginZ + oz;
    const pin = new THREE.Mesh(pinGeo, materials.creamPaint);
    pin.position.set(px, 0.525, pz);
    pin.castShadow = true;
    scene.add(pin);
    props.push({
      mesh: pin, x: px, y: 0.525, z: pz, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, vrx: 0, vrz: 0,
      radius: 0.28, homeX: px, homeZ: pz, restY: 0.525,
    });
  });
}
