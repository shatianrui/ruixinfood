import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  PALETTE,
  CAMERA_KEYFRAMES,
  clamp,
  easeIO,
  smoothstep,
} from '../theme.js';
import {
  createTravertineTexture,
  createCeramicTexture,
  createBreadCrustTexture,
  createWoodTexture,
  createSealTexture,
  createCoaTexture,
  createSoftParticleTexture,
} from '../textures.js';
import { createMaterials, seededRandom } from './helpers.js';
import { buildS1Origin } from './s1Origin.js';
import { buildS2Promise } from './s2Promise.js';
import { buildS3Ingredients } from './s3Ingredients.js';
import { buildS4Applications } from './s4Applications.js';
import { buildS5Service } from './s5Service.js';
import { buildS6Network } from './s6Network.js';
import { buildS7Contact } from './s7Contact.js';

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const bgLight = new THREE.Color(PALETTE.paper);
  const bgDark = new THREE.Color(PALETTE.dark);
  const bgCurrent = bgLight.clone();
  scene.background = bgCurrent;
  scene.fog = new THREE.FogExp2(PALETTE.paper, 0.022);

  // Subtle physical studio environment map (no network HDR fetch needed)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 220);

  // Lighting rig
  const hemi = new THREE.HemisphereLight(0xfaf8f2, 0xcabfae, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff3de, 2.25);
  sun.position.set(12, 18, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 65;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  scene.add(sun.target);

  const rim = new THREE.DirectionalLight(0xe59c77, 0.85);
  rim.position.set(-10, 8, -12);
  scene.add(rim);
  scene.add(rim.target);

  // Dedicated warm spotlight for dark olive chapters (S4 & S5)
  const darkKey = new THREE.SpotLight(0xffe5c2, 0, 26, Math.PI / 4, 0.55, 1.2);
  scene.add(darkKey);
  scene.add(darkKey.target);

  // Seamless shadow-receiving floor plane that travels with the camera
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShadowMaterial({ opacity: 0.14 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  const textures = {
    travertine: createTravertineTexture(),
    ceramic: createCeramicTexture(),
    bread: createBreadCrustTexture(),
    wood: createWoodTexture(),
    seal: createSealTexture(),
    coa: createCoaTexture(),
    mote: createSoftParticleTexture(),
  };
  const mats = createMaterials(textures);

  const s1 = buildS1Origin(mats);
  const s2 = buildS2Promise(mats);
  const s3 = buildS3Ingredients(mats);
  const s4 = buildS4Applications(mats, textures);
  const s5 = buildS5Service(mats, textures);
  const s6 = buildS6Network(mats);
  const s7 = buildS7Contact(mats, textures);

  const stations = [s1, s2, s3, s4, s5, s6, s7];
  const stationWindows = [
    [0.0, 8.2],
    [6.8, 15.2],
    [13.8, 26.2],
    [24.8, 36.2],
    [34.8, 44.2],
    [42.8, 52.2],
    [50.8, 60.5],
  ];
  stations.forEach((s) => scene.add(s.group));

  // Ambient floating sunlit dust motes spanning across the 3D corridor
  const MOTE_COUNT = 380;
  const rnd = seededRandom(9909);
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteSeed = new Float32Array(MOTE_COUNT);
  for (let i = 0; i < MOTE_COUNT; i++) {
    motePos[i * 3] = (rnd() - 0.5) * 26;
    motePos[i * 3 + 1] = 0.4 + rnd() * 6.5;
    motePos[i * 3 + 2] = 10 - rnd() * 200;
    moteSeed[i] = rnd() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.13,
    map: textures.mote,
    color: 0xd9ac8a,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  const basePosAttr = new Float32Array(motePos);
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();

  function evaluateCamera(t, px, py) {
    let j = 0;
    while (j < CAMERA_KEYFRAMES.length - 2 && t > CAMERA_KEYFRAMES[j + 1][0]) j++;
    const A = CAMERA_KEYFRAMES[j];
    const B = CAMERA_KEYFRAMES[j + 1];
    const span = Math.max(0.001, B[0] - A[0]);
    const u = easeIO(clamp((t - A[0]) / span));

    camPos.set(
      A[1] + (B[1] - A[1]) * u + px * 0.28,
      A[2] + (B[2] - A[2]) * u + py * 0.16,
      A[3] + (B[3] - A[3]) * u,
    );
    camLook.set(
      A[4] + (B[4] - A[4]) * u + px * 0.08,
      A[5] + (B[5] - A[5]) * u + py * 0.05,
      A[6] + (B[6] - A[6]) * u,
    );
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function resize(w, h, pr) {
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function renderAt(t, parallaxX = 0, parallaxY = 0) {
    evaluateCamera(t, parallaxX, parallaxY);

    // Dark olive atmosphere during S4 (25.5s) and S5 (through 43.5s)
    const darkFactor = smoothstep(24.7, 25.8, t) * (1 - smoothstep(42.8, 43.8, t));
    bgCurrent.copy(bgLight).lerp(bgDark, darkFactor);
    scene.background = bgCurrent;
    scene.fog.color.copy(bgCurrent);
    scene.fog.density = 0.018 + darkFactor * 0.006;

    // Track directional sun shadow frustum & floor near current look target
    sun.target.position.copy(camLook);
    sun.position.set(camLook.x + 11, 18, camLook.z + 10);
    sun.intensity = 2.25 - darkFactor * 0.75;
    hemi.intensity = 0.92 - darkFactor * 0.42;
    rim.target.position.copy(camLook);
    rim.position.set(camLook.x - 10, 7, camLook.z - 12);

    darkKey.intensity = darkFactor * 28.0;
    darkKey.position.set(camLook.x + 2, 7.5, camLook.z + 5.5);
    darkKey.target.position.copy(camLook);

    floor.position.set(camLook.x, 0, camLook.z);

    // Update ambient floating dust motes deterministically
    const pos = moteGeo.attributes.position.array;
    for (let i = 0; i < MOTE_COUNT; i++) {
      const s = moteSeed[i];
      pos[i * 3] = basePosAttr[i * 3] + Math.sin(t * 0.45 + s) * 0.25;
      pos[i * 3 + 1] = basePosAttr[i * 3 + 1] + Math.cos(t * 0.55 + s) * 0.2;
    }
    moteGeo.attributes.position.needsUpdate = true;
    moteMat.opacity = 0.52 + darkFactor * 0.22;

    stations.forEach((st, idx) => {
      const [w0, w1] = stationWindows[idx];
      const vis = t >= w0 && t <= w1;
      st.group.visible = vis;
      if (vis) st.update(t);
    });
    renderer.render(scene, camera);
  }

  function projectToScreen(obj, targetVec) {
    obj.getWorldPosition(targetVec);
    targetVec.project(camera);
    return [(targetVec.x * 0.5 + 0.5) * 1920, (-targetVec.y * 0.5 + 0.5) * 1080, targetVec.z];
  }

  return {
    renderer,
    camera,
    s6,
    resize,
    renderAt,
    projectToScreen,
  };
}
