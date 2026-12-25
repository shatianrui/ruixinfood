import voManifest from './voManifest.json';

const CHORDS = [
  [57, 64, 69, 73, 76], // Aadd9 (S1 Origin)
  [55, 62, 67, 71, 74], // Gmaj9 (S2 Promise)
  [57, 64, 69, 73, 76], // Aadd9 (S3 Ingredients)
  [53, 60, 65, 69, 72], // Fmaj7 (S4 Applications)
  [50, 57, 62, 66, 69], // Dmaj7 (S5 Service)
  [52, 59, 64, 68, 71], // Emaj7 (S6 Network)
  [57, 64, 69, 73, 76], // Aadd9 (S7 Contact)
];

const SCENE_T = [0, 7.5, 14.5, 25.5, 35.5, 43.5, 51.5];
const AUDIO_URLS = {
  zh: 'audio/vo-zh.mp3?v=20261212',
  en: 'audio/vo-en.mp3?v=20261212',
};

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class FilmAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.voGain = null;
    this.voSource = null;
    this.oscs = [];
    this.enabled = true;
    this.lang = 'zh';
    this.playing = false;
    this.latestT = 0;
    this.lastChapter = -1;
    this.lastPulseBeat = -1;
    this.buffers = { zh: null, en: null };
    this.loading = { zh: null, en: null };
    this.voStartedAtCtx = 0;
    this.voStartedAtT = 0;
  }

  preload(primaryLang = 'zh') {
    this.lang = primaryLang === 'en' ? 'en' : 'zh';
    const secondary = this.lang === 'zh' ? 'en' : 'zh';
    this.loadTrack(this.lang).then(() => this.loadTrack(secondary));
  }

  async loadTrack(langKey) {
    if (this.buffers[langKey]) return this.buffers[langKey];
    if (this.loading[langKey]) return this.loading[langKey];

    this.loading[langKey] = (async () => {
      try {
        const res = await fetch(AUDIO_URLS[langKey]);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arrayBuf = await res.arrayBuffer();
        const decodeCtx = this.ctx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
        const decoded = await decodeCtx.decodeAudioData(arrayBuf);
        this.buffers[langKey] = decoded;

        // If user already started playing in this language while loading, attach voice immediately
        if (this.playing && this.enabled && this.lang === langKey && !this.voSource) {
          this.startVoice(this.latestT, langKey);
        }
        return decoded;
      } catch (_) {
        return null;
      }
    })();

    return this.loading[langKey];
  }

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      // BGM Bus (warm filtered pad + subtle stereo space)
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.7;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.22;
      delay.connect(fb);
      fb.connect(delay);

      this.master.connect(filter);
      filter.connect(this.ctx.destination);
      filter.connect(delay);
      delay.connect(this.ctx.destination);

      for (let i = 0; i < 5; i++) {
        const osc = this.ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : i < 3 ? 'triangle' : 'sine';
        const g = this.ctx.createGain();
        g.gain.value = i === 0 ? 0.34 : i < 3 ? 0.14 : 0.08;
        osc.frequency.value = midiToHz(CHORDS[0][i] - (i === 0 ? 12 : 0));
        osc.connect(g);
        g.connect(this.master);
        osc.start();
        this.oscs.push(osc);
      }

      // Voiceover Bus (dry, crystal clear, directly to destination)
      this.voGain = this.ctx.createGain();
      this.voGain.gain.value = this.enabled ? 0.95 : 0;
      this.voGain.connect(this.ctx.destination);
    } catch (_) {
      this.ctx = null;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  stopVoice() {
    if (this.voSource) {
      try {
        this.voSource.stop();
      } catch (_) {}
      try {
        this.voSource.disconnect();
      } catch (_) {}
      this.voSource = null;
    }
  }

  startVoice(t, langKey = this.lang) {
    this.stopVoice();
    this.lang = langKey === 'en' ? 'en' : 'zh';
    this.latestT = t;
    if (!this.ctx || !this.voGain || !this.playing || !this.enabled || t >= 60) return;

    const buf = this.buffers[this.lang];
    if (!buf) {
      this.loadTrack(this.lang);
      return;
    }

    const offset = Math.max(0, Math.min(buf.duration - 0.05, t));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.voGain);
    src.onended = () => {
      if (this.voSource === src) {
        this.voSource = null;
      }
    };
    this.voGain.gain.setTargetAtTime(0.95, this.ctx.currentTime, 0.02);
    src.start(0, offset);
    this.voSource = src;
    this.voStartedAtCtx = this.ctx.currentTime;
    this.voStartedAtT = offset;
  }

  start(t, langKey = this.lang) {
    this.playing = true;
    this.lang = langKey === 'en' ? 'en' : 'zh';
    this.latestT = t;
    this.init();
    this.resume();
    this.startVoice(t, this.lang);
  }

  seek(t) {
    this.latestT = t;
    if (this.playing && this.enabled) {
      this.startVoice(t, this.lang);
    } else {
      this.stopVoice();
    }
  }

  setLanguage(langKey, t, playing) {
    this.lang = langKey === 'en' ? 'en' : 'zh';
    this.playing = playing;
    this.latestT = t;
    if (playing && this.enabled) {
      this.startVoice(t, this.lang);
    } else {
      this.stopVoice();
      this.loadTrack(this.lang);
    }
  }

  setEnabled(next, t = this.latestT, playing = this.playing) {
    this.enabled = next;
    this.playing = playing;
    this.latestT = t;
    this.init();
    this.resume();
    if (this.voGain && this.ctx) {
      this.voGain.gain.setTargetAtTime(next ? 0.95 : 0, this.ctx.currentTime, 0.03);
    }
    if (next && playing) {
      this.startVoice(t, this.lang);
    } else {
      this.stopVoice();
      if (!next) this.silence();
    }
  }

  playPluck(midiNote) {
    if (!this.ctx || !this.enabled || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToHz(midiNote + 12), now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.026, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.4);
  }

  isCueActive(t, langKey = this.lang) {
    const cues = voManifest[langKey] || [];
    for (const c of cues) {
      if (t >= c.start - 0.1 && t <= c.end + 0.15) return true;
    }
    return false;
  }

  update(t, playing) {
    this.playing = playing;
    this.latestT = t;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;

    let ch = 0;
    for (let i = 0; i < SCENE_T.length; i++) {
      if (t >= SCENE_T[i]) ch = i;
    }

    if (ch !== this.lastChapter) {
      this.lastChapter = ch;
      CHORDS[ch].forEach((m, i) => {
        this.oscs[i].frequency.setTargetAtTime(
          midiToHz(m - (i === 0 ? 12 : 0)),
          now,
          0.42,
        );
      });
      if (playing && this.enabled) {
        this.playPluck(CHORDS[ch][3]);
      }
    }

    const beat = Math.floor(t / 2.5);
    if (playing && this.enabled && beat !== this.lastPulseBeat && t < 56.5) {
      this.lastPulseBeat = beat;
      const chord = CHORDS[ch];
      this.playPluck(chord[1 + (beat % (chord.length - 1))]);
    }

    // Sidechain ducking: duck BGM from 0.072 down to 0.032 whenever narrator speaks
    const voSpeaking = Boolean(this.buffers[this.lang]) && this.isCueActive(t, this.lang);
    const baseBgm = voSpeaking ? 0.032 : 0.072;
    const fadeOut = t > 56.5 ? Math.max(0, (60 - t) / 3.5) : 1;
    const target = playing && this.enabled ? baseBgm * fadeOut : 0;
    this.master.gain.setTargetAtTime(target, now, 0.18);
  }

  silence() {
    this.playing = false;
    this.stopVoice();
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
  }

  getAudioState() {
    return {
      hasZhBuffer: Boolean(this.buffers.zh),
      hasEnBuffer: Boolean(this.buffers.en),
      zhDuration: this.buffers.zh ? Number(this.buffers.zh.duration.toFixed(2)) : 0,
      enDuration: this.buffers.en ? Number(this.buffers.en.duration.toFixed(2)) : 0,
      voPlaying: Boolean(this.voSource),
      lang: this.lang,
      enabled: this.enabled,
    };
  }

  sampleAudioRms(langKey, startSec, endSec) {
    const buf = this.buffers[langKey];
    if (!buf) return null;
    const sr = buf.sampleRate;
    const data = buf.getChannelData(0);
    const i0 = Math.max(0, Math.floor(startSec * sr));
    const i1 = Math.min(data.length, Math.floor(endSec * sr));
    if (i1 <= i0) return 0;
    let sumSq = 0;
    for (let i = i0; i < i1; i++) {
      sumSq += data[i] * data[i];
    }
    return Math.sqrt(sumSq / (i1 - i0));
  }
}
