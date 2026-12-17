/* ============================================================
   JASPER NAUS — PORTFOLIO 2026 (v2)
   js/main.js

   Je hoeft hier meestal niets aan te passen: projecten en
   typefaces komen uit /content. Wil je iets aan/uit zetten,
   kijk dan bij SETTINGS hieronder.

   Inhoud
   01  Settings
   02  Hulpfuncties
   03  Fonts uit content/typefaces.js laden
   04  Project (beelden, bijschrift, wisselen)
   05  Kolommen bouwen
   06  Desktop: soepel oneindig scrollen per kolom
   07  Mobiel: één kolom, native scroll
   08  Klikken / swipen / trackpad door beelden
   09  Cursor
   10  Info-overlay en panels
   11  Intro
   12  Klokje, tab-titel, idle drift
   ============================================================ */

(() => {
'use strict';


/* ---------- 01 SETTINGS ---------- */
const SETTINGS = {
  intro:        true,     // korte intro bij het eerste bezoek per sessie
  idleDrift:    true,     // na een tijdje niks doen drijven de kolommen tegen elkaar in
  idleAfter:    9000,     // ms stilstand voordat idle drift begint
  driftSpeed:   0.035,    // px per ms
  stepDuration: 1050,     // ms dat één project-overgang duurt (hoger = rustiger, zwaarder)
  stepThreshold: 45,      // hoeveel px scroll nodig is voordat hij doorgaat naar het volgende project
  follow:       0.45,     // hoe sterk de kolom je vinger volgt voordat hij doorgaat (0 = niet)
  gestureGap:   180,      // ms stilte = de scrollbeweging is klaar (1 beweging = 1 project)
  awayTitle:    '',       // tekst in het tabblad als je weg bent ('' = uit, je naam blijft staan)
  timeZone:     'Europe/Amsterdam',
  mobileBreakpoint: 768,
};


/* ---------- 02 HULPFUNCTIES ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const mod = (a, b) => ((a % b) + b) % b;
const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const isVideo = src => /\.(mp4|webm|mov|m4v)$/i.test(src);

const root = document.documentElement;
const isMobile = window.innerWidth <= SETTINGS.mobileBreakpoint;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches && !isMobile;

const PROJECTS   = window.PROJECTS   || [];
const TYPEFACES  = window.TYPEFACES  || [];

if (finePointer) root.classList.add('has-cursor');

// Gedeeld met js/typetester.js
const JN = window.JN = { cursor: null };


/* ---------- 03 FONTS ---------- */
// Elke stijl van elke typeface krijgt een eigen font-family naam.
// Die naam wordt op het style-object gezet (style.family) zodat
// de type tester en het woordmerk hem kunnen gebruiken.
(() => {
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let css = '';
  TYPEFACES.forEach(tf => {
    tf.id = tf.id || slug(tf.name);
    tf.styles.forEach((style, i) => {
      style.family = `jn-${tf.id}-${i}`;
      const ext = style.file.split('.').pop().toLowerCase();
      const format = { otf: 'opentype', ttf: 'truetype', woff: 'woff', woff2: 'woff2' }[ext] || 'opentype';
      css += `@font-face{font-family:"${style.family}";src:url("${encodeURI(style.file)}") format("${format}");font-display:swap;}\n`;
    });
  });
  const tag = document.createElement('style');
  tag.textContent = css;
  document.head.appendChild(tag);
})();

// Fonts voor de intro (zonder typefaces met wordmark: false).
// Elke stijl doet mee; bij een typeface met "twist" (Twist Sans) doen
// zowel de gewone als de getwiste glyphs mee.
const WORDMARK_FONTS = TYPEFACES
  .filter(tf => tf.wordmark !== false)
  .flatMap(tf => tf.styles.flatMap(s => {
    if (!tf.twist) return [{ family: s.family, features: '' }];
    const set = on => tf.twist.features.map(tag => `"${tag}" ${on ? 1 : 0}`).join(', ');
    return [{ family: s.family, features: set(false) }, { family: s.family, features: set(true) }];
  }));

// Eén letter in een willekeurige font uit de intro-lijst zetten (of terug naar normaal)
function setIntroFont(span, font) {
  span.style.fontFamily = font ? `"${font.family}"` : '';
  span.style.fontFeatureSettings = font ? font.features : '';
}


/* ---------- 04 PROJECT ---------- */
const projectByEl = new WeakMap();

class Project {
  constructor(data, number) {
    this.data    = data;
    this.number  = number;
    this.index   = 0;
    this.visible = false;
    this.active  = false;

    const el = this.el = document.createElement('article');
    el.className = 'project';
    el.setAttribute('aria-label', data.title);
    projectByEl.set(el, this);

    // Beelden
    this.media = (data.media || []).map((src, i) => {
      const m = isVideo(src) ? document.createElement('video') : document.createElement('img');
      m.className = 'media' + (i === 0 ? ' is-current' : '');
      m.dataset.src = src;
      if (m.tagName === 'VIDEO') {
        m.muted = true;
        m.loop = true;
        m.playsInline = true;
        m.setAttribute('playsinline', '');
        m.preload = 'none';
      } else {
        m.alt = data.alt || data.title;
        m.decoding = 'async';
        m.draggable = false;
      }
      el.appendChild(m);
      return m;
    });

    // Bijschrift
    const caption = document.createElement('div');
    caption.className = 'caption';

    const titleChars = Array.from(data.title)
      .map((ch, i) => `<span class="ch" style="--i:${i}">${ch === ' ' ? ' ' : escapeHTML(ch)}</span>`)
      .join('');

    const meta = (data.tags || []).join(', ');

    caption.innerHTML = `
      <div class="caption-text">
        <div class="caption-title"><span>${titleChars}</span></div>
        ${meta ? `<div class="caption-meta">${escapeHTML(meta)}</div>` : ''}
        ${data.description ? `<div class="caption-desc"><div><p>${data.description}</p></div></div>` : ''}
      </div>`;


    el.appendChild(caption);
  }

  load(m) {
    if (!m || m.src || !m.dataset.src) return;
    if (m.tagName === 'VIDEO') m.preload = 'auto';
    m.src = m.dataset.src;
    // beeld alvast decoderen, zodat het niet halverwege een scroll "binnenploft"
    if (m.tagName === 'IMG' && m.decode) m.decode().catch(() => {});
  }

  // Eerste beeld laden; bij 'all' ook de rest (voor soepel doorklikken)
  preload(all = false) {
    this.load(this.media[this.index]);
    if (all) this.media.forEach(m => { if (m.tagName === 'IMG') this.load(m); });
  }

  step(dir) {
    if (this.media.length < 2) return;
    this.show(mod(this.index + dir, this.media.length), dir);
  }

  show(i, dir = 1) {
    if (i === this.index) return;
    const prev = this.media[this.index];
    const next = this.media[i];
    this.load(next);

    this.media.forEach(m => {
      if (m !== prev && m !== next) m.classList.remove('is-current', 'is-leaving', 'is-entering', 'from-left');
    });

    prev.classList.remove('is-current', 'is-entering', 'from-left');
    prev.classList.add('is-leaving');

    next.classList.remove('is-leaving', 'is-entering', 'from-left');
    void next.offsetWidth; // herstart de animatie
    next.classList.add('is-current', 'is-entering');
    if (dir < 0) next.classList.add('from-left');

    const done = () => {
      next.classList.remove('is-entering', 'from-left');
      prev.classList.remove('is-leaving');
    };
    next.addEventListener('animationend', done, { once: true });
    if (reducedMotion) done();

    this.index = i;
    this.updatePlayback();
    if (JN.cursor) JN.cursor.refresh();
  }

  setVisible(v) {
    if (v === this.visible) return;
    this.visible = v;
    if (v) this.preload();
    this.updatePlayback();
  }

  setActive(a) {
    if (a === this.active) return;
    this.active = a;
    this.el.classList.toggle('is-active', a);
    if (a) this.preload(true);
  }

  updatePlayback() {
    this.media.forEach((m, i) => {
      if (m.tagName !== 'VIDEO') return;
      if (this.visible && i === this.index) {
        this.load(m);
        const p = m.play();
        if (p && p.catch) p.catch(() => {});
      } else if (!m.paused) {
        m.pause();
      }
    });
  }
}

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}


/* ---------- 05 KOLOMMEN BOUWEN ---------- */
const colLeftEl  = $('#columnLeft');
const colRightEl = $('#columnRight');

const allProjects = PROJECTS.map((data, i) => new Project(data, i + 1));
const leftProjects  = allProjects.filter(p => p.data.column !== 'right');
const rightProjects = allProjects.filter(p => p.data.column === 'right');


/* ---------- 06 DESKTOP: SOEPEL ONEINDIG SCROLLEN ---------- */
// Elke kolom is een "band" die eindeloos rondloopt.
// Eén scrollbeweging = één project. Tijdens het scrollen volgt de kolom
// je vinger een klein stukje (zodat het voelt alsof je eraan trekt);
// is de beweging groot genoeg, dan glijdt hij in één rustige, vaste
// beweging naar het volgende project. Kleine bewegingen veren terug.

// Rustig op gang, rustig tot stilstand
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

class Column {
  constructor(el, projects) {
    this.el = el;
    this.items = projects;
    this.n = projects.length;
    this.pos  = 0;          // positie van de band (zonder het "trekken")
    this.base = 0;          // het project waar hij naartoe gaat (veelvoud van H)
    this.drag = 0;          // hoe ver je er nu aan trekt
    this.dragTarget = 0;
    this.anim = null;
    this.activeIdx = -1;
    projects.forEach(p => el.appendChild(p.el));
    this.measure();
    this.render(true);
  }

  get current() { return this.pos + this.drag; }

  measure() { this.H = this.el.clientHeight || window.innerHeight; }

  get activeProject() { return this.items[this.activeIdx] || null; }

  resize() {
    const idx = Math.round(this.base / this.H);
    this.measure();
    this.pos = this.base = idx * this.H;
    this.drag = this.dragTarget = 0;
    this.anim = null;
    this.render(true);
  }

  // Eén scrollbeweging = één project, hoe hard je ook scrollt.
  // Een trackpad blijft na een veeg nog even "uitlopen"; die uitloop
  // wordt genegeerd. Een nieuwe veeg tijdens die uitloop telt wel
  // (te herkennen aan een duidelijk grotere beweging).
  wheel(dy) {
    if (!this.n) return;
    const now = performance.now();
    const abs = Math.abs(dy);
    const quiet = now - (this.lastWheel || 0) > SETTINGS.gestureGap;
    this.lastWheel = now;

    // Na de beweging: loslaten (terugveren als hij niet doorging)
    clearTimeout(this.releaseTimer);
    this.releaseTimer = setTimeout(() => { this.dragTarget = 0; }, SETTINGS.gestureGap);

    if (abs < 1) return;

    const sinceStep = now - (this.lastStep || 0);
    if (sinceStep > 300) this.minAbs = Math.min(this.minAbs ?? Infinity, abs);
    const newSwipe = this.committed && sinceStep > 400 && abs > Math.max((this.minAbs ?? Infinity) * 4, 20);

    if (quiet || newSwipe) { this.acc = 0; this.committed = false; }
    if (this.committed) return;

    this.acc += dy;
    if (Math.abs(this.acc) > SETTINGS.stepThreshold) {
      this.committed = true;
      this.lastStep = now;
      this.minAbs = undefined;
      this.go(Math.sign(this.acc));
    } else {
      this.dragTarget = this.acc * SETTINGS.follow;
    }
  }

  animateTo(to, dur = SETTINGS.stepDuration) {
    // het "trekken" wordt onderdeel van de beweging, zodat er niets verspringt
    this.pos += this.drag;
    this.drag = this.dragTarget = 0;
    this.base = to;
    this.anim = { from: this.pos, to, start: performance.now(), dur: reducedMotion ? 1 : dur };
  }

  go(steps) { this.animateTo(this.base + steps * this.H); }

  // Na de idle drift terug naar het dichtstbijzijnde project
  settle() { this.animateTo(Math.round(this.pos / this.H) * this.H, 900); }

  drift(px) {
    this.anim = null;
    this.pos += px;
    this.base = Math.round(this.pos / this.H) * this.H;
    this.dirty = true;       // opnieuw tekenen bij de volgende frame
  }

  // Naar een project, via de kortste weg rond de band
  goTo(idx) {
    const cur = mod(Math.round(this.base / this.H), this.n);
    let d = idx - cur;
    if (d >  this.n / 2) d -= this.n;
    if (d < -this.n / 2) d += this.n;
    this.go(d);
  }

  tick(now, k) {
    const before = this.current;
    if (this.anim) {
      const a = this.anim;
      const t = Math.min(1, (now - a.start) / a.dur);
      this.pos = a.from + (a.to - a.from) * easeInOut(t);
      if (t >= 1) this.anim = null;
    }
    const d = this.dragTarget - this.drag;
    this.drag = Math.abs(d) < 0.05 ? this.dragTarget : this.drag + d * k;
    if (this.current !== before || this.dirty) { this.dirty = false; this.render(); }
  }

  render(force) {
    const H = this.H, n = this.n, total = n * H;
    if (!n) return;
    const cur = this.current;
    this.items.forEach((p, i) => {
      let y = mod(i * H - cur, total);
      if (y > total - H) y -= total;
      const visible = n === 1 || (y > -H + 0.5 && y < H - 0.5);
      p.el.style.transform = `translate3d(0, ${Math.round(y)}px, 0)`;
      p.el.style.visibility = visible ? '' : 'hidden';
      p.setVisible(visible);
    });

    const idx = mod(Math.round(cur / H), n);
    if (idx !== this.activeIdx || force) {
      this.items.forEach((p, i) => p.setActive(i === idx));
      this.activeIdx = idx;
      // buren alvast helemaal klaarzetten
      [1, -1, 2, -2].forEach(o => this.items[mod(idx + o, n)].preload());
    }
  }

  // Alle covers vooraf laden, zodat er tijdens het scrollen niets flitst
  preloadAll() { this.items.forEach(p => p.preload()); }
}

let columns = [];
let hoveredSide = 'left';

function columnAt(x, target) {
  const el = target && target.closest && target.closest('.column');
  if (el) return columns.find(c => c.el === el);
  return x < window.innerWidth / 2 ? columns[0] : columns[1];
}

if (!isMobile) {
  columns = [new Column(colLeftEl, leftProjects), new Column(colRightEl, rightProjects)];
  JN.columns = columns;

  // Na het laden: alle covers op de achtergrond binnenhalen
  const warm = () => columns.forEach(c => c.preloadAll());
  window.addEventListener('load', () => setTimeout(warm, 400));

  // Eén animatielus voor alles
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(64, now - last);
    last = now;
    const k = 1 - Math.pow(1 - 0.2, dt / 16.667);
    idle.tick(dt);
    columns.forEach(c => c.tick(now, reducedMotion ? 1 : k));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Verticaal scrollen → kolom onder de muis
  window.addEventListener('wheel', e => {
    if (e.target.closest('.overlay')) return;      // overlays scrollen gewoon
    if (anyOverlayOpen() && !e.target.closest('.column')) return;
    e.preventDefault();
    idle.reset();

    const dx = e.deltaX, dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
    const col = columnAt(e.clientX, e.target);
    if (!col) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      horizontalWheel(col, dx);
    } else {
      col.wheel(dy);
    }
  }, { passive: false });

  // Touch op tablets in landschap: één veeg = één project
  let touchY = 0, touchCol = null;
  window.addEventListener('touchstart', e => {
    if (e.target.closest('.overlay')) return;
    touchCol = columnAt(e.touches[0].clientX, e.target);
    touchY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (touchCol && !e.target.closest('.overlay')) e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', e => {
    if (!touchCol) return;
    const dy = touchY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 40) touchCol.go(Math.sign(dy));
    touchCol = null;
  }, { passive: true });

  // Toetsenbord: pijltjes op de kolom waar de muis staat
  window.addEventListener('keydown', e => {
    if (anyOverlayOpen() || isTyping(e.target)) return;
    const col = hoveredSide === 'right' ? columns[1] : columns[0];
    const map = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
    if (e.key in map) { e.preventDefault(); idle.reset(); col.go(map[e.key]); }
    if (e.key === 'ArrowRight' && col.activeProject) col.activeProject.step(1);
    if (e.key === 'ArrowLeft'  && col.activeProject) col.activeProject.step(-1);
  });

  window.addEventListener('mousemove', e => {
    hoveredSide = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => columns.forEach(c => c.resize()), 100);
  });
}

