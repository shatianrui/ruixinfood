import * as THREE from 'three';
import {
  DURATION,
  POSTER_TIME,
  CHAPTERS,
  clamp,
  easeOut,
  smoothstep,
} from './theme.js';
import { createWorld } from './scenes/buildWorld.js';
import { RUGAO_GEO } from './scenes/s6Network.js';
import { FilmAudio } from './audio.js';
import voManifest from './voManifest.json';

(() => {
  const canvas = document.getElementById('gl-canvas');
  const player = document.getElementById('player');
  const viewport = document.getElementById('viewport');
  const stage = document.getElementById('stage');
  const progressTop = document.getElementById('progress-top');
  const hudChapter = document.getElementById('hud-chapter');
  const hudBrandText = document.getElementById('hud-brand-text');
  const hudContent = document.getElementById('hud-content');
  const mapLabelsEl = document.getElementById('map-labels');
  const voCaption = document.getElementById('vo-caption');
  const voCaptionText = document.getElementById('vo-caption-text');

  const overlay = document.getElementById('overlay');
  const overlayText = document.getElementById('overlay-text');
  const playBtn = document.getElementById('play');
  const playIcon = document.getElementById('play-icon');
  const restartBtn = document.getElementById('restart');
  const scrub = document.getElementById('scrub');
  const timeEl = document.getElementById('time');
  const langBtn = document.getElementById('lang-btn');
  const soundBtn = document.getElementById('sound');
  const fsBtn = document.getElementById('fs');

  let lang = 'zh';
  try {
    const qp = new URLSearchParams(location.search).get('lang');
    if (qp === 'en' || qp === 'zh') lang = qp;
    else if (localStorage.getItem('ruixin-language') === 'en') lang = 'en';
  } catch (_) {}

  const li = () => (lang === 'zh' ? 0 : 1);

  const world = createWorld(canvas);
  const audio = new FilmAudio();
  audio.preload(lang);

  // Build chapter DOM panels once
  const panelEls = [];
  let ingCards = [];

  function buildHUD() {
    const idx = li();
    hudContent.innerHTML = '';
    panelEls.length = 0;
    ingCards = [];

    for (const ch of CHAPTERS) {
      const panel = document.createElement('div');
      panel.className = `panel ${ch.layout}`;

      let extra = '';
      if (ch.badges) {
        extra = `<div class="badges">${ch.badges
          .map((b) => `<span class="badge-item">${b[idx]}</span>`)
          .join('')}</div>`;
      } else if (ch.items) {
        extra = `<div class="ing-list">${ch.items
          .map(
            (it, k) =>
              `<div class="ing-card" data-ing="${k}"><small>${it.cat[idx]}</small><strong>${it.name[idx]}</strong><span>${it.spec}</span></div>`,
          )
          .join('')}</div>`;
      } else if (ch.cards) {
        extra = `<div class="app-grid">${ch.cards
          .map(
            (c) =>
              `<div class="app-card"><small>${c.idx}</small><strong>${c.name[idx]}</strong><p>${c.desc[idx]}</p></div>`,
          )
          .join('')}</div>`;
      } else if (ch.pillars) {
        extra = `<div class="pillar-list">${ch.pillars
          .map(
            (p) =>
              `<div class="pillar-row"><span>${p.num}</span><div><strong>${p.name[idx]}</strong><p>${p.desc[idx]}</p></div></div>`,
          )
          .join('')}</div>`;
      } else if (ch.facts) {
        extra = `<div class="fact-list">${ch.facts
          .map(
            (f) =>
              `<div class="fact-row"><strong>${f.key[idx]}</strong><span>${f.val[idx]}</span></div>`,
          )
          .join('')}</div>`;
      } else if (ch.id === 'contact') {
        extra = `
          <div class="contact-grid">
            <div class="contact-cell"><small>${idx === 0 ? '业务电话' : 'PHONE'}</small><strong>138 6276 1790</strong></div>
            <div class="contact-cell"><small>${idx === 0 ? '电子邮箱 / QQ' : 'EMAIL / QQ'}</small><strong>987488295@qq.com</strong></div>
            <div class="contact-cell"><small>${idx === 0 ? '公司地址' : 'ADDRESS'}</small><strong>${
              idx === 0
                ? '江苏省南通市如皋市长江镇三洞口居4组10号'
                : 'No. 10, Group 4, Sandongkou, Changjiang Town, Rugao'
            }</strong></div>
            <div class="contact-cell"><small>${idx === 0 ? '服务时间' : 'HOURS'}</small><strong>${
              idx === 0 ? '周一至周六 8:00—18:00' : 'Mon–Sat 8:00–18:00'
            }</strong></div>
          </div>
          <div class="contact-cta">ruixinfood.top · ${
            idx === 0 ? '规格书 · 样品 · 报价咨询 ↗' : 'Specs · Samples · Quotations ↗'
          }</div>
        `;
      }

      panel.innerHTML = `
        <div class="eyebrow">${ch.eyebrow[idx]}</div>
        <h2 class="title">${ch.title[idx]}</h2>
        <p class="subtitle">${ch.subtitle[idx]}</p>
        ${extra}
      `;
      hudContent.appendChild(panel);
      panelEls.push({ ch, el: panel });
    }
    ingCards = [...hudContent.querySelectorAll('.ing-card')];

    // Map city tags for S6
    mapLabelsEl.innerHTML = '';
    const rugaoEl = document.createElement('div');
    rugaoEl.className = 'map-tag rugao';
    rugaoEl.textContent = RUGAO_GEO.name[idx];
    mapLabelsEl.appendChild(rugaoEl);

    const cityTags = world.s6.cityAnchors.map((a) => {
      const el = document.createElement('div');
      el.className = 'map-tag';
      el.textContent = a.city.name[idx];
      mapLabelsEl.appendChild(el);
      return { ...a, el };
    });
    mapLabelsEl._rugaoEl = rugaoEl;
    mapLabelsEl._cityTags = cityTags;

    langBtn.textContent = idx === 0 ? 'EN' : '中文';
    hudBrandText.textContent = idx === 0 ? '睿鑫食品 · RUIXIN FOOD' : 'RUIXIN FOOD INGREDIENTS';
    overlayText.textContent =
      t >= DURATION
        ? idx === 0
          ? '重新播放 3D 影片'
          : 'Replay 3D Film'
        : idx === 0
          ? '播放 3D 品牌影片 · 中英配音 60s'
          : 'Play 3D Brand Film · Voiced 60s';
  }

  let t = 0;
  let playing = false;
  let lastTs = 0;
  let targetPx = 0;
  let targetPy = 0;
  let px = 0;
  let py = 0;
  const projVec = new THREE.Vector3();

  function renderFrame(renderTime) {
    world.renderAt(renderTime, px, py);

    progressTop.style.width = `${(renderTime / DURATION) * 100}%`;

    // Determine active chapter
    let active = CHAPTERS[0];
    for (const ch of CHAPTERS) {
      if (renderTime >= ch.start) active = ch;
    }
    const idx = li();
    stage.classList.toggle('dark', active.mode === 'dark');
    hudChapter.textContent = `${active.index} · ${active.label[idx]}`;

    // Update each editorial panel smoothly
    for (const { ch, el } of panelEls) {
      const fadeIn = easeOut(clamp((renderTime - ch.start) / 0.65));
      const fadeOut =
        ch.end >= DURATION ? 1 : 1 - smoothstep(ch.end - 0.55, ch.end, renderTime);
      const vis = fadeIn * fadeOut;

      if (vis <= 0.01) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      } else {
        el.style.visibility = 'visible';
        el.style.opacity = vis.toFixed(3);
        const yOff = (1 - fadeIn) * 24;
        if (ch.layout === 'center-bottom') {
          el.style.transform = `translate3d(-50%, ${yOff.toFixed(1)}px, 0)`;
        } else {
          el.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
        }
      }
    }

    // Highlight active ingredient card in S3
    const s3 = CHAPTERS[2];
    if (renderTime >= s3.start && renderTime <= s3.end) {
      s3.items.forEach((it, k) => {
        if (ingCards[k]) {
          ingCards[k].classList.toggle('active', renderTime >= it.t0 && renderTime < it.t1);
        }
      });
    }

    // Project 3D map city labels in S6
    const s6Vis = smoothstep(43.6, 44.3, renderTime) * (1 - smoothstep(50.8, 51.5, renderTime));
    if (s6Vis > 0.01) {
      mapLabelsEl.style.display = 'block';
      mapLabelsEl.style.opacity = s6Vis.toFixed(3);
      const [rx, ry] = world.projectToScreen(world.s6.rugaoAnchor, projVec);
      mapLabelsEl._rugaoEl.style.left = `${(rx + 18).toFixed(1)}px`;
      mapLabelsEl._rugaoEl.style.top = `${(ry - 14).toFixed(1)}px`;

      for (const ct of mapLabelsEl._cityTags) {
        const arrive = clamp((renderTime - (ct.t0 + 0.75)) / 0.4);
        if (arrive <= 0.01) {
          ct.el.style.opacity = '0';
          continue;
        }
        const [cx, cy] = world.projectToScreen(ct.obj, projVec);
        ct.el.style.opacity = arrive.toFixed(3);
        ct.el.style.left = `${(cx + ct.city.offset[0]).toFixed(1)}px`;
        ct.el.style.top = `${(cy + ct.city.offset[1]).toFixed(1)}px`;
      }
    } else {
      mapLabelsEl.style.display = 'none';
    }

    // Update synchronized cinema caption bar
    const cues = voManifest[lang] || [];
    let activeCue = null;
    for (const c of cues) {
      if (renderTime >= c.start - 0.15 && renderTime <= c.end + 0.35) {
        activeCue = c;
        break;
      }
    }
    if (activeCue && (playing || t > 0)) {
      voCaption.hidden = false;
      voCaption.classList.toggle('playing', playing && audio.enabled);
      if (voCaptionText.textContent !== activeCue.text) {
        voCaptionText.textContent = activeCue.text;
      }
    } else {
      voCaption.hidden = true;
      voCaption.classList.remove('playing');
    }
  }

  const fmt = (s) => (s >= 60 ? '01:00' : `00:${String(Math.floor(s)).padStart(2, '0')}`);

  function syncUI() {
    scrub.value = t.toFixed(2);
    timeEl.textContent = `${fmt(t)} / 01:00`;
    playIcon.innerHTML = playing
      ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'
      : '<path d="M7 4.5v15l13-7.5z"/>';
    playBtn.setAttribute('aria-label', playing ? '暂停' : '播放');
  }

  let needsRender = true;
  function tick(ts) {
    const dt = lastTs ? Math.min(0.08, (ts - lastTs) / 1000) : 0;
    lastTs = ts;

    // Smooth parallax damping even when paused on poster frame
    const dpx = targetPx - px;
    const dpy = targetPy - py;
    if (Math.abs(dpx) > 0.0008 || Math.abs(dpy) > 0.0008) {
      px += dpx * 0.14;
      py += dpy * 0.14;
      needsRender = true;
    }

    if (playing) {
      t += dt;
      if (t >= DURATION) {
        t = DURATION;
        playing = false;
        overlayText.textContent = lang === 'zh' ? '重新播放 3D 影片' : 'Replay 3D Film';
        overlay.hidden = false;
      }
      audio.update(t, playing);
      syncUI();
      needsRender = true;
    }

    if (needsRender) {
      needsRender = false;
      renderFrame(playing || t > 0 ? t : POSTER_TIME);
    }
    requestAnimationFrame(tick);
  }

  function play() {
    if (t >= DURATION) t = 0;
    playing = true;
    audio.start(t, lang);
    overlay.hidden = true;
    lastTs = performance.now();
    syncUI();
  }

  function pause() {
    playing = false;
    audio.silence();
    syncUI();
    renderFrame(playing || t > 0 ? t : POSTER_TIME);
  }

  playBtn.onclick = () => (playing ? pause() : play());
  overlay.onclick = () => {
    if (t >= DURATION) t = 0;
    play();
  };
  restartBtn.onclick = () => {
    t = 0;
    audio.lastChapter = -1;
    play();
  };
  scrub.oninput = () => {
    t = parseFloat(scrub.value);
    overlay.hidden = true;
    audio.seek(t);
    syncUI();
    renderFrame(t);
  };
  langBtn.onclick = () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    audio.setLanguage(lang, t, playing);
    buildHUD();
    renderFrame(playing || t > 0 ? t : POSTER_TIME);
  };
  soundBtn.onclick = () => {
    audio.setEnabled(!audio.enabled, t, playing);
    soundBtn.classList.toggle('on', audio.enabled);
    renderFrame(playing || t > 0 ? t : POSTER_TIME);
  };
  fsBtn.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
  };

  viewport.addEventListener('pointermove', (e) => {
    const r = viewport.getBoundingClientRect();
    targetPx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    targetPy = -((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  viewport.addEventListener('pointerleave', () => {
    targetPx = 0;
    targetPy = 0;
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      playing ? pause() : play();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) pause();
  });

  // Live language sync from parent page & storage
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'ruixin-lang' && (e.data.lang === 'zh' || e.data.lang === 'en')) {
      lang = e.data.lang;
      audio.setLanguage(lang, t, playing);
      buildHUD();
      renderFrame(playing || t > 0 ? t : POSTER_TIME);
    }
  });
  window.addEventListener('storage', (e) => {
    if (e.key === 'ruixin-language' && (e.newValue === 'zh' || e.newValue === 'en')) {
      lang = e.newValue;
      audio.setLanguage(lang, t, playing);
      buildHUD();
      renderFrame(playing || t > 0 ? t : POSTER_TIME);
    }
  });

  function fit() {
    const w = viewport.clientWidth || 1280;
    const h = viewport.clientHeight || 720;
    const s = Math.min(w / 1920, h / 1080);
    stage.style.transform = `translate(${((w - 1920 * s) / 2).toFixed(2)}px,${((h - 1080 * s) / 2).toFixed(2)}px) scale(${s})`;
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    world.resize(w, h, pr);
    renderFrame(playing || t > 0 ? t : POSTER_TIME);
  }

  // Expose debug handle for deterministic QA verification
  window.__ruixinFilm = {
    world,
    seek(sec) {
      t = clamp(sec, 0, DURATION);
      playing = false;
      overlay.hidden = true;
      syncUI();
      renderFrame(t);
    },
    getInfo() {
      return {
        t,
        playing,
        triangles: world.renderer.info.render.triangles,
        calls: world.renderer.info.render.calls,
        audio: audio.getAudioState(),
      };
    },
    sampleAudioRms(langKey, startSec, endSec) {
      return audio.sampleAudioRms(langKey, startSec, endSec);
    },
  };

  buildHUD();
  new ResizeObserver(fit).observe(viewport);
  document.addEventListener('fullscreenchange', fit);
  fit();
  syncUI();
  requestAnimationFrame(tick);
})();
