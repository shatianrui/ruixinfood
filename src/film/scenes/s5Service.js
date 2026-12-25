import * as THREE from 'three';
import { STATIONS } from '../theme.js';

export function buildS5Service(mats, textures) {
  const group = new THREE.Group();
  group.position.set(STATIONS[4].x, STATIONS[4].y, STATIONS[4].z);

  // Dark olive base platform
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.8, 0.28, 64),
    mats.travertineDark,
  );
  base.position.y = 0.14;
  base.receiveShadow = true;
  group.add(base);

  // Centerpiece COA & Specification Tablet
  const tabletGrp = new THREE.Group();
  tabletGrp.position.set(-0.45, 1.5, 0);
  tabletGrp.rotation.y = -0.22;
  const tabletBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 1.88, 0.1),
    mats.brass,
  );
  tabletBody.castShadow = true;
  tabletGrp.add(tabletBody);

  const coaFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 1.74),
    new THREE.MeshStandardMaterial({ map: textures.coa, roughness: 0.42 }),
  );
  coaFace.position.z = 0.055;
  tabletGrp.add(coaFace);
  group.add(tabletGrp);

  // Sealed Sample Glass Jar with Terracotta Cap
  const jarGrp = new THREE.Group();
  jarGrp.position.set(1.05, 0.28, 0.55);
  const jarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.88, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1.0,
    }),
  );
  jarGlass.position.y = 0.44;
  jarGrp.add(jarGlass);

  const innerSample = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.58, 28),
    mats.powderWhite,
  );
  innerSample.position.y = 0.31;
  jarGrp.add(innerSample);

  const jarCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.18, 32),
    mats.terracotta,
  );
  jarCap.position.y = 0.94;
  jarCap.castShadow = true;
  jarGrp.add(jarCap);
  group.add(jarGrp);

  // Miniature Kraft 25kg Supply Sacks Stack
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xc99f72, roughness: 0.85 });
  const sacks = new THREE.Group();
  sacks.position.set(0.98, 0.28, -0.68);
  for (let i = 0; i < 3; i++) {
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, 0.52), sackMat);
    sack.position.set((i % 2) * 0.05, 0.11 + i * 0.21, 0);
    sack.rotation.y = (i - 1) * 0.14;
    sack.castShadow = true;
    sack.receiveShadow = true;
    sacks.add(sack);
  }
  group.add(sacks);

  // 3 Intersecting Concentric Precision Gimbals with 4 Milestone Nodes
  const gimbalGrp = new THREE.Group();
  gimbalGrp.position.set(0, 1.52, 0);
  const ringConfigs = [
    { r: 2.15, tube: 0.024, mat: mats.brass, tilt: [0.35, 0.1, 0.2] },
    { r: 2.48, tube: 0.02, mat: mats.terracotta, tilt: [-0.45, 0.3, -0.15] },
    { r: 2.82, tube: 0.018, mat: mats.champagne, tilt: [0.18, -0.4, 0.42] },
  ];
  const rings = ringConfigs.map((cfg) => {
    const r = new THREE.Group();
    r.rotation.set(...cfg.tilt);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, cfg.tube, 14, 96), cfg.mat);
    r.add(torus);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 14), mats.terracotta);
    node.position.x = cfg.r;
    r.add(node);
    gimbalGrp.add(r);
    return r;
  });
  group.add(gimbalGrp);

  return {
    group,
    update(t) {
      tabletGrp.position.y = 1.52 + Math.sin(t * 1.0) * 0.06;
      tabletGrp.rotation.y = -0.22 + Math.sin(t * 0.55) * 0.14;
      rings[0].rotation.z = t * 0.42;
      rings[1].rotation.z = -t * 0.34;
      rings[2].rotation.y = t * 0.28;
    },
  };
}