let lastHWheel = 0;
function horizontalWheel(col, dx) {
  if (Math.abs(dx) < 8) return;
  const now = Date.now();
  if (now - lastHWheel < 450) { lastHWheel = now; return; }  // één veeg = één stap
  lastHWheel = now;
  const p = col.activeProject;
  if (p) p.step(dx > 0 ? 1 : -1);
}

function isTyping(el) {
  return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}


/* ---------- 07 MOBIEL ---------- */
if (isMobile) {
  // Projecten om en om: links, rechts, links, rechts...
  const max = Math.max(leftProjects.length, rightProjects.length);
  for (let i = 0; i < max; i++) {
    if (leftProjects[i])  colLeftEl.appendChild(leftProjects[i].el);
    if (rightProjects[i]) colLeftEl.appendChild(rightProjects[i].el);
  }
  colRightEl.remove();

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const p = projectByEl.get(entry.target);
      p.setVisible(entry.isIntersecting);
      p.setActive(entry.intersectionRatio > 0.55);
    });
  }, { root: $('#columns'), threshold: [0, 0.55] });

  allProjects.forEach(p => io.observe(p.el));
  if (allProjects[0]) { allProjects[0].preload(); allProjects[0].setActive(true); }
}

// Wisselen tussen mobiel en desktop → opnieuw opbouwen
let bpTimer;
window.addEventListener('resize', () => {
  clearTimeout(bpTimer);
  bpTimer = setTimeout(() => {
    if ((window.innerWidth <= SETTINGS.mobileBreakpoint) !== isMobile) location.reload();
  }, 250);
});


