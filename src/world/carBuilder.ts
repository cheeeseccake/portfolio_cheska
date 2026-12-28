import * as THREE from 'three';
import type { WorldMaterials } from './materials';

export interface CarRig {
  root: THREE.Group;
  body: THREE.Group;
  frontWheelPivots: THREE.Group[];
  wheelMeshes: THREE.Object3D[];
  flagPivot: THREE.Group;
  contactShadow: THREE.Mesh;
  brakeLightMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Builds Cheska's cozy composite toy SUV/jeep (12+ parts across primary, secondary, and accent scales).
 * Local forward direction is +Z so rotation.y aligns naturally with Math.sin/Math.cos velocity math.
 */
export function buildToyCar(
  materials: WorldMaterials,
  shadowTexture: THREE.Texture
): CarRig {
  const disposables: THREE.BufferGeometry[] = [];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Separate taillight material so brake intensity updates without affecting other meshes
  const brakeLightMat = materials.taillight.clone();

  // 1. Primary sculpted lower chassis (ExtrudeGeometry with smooth bevels)
  const hullShape = new THREE.Shape();
  const hw = 0.86;
  const hl = 1.62;
  const r = 0.24;
  hullShape.moveTo(-hw + r, -hl);
  hullShape.lineTo(hw - r, -hl);
  hullShape.quadraticCurveTo(hw, -hl, hw, -hl + r);
  hullShape.lineTo(hw, hl - r);
  hullShape.quadraticCurveTo(hw, hl, hw - r, hl);
  hullShape.lineTo(-hw + r, hl);
  hullShape.quadraticCurveTo(-hw, hl, -hw, hl - r);
  hullShape.lineTo(-hw, -hl + r);
  hullShape.quadraticCurveTo(-hw, -hl, -hw + r, -hl);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 3,
  });
  hullGeo.rotateX(Math.PI / 2);
  disposables.push(hullGeo);

  const chassis = new THREE.Mesh(hullGeo, materials.peachPaint);
  chassis.position.y = 1.06;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  body.add(chassis);

  // 2. Cream upper cabin + roof cap
  const cabinGeo = new THREE.BoxGeometry(1.48, 0.72, 1.88);
  disposables.push(cabinGeo);
  const cabin = new THREE.Mesh(cabinGeo, materials.creamPaint);
  cabin.position.set(0, 1.44, -0.18);
  cabin.castShadow = true;
  cabin.receiveShadow = true;
  body.add(cabin);

  // Roof cap slightly wider with subtle bevel feel
  const roofGeo = new THREE.BoxGeometry(1.56, 0.12, 1.98);
  disposables.push(roofGeo);
  const roof = new THREE.Mesh(roofGeo, materials.creamPaint);
  roof.position.set(0, 1.82, -0.18);
  roof.castShadow = true;
  body.add(roof);

  // 3. Sage roof rack rails (secondary detail)
  const railGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.56, 10);
  railGeo.rotateX(Math.PI / 2);
  disposables.push(railGeo);
  [-0.58, 0.58].forEach((x) => {
    const rail = new THREE.Mesh(railGeo, materials.sageTrim);
    rail.position.set(x, 1.94, -0.2);
    rail.castShadow = true;
    body.add(rail);
  });

  // Small luggage crossbar & cozy rolled picnic blanket on roof
  const crossGeo = new THREE.BoxGeometry(1.2, 0.04, 0.08);
  disposables.push(crossGeo);
  [-0.7, 0.25].forEach((z) => {
    const bar = new THREE.Mesh(crossGeo, materials.woodDark);
    bar.position.set(0, 1.92, z);
    body.add(bar);
  });

  const rollGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.85, 14);
  rollGeo.rotateZ(Math.PI / 2);
  disposables.push(rollGeo);
  const picnicRoll = new THREE.Mesh(rollGeo, materials.sageTrim);
  picnicRoll.position.set(0, 2.02, -0.35);
  picnicRoll.castShadow = true;
  body.add(picnicRoll);

  // 4. Reflective windows (front, rear, sides)
  const frontGlassGeo = new THREE.BoxGeometry(1.28, 0.48, 0.08);
  disposables.push(frontGlassGeo);
  const windshield = new THREE.Mesh(frontGlassGeo, materials.carGlass);
  windshield.position.set(0, 1.44, 0.74);
  body.add(windshield);

  const rearGlass = new THREE.Mesh(frontGlassGeo, materials.carGlass);
  rearGlass.position.set(0, 1.44, -1.1);
  body.add(rearGlass);

  const sideGlassGeo = new THREE.BoxGeometry(0.08, 0.44, 1.46);
  disposables.push(sideGlassGeo);
  [-0.72, 0.72].forEach((x) => {
    const sideGlass = new THREE.Mesh(sideGlassGeo, materials.carGlass);
    sideGlass.position.set(x, 1.44, -0.18);
    body.add(sideGlass);
  });

  // 5. Chrome front & rear bumpers
  const bumperGeo = new THREE.BoxGeometry(1.78, 0.2, 0.22);
  disposables.push(bumperGeo);
  const frontBumper = new THREE.Mesh(bumperGeo, materials.chrome);
  frontBumper.position.set(0, 0.46, 1.68);
  frontBumper.castShadow = true;
  body.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, materials.chrome);
  rearBumper.position.set(0, 0.46, -1.68);
  rearBumper.castShadow = true;
  body.add(rearBumper);

  // Front grille slats
  const grilleGeo = new THREE.BoxGeometry(0.76, 0.32, 0.06);
  disposables.push(grilleGeo);
  const grille = new THREE.Mesh(grilleGeo, materials.warmBrown);
  grille.position.set(0, 0.78, 1.68);
  body.add(grille);

  // 6. Round headlights (front) & taillights (rear)
  const lampGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16);
  lampGeo.rotateX(Math.PI / 2);
  disposables.push(lampGeo);
  [-0.58, 0.58].forEach((x) => {
    const head = new THREE.Mesh(lampGeo, materials.headlight);
    head.position.set(x, 0.8, 1.69);
    body.add(head);

    const tail = new THREE.Mesh(lampGeo, brakeLightMat);
    tail.position.set(x, 0.8, -1.69);
    body.add(tail);
  });

  // 7. Side mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.24, 0.16, 0.14);
  disposables.push(mirrorGeo);
  [-0.88, 0.88].forEach((x) => {
    const mirror = new THREE.Mesh(mirrorGeo, materials.creamPaint);
    mirror.position.set(x, 1.28, 0.56);
    mirror.castShadow = true;
    body.add(mirror);
  });

  // 8. Rear spare wheel mounted on back door
  const spareTireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.22, 18);
  spareTireGeo.rotateX(Math.PI / 2);
  disposables.push(spareTireGeo);
  const spareTire = new THREE.Mesh(spareTireGeo, materials.tireRubber);
  spareTire.position.set(0, 1.02, -1.75);
  spareTire.castShadow = true;
  body.add(spareTire);

  const spareHubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.24, 14);
  spareHubGeo.rotateX(Math.PI / 2);
  disposables.push(spareHubGeo);
  const spareHub = new THREE.Mesh(spareHubGeo, materials.creamPaint);
  spareHub.position.set(0, 1.02, -1.76);
  body.add(spareHub);

  // 9. Antenna with fluttering cream pennant flag
  const mastGeo = new THREE.CylinderGeometry(0.018, 0.022, 1.35, 8);
  disposables.push(mastGeo);
  const mast = new THREE.Mesh(mastGeo, materials.chrome);
  mast.position.set(-0.66, 2.38, -0.96);
  body.add(mast);

  const flagPivot = new THREE.Group();
  flagPivot.position.set(-0.66, 2.86, -0.96);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0.16);
  flagShape.lineTo(-0.56, 0.02);
  flagShape.lineTo(0, -0.14);
  flagShape.closePath();
  const flagGeo = new THREE.ExtrudeGeometry(flagShape, {
    depth: 0.02,
    bevelEnabled: false,
  });
  flagGeo.rotateY(Math.PI / 2);
  disposables.push(flagGeo);
  const flagMesh = new THREE.Mesh(flagGeo, materials.peachMatte);
  flagPivot.add(flagMesh);
  body.add(flagPivot);

  // 10. Four articulated wheels (front pair pivots for steering)
  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 22);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 16);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.39, 10);
  hubGeo.rotateZ(Math.PI / 2);
  disposables.push(tireGeo, rimGeo, hubGeo);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Object3D[] = [];

  const wheelCoords: Array<{ x: number; z: number; isFront: boolean }> = [
    { x: -0.94, z: 1.0, isFront: true },
    { x: 0.94, z: 1.0, isFront: true },
    { x: -0.94, z: -1.0, isFront: false },
    { x: 0.94, z: -1.0, isFront: false },
  ];

  wheelCoords.forEach(({ x, z, isFront }) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.42, z);

    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, materials.tireRubber);
    tire.castShadow = true;
    tire.receiveShadow = true;
    spinGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, materials.sageTrim);
    spinGroup.add(rim);

    const hub = new THREE.Mesh(hubGeo, materials.creamPaint);
    spinGroup.add(hub);

    pivot.add(spinGroup);
    root.add(pivot);

    if (isFront) frontWheelPivots.push(pivot);
    wheelMeshes.push(spinGroup);
  });

  // 11. Soft contact shadow grounding directly beneath the car
  const shadowGeo = new THREE.PlaneGeometry(3.2, 4.6);
  shadowGeo.rotateX(-Math.PI / 2);
  disposables.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  return {
    root,
    body,
    frontWheelPivots,
    wheelMeshes,
    flagPivot,
    contactShadow,
    brakeLightMat,
    dispose: () => {
      disposables.forEach((g) => g.dispose());
      shadowMat.dispose();
      brakeLightMat.dispose();
    },
  };
}
