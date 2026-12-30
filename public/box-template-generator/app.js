/* The tool: size form, previews, downloads and quote form for the box named in <body data-box>.
   Sizes are kept in mm; units only affect display. */
(function () {
  'use strict';
  var G = window.BoxGeometry, X = window.BoxExports, B = window.Boxes;
  var $ = function (id) { return document.getElementById(id); };
  // A shared link carries the size. Otherwise use what this page kept, so a refresh or the back button does not lose it.
  var ADDRESS = location.search || (history.state && history.state.design) || '';
  var ROOT = document.body.dataset.root, BOX = document.body.dataset.box, NAME = document.body.dataset.name, FILE = document.body.dataset.file;
  var STYLE = B.STYLES[BOX], FIELDS = STYLE.fields;
  var UNIT = { mm: { k: 1, dp: 1 }, cm: { k: 10, dp: 2 }, 'in': { k: 25.4, dp: 3 } };
  var PRESETS = STYLE.stock ? STYLE.stock : STYLE.rigid ? [['grey-1.5', 1.5, 'Greyboard'], ['grey-2', 2, 'Greyboard'], ['grey-2.5', 2.5, 'Greyboard']] :
    [['cardstock', 0.5, 'Cardstock'], ['e-flute', 1.5, 'E-flute'], ['b-flute', 3, 'B-flute']];

  var state = { v: {}, t: STYLE.t[0], type: 'inside', unit: 'mm' };
  FIELDS.forEach(function (f) { state.v[f[0]] = f[2]; });
  var bad = {};          // field -> message, for text that is not a number
  var geo = null, valid = true, view = '2d', box3d = null, zoom = 1, pan = [0, 0];
  // Mockup look. Nothing is added to links or quotes until the visitor changes it.
  var look = { paper: STYLE.paper ? STYLE.paper : STYLE.rigid ? 'colour' : STYLE.t[0] >= 1 ? 'kraft' : 'white', colour: '#1d4a3c', finish: STYLE.rigid ? 'matte' : 'none', changed: false }, art = null;

  function round(v, dp) { return String(+v.toFixed(dp)); }
  function show(mm) { return round(mm / UNIT[state.unit].k, UNIT[state.unit].dp); }
  function isCount(f) { return f[5] === 'n'; }
  /* "200 × 150 × 50 mm, lid height 25 mm" or "6 sides, side 50 mm, height 100 mm" */
  function describe(v) {
    var out = [], used = {};
    if (v.l != null) { out.push([v.l, v.w, v.h].map(show).join(' × ') + ' ' + state.unit); used = { l: 1, w: 1, h: 1 }; }
    FIELDS.forEach(function (f) {
      if (used[f[0]]) return;
      out.push(isCount(f) ? v[f[0]] + ' ' + f[1].toLowerCase() : f[1].toLowerCase() + ' ' + show(v[f[0]]) + ' ' + state.unit);
    });
    return out.join(', ');
  }

  /* Accepts 7.5, 7,5 and fractions such as 7 7/8. */
  function parse(text) {
    var s = text.trim().replace(',', '.'), m = s.match(/^(?:(\d+)[\s-]+)?(\d+)\/(\d+)$/);
    if (m && +m[3]) return (+(m[1] || 0)) + m[2] / m[3];
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }

  /* ---------- State in and out of the page address ---------- */
  function readAddress() {
    var q = new URLSearchParams(ADDRESS);
    if (UNIT[q.get('unit')]) state.unit = q.get('unit');
    if (q.get('type') === 'outside' && STYLE.off) state.type = 'outside';
    FIELDS.forEach(function (f) { var v = q.has(f[0]) ? parse(q.get(f[0])) : NaN; if (v > 0) state.v[f[0]] = v; });
    var t = q.has('t') ? parse(q.get('t')) : NaN;
    if (t > 0) state.t = t;
    STYLE.options.forEach(function (o) { $('opt-' + o[0]).checked = q.get(o[0]) === '1'; });
    var m = (q.get('look') || '').match(/^(kraft|white|black|[0-9a-f]{6})-(none|matte|gloss)$/);
    if (m) { look.changed = true; look.finish = m[2]; if (m[1].length === 6) { look.paper = 'colour'; look.colour = '#' + m[1]; } else look.paper = m[1]; }
  }
  function options() {
    var o = {};
    STYLE.options.forEach(function (x) { o[x[0]] = $('opt-' + x[0]).checked; });
    return o;
  }
  function query() {
    var q = FIELDS.map(function (f) { return f[0] + '=' + round(state.v[f[0]], 3); }).join('&') + '&t=' + round(state.t, 3), o = options();
    Object.keys(o).forEach(function (k) { if (o[k]) q += '&' + k + '=1'; });
    if (state.type === 'outside') q += '&type=outside';
    if (state.unit !== 'mm') q += '&unit=' + state.unit;
    if (look.changed) q += '&look=' + (look.paper === 'colour' ? look.colour.slice(1) : look.paper) + '-' + look.finish;
    return q;
  }
  function designLink() { return location.href.split(/[?#]/)[0] + '?' + query(); }

  /* ---------- Form ---------- */
  FIELDS.forEach(function (f) {
    var d = document.createElement('div'), k = f[0];
    d.innerHTML = '<label for="f-' + k + '">' + f[1] + '</label><span class="with-unit"><input id="f-' + k + '" autocomplete="off" inputmode="' +
      (isCount(f) ? 'numeric' : 'decimal') + '" aria-describedby="f-' + k + '-err">' + (isCount(f) ? '' : '<span class="u"></span>') +
      '</span><span class="err" id="f-' + k + '-err" aria-live="polite"></span>';
    $('fields').appendChild(d);
  });
  $('fields').classList.toggle('two', FIELDS.length === 4 || FIELDS.length === 2);
  STYLE.options.forEach(function (o) {
    var l = document.createElement('label');
    l.className = 'check';
    l.innerHTML = '<input type="checkbox" id="opt-' + o[0] + '">' + o[1];
    $('options').appendChild(l);
  });
  $('options').hidden = !STYLE.options.length;
  $('type').hidden = $('out-t').hidden = $('read-outside').hidden = !STYLE.off;
  PRESETS.concat([['custom', 0, 'Custom thickness']]).forEach(function (p) {
    var o = new Option(p[2] + (p[1] ? ', ' + p[1] + ' mm' : ''), p[0]);
    if (p[1] && (p[1] > STYLE.t[2] || p[1] < STYLE.t[1])) { o.disabled = true; o.text += p[1] > STYLE.t[2] ? ', too thick for this box' : ', too thin for this box'; }
    $('material').add(o);
  });
  document.querySelectorAll('[data-rigid]').forEach(function (e) { e.hidden = !STYLE.rigid; });
  if (STYLE.tear) $('tear-key').hidden = false;
  if (STYLE.markName) { $('mark-key').hidden = false; $('mark-name').textContent = STYLE.markName; }
  if (STYLE.rigid) { $('fold-name').textContent = 'Fold or V-groove'; $('sheet-t').textContent = 'Full drawing'; $('full-t').textContent = 'Board page, paper page'; }
  $('open-end').textContent = STYLE.openEnd || 'Flat';

  function offsets() { return state.type === 'outside' ? B.offsets(BOX, state.v, state.t) : {}; }
  function insideSize() {
    var o = offsets(), v = {};
    FIELDS.forEach(function (f) { v[f[0]] = state.v[f[0]] - (o[f[0]] || 0); });
    return v;
  }
  function fillInputs() {
    FIELDS.forEach(function (f) { if (!bad[f[0]]) $('f-' + f[0]).value = isCount(f) ? round(state.v[f[0]], 2) : show(state.v[f[0]]); });
    if (!bad.t) $('t').value = round(state.t, 2);
    document.querySelectorAll('.u').forEach(function (e) { e.textContent = state.unit; });
  }
  function setPreset() {
    var p = PRESETS.filter(function (p) { return Math.abs(p[1] - state.t) < 1e-9; })[0];
    $('material').value = p && !$('material').querySelector('[value="' + p[0] + '"]').disabled ? p[0] : 'custom';
    $('custom').hidden = $('material').value !== 'custom';
  }
  function materialName() {
    var o = $('material').value, p = PRESETS.filter(function (p) { return p[0] === o; })[0];
    return (p ? p[2] : STYLE.stock ? 'Custom' : 'Custom board') + ', ' + round(state.t, 2) + ' mm';
  }
  function validate() {
    var msgs = {}, e = 1e-6, o;
    if (bad.t) msgs.t = bad.t;
    else if (state.t < STYLE.t[1] - e || state.t > STYLE.t[2] + e) msgs.t = 'Thickness must be ' + STYLE.t[1] + ' to ' + STYLE.t[2] + ' mm for this box.';
    // Whole-number fields first: the side count changes the outside allowance.
    FIELDS.forEach(function (f) {
      if (!isCount(f)) return;
      var v = state.v[f[0]];
      msgs[f[0]] = bad[f[0]] || (v < f[3] || v > f[4] || v % 1 ? f[1] + ' must be a whole number from ' + f[3] + ' to ' + f[4] + '.' : '');
    });
    o = Object.keys(msgs).some(function (k) { return msgs[k]; }) ? {} : offsets();
    FIELDS.forEach(function (f) {
      if (isCount(f)) return;
      var k = f[0], add = o[k] || 0, v = state.v[k];
      msgs[k] = bad[k] || (v < f[3] + add - e || v > f[4] + add + e ? f[1] + ' must be ' + show(f[3] + add) + ' to ' + show(f[4] + add) + ' ' + state.unit + '.' : '');
    });
    if (STYLE.rule && !Object.keys(msgs).some(function (k) { return msgs[k]; })) {
      var r = STYLE.rule(insideSize());
      if (r) msgs[r[0]] = r[1];
    }
    valid = true;
    FIELDS.map(function (f) { return ['f-' + f[0], msgs[f[0]]]; }).concat([['t', msgs.t]]).forEach(function (x) {
      $(x[0]).setAttribute('aria-invalid', x[1] ? 'true' : 'false');
      $(x[0] + '-err').textContent = x[1] || '';
      if (x[1]) valid = false;
    });
  }

  function update() {
    validate();
    $('stale').hidden = valid;
    document.querySelectorAll('[data-dl]').forEach(function (b) { b.disabled = !valid; });
    $('copy').disabled = !valid;
    if (!valid) return;
    var s = insideSize(), off = STYLE.off ? B.offsets(BOX, s, state.t) : {}, o = {};
    FIELDS.forEach(function (f) { o[f[0]] = s[f[0]] + (off[f[0]] || 0); });
    geo = B.build(BOX, s, state.t, options());
    geo.inside = s; geo.outside = o;
    $('read-inside').textContent = describe(s);
    $('read-outside').textContent = describe(o);
    $('read-sheet').textContent = show(geo.width) + ' × ' + show(geo.height) + ' ' + state.unit + (geo.outlines.length > 1 ? ', ' + geo.outlines.length + ' pieces' : '');
    pages();
    draw2d();
    if (box3d) feed3d();
    showLook();
    $('q-size').textContent = describe(state.v) + (STYLE.off ? ' (' + state.type + ')' : '');
    $('q-material').textContent = materialName();
    address();
  }
  function address() {
    // The address stays short. Copy link gives the full one.
    try { history.replaceState({ design: query() }, '', location.pathname + location.hash); } catch (e) { /* not allowed for local files in some browsers */ }
  }
  window.addEventListener('hashchange', function () { if (geo && valid) address(); });
  function pages() {
    var n = X.tileCount(geo, $('paper').value, $('bleed').checked);
    $('tiles').textContent = n + ' ' + X.PAPER[$('paper').value].name + (n === 1 ? ' page' : ' pages');
  }

  function onType(input, key, name, scale, whole) {
    input.addEventListener('input', function () {
      var v = parse(this.value);
      delete bad[key];
      if (this.value.trim() === '') bad[key] = 'Enter the ' + name.toLowerCase() + '.';
      else if (!(v >= 0)) bad[key] = 'Use numbers only, such as ' + (whole ? '6.' : state.unit === 'in' && key !== 't' ? '7.5 or 7 1/2.' : '7.5.');
      else if (key === 't') state.t = v;
      else state.v[key] = v * scale();
      update();
    });
  }
  FIELDS.forEach(function (f) { onType($('f-' + f[0]), f[0], f[1], function () { return isCount(f) ? 1 : UNIT[state.unit].k; }, isCount(f)); });
  onType($('t'), 't', 'thickness', null, false);
  document.querySelectorAll('[name=unit]').forEach(function (r) {
    r.addEventListener('change', function () { state.unit = r.value; fillInputs(); update(); });
  });
  document.querySelectorAll('[name=type]').forEach(function (r) {
    r.addEventListener('change', function () { state.type = r.value; update(); });
  });
  STYLE.options.forEach(function (o) { $('opt-' + o[0]).addEventListener('change', update); });
  $('material').addEventListener('change', function () {
    var v = this.value, p = PRESETS.filter(function (p) { return p[0] === v; })[0];
    $('custom').hidden = !!p;
    delete bad.t;
    if (p) state.t = p[1];
    $('t').value = round(state.t, 2);
    if (!p) $('t').focus();
    update();
  });
  $('box').addEventListener('change', function () {
    var to = ROOT + this.value + (location.protocol === 'file:' ? 'index.html' : '');
    location.href = to + (state.unit !== 'mm' ? '?unit=' + state.unit : '');
  });

  /* ---------- 2D preview ---------- */
  var NS = 'http://www.w3.org/2000/svg', svg = $('flat');
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  function lines(g, target, bleed) {
    var p = X.paths(g, bleed);
    p.bleed.forEach(function (d) { el('path', { d: d, 'class': 'bleed' }, target); });
    // Marks go under the cut lines on flat packs, and over the board on rigid boxes.
    function marks() { p.mark.forEach(function (d) { el('path', { d: d, 'class': 'mark' }, target); }); }
    if (!g.rigid) marks();
    p.cut.forEach(function (d, i) { el('path', { d: d, 'class': i >= g.outlines.length ? 'cut slot' : g.rigid && !g.outlines[i].wrap ? 'cut board' : 'cut' }, target); });
    if (g.rigid) marks();
    p.crease.forEach(function (d) { el('path', { d: d, 'class': 'crease' }, target); });
    p.tear.forEach(function (d) { el('path', { d: d, 'class': 'tear' }, target); });
  }
  function draw2d() {
    svg.replaceChildren();
    lines(geo, svg, $('bleed').checked);
    var big = Math.max(geo.width, geo.height) / 36;
    geo.panels.forEach(function (q) {
      var size = show(q.size[0]) + ' × ' + show(q.size[1]), long = Math.max(q.label.length * 1.05, size.length);
      function fit(w, h) { return Math.min(big, w * 0.9 / (long * 0.56), h * 0.9 / 2.5); }
      var flat = fit(q.w, q.h), up = fit(q.h, q.w), turn = up > flat * 1.3, f = turn ? up : flat;
      var g = el('g', { transform: 'translate(' + (q.x + q.w / 2) + ' ' + (q.y + q.h / 2) + ')' + (turn ? ' rotate(-90)' : '') }, svg);
      if (q.w < 14 || q.h < 14) {   // narrow strips get one small line, readable when zoomed
        f = Math.min(big, Math.min(q.w, q.h) * 0.62, Math.max(q.w, q.h) / (q.label.length + size.length) / 0.6);
        el('text', { y: f * 0.35, 'font-size': f, 'class': 'name' }, g, q.label + ' ' + size);
        return;
      }
      el('text', { y: -f * 0.2, 'font-size': f * 1.05, 'class': 'name' }, g, q.label);
      el('text', { y: f * 1.05, 'font-size': f * 0.92, 'class': 'size' }, g, size);
    });
    svg.setAttribute('aria-label', 'Flat template, ' + show(geo.width) + ' by ' + show(geo.height) + ' ' + state.unit);
    frame();
  }
  function frame() {
    if (!geo) return;
    var m = Math.max(geo.width, geo.height) * 0.03 + 4, w = (geo.width + 2 * m) / zoom, h = (geo.height + 2 * m) / zoom;
    var lx = geo.width / 2, ly = geo.height / 2;
    pan = [Math.max(-lx, Math.min(lx, pan[0])), Math.max(-ly, Math.min(ly, pan[1]))];
    svg.setAttribute('viewBox', [lx + pan[0] - w / 2, ly + pan[1] - h / 2, w, h].join(' '));
    svg.classList.toggle('zoomed', zoom > 1);
  }
  function setZoom(f) {
    if (view === '3d') { if (box3d) box3d.zoom(f); return; }
    if (f) zoom = Math.max(1, Math.min(16, zoom * f)); else zoom = 1;
    if (zoom === 1) pan = [0, 0];
    frame();
  }
  $('zin').addEventListener('click', function () { setZoom(1.4); });
  $('zout').addEventListener('click', function () { setZoom(1 / 1.4); });
  $('zfit').addEventListener('click', function () { setZoom(0); });
  var drag = null;
  svg.addEventListener('pointerdown', function (e) { if (zoom > 1) { drag = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); } });
  svg.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var k = svg.getScreenCTM().a;
    pan = [pan[0] - (e.clientX - drag[0]) / k, pan[1] - (e.clientY - drag[1]) / k];
    drag = [e.clientX, e.clientY];
    frame();
  });
  ['pointerup', 'pointercancel'].forEach(function (k) { svg.addEventListener(k, function () { drag = null; }); });
  $('stage').addEventListener('wheel', function (e) {
    if (!e.ctrlKey && !e.metaKey) return;   // plain scrolling still moves the page
    e.preventDefault(); setZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15);
  }, { passive: false });
  $('stage').addEventListener('keydown', function (e) {
    var step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.target !== this || e.ctrlKey || e.metaKey) return;
    if (e.key === '+' || e.key === '=') setZoom(1.4);
    else if (e.key === '-') setZoom(1 / 1.4);
    else if (e.key === '0') setZoom(0);
    else if (step && view === '3d' && box3d) box3d.turn(step[0] * 0.15, step[1] * 0.15);
    else if (step && view === '2d' && zoom > 1) { pan = [pan[0] + step[0] * geo.width / zoom / 8, pan[1] + step[1] * geo.height / zoom / 8]; frame(); }
    else return;
    e.preventDefault();
  });

  /* ---------- Small drawings in the box list, made when they scroll into view ---------- */
  function thumb(s) {
    var S = B.STYLES[s.dataset.thumb], v = {};
    S.fields.forEach(function (f) { v[f[0]] = f[2]; });
    var g = B.build(s.dataset.thumb, v, S.t[0], {}), m = Math.max(g.width, g.height) * 0.03;
    s.setAttribute('viewBox', [-m, -m, g.width + 2 * m, g.height + 2 * m].join(' '));
    lines(g, s, false);
  }
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (x) { if (x.isIntersecting) { seen.unobserve(x.target); thumb(x.target); } });
  }, { rootMargin: '300px' });
  document.querySelectorAll('[data-thumb]').forEach(function (s) { seen.observe(s); });

  /* ---------- 3D preview ---------- */
  function feed3d() {
    var s = state.type === 'outside' ? geo.outside : geo.inside;
    box3d.setBox(geo, state.t, ['x', 'y', 'z'].map(function (a) {
      var k = STYLE.axes[a], f = FIELDS.filter(function (f) { return f[0] === k; })[0];
      return f ? (k === 'a' ? f[1] : f[1][0]) + ' ' + show(s[k]) + ' ' + state.unit : '';
    }));
    box3d.setClosed(1 - $('open').value / 100);
    var f = box3d.faces(), was = $('mk-place').value;
    if (f.join() !== feed3d.faces) {
      feed3d.faces = f.join();
      $('mk-place').replaceChildren.apply($('mk-place'), f.map(function (n) { return new Option(n, n); }).concat(new Option('Whole design (artwork guide)', 'sheet')));
      $('mk-place').value = was || f[state.v.h > Math.max(state.v.l || 0, state.v.a || 0) && f.indexOf('Front') > 0 ? f.indexOf('Front') : 0];
      if (!$('mk-place').value) $('mk-place').selectedIndex = 0;
    }
    setLook(); setArt();
  }

  /* ---------- Mockup paper, finish and artwork ---------- */
  var PAPERS = { kraft: ['#b9966c', 'Kraft'], white: ['#f3f2ee', 'White'], black: ['#1d1d1f', 'Black'] };
  var FINISH = { none: ['Uncoated', 0.85, 0.25], matte: ['Matte', 0.5, 0.8], gloss: ['Gloss', 0.12, 1] };
  function showLook() {
    $('mk-paper').value = look.paper; $('mk-colour').value = look.colour; $('mk-finish').value = look.finish;
    $('mk-colour-box').hidden = look.paper !== 'colour';
    $('q-look').hidden = $('q-look-t').hidden = !look.changed;
    $('q-look').textContent = lookName();
  }
  function lookName() { return (look.paper === 'colour' ? 'Coloured paper ' + look.colour : PAPERS[look.paper][0 + 1]) + ', ' + FINISH[look.finish][0].toLowerCase(); }
  function setLook() {
    if (!box3d) return;
    var flutes = !STYLE.rigid && state.t >= 1, c = look.paper === 'colour' ? look.colour : PAPERS[look.paper][0], F = FINISH[look.finish], raw = look.finish === 'none';
    var inner = STYLE.rigid ? '#efe9dc' : look.paper === 'kraft' || flutes ? PAPERS.kraft[0] : look.paper === 'black' ? '#262628' : '#eeece6';
    box3d.setLook({ outer: c, inner: inner, core: flutes || look.paper === 'kraft' ? '#b08a5e' : look.paper === 'black' ? '#2a2a2c' : '#e6e2d8',
      rough: F[1], coat: F[2], grain: look.paper === 'kraft' ? (raw ? 1 : 0.6) : raw ? 0.35 : 0.12, flute: flutes ? state.t * 2.2 : 0 });
  }
  [['mk-paper', 'paper'], ['mk-colour', 'colour'], ['mk-finish', 'finish']].forEach(function (x) {
    $(x[0]).addEventListener('input', function () { look[x[1]] = this.value; look.changed = true; showLook(); setLook(); address(); });
  });
  /* Foil needs a shape: use the see-through parts of the picture, or its dark parts when it has none. */
  function foilCopy(src) {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = src.width; c.height = src.height; x.drawImage(src, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data, clear = 0, i;
    for (i = 3; i < p.length; i += 4) if (p[i] < 128) clear++;
    var cut = clear > p.length / 400;
    for (i = 0; i < p.length; i += 4) {
      if (!cut) p[i + 3] = Math.max(0, Math.min(255, (190 - (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11)) * 3));
      p[i] = p[i + 1] = p[i + 2] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function say3d(t) { $('mk-msg').textContent = t; }
  function setArt() {
    if (!box3d) return;
    $('mk-art').hidden = !art;
    if (!art) { box3d.setArt(null); return; }
    var foil = $('mk-ink').value, sheet = $('mk-place').value === 'sheet', R = geo.artArea || { w: geo.width, h: geo.height };
    if (foil && !art.foil) art.foil = foilCopy(art.canvas);
    $('mk-size-box').hidden = sheet;
    box3d.setArt({ canvas: foil ? art.foil : art.canvas, mode: sheet ? 'sheet' : 'logo', face: $('mk-place').value, size: $('mk-size').value / 100, foil: foil });
    var off = Math.abs(art.canvas.width / art.canvas.height / (R.w / R.h) - 1) > 0.02;
    if (sheet) say3d(off ? 'This picture is stretched, because its shape does not match the artwork guide. Export it at ' + round(R.w, 1) + ' \u00d7 ' + round(R.h, 1) + ' mm.' : 'Your design covers the whole sheet, as it would print.');
    else say3d('');
  }
  ['mk-place', 'mk-size', 'mk-ink'].forEach(function (id) { $(id).addEventListener('input', setArt); });
  $('mk-file').addEventListener('change', function () {
    var f = this.files[0], img = new Image(), url;
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) { say3d('Choose a PNG, JPG, WebP or SVG picture.'); this.value = ''; return; }
    if (f.size > 30e6) { say3d('This picture is over 30 MB. Choose a smaller one.'); this.value = ''; return; }
    url = URL.createObjectURL(f);
    img.onload = function () {
      var w = img.naturalWidth || 1000, h = img.naturalHeight || 1000, k = f.type === 'image/svg+xml' ? 2048 / Math.max(w, h) : Math.min(1, 2048 / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); art = { canvas: c }; setArt();
    };
    img.onerror = function () { URL.revokeObjectURL(url); say3d('This picture could not be opened. Try saving it again as PNG.'); };
    img.src = url;
  });
  $('mk-clear').addEventListener('click', function () { art = null; $('mk-file').value = ''; say3d(''); setArt(); $('mk-file').focus(); });
  $('mk-save').addEventListener('click', function () {
    if (!box3d) return;
    var btn = this;
    btn.disabled = true; btn.textContent = 'Saving';
    box3d.picture(2400, 1800, function (b) {
      btn.disabled = false; btn.textContent = 'Save picture';
      if (!b) { say3d('The picture could not be saved. Try again.'); return; }
      save(b, fileName() + '-mockup.png'); say3d('Saved ' + fileName() + '-mockup.png.');
      window.trackEvent('mockup_saved', { box: BOX });
    });
  });
  $('mk-guide').addEventListener('click', function () {
    if (!valid) return;
    save(new Blob([X.guide(geo, plainTitle())], { type: 'image/svg+xml' }), fileName() + '-artwork-guide.svg');
    say3d('Saved the artwork guide. Place your design on it, hide the guide lines, export at the same size, then choose that file here.');
  });
  $('solid').addEventListener('lost3d', function () { box3d = null; $('solid-msg').textContent = 'The 3D view stopped. Switch to 2D and back to start it again.'; });
  function start3d() {
    if (box3d) return;
    try { box3d = window.createBox3D($('solid')); } catch (e) { box3d = null; }
    if (!box3d) { $('solid-msg').textContent = 'This browser cannot show 3D. The 2D template and downloads still work.'; return; }
    $('solid-msg').textContent = '';
    feed3d();
  }
  function setView(v) {
    view = v;
    $('v2').setAttribute('aria-pressed', v === '2d');
    $('v3').setAttribute('aria-pressed', v === '3d');
    $('flat').toggleAttribute('hidden', v !== '2d');
    $('solid').hidden = $('opener').hidden = $('mock').hidden = v !== '3d';
    $('stage').classList.toggle('photo', v === '3d');
    $('legend').hidden = v !== '2d';
    if (v !== '3d') return;
    if (window.createBox3D) { start3d(); return; }
    $('solid-msg').textContent = 'Loading 3D view';
    var s = document.createElement('script');
    s.src = ROOT + 'box3d.js';
    s.onload = start3d;
    s.onerror = function () { s.remove(); $('solid-msg').textContent = 'The 3D view did not load. Check your connection, then switch to 2D and back.'; };
    document.head.appendChild(s);
  }
  $('v2').addEventListener('click', function () { setView('2d'); });
  $('v3').addEventListener('click', function () { setView('3d'); });
  $('open').addEventListener('input', function () { if (box3d) box3d.setClosed(1 - this.value / 100); });

  /* ---------- Downloads ---------- */
  function fileName() {
    return FILE + '-' + FIELDS.map(function (f) { return round(state.v[f[0]], 2); }).join('x') + 'mm' + (state.type === 'outside' ? '-outside' : '');
  }
  function plainTitle() {   // PDF text is limited to basic characters
    return NAME + ', ' + FIELDS.map(function (f) { return f[1].toLowerCase() + ' ' + round(state.v[f[0]], 2) + (isCount(f) ? '' : ' mm'); }).join(', ') +
      (STYLE.off ? ' (' + state.type + ')' : '') + ', ' + round(state.t, 2) + ' mm board';
  }
  function save(blob, name) {
    var a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }
  document.querySelectorAll('[data-dl]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!valid) return;
      var kind = b.dataset.dl, opt = { bleed: $('bleed').checked, paper: $('paper').value, title: plainTitle() };
      var made = {
        pdf: function () { return ['.pdf', 'application/pdf', X.pdfFull(geo, opt)]; },
        tiled: function () { return ['-' + opt.paper + '-tiled.pdf', 'application/pdf', X.pdfTiled(geo, opt)]; },
        svg: function () { return ['.svg', 'image/svg+xml', X.svg(geo, opt)]; },
        dxf: function () { return ['.dxf', 'application/dxf', X.dxf(geo)]; }
      }[kind]();
      save(new Blob([made[2]], { type: made[1] }), fileName() + made[0]);
      $('dl-msg').textContent = 'Saved ' + fileName() + made[0] + (kind === 'pdf' || kind === 'tiled' ? '. Print it at Actual size.' : '.');
      window.trackEvent('template_downloaded', { format: kind, box: BOX, size: fileName(), board_mm: state.t });
    });
  });
  $('paper').addEventListener('change', function () { if (geo) pages(); });
  $('bleed').addEventListener('change', function () { pages(); draw2d(); });
  $('copy').addEventListener('click', function () {
    var link = designLink();
    function done() { $('dl-msg').textContent = 'Link to this box copied.'; }
    function fail() { $('dl-msg').textContent = 'Copy this link: ' + link; }
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, fail); else fail();
  });

  /* ---------- Quote form ---------- */
  var form = $('quote-form');
  var CHECKS = {
    'q-name': function (v) { return v ? '' : 'Enter your name.'; },
    'q-email': function (v) { return /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email address, such as name@company.com.'; },
    'q-qty': function (v) { return /^\d+$/.test(v) && +v >= 300 ? '' : 'Enter 300 or more. That is the minimum per design.'; },
    'q-country': function (v) { return v ? '' : 'Enter the delivery country.'; }
  };
  function checkField(id) {
    var msg = CHECKS[id]($(id).value.trim().replace(id === 'q-qty' ? /[,\s]/g : /^$/, ''));
    $(id).setAttribute('aria-invalid', msg ? 'true' : 'false');
    $(id + '-err').textContent = msg;
    return !msg;
  }
  Object.keys(CHECKS).forEach(function (id) {
    $(id).addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') checkField(id); });
  });
  function say(text, kind) { $('q-msg').textContent = text; $('q-msg').className = 'msg ' + kind; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wrong = Object.keys(CHECKS).filter(function (id) { return !checkField(id); });
    if (wrong.length) { $(wrong[0]).focus(); say('', ''); return; }
    if (!valid) { say('Fix the box size at the top of the page first, then send this form.', 'err'); return; }
    var key = (window.SITE || {}).web3formsKey;
    if (!key) { say('This form is not connected yet, so nothing was sent.', 'err'); return; }
    var btn = $('q-send'), extras = STYLE.options.filter(function (o) { return options()[o[0]]; }).map(function (o) { return o[1]; }).join(', ');
    btn.disabled = true; btn.textContent = 'Sending';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: key, subject: 'Box quote request: ' + fileName(), from_name: 'Box template generator',
        name: $('q-name').value.trim(), email: $('q-email').value.trim(), quantity: $('q-qty').value.trim(),
        delivery_country: $('q-country').value.trim(), message: $('q-message').value.trim(),
        box_style: NAME, box_size: describe(state.v), size_type: STYLE.off ? state.type : 'inside', extras: extras || 'none', material: materialName(), paper_and_finish: look.changed ? lookName() : 'not chosen',
        design_link: designLink(), botcheck: form.elements.botcheck.checked
      })
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.success) throw new Error(r.message);
      form.reset();
      say('Quote request sent. We will reply to the email address you gave.', 'ok');
      window.trackEvent('quote_sent', { box: BOX, size: fileName() });
    }).catch(function () {
      say('Your request was not sent. Check your connection and try again. Your details are still in the form.', 'err');
    }).then(function () { btn.disabled = false; btn.textContent = 'Send quote request'; });
  });

  if (/^en-(US|CA)/.test(navigator.language)) $('paper').value = 'letter';
  // Draw the default box first, so a shared link with a bad size still shows something.
  update();
  readAddress();
  document.querySelector('[name=unit][value="' + state.unit + '"]').checked = true;
  document.querySelector('[name=type][value="' + state.type + '"]').checked = true;
  fillInputs(); setPreset(); update();
})();