/* ---------- 08 KLIKKEN / SWIPEN DOOR BEELDEN ---------- */
(() => {
  let startX = 0, startY = 0, moved = false, downProject = null;

  document.addEventListener('pointerdown', e => {
    downProject = e.target.closest('.project');
    startX = e.clientX;
    startY = e.clientY;
    moved = false;
    if (JN.cursor) JN.cursor.press();
  });

  document.addEventListener('pointermove', e => {
    if (Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8) moved = true;
  }, { passive: true });

  document.addEventListener('pointerup', e => {
    const el = e.target.closest('.project');
    if (!el || el !== downProject) return;

    // Klik naast een open overlay = overlay dicht
    if (anyOverlayOpen()) { closeOverlays(); return; }

    const p = projectByEl.get(el);
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!moved) {
      p.step(1);
    } else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      p.step(dx < 0 ? 1 : -1);
    }
    idle.reset();
  });

  document.addEventListener('dragstart', e => {
    if (e.target.closest('.project')) e.preventDefault();
  });
})();


/* ---------- 09 CURSOR ---------- */
if (finePointer) {
  const el = $('#cursor');
  const label = $('.cursor-label', el);
  let mx = -100, my = -100, x = -100, y = -100;
  let hoverEl = null;
  let pressTimer;

  const LINKS = 'a, button, label, input[type="range"], summary, [role="button"]';
  const TEXT  = '[contenteditable="true"], input[type="text"]';

  function stateFor(target) {
    if (!target || !target.closest) return { state: 'default', text: '' };
    if (target.closest(TEXT)) return { state: 'text', text: '' };
    const custom = target.closest('[data-cursor]');
    if (custom) return { state: 'default', text: custom.dataset.cursor };
    if (target.closest(LINKS)) return { state: 'link', text: '' };
    const projEl = target.closest('.project');
    if (projEl && !anyOverlayOpen()) {
      const p = projectByEl.get(projEl);
      if (p && p.media.length > 1) return { state: 'default', text: `${p.index + 1}/${p.media.length}` };
    }
    if (projEl && anyOverlayOpen()) return { state: 'default', text: 'Close' };
    return { state: 'default', text: '' };
  }

  function apply() {
    const { state, text } = stateFor(hoverEl);
    if (el.dataset.state !== 'press') el.dataset.state = state;
    label.textContent = text;
    el.classList.toggle('has-label', !!text);
  }

  JN.cursor = {
    refresh: apply,
    press() {
      el.dataset.state = 'press';
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => { el.dataset.state = ''; apply(); }, 140);
    },
  };

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (e.target !== hoverEl) { hoverEl = e.target; apply(); }
    JN.mouse = { x: mx, y: my };
  }, { passive: true });

  document.addEventListener('mouseleave', () => { el.dataset.state = 'hidden'; });
  document.addEventListener('mouseenter', apply);

  const loop = () => {
    const k = reducedMotion ? 1 : 0.32;
    x += (mx - x) * k;
    y += (my - y) * k;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
} else {
  window.addEventListener('pointermove', e => { JN.mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
}


/* ---------- 10 OVERLAYS + PANELS ---------- */
const overlays = {
  info:  { el: $('#infoOverlay'),  button: $('#infoButton'),  cls: 'info-open' },
};

function anyOverlayOpen() {
  return Object.values(overlays).some(o => o.el.classList.contains('is-open'));
}

function openOverlay(name) {
  Object.keys(overlays).forEach(k => { if (k !== name) closeOverlay(k, false); });
  const o = overlays[name];
  o.el.inert = false;
  o.el.classList.add('is-open');
  o.button.setAttribute('aria-expanded', 'true');
  root.classList.add(o.cls);
  o.el.scrollTop = 0;
  setTimeout(() => $('[data-close]', o.el).focus({ preventScroll: true }), 50);
  idle.reset();
}

function closeOverlay(name, restoreFocus = true) {
  const o = overlays[name];
  if (!o.el.classList.contains('is-open')) return;
  o.el.classList.remove('is-open', 'is-wide');
  o.el.inert = true;
  o.button.setAttribute('aria-expanded', 'false');
  root.classList.remove(o.cls);
  if (name === 'info') setTimeout(() => closePanels(), 500);
  if (restoreFocus) o.button.focus({ preventScroll: true });
  if (JN.cursor) JN.cursor.refresh();
}

function closeOverlays() { Object.keys(overlays).forEach(k => closeOverlay(k)); }

JN.closeOverlays = closeOverlays;

overlays.info.button.addEventListener('click', () => openOverlay('info'));
$$('[data-close]').forEach(btn => btn.addEventListener('click', () => closeOverlays()));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && anyOverlayOpen()) closeOverlays();
});

