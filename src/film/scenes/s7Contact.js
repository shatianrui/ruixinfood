import * as THREE from 'three';
import { STATIONS } from '../theme.js';
import { createBotanicalSprout, createPlinth } from './helpers.js';

export function buildS7Contact(mats, textures) {
  const group = new THREE.Group();
  group.position.set(STATIONS[6].x, STATIONS[6].y, STATIONS[6].z);

  const plinth = createPlinth(2.2, 0.35, mats.travertine, mats.brass);
  group.add(plinth);

  // Poised 3D Ruixin Brand Seal Medallion ("SELECTED WITH CARE")
  const medallion = new THREE.Group();
  medallion.position.set(0, 1.85, 0);

  const discMat = new THREE.MeshStandardMaterial({
    map: textures.seal,
    roughness: 0.48,
    metalness: 0.06,
  });
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.14, 64),
    [mats.brass, discMat, discMat],
  );
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  coin.receiveShadow = true;
  medallion.add(coin);

  const bezelFront = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.045, 16, 72),
    mats.brass,
  );
  bezelFront.position.z = 0.07;
  medallion.add(bezelFront);

  const sproutRelief = createBotanicalSprout(mats.terracotta, mats.brass, 0.56);
  sproutRelief.position.set(0, -0.58, 0.12);
  medallion.add(sproutRelief);

  group.add(medallion);

  return {
    group,
    update(t) {
      medallion.rotation.y = Math.sin((t - 51.5) * 0.55) * 0.28;
      medallion.position.y = 1.85 + Math.sin(t * 1.1) * 0.05;
    },
  };
}
