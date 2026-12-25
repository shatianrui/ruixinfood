import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('.tmp-verify');
const TARGET_URL = process.env.FILM_URL || 'https://ruixinfood.top/film/';
const SITE_URL = process.env.SITE_URL || 'https://ruixinfood.top/#film';
const FONT_CSS_PATH = path.resolve('node_modules/@fontsource/noto-sans-sc/400.css');
const FONT_CSS_500_PATH = path.resolve('node_modules/@fontsource/noto-sans-sc/500.css');
const FONT_CSS_700_PATH = path.resolve('node_modules/@fontsource/noto-sans-sc/700.css');

async function injectChineseFonts(page) {
  for (const cssPath of [FONT_CSS_PATH, FONT_CSS_500_PATH, FONT_CSS_700_PATH]) {
    const dir = path.dirname(cssPath);
    let css = await fs.readFile(cssPath, 'utf8');
    const matches = [...css.matchAll(/url\(\.\/(files\/[^)]+\.woff2)\)/g)];
    for (const m of matches) {
      const filePath = path.join(dir, m[1]);
      const buf = await fs.readFile(filePath);
      css = css.replace(m[0], `url(data:font/woff2;base64,${buf.toString('base64')})`);
    }
    await page.addStyleTag({ content: css });
  }
  await page.evaluate(() => document.fonts.ready);
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const manifest = JSON.parse(await fs.readFile('src/film/voManifest.json', 'utf8'));

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await injectChineseFonts(page);

  await page.waitForFunction(() => {
    const info = window.__ruixinFilm?.getInfo();
    return info?.audio?.hasZhBuffer && info?.audio?.hasEnBuffer;
  }, { timeout: 15000 });

  const initialInfo = await page.evaluate(() => window.__ruixinFilm.getInfo());
  if (initialInfo.triangles < 1000) {
    throw new Error(`Expected WebGL triangles > 1000, got ${initialInfo.triangles}`);
  }
  if (initialInfo.audio.zhDuration < 59 || initialInfo.audio.enDuration < 59) {
    throw new Error(`Expected ~60s audio durations, got ${JSON.stringify(initialInfo.audio)}`);
  }

  for (const langKey of ['zh', 'en']) {
    for (const cue of manifest[langKey]) {
      const rms = await page.evaluate(
        ({ l, s, e }) => window.__ruixinFilm.sampleAudioRms(l, s, e),
        { l: langKey, s: cue.start + 0.2, e: cue.end - 0.2 },
      );
      if (rms === null || rms <= 0.02) {
        throw new Error(`Low or null RMS for ${langKey} C${cue.chapter}: ${rms}`);
      }
    }
    const tailSilenceRms = await page.evaluate(
      (l) => window.__ruixinFilm.sampleAudioRms(l, 59.0, 59.8),
      langKey,
    );
    if (tailSilenceRms >= 0.001) {
      throw new Error(`Expected tail silence for ${langKey}, got RMS=${tailSilenceRms}`);
    }
  }

  await page.click('#overlay');
  await page.waitForTimeout(700);
  const playingZh = await page.evaluate(() => window.__ruixinFilm.getInfo());
  if (!playingZh.playing || !playingZh.audio.voPlaying || playingZh.audio.lang !== 'zh') {
    throw new Error(`Expected active ZH voiceover playback, got ${JSON.stringify(playingZh)}`);
  }

  await page.click('#lang-btn');
  await page.waitForTimeout(300);
  const playingEn = await page.evaluate(() => window.__ruixinFilm.getInfo());
  if (!playingEn.playing || !playingEn.audio.voPlaying || playingEn.audio.lang !== 'en') {
    throw new Error(`Expected active EN voiceover after switch, got ${JSON.stringify(playingEn)}`);
  }

  await page.click('#lang-btn');
  await page.click('#play');

  const checkpoints = [
    ['s1-poster', 4.2],
    ['s2-promise', 10.5],
    ['s4-applications', 30.0],
    ['s7-contact', 56.0],
  ];
  for (const [name, sec] of checkpoints) {
    await page.evaluate((t) => {
      const scrub = document.getElementById('scrub');
      scrub.value = String(t);
      scrub.dispatchEvent(new Event('input', { bubbles: true }));
    }, sec);
    await page.waitForTimeout(150);
    const box = await page.locator('#player').boundingBox();
    await page.screenshot({ path: path.join(OUT_DIR, `verify-${name}.png`), clip: box });
  }

  await page.goto(SITE_URL, { waitUntil: 'networkidle' });
  await injectChineseFonts(page);
  const frameEl = page.frameLocator('#film iframe');
  await page.waitForTimeout(400);
  await page.click('#language');
  await page.waitForTimeout(400);
  const iframeLang = await frameEl.locator('#hud-brand-text').textContent();
  console.log('Iframe brand text after parent EN toggle:', iframeLang);

  await browser.close();

  if (errors.length) {
    throw new Error(`Browser errors detected:\n${errors.join('\n')}`);
  }
  console.log('All audio, sync, and visual QA checks passed with 0 errors.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
