import * as THREE from 'three';
import { STATIONS } from '../theme.js';
import { createCeramicBowlMesh, seededRandom } from './helpers.js';

export function buildS4Applications(mats, textures) {
  const group = new THREE.Group();
  group.position.set(STATIONS[3].x, STATIONS[3].y, STATIONS[3].z);

  // Dark olive-slate architectural stage matching .applications-section (#292f28)
  const stage = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.34, 4.8),
    mats.travertineDark,
  );
  stage.position.set(0.2, 0.17, 0);
  stage.receiveShadow = true;
  group.add(stage);

  const stageTrim = new THREE.Mesh(
    new THREE.BoxGeometry(6.24, 0.035, 4.84),
    mats.champagne,
  );
  stageTrim.position.set(0.2, 0.33, 0);
  group.add(stageTrim);

  // Raised rear walnut/travertine tier for back-row bowls so all 4 vignettes read clearly
  const rearTier = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.3, 1.9),
    mats.travertine,
  );
  rearTier.position.set(0.2, 0.49, -1.15);
  rearTier.castShadow = true;
  rearTier.receiveShadow = true;
  group.add(rearTier);

  // 1. Bakery & Flour: Artisan sourdough boule + croissant on wooden board (front-left)
  const bakery = new THREE.Group();
  bakery.position.set(-1.15, 0.34, 1.05);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 1.45), mats.wood);
  board.position.y = 0.05;
  board.castShadow = true;
  board.receiveShadow = true;
  bakery.add(board);

  const breadMat = new THREE.MeshStandardMaterial({
    map: textures.bread,
    roughness: 0.76,
    metalness: 0.02,
  });
  const boule = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    breadMat,
  );
  boule.scale.set(1.15, 0.76, 0.92);
  boule.position.set(-0.22, 0.1, 0.06);
  boule.castShadow = true;
  bakery.add(boule);

  // Scored wheat ear line on sourdough
  const scoreMat = new THREE.MeshStandardMaterial({ color: 0xf4ead7, roughness: 0.85 });
  const score = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.55, 6, 12), scoreMat);
  score.rotation.set(0.2, 0.4, Math.PI / 2 - 0.15);
  score.position.set(-0.22, 0.44, 0.08);
  bakery.add(score);

  // Croissant crescent from 5 layered segments
  const croiss = new THREE.Group();
  croiss.position.set(0.55, 0.22, -0.2);
  croiss.rotation.y = -0.45;
  for (let i = -2; i <= 2; i++) {
    const r = 0.18 - Math.abs(i) * 0.032;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), breadMat);
    seg.scale.set(0.85, 0.85, 1.25);
    seg.position.set(i * 0.13, 0, Math.abs(i) * 0.05);
    seg.castShadow = true;
    croiss.add(seg);
  }
  bakery.add(croiss);
  group.add(bakery);

  // 2. Dairy & Nutrition: Ceramic yogurt bowl + strawberries & blueberries (back-left)
  const dairy = new THREE.Group();
  dairy.position.set(-1.15, 0.34, -1.1);
  const yBowl = createCeramicBowlMesh(0.88, 0.5, mats.ceramic, mats.champagne);
  yBowl.castShadow = true;
  dairy.add(yBowl);

  const yogurtMat = new THREE.MeshPhysicalMaterial({
    color: 0xfcf9f2,
    roughness: 0.18,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
  });
  const yogurt = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.68, 0.2, 36), yogurtMat);
  yogurt.position.y = 0.34;
  dairy.add(yogurt);

  const berryRed = new THREE.MeshPhysicalMaterial({ color: 0xc2352c, roughness: 0.28, clearcoat: 0.45 });
  const berryBlue = new THREE.MeshPhysicalMaterial({ color: 0x35436e, roughness: 0.34, clearcoat: 0.3 });
  const strawCoords = [[-0.22, 0.49, 0.14], [0.18, 0.48, -0.15]];
  strawCoords.forEach(([x, y, z], idx) => {
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 18), berryRed);
    st.rotation.set(Math.PI + 0.35 * (idx ? -1 : 1), idx * 0.8, 0.25);
    st.position.set(x, y, z);
    st.castShadow = true;
    dairy.add(st);
    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.02, 0.04, 6), mats.scallionGreen);
    calyx.position.set(x, y + 0.11, z);
    dairy.add(calyx);
  });
  [[0.25, 0.47, 0.22], [-0.04, 0.47, -0.25], [0.02, 0.48, 0.26], [-0.32, 0.47, -0.1]].forEach(([x, y, z]) => {
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), berryBlue);
    bl.position.set(x, y, z);
    bl.castShadow = true;
    dairy.add(bl);
  });
  group.add(dairy);

  // 3. Beverages & Seasonings: Physical Glass Tumbler + Citrus Drink + Bubbles + Mint (front-right)
  const beverage = new THREE.Group();
  beverage.position.set(1.45, 0.34, 1.0);
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.06, 36), mats.travertine);
  coaster.position.y = 0.03;
  beverage.add(coaster);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.0,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
    reflectivity: 0.9,
  });
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.41, 1.48, 36, 1, true),
    glassMat,
  );
  glass.position.y = 0.8;
  beverage.add(glass);

  const glassBase = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.1, 36), glassMat);
  glassBase.position.y = 0.11;
  beverage.add(glassBase);

  const juiceMat = new THREE.MeshPhysicalMaterial({
    color: 0xeb8428,
    emissive: 0x451b04,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.88,
  });
  const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.38, 1.12, 32), juiceMat);
  juice.position.y = 0.72;
  beverage.add(juice);

  // Fresh orange slice perched on rim
  const orangeWheel = new THREE.Group();
  const rind = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 24), new THREE.MeshStandardMaterial({ color: 0xe6731a, roughness: 0.5 }));
  const pulp = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.075, 24), new THREE.MeshStandardMaterial({ color: 0xf6a83b, roughness: 0.35 }));
  orangeWheel.add(rind, pulp);
  orangeWheel.rotation.set(0.8, 0.3, 0.5);
  orangeWheel.position.set(0.34, 1.44, -0.1);
  beverage.add(orangeWheel);

  // Mint leaves
  for (let i = 0; i < 2; i++) {
    const mint = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), mats.scallionLight);
    mint.scale.set(1.5, 0.22, 0.85);
    mint.position.set(-0.14 + i * 0.18, 1.33, 0.06 - i * 0.1);
    mint.rotation.set(0.3, i * 1.1, 0.45 - i * 0.8);
    beverage.add(mint);
  }

  // Rising effervescent bubbles
  const rnd = seededRandom(4404);
  const bubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.03, 10, 10),
    mats.crystalWhite,
    28,
  );
  const bData = Array.from({ length: 28 }, () => ({
    a: rnd() * Math.PI * 2,
    r: rnd() * 0.32,
    off: rnd(),
    s: 0.5 + rnd() * 0.9,
  }));
  beverage.add(bubbles);
  group.add(beverage);

  // 4. Meat & Convenience: Warm savory bowl with scallion rings & steam (back-right)
  const savory = new THREE.Group();
  savory.position.set(1.45, 0.34, -1.1);
  const sBowl = createCeramicBowlMesh(0.86, 0.52, mats.ceramicSand, mats.terracotta);
  savory.add(sBowl);

  const brothMat = new THREE.MeshPhysicalMaterial({
    color: 0xc27b38,
    roughness: 0.14,
    clearcoat: 0.85,
  });
  const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.66, 0.18, 36), brothMat);
  broth.position.y = 0.35;
  savory.add(broth);

  // Floating green scallion rings on broth
  const ringGeo = new THREE.TorusGeometry(0.065, 0.022, 8, 18);
  for (let i = 0; i < 9; i++) {
    const sc = new THREE.Mesh(ringGeo, i % 2 ? mats.scallionGreen : mats.scallionLight);
    const a = (i / 9) * Math.PI * 2;
    const r = 0.15 + (i % 3) * 0.16;
    sc.rotation.x = Math.PI / 2 + (rnd() - 0.5) * 0.3;
    sc.position.set(Math.cos(a) * r, 0.45, Math.sin(a) * r);
    savory.add(sc);
  }

  // Rising translucent steam wisps
  const steamWisps = [];
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xf8f7f3,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  for (let i = 0; i < 5; i++) {
    const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), steamMat);
    wisp.scale.set(1.0, 1.6, 1.0);
    savory.add(wisp);
    steamWisps.push({ mesh: wisp, off: i / 5, x: (i - 2) * 0.11 });
  }
  group.add(savory);

  const dummy = new THREE.Object3D();

  return {
    group,
    update(t) {
      bakery.position.y = 0.34 + Math.sin(t * 0.9) * 0.03;
      dairy.position.y = 0.64 + Math.sin(t * 0.9 + 1.4) * 0.03;
      beverage.position.y = 0.34 + Math.sin(t * 0.9 + 2.8) * 0.03;
      savory.position.y = 0.64 + Math.sin(t * 0.9 + 4.1) * 0.03;

      for (let i = 0; i < bData.length; i++) {
        const b = bData[i];
        const ph = (t * 0.42 + b.off) % 1;
        dummy.position.set(Math.cos(b.a) * b.r, 0.24 + ph * 0.95, Math.sin(b.a) * b.r);
        dummy.scale.setScalar(b.s * Math.sin(Math.PI * ph));
        dummy.updateMatrix();
        bubbles.setMatrixAt(i, dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;

      for (const w of steamWisps) {
        const ph = (t * 0.32 + w.off) % 1;
        w.mesh.position.set(w.x + Math.sin(t * 1.6 + w.off * 6) * 0.08, 0.58 + ph * 1.15, 0);
        const s = 0.4 + ph * 1.1;
        w.mesh.scale.set(s, s * 1.5, s);
      }
    },
  };
}
