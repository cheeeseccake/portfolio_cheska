import * as THREE from 'three';
import { WORLD_PALETTE } from './constants';

export interface WorldMaterials {
  peachPaint: THREE.MeshPhysicalMaterial;
  creamPaint: THREE.MeshPhysicalMaterial;
  sageTrim: THREE.MeshStandardMaterial;
  darkSage: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  warmBrown: THREE.MeshStandardMaterial;
  creamMatte: THREE.MeshStandardMaterial;
  peachMatte: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  headlight: THREE.MeshStandardMaterial;
  taillight: THREE.MeshStandardMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  cloud: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  leafBase: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createWorldMaterials(): WorldMaterials {
  const peachPaint = new THREE.MeshPhysicalMaterial({
    color: WORLD_PALETTE.peach,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
  });

  const creamPaint = new THREE.MeshPhysicalMaterial({
    color: WORLD_PALETTE.cream,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.42,
    clearcoatRoughness: 0.25,
  });

  const sageTrim = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.sage,
    roughness: 0.62,
    metalness: 0.04,
  });

  const darkSage = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.darkSage,
    roughness: 0.76,
    metalness: 0.03,
  });

  const woodLight = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.woodLight,
    roughness: 0.85,
    metalness: 0.0,
  });

  const woodDark = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.woodDark,
    roughness: 0.9,
    metalness: 0.0,
  });

  const warmBrown = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.warmBrown,
    roughness: 0.82,
    metalness: 0.04,
  });

  const creamMatte = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.cream,
    roughness: 0.86,
    metalness: 0.0,
  });

  const peachMatte = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.peach,
    roughness: 0.72,
    metalness: 0.02,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.tire,
    roughness: 0.92,
    metalness: 0.02,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: WORLD_PALETTE.chrome,
    roughness: 0.2,
    metalness: 0.85,
  });

  const carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x2a3b42,
    roughness: 0.1,
    metalness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const headlight = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffd27a,
    emissiveIntensity: 0.8,
    roughness: 0.25,
  });

  const taillight = new THREE.MeshStandardMaterial({
    color: 0xd95f4c,
    emissive: 0xc93b2e,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });

  const windowGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b5,
    emissive: 0xf2ba63,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });

  const water = new THREE.MeshPhysicalMaterial({
    color: WORLD_PALETTE.water,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.88,
    clearcoat: 0.75,
  });

  const cloud = new THREE.MeshStandardMaterial({
    color: 0xfbf7ee,
    roughness: 0.96,
    metalness: 0.0,
  });

  const rock = new THREE.MeshStandardMaterial({
    color: 0xb0a797,
    roughness: 0.92,
    metalness: 0.0,
  });

  const leafBase = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
  });

  const all: THREE.Material[] = [
    peachPaint,
    creamPaint,
    sageTrim,
    darkSage,
    woodLight,
    woodDark,
    warmBrown,
    creamMatte,
    peachMatte,
    tireRubber,
    chrome,
    carGlass,
    headlight,
    taillight,
    windowGlow,
    water,
    cloud,
    rock,
    leafBase,
  ];

  return {
    peachPaint,
    creamPaint,
    sageTrim,
    darkSage,
    woodLight,
    woodDark,
    warmBrown,
    creamMatte,
    peachMatte,
    tireRubber,
    chrome,
    carGlass,
    headlight,
    taillight,
    windowGlow,
    water,
    cloud,
    rock,
    leafBase,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
