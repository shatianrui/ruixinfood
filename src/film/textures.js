import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function createTravertineTexture() {
  const [c, g] = makeCanvas(512, 512);
  const rnd = mulberry32(101);
  g.fillStyle = '#e6dac8';
  g.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 3) {
    const tone = 216 + Math.floor((rnd() - 0.5) * 18);
    g.fillStyle = `rgba(${tone + 10}, ${tone}, ${tone - 16}, 0.28)`;
    g.fillRect(0, y, 512, 2 + rnd() * 3);
  }
  for (let i = 0; i < 650; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const w = 6 + rnd() * 38;
    const h = 1 + rnd() * 3;
    g.fillStyle = rnd() > 0.45 ? 'rgba(182,165,140,0.22)' : 'rgba(249,246,239,0.28)';
    g.fillRect(x, y, w, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createCeramicTexture() {
  const [c, g] = makeCanvas(256, 256);
  const rnd = mulberry32(202);
  g.fillStyle = '#faf8f2';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 480; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(195,184,168,0.22)' : 'rgba(130,118,100,0.12)';
    g.beginPath();
    g.arc(rnd() * 256, rnd() * 256, 0.5 + rnd() * 1.1, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createBreadCrustTexture() {
  const [c, g] = makeCanvas(512, 512);
  const rnd = mulberry32(303);
  const grad = g.createRadialGradient(256, 200, 30, 256, 256, 300);
  grad.addColorStop(0, '#e3a558');
  grad.addColorStop(0.55, '#c47b33');
  grad.addColorStop(1, '#8c471b');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Subtle baked crust blisters
  for (let i = 0; i < 700; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 1 + rnd() * 5;
    g.fillStyle = rnd() > 0.65 ? 'rgba(90, 42, 12, 0.22)' : 'rgba(244, 212, 162, 0.16)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // Light artisan flour dusting on top
  for (let i = 0; i < 240; i++) {
    const x = 110 + rnd() * 290;
    const y = 90 + rnd() * 260;
    g.fillStyle = `rgba(250, 246, 238, ${0.06 + rnd() * 0.14})`;
    g.beginPath();
    g.arc(x, y, 4 + rnd() * 14, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture() {
  const [c, g] = makeCanvas(512, 256);
  const rnd = mulberry32(404);
  g.fillStyle = '#cfA374';
  g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.12) * 10;
    g.strokeStyle = rnd() > 0.5 ? 'rgba(138,94,52,0.2)' : 'rgba(232,199,158,0.16)';
    g.lineWidth = 1 + rnd() * 2;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createSealTexture() {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = '#eee7d6';
  g.fillRect(0, 0, 512, 512);

  g.strokeStyle = '#c4b89c';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(256, 256, 234, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#716144';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(256, 256, 174, 0, Math.PI * 2);
  g.stroke();

  // Circular text along top & bottom arc
  const drawArcText = (str, radius, startAngle, step) => {
    g.save();
    g.fillStyle = '#716144';
    g.font = '600 22px "Inter", "DejaVu Sans", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < str.length; i++) {
      const a = startAngle + i * step;
      g.save();
      g.translate(256 + Math.cos(a) * radius, 256 + Math.sin(a) * radius);
      g.rotate(a + Math.PI / 2);
      g.fillText(str[i], 0, 0);
      g.restore();
    }
    g.restore();
  };

  drawArcText('SELECTED WITH CARE', 204, -Math.PI / 2 - 0.105 * 8.5, 0.105);
  const bot = 'RUIXIN FOOD · RUGAO';
  g.save();
  g.fillStyle = '#716144';
  g.font = '600 20px "Inter", "DejaVu Sans", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < bot.length; i++) {
    const a = Math.PI / 2 + (bot.length / 2 - i - 0.5) * 0.095;
    g.save();
    g.translate(256 + Math.cos(a) * 204, 256 + Math.sin(a) * 204);
    g.rotate(a - Math.PI / 2);
    g.fillText(bot[i], 0, 0);
    g.restore();
  }
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCoaTexture() {
  const [c, g] = makeCanvas(512, 640);
  g.fillStyle = '#fbf9f3';
  g.fillRect(0, 0, 512, 640);

  // Subtle top accent bar
  g.fillStyle = '#bd4c2b';
  g.fillRect(40, 40, 90, 5);

  g.fillStyle = '#bd4c2b';
  g.font = '700 18px "DejaVu Sans", sans-serif';
  g.fillText('CERTIFICATE OF ANALYSIS', 40, 78);

  g.fillStyle = '#292d26';
  g.font = '700 32px "DejaVu Serif", Georgia, serif';
  g.fillText('RUIXIN FOOD SPEC', 40, 122);

  g.fillStyle = '#72736a';
  g.font = '500 15px "DejaVu Sans", sans-serif';
  g.fillText('FOOD GRADE · BATCH COA & QA SHEET', 40, 152);

  g.strokeStyle = '#deded5';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(40, 180);
  g.lineTo(472, 180);
  g.stroke();

  const rows = [
    ['ASSAY (DRY BASIS)', '99.0% – 101.0%'],
    ['STANDARD', 'GB 1886 / FCC V'],
    ['HEAVY METALS (Pb)', '≤ 10 ppm'],
    ['MOISTURE / LOSS', '≤ 1.0%'],
    ['SHELF LIFE', '24 MONTHS'],
  ];
  let y = 230;
  for (const [k, v] of rows) {
    g.fillStyle = '#72736a';
    g.font = '600 14px "DejaVu Sans", sans-serif';
    g.fillText(k, 40, y);
    g.fillStyle = '#292d26';
    g.font = '700 16px "DejaVu Sans", sans-serif';
    g.textAlign = 'right';
    g.fillText(v, 472, y);
    g.textAlign = 'left';
    g.strokeStyle = '#ece9df';
    g.beginPath();
    g.moveTo(40, y + 20);
    g.lineTo(472, y + 20);
    g.stroke();
    y += 58;
  }

  // Verified terracotta seal
  g.strokeStyle = '#bd4c2b';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(412, 555, 42, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#bd4c2b';
  g.font = '700 16px "DejaVu Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText('PASS', 412, 553);
  g.font = '600 10px "DejaVu Sans", sans-serif';
  g.fillText('VERIFIED', 412, 571);

  g.textAlign = 'left';
  g.fillStyle = '#72736a';
  g.font = '600 14px "DejaVu Sans", sans-serif';
  g.fillText('RUGAO RUIXIN FOOD ADDITIVES', 40, 560);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftParticleTexture() {
  const [c, g] = makeCanvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,244,228,0.75)');
  grad.addColorStop(1, 'rgba(255,244,228,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
