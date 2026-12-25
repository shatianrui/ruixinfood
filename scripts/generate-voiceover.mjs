import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { EdgeTTS as NodeEdgeTTS } from 'node-edge-tts';
import { EdgeTTS as FallbackEdgeTTS } from '@andresaya/edge-tts';
import ffmpegPath from 'ffmpeg-static';

const execFileAsync = promisify(execFile);

const WORK_DIR = path.resolve('.tmp-vo');
const OUT_AUDIO_DIR = path.resolve('dist/film/audio');
const MANIFEST_PATH = path.resolve('src/film/voManifest.json');

const VOICES = {
  zh: { voice: 'zh-CN-XiaoxiaoNeural', lang: 'zh-CN' },
  en: { voice: 'en-US-AvaMultilingualNeural', lang: 'en-US' },
};

const CUES = [
  {
    chapter: 1,
    cueStart: 0.55,
    windowEnd: 7.2,
    zh: '睿鑫食品。从一份纯净配料出发，陪伴每一份好味道发生。',
    en: 'Ruixin Food. From a single pure ingredient, bringing everyday goodness to life.',
  },
  {
    chapter: 2,
    cueStart: 7.85,
    windowEnd: 14.2,
    zh: '用心甄选食品级原料，让产品、规格与稳定供货清晰对接。',
    en: 'We select food-grade ingredients with care, connecting quality specs with reliable supply.',
  },
  {
    chapter: 3,
    cueStart: 14.85,
    windowEnd: 25.2,
    zh: '聚焦防腐保鲜、品质改良、植物蛋白与天然风味；山梨酸钾、丙酸钙、磷酸盐、大豆分离蛋白与脱水香葱等六款精选配料齐备。',
    en: 'Across preservation, quality improvement, plant protein, and natural flavor — six signature ingredients, from potassium sorbate and phosphates to soy protein and dehydrated scallion.',
  },
  {
    chapter: 4,
    cueStart: 25.85,
    windowEnd: 35.2,
    zh: '融入日常饮食：从松软烘焙、顺滑乳品，到清爽饮料与风味方便食品，为多元配方提供稳妥支持。',
    en: 'Part of everyday food — supporting freshness, texture, and flavor across bakery, dairy, beverages, meat products, and convenience foods.',
  },
  {
    chapter: 5,
    cueStart: 35.85,
    windowEnd: 43.2,
    zh: '配料供应，每一步都认真。规格书、检测报告、样品报价与仓储物流一站协同。',
    en: 'Care at every step — clear COA documentation, tailored samples, warehousing, and ongoing supply support.',
  },
  {
    chapter: 6,
    cueStart: 43.85,
    windowEnd: 51.2,
    zh: '立足江苏如皋，依托长三角仓储物流网络，高效发运，服务全国客户。',
    en: 'Rooted in Rugao, Jiangsu in the Yangtze River Delta, we deliver efficiently to partners across China.',
  },
  {
    chapter: 7,
    cueStart: 51.85,
    windowEnd: 59.4,
    zh: '每一份用心，都有好滋味。欢迎联系睿鑫食品，开启您的下一份好产品。',
    en: 'A little care, a world of flavor. Contact Ruixin Food today — your next great product starts here.',
  },
];

async function runFfmpeg(args) {
  try {
    return await execFileAsync(ffmpegPath, ['-y', ...args], { maxBuffer: 10 * 1024 * 1024 });
  } catch (err) {
    throw new Error(`ffmpeg failed (${args.join(' ')}): ${err.stderr || err.message}`);
  }
}

async function probeDuration(filePath) {
  try {
    await execFileAsync(ffmpegPath, ['-i', filePath]);
  } catch (err) {
    const m = String(err.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) {
      return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    }
  }
  throw new Error(`Could not determine duration for ${filePath}`);
}

async function synthesizeRaw(langKey, text, rate, outPath) {
  const cfg = VOICES[langKey];
  try {
    const tts = new NodeEdgeTTS({
      voice: cfg.voice,
      lang: cfg.lang,
      outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
      saveSubtitles: false,
      rate: rate || 'default',
      timeout: 20000,
    });
    await tts.ttsPromise(text, outPath);
    const stat = await fs.stat(outPath);
    if (stat.size > 1000) return;
  } catch (primaryErr) {
    console.warn(`Primary TTS failed for [${langKey}] (${primaryErr.message}), trying fallback...`);
  }

  const fb = new FallbackEdgeTTS();
  const baseNoExt = outPath.replace(/\.mp3$/i, '');
  await fb.synthesize(text, cfg.voice, rate && rate !== 'default' ? { rate } : {});
  await fb.toFile(baseNoExt);
  const stat = await fs.stat(outPath);
  if (stat.size <= 1000) {
    throw new Error(`Fallback TTS produced empty file for [${langKey}]: ${text}`);
  }
}

