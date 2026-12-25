import * as THREE from 'three';
import { STATIONS } from '../theme.js';
import { createCeramicBowlMesh, createPowderMound, seededRandom } from './helpers.js';

export function buildS2Promise(mats) {
  const group = new THREE.Group();
  group.position.set(STATIONS[1].x, STATIONS[1].y, STATIONS[1].z);

  // Sunlit travertine tasting slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.32, 3.8),
    mats.travertine,
  );
  slab.position.set(0.35, 0.16, 0);
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);

  const brassInlay = new THREE.Mesh(
    new THREE.BoxGeometry(5.64, 0.03, 3.84),
    mats.brass,
  );
  brassInlay.position.set(0.35, 0.31, 0);
  group.add(brassInlay);

  // 3 ceramic bowls: hero center-front, two flanking smaller bowls
  const bowlHero = createCeramicBowlMesh(1.05, 0.62, mats.ceramic, mats.terracotta);
  bowlHero.position.set(0.35, 0.32, 0.45);
  bowlHero.add(createPowderMound(0.9, 0.62, mats.powderWhite, 1));
  group.add(bowlHero);

  const bowlLeft = createCeramicBowlMesh(0.74, 0.46, mats.ceramicSand, mats.brass);
  bowlLeft.position.set(-1.32, 0.32, -0.65);
  bowlLeft.add(createPowderMound(0.62, 0.42, mats.powderCream, 3));
  group.add(bowlLeft);

  const bowlRight = createCeramicBowlMesh(0.76, 0.48, mats.ceramic, mats.brass);
  bowlRight.position.set(1.95, 0.32, -0.55);
  group.add(bowlRight);

  // Soybeans inside right bowl
  const rnd = seededRandom(2202);
  const beanMat = new THREE.MeshStandardMaterial({ color: 0xdfb96a, roughness: 0.42, metalness: 0.05 });
  const beanGeo = new THREE.SphereGeometry(0.11, 14, 12);
  beanGeo.scale(1.25, 0.88, 0.96);
  const beans = new THREE.InstancedMesh(beanGeo, beanMat, 36);
  beans.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 0.48;
    const h = 0.25 + (1 - r / 0.5) * 0.22 + rnd() * 0.05;
    dummy.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
    dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    dummy.scale.setScalar(0.85 + rnd() * 0.35);
    dummy.updateMatrix();
    beans.setMatrixAt(i, dummy.matrix);
  }
  bowlRight.add(beans);

  // Carved wooden scoop hovering above hero bowl
  const scoopGroup = new THREE.Group();
  const scoopCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.21, 0.46, 24, 1, false, 0, Math.PI * 1.45),
    mats.wood,
  );
  scoopCup.rotation.z = Math.PI / 2;
  scoopCup.rotation.x = 0.3;
  scoopCup.castShadow = true;
  const scoopHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.065, 0.95, 16),
    mats.wood,
  );
  scoopHandle.rotation.z = Math.PI / 2;
  scoopHandle.position.set(0.65, 0.02, 0);
  scoopHandle.castShadow = true;
  const scoopEnd = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), mats.brass);
  scoopEnd.position.set(1.13, 0.02, 0);
  scoopGroup.add(scoopCup, scoopHandle, scoopEnd);
  scoopGroup.position.set(0.6, 1.72, 0.42);
  group.add(scoopGroup);

  // Shimmering falling powder crystals from scoop into bowl
  const P = 160;
  const stream = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.032, 0),
    mats.crystalWhite,
    P,
  );
  const pData = Array.from({ length: P }, (_, i) => ({
    offset: i / P,
    rx: (rnd() - 0.5) * 0.22,
    rz: (rnd() - 0.5) * 0.22,
    spin: rnd() * 6,
    scale: 0.6 + rnd() * 0.8,
  }));
  group.add(stream);

  return {
    group,
    update(t) {
      const tilt = Math.sin(t * 1.15) * 0.16;
      scoopGroup.rotation.z = 0.28 + tilt;
      scoopGroup.position.y = 1.72 + Math.sin(t * 1.15) * 0.07;

      for (let i = 0; i < P; i++) {
        const d = pData[i];
        const phase = (t * 0.55 + d.offset) % 1;
        const y = 1.56 - phase * 0.85;
        const spread = 1 + phase * 1.8;
        dummy.position.set(
          0.35 + d.rx * spread,
          y,
          0.45 + d.rz * spread,
        );
        dummy.rotation.set(t * 2 + d.spin, d.spin, t);
        const s = d.scale * Math.sin(Math.PI * phase);
        dummy.scale.setScalar(Math.max(0.001, s));
        dummy.updateMatrix();
        stream.setMatrixAt(i, dummy.matrix);
      }
      stream.instanceMatrix.needsUpdate = true;
    },
  };
}
