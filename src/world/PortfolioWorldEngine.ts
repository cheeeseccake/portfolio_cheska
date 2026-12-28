import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildToyCar, type CarRig } from './carBuilder';
import {
  CAR_SPAWN,
  RING_ROAD,
  SIDE_QUESTS,
  WORLD_PALETTE,
  WORLD_ZONES,
  type SideQuest,
  type SideQuestId,
  type WorldZone,
  type ZoneId,
} from './constants';
import { createWorldMaterials, type WorldMaterials } from './materials';
import { SoundEngine } from './soundEngine';
import { createContactShadowTexture } from './textures';
import { buildPortfolioWorld, type WorldBuildResult } from './worldBuilder';

export type CameraMode = 'closeup' | 'overview';

export interface WorldCallbacks {
  onZoneOpen: (zoneId: ZoneId) => void;
  onZoneHover?: (label: string | null, zoneId: ZoneId | null) => void;
  onBiomeChange?: (zone: WorldZone) => void;
  onSideQuestOpen?: (quest: SideQuest) => void;
  onLockedAttempt?: (target: WorldZone, required: WorldZone) => void;
  onCameraModeChange?: (mode: CameraMode) => void;
  onContextLost?: () => void;
}

interface DustPuff {
  mesh: THREE.Mesh;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
}

interface SparklePuff {
  mesh: THREE.Mesh;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export class PortfolioWorldEngine {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private hemi: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private materials: WorldMaterials;
  private world: WorldBuildResult;
  private car: CarRig;
  private sound = new SoundEngine();
  private shadowTex: THREE.Texture;
  private envMap: THREE.Texture;
  private isSoftwareGl: boolean;

  private dustPool: DustPuff[] = [];
  private dustGeo: THREE.SphereGeometry;
  private dustMat: THREE.MeshStandardMaterial;
  private dustSpawnTimer = 0;

  private sparklePool: SparklePuff[] = [];
  private sparkleGeo: THREE.OctahedronGeometry;
  private sparkleMats: THREE.MeshBasicMaterial[] = [];

  private inputLocked = false;

  // Car travels smoothly along the wide 38-radius obstacle-free Ring Road
  private carAngle = CAR_SPAWN.ringAngle;
  private carX = CAR_SPAWN.x;
  private carZ = CAR_SPAWN.z;
  private carRotY = CAR_SPAWN.rotationY;
  private angularSpeed = 0;
  private travelDir = 1;
  private steerAngle = 0;
  private wheelSpin = 0;
  private hopY = 0;
  private hopVy = 0;
  private bodyPitch = 0;
  private bodyRoll = 0;

  private targetZone: ZoneId | null = null;
  private targetSideQuest: SideQuestId | null = null;
  private openOnArrival = false;
  private hoveredKey: string | null = null;
  private currentZone: ZoneId | null = null;
  private activeBiomeId: ZoneId | null = null;
  private unlockedMaxOrder = 0;

  // Glowing animated chevron trail guiding the car forward along the ring road to the next level
  private guideTargetZone: ZoneId | null = null;
  private guideArrows: THREE.Mesh[] = [];
  private guideArrowGeo: THREE.ShapeGeometry;
  private guideArrowMats: THREE.MeshBasicMaterial[] = [];

  // Smooth biome atmosphere blending colors
  private fogRef: THREE.FogExp2;
  private bgColor = new THREE.Color(WORLD_PALETTE.sky);
  private targetSky = new THREE.Color();
  private targetFog = new THREE.Color();
  private targetHemiSky = new THREE.Color();
  private targetHemiGround = new THREE.Color();
  private targetSun = new THREE.Color();
  private tmpColor = new THREE.Color();

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();
  private lastHoverCheck = 0;

  private cameraMode: CameraMode = 'closeup';
  private zoomFactor = 1.0;
  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();
  private _desiredCamPos = new THREE.Vector3();
  private _desiredLook = new THREE.Vector3();

  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;

  constructor(container: HTMLElement, callbacks: WorldCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.88;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Scene & dynamic sky fog that crossfades smoothly between the 5 biomes
    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor;
    this.fogRef = new THREE.FogExp2(WORLD_PALETTE.fog, 0.0068);
    this.scene.fog = this.fogRef;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 290);
    this.raycaster.layers.set(1);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    this.scene.environmentIntensity = 0.4;
    pmrem.dispose();

    // Dynamic lights tinted per biome as the car travels
    this.hemi = new THREE.HemisphereLight(0xd5eff6, 0x597546, 0.65);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xffebc8, 1.32);
    this.keyLight.position.set(16, 26, 52);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 90;
    const d = 28;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimLight = new THREE.DirectionalLight(0xa3d8e3, 0.34);
    rimLight.position.set(-34, 20, -34);
    this.scene.add(rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.materials = createWorldMaterials();
    this.shadowTex = createContactShadowTexture();
    this.world = buildPortfolioWorld(this.scene, this.materials, maxAniso);
    this.car = buildToyCar(this.materials, this.shadowTex);
    this.car.root.position.set(this.carX, 0, this.carZ);
    this.car.root.rotation.y = this.carRotY;
    this.scene.add(this.car.root);

    // Dust puff pool
    this.dustGeo = new THREE.SphereGeometry(0.24, 8, 6);
    this.dustMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead4,
      roughness: 0.95,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(this.dustGeo, this.dustMat);
      m.visible = false;
      this.scene.add(m);
      this.dustPool.push({ mesh: m, active: false, age: 0, life: 0.5, vx: 0, vy: 0, vz: 0 });
    }

