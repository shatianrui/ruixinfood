import * as THREE from 'three';
import { STATIONS, clamp, easeIO } from '../theme.js';

// Accurate simplified China mainland outline [lon, lat]
const CHINA_OUTLINE = [
  [73.6, 39.5], [75.8, 41.2], [79.8, 42.3], [82.5, 45.2], [85.8, 47.4],
  [87.9, 49.1], [91.2, 47.8], [95.0, 44.5], [97.8, 42.6], [103.5, 41.9],
  [109.2, 42.5], [115.6, 44.8], [118.4, 47.6], [117.2, 49.6], [120.5, 53.3],
  [126.2, 51.8], [130.8, 48.9], [134.8, 48.3], [133.2, 45.0], [130.7, 42.6],
  [128.0, 41.4], [124.3, 40.0], [122.1, 38.9], [121.0, 40.7], [119.3, 39.8],
  [117.8, 39.0], [119.2, 37.9], [122.5, 37.4], [120.4, 35.8], [119.5, 34.4],
  [121.8, 32.0], [121.9, 30.8], [122.2, 29.8], [120.8, 27.9], [119.5, 25.6],
  [117.6, 23.6], [114.2, 22.3], [110.4, 21.1], [108.1, 21.5], [106.7, 22.8],
  [103.8, 22.4], [100.3, 21.3], [97.8, 24.0], [98.7, 27.8], [95.5, 29.2],
  [91.8, 27.6], [88.9, 27.3], [85.5, 28.4], [81.0, 30.2], [78.4, 34.2],
  [75.4, 36.8],
];

const HAINAN_OUTLINE = [
  [108.6, 19.3], [110.4, 20.1], [111.0, 19.6], [110.2, 18.4], [108.7, 18.6],
];

const TAIWAN_OUTLINE = [
  [121.5, 25.1], [122.0, 24.5], [121.3, 22.7], [120.8, 21.9], [120.2, 22.8], [120.5, 24.4],
];

// Projection: lon/lat -> local (x, z) on the tilted relief board
export function projectGeo(lon, lat) {
  return [(lon - 104.5) * 0.145, -(lat - 35.0) * 0.175];
}

export const RUGAO_GEO = { name: ['如皋', 'Rugao'], lon: 120.57, lat: 32.37 };

// Hub cities with pre-tuned non-overlapping label offset [dxPx, dyPx]
export const HUB_CITIES = [
  { name: ['上海', 'Shanghai'], lon: 121.47, lat: 31.23, offset: [32, -4], major: true },
  { name: ['南京', 'Nanjing'], lon: 118.80, lat: 32.06, offset: [-66, -18], major: true },
  { name: ['杭州', 'Hangzhou'], lon: 120.15, lat: 30.27, offset: [-58, 34], major: false },
  { name: ['苏州', 'Suzhou'], lon: 120.60, lat: 31.30, offset: [18, 34], major: false },
  { name: ['合肥', 'Hefei'], lon: 117.27, lat: 31.86, offset: [-70, 12], major: false },
  { name: ['济南', 'Jinan'], lon: 117.00, lat: 36.65, offset: [18, -14], major: false },
  { name: ['北京', 'Beijing'], lon: 116.40, lat: 39.90, offset: [14, -14], major: true },
  { name: ['沈阳', 'Shenyang'], lon: 123.43, lat: 41.80, offset: [16, -10], major: true },
  { name: ['郑州', 'Zhengzhou'], lon: 113.65, lat: 34.76, offset: [-58, -12], major: false },
  { name: ['武汉', 'Wuhan'], lon: 114.30, lat: 30.60, offset: [-54, 18], major: true },
  { name: ['长沙', 'Changsha'], lon: 112.94, lat: 28.23, offset: [-58, 12], major: false },
  { name: ['广州', 'Guangzhou'], lon: 113.26, lat: 23.13, offset: [16, 14], major: true },
  { name: ['西安', 'Xi’an'], lon: 108.94, lat: 34.34, offset: [-48, -14], major: true },
  { name: ['成都', 'Chengdu'], lon: 104.07, lat: 30.67, offset: [-52, 14], major: true },
];

function makeMapShape(coords) {
  const s = new THREE.Shape();
  coords.forEach(([lon, lat], i) => {
    const [x, z] = projectGeo(lon, lat);
    // Note: Shape is in XY, then rotated -PI/2 on X so Y becomes -Z
    if (i === 0) s.moveTo(x, -z);
    else s.lineTo(x, -z);
  });
  s.closePath();
  return s;
}

