import * as THREE from 'three';
import { STATIONS } from '../theme.js';
import { createCeramicBowlMesh, createPowderMound, seededRandom } from './helpers.js';

export function buildS3Ingredients(mats) {
  const group = new THREE.Group();
  group.position.set(STATIONS[2].x, STATIONS[2].y, STATIONS[2].z);

  // Main brushed brass & travertine turntable plinth
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.35, 0.34, 72),
    mats.travertine,
  );
  basePlate.position.y = 0.17;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const outerBrass = new THREE.Mesh(
    new THREE.TorusGeometry(4.22, 0.032, 14, 96),
    mats.brass,
  );
  outerBrass.rotation.x = Math.PI / 2;
  outerBrass.position.y = 0.34;
  group.add(outerBrass);

  // Central low-profile brushed brass & travertine architectural hub
  const centerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.56, 0.24, 36),
    mats.travertine,
  );
  centerCore.position.y = 0.46;
  centerCore.castShadow = true;
  group.add(centerCore);

  const centerCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.14, 32),
    mats.terracotta,
  );
  centerCap.position.y = 0.64;
  centerCap.castShadow = true;
  group.add(centerCap);

  const carousel = new THREE.Group();
  carousel.position.y = 0.34;
  group.add(carousel);

  const R = 2.75;
  const rnd = seededRandom(3303);
  const pedestals = [];

  const makePedestal = (idx) => {
    const ped = new THREE.Group();
    const angle = (idx / 6) * Math.PI * 2;
    ped.position.set(Math.sin(angle) * R, 0, Math.cos(angle) * R);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.9, 0.16, 40),
      mats.travertine,
    );
    disc.position.y = 0.08;
    disc.receiveShadow = true;
    disc.castShadow = true;
    ped.add(disc);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.87, 0.014, 10, 48),
      mats.brass,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;
    ped.add(ring);

    carousel.add(ped);
    pedestals.push({ ped, angle });
    return ped;
  };

  // 1. 山梨酸钾 Potassium Sorbate: ceramic bowl + translucent white granule rods
  {
    const p = makePedestal(0);
    const bowl = createCeramicBowlMesh(0.7, 0.36, mats.ceramic, mats.terracotta);
    bowl.position.y = 0.16;
    p.add(bowl);
    const rodGeo = new THREE.CapsuleGeometry(0.05, 0.15, 6, 10);
    for (let i = 0; i < 24; i++) {
      const c = new THREE.Mesh(rodGeo, mats.crystalWhite);
      const a = rnd() * Math.PI * 2;
      const r = rnd() * 0.42;
      c.position.set(Math.cos(a) * r, 0.38 + (1 - r) * 0.2 + rnd() * 0.08, Math.sin(a) * r);
      c.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      c.castShadow = true;
      p.add(c);
    }
  }

  // 2. 山梨酸 Sorbic Acid: sand dish + hexagonal faceted crystals
  {
    const p = makePedestal(1);
    const bowl = createCeramicBowlMesh(0.7, 0.32, mats.ceramicSand, mats.brass);
    bowl.position.y = 0.16;
    p.add(bowl);
    const hexGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.3, 6);
    for (let i = 0; i < 16; i++) {
      const c = new THREE.Mesh(hexGeo, mats.crystalWhite);
      const a = (i / 16) * Math.PI * 2;
      const r = (i % 3) * 0.15;
      c.position.set(Math.cos(a) * r, 0.42 + (0.3 - r) * 0.35, Math.sin(a) * r);
      c.rotation.set((rnd() - 0.5) * 0.8, rnd() * 2, (rnd() - 0.5) * 0.8);
      c.castShadow = true;
      p.add(c);
    }
  }

  // 3. 丙酸钙 Calcium Propionate: snow-white bakery powder mound + protective halo
  {
    const p = makePedestal(2);
    const bowl = createCeramicBowlMesh(0.72, 0.38, mats.ceramic, mats.terracotta);
    bowl.position.y = 0.16;
    bowl.add(createPowderMound(0.62, 0.45, mats.powderWhite, 5));
    p.add(bowl);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.016, 10, 48),
      mats.brass,
    );
    halo.rotation.x = Math.PI / 2.2;
    halo.position.y = 0.72;
    p.add(halo);
  }

  // 4. 磷酸盐 Phosphates: hovering PO4 tetrahedral ball-and-stick lattice
  {
    const p = makePedestal(3);
    const dish = createCeramicBowlMesh(0.68, 0.24, mats.ceramic, mats.brass);
    dish.position.y = 0.16;
    dish.add(createPowderMound(0.55, 0.24, mats.powderWhite, 7));
    p.add(dish);

    const mol = new THREE.Group();
    mol.position.y = 0.92;
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), mats.terracotta);
    mol.add(center);
    const dirs = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0.94, -0.33, 0),
      new THREE.Vector3(-0.47, -0.33, 0.81),
      new THREE.Vector3(-0.47, -0.33, -0.81),
    ];
    dirs.forEach((d) => {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mats.ceramic);
      node.position.copy(d).multiplyScalar(0.45);
      mol.add(node);
      const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 10), mats.brass);
      bond.position.copy(d).multiplyScalar(0.225);
      bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      mol.add(bond);
    });
    mol.castShadow = true;
    p.add(mol);
    p.userData.mol = mol;
  }

  // 5. 大豆分离蛋白 Soy Protein Isolate: pale cream powder cone + orbiting golden soybeans
  {
    const p = makePedestal(4);
    const bowl = createCeramicBowlMesh(0.7, 0.36, mats.ceramicSand, mats.terracotta);
    bowl.position.y = 0.16;
    bowl.add(createPowderMound(0.6, 0.44, mats.powderCream, 9));
    p.add(bowl);

    const beanMat = new THREE.MeshStandardMaterial({ color: 0xe0b65c, roughness: 0.36, metalness: 0.04 });
    const beanGrp = new THREE.Group();
    beanGrp.position.y = 0.72;
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), beanMat);
      b.scale.set(1.3, 0.85, 0.95);
      const a = (i / 6) * Math.PI * 2;
      b.position.set(Math.cos(a) * 0.62, Math.sin(i * 1.4) * 0.12, Math.sin(a) * 0.62);
      b.rotation.y = -a;
      b.castShadow = true;
      beanGrp.add(b);
    }
    p.add(beanGrp);
    p.userData.beans = beanGrp;
  }

  // 6. 脱水香葱 Dehydrated Scallion: bowl with vibrant green hollow scallion rings
  {
    const p = makePedestal(5);
    const bowl = createCeramicBowlMesh(0.72, 0.36, mats.ceramic, mats.brass);
    bowl.position.y = 0.16;
    p.add(bowl);

    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, 0.12, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.07, 0, Math.PI * 2, true);
    ringShape.holes.push(hole);
    const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    for (let i = 0; i < 20; i++) {
      const m = i % 2 === 0 ? mats.scallionGreen : mats.scallionLight;
      const sc = new THREE.Mesh(ringGeo, m);
      const a = rnd() * Math.PI * 2;
      const r = rnd() * 0.44;
      sc.position.set(Math.cos(a) * r, 0.4 + (1 - r) * 0.25 + rnd() * 0.12, Math.sin(a) * r);
      sc.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      sc.castShadow = true;
      p.add(sc);
    }
  }

  return {
    group,
    update(t) {
      // Deterministically rotate through all 6 pedestals across [14.5, 25.5]
      const u = Math.max(0, Math.min(1, (t - 14.8) / 10.2));
      const baseRot = -u * Math.PI * 2 * (5 / 6) - 0.18;
      carousel.rotation.y = baseRot;

      for (const { ped, angle } of pedestals) {
        const worldAngle = angle + baseRot;
        // Front-facing pedestals near worldAngle = 0 gently elevate
        const frontness = Math.max(0, Math.cos(worldAngle));
        ped.position.y = Math.pow(frontness, 2.5) * 0.36;
        if (ped.userData.mol) {
          ped.userData.mol.rotation.y = t * 0.9;
          ped.userData.mol.rotation.x = Math.sin(t * 0.7) * 0.25;
        }
        if (ped.userData.beans) {
          ped.userData.beans.rotation.y = t * 0.75;
        }
      }
    },
  };
}