    // Sparkle celebration burst pool for Side Quest discoveries
    this.sparkleGeo = new THREE.OctahedronGeometry(0.2, 0);
    const sparkleColors = [0xffe48f, 0xf2b8a6, 0x9ed7e3, 0xfbf5e6];
    sparkleColors.forEach((c) => {
      this.sparkleMats.push(new THREE.MeshBasicMaterial({ color: c }));
    });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(this.sparkleGeo, this.sparkleMats[i % this.sparkleMats.length]);
      m.visible = false;
      this.scene.add(m);
      this.sparklePool.push({ mesh: m, active: false, age: 0, life: 0.85, vx: 0, vy: 0, vz: 0 });
    }

    // Build crisp glowing chevron direction arrows along the ring road (hidden until guiding)
    const chevronShape = new THREE.Shape();
    chevronShape.moveTo(0, 0.88);
    chevronShape.lineTo(1.12, -0.32);
    chevronShape.lineTo(0.68, -0.78);
    chevronShape.lineTo(0, -0.05);
    chevronShape.lineTo(-0.68, -0.78);
    chevronShape.lineTo(-1.12, -0.32);
    chevronShape.closePath();
    this.guideArrowGeo = new THREE.ShapeGeometry(chevronShape);
    this.guideArrowGeo.rotateX(-Math.PI / 2);

    const arrowCount = 14;
    for (let i = 0; i < arrowCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffc86b,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.guideArrowGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.guideArrows.push(mesh);
      this.guideArrowMats.push(mat);
    }

    // Start in gorgeous close-up 3/4 view behind the car looking down the scenic ring road!
    this.camPos.set(-12.2, 6.2, RING_ROAD.radius + 7.2);
    this.camLook.set(6.5, 1.3, RING_ROAD.radius - 1.5);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.updateBiomeAtmosphere(1.0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTime = performance.now();
    this.tick();
  }

  public setInputLocked(locked: boolean): void {
    this.inputLocked = locked;
  }

  public setSoundEnabled(enabled: boolean): void {
    this.sound.setEnabled(enabled);
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.callbacks.onCameraModeChange?.(mode);
  }

  public setUnlockedLevelOrder(order: number): void {
    this.unlockedMaxOrder = Math.max(0, Math.min(WORLD_ZONES.length - 1, order));
    this.world.zonePads.forEach((pad, id) => {
      const z = WORLD_ZONES.find((item) => item.id === id);
      if (!z) return;
      const mat = pad.material as THREE.MeshStandardMaterial;
      mat.opacity = z.order <= this.unlockedMaxOrder ? 1.0 : 0.36;
    });
  }

  public setResolvedSideQuests(ids: SideQuestId[]): void {
    const idSet = new Set(ids);
    this.world.sideQuestVisuals.forEach((vis, id) => {
      const resolved = idSet.has(id);
      vis.discovered = resolved;
      vis.beacon.visible = !resolved;
      vis.padRingMat.opacity = resolved ? 0.25 : 0.82;
    });
  }

  public celebrateSideQuest(questId: SideQuestId): void {
    const quest = SIDE_QUESTS.find((q) => q.id === questId);
    if (!quest) return;
    const vis = this.world.sideQuestVisuals.get(questId);
    if (vis) {
      vis.discovered = true;
      vis.beacon.visible = false;
      vis.padRingMat.opacity = 0.25;
    }
    this.hopVy = 4.8;
    this.spawnSparkles(quest.propPosition[0], 2.2, quest.propPosition[1]);
    this.sound.playSideQuestChime();
  }

  public setGuideTarget(zoneId: ZoneId | null): void {
    this.guideTargetZone = zoneId;
    if (!zoneId) {
      this.guideArrows.forEach((a) => {
        a.visible = false;
      });
    }
  }

  public celebrateJourneyComplete(): void {
    this.guideTargetZone = null;
    this.guideArrows.forEach((a) => {
      a.visible = false;
    });
    this.hopVy = 5.4;
    this.spawnSparkles(this.carX, 2.4, this.carZ);
    this.sound.playSideQuestChime();
  }

  public selectLevel(zoneId: ZoneId, openWhenArrived = true): void {
    const zone = WORLD_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;

    if (zone.order > this.unlockedMaxOrder) {
      const required = WORLD_ZONES[this.unlockedMaxOrder];
      this.callbacks.onLockedAttempt?.(zone, required);
      return;
    }

    this.currentZone = zoneId;
    this.targetSideQuest = null;
    this.setCameraMode('closeup');

    const diff = normalizeAngle(zone.ringAngle - this.carAngle);
    if (Math.abs(diff) < 0.04) {
      if (this.hopY <= 0.02) this.hopVy = 4.2;
      this.sound.playZoneChime();
      if (openWhenArrived) this.callbacks.onZoneOpen(zoneId);
      return;
    }

    this.travelDir = diff >= 0 ? 1 : -1;
    this.targetZone = zoneId;
    this.openOnArrival = openWhenArrived;
    this.sound.playHorn();
  }

  public selectSideQuest(questId: SideQuestId): void {
    const quest = SIDE_QUESTS.find((q) => q.id === questId);
    if (!quest) return;

    const parentZone = WORLD_ZONES.find((z) => z.id === quest.zoneId);
    if (parentZone && parentZone.order > this.unlockedMaxOrder) {
      const required = WORLD_ZONES[this.unlockedMaxOrder];
      this.callbacks.onLockedAttempt?.(parentZone, required);
      return;
    }

    this.targetZone = null;
    this.openOnArrival = false;
    this.setCameraMode('closeup');

    const diff = normalizeAngle(quest.ringAngle - this.carAngle);
    if (Math.abs(diff) < 0.04) {
      this.callbacks.onSideQuestOpen?.(quest);
      return;
    }

    this.travelDir = diff >= 0 ? 1 : -1;
    this.targetSideQuest = questId;
    this.sound.playHorn();
  }

  private openSideQuestStop(quest: SideQuest): void {
    this.hopVy = 3.2;
    this.sound.playZoneChime();
    this.callbacks.onSideQuestOpen?.(quest);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('wheel', this.handleWheel, { passive: true });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.inputLocked) return;
    this.zoomFactor = THREE.MathUtils.clamp(this.zoomFactor + e.deltaY * 0.00055, 0.78, 1.38);
  };

  private updatePointer(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.inputLocked) return;
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moved > 8) return;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.clickables, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data?.sideQuestId) {
        this.selectSideQuest(data.sideQuestId as SideQuestId);
      } else if (data?.zoneId) {
        this.selectLevel(data.zoneId as ZoneId, true);
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.inputLocked) {
      this.renderer.domElement.style.cursor = 'default';
      return;
    }
    const now = performance.now();
    if (now - this.lastHoverCheck < 65) return;
    this.lastHoverCheck = now;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.clickables, false);

    let key: string | null = null;
    let label: string | null = null;
    let zoneId: ZoneId | null = null;

    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data?.sideQuestId) {
        const q = SIDE_QUESTS.find((item) => item.id === data.sideQuestId);
        if (q) {
          const parentZone = WORLD_ZONES.find((z) => z.id === q.zoneId);
          const locked = parentZone ? parentZone.order > this.unlockedMaxOrder : false;
          key = `sq-${q.id}`;
          label = locked
            ? `Locked · Complete Level ${String(this.unlockedMaxOrder + 1).padStart(2, '0')} first`
            : `${q.number} · ${q.title} — Click to play or ignore`;
        }
      } else if (data?.zoneId) {
        const z = WORLD_ZONES.find((item) => item.id === data.zoneId);
        if (z) {
          const locked = z.order > this.unlockedMaxOrder;
          key = `zone-${z.id}`;
          zoneId = z.id;
          label = locked
            ? `Locked · Complete ${WORLD_ZONES[this.unlockedMaxOrder].number} ${WORLD_ZONES[this.unlockedMaxOrder].subtitle} first`
            : `${z.number} · ${z.title} (${z.biome.name}) — Click to visit`;
        }
      }
    }

    if (key !== this.hoveredKey) {
      this.hoveredKey = key;
      this.renderer.domElement.style.cursor = key ? 'pointer' : 'default';
      this.callbacks.onZoneHover?.(label, zoneId);
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private handleContextRestored = (): void => {
    this.lastTime = performance.now();
  };

  private spawnDust(): void {
    const slot = this.dustPool.find((d) => !d.active);
    if (!slot) return;
    slot.active = true;
    slot.age = 0;
    slot.life = 0.5 + Math.random() * 0.25;
    const side = Math.random() > 0.5 ? 0.8 : -0.8;
    const sin = Math.sin(this.carRotY);
    const cos = Math.cos(this.carRotY);
    slot.mesh.position.set(this.carX - sin * 1.45 + cos * side, 0.24, this.carZ - cos * 1.45 - sin * side);
    slot.mesh.scale.setScalar(0.6);
    slot.mesh.visible = true;
    slot.vx = -sin * 0.8 + (Math.random() - 0.5) * 0.9;
    slot.vy = 0.85 + Math.random() * 0.55;
    slot.vz = -cos * 0.8 + (Math.random() - 0.5) * 0.9;
  }

  private spawnSparkles(x: number, y: number, z: number): void {
    this.sparklePool.forEach((s, i) => {
      const a = (i / this.sparklePool.length) * Math.PI * 2;
      const spd = 2.6 + Math.random() * 2.4;
      s.active = true;
      s.age = 0;
      s.life = 0.75 + Math.random() * 0.25;
      s.mesh.position.set(x, y, z);
      s.mesh.scale.setScalar(1.0);
      s.mesh.visible = true;
      s.vx = Math.cos(a) * spd;
      s.vy = 3.2 + Math.random() * 2.6;
      s.vz = Math.sin(a) * spd;
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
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

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.elapsed += dt;

    this.stepCar(dt);
    this.stepDustAndSparkles(dt);
    this.stepEnvironment(dt);
    this.updateBiomeAtmosphere(Math.min(1, dt * 3.8));
    this.stepCamera(dt);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private stepCar(dt: number): void {
    let targetAngularSpeed = 0;
    let goalAngle: number | null = null;
    let arrivedType: 'zone' | 'quest' | null = null;

    if (this.targetZone) {
      const z = WORLD_ZONES.find((item) => item.id === this.targetZone);
      if (z) {
        goalAngle = z.ringAngle;
        arrivedType = 'zone';
      } else {
        this.targetZone = null;
      }
    } else if (this.targetSideQuest) {
      const q = SIDE_QUESTS.find((item) => item.id === this.targetSideQuest);
      if (q) {
        goalAngle = q.ringAngle;
        arrivedType = 'quest';
      } else {
        this.targetSideQuest = null;
      }
    }

    if (goalAngle !== null && arrivedType !== null) {
      const diff = normalizeAngle(goalAngle - this.carAngle);
      const absDiff = Math.abs(diff);

      if (absDiff < 0.022) {
        this.carAngle = goalAngle;
        this.angularSpeed = 0;
        if (arrivedType === 'zone' && this.targetZone) {
          const id = this.targetZone;
          const shouldOpen = this.openOnArrival;
          this.targetZone = null;
          this.openOnArrival = false;
          this.hopVy = 4.2;
          this.sound.playZoneChime();
          if (shouldOpen) this.callbacks.onZoneOpen(id);
        } else if (arrivedType === 'quest' && this.targetSideQuest) {
          const q = SIDE_QUESTS.find((item) => item.id === this.targetSideQuest);
          this.targetSideQuest = null;
          if (q) this.openSideQuestStop(q);
        }
      } else {
        // Scenic ~22 units/sec cruise speed along radius 38 so biome transformations feel lush and readable!
        const cruiseSpeed = 0.58;
        const desiredMag = THREE.MathUtils.clamp(absDiff * 2.2, 0.16, cruiseSpeed);
        targetAngularSpeed = Math.sign(diff) * desiredMag;
        this.travelDir = Math.sign(diff) >= 0 ? 1 : -1;
      }
    }

    this.angularSpeed = THREE.MathUtils.damp(this.angularSpeed, targetAngularSpeed, 6.0, dt);
    this.carAngle = normalizeAngle(this.carAngle + this.angularSpeed * dt);

    // Exact circle coordinates on the wide Ring Road
    this.carX = Math.sin(this.carAngle) * RING_ROAD.radius;
    this.carZ = Math.cos(this.carAngle) * RING_ROAD.radius;

    // Exact tangent heading facing direction of travel
    const tangentHeading = this.carAngle + this.travelDir * (Math.PI / 2);
    const rotDiff = normalizeAngle(tangentHeading - this.carRotY);
    this.carRotY += rotDiff * Math.min(1, dt * 10);

    const linearSpeed = Math.abs(this.angularSpeed) * RING_ROAD.radius;

    // Joyful arrival bounce
    if (this.hopY > 0 || this.hopVy !== 0) {
      this.hopVy -= 18 * dt;
      this.hopY += this.hopVy * dt;
      if (this.hopY <= 0) {
        this.hopY = 0;
        this.hopVy = 0;
      }
    }

    const targetSteer = linearSpeed > 0.4 ? this.travelDir * 0.18 : 0;
    this.steerAngle = THREE.MathUtils.damp(this.steerAngle, targetSteer, 8, dt);

    const targetPitch = linearSpeed > 1 ? -0.025 : 0;
    const targetRoll = -this.steerAngle * THREE.MathUtils.clamp(linearSpeed / 20, 0, 1) * 0.16;
    this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, targetPitch, 9, dt);
    this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, targetRoll, 9, dt);

    this.car.root.position.set(this.carX, this.hopY, this.carZ);
    this.car.root.rotation.y = this.carRotY;
    this.car.body.rotation.x = this.bodyPitch;
    this.car.body.rotation.z = this.bodyRoll;
    this.car.contactShadow.position.y = Math.max(0.03, 0.03 - this.hopY);

    this.wheelSpin += (linearSpeed / 0.42) * dt;
    this.car.frontWheelPivots.forEach((p) => {
      p.rotation.y = this.steerAngle;
    });
    this.car.wheelMeshes.forEach((w) => {
      w.rotation.x = this.wheelSpin;
    });

    this.car.flagPivot.rotation.y =
      Math.sin(this.elapsed * (5.5 + linearSpeed * 0.5)) * 0.24;

    this.car.brakeLightMat.emissiveIntensity = linearSpeed < 0.8 ? 1.15 : 0.35;

    if (linearSpeed > 2.6 && this.hopY <= 0.05) {
      this.dustSpawnTimer -= dt;
      if (this.dustSpawnTimer <= 0) {
        this.spawnDust();
        this.dustSpawnTimer = 0.07;
      }
    }

    // Keep shadow frustum centered right around the car for crisp close-up shadows everywhere!
    this.keyLight.position.set(this.carX + 16, 28, this.carZ + 14);
    this.keyLight.target.position.set(this.carX, 0, this.carZ);
  }

  private updateBiomeAtmosphere(lerpFactor: number): void {
    let totalW = 0;
    let sr = 0, sg = 0, sb = 0;
    let fr = 0, fg = 0, fb = 0;
    let hr = 0, hg = 0, hb = 0;
    let gr = 0, gg = 0, gb = 0;
    let lr = 0, lg = 0, lb = 0;

    let dominantZone = WORLD_ZONES[0];
    let bestW = -1;

    for (const z of WORLD_ZONES) {
      const diff = normalizeAngle(this.carAngle - z.ringAngle);
      const w = Math.exp(-(diff * diff) / 0.72);
      totalW += w;

      if (w > bestW) {
        bestW = w;
        dominantZone = z;
      }

      this.tmpColor.setHex(z.biome.skyHex);
      sr += this.tmpColor.r * w; sg += this.tmpColor.g * w; sb += this.tmpColor.b * w;

      this.tmpColor.setHex(z.biome.fogHex);
      fr += this.tmpColor.r * w; fg += this.tmpColor.g * w; fb += this.tmpColor.b * w;

      this.tmpColor.setHex(z.biome.hemiSkyHex);
      hr += this.tmpColor.r * w; hg += this.tmpColor.g * w; hb += this.tmpColor.b * w;

      this.tmpColor.setHex(z.biome.hemiGroundHex);
      gr += this.tmpColor.r * w; gg += this.tmpColor.g * w; gb += this.tmpColor.b * w;

      this.tmpColor.setHex(z.biome.sunHex);
      lr += this.tmpColor.r * w; lg += this.tmpColor.g * w; lb += this.tmpColor.b * w;
    }

    if (totalW > 0) {
      this.targetSky.setRGB(sr / totalW, sg / totalW, sb / totalW);
      this.targetFog.setRGB(fr / totalW, fg / totalW, fb / totalW);
      this.targetHemiSky.setRGB(hr / totalW, hg / totalW, hb / totalW);
      this.targetHemiGround.setRGB(gr / totalW, gg / totalW, gb / totalW);
      this.targetSun.setRGB(lr / totalW, lg / totalW, lb / totalW);

      this.bgColor.lerp(this.targetSky, lerpFactor);
      this.fogRef.color.lerp(this.targetFog, lerpFactor);
      this.hemi.color.lerp(this.targetHemiSky, lerpFactor);
      this.hemi.groundColor.lerp(this.targetHemiGround, lerpFactor);
      this.keyLight.color.lerp(this.targetSun, lerpFactor);
    }

    if (dominantZone.id !== this.activeBiomeId) {
      this.activeBiomeId = dominantZone.id;
      this.callbacks.onBiomeChange?.(dominantZone);
    }
  }

  private stepDustAndSparkles(dt: number): void {
    for (let i = 0; i < this.dustPool.length; i++) {
      const d = this.dustPool[i];
      if (!d.active) continue;
      d.age += dt;
      if (d.age >= d.life) {
        d.active = false;
        d.mesh.visible = false;
        continue;
      }
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      const t = d.age / d.life;
      d.mesh.scale.setScalar(0.6 + t * 1.15);
    }

    for (let i = 0; i < this.sparklePool.length; i++) {
      const s = this.sparklePool[i];
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.life) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      s.vy -= 9.5 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.x += dt * 4;
      s.mesh.rotation.y += dt * 5;
      s.mesh.scale.setScalar(Math.max(0.01, 1 - s.age / s.life));
    }
  }

  private stepEnvironment(dt: number): void {
    for (let i = 0; i < this.world.clouds.length; i++) {
      const c = this.world.clouds[i];
      c.mesh.position.x = c.baseX + Math.sin(this.elapsed * 0.12 + i * 1.3) * c.range;
    }

    if (this.world.waterMesh) {
      this.world.waterMesh.position.y = 0.06 + Math.sin(this.elapsed * 2.0) * 0.015;
    }

    if (this.world.duckMesh) {
      this.world.duckMesh.position.y = 0.28 + Math.sin(this.elapsed * 2.8) * 0.04;
      this.world.duckMesh.rotation.y = Math.sin(this.elapsed * 1.1) * 0.35;
    }

    if (this.world.serverLights.length > 0) {
      this.world.serverLights.forEach((mat, i) => {
        mat.emissiveIntensity = 0.65 + 0.65 * Math.sin(this.elapsed * (3.2 + i * 1.4));
      });
    }

    // Bobbing & gently rotating golden star markers above undiscovered Side Quests
    this.world.sideQuestVisuals.forEach((vis) => {
      if (!vis.discovered) {
        vis.beacon.position.y = vis.beaconBaseY + Math.sin(this.elapsed * 2.6 + vis.beaconBaseY) * 0.32;
        vis.beacon.rotation.y = this.elapsed * 1.8;
        const pulse = 1.0 + Math.sin(this.elapsed * 3.0) * 0.07;
        vis.padRing.scale.setScalar(pulse);
      } else {
        vis.padRing.scale.setScalar(1.0);
      }
    });

    this.world.zonePads.forEach((pad, id) => {
      const isActive = this.hoveredKey === `zone-${id}` || id === this.currentZone;
      const targetScale = isActive ? 1.08 : 1.0;
      const next = THREE.MathUtils.damp(pad.scale.x, targetScale, 8, dt);
      pad.scale.setScalar(next);
    });

    this.stepGuideTrail();
  }

  private stepGuideTrail(): void {
    if (!this.guideTargetZone) {
      for (let i = 0; i < this.guideArrows.length; i++) {
        this.guideArrows[i].visible = false;
      }
      return;
    }

    const target = WORLD_ZONES.find((z) => z.id === this.guideTargetZone);
    if (!target) return;

    const totalDiff = normalizeAngle(target.ringAngle - this.carAngle);
    const absDiff = Math.abs(totalDiff);
    if (absDiff < 0.08) {
      for (let i = 0; i < this.guideArrows.length; i++) {
        this.guideArrows[i].visible = false;
      }
      return;
    }

    const dir = Math.sign(totalDiff) >= 0 ? 1 : -1;
    const count = this.guideArrows.length;
    const padStart = 0.095 * dir;
    const padEnd = 0.075 * dir;
    const usableArc = totalDiff - padStart - padEnd;

    if (Math.abs(usableArc) < 0.05) {
      for (let i = 0; i < count; i++) {
        this.guideArrows[i].visible = false;
      }
      return;
    }

    const wavePhase = this.elapsed * 5.2;
    const accentColor = target.accentHex;

    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const angle = normalizeAngle(this.carAngle + padStart + usableArc * t);
      const x = Math.sin(angle) * RING_ROAD.radius;
      const z = Math.cos(angle) * RING_ROAD.radius;
      const arrow = this.guideArrows[i];
      const mat = this.guideArrowMats[i];

      arrow.visible = true;
      const pulse = 0.5 + 0.5 * Math.sin(wavePhase - i * 0.65);
      arrow.position.set(x, 0.09 + pulse * 0.08, z);
      // Tip points along local -Z after rotateX(-PI/2), so add PI to align with forward tangent (+Z)
      const tangentY = angle + dir * (Math.PI / 2) + Math.PI;
      arrow.rotation.set(0, tangentY, 0);
      const scale = 0.85 + pulse * 0.25;
      arrow.scale.set(scale, 1, scale);
      mat.color.setHex(pulse > 0.58 ? 0xffdb78 : accentColor);
      mat.opacity = 0.36 + pulse * 0.62;
    }
  }

  private stepCamera(dt: number): void {
    const isDriving = this.targetZone !== null || this.targetSideQuest !== null;

    if (this.cameraMode === 'overview' && !isDriving) {
      // Grand bird's-eye ring map showing all 5 distinct worlds simultaneously!
      this._desiredCamPos.set(0, 62 * this.zoomFactor, 86 * this.zoomFactor);
      this._desiredLook.set(0, 0, 4);
    } else {
      // Close-up dynamic chase camera showing the car, road details & shifting biome sky!
      const backDist = (isDriving ? 11.4 : 13.8) * this.zoomFactor;
      const camHeight = (isDriving ? 5.2 : 6.6) * this.zoomFactor;
      const sinH = Math.sin(this.carRotY);
      const cosH = Math.cos(this.carRotY);
      // Slight radial outward offset so the car sits dynamically in 3/4 view AND you see the biome landmark outside
      const radialX = Math.sin(this.carAngle);
      const radialZ = Math.cos(this.carAngle);
      const radialBias = isDriving ? -2.8 : -4.2;

      this._desiredCamPos.set(
        this.carX - sinH * backDist + radialX * radialBias,
        camHeight,
        this.carZ - cosH * backDist + radialZ * radialBias
      );

      // Look ahead along the curved road right past the car into the approaching world!
      const lookAhead = isDriving ? 8.0 : 4.2;
      this._desiredLook.set(
        this.carX + sinH * lookAhead + radialX * 3.4,
        1.5,
        this.carZ + cosH * lookAhead + radialZ * 3.4
      );
    }

    const dampRate = isDriving ? 4.4 : 3.2;
    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, this._desiredCamPos.x, dampRate, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, this._desiredCamPos.y, dampRate, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, this._desiredCamPos.z, dampRate, dt);

    this.camLook.x = THREE.MathUtils.damp(this.camLook.x, this._desiredLook.x, dampRate + 0.6, dt);
    this.camLook.y = THREE.MathUtils.damp(this.camLook.y, this._desiredLook.y, dampRate + 0.6, dt);
    this.camLook.z = THREE.MathUtils.damp(this.camLook.z, this._desiredLook.z, dampRate + 0.6, dt);

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('wheel', this.handleWheel);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.world.dispose();
    this.car.dispose();
    this.materials.dispose();
    this.shadowTex.dispose();
    this.envMap.dispose();
    this.dustGeo.dispose();
    this.dustMat.dispose();
    this.sparkleGeo.dispose();
    this.sparkleMats.forEach((m) => m.dispose());
    this.guideArrowGeo.dispose();
    this.guideArrowMats.forEach((m) => m.dispose());
    this.sound.dispose();
    this.renderer.dispose();

    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
