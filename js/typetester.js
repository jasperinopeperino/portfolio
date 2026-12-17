/* ============================================================
   JASPER NAUS — PORTFOLIO 2026 (v2)
   js/typetester.js

   Bouwt voor elke typeface uit content/typefaces.js een tester:
   typen, grootte / spatiëring / regelafstand, OpenType-features,
   stijlen (Mixed, Mix/Sans/Twist), toppings, inverteren,
   glyph-overzicht, shuffle en downloads.
   Je hoeft hier niets aan te passen om een typeface toe te voegen.
   ============================================================ */

(() => {
'use strict';

const TYPEFACES = window.TYPEFACES || [];
const list      = document.getElementById('testerList');
if (!list) return;

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const isMobile = () => window.innerWidth <= 768;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tagsOf = f => f.tags || [f.tag];
const isUpper = ch => ch !== ch.toLowerCase() && ch === ch.toUpperCase();
const isLower = ch => ch !== ch.toUpperCase() && ch === ch.toLowerCase();

// Aantal in het menu (Freebies ⁴)
const count = document.getElementById('freebiesCount');
if (count) count.textContent = TYPEFACES.length || '';


/* ---------- Caret behouden als de tekst opnieuw wordt opgebouwd ---------- */
function getCaret(el) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return null;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer)) return null;
  const before = range.cloneRange();
  before.selectNodeContents(el);
  before.setEnd(range.startContainer, range.startOffset);
  return before.toString().length;
}

function setCaret(el, offset) {
  if (offset === null) return;
  const sel = window.getSelection();
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node, rest = offset;
  while ((node = walker.nextNode())) {
    if (rest <= node.textContent.length) {
      range.setStart(node, rest);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      return;
    }
    rest -= node.textContent.length;
  }
  range.selectNodeContents(el);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}


/* ---------- Eén tester ---------- */
class Tester {
  constructor(tf) {
    this.tf = tf;
    this.pattern = [];   // Twist: per letterpositie wel/niet getwist
    this.defaults = {
      size: isMobile() ? Math.min(tf.size || 140, Math.round(window.innerWidth * 0.2)) : (tf.size || 140),
      track: 0,
      leading: 110,
    };
    this.modes = this.buildModes();
    this.state = {
      ...this.defaults,
      mode: this.modes.length ? this.modes[0].id : 'style0',
      dress: !!tf.toppings,
      features: (tf.features || []).map(f => !!f.on),   // aan/uit per knop
    };
    this.build();
    this.apply(true);
  }

  // De stijlknoppen die deze typeface krijgt
  buildModes() {
    const tf = this.tf;
    if (tf.twist) {
      return [
        { id: 'mix',   label: 'Mix' },
        { id: 'plain', label: tf.twist.plain || 'Sans' },
        { id: 'alt',   label: tf.twist.alt || 'Twist' },
      ];
    }
    const modes = [];
    if (tf.mixed) modes.push({ id: 'mixed', label: 'Mixed' });
    if (tf.styles.length > 1 || tf.mixed) tf.styles.forEach((s, i) => modes.push({ id: 'style' + i, label: s.label }));
    // Maar één stijl? Dan toch een knop, bijv. 'Regular'
    if (!modes.length) modes.push({ id: 'style0', label: tf.styles[0].label });
    return modes;
  }

  // Moet elke letter een eigen <span> krijgen?
  get perLetter() { return this.state.mode === 'mixed' || this.state.mode === 'mix'; }

