import * as THREE from 'three';
import { PALETTE } from '../theme.js';

/**
 * Creates a rounded lathe-turned stoneware bowl with inner cavity & foot ring.
 */
export function createCeramicBowlMesh(radius, height, mat, trimMat) {
  const pts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(radius * 0.48, 0.02),
    new THREE.Vector2(radius * 0.5, 0.08),
    new THREE.Vector2(radius * 0.86, height * 0.45),
    new THREE.Vector2(radius, height),
    new THREE.Vector2(radius * 0.94, height + 0.02),
    new THREE.Vector2(radius * 0.88, height * 0.95),
    new THREE.Vector2(radius * 0.72, height * 0.38),
    new THREE.Vector2(radius * 0.35, height * 0.15),
    new THREE.Vector2(0.0, height * 0.13),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  const grp = new THREE.Group();
  const bowl = new THREE.Mesh(geo, mat);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  grp.add(bowl);

  if (trimMat) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.96, 0.018, 12, 48),
      trimMat,
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = height;
    grp.add(rim);
  }
  return grp;
}

/**
 * Creates a natural sculpted powder mound inside a ceramic bowl.
 */
export function createPowderMound(radius, height, mat, seed = 1) {
  const geo = new THREE.SphereGeometry(radius, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const ripple =
      Math.sin(x * 7.5 + seed) * Math.cos(z * 6.5 - seed) * 0.04 * (1 - r * 0.5);
    const peak = Math.pow(1 - Math.min(1, r), 1.4) * height * 0.65;
    pos.setY(i, Math.max(0, y * (height / radius) * 0.55 + peak + ripple));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Sculpted 3D two-leaf botanical sprout matching Ruixin Food's SVG emblem.
 */
export function createBotanicalSprout(terracottaMat, brassMat, scale = 1) {
  const grp = new THREE.Group();

  // Stem along gentle S-curve
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.03, 0.7, 0.02),
    new THREE.Vector3(-0.02, 1.45, -0.02),
    new THREE.Vector3(0, 2.05, 0),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 28, 0.065, 14, false), brassMat);
  stem.castShadow = true;
  grp.add(stem);

  // Leaf shape extruded with soft bevel
  const makeLeaf = (w, h, flip) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(w * 0.15, h * 0.65, w * 0.65, h * 0.95, w, h * 0.85);
    s.bezierCurveTo(w * 0.98, h * 0.25, w * 0.52, -h * 0.05, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.075,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.032,
      bevelThickness: 0.032,
      curveSegments: 24,
    });
    geo.translate(0, 0, -0.0375);
    const leaf = new THREE.Mesh(geo, terracottaMat);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    if (flip) leaf.scale.x = -1;

    // Subtle brass midrib vein
    const veinCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0.055),
      new THREE.Vector3((flip ? -1 : 1) * w * 0.45, h * 0.45, 0.065),
      new THREE.Vector3((flip ? -1 : 1) * w * 0.82, h * 0.72, 0.055),
    );
    const vein = new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 16, 0.016, 8, false), brassMat);
    const wrap = new THREE.Group();
    wrap.add(leaf, vein);
    return wrap;
  };

  const leftLeaf = makeLeaf(1.05, 0.88, true);
  leftLeaf.position.set(-0.02, 0.72, 0);
  leftLeaf.rotation.set(0.18, 0.22, 0.14);
  grp.add(leftLeaf);

  const rightLeaf = makeLeaf(1.18, 0.96, false);
  rightLeaf.position.set(0.02, 1.28, 0);
  rightLeaf.rotation.set(-0.14, -0.25, -0.08);
  grp.add(rightLeaf);

  // Small crowning bud
  const bud = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), brassMat);
  bud.position.set(0, 2.08, 0);
  bud.scale.set(0.85, 1.3, 0.85);
  grp.add(bud);

  grp.scale.setScalar(scale);
  return grp;
}

/**
 * Creates a stepped architectural travertine plinth.
 */
export function createPlinth(radius, height, travertineMat, brassMat) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.04, height, 64),
    travertineMat,
  );
  base.position.y = height * 0.5;
  base.receiveShadow = true;
  base.castShadow = true;
  grp.add(base);

  const step = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.86, radius * 0.89, height * 0.38, 64),
    travertineMat,
  );
  step.position.y = height + height * 0.19;
  step.receiveShadow = true;
  step.castShadow = true;
  grp.add(step);

  if (brassMat) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.87, 0.018, 12, 72),
      brassMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height + height * 0.38;
    grp.add(ring);
  }
  return grp;
}

/**
 * Deterministic PRNG for procedural crystal & particle distribution.
 */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createMaterials(textures) {
  return {
    travertine: new THREE.MeshStandardMaterial({
      color: 0xeae0cf,
      map: textures.travertine,
      roughness: 0.78,
      metalness: 0.02,
    }),
    travertineDark: new THREE.MeshStandardMaterial({
      color: 0x3b4034,
      roughness: 0.74,
      metalness: 0.08,
    }),
    ceramic: new THREE.MeshPhysicalMaterial({
      color: 0xfbf9f4,
      map: textures.ceramic,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
    }),
    ceramicSand: new THREE.MeshPhysicalMaterial({
      color: 0xe6dac5,
      map: textures.ceramic,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.22,
    }),
    terracotta: new THREE.MeshPhysicalMaterial({
      color: PALETTE.orange,
      roughness: 0.38,
      metalness: 0.08,
      clearcoat: 0.18,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: PALETTE.brass,
      roughness: 0.28,
      metalness: 0.86,
    }),
    champagne: new THREE.MeshStandardMaterial({
      color: PALETTE.champagne,
      roughness: 0.32,
      metalness: 0.75,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: 0xd9b388,
      map: textures.wood,
      roughness: 0.62,
      metalness: 0.02,
    }),
    crystalWhite: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.9,
    }),
    powderWhite: new THREE.MeshStandardMaterial({
      color: 0xfefcf8,
      roughness: 0.92,
      metalness: 0.0,
    }),
    powderCream: new THREE.MeshStandardMaterial({
      color: 0xf3e7cf,
      roughness: 0.88,
      metalness: 0.0,
    }),
    scallionGreen: new THREE.MeshStandardMaterial({
      color: 0x4f8d48,
      roughness: 0.56,
      metalness: 0.02,
    }),
    scallionLight: new THREE.MeshStandardMaterial({
      color: 0x7ab86b,
      roughness: 0.52,
      metalness: 0.02,
    }),
  };
}
