/* ============================================================
   JASPER NAUS — PORTFOLIO 2026
   script.js
   ============================================================ */


/* ----------------------------------------
   UTILITY
   ---------------------------------------- */
const $ = id => document.getElementById(id);
const isMobile = () => window.innerWidth <= 768;


/* ----------------------------------------
   IMAGE CYCLING — click, swipe, trackpad
   ---------------------------------------- */
(() => {
  const SWIPE_THRESHOLD = 40;
  const MOVE_THRESHOLD  = 8;
  const WHEEL_THRESHOLD = 10;
  const WHEEL_THROTTLE  = 250;

  let startX = 0;
  let moved  = false;
  let lastWheelTime = 0;

  const parseImages = project =>
    (project.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean);

  // Show the next (+1) or previous (-1) image of a project
  function step(project, direction) {
    const images = parseImages(project);
    const img    = project.querySelector('img');
    if (!images.length || !img) return;

    const current = parseInt(project.dataset.currentIndex || '0', 10);
    const index   = (current + direction + images.length) % images.length;

    img.src = images[index];
    project.dataset.currentIndex = index;
    project.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.project')) return;
    startX = e.clientX;
    moved  = false;
  });

  document.addEventListener('pointermove', e => {
    if (Math.abs(e.clientX - startX) > MOVE_THRESHOLD) moved = true;
  });

  document.addEventListener('pointerup', e => {
    const project = e.target.closest('.project');
    if (!project) return;

    const diffX = e.clientX - startX;

    if (!moved) {
      step(project, 1);
    } else if (Math.abs(diffX) > SWIPE_THRESHOLD) {
      step(project, diffX < 0 ? 1 : -1);
    }
  });

  document.addEventListener('wheel', e => {
    const project = e.target.closest('.project');
    if (!project || Math.abs(e.deltaX) < WHEEL_THRESHOLD) return;

    const now = Date.now();
    if (now - lastWheelTime < WHEEL_THROTTLE) return;
    lastWheelTime = now;

    step(project, e.deltaX > 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener('dragstart', e => {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });

  // Build dot indicators
  document.querySelectorAll('.project').forEach(project => {
    const images = parseImages(project);
    if (images.length < 2) return;

    const track = document.createElement('div');
    track.className = 'dot-track';
    images.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      track.appendChild(dot);
    });
    project.appendChild(track);
  });
})();


/* ----------------------------------------
   INFINITE SCROLL — desktop dual columns
   ---------------------------------------- */
(() => {
  if (isMobile()) return;

  document.querySelectorAll('.column').forEach(column => {
    const originals = Array.from(column.querySelectorAll('.project'));
    if (!originals.length) return;

    const projectHeight = column.clientHeight;
    const BUFFER        = 2;

    for (let b = BUFFER; b > 0; b--) {
      originals.slice().reverse().forEach(p => {
        column.insertBefore(p.cloneNode(true), column.firstChild);
      });
    }
    for (let b = 0; b < BUFFER; b++) {
      originals.forEach(p => column.appendChild(p.cloneNode(true)));
    }

    column.scrollTop = originals.length * BUFFER * projectHeight;

    column.addEventListener('scroll', () => {
      const st          = column.scrollTop;
      const total       = column.scrollHeight;
      const blockHeight = originals.length * projectHeight;

      if (st < blockHeight) {
        column.scrollTop = st + blockHeight;
      } else if (st > total - blockHeight - projectHeight) {
        column.scrollTop = st - blockHeight;
      }
    }, { passive: true });
  });
})();


/* ----------------------------------------
   MOBILE LAYOUT — interleave columns
   ---------------------------------------- */
(() => {
  if (!isMobile()) return;

  const colLeft  = $('columnLeft');
  const colRight = $('columnRight');
  const columns  = document.querySelector('.columns');
  if (!colLeft || !colRight || !columns) return;

  const leftProjects  = Array.from(colLeft.querySelectorAll('.project'));
  const rightProjects = Array.from(colRight.querySelectorAll('.project'));
  const max           = Math.max(leftProjects.length, rightProjects.length);

  colLeft.remove();
  colRight.remove();

  for (let i = 0; i < max; i++) {
    if (leftProjects[i])  columns.appendChild(leftProjects[i]);
    if (rightProjects[i]) columns.appendChild(rightProjects[i]);
  }
})();


/* ----------------------------------------
   INFO OVERLAY — open/close + Info / CV / Freebies panels
   Closed things are `inert`: not focusable and hidden from screen readers.
   ---------------------------------------- */