// Klik op de topbar naast een overlay → dicht
document.addEventListener('click', e => {
  if (!anyOverlayOpen()) return;
  if (e.target.closest('.overlay, .topbar-button')) return;
  if (e.target.closest('.topbar')) closeOverlays();
});

// Panels (About / CV / Freebies): één tegelijk open
const menuLinks = $$('.menu-link');

function setPanel(link, open) {
  const panel = $('#' + link.dataset.panel);
  panel.classList.toggle('is-open', open);
  panel.inert = !open;
  link.setAttribute('aria-expanded', String(open));
  if ('wide' in link.dataset) overlays.info.el.classList.toggle('is-wide', open);
}

// Volgnummer voor de "regel voor regel"-animatie
$$('.stagger').forEach(group => Array.from(group.children).forEach((child, i) => child.style.setProperty('--i', i)));

function closePanels() { menuLinks.forEach(l => setPanel(l, false)); }

menuLinks.forEach(link => {
  link.addEventListener('click', () => {
    const wasOpen = link.getAttribute('aria-expanded') === 'true';
    menuLinks.forEach(l => setPanel(l, l === link && !wasOpen));
  });
});


/* ---------- 11 INTRO ---------- */
function splitLetters(el) {
  const text = el.textContent;
  el.textContent = '';
  return Array.from(text).map(ch => {
    const s = document.createElement('span');
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    el.appendChild(s);
    return s;
  });
}

