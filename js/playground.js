/*
  Live model demo: a small neural network trained in the browser.

  Network:   2 inputs -> 8 tanh -> 8 tanh -> 1 sigmoid
  Loss:      binary cross-entropy
  Optimiser: Adam, full-batch gradient descent
  Data:      a toy 2D dataset, split 75% train / 25% test

  No library is used. forward() is the forward pass and trainStep() is
  backpropagation plus the Adam update.
*/
(function () {
  'use strict';

  var stage = document.getElementById('nn-stage');
  var lossCanvas = document.getElementById('nn-loss');
  if (!stage || !lossCanvas || !stage.getContext) return;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sctx = stage.getContext('2d');
  var lctx = lossCanvas.getContext('2d');

  var ui = {
    epoch: document.getElementById('nn-epoch'),
    loss: document.getElementById('nn-lossval'),
    train: document.getElementById('nn-train'),
    test: document.getElementById('nn-test'),
    toggle: document.getElementById('nn-toggle'),
    reset: document.getElementById('nn-reset'),
    datasets: document.getElementById('nn-datasets'),
    hover: document.getElementById('nn-hover'),
    status: document.getElementById('nn-status'),
  };

  var SIZES = [2, 8, 8, 1];
  var LEARNING_RATE = 0.03;
  var MAX_EPOCHS = 400;
  var STEPS_PER_FRAME = 2;
  var POINTS = 220;
  var DOMAIN = 1.15;           // the plot covers -DOMAIN..DOMAIN on both axes
  var HOVER_HINT = 'Hover or tap the chart to read a value';

  /* ---------- Random numbers (seeded, so every visit looks the same) ---------- */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gaussian(rng) {
    return Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  }

  /* ---------- Toy datasets ---------- */
  var DATASETS = {
    moons: function (rng, i) {
      var label = i % 2;
      var t = rng() * Math.PI;
      var x = label ? 1 - Math.cos(t) : Math.cos(t);
      var y = label ? 0.5 - Math.sin(t) : Math.sin(t);
      return [(x - 0.5) * 0.62 + gaussian(rng) * 0.07, (y - 0.25) * 0.85 + gaussian(rng) * 0.07, label];
    },
    circles: function (rng, i) {
      var label = i % 2;
      var r = label ? 0.3 : 0.8;
      var a = rng() * Math.PI * 2;
      return [r * Math.cos(a) + gaussian(rng) * 0.07, r * Math.sin(a) + gaussian(rng) * 0.07, label];
    },
    xor: function (rng) {
      var x, y;
      do {
        x = (rng() * 2 - 1) * 0.9;
        y = (rng() * 2 - 1) * 0.9;
      } while (Math.abs(x) < 0.07 || Math.abs(y) < 0.07);
      return [x, y, x * y > 0 ? 1 : 0];
    },
  };

  function makeData(name) {
    var rng = mulberry32(7);
    var train = [], test = [];
    for (var i = 0; i < POINTS; i++) {
      var point = DATASETS[name](rng, i);
      // Every fourth pair of points is held out, which keeps both classes balanced.
      if (i % 8 < 2) test.push(point); else train.push(point);
    }
    return { train: train, test: test };
  }

  /* ---------- The network ---------- */
  function makeNet() {
    var rng = mulberry32(42);
    var layers = [], acts = [new Float64Array(SIZES[0])], deltas = [];
    for (var l = 0; l < SIZES.length - 1; l++) {
      var nIn = SIZES[l], nOut = SIZES[l + 1];
      var W = new Float64Array(nIn * nOut);
      for (var k = 0; k < W.length; k++) W[k] = gaussian(rng) * Math.sqrt(1 / nIn);
      layers.push({
        nIn: nIn, nOut: nOut, W: W, b: new Float64Array(nOut),
        gW: new Float64Array(W.length), gb: new Float64Array(nOut),
        mW: new Float64Array(W.length), vW: new Float64Array(W.length),
        mb: new Float64Array(nOut), vb: new Float64Array(nOut),
      });
      acts.push(new Float64Array(nOut));
      deltas.push(new Float64Array(nOut));
    }
    return { layers: layers, acts: acts, deltas: deltas, step: 0 };
  }

  // Forward pass: returns the predicted probability of class 1.
  function forward(net, x, y) {
    var acts = net.acts, last = net.layers.length - 1;
    acts[0][0] = x; acts[0][1] = y;
    for (var l = 0; l <= last; l++) {
      var L = net.layers[l], input = acts[l], out = acts[l + 1];
      for (var j = 0; j < L.nOut; j++) {
        var sum = L.b[j];
        for (var i = 0; i < L.nIn; i++) sum += L.W[j * L.nIn + i] * input[i];
        out[j] = l === last ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
    }
    return acts[last + 1][0];
  }

  function adam(params, grads, m, v, n, t) {
    var b1 = 0.9, b2 = 0.999;
    for (var k = 0; k < params.length; k++) {
      var g = grads[k] / n;
      m[k] = b1 * m[k] + (1 - b1) * g;
      v[k] = b2 * v[k] + (1 - b2) * g * g;
      var mHat = m[k] / (1 - Math.pow(b1, t));
      var vHat = v[k] / (1 - Math.pow(b2, t));
      params[k] -= LEARNING_RATE * mHat / (Math.sqrt(vHat) + 1e-8);
      grads[k] = 0;
    }
  }

  // One epoch of full-batch gradient descent. Returns the mean loss.
  function trainStep(net, points) {
    var last = net.layers.length - 1, loss = 0, l, i, j, L;
    for (var p = 0; p < points.length; p++) {
      var target = points[p][2];
      var pred = forward(net, points[p][0], points[p][1]);
      loss -= target * Math.log(pred + 1e-9) + (1 - target) * Math.log(1 - pred + 1e-9);

      // Backpropagation. For sigmoid + cross-entropy the output error is simply pred - target.
      net.deltas[last][0] = pred - target;
      for (l = last; l >= 0; l--) {
        L = net.layers[l];
        var input = net.acts[l], delta = net.deltas[l];
        for (j = 0; j < L.nOut; j++) {
          L.gb[j] += delta[j];
          for (i = 0; i < L.nIn; i++) L.gW[j * L.nIn + i] += delta[j] * input[i];
        }
        if (l > 0) {
          var prev = net.deltas[l - 1];
          for (i = 0; i < L.nIn; i++) {
            var sum = 0;
            for (j = 0; j < L.nOut; j++) sum += L.W[j * L.nIn + i] * delta[j];
            prev[i] = sum * (1 - input[i] * input[i]);   // derivative of tanh
          }
        }
      }
    }
    net.step++;
    for (l = 0; l <= last; l++) {
      L = net.layers[l];
      adam(L.W, L.gW, L.mW, L.vW, points.length, net.step);
      adam(L.b, L.gb, L.mb, L.vb, points.length, net.step);
    }
    return loss / points.length;
  }

  function accuracy(net, points) {
    var correct = 0;
    for (var p = 0; p < points.length; p++) {
      if ((forward(net, points[p][0], points[p][1]) > 0.5 ? 1 : 0) === points[p][2]) correct++;
    }
    return correct / points.length;
  }

  /* ---------- State ---------- */
  var state = { dataset: 'moons', data: null, net: null, epoch: 0, losses: [], hover: null };
  var running = false, frame = null, onScreen = false, userPaused = false;
  var colors = {};
  var sw = 0, sh = 0, lw = 0, lh = 0;

  var FIELD = 56;   // resolution of the prediction background
  var field = { canvas: document.createElement('canvas') };
  field.canvas.width = field.canvas.height = FIELD;
  field.ctx = field.canvas.getContext('2d');
  field.pixels = field.ctx.createImageData(FIELD, FIELD);

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.replace(/(.)/g, '$1$1');
    var n = parseInt(hex, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function readColors() {
    var css = getComputedStyle(root);
    var get = function (name) { return css.getPropertyValue(name).trim(); };
    colors.classes = [get('--series-2'), get('--series-1')];   // class 0, class 1
    colors.rgb = colors.classes.map(hexToRgb);
    colors.surface = get('--surface');
    colors.muted = get('--muted');
    colors.line = get('--line');
    colors.ink = get('--ink');
  }

  /* ---------- Drawing ---------- */
  function fit(canvas, ctx) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return rect;
  }
  function resize() {
    var a = fit(stage, sctx); sw = a.width; sh = a.height;
    var b = fit(lossCanvas, lctx); lw = b.width; lh = b.height;
    draw();
  }

  function drawStage() {
    if (!sw) return;
    sctx.clearRect(0, 0, sw, sh);
    var px = function (v) { return (v + DOMAIN) / (2 * DOMAIN) * sw; };
    var py = function (v) { return (DOMAIN - v) / (2 * DOMAIN) * sh; };

    // What the model currently believes. The network is sampled on a coarse grid,
    // painted into a tiny off-screen image, then scaled up smoothly.
    // Stronger colour = more confident.
    var data = field.pixels.data;
    for (var gy = 0; gy < FIELD; gy++) {
      for (var gx = 0; gx < FIELD; gx++) {
        var x = -DOMAIN + (gx + 0.5) / FIELD * 2 * DOMAIN;
        var y = DOMAIN - (gy + 0.5) / FIELD * 2 * DOMAIN;
        var p = forward(state.net, x, y);
        var rgb = colors.rgb[p > 0.5 ? 1 : 0];
        var o = (gy * FIELD + gx) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2];
        data[o + 3] = Math.round(255 * (0.04 + 0.32 * Math.abs(p - 0.5) * 2));
      }
    }
    field.ctx.putImageData(field.pixels, 0, 0);
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(field.canvas, 0, 0, sw, sh);

    // Training points are filled, held-out test points are rings.
    state.data.train.forEach(function (pt) {
      sctx.beginPath();
      sctx.arc(px(pt[0]), py(pt[1]), 4, 0, Math.PI * 2);
      sctx.fillStyle = colors.classes[pt[2]];
      sctx.fill();
      sctx.lineWidth = 1.5;
      sctx.strokeStyle = colors.surface;
      sctx.stroke();
    });
    state.data.test.forEach(function (pt) {
      sctx.beginPath();
      sctx.arc(px(pt[0]), py(pt[1]), 4, 0, Math.PI * 2);
      sctx.fillStyle = colors.surface;
      sctx.fill();
      sctx.lineWidth = 2;
      sctx.strokeStyle = colors.classes[pt[2]];
      sctx.stroke();
    });
  }

  var PAD = { left: 38, right: 14, top: 10, bottom: 22 };
  function lossScale() {
    var top = Math.max(0.7, state.losses.length ? state.losses[0] : 0.7);
    return {
      x: function (epoch) { return PAD.left + epoch / MAX_EPOCHS * (lw - PAD.left - PAD.right); },
      y: function (loss) { return PAD.top + (1 - Math.min(loss, top) / top) * (lh - PAD.top - PAD.bottom); },
      top: top,
    };
  }

  function drawLoss() {
    if (!lw) return;
    lctx.clearRect(0, 0, lw, lh);
    var s = lossScale();
    lctx.font = '11px "IBM Plex Mono", ui-monospace, monospace';
    lctx.lineWidth = 1;

    // Axes: recessive, labelled at the ends only.
    lctx.strokeStyle = colors.line;
    lctx.fillStyle = colors.muted;
    lctx.textBaseline = 'middle';
    lctx.textAlign = 'right';
    [0, s.top].forEach(function (v) {
      var gy = Math.round(s.y(v)) + 0.5;
      lctx.beginPath(); lctx.moveTo(PAD.left, gy); lctx.lineTo(lw - PAD.right, gy); lctx.stroke();
      lctx.fillText(v.toFixed(1), PAD.left - 8, gy);
    });
    lctx.textBaseline = 'alphabetic';
    lctx.textAlign = 'left';
    lctx.fillText('0', PAD.left, lh - 5);
    lctx.textAlign = 'right';
    lctx.fillText(MAX_EPOCHS + ' epochs', lw - PAD.right, lh - 5);

    if (!state.losses.length) return;

    lctx.strokeStyle = colors.classes[1];
    lctx.lineWidth = 2;
    lctx.lineJoin = 'round';
    lctx.beginPath();
    state.losses.forEach(function (loss, i) {
      if (i === 0) lctx.moveTo(s.x(1), s.y(loss)); else lctx.lineTo(s.x(i + 1), s.y(loss));
    });
    lctx.stroke();

    // Marker on the hovered epoch, or on the latest one.
    var index = state.hover !== null ? Math.min(state.hover, state.losses.length - 1) : state.losses.length - 1;
    var mx = s.x(index + 1), my = s.y(state.losses[index]);
    if (state.hover !== null) {
      lctx.strokeStyle = colors.muted;
      lctx.lineWidth = 1;
      lctx.beginPath(); lctx.moveTo(Math.round(mx) + 0.5, PAD.top); lctx.lineTo(Math.round(mx) + 0.5, lh - PAD.bottom); lctx.stroke();
    }
    lctx.beginPath();
    lctx.arc(mx, my, 4.5, 0, Math.PI * 2);
    lctx.fillStyle = colors.classes[1];
    lctx.fill();
    lctx.lineWidth = 2;
    lctx.strokeStyle = colors.surface;
    lctx.stroke();
  }

  function percent(v) { return (v * 100).toFixed(1) + '%'; }

  function draw() {
    if (!state.net) return;
    drawStage();
    drawLoss();
    ui.epoch.textContent = state.epoch + ' / ' + MAX_EPOCHS;
    ui.loss.textContent = state.losses.length ? state.losses[state.losses.length - 1].toFixed(4) : '0.0000';
    ui.train.textContent = percent(accuracy(state.net, state.data.train));
    ui.test.textContent = percent(accuracy(state.net, state.data.test));
  }

  /* ---------- Training loop ---------- */
  function setStatus(text) { ui.status.textContent = text; }

  function tick() {
    for (var i = 0; i < STEPS_PER_FRAME && state.epoch < MAX_EPOCHS; i++) {
      state.losses.push(trainStep(state.net, state.data.train));
      state.epoch++;
    }
    draw();
    if (state.epoch >= MAX_EPOCHS) {
      running = false;
      frame = null;
      ui.toggle.textContent = 'Train again';
      setStatus('Finished ' + MAX_EPOCHS + ' epochs. The rings are test points the network never trained on.');
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (running) return;
    if (state.epoch >= MAX_EPOCHS) reset(false);
    running = true;
    ui.toggle.textContent = 'Pause';
    setStatus('Training on ' + state.data.train.length + ' points, testing on ' + state.data.test.length + '.');
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (!running) return;
    running = false;
    ui.toggle.textContent = state.epoch ? 'Resume' : 'Train';
    if (state.epoch) setStatus('Paused at epoch ' + state.epoch + '.');
  }

  function reset(redraw) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    running = false;
    state.data = makeData(state.dataset);
    state.net = makeNet();
    state.epoch = 0;
    state.losses = [];
    state.hover = null;
    ui.toggle.textContent = 'Train';
    ui.hover.textContent = HOVER_HINT;
    setStatus('Untrained network: the weights are random, so accuracy starts near chance.');
    if (redraw !== false) draw();
  }

  /* ---------- Controls ---------- */
  ui.toggle.addEventListener('click', function () {
    if (running) { userPaused = true; pause(); }
    else { userPaused = false; play(); }
  });
  ui.reset.addEventListener('click', function () {
    userPaused = true;
    reset();
  });
  ui.datasets.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (!chip) return;
    Array.prototype.forEach.call(ui.datasets.children, function (c) {
      c.setAttribute('aria-pressed', String(c === chip));
    });
    state.dataset = chip.dataset.set;
    reset();
    userPaused = false;
    play();
  });

  function hoverAt(clientX) {
    if (!state.losses.length) return;
    var rect = lossCanvas.getBoundingClientRect();
    var ratio = (clientX - rect.left - PAD.left) / (rect.width - PAD.left - PAD.right);
    var index = Math.round(ratio * MAX_EPOCHS) - 1;
    state.hover = Math.max(0, Math.min(state.losses.length - 1, index));
    ui.hover.textContent = 'Epoch ' + (state.hover + 1) + ': loss ' + state.losses[state.hover].toFixed(4);
    if (!running) drawLoss();
  }
  lossCanvas.addEventListener('pointermove', function (e) { hoverAt(e.clientX); });
  lossCanvas.addEventListener('pointerdown', function (e) { hoverAt(e.clientX); });
  lossCanvas.addEventListener('pointerleave', function () {
    state.hover = null;
    ui.hover.textContent = HOVER_HINT;
    if (!running) drawLoss();
  });

  /* ---------- Start-up ---------- */
  readColors();
  reset(false);
  document.addEventListener('themechange', function () { readColors(); draw(); });

  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(resize);
    ro.observe(stage);
    ro.observe(lossCanvas);
  } else {
    window.addEventListener('resize', resize);
  }
  resize();

  // Train automatically the first time the demo scrolls into view, and stop when it leaves.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen && !document.hidden && !userPaused && !reduceMotion && state.epoch < MAX_EPOCHS) play();
      else if (!onScreen && running) pause();
    }, { threshold: 0.35 }).observe(stage);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && running) pause();
    else if (!document.hidden && onScreen && !userPaused && !reduceMotion && state.epoch < MAX_EPOCHS) play();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();
