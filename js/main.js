(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- Theme ---------- */
  var themeListeners = [];
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      themeListeners.forEach(function (fn) { fn(); });
      document.dispatchEvent(new CustomEvent('themechange'));
    });
  }

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  var menuToggle = document.getElementById('menu-toggle');
  var navLinks = document.getElementById('nav-links');

  function setMenu(open) {
    navLinks.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('is-open'));
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }
  function onScroll() { nav.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  var revealObserver = null;
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  }
  function reveal(node) {
    if (revealObserver) revealObserver.observe(node);
    else node.classList.add('in');
  }

  /* ---------- Projects ---------- */
  function tagList(items) {
    var ul = el('ul', 'tags');
    items.forEach(function (item) { ul.appendChild(el('li', '', item)); });
    return ul;
  }

  function linkRow(links) {
    if (!links || !links.length) return null;
    var row = el('p', 'card__links');
    links.forEach(function (link) {
      var a = el('a', 'link', link.label);
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener';
      var arrow = el('span', '', ' ↗');
      arrow.setAttribute('aria-hidden', 'true');
      a.appendChild(arrow);
      row.appendChild(a);
    });
    return row;
  }

  function flow(steps) {
    var ol = el('ol', 'flow');
    ol.setAttribute('aria-label', 'Pipeline steps');
    steps.forEach(function (step) { ol.appendChild(el('li', '', step)); });
    return ol;
  }

  // A two-bar before/after chart. Bar lengths share one scale that starts at zero.
  function compareChart(compare) {
    var max = Math.max.apply(null, compare.rows.map(function (r) { return r.value; }));
    var fig = el('figure', 'compare');
    fig.appendChild(el('figcaption', '', compare.title));
    compare.rows.forEach(function (row) {
      var line = el('div', 'compare__row');
      line.appendChild(el('span', 'compare__label', row.label));
      var track = el('span', 'compare__track');
      var bar = el('span', 'compare__bar' + (row.highlight ? ' is-highlight' : ''));
      bar.style.width = (row.value / max * 100).toFixed(1) + '%';
      track.appendChild(bar);
      track.appendChild(el('b', '', row.value + ' ' + compare.unit));
      line.appendChild(track);
      fig.appendChild(line);
    });
    return fig;
  }

  function swatch(cat) {
    var dot = el('i', 'swatch');
    dot.dataset.cat = cat;
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }

  // One bar split by project area, with a legend that carries the counts.
  function areaChart(target) {
    var cats = CATEGORIES.filter(function (c) { return c.id !== 'all'; }).map(function (c) {
      return { id: c.id, label: c.label, count: PROJECTS.filter(function (p) { return p.cat === c.id; }).length };
    }).filter(function (c) { return c.count; });

    target.appendChild(el('figcaption', '', 'All ' + PROJECTS.length + ' projects on this page, by area'));
    var bar = el('div', 'areas__bar');
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', cats.map(function (c) { return c.count + ' ' + c.label; }).join(', '));
    var legend = el('ul', 'legend');
    cats.forEach(function (c) {
      var seg = el('span', 'areas__seg');
      seg.dataset.cat = c.id;
      seg.style.flexGrow = c.count;
      seg.title = c.label + ': ' + c.count + ' of ' + PROJECTS.length + ' projects';
      bar.appendChild(seg);
      var item = el('li');
      item.appendChild(swatch(c.id));
      item.appendChild(document.createTextNode(c.label));
      item.appendChild(el('b', '', String(c.count)));
      legend.appendChild(item);
    });
    target.appendChild(bar);
    target.appendChild(legend);
  }

  function featuredCard(p) {
    var card = el('article', 'card reveal');
    if (p.badge) card.appendChild(el('span', 'card__badge', p.badge));
    if (p.metric) {
      var metric = el('p', 'card__metric');
      metric.appendChild(el('b', '', p.metric.value));
      metric.appendChild(el('span', '', p.metric.label));
      card.appendChild(metric);
    }
    card.appendChild(el('p', 'card__kicker', p.kicker));
    card.appendChild(el('h3', '', p.title));
    card.appendChild(el('p', 'card__summary', p.summary));
    if (p.pipeline && p.pipeline.length) card.appendChild(flow(p.pipeline));
    if (p.compare) card.appendChild(compareChart(p.compare));
    if (p.points && p.points.length) {
      var points = el('ul', 'card__points');
      p.points.forEach(function (pt) { points.appendChild(el('li', '', pt)); });
      card.appendChild(points);
    }
    var foot = el('div', 'card__foot');
    foot.appendChild(tagList(p.stack));
    var links = linkRow(p.links);
    if (links) foot.appendChild(links);
    card.appendChild(foot);
    return card;
  }

  function smallCard(p) {
    var card = el('article', 'card card--small reveal');
    card.dataset.cat = p.cat;
    var kicker = el('p', 'card__kicker');
    kicker.appendChild(el('span', '', p.kicker));
    if (p.status) kicker.appendChild(el('span', 'card__status', p.status));
    card.appendChild(kicker);
    card.appendChild(el('h3', '', p.title));
    card.appendChild(el('p', 'card__summary', p.summary));
    var foot = el('div', 'card__foot');
    foot.appendChild(tagList(p.stack));
    var links = linkRow(p.links);
    if (links) foot.appendChild(links);
    card.appendChild(foot);
    return card;
  }

  var featuredGrid = document.getElementById('featured-grid');
  var projectGrid = document.getElementById('project-grid');
  var filters = document.getElementById('filters');

  if (featuredGrid && projectGrid && typeof PROJECTS !== 'undefined') {
    var rest = PROJECTS.filter(function (p) { return !p.featured; });

    PROJECTS.filter(function (p) { return p.featured; }).forEach(function (p) {
      var card = featuredCard(p);
      featuredGrid.appendChild(card);
      reveal(card);
    });
    rest.forEach(function (p) {
      var card = smallCard(p);
      projectGrid.appendChild(card);
      reveal(card);
    });

    CATEGORIES.forEach(function (cat) {
      var count = cat.id === 'all'
        ? rest.length
        : rest.filter(function (p) { return p.cat === cat.id; }).length;
      if (!count) return;
      var chip = el('button', 'chip');
      chip.type = 'button';
      if (cat.id !== 'all') chip.appendChild(swatch(cat.id));
      chip.appendChild(document.createTextNode(cat.label));
      chip.dataset.cat = cat.id;
      chip.setAttribute('aria-pressed', String(cat.id === 'all'));
      chip.appendChild(el('span', 'chip__count', String(count)));
      filters.appendChild(chip);
    });

    var areas = document.getElementById('areas');
    if (areas) areaChart(areas);

    filters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var chosen = chip.dataset.cat;
      Array.prototype.forEach.call(filters.children, function (c) {
        c.setAttribute('aria-pressed', String(c === chip));
      });
      Array.prototype.forEach.call(projectGrid.children, function (card) {
        card.hidden = chosen !== 'all' && card.dataset.cat !== chosen;
        if (!card.hidden) card.classList.add('in');
      });
    });
  }

  /* ---------- Skills ---------- */
  var skillsGrid = document.getElementById('skills-grid');
  if (skillsGrid && typeof SKILLS !== 'undefined') {
    SKILLS.forEach(function (group) {
      var box = el('div', 'skill reveal');
      box.appendChild(el('h3', '', group.group));
      box.appendChild(tagList(group.items));
      skillsGrid.appendChild(box);
      reveal(box);
    });
  }

  document.querySelectorAll('.reveal').forEach(reveal);

  /* ---------- Contact ---------- */
  var copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.dataset.email;
      var done = function (label) {
        copyBtn.textContent = label;
        setTimeout(function () { copyBtn.textContent = 'Copy email'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { done('Copied'); },
          function () { done('Press Ctrl+C to copy'); }
        );
      } else {
        done(email);
      }
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Light curve (simulated data, illustration only) ---------- */
  (function lightCurve() {
    var canvas = document.getElementById('lightcurve');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');

    var STEP = 5;          // px between observations
    var PERIOD = 236;      // px between transits
    var DURATION = 30;     // px of full-depth transit
    var EDGE = 9;          // px of ingress / egress
    var DEPTH = 0.011;     // fraction of brightness lost in transit
    var SIGMA = 0.0021;    // noise level
    var SPEED = 0.35;      // px per frame

    var w = 0, h = 0, offset = 0, frame = null, onScreen = true;
    var colors = {};

    function readColors() {
      var css = getComputedStyle(root);
      colors.muted = css.getPropertyValue('--muted').trim();
      colors.line = css.getPropertyValue('--line').trim();
      colors.accent = css.getPropertyValue('--accent').trim();
      colors.signal = css.getPropertyValue('--signal').trim();
      colors.signalSoft = css.getPropertyValue('--signal-soft').trim();
    }

    // Repeatable pseudo-random noise, so each point keeps its value as it scrolls.
    function rand(i) {
      var x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }
    function noise(i) {
      return (rand(i) + rand(i + 0.37) + rand(i + 0.71) - 1.5) * 2;
    }

    function model(x) {
      var phase = ((x % PERIOD) + PERIOD) % PERIOD;
      var d = Math.abs(phase - PERIOD / 2);
      var half = DURATION / 2;
      if (d >= half + EDGE) return 1;
      if (d <= half) return 1 - DEPTH;
      var t = (d - half) / EDGE;
      return 1 - DEPTH * (0.5 + 0.5 * Math.cos(Math.PI * t));
    }

    var TOP = 1 + DEPTH * 0.85;
    var BOTTOM = 1 - DEPTH * 1.75;
    function y(flux) {
      var pad = 22;
      return pad + (TOP - flux) / (TOP - BOTTOM) * (h - pad * 2);
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      ctx.font = '11px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';

      // Reference lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.line;
      ctx.fillStyle = colors.muted;
      [1, 1 - DEPTH].forEach(function (level) {
        var ly = Math.round(y(level)) + 0.5;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(52, ly);
        ctx.lineTo(w, ly);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillText(level.toFixed(3), 10, ly);
      });

      // Transit windows
      var first = Math.floor(offset / PERIOD) - 1;
      var last = Math.ceil((offset + w) / PERIOD) + 1;
      for (var k = first; k <= last; k++) {
        var centre = k * PERIOD + PERIOD / 2 - offset;
        var left = centre - DURATION / 2 - EDGE;
        var width = DURATION + EDGE * 2;
        if (left > w || left + width < 52) continue;
        ctx.fillStyle = colors.signalSoft;
        ctx.fillRect(Math.max(left, 52), 12, Math.min(width, left + width - 52), h - 24);
        if (centre > 80 && centre < w - 30) {
          ctx.fillStyle = colors.signal;
          ctx.textAlign = 'center';
          ctx.fillText('transit', centre, h - 12);
          ctx.textAlign = 'start';
        }
      }

      // Observations
      ctx.fillStyle = colors.muted;
      ctx.globalAlpha = 0.6;
      var i0 = Math.floor(offset / STEP);
      var i1 = Math.ceil((offset + w) / STEP);
      for (var i = i0; i <= i1; i++) {
        var px = i * STEP - offset;
        if (px < 54) continue;
        var flux = model(i * STEP) + noise(i) * SIGMA;
        ctx.beginPath();
        ctx.arc(px, y(flux), 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Fitted model
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var x = 54; x <= w; x += 2) {
        var my = y(model(x + offset));
        if (x === 54) ctx.moveTo(x, my); else ctx.lineTo(x, my);
      }
      ctx.stroke();
    }

    function tick() {
      offset += SPEED;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function start() {
      if (reduceMotion || frame !== null || !onScreen || document.hidden) return;
      frame = requestAnimationFrame(tick);
    }
    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }

    readColors();
    themeListeners.push(function () { readColors(); draw(); });

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize);
    resize();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    start();
  })();
})();
