/* Shipping cartons, display, window, doll, blind and gable boxes, envelope, pouch and paper bag.
   Original constructions from standard box types, all values in mm. Added to Boxes.STYLES.
   Panels work as described at the top of boxes.js. */
(function (root) {
  'use strict';
  var G = root.BoxGeometry, B = root.Boxes, K = B.kit, Q = Math.PI / 2, CLEAR = 0.5;
  var rect = K.rect, trap = K.trap, tube = K.tube, F = K.F, LWH = K.LWH;

  function four(L, W, t, tops, bots, extra) {   // back, right, front, left
    return ['back', 'right', 'front', 'left'].map(function (id, i) {
      return Object.assign({ id: id, label: ['Back', 'Side', 'Front', 'Side'][i], w: (i % 2 ? W : L) + t, top: tops[i], bot: bots[i] }, extra && extra[i]);
    });
  }
  function longRule(v) { return v.l < v.w ? ['l', 'Length must be at least the width.'] : null; }

  /* ---------- Slotted carton: FEFCO 0201, or 0200 with an open top ----------
     Every flap is half the width long, so the two outer flaps meet in the middle. */
  function slotted(v, t, open) {
    var h = v.h / 2, out = h + 1.5 * t, inn = h + 0.5 * t, reach = (v.w + t) / 2 - CLEAR;
    var T = tube(four(v.l, v.w, t, open ? [h, h, h, h] : [out, inn, out, inn], [out, inn, out, inn]), 0, Q, t, { w: Math.min(35, v.w * 0.4), top: h - 1, bot: h - 1 });
    (open ? ['bottom'] : ['bottom', 'top']).forEach(function (end) {
      [1, 3].forEach(function (i) { T.flap(i, end, (v.w + t) / 2, { id: end + '-inner' + i, label: 'Inner flap', stage: [0.45, 0.68], poly: rect(-v.w / 2 + CLEAR, 0, v.w / 2 - CLEAR, reach) }); });
      [0, 2].forEach(function (i) { T.flap(i, end, i ? (v.l + t) / 2 : t / 2, { id: end + '-outer' + i, label: 'Outer flap', stage: [0.7, 0.95], poly: rect(-(v.l - CLEAR) / 2, 0, (v.l - CLEAR) / 2, reach) }); });
    });
    T.nodes[0].stand = true;
    return [T.nodes];
  }

  /* ---------- Counter display: sloping sides, low front, printed header, locking base ---------- */
  function display(v, t) {
    var h = v.h / 2, low = v.f - h, g = Math.min(15, v.w * 0.35);
    var T = tube(four(v.l, v.w, t, [h + v.b, h, low, h], [h + 0.5 * t, h + 1.5 * t, h + 2.5 * t, h + 1.5 * t], [null, { topB: low }, null, { topA: low }]), 0, Q, t,
      { w: g, top: h - (v.h - v.f) * g / (v.w + t) - 1, bot: h - 1 });
    K.snapBase(T, v.l, v.w, t);
    T.nodes[0].stand = true; T.nodes[0].label = 'Back and header';
    return [T.nodes];
  }

  /* ---------- Window box: straight tuck carton with a border of one width round the window ---------- */
  function windowBox(v, t, opt) {
    function hole(w) { return [K.roundRect((w + t) / 2, 0, w - 2 * v.m, v.h - 2 * v.m)]; }
    return K.carton(v, t, { cut: { front: hole(v.l), side: opt.side && v.w - 2 * v.m > 10 ? hole(v.w) : [], tuck: v.m - 1 } }, 'tuck');
  }

  /* ---------- Doll box: arched window, optional side windows, and a card to tie the product to ---------- */
  function dollBox(v, t, opt) {
    function arch(w) {
      var b = Math.min(20, w * 0.13), x = w / 2 - b, y0 = -v.h * 0.36, r = Math.min(x * 0.6, v.h * 0.2), y1 = v.h * 0.4 - r, p = [[(w + t) / 2 - x, y0], [(w + t) / 2 + x, y0]];
      for (var i = 0; i <= 20; i++) p.push([(w + t) / 2 + x * Math.cos(i * Math.PI / 20), y1 + r * Math.sin(i * Math.PI / 20)]);
      return [p];
    }
    var box = K.carton(v, t, { cut: { front: arch(v.l), side: opt.side ? arch(v.w) : [], tuck: Math.min(20, v.h * 0.1 - 1) } }, 'tuck')[0];
    var w = v.l - t - 2, h = v.h - 2, ties = [];
    [-0.28, 0, 0.28].forEach(function (y) { [-1, 1].forEach(function (s) { var x = s * w * 0.12; ties.push(rect(x - 1, y * h - 3, x + 1, y * h + 3)); }); });
    return [box, [{ id: 'card', label: 'Backing card', parent: null, at: [0, 0], rot: 0, poly: rect(-w / 2, -h / 2, w / 2, h / 2), holes: ties, stand: true,
      place: { flat: [0, 0], mid: [t / 2, -t - CLEAR, v.h * 1.15], end: [t / 2, -t - CLEAR, 0], t: [0.05, 0.35, 0.45] } }]];
  }

  /* ---------- Blind box: both ends glued shut, opened by tearing off a strip ---------- */
  function blindBox(v, t) {
    var h = v.h / 2, all = [h + 2.5 * t, h + 0.5 * t, h + 1.5 * t, h + 0.5 * t], at = h - Math.max(12, v.h * 0.18), tear = { tear: [at, at - 8] };
    var T = tube(four(v.l, v.w, t, all, all, [tear, tear, tear, tear]), 0, Q, t, { w: Math.min(15, v.w * 0.4), top: h - 1, bot: h - 1 });
    var dust = Math.min(v.l / 2 - 1, v.w * 0.6, 60);
    ['bottom', 'top'].forEach(function (end) {
      [1, 3].forEach(function (i) { T.flap(i, end, (v.w + t) / 2, { id: end + '-dust' + i, label: 'Dust flap', stage: [0.45, 0.6], poly: trap(v.w - 2 * CLEAR, dust, Math.min(4, v.w / 6)) }); });
      T.flap(2, end, (v.l + t) / 2, { id: end + '-inner', label: 'Inner flap', stage: [0.58, 0.78], poly: rect(-(v.l - CLEAR) / 2, 0, (v.l - CLEAR) / 2, v.w * 0.6) });
      T.flap(0, end, t / 2, { id: end + '-outer', label: 'Outer flap', stage: [0.75, 0.97], poly: rect(-(v.l - CLEAR) / 2, 0, (v.l - CLEAR) / 2, v.w) });
    });
    T.nodes[0].stand = true;
    return [T.nodes];
  }

  /* ---------- Folded-in end of a tube, with no cuts between the walls ----------
     A triangle on wall i folds in, and the piece on each side of it folds back under the neighbouring panel.
     w: wall width, s: height of the triangle, full: height of the whole strip. */
  function gusset(T, i, end, o) {
    var id = end + '-fold' + i, seam = end === 'top' ? 1 : -1;
    T.flap(i, end, o.w / 2, { id: id, label: 'Fold in', stage: o.stage, angle: o.tilt, loose: true, inner: true, poly: [[-o.w / 2, 0], [o.w / 2, 0], [0, o.s]] });
    [-1, 1].forEach(function (g) {
      var c = [g * o.w / 2, 0], a = [0, o.s], at = [c[0] / 2, o.s / 2], l = Math.hypot(o.s, o.w / 2), rot = K.toward([g * o.s / l, o.w / 2 / l]), cr = Math.cos(rot), sr = Math.sin(rot);
      function local(p) { var x = p[0] - at[0], y = p[1] - at[1]; return [x * cr + y * sr, y * cr - x * sr]; }
      var poly = G.clean([c, [c[0], o.full], [0, o.full], a]).map(local);
      T.nodes.push({ id: id + (g < 0 ? 'a' : 'b'), label: '', parent: id, at: at, rot: rot, angle: o.turn, stage: o.stage, loose: true, inner: true, poly: poly,
        folds: i === 3 && g === seam ? [] : [[c, [c[0], o.full]].map(local)] });
    });
  }

  /* ---------- Gable box: locking base, roof that folds shut into a carrying handle ---------- */
  function gable(v, t) {
    var h = v.h / 2, W = v.w + t, span = W / 2 - t / 2 - 0.05, r = W * 0.45, s = Math.hypot(span, r), tilt = Math.atan2(span, r);
    var T = tube(four(v.l, v.w, t, [h, h, h, h], [h + 0.5 * t, h + 1.5 * t, h + 2.5 * t, h + 1.5 * t]), 0, Q, t, { w: Math.min(15, v.w * 0.35), top: h - 1, bot: h - 1 });
    K.snapBase(T, v.l, v.w, t);
    // Angle between the folded-in triangle and the roof, measured round their shared diagonal.
    var e = [span, W / 2, r], n = Math.hypot(e[0], e[1], e[2]);
    function off(p) { var k = (p[0] * e[0] + p[1] * e[1] + p[2] * e[2]) / n / n; return p.map(function (x, i) { return x - k * e[i]; }); }
    var a = off([0, W, 0]), b = off([0, W / 2, r]), cos = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(a[0], a[1], a[2]) / Math.hypot(b[0], b[1], b[2]);
    [1, 3].forEach(function (i) { gusset(T, i, 'top', { w: W, s: s, full: s, tilt: tilt, turn: Math.acos(cos) - Math.PI, stage: [0.55, 0.9] }); });
    var hw = Math.min(v.l * 0.8, 200), hh = Math.min(50, Math.max(24, v.l * 0.3)), c = hh * 0.25;
    [0, 2].forEach(function (i) {
      var w = i ? v.l + t : v.l, id = i ? 'roof-front' : 'roof-back';
      T.flap(i, 'top', i ? w / 2 : t / 2, { id: id, label: 'Roof', stage: [0.55, 0.9], angle: tilt, loose: true, poly: rect(-w / 2, 0, w / 2, s) });
      T.nodes.push({ id: id + '-handle', label: 'Handle', parent: id, at: [i ? 0 : -t / 2, s], rot: 0, stage: [0.55, 0.9], angle: -tilt,
        poly: [[-hw / 2, 0], [hw / 2, 0], [hw / 2, hh - c], [hw / 2 - c, hh], [-hw / 2 + c, hh], [-hw / 2, hh - c]], holes: [K.roundRect(0, hh * 0.52, Math.min(85, hw * 0.6), hh * 0.44)] });
    });
    T.nodes[0].stand = true;
    return [T.nodes];
  }

  /* ---------- Paper bag: hem turned in at the top, block bottom glued shut ---------- */
  function bag(v, t) {
    var h = v.h / 2, L = v.l + t, W = v.w + t, hem = Math.min(40, v.h * 0.15), reach = W / 2 + Math.min(20, W * 0.25), hx = v.l * 0.2, pleat = { folds: [[[W / 2, -h], [W / 2, h]]] };
    function ring(x, y) { var p = []; for (var i = 0; i < 16; i++) p.push([x + 3 * Math.cos(i * Q / 4), y + 3 * Math.sin(i * Q / 4)]); return p; }
    function holes(x, y) { return [ring(x - hx, y), ring(x + hx, y)]; }
    var T = tube(four(v.l, v.w, t, [h, h, h, h], [h, h, h, h], [{ holes: holes(0, h - hem / 2) }, pleat, { holes: holes(L / 2, h - hem / 2) }, pleat]), 0, Q, t, { w: Math.min(20, v.w * 0.35), top: h - 1, bot: h - 1 });
    [0, 1, 2, 3].forEach(function (i) {
      var w = i ? (i % 2 ? W : L) : v.l;
      var n = T.flap(i, 'top', i ? w / 2 : t / 2, { id: 'hem' + i, label: 'Turn in', stage: [0, 0.25], angle: Math.PI, loose: true, inner: true, poly: rect(-w / 2, 0, w / 2, hem),
        holes: i % 2 ? [] : holes(i ? 0 : -t / 2, hem / 2), folds: (i ? [[[-w / 2, 0], [-w / 2, hem]]] : []).concat(i % 2 ? [[[0, 0], [0, hem]]] : []) });
      n.at[2] = 1.2 * t;
    });
    [1, 3].forEach(function (i) { gusset(T, i, 'bottom', { w: W, s: W / 2, full: reach, tilt: Q, turn: -Math.PI, stage: [0.5, 0.72] }); });
    [0, 2].forEach(function (i) {
      var w = i ? L : v.l;
      T.flap(i, 'bottom', i ? w / 2 : t / 2, { id: 'base' + i, label: 'Base flap', stage: i ? [0.7, 0.86] : [0.8, 0.98], angle: Q - Math.atan((i ? 4 : 8) * t / W), loose: true, poly: rect(-w / 2, 0, w / 2, reach) });
    });
    T.nodes[0].stand = true;
    return [T.nodes];
  }

  /* ---------- Envelope: four flaps, each on a narrow edge that gives it depth ---------- */
  function envelope(v, t) {
    var L = v.l + t, W = v.w + t, nodes = [{ id: 'base', label: 'Front', parent: null, at: [0, 0], rot: 0, poly: rect(-L / 2, -W / 2, L / 2, W / 2) }];
    function side(id, at, rot, w, up, name, poly, s) {
      nodes.push({ id: id + '-edge', label: 'Edge', parent: 'base', at: at, rot: rot, stage: [s, s + 0.2], poly: rect(-w / 2, 0, w / 2, up) },
        { id: id, label: name, parent: id + '-edge', at: [0, up], rot: 0, stage: [s + 0.05, s + 0.3], poly: poly });
    }
    var sw = v.w - 1, sl = Math.min(v.l / 2 - 2, Math.max(15, v.w * 0.25));
    [-1, 1].forEach(function (s) { side(s < 0 ? 'left' : 'right', [s * L / 2, 0], -s * Q, sw, v.h + t, 'Side flap', trap(sw, sl, Math.min(12, sl * 0.4)), 0.02); });
    side('bottom', [0, -W / 2], 2 * Q, L, v.h + 2 * t, 'Back flap', trap(L, v.w * 0.65, 3), 0.33);
    side('top', [0, W / 2], 0, L, v.h + 3 * t, 'Closing flap', trap(L, v.w * 0.45, Math.min(25, L * 0.12)), 0.67);
    return [nodes];
  }

  /* ---------- Stand-up pouch: one web of film with a gusset in the base ----------
     The flat drawing is exact. The filled shape is a smooth approximation, because film stretches and bulges. */
  function pouch(v, t) {
    var l = v.l, w = v.w, h = v.h, H = 2 * h + w, SIDE = 8, TOP = 10, N = 24;
    // Tear notches sit just under the top seal, at the same height on both panels.
    var out = [[0, 0], [l, 0]], ny = TOP + 8, a = [ny, H - ny];
    a.forEach(function (y) { out.push([l, y - 1.5], [l - 3, y], [l, y + 1.5]); });
    out.push([l, H], [0, H]);
    a.slice().reverse().forEach(function (y) { out.push([0, y + 1.5], [3, y], [0, y - 1.5]); });
    var marks = [rect(0, 0, l, TOP), rect(0, H - TOP, l, H)];
    [0, 1].forEach(function (f) {
      function Y(up) { return f ? h + w + up : h - up; }   // height on the panel to place on the sheet
      marks.push(rect(0, Y(0), SIDE, Y(h - TOP)), rect(l - SIDE, Y(0), l, Y(h - TOP)), rect(SIDE, Y(h - TOP - 20), l - SIDE, Y(h - TOP - 24)));
      var p = [[SIDE, Y(0)], [l - SIDE, Y(0)]];
      for (var i = 0; i <= 20; i++) { var u = 1 - i / 10; p.push([l / 2 + u * (l / 2 - SIDE), Y(5 + (w / 2 - 5) * u * u)]); }
      marks.push(p);
    });
    function line(y) { return [[0, y], [l, y]]; }
    function name(s, a, b, y) { return { label: s, size: [a, b], x: 0, y: y, w: l, h: b }; }

    function surface(closed) {
      var up = G.ease(closed, 0, 0.5) * Q, fill = G.ease(closed, 0.5, 1), tri = [], uv = [], part = [];
      function mix(a, b) { return a + (b - a) * fill; }
      function at(x, y) {
        var X = x - l / 2, q = h + w / 2 - y, s = q < 0 ? -1 : 1, d = Math.abs(q), e = d - w / 2, wide = Math.pow(1 - Math.pow(Math.abs(2 * X / l), 2.5), 0.7);
        if (e <= 0) return [X, mix(q, q * wide), fill * w / 2 * Math.sqrt(1 - wide * wide) * (1 - 2 * d / w), x, y];
        return [X, s * mix(w / 2 + e * Math.cos(up), w / 2 * wide * Math.pow(Math.cos(Q * Math.min(1, e / h / 0.9)), 0.8)), mix(e * Math.sin(up), e), x, y];
      }
      [[0, h, 28], [h, h + w / 2, 8], [h + w / 2, h + w, 8], [h + w, H, 28]].forEach(function (z, k) {
        for (var i = 0; i < N; i++) for (var j = 0; j < z[2]; j++) {
          var x0 = l * i / N, x1 = l * (i + 1) / N, y0 = z[0] + (z[1] - z[0]) * j / z[2], y1 = z[0] + (z[1] - z[0]) * (j + 1) / z[2];
          var p = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
          [p[0], p[1], p[2], p[0], p[2], p[3]].forEach(function (c) { tri.push(c[0], c[1], c[2], 0, 0, 1); uv.push(c[3], c[4]); });
          part.push(k, k);
        }
      });
      return { tri: tri, uv: uv, part: part };
    }
    var room = l - 2 * SIDE;
    return { nodes: [], page: {}, surface: surface, width: l, height: H, outlines: [G.clean(out)], slots: [], creases: [line(h), line(h + w / 2), line(h + w)], marks: marks,
      panels: [name('Back', l, h, 0), name('Base gusset', l, w, h), name('Front', l, h, h + w)],
      faces: [{ name: 'Front', c: [l / 2, h + w + h * 0.45], r: [1, 0], u: [0, 1], w: room, h: h * 0.55 }, { name: 'Back', c: [l / 2, h * 0.55], r: [-1, 0], u: [0, -1], w: room, h: h * 0.55 }] };
  }

  /* ---------- The styles ---------- */
  var SIDE = ['side', 'Side windows'], SHIP = [3, 1, 7], SHIPPING = F([300, 80, 1200], [200, 60, 800], [200, 40, 800]);
  var BOARD = [['e-flute', 1.5, 'E-flute'], ['b-flute', 3, 'B-flute'], ['c-flute', 4, 'C-flute'], ['bc-flute', 6.5, 'BC double wall']];
  function plus(n) { return function (v, t) { return { l: 2 * t, w: 2 * t, h: n * t }; }; }
  Object.assign(B.STYLES, {
    'shipping-carton': { fields: SHIPPING, t: SHIP, stock: BOARD, options: [], axes: LWH, rule: longRule, off: plus(4), make: function (v, t) { return slotted(v, t); } },
    'half-slotted': { fields: SHIPPING, t: SHIP, stock: BOARD, options: [], axes: LWH, rule: longRule, off: plus(2), make: function (v, t) { return slotted(v, t, true); } },
    display: { fields: F([160, 60, 450], [100, 40, 300], [120, 40, 350]).concat([['f', 'Front height', 50, 15, 200], ['b', 'Header height', 60, 20, 200]]), t: [0.5, 0.3, 3], options: [], axes: { x: 'l', y: 'w' },
      rule: function (v) { return v.f > v.h ? ['f', 'Front height cannot be more than the height.'] : null; },
      off: plus(3), make: display },
    'window-box': { fields: F([100, 40, 400], [50, 25, 300], [150, 40, 500]).concat([['m', 'Window border', 18, 10, 80]]), t: K.THIN, options: [SIDE], axes: LWH,
      rule: function (v) { return v.m > Math.min(v.l, v.h) * 0.35 ? ['m', 'Window border must be 35% of the shorter front side or less.'] : null; },
      off: plus(4), make: windowBox },
    'doll-box': { fields: F([130, 60, 400], [70, 30, 250], [320, 120, 600]), t: K.THIN, options: [SIDE], axes: LWH, off: plus(4), make: dollBox },
    'blind-box': { fields: F([70, 30, 250], [70, 30, 250], [100, 60, 350]), t: K.THIN, options: [], axes: LWH, tear: true, off: plus(6), make: blindBox },
    gable: { fields: F([160, 70, 350], [100, 40, 250], [110, 40, 300]), t: [0.5, 0.3, 1], options: [], axes: { x: 'l', y: 'w' }, rule: longRule, paper: 'kraft', make: gable },
    envelope: { fields: [['l', 'Length', 250, 100, 500], ['w', 'Width', 175, 80, 400], ['h', 'Depth', 3, 1, 30]], t: [0.5, 0.2, 1.5], options: [], axes: LWH, paper: 'kraft', off: plus(4), make: envelope },
    pouch: { fields: F([130, 70, 350], [70, 30, 160], [200, 100, 450]), t: [0.12, 0.05, 0.25], options: [], axes: LWH, markName: 'Seal and zip areas, do not cut', build: pouch,
      stock: [['film-80', 0.08, 'Thin film'], ['film-120', 0.12, 'Barrier film'], ['film-180', 0.18, 'Kraft and film']],
      rule: function (v) { return v.w > v.l * 0.7 ? ['w', 'Base depth must be 70% of the length or less.'] : v.h < v.w * 1.2 ? ['h', 'Height must be at least 1.2 times the width.'] : null; } },
    'paper-bag': { fields: F([220, 80, 500], [100, 40, 250], [280, 100, 600]), t: [0.15, 0.08, 0.4], options: [], axes: LWH, rule: longRule, paper: 'kraft', make: bag,
      stock: [['paper-120', 0.15, 'Kraft paper, 120 gsm'], ['paper-157', 0.2, 'Art paper, 157 gsm'], ['paper-210', 0.28, 'Heavy paper, 210 gsm']] }
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