async function masterClip(rawPath, wavPath, tempo = 1.0) {
  const tempTrimmed = wavPath.replace(/\.wav$/, '.trim.wav');
  const tempoFilter = tempo !== 1.0 ? `,atempo=${tempo.toFixed(3)}` : '';
  await runFfmpeg([
    '-i', rawPath,
    '-af', `silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11${tempoFilter}`,
    '-ar', '44100',
    '-ac', '1',
    '-c:a', 'pcm_s16le',
    tempTrimmed,
  ]);
  const dur = await probeDuration(tempTrimmed);
  const fadeStart = Math.max(0, dur - 0.08).toFixed(3);
  await runFfmpeg([
    '-i', tempTrimmed,
    '-af', `afade=t=out:st=${fadeStart}:d=0.08`,
    '-ar', '44100',
    '-ac', '1',
    '-c:a', 'pcm_s16le',
    wavPath,
  ]);
  await fs.rm(tempTrimmed, { force: true });
  return dur;
}

async function buildLanguageTrack(langKey) {
  const rates = ['default', '+8%', '+15%'];
  const clips = [];

  for (const cue of CUES) {
    const budget = cue.windowEnd - cue.cueStart;
    const text = cue[langKey];
    const rawPath = path.join(WORK_DIR, `${langKey}-c${cue.chapter}.mp3`);
    const wavPath = path.join(WORK_DIR, `${langKey}-c${cue.chapter}.wav`);

    let dur = 0;
    let fitted = false;
    for (const rate of rates) {
      await synthesizeRaw(langKey, text, rate, rawPath);
      dur = await masterClip(rawPath, wavPath, 1.0);
      if (dur <= budget) {
        fitted = true;
        console.log(`[${langKey}] C${cue.chapter} rate=${rate} dur=${dur.toFixed(2)}s <= budget=${budget.toFixed(2)}s`);
        break;
      }
      console.log(`[${langKey}] C${cue.chapter} rate=${rate} dur=${dur.toFixed(2)}s > budget=${budget.toFixed(2)}s, retrying faster...`);
    }

    if (!fitted) {
      const neededTempo = Math.min(1.16, dur / budget + 0.01);
      dur = await masterClip(rawPath, wavPath, neededTempo);
      console.log(`[${langKey}] C${cue.chapter} tempo=${neededTempo.toFixed(3)} dur=${dur.toFixed(2)}s <= budget=${budget.toFixed(2)}s`);
    }

    if (cue.cueStart + dur > cue.windowEnd + 0.05) {
      throw new Error(`[${langKey}] C${cue.chapter} exceeds windowEnd: ${(cue.cueStart + dur).toFixed(2)} > ${cue.windowEnd}`);
    }

    clips.push({
      chapter: cue.chapter,
      start: Number(cue.cueStart.toFixed(3)),
      end: Number((cue.cueStart + dur).toFixed(3)),
      text,
      wavPath,
    });
  }

  // Mix 60.0s silent bed + 7 delayed chapter WAVs with normalize=0
  const outMp3 = path.join(OUT_AUDIO_DIR, `vo-${langKey}.mp3`);
  const inputs = ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono:d=60'];
  const filterParts = [];
  const mixRefs = ['[0:a]'];

  clips.forEach((c, idx) => {
    inputs.push('-i', c.wavPath);
    const delayMs = Math.round(c.start * 1000);
    filterParts.push(`[${idx + 1}:a]adelay=${delayMs}|${delayMs}[d${idx}]`);
    mixRefs.push(`[d${idx}]`);
  });

  const filterComplex = `${filterParts.join(';')};${mixRefs.join('')}amix=inputs=${clips.length + 1}:duration=first:dropout_transition=0:normalize=0[out]`;

  await runFfmpeg([
    ...inputs,
    '-filter_complex', filterComplex,
    '-map', '[out]',
    '-t', '60',
    '-ar', '44100',
    '-ac', '1',
    '-b:a', '96k',
    outMp3,
  ]);

  const masterDur = await probeDuration(outMp3);
  const stat = await fs.stat(outMp3);
  console.log(`Master [${langKey}] written: ${outMp3} (${(stat.size / 1024).toFixed(1)} KB, ${masterDur.toFixed(2)}s)`);

  return clips.map(({ chapter, start, end, text }) => ({ chapter, start, end, text }));
}

async function main() {
  await fs.mkdir(WORK_DIR, { recursive: true });
  await fs.mkdir(OUT_AUDIO_DIR, { recursive: true });

  const manifest = {
    zh: await buildLanguageTrack('zh'),
    en: await buildLanguageTrack('en'),
  };

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  await fs.rm(WORK_DIR, { recursive: true, force: true });
  console.log('Voiceover manifest saved to:', MANIFEST_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
