/* Every box style: its fields, limits and geometry. Original constructions, all values in mm.
   A piece is a tree of flat panels. Each panel is hinged to its parent: local x runs along the hinge,
   y away from it, z towards the inside. Sizes entered are INSIDE sizes; panel positions are board
   centre lines, so t (board thickness) is added wherever layers stack. */
(function (root) {
  'use strict';
  var G = root.BoxGeometry, Q = Math.PI / 2, CLEAR = 0.5;

  /* ---------- Shapes ---------- */
  function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  function trap(w, h, c) { return [[-w / 2, 0], [w / 2, 0], [w / 2 - c, h], [-w / 2 + c, h]]; }
  function tongue(w, h) {   // tuck flap with rounded corners
    var r = Math.min(h * 0.8, w / 4, 14), p = [[-w / 2, 0], [w / 2, 0]], i;
    for (i = 0; i <= 6; i++) p.push([w / 2 - r + r * Math.cos(i * Q / 6), h - r + r * Math.sin(i * Q / 6)]);
    for (i = 0; i <= 6; i++) p.push([-w / 2 + r - r * Math.sin(i * Q / 6), h - r + r * Math.cos(i * Q / 6)]);
    return p;
  }
  function roundRect(cx, cy, w, h) {
    var r = Math.min(w, h, 40) * 0.15, p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(function (c) {
      for (var i = 0; i <= 4; i++) {
        var a = (c[2] + i / 4) * Q;
        p.push([cx + c[0] * (w / 2 - r) + r * Math.cos(a), cy + c[1] * (h / 2 - r) + r * Math.sin(a)]);
      }
    });
    return p;
  }
  function regular(n, a) {  // regular polygon with side a, one corner on the x axis
    var R = a / 2 / Math.sin(Math.PI / n), p = [];
    for (var i = 0; i < n; i++) p.push([R * Math.cos(i * 2 * Math.PI / n), R * Math.sin(i * 2 * Math.PI / n)]);
    return p;
  }
  function meet(n1, d1, n2, d2) {  // corner of lines n1.p = d1 and n2.p = d2
    var k = n1[0] * n2[1] - n1[1] * n2[0];
    return [(d1 * n2[1] - d2 * n1[1]) / k, (n1[0] * d2 - n2[0] * d1) / k];
  }
  function grow(poly, d) {  // convex, counter-clockwise polygon moved out by d
    var e = poly.map(function (p, i) {
      var q = poly[(i + 1) % poly.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
      return { n: n, d: n[0] * p[0] + n[1] * p[1] + d };
    });
    return e.map(function (b, i) { var a = e[(i + e.length - 1) % e.length]; return meet(a.n, a.d, b.n, b.d); });
  }
  function clip(poly, n, d) {  // keep the part where n.p <= d
    var o = [];
    poly.forEach(function (p, i) {
      var q = poly[(i + 1) % poly.length], a = n[0] * p[0] + n[1] * p[1] - d, b = n[0] * q[0] + n[1] * q[1] - d;
      if (a <= 0) o.push(p);
      if (a * b < 0) o.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]);
    });
    return o;
  }
  function toward(n) { return Math.atan2(-n[0], n[1]); }  // turn that points local y along n

  /* ---------- Tube: a row of walls joined by a glue flap inside the last one ----------
     walls: { id, label, w, top, bot } with top and bot measured from the middle. turn is the fold between walls.
     The wall carrying the glue flap is cut short so the flap sits one board thickness inside.
     A wall can also have a sloping top (topA and topB at its two edges), extra fold lines, and tear lines (heights). */
  function tube(walls, r, turn, t, glue) {
    var nodes = [], e = t / Math.sin(turn), kind = [];
    walls.forEach(function (w, i) { kind[i] = i === r ? 'c' : i > r ? 'r' : 'l'; });
    function map(k) {
      return function (p) { return k === 'c' ? p : k === 'r' ? [-p[1], p[0]] : [p[1], p[0]]; };  // (across, up) to local
    }
    function add(i, parent) {
      var w = walls[i], k = kind[i], u0 = k === 'c' ? -w.w / 2 : 0, u1 = u0 + w.w, p = [];
      if (i === 0) { if (k === 'c') u0 += e; else u1 -= e; }
      p.push([u0, -w.bot], [u1, -w.bot], [u1, w.topB == null ? w.top : w.topB]);
      if (w.notch) for (var a = 0; a <= 12; a++) p.push([(k === 'c' ? 0 : w.w / 2) + w.notch * Math.cos(a * Math.PI / 12), w.top - w.notch * Math.sin(a * Math.PI / 12)]);
      p.push([u0, w.topA == null ? w.top : w.topA]);
      var n = { id: w.id, label: w.label, poly: p.map(map(k)), holes: (w.holes || []).map(function (h) { return h.map(map(k)); }),
        folds: (w.folds || []).map(function (l) { return l.map(map(k)); }), tears: (w.tear || []).map(function (y) { return [[u0, y], [u1, y]].map(map(k)); }) };
      if (parent == null) { n.parent = null; n.at = [0, 0]; n.rot = 0; } else {
        var q = walls[parent], a = k === 'r' ? w.topA : w.topB, b = k === 'r' ? q.topB : q.topA;
        var hi = Math.min(a == null ? w.top : a, b == null ? q.top : b), lo = -Math.min(w.bot, q.bot), s = k === 'r' ? 1 : -1;
        n.parent = q.id; n.angle = turn; n.stage = [0, 0.45];
        n.at = kind[parent] === 'c' ? [s * q.w / 2, 0] : [0, q.w];
        n.rot = kind[parent] === 'c' ? -s * Q : 0;
        n.hinge = k === 'r' ? [-hi, -lo] : [lo, hi];
      }
      nodes.push(n);
    }
    add(r, null);
    for (var i = r + 1; i < walls.length; i++) add(i, i - 1);
    for (i = r - 1; i >= 0; i--) add(i, i + 1);
    var g = walls[0], gh = glue.top + glue.bot, gm = (glue.top - glue.bot) / 2, c = kind[0] === 'c';
    nodes.push({ id: 'glue', label: 'Glue flap', parent: g.id, at: c ? [-g.w / 2 + e, gm] : [gm, g.w - e], rot: c ? Q : 0,
      angle: turn, stage: [0, 0.4], poly: trap(gh, glue.w, Math.min(glue.w * 0.4, gh / 4)) });
    return {
      nodes: nodes,
      /* Adds a flap to the top or bottom of wall i, centred u across it. */
      flap: function (i, end, u, n) {
        var w = walls[i], k = kind[i], up = end === 'top', v = up ? w.top : -w.bot;
        n.parent = w.id; n.at = map(k)([u, v]);
        n.rot = k === 'c' ? (up ? 0 : 2 * Q) : (k === 'r') === up ? Q : -Q;
        nodes.push(n);
        return n;
      }
    };
  }

  /* ---------- Folding cartons ---------- */
  /* Four base flaps that lock without glue (1-2-3 bottom), for walls ordered back, side, front, side. */
  function snapBase(T, L, W, t) {
    var Wc = W + t;
    // The tongue of the front flap passes through the notch and rests on the back flap.
    var wa = L - t - 1, na = L / 4, wb = L - 1;
    T.flap(0, 'bottom', t / 2, { id: 'lock-back', label: 'Lock flap', stage: [0.45, 0.62],
      poly: [[-wa / 2, 0], [wa / 2, 0], [wa / 2 - 1, W * 0.7], [na + 1, W * 0.7], [na, W * 0.45], [-na, W * 0.45], [-na - 1, W * 0.7], [-wa / 2 + 1, W * 0.7]] });
    var sw = Wc - t / 2 - CLEAR - 1, sl = Math.min(W * 0.5, L / 4 - 1);
    [1, 3].forEach(function (i) {
      T.flap(i, 'bottom', Wc / 2 + (i === 1 ? 1 : -1) * (1 - t / 2 - CLEAR) / 2, { id: 'lock-side' + i, label: 'Side flap', stage: [0.55, 0.72], poly: trap(sw, sl, Math.min(sl * 0.5, sw / 4)) });
    });
    T.flap(2, 'bottom', L / 2 + t / 2, { id: 'lock-front', label: 'Lock flap', stage: [0.68, 0.95],
      poly: [[-wb / 2, 0], [wb / 2, 0], [wb / 2 - 1, W * 0.5], [na - 1, W * 0.5], [na - 2, W * 0.75], [-na + 2, W * 0.75], [-na + 1, W * 0.5], [-wb / 2 + 1, W * 0.5]] });
  }

  function carton(v, t, opt, bottom) {
    var L = v.l, W = v.w, H = v.h, Lc = L + t, Wc = W + t, h = H / 2;
    var bot = { tuck: [1.5, 0.5, 1.5], reverse: [1.5, 0.5, 1.5], snap: [0.5, 1.5, 2.5], auto: [2.5, 0.5, 2.5] }[bottom];
    var top = h + 1.5 * t, side = h + 0.5 * t;
    var T = tube([
      { id: 'back', label: 'Back', w: Lc, top: top, bot: h + bot[0] * t },
      { id: 'right', label: 'Side', w: Wc, top: side, bot: h + bot[1] * t, holes: opt.cut && opt.cut.side },
      { id: 'front', label: 'Front', w: Lc, top: top, bot: h + bot[2] * t,
        notch: opt.thumb ? Math.min(10, L / 5, H / 6) : 0, holes: opt.cut ? opt.cut.front : opt.window ? [roundRect(Lc / 2, 0, L * 0.6, H * 0.5)] : [] },
      { id: 'left', label: 'Side', w: Wc, top: side, bot: h + bot[1] * t, holes: opt.cut && opt.cut.side }
    ], 0, Q, t, { w: Math.min(15, W * 0.4), top: h - 1, bot: h - 1 });

    var tuck = Math.min(20, Math.max(8, W * 0.25), H * 0.4, opt.cut ? opt.cut.tuck : 99), dust = Math.min(L / 2 - 1, W * 0.6, 60);
    function lid(i, end, name) {   // closing panel with a tongue that slides behind the opposite wall
      T.flap(i, end, i ? L / 2 : t / 2, { id: name, label: name === 'top' ? 'Top' : 'Bottom', stage: [0.64, 0.95], poly: rect(-(L - CLEAR) / 2, 0, (L - CLEAR) / 2, W) });
      T.nodes.push({ id: name + '-tuck', label: 'Tuck', parent: name, at: [0, W], rot: 0, stage: [0.6, 0.86], poly: tongue(L - 2 * t - 1, tuck) });
    }
    function dusts(end, tongueAtFront) {
      var a = t / 2 + CLEAR, b = 1.5 * t + CLEAR, w = Wc - a - b, s = tongueAtFront ? 1 : -1;
      T.flap(1, end, Wc / 2 + s * (a - b) / 2, { id: end + '-dust-right', label: 'Dust flap', stage: [0.45, 0.62], poly: trap(w, dust, Math.min(4, w / 6)) });
      T.flap(3, end, Wc / 2 - s * (a - b) / 2, { id: end + '-dust-left', label: 'Dust flap', stage: [0.45, 0.62], poly: trap(w, dust, Math.min(4, w / 6)) });
    }
    lid(0, 'top', 'top'); dusts('top', true);
    if (bottom === 'tuck') { lid(0, 'bottom', 'bottom'); dusts('bottom', true); }
    if (bottom === 'reverse') { lid(2, 'bottom', 'bottom'); dusts('bottom', false); }
    if (bottom === 'snap') snapBase(T, L, W, t);
    if (bottom === 'auto') {
      // The corner triangle of each large flap is glued to the side flap, so the base opens by itself.
      var a = (L - t - 1) / 2, d1 = Math.min(W / 2 - CLEAR, a), d2 = W / 2 + Math.min(W * 0.15, 12), g = d1 / Math.SQRT2;
      [0, 2].forEach(function (i) {
        var id = i ? 'base-front' : 'base-back';
        T.flap(i, 'bottom', i ? L / 2 + t / 2 : t / 2, { id: id, label: 'Base flap', stage: [0.55, 0.9], loose: true,
          poly: G.clean([[-a, 0], [a, 0], [a - 2, d2], [Math.max(0, d1 - a), d2], [Math.max(0, d1 - a), d1], [d1 - a, d1]]) });
        T.nodes.push({ id: id + '-glue', label: 'Glue', parent: id, at: [d1 / 2 - a, d1 / 2], rot: Q / 2, angle: Math.PI * 0.97, stage: [0.4, 0.75], loose: true,
          poly: [[-g, 0], [g, 0], [0, g]] });
      });
      var mw = Wc - t - 1, ml = Math.min(W * 0.5 - 1, L / 2 - 1);
      [1, 3].forEach(function (i) {
        T.flap(i, 'bottom', Wc / 2, { id: 'base-side' + i, label: 'Side flap', stage: [0.5, 0.8], poly: trap(mw, ml, Math.min(3, mw / 6)) });
      });
    }
    T.nodes[0].stand = true;
    return [T.nodes];
  }

  /* ---------- Sleeve: open tube. Clear inside is w x h, and len is its length. ---------- */
  function sleeve(w, h, len, t, opt) {
    var e = len / 2, walls = [['bottom', 'Bottom', w + t], ['side-a', 'Side', h + t], ['top', 'Top', w + t], ['side-b', 'Side', h + t]].map(function (x) {
      return { id: 'sleeve-' + x[0], label: x[1], w: x[2], top: e, bot: e };
    });
    if (opt.window) walls[2].holes = [roundRect((w + t) / 2, 0, w * 0.6, len * 0.6)];
    if (opt.thumb) walls[2].notch = Math.min(10, w / 5, len / 6);
    return tube(walls, 0, Q, t, { w: Math.min(15, h * 0.7), top: e - 1, bot: e - 1 }).nodes;
  }

  /* ---------- Tray on any convex base: each wall has a glue tab that sits inside the next wall ---------- */
  function tray(inner, H, t, id, names) {
    var P = grow(inner, t / 2), n = P.length, h = H + t / 2;
    var nodes = [{ id: id, label: names[0], parent: null, at: [0, 0], rot: 0, poly: P }];
    var E = P.map(function (p, i) {
      var q = P[(i + 1) % n], c = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return { p: p, q: q, c: c, n: [(q[1] - p[1]) / c, (p[0] - q[0]) / c] };
    });
    E.forEach(function (e, i) {
      var f = E[(i + 1) % n], turn = Math.acos(e.n[0] * f.n[0] + e.n[1] * f.n[1]), cut = t / Math.sin(turn), w = id + '-wall' + i;
      nodes.push({ id: w, label: names[1], parent: id, at: [(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2], rot: toward(e.n), stage: [0.12, 0.5],
        poly: rect(-e.c / 2 + cut, 0, e.c / 2, h) });
      // On bases with more than four sides the tab must also clear the next wall on the flat sheet.
      var free = turn - 0.08, v0 = t / 2 + CLEAR, tall = h - CLEAR - v0;
      var slope = free < Q - 0.15 ? 1 / Math.tan(free) : 0.15;
      var g = Math.min(15, f.c * 0.4, tall * 0.5 / slope), mid = v0 + tall / 2;
      nodes.push({ id: w + '-tab', label: 'Tab', parent: w, at: [-e.c / 2 + cut, mid], rot: Q, angle: turn, stage: [0, 0.4],
        poly: [[-tall / 2, 0], [tall / 2, 0], [tall / 2 - 0.15 * g, g], [-tall / 2 + slope * g, g]] });
    });
    return nodes;
  }
  function withLid(base, v, t) {
    // The lid's own corner tabs take up one board thickness inside it, so allow for that as well.
    var a = tray(base, v.h, t, 'base', ['Base', 'Wall']), b = tray(grow(base, 2 * t + CLEAR), v.lh, t, 'lid', ['Lid', 'Lid wall']);
    b[0].place = { flat: [0, 0], mid: [0, 0, v.h * 1.6 + v.lh + 20], end: [0, 0, v.h + t], flip: true };
    return [a, b];
  }
  function drawer(trayNodes, outL, outW, outH, t, opt) {
    // The sleeve glue flap takes up one board thickness inside, so the sleeve is that much wider.
    var s = sleeve(outW + 2 * CLEAR + t, outH + 2 * CLEAR, outL, t, opt);
    s[0].place = { flat: [0, 0], rz: -Q, mid: [outL * 1.15, t / 2, -t - CLEAR], end: [0, t / 2, -t - CLEAR] };
    return [trayNodes, s];
  }

  /* ---------- Box on a regular base, closed by a lid with tuck tabs at each end ---------- */
  function prism(v, t, opt) {
    var N = v.n, turn = 2 * Math.PI / N, k = Math.tan(turn / 2), c = v.a + t * k, r = c / 2 / k, top = (v.h + t) / 2, mid = Math.floor((N - 1) / 2);
    var slope = Math.min(1.3, turn - 0.1), walls = [], i, far = r - t - 0.25;
    // Lid outline: hinge edge on the wall, every other edge just inside the walls.
    var ns = [], P = [];
    for (i = 0; i < N; i++) ns.push([Math.cos(-Q + i * turn), Math.sin(-Q + i * turn)]);
    for (i = 0; i < N; i++) P.push(meet(ns[i], i ? far : r, ns[(i + 1) % N], (i + 1) % N ? far : r));
    P = P.map(function (p) { return [p[0], p[1] + r]; });    // P[i] ends edge i
    var edge = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), T = Math.min(15, v.h / 4, edge * 0.36 * Math.tan(slope));
    for (i = 0; i < N; i++) walls.push({ id: 'wall' + i, label: 'Side', w: c, top: top, bot: top });
    if (opt.window) walls[N - 1].holes = [roundRect(c / 2, 0, v.a * 0.55, v.h * 0.4)];
    var B = tube(walls, mid, turn, t, { w: Math.min(15, v.a * 0.4), top: top - T - t - 1, bot: top - T - t - 1 });
    ['top', 'bottom'].forEach(function (end) {
      B.flap(mid, end, 0, { id: end, label: end === 'top' ? 'Top' : 'Bottom', stage: [0.62, 0.95], poly: P });
      for (var i = 1; i < N; i++) {
        var a = P[i - 1], b = P[i], w = Math.hypot(a[0] - b[0], a[1] - b[1]) - 2 * Math.max(t * k + 0.2, (t * (1 + Math.abs(Math.cos(turn))) / 2 + 0.1) / Math.sin(turn));
        var h = Math.min(T, w * 0.4 * Math.tan(slope));
        B.nodes.push({ id: end + '-tab' + i, label: 'Tab', parent: end, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rot: toward(ns[i]), stage: [0.5, 0.75],
          poly: trap(w, h, h / Math.tan(slope)) });
      }
    });
    B.nodes[0].stand = true;
    return [B.nodes];
  }

  /* ---------- Sloping walls on a regular base: pyramid when the top is 0 ---------- */
  function flare(N, a, b, H, t) {
    var turn = 2 * Math.PI / N, k = Math.tan(turn / 2), point = b === 0;
    var ab = a + t * k, at = point ? 0 : b + t * k, rb = ab / 2 / k, rt = at / 2 / k, S = Math.hypot(H, rt - rb);
    var tilt = Math.atan2(rb - rt, H), fold = Math.acos(Math.pow(Math.cos(tilt), 2) * Math.cos(turn) + Math.pow(Math.sin(tilt), 2));
    var ny = Math.hypot(S, (at - ab) / 2), n = [-S / ny, (ab - at) / 2 / ny];            // outward from the left edge
    var d = -n[0] * ab / 2 - t / Math.sin(fold);
    var wall = [[-ab / 2, 0], [ab / 2, 0], [at / 2, S]].concat(point ? [] : [[-at / 2, S]]);
    wall = clip(wall, n, d);
    if (point) wall = clip(wall, [0, 1], S - 0.6 * t * S * S / rb / H);                  // leave room for the board at the tip
    function onEdge(y) { return [(d - n[1] * y) / n[0], y]; }
    var p0 = onEdge((t + CLEAR) * S / H), p1 = onEdge(point ? S * 0.78 : S - 1), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    var gap = 2 * Math.PI - (Math.PI - turn) - 2 * Math.atan2(S, (ab - at) / 2);           // free angle between walls on the sheet
    var g = Math.min(12, len * 0.2, ab * (point ? 0.14 : 0.2)), s0 = 1 / Math.tan(Math.min(0.9, gap - 0.12));
    var base = grow(regular(N, ab), 0), nodes = [{ id: 'base', label: 'Base', parent: null, at: [0, 0], rot: 0, poly: base }];
    base.forEach(function (p, i) {
      var q = base[(i + 1) % N], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], id = 'wall' + i;
      nodes.push({ id: id, label: 'Side', parent: 'base', at: m, rot: toward([m[0] / rb, m[1] / rb]), angle: Math.atan2(H, rt - rb), stage: [0.25, 1], poly: wall });
      nodes.push({ id: id + '-tab', label: 'Tab', parent: id, at: [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], rot: toward(n), angle: fold, stage: [0, 0.5],
        poly: [[-len / 2, 0], [len / 2, 0], [len / 2 - (point ? Math.max(g, len * 0.6) : g), g], [-len / 2 + Math.min(len * 0.3, s0 * g), g]] });
    });
    return [nodes];
  }

  /* ---------- Flat drawing from the panels ---------- */
  function area(p) {
    return Math.abs(p.reduce(function (s, a, i) { var b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  }
  function span(p) {
    var x = p.map(function (q) { return q[0]; }), y = p.map(function (q) { return q[1]; });
    return [Math.min.apply(0, x), Math.min.apply(0, y), Math.max.apply(0, x), Math.max.apply(0, y)];
  }
  function hinge(n) {
    if (n.hinge) return n.hinge;
    var x = n.poly.filter(function (p) { return Math.abs(p[1]) < 1e-7; }).map(function (p) { return p[0]; });
    return [Math.min.apply(0, x), Math.max.apply(0, x)];
  }
  function label(name, size, poly) {
    var A = 0, cx = 0, cy = 0, b = span(poly);
    poly.forEach(function (p, i) { var q = poly[(i + 1) % poly.length], k = p[0] * q[1] - q[0] * p[1]; A += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k; });
    cx /= 3 * A; cy /= 3 * A;
    var f = Math.abs(A) / 2 / ((b[2] - b[0]) * (b[3] - b[1])), w = (b[2] - b[0]) * f, h = (b[3] - b[1]) * f;
    return { label: name, size: size, x: cx - w / 2, y: cy - h / 2, w: w, h: h };
  }
  function sheetMaps(nodes, x0, y0) {
    var M = G.pose(nodes, 0), out = {};
    nodes.forEach(function (n) { var m = M[n.id]; out[n.id] = [m[12] - x0, y0 - m[13], m[0], -m[1], m[4], -m[5]]; });
    return out;
  }
  function flatten(pieces) {
    var nodes = [], loops = [], edge = null, b = [1e9, 1e9, -1e9, -1e9];
    pieces.forEach(function (piece) {
      function world(place) {
        if (place) piece[0].place.flat = place;
        var M = G.pose(piece, 0);
        return piece.map(function (n) {
          function w(p) { var q = G.apply(M[n.id], [p[0], p[1], 0]); return [q[0], q[1]]; }
          var h = n.parent ? hinge(n) : null;
          return { n: n, poly: n.poly.map(w), holes: (n.holes || []).map(function (x) { return x.map(w); }), crease: h && [w([h[0], 0]), w([h[1], 0])],
            folds: (n.folds || []).map(function (x) { return x.map(w); }), tears: (n.tears || []).map(function (x) { return x.map(w); }) };
        });
      }
      var list = world(), s = span([].concat.apply([], list.map(function (x) { return x.poly; })));
      if (edge !== null) {
        list = world([edge + 12 - s[0], -(s[1] + s[3]) / 2]);
        s = span([].concat.apply([], list.map(function (x) { return x.poly; })));
      }
      edge = s[2];
      b = [Math.min(b[0], s[0]), Math.min(b[1], s[1]), Math.max(b[2], s[2]), Math.max(b[3], s[3])];
      loops.push(list); nodes = nodes.concat(piece);
    });
    function page(p) { return [p[0] - b[0], b[3] - p[1]]; }
    var maps = {};   // panel position -> place on the sheet, as [origin, step for x, step for y]
    pieces.forEach(function (piece) { Object.assign(maps, sheetMaps(piece, b[0], b[3])); });
    var geo = { nodes: nodes, width: b[2] - b[0], height: b[3] - b[1], page: maps, outlines: [], slots: [], creases: [], tears: [], panels: [], area: 0 };
    loops.forEach(function (list) {
      geo.outlines.push(G.outerLoop(list.map(function (x) { return x.poly.map(page); })));
      list.forEach(function (x) {
        var s = span(x.n.poly), poly = x.poly.map(page);
        x.holes.forEach(function (h) { geo.slots.push(h.map(page)); });
        if (x.crease) geo.creases.push(x.crease.map(page));
        x.folds.forEach(function (l) { geo.creases.push(l.map(page)); });
        x.tears.forEach(function (l) { geo.tears.push(l.map(page)); });
        geo.panels.push(label(x.n.label, [s[2] - s[0], s[3] - s[1]], poly));
        geo.area += area(poly);
      });
    });
    return geo;
  }

  /* ---------- Pillow box ----------
     Each face bends into an arc of width W and rise H/2. A crease on the matching curve lets the end
     flap stand straight up and span the full height at every point. */
  function pillow(v, t, opt) {
    var L = v.l, s = v.h / 2, R = (v.w * v.w / 4 + s * s) / 2 / s, half = Math.asin(v.w / 2 / R), A = 2 * R * half, g = Math.min(15, v.w * 0.25), N = 24;
    function rise(u) { return Math.max(0, R * Math.cos(u / R - half) - (R - s)); }
    function chord(u) { return R * Math.sin(u / R - half); }
    var us = []; for (var i = 0; i <= N; i++) us.push(A * i / N);
    var thumb = opt.thumb ? Math.min(8, v.w / 6, v.h / 3) : 0, cutU = us.slice();
    if (thumb) { for (i = 0; i <= 12; i++) cutU.push(A / 2 - thumb * Math.cos(i * Math.PI / 12)); cutU.sort(function (a, b) { return a - b; }); }
    function edgeOut(u, notch) { var d = Math.abs(u - A / 2); return rise(u) - (notch && d < thumb ? Math.sqrt(thumb * thumb - d * d) : 0); }
    var y0 = g, ox = s;                        // face 1 starts at y0, body starts at ox
    function pt(x, u, face) { return [ox + x, y0 + face * A + u]; }
    var out = [pt(0, 0, 0), [ox + g * 0.4, 0], [ox + L - g * 0.4, 0]];
    [0, 1].forEach(function (f) { cutU.forEach(function (u) { out.push(pt(L + edgeOut(u, f), u, f)); }); });
    [1, 0].forEach(function (f) { cutU.slice().reverse().forEach(function (u) { out.push(pt(-edgeOut(u, f), u, f)); }); });
    var cr = [[pt(0, 0, 0), pt(L, 0, 0)], [pt(0, A, 0), pt(L, A, 0)]];
    [0, 1].forEach(function (f) {
      cr.push(us.map(function (u) { return pt(rise(u), u, f); }), us.map(function (u) { return pt(L - rise(u), u, f); }));
    });
    function box(name, a, b, x, y, w, h) { return { label: name, size: [a, b], x: x, y: y, w: w, h: h }; }
    var panels = [box('Glue flap', L, g, ox, 0, L, g)];
    [0, 1].forEach(function (f) {
      var y = y0 + f * A;
      panels.push(box(f ? 'Front' : 'Back', L, A, ox + s, y, L - 2 * s, A),
        box('End flap', A, v.h, 0, y + A * 0.2, 2 * s, A * 0.6), box('End flap', A, v.h, ox + L - s, y + A * 0.2, 2 * s, A * 0.6));
    });

    function surface(closed) {
      var q1 = G.ease(closed, 0, 0.5), q2 = G.ease(closed, 0.5, 0.75), th = G.ease(closed, 0.75, 1) * Q, tri = [], uv = [], part = [], now = 0;
      function mix(a, b, k) { return a + (b - a) * k; }
      // Point on a face (0 underneath, 1 folded over the top), then its place on the sheet seen from the inside.
      function at(x, u, f) { return solid(x, u, f).concat(ox + L - x, y0 + f * A + u); }
      function solid(x, u, f) {
        if (!f) return [x, mix(u - A / 2, chord(u), q2), -rise(u) * q2];
        var a = Math.PI * q1, flat = [A / 2 + u * Math.cos(a), u * Math.sin(a)];
        return [x, mix(flat[0], chord(A - u), q2), mix(flat[1], rise(u), q2)];
      }
      function flap(u, d, f, end) {
        var p = at(end ? L - rise(u) : rise(u), u, f), sg = end ? 1 : -1, in1 = f ? 0.6 * th : 0;
        return [p[0] + sg * (d * Math.cos(th) - in1), p[1], p[2] + (f ? -1 : 1) * d * Math.sin(th), p[3] - sg * d, p[4]];
      }
      function quad(a, b, c, d) {
        var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        if (Math.hypot(u[0], u[1], u[2]) < 1e-6) u = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
        if (Math.hypot(w[0], w[1], w[2]) < 1e-6) w = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
        var m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(m[0], m[1], m[2]) || 1;
        [a, b, c, a, c, d].forEach(function (p) { tri.push(p[0], p[1], p[2], m[0] / l, m[1] / l, m[2] / l); uv.push(p[3], p[4]); });
        part.push(now, now);
      }
      [0, 1].forEach(function (f) {
        for (var i = 0; i < N; i++) {
          var a = us[i], b = us[i + 1]; now = f;
          var mid = (a + b) / 2, hole = f && opt.window && Math.abs(mid - A / 2) < A * 0.2 ? (L - v.h) * 0.25 : 0;
          if (hole) {   // leave the window open
            quad(at(rise(a), a, f), at(L / 2 - hole, a, f), at(L / 2 - hole, b, f), at(rise(b), b, f));
            quad(at(L / 2 + hole, a, f), at(L - rise(a), a, f), at(L - rise(b), b, f), at(L / 2 + hole, b, f));
          } else quad(at(rise(a), a, f), at(L - rise(a), a, f), at(L - rise(b), b, f), at(rise(b), b, f));
          [0, 1].forEach(function (e) {
            var p = flap(a, 0, f, e), q = flap(b, 0, f, e), r = flap(b, 2 * rise(b), f, e), z = flap(a, 2 * rise(a), f, e);
            now = 2 + f * 2 + e; quad(p, q, r, z);
          });
        }
      });
      now = 9;
      function glue(x, d) { return [x, -A / 2 - d, 0, ox + L - x, y0 - d]; }
      if (q1 < 0.6) quad(glue(0, 0), glue(L, 0), glue(L - g * 0.4, g), glue(g * 0.4, g));
      return { tri: tri, uv: uv, part: part };
    }
    var slots = opt.window ? [roundRect(ox + L / 2, y0 + A * 1.5, (L - v.h) * 0.5, A * 0.4)] : [];
    // The top face for a logo: middle, then right and up as seen from outside, then its room.
    var faces = [{ name: 'Top', c: [ox + L / 2, y0 + A * 1.5], r: [-1, 0], u: [0, -1], w: L - v.h, h: A }];
    return { nodes: [], page: {}, faces: faces, surface: surface, width: L + v.h, height: g + 2 * A, outlines: [G.clean(out)], slots: slots, creases: cr, panels: panels, arc: A };
  }

  /* ---------- The styles ----------
     fields: key, name, default, smallest, largest, and 'n' for a plain number.
     off: how much bigger the outside is than the inside. axes: which field to label on the 3D box. */
  function F(l, w, h) {
    return [['l', 'Length'].concat(l), ['w', 'Width'].concat(w), ['h', 'Height'].concat(h)];
  }
  var LWH = { x: 'l', y: 'w', z: 'h' }, THIN = [0.5, 0.3, 2], THICK = [1.5, 0.3, 3];
  var CARTON = F([80, 25, 400], [50, 20, 300], [120, 30, 500]);
  var WINDOW = ['window', 'Window'], THUMB = ['thumb', 'Thumb notch'];
  function cartonStyle(kind, extra, rule) {
    return { fields: CARTON, t: THIN, options: [THUMB, WINDOW], axes: LWH, rule: rule,
      off: function (v, t) { return { l: 2 * t, w: 2 * t, h: extra * t }; },
      make: function (v, t, o) { return carton(v, t, o, kind); } };
  }
  function lidRule(v) { return v.lh > v.h ? ['lh', 'Lid height cannot be more than the box height.'] : null; }
  function sides(v) { return 2 * Math.tan(Math.PI / v.n); }

  var STYLES = {
    mailer: { fields: F([200, 60, 600], [150, 50, 500], [50, 20, 200]), t: [1.5, 0.3, 5], options: [], axes: LWH,
      off: function (v, t) { return { l: 6 * t, w: 2 * t, h: 2 * t }; },
      build: function (v, t) {
        var g = G.build(v.l, v.w, v.h, t);
        g.nodes = G.foldModel(g.dims);
        var base = g.panels.filter(function (p) { return p.id === 'base'; })[0];
        g.page = sheetMaps(g.nodes, -g.width / 2, base.y + base.h / 2);
        return g;
      } },
    'straight-tuck': cartonStyle('tuck', 4),
    'reverse-tuck': cartonStyle('reverse', 4),
    'snap-lock': cartonStyle('snap', 5),
    'auto-bottom': cartonStyle('auto', 5, function (v) { return v.l < v.w ? ['l', 'Length must be at least the width for this base.'] : null; }),
    'box-with-lid': { fields: F([150, 30, 500], [100, 30, 400], [50, 15, 200]).concat([['lh', 'Lid height', 25, 10, 200]]), t: THICK, options: [], axes: LWH, rule: lidRule,
      off: function (v, t) { return { l: 6 * t + 1, w: 6 * t + 1, h: 2 * t }; },
      make: function (v, t) { return withLid(rect(-v.l / 2, -v.w / 2, v.l / 2, v.w / 2), v, t); } },
    tray: { fields: F([200, 30, 600], [150, 30, 500], [40, 10, 200]), t: THICK, options: [], axes: LWH,
      off: function (v, t) { return { l: 2 * t, w: 2 * t, h: t }; },
      make: function (v, t) { return [tray(rect(-v.l / 2, -v.w / 2, v.l / 2, v.w / 2), v.h, t, 'base', ['Base', 'Wall'])]; } },
    sleeve: { fields: F([120, 20, 500], [100, 20, 400], [40, 10, 200]), t: THIN, options: [WINDOW], axes: LWH,
      off: function (v, t) { return { l: 0, w: 2 * t, h: 2 * t }; },
      make: function (v, t, o) { var s = sleeve(v.w, v.h, v.l, t, o); s[0].place = { flat: [0, 0], rz: -Q }; return [s]; } },
    drawer: { fields: F([120, 30, 400], [80, 30, 300], [30, 12, 150]), t: THIN, options: [WINDOW, THUMB], axes: LWH,
      off: function (v, t) { return { l: 2 * t, w: 5 * t + 1, h: 3 * t + 1 }; },
      make: function (v, t, o) {
        return drawer(tray(rect(-v.l / 2, -v.w / 2, v.l / 2, v.w / 2), v.h, t, 'base', ['Drawer', 'Wall']), v.l + 2 * t, v.w + 2 * t, v.h + t, t, o);
      } },
    'double-wall-drawer': { fields: F([150, 60, 400], [100, 50, 300], [35, 20, 150]), t: [0.5, 0.3, 3], options: [WINDOW, THUMB], axes: LWH,
      off: function (v, t) { return { l: 6 * t, w: 5 * t + 1, h: 3 * t + 1 }; },
      make: function (v, t, o) {   // the mailer base without its lid, already checked for fit
        var d = G.build(v.l, v.w, v.h, t).dims, names = { base: 'Drawer', back: 'End wall', front: 'End wall', outer: 'Outer side', strip: 'Top strip', inner: 'Inner side' };
        d.backH = d.frontH;
        var n = G.foldModel(d).filter(function (n) { return n.id !== 'lid' && n.id !== 'tuck'; }).map(function (n) {
          n.poly = n.loops[0]; n.holes = n.loops.slice(1).filter(function () { return n.id === 'base'; });
          n.label = names[n.id.split('-')[0]] || ''; if (/flap/.test(n.id)) n.label = 'Flap';
          if (n.hinge) n.hinge = [-n.hinge / 2, n.hinge / 2];
          return n;
        });
        return drawer(n, v.l + 6 * t, v.w + 2 * t, v.h + t, t, o);
      } },
    pillow: { fields: F([140, 50, 400], [80, 30, 250], [30, 10, 120]), t: [0.5, 0.3, 1], options: [WINDOW, THUMB], axes: LWH, outsideNo: true,
      rule: function (v) { return v.h > v.w * 0.6 ? ['h', 'Height must be 60% of the width or less.'] : v.l < v.h * 2 ? ['l', 'Length must be at least twice the height.'] : null; },
      build: pillow },
    triangle: { fixed: { n: 3 }, fields: [['a', 'Side', 80, 40, 300], ['h', 'Height', 120, 40, 400]], t: THIN, options: [WINDOW], axes: { x: 'a', z: 'h' },
      off: function (v, t) { return { a: sides(v) * t, h: 2 * t }; }, make: prism },
    polygon: { fields: [['n', 'Sides', 6, 5, 10, 'n'], ['a', 'Side', 50, 25, 200], ['h', 'Height', 100, 40, 400]], t: THIN, options: [WINDOW], axes: { x: 'a', z: 'h' },
      off: function (v, t) { return { a: sides(v) * t, h: 2 * t }; }, make: prism },
    'polygon-with-lid': { fields: [['n', 'Sides', 6, 3, 10, 'n'], ['a', 'Side', 70, 30, 250], ['h', 'Height', 60, 20, 200], ['lh', 'Lid height', 25, 12, 200]], t: THIN, options: [], axes: { x: 'a', z: 'h' }, rule: lidRule,
      off: function (v, t) { return { a: sides(v) * (3 * t + CLEAR), h: 2 * t }; },
      make: function (v, t) { return withLid(regular(v.n, v.a), v, t); } },
    'polygon-tray': { fields: [['n', 'Sides', 8, 3, 10, 'n'], ['a', 'Side', 60, 30, 250], ['h', 'Height', 35, 15, 150]], t: THIN, options: [], axes: { x: 'a', z: 'h' },
      off: function (v, t) { return { a: sides(v) * t, h: t }; },
      make: function (v, t) { return [tray(regular(v.n, v.a), v.h, t, 'base', ['Base', 'Wall'])]; } },
    slice: { fields: F([180, 60, 400], [140, 40, 400], [45, 20, 120]).concat([['lh', 'Lid height', 20, 12, 120]]), t: THIN, options: [], axes: LWH, outsideNo: true,
      rule: function (v) { return v.w < v.l * 0.5 || v.w > v.l * 1.6 ? ['w', 'Width must be 0.5 to 1.6 times the length.'] : lidRule(v); },
      make: function (v, t) { return withLid([[-v.l / 2, 0], [v.l / 2, -v.w / 2], [v.l / 2, v.w / 2]], v, t); } },
    coffin: { fields: F([200, 80, 500], [100, 40, 250], [40, 15, 150]).concat([['lh', 'Lid height', 20, 12, 150]]), t: THIN, options: [], axes: LWH, outsideNo: true,
      rule: function (v) { return v.w > v.l * 0.7 || v.w < v.l * 0.25 ? ['w', 'Width must be 0.25 to 0.7 times the length.'] : lidRule(v); },
      make: function (v, t) {
        var l = v.l / 2, w = v.w / 2, s = -l + v.l * 0.3, f = w * 0.55, h = w * 0.6;
        return withLid([[l, -f], [l, f], [s, w], [-l, h], [-l, -h], [s, -w]], v, t);
      } },
    pyramid: { fields: [['n', 'Sides', 4, 3, 8, 'n'], ['a', 'Base side', 80, 40, 250], ['h', 'Height', 100, 40, 300]], t: [0.5, 0.3, 1], options: [], axes: { x: 'a', z: 'h' }, outsideNo: true,
      rule: function (v) { return v.h < v.a * 0.6 ? ['h', 'Height must be at least 0.6 times the base side.'] : null; },
      make: function (v, t) { return flare(v.n, v.a, 0, v.h, t); } },
    tapered: { fields: [['a', 'Base side', 60, 30, 250], ['b', 'Top side', 90, 30, 300], ['h', 'Height', 100, 30, 300]], t: THIN, options: [], axes: { x: 'a', z: 'h' }, outsideNo: true,
      rule: function (v) { return Math.abs(v.b - v.a) > v.h * 0.7 ? ['b', 'Top side is too different from the base. Bring them closer or add height.'] : null; },
      make: function (v, t) { return flare(4, v.a, v.b, v.h, t); } }
  };

  /* Drawing and fold model for a style, from inside sizes. */
  function build(id, v, t, opt) {
    var S = STYLES[id], all = Object.assign({}, S.fixed, v);
    return S.build ? S.build(all, t, opt || {}) : flatten(S.make(all, t, opt || {}));
  }
  /* Outside minus inside for each field. */
  function offsets(id, v, t) { var S = STYLES[id]; return S.off ? S.off(Object.assign({}, S.fixed, v), t) : {}; }

  root.Boxes = { STYLES: STYLES, build: build, offsets: offsets,
    kit: { rect: rect, trap: trap, roundRect: roundRect, toward: toward, tube: tube, carton: carton, snapBase: snapBase, F: F, LWH: LWH, THIN: THIN } };
})(typeof globalThis !== 'undefined' ? globalThis : window);