  build() {
    const tf = this.tf;
    const el = this.el = document.createElement('article');
    el.className = 'tester';
    el.id = 'type-' + tf.id;

    const styleCount = tf.styles.length;
    const meta = [
      `${styleCount} style${styleCount > 1 ? 's' : ''}`,
      tf.charset ? `${Array.from(tf.charset.replace(/\s/g, '')).length} glyphs` : '',
      'WIP',
    ].filter(Boolean).join(' · ');

    const downloads = tf.styles.map(s =>
      `<a class="tester-download" href="${encodeURI(s.file)}" download>${styleCount > 1 ? esc(s.label) + ' ' : 'Download '}↓</a>`
    ).join('');

    el.innerHTML = `
      <header class="tester-head">
        <div class="tester-name">
          <h3 class="tester-title">${esc(tf.name)}</h3>
          <span class="tester-meta">${esc(meta)}</span>
        </div>
        <div class="tester-actions">
          ${tf.about ? `<button type="button" class="pill-plain" data-act="about" aria-expanded="false">About</button>` : ''}
          ${downloads}
        </div>
      </header>

      ${tf.about ? `<div class="tester-about"><div><p>${esc(tf.about)}</p></div></div>` : ''}

      <div class="tester-stage">
        <div class="specimen" contenteditable="true" spellcheck="false" autocapitalize="off" role="textbox"
             aria-label="Type to try ${esc(tf.name)}" data-placeholder="Type something…"></div>
        <div class="glyphs" aria-label="All glyphs of ${esc(tf.name)}"></div>
      </div>

      <div class="tester-controls">
        ${this.rangeHTML('size', 'Size', 16, 400)}
        ${this.rangeHTML('track', 'Tracking', -100, 300)}
        ${this.rangeHTML('leading', 'Leading', 70, 200)}

        <span class="tester-divider"></span>

        ${this.modes.length ? `<div class="tester-group" role="group" aria-label="Style">
          ${this.modes.map(m => `<button type="button" class="pill" data-mode="${m.id}"${m.id === 'mix' ? ' title="Click again to remix"' : ''}>${esc(m.label)}</button>`).join('')}
        </div>` : ''}

        ${tf.toppings ? `<div class="tester-group">
          <button type="button" class="pill" data-act="toppings" aria-pressed="false" title="Tip: caps lock dresses up the letter before it">Dress up</button>
        </div>` : ''}

        ${(tf.features || []).length ? `<div class="tester-group" role="group" aria-label="OpenType features">
          ${tf.features.map((f, i) => `<button type="button" class="pill" data-feature="${i}" title="${esc(tagsOf(f).join(', '))}">${esc(f.label)}</button>`).join('')}
        </div>` : ''}

        <span class="tester-divider"></span>

        <div class="tester-group">
          <button type="button" class="pill" data-act="glyphs" aria-pressed="false">Glyphs</button>
          <button type="button" class="pill" data-act="invert" aria-pressed="false" aria-label="Invert colours">Invert</button>
          ${(tf.samples || []).length ? `<button type="button" class="pill-plain" data-act="shuffle">Shuffle ↻</button>` : ''}
          <button type="button" class="pill-plain" data-act="reset">Reset</button>
        </div>
      </div>`;

    this.specimen = $('.specimen', el);
    this.glyphs   = $('.glyphs', el);
    this.specimen.textContent = this.startText();
    if (tf.nudgeY) this.specimen.style.setProperty('--nudge', tf.nudgeY + 'em');

    this.buildGlyphs();
    this.bind();
  }

  rangeHTML(key, label, min, max) {
    return `<label class="range">
      <span class="range-label">${label}</span>
      <input type="range" min="${min}" max="${max}" step="1" data-range="${key}" title="Double-click to reset" />
      <span class="range-value" data-value="${key}"></span>
    </label>`;
  }

  buildGlyphs() {
    const chars = Array.from(new Set(Array.from(this.tf.charset || '').filter(c => c.trim())));
    this.glyphs.innerHTML = chars.map(c => {
      const code = 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
      return `<button type="button" data-glyph="${esc(c)}" data-code="${code}" aria-label="${code}">${esc(c)}</button>`;
    }).join('');
  }

  bind() {
    const el = this.el;

    // Sliders
    $$('[data-range]', el).forEach(input => {
      const key = input.dataset.range;
      input.addEventListener('input', () => { this.state[key] = +input.value; this.apply(); });
      input.addEventListener('dblclick', () => { this.state[key] = this.defaults[key]; this.apply(); });
    });

    // Knoppen
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || !el.contains(b)) return;
      const act = b.dataset.act;