const fontsReady = Promise.race([
  Promise.all(WORDMARK_FONTS.map(f => document.fonts.load(`40px "${f.family}"`, 'JasperNaus').catch(() => {}))),
  new Promise(r => setTimeout(r, 1500)),
]);

// Intro: je naam schudt door je fonts heen en het doek gaat omhoog
(() => {
  const intro = $('#intro');
  const ready = () => root.classList.add('is-ready');

  if (!SETTINGS.intro || !root.classList.contains('play-intro')) { ready(); return; }

  try { sessionStorage.setItem('jn-intro', '1'); } catch (e) {}
  const letters = splitLetters($('#introWord')).filter(s => s.textContent.trim());

  fontsReady.then(() => {
    let r = 0;
    const rounds = 11;
    const t = setInterval(() => {
      letters.forEach(s => setIntroFont(s, WORDMARK_FONTS.length ? rand(WORDMARK_FONTS) : null));
      if (++r >= rounds) {
        clearInterval(t);
        letters.forEach(s => setIntroFont(s, null));
        setTimeout(() => {
          intro.classList.add('is-done');
          ready();
          setTimeout(() => intro.remove(), 1000);
        }, 380);
      }
    }, 85);
  });
})();


/* ---------- 12 KLOKJE, TAB-TITEL, IDLE DRIFT ---------- */
(() => {
  const clock = $('#clock');
  if (!clock) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SETTINGS.timeZone });
  const update = () => { clock.textContent = `It’s ${fmt.format(new Date())} in The Hague`; };
  update();
  setInterval(update, 10000);
})();

(() => {
  if (!SETTINGS.awayTitle) return;
  const original = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? SETTINGS.awayTitle : original;
  });
})();

// Idle drift: niks doen → kolommen glijden langzaam tegen elkaar in
const idle = {
  t: 0,
  drifting: false,
  reset() {
    this.t = 0;
    if (this.drifting) {
      this.drifting = false;
      columns.forEach(c => c.settle());
    }
  },
  tick(dt) {
    if (!SETTINGS.idleDrift || reducedMotion || !columns.length) return;
    if (document.hidden || anyOverlayOpen()) { this.t = 0; return; }
    this.t += dt;
    if (this.t < SETTINGS.idleAfter) return;
    this.drifting = true;
    columns[0].drift(SETTINGS.driftSpeed * dt);
    columns[1].drift(-SETTINGS.driftSpeed * dt);
  },
};

['mousemove', 'pointerdown', 'keydown', 'touchstart'].forEach(ev =>
  window.addEventListener(ev, () => idle.reset(), { passive: true }));

})();