export function buildS6Network(mats) {
  const group = new THREE.Group();
  group.position.set(STATIONS[5].x, STATIONS[5].y, STATIONS[5].z);

  const mapBoard = new THREE.Group();
  mapBoard.position.set(0.95, 0.25, 0);
  mapBoard.rotation.x = 0.22; // Slight architectural tilt toward camera
  group.add(mapBoard);

  // Subtle architectural base plate + grid lines
  const gridBase = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.16, 7.2),
    new THREE.MeshStandardMaterial({ color: 0xede6d8, roughness: 0.82 }),
  );
  gridBase.position.set(-0.2, -0.08, 0.2);
  gridBase.receiveShadow = true;
  mapBoard.add(gridBase);

  const gridHelper = new THREE.GridHelper(8.8, 18, 0xcfc6b4, 0xdfd8c9);
  gridHelper.position.set(-0.2, 0.01, 0.2);
  mapBoard.add(gridHelper);

  // 3D Extruded China Relief
  const extrudeOpts = {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  };
  const topMat = mats.travertine;
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xcab9a0, roughness: 0.65 });

  [CHINA_OUTLINE, HAINAN_OUTLINE, TAIWAN_OUTLINE].forEach((outline) => {
    const geo = new THREE.ExtrudeGeometry(makeMapShape(outline), extrudeOpts);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mapBoard.add(mesh);
  });

  const MAP_Y = 0.3;
  const [rx, rz] = projectGeo(RUGAO_GEO.lon, RUGAO_GEO.lat);
  const rugaoPos = new THREE.Vector3(rx, MAP_Y, rz);

  // Rugao Beacon Pillar + Expanding Pulse Rings
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, 0.65, 20),
    mats.terracotta,
  );
  beacon.position.set(rx, MAP_Y + 0.32, rz);
  beacon.castShadow = true;
  mapBoard.add(beacon);

  const beaconTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), mats.brass);
  beaconTip.position.set(rx, MAP_Y + 0.68, rz);
  mapBoard.add(beaconTip);

  const pulseRings = [0, 1, 2].map(() => {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.16, 36),
      new THREE.MeshBasicMaterial({
        color: 0xbd4c2b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      }),
    );
    r.rotation.x = -Math.PI / 2;
    r.position.set(rx, MAP_Y + 0.02, rz);
    mapBoard.add(r);
    return r;
  });

  // 3D Parabolic Logistics Arcs + Destination Pins + Traveling Cargo Pulses
  const arcs = HUB_CITIES.map((city, idx) => {
    const [cx, cz] = projectGeo(city.lon, city.lat);
    const end = new THREE.Vector3(cx, MAP_Y, cz);
    const dist = rugaoPos.distanceTo(end);
    const mid = rugaoPos.clone().lerp(end, 0.5);
    mid.y = MAP_Y + 0.42 + dist * 0.42;

    const curve = new THREE.QuadraticBezierCurve3(rugaoPos, mid, end);
    const tubularSegments = 40;
    const radialSegments = 6;
    const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, 0.022, radialSegments, false);
    const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0xbd4c2b,
      emissive: 0x611c0a,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    const tube = new THREE.Mesh(tubeGeo, arcMat);
    tube.castShadow = true;
    mapBoard.add(tube);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), mats.brass);
    pin.position.copy(end).setY(MAP_Y + 0.06);
    mapBoard.add(pin);

    const pulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf7cfa0 }),
    );
    mapBoard.add(pulse);

    return {
      city,
      curve,
      tubeGeo,
      totalIndices,
      pin,
      pulse,
      end,
      t0: 44.1 + idx * 0.2,
    };
  });

  const rugaoAnchor = new THREE.Object3D();
  rugaoAnchor.position.set(rx, MAP_Y + 0.72, rz);
  mapBoard.add(rugaoAnchor);

  const cityAnchors = arcs.map((a) => {
    const obj = new THREE.Object3D();
    obj.position.copy(a.end).setY(MAP_Y + 0.14);
    mapBoard.add(obj);
    return { city: a.city, obj, t0: a.t0 };
  });

  return {
    group,
    rugaoAnchor,
    cityAnchors,
    update(t) {
      mapBoard.rotation.y = Math.sin((t - 43.5) * 0.25) * 0.06;

      for (let i = 0; i < pulseRings.length; i++) {
        const ph = ((t - 43.5) * 0.6 + i / 3) % 1;
        const sc = 1 + ph * 4.5;
        pulseRings[i].scale.setScalar(sc);
        pulseRings[i].material.opacity = (1 - ph) * 0.75;
      }

      for (const a of arcs) {
        const grow = easeIO(clamp((t - a.t0) / 1.15));
        const drawCount = Math.floor(grow * a.totalIndices);
        a.tubeGeo.setDrawRange(0, drawCount);
        a.pin.scale.setScalar(0.01 + 0.99 * clamp((grow - 0.85) / 0.15));

        if (grow > 0.05 && grow < 1) {
          a.pulse.visible = true;
          a.pulse.position.copy(a.curve.getPoint(grow));
        } else if (grow >= 1) {
          const loop = ((t - a.t0) * 0.45) % 1;
          a.pulse.visible = true;
          a.pulse.position.copy(a.curve.getPoint(loop));
        } else {
          a.pulse.visible = false;
        }
      }
    },
  };
}