      if (b.dataset.mode) {
        // Nog een keer op Mix klikken = opnieuw husselen
        if (b.dataset.mode === 'mix' && this.state.mode === 'mix') this.pattern = [];
        this.state.mode = b.dataset.mode;
        this.apply(true);
      } else if (b.dataset.feature !== undefined) {
        const i = +b.dataset.feature;
        this.state.features[i] = !this.state.features[i];
        this.apply(true);
      } else if (b.dataset.glyph) {
        this.setText(this.text() + b.dataset.glyph);
        el.classList.remove('show-glyphs');
        this.apply();
        this.focusEnd();
      } else if (act === 'about') {
        const open = el.classList.toggle('show-about');
        b.setAttribute('aria-expanded', String(open));
      } else if (act === 'glyphs') {
        el.classList.toggle('show-glyphs');
        this.apply();
      } else if (act === 'invert') {
        el.classList.toggle('is-inverted');
        this.apply();
      } else if (act === 'toppings') {
        this.state.dress = !this.hasToppings();
        this.setText(this.state.dress ? this.addToppings(this.text()) : this.stripToppings(this.text()));
        this.apply();
      } else if (act === 'shuffle') {
        this.shuffle();
      } else if (act === 'reset') {
        Object.assign(this.state, this.defaults);
        this.state.mode = this.modes.length ? this.modes[0].id : 'style0';
        this.state.features = (this.tf.features || []).map(f => !!f.on);
        this.state.dress = !!this.tf.toppings;
        this.pattern = [];
        el.classList.remove('is-inverted', 'show-glyphs');
        this.setText(this.startText());
        this.apply(true);
      }
    });

    // Typen: één alinea, platte tekst plakken
    const sp = this.specimen;
    sp.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
    sp.addEventListener('paste', e => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain').replace(/[\r\n]+/g, ' ');
      document.execCommand('insertText', false, text);
    });
    sp.addEventListener('input', e => {
      if (e.isComposing) return;
      if (this.perLetter) this.format(true);
      if (!sp.textContent) sp.innerHTML = ''; // zodat de placeholder terugkomt
      this.syncButtons();
    });
    sp.addEventListener('compositionend', () => { if (this.perLetter) this.format(true); });
  }

  text() { return this.specimen.textContent; }

  startText() {
    const t = this.tf.sample || this.tf.name;
    return this.state.dress ? this.addToppings(t) : t;
  }

  setText(t) {
    this.specimen.textContent = t;
    if (this.perLetter) this.format(false);
    this.syncButtons();
  }

  focusEnd() {
    this.specimen.focus();
    setCaret(this.specimen, this.text().length);
  }

  /* Whip Cream: een hoofdletter direct na een kleine letter = topping */
  hasToppings() { return /\p{Ll}\p{Lu}/u.test(this.text()); }

  stripToppings(t) {
    return Array.from(t).filter((ch, i, a) => !(isUpper(ch) && i > 0 && isLower(a[i - 1]))).join('');
  }

  addToppings(t) {
    const chars = Array.from(this.stripToppings(t));
    const letters = chars.map((ch, i) => isLower(ch) ? i : -1).filter(i => i >= 0);
    if (!letters.length) return t;
    // ongeveer een op de drie letters krijgt zijn eigen kostuum (a + A), minstens één
    const pick = new Set(letters.filter(() => Math.random() < 0.3));
    if (!pick.size) pick.add(letters[Math.floor(Math.random() * letters.length)]);
    return chars.map((ch, i) => pick.has(i) ? ch + ch.toUpperCase() : ch).join('');
  }

  shuffle() {
    const pool = (this.tf.samples || []).filter(s => s !== (this.tf.toppings ? this.stripToppings(this.text()) : this.text()));
    if (!pool.length) return;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (this.state.dress) pick = this.addToppings(pick);
    if (this.state.mode === 'mix') this.pattern = [];

    // Typemachine-effect
    clearInterval(this.typing);
    let i = 0;
    const chars = Array.from(pick);
    this.setText('');
    this.typing = setInterval(() => {
      this.setText(chars.slice(0, ++i).join(''));
      if (i >= chars.length) clearInterval(this.typing);
    }, 32);
  }

  featureString(extra = {}) {
    const all = {};
    (this.tf.features || []).forEach((f, i) => tagsOf(f).forEach(tag => { all[tag] = this.state.features[i]; }));
    Object.assign(all, extra);
    return Object.entries(all).map(([tag, on]) => `"${tag}" ${on ? 1 : 0}`).join(', ') || 'normal';
  }

  twistFeatures(on) {
    return Object.fromEntries(this.tf.twist.features.map(tag => [tag, on]));
  }

  // Elke letter in een eigen span (Space as Script: stijl per hoofd/kleine
  // letter; Twist: per letter willekeurig twist of niet)
  format(keepCaret) {
    const sp = this.specimen;
    const caret = keepCaret ? getCaret(sp) : null;
    const frag = document.createDocumentFragment();
    let i = 0;
    for (const ch of sp.textContent) {
      const span = document.createElement('span');
      span.textContent = ch;
      if (this.state.mode === 'mixed') {
        const { upper, lower } = this.tf.mixed;
        span.style.fontFamily = `"${this.tf.styles[isUpper(ch) ? upper : lower].family}"`;
      } else if (this.state.mode === 'mix') {
        if (this.pattern[i] === undefined) this.pattern[i] = Math.random() < 0.5;
        span.style.fontFeatureSettings = this.featureString(this.twistFeatures(this.pattern[i]));
      }
      frag.appendChild(span);
      i++;
    }
    sp.replaceChildren(frag);
    if (keepCaret) setCaret(sp, caret);
  }

  apply(restyle = false) {
    const { state, tf, el, specimen: sp } = this;

    // Waarden (gelden ook voor de glyphs)
    el.style.setProperty('--size', state.size + 'px');
    el.style.setProperty('--track', (state.track / 1000) + 'em');
    el.style.setProperty('--leading', state.leading / 100);

    // Features
    let extra = {};
    if (tf.twist && state.mode !== 'mix') extra = this.twistFeatures(state.mode === 'alt');
    sp.style.fontFeatureSettings = this.glyphs.style.fontFeatureSettings = this.featureString(extra);

    // Font
    let family = tf.styles[0].family;
    if (state.mode === 'mixed') family = tf.styles[tf.mixed.lower].family;
    else if (state.mode.startsWith('style')) family = tf.styles[+state.mode.slice(5)].family;
    sp.style.fontFamily = this.glyphs.style.fontFamily = `"${family}", var(--font-main)`;

    if (restyle) {
      if (this.perLetter) this.format(false);
      else sp.textContent = sp.textContent; // spans weghalen
    }

    // Uitlezing
    const fmt = { size: v => v + 'px', track: v => (v > 0 ? '+' : '') + v, leading: v => v + '%' };
    $$('[data-range]', el).forEach(input => { input.value = state[input.dataset.range]; });
    $$('[data-value]', el).forEach(out => { out.textContent = fmt[out.dataset.value](state[out.dataset.value]); });

    this.syncButtons();
  }

  // Knoppen aan/uit
  syncButtons() {
    const { state, el } = this;
    $$('[data-mode]', el).forEach(b => b.setAttribute('aria-pressed', String(state.mode === b.dataset.mode)));
    $$('[data-feature]', el).forEach(b => b.setAttribute('aria-pressed', String(!!state.features[+b.dataset.feature])));
    $('[data-act="glyphs"]', el).setAttribute('aria-pressed', String(el.classList.contains('show-glyphs')));
    $('[data-act="invert"]', el).setAttribute('aria-pressed', String(el.classList.contains('is-inverted')));
    const top = $('[data-act="toppings"]', el);
    if (top) top.setAttribute('aria-pressed', String(this.hasToppings()));
  }
}

TYPEFACES.forEach(tf => list.appendChild(new Tester(tf).el));


/* ---------- License uitklappen ---------- */
const toggle  = document.getElementById('licenseToggle');
const content = document.getElementById('licenseContent');
if (toggle && content) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    content.classList.toggle('is-open', open);
    content.inert = !open;
  });
}

})();
