import * as THREE from 'three';
import { STATIONS, clamp, easeOut, smoothstep } from '../theme.js';
import { createBotanicalSprout, createPlinth, seededRandom } from './helpers.js';

export function buildS1Origin(mats) {
  const group = new THREE.Group();
  group.position.set(STATIONS[0].x, STATIONS[0].y, STATIONS[0].z);

  // Ground shadow-receiving disk blended seamlessly into paper
  const plinth = createPlinth(2.7, 0.42, mats.travertine, mats.brass);
  group.add(plinth);

  // Thin engraved orbital ring around emblem
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.028, 16, 96),
    mats.brass,
  );
  outerRing.position.set(0, 1.75, 0);
  outerRing.rotation.x = Math.PI * 0.42;
  outerRing.castShadow = true;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.018, 12, 96),
    mats.terracotta,
  );
  innerRing.position.set(0, 1.75, 0);
  innerRing.rotation.x = -Math.PI * 0.35;
  group.add(innerRing);

  // Sculpted 3D botanical brand emblem
  const sprout = createBotanicalSprout(mats.terracotta, mats.brass, 1.02);
  sprout.position.set(0, 0.58, 0);
  group.add(sprout);

  // 260 faceted crystalline granules swirling into a crown ring
  const N = 260;
  const rnd = seededRandom(1101);
  const inst = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.055, 0),
    mats.crystalWhite,
    N,
  );
  inst.castShadow = true;
  const data = Array.from({ length: N }, (_, i) => ({
    angle0: (i / N) * Math.PI * 4 + rnd() * 0.5,
    rad0: 3.4 + rnd() * 2.2,
    y0: 0.4 + rnd() * 4.5,
    angle1: (i / N) * Math.PI * 2,
    rad1: 2.0 + (rnd() - 0.5) * 0.35,
    y1: 0.65 + (rnd() - 0.5) * 0.25,
    scale: 0.55 + rnd() * 0.85,
    phase: rnd() * Math.PI * 2,
  }));
  group.add(inst);

  const dummy = new THREE.Object3D();

  return {
    group,
    update(t) {
      const assemble = easeOut(clamp((t - 0.15) / 2.6));
      sprout.rotation.y = Math.sin(t * 0.45) * 0.18 + (1 - assemble) * -1.4;
      sprout.position.y = 0.58 + Math.sin(t * 1.1) * 0.05;
      sprout.scale.setScalar(0.85 + 0.17 * assemble);

      outerRing.rotation.z = t * 0.24;
      outerRing.rotation.y = Math.sin(t * 0.35) * 0.22;
      innerRing.rotation.z = -t * 0.32;
      innerRing.rotation.y = Math.cos(t * 0.3) * 0.2;

      const swirlOut = smoothstep(5.4, 7.4, t);
      for (let i = 0; i < N; i++) {
        const d = data[i];
        const a = d.angle0 * (1 - assemble) + (d.angle1 + t * 0.32) * assemble + swirlOut * 1.5;
        const r = d.rad0 * (1 - assemble) + d.rad1 * assemble + swirlOut * 3.5;
        const y =
          d.y0 * (1 - assemble) +
          (d.y1 + Math.sin(t * 1.6 + d.phase) * 0.12) * assemble +
          swirlOut * 1.2;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dummy.rotation.set(t + d.phase, t * 0.8, d.phase);
        dummy.scale.setScalar(d.scale * (0.4 + 0.6 * assemble));
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    },
  };
}