(() => {
  const overlay  = $('aboutOverlay');
  const openBtn  = $('aboutButton');
  const closeBtn = $('closeAbout');
  if (!overlay || !openBtn || !closeBtn) return;

  const panels = [
    { link: $('aboutLink'),     content: $('aboutContent') },
    { link: $('cvLink'),        content: $('cvContent') },
    { link: $('freebiesLink'),  content: $('freebiesContent') }
  ].filter(p => p.link && p.content);

  function setPanel(panel, open) {
    panel.content.classList.toggle('is-open', open);
    panel.content.inert = !open;
    panel.link.setAttribute('aria-expanded', String(open));
  }

  function openOverlay() {
    overlay.inert = false;
    overlay.classList.add('is-open');
    openBtn.hidden = true;
    closeBtn.focus({ preventScroll: true });
  }

  function closeOverlay() {
    overlay.classList.remove('is-open');
    overlay.inert = true;
    openBtn.hidden = false;
    panels.forEach(panel => setPanel(panel, false));
    openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener('click', openOverlay);
  closeBtn.addEventListener('click', closeOverlay);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeOverlay();
  });

  // Only one panel open at a time; clicking an open panel's link closes it
  panels.forEach(panel => {
    panel.link.addEventListener('click', () => {
      const wasOpen = panel.content.classList.contains('is-open');
      panels.forEach(p => setPanel(p, p === panel && !wasOpen));
    });
  });
})();


/* ----------------------------------------
   CUSTOM CURSOR — desktop only
   ---------------------------------------- */
(() => {
  if (isMobile()) return;

  const cursor = $('customCursor');
  if (!cursor) return;

  const EASE = 0.35;
  const HOVER = 'a, button, .specimen-text';

  let mouseX = 0, mouseY = 0;
  let posX   = 0, posY   = 0;

  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animate() {
    posX += (mouseX - posX) * EASE;
    posY += (mouseY - posY) * EASE;
    cursor.style.left = `${posX}px`;
    cursor.style.top  = `${posY}px`;
    requestAnimationFrame(animate);
  }
  animate();

  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER)) cursor.style.setProperty('--scale', '1.8');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER)) cursor.style.setProperty('--scale', '1');
  });

  window.addEventListener('mousedown', () => {
    cursor.style.setProperty('--scale', '1.8');
    setTimeout(() => cursor.style.setProperty('--scale', '1'), 150);
  });
})();


/* ----------------------------------------
   FREEBIES — LICENSE DROPDOWN
   ---------------------------------------- */
(() => {
  const toggle  = $('licenseToggle');
  const content = $('licenseContent');
  const icon    = $('licenseIcon');
  if (!toggle || !content || !icon) return;

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';

    toggle.setAttribute('aria-expanded', String(open));
    content.classList.toggle('is-open', open);
    content.inert = !open;
    icon.textContent = open ? '−' : '+';
  });
})();


/* ----------------------------------------
   FREEBIES — STACKING ORDER
   Specimens are nudged with --specimen-y and have a little extra clip room,
   so a block can overlap its neighbour. Earlier blocks sit above later ones,
   so hovering or clicking a block never activates the one below it.
   (The license has z-index: 100 in the CSS, above all blocks.)
   ---------------------------------------- */
document.querySelectorAll('.freebie-item').forEach((item, i, items) => {
  item.style.zIndex = items.length - i;
});


/* ----------------------------------------
   FREEBIES — EDITABLE SPECIMENS (all typefaces)
   One line only, plain-text paste.
   ---------------------------------------- */
document.querySelectorAll('.specimen-text').forEach(specimen => {
  specimen.addEventListener('keydown', e => {
    if (e.key === 'Enter') e.preventDefault();
  });

  specimen.addEventListener('paste', e => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain').replace(/[\r\n]+/g, ' ');
    document.execCommand('insertText', false, text);
  });
});


/* ----------------------------------------
   FREEBIES — SPACE AS SCRIPT
   Capitals use the Regular weight, everything else the Rounded weight.
   Every character is wrapped in a span; the caret is restored after each edit.
   ---------------------------------------- */
(() => {
  const specimen = document.querySelector('.space-mixed-text');
  if (!specimen) return;

  const isUppercase = ch => ch !== ch.toLowerCase() && ch === ch.toUpperCase();

  function getCaretOffset(element) {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    if (!element.contains(range.startContainer)) return null;

    const beforeCaret = range.cloneRange();
    beforeCaret.selectNodeContents(element);
    beforeCaret.setEnd(range.startContainer, range.startOffset);
    return beforeCaret.toString().length;
  }

  function setCaretOffset(element, offset) {
    if (offset === null) return;

    const selection = window.getSelection();
    const range     = document.createRange();
    const walker    = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

    let node;
    let remaining = offset;

    while ((node = walker.nextNode())) {
      if (remaining <= node.textContent.length) {
        range.setStart(node, remaining);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        return;
      }
      remaining -= node.textContent.length;
    }

    // Offset past the end: put the caret at the end
    range.selectNodeContents(element);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function formatText(restoreCaret = false) {
    const caret    = restoreCaret ? getCaretOffset(specimen) : null;
    const fragment = document.createDocumentFragment();

    for (const character of specimen.textContent) {
      const span = document.createElement('span');
      span.className = isUppercase(character)
        ? 'space-character-regular'
        : 'space-character-rounded';
      span.textContent = character;
      fragment.appendChild(span);
    }

    specimen.replaceChildren(fragment);

    if (restoreCaret) setCaretOffset(specimen, caret);
  }

  specimen.addEventListener('input', e => {
    if (e.isComposing) return; // wait for IME input (e.g. accents) to finish
    formatText(true);
  });

  specimen.addEventListener('compositionend', () => formatText(true));

  formatText();
})();