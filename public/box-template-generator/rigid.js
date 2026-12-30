/* Rigid (set-up) boxes: greyboard parts covered in wrap paper. All values in mm. Added to Boxes.STYLES.
   Assumptions to confirm with the factory: PAPER, GAP, TURN, the gutter between hinged boards and the magnet size.
   Parts are trays (one greyboard blank with V-grooves) or loose boards joined only by the wrap paper.
   In 3D each part has its outside face at local z = 0, and T is board plus paper on both faces. */
(function (root) {
  'use strict';
  var G = root.BoxGeometry, B = root.Boxes, Q = Math.PI / 2;
  var PAPER = 0.15, GAP = 0.5, TURN = 15, MAGNET = 10, ALWAYS = [-2, -1];

  function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  function circle(x, y, d) { var p = []; for (var i = 0; i < 32; i++) p.push([x + d / 2 * Math.cos(i * Math.PI / 16), y + d / 2 * Math.sin(i * Math.PI / 16)]); return p; }
  /* Whole symmetrical outline from its top right quarter, listed from the x axis round to the y axis. */
  function mirrored(q) {
    function m(x, y) { return q.map(function (p) { return [p[0] * x, p[1] * y]; }); }
    return G.clean(q.concat(m(-1, 1).reverse(), m(-1, -1), m(1, -1).reverse()));
  }
  function part(wrap, outline) { return { wrap: wrap, outline: outline, folds: [], holes: [], marks: [], labels: [] }; }
  function name(p, text, x0, y0, x1, y1) { p.labels.push([text, x0, y0, x1, y1]); }

  /* ---------- Tray: greyboard blank, its wrap, and its 3D shape. l, w, h are the clear inside. ---------- */
  function tray(id, l, w, h, t, title) {
    var T = t + 2 * PAPER, A = l / 2 + t + PAPER, C = w / 2 + t + PAPER, H = h + t, s = C - t;
    var board = part(false, mirrored([[A + H, s], [A, s], [A, C], [A, C + H]]));
    [1, -1].forEach(function (k) { board.folds.push([[-A, k * C], [A, k * C]], [[k * A, -s], [k * A, s]]); });
    name(board, title, -A, -C, A, C);
    name(board, 'Wall', -A, C, A, C + H); name(board, 'Wall', -A, -C - H, A, -C);
    name(board, 'Wall', A, -s, A + H, s); name(board, 'Wall', -A - H, -s, -A, s);

    var turn = Math.min(TURN, h - 2) + t, ear = Math.min(12, A * 0.8, C * 0.8), li = l / 2 - 1, wi = w / 2 - 1;
    var wrap = part(true, mirrored([[A + H + turn, wi], [A + H, wi], [A + H - 1, C], [A + H - 1, C + ear], [A + 1 + ear * 0.25, C + ear], [A + 1, C], [A, C], [A, C + H], [li, C + H], [li, C + H + turn]]));
    [1, -1].forEach(function (k) {
      wrap.folds.push([[-A, k * C], [A, k * C]], [[k * A, -C], [k * A, C]], [[k * (A + H), -wi], [k * (A + H), wi]], [[-li, k * (C + H)], [li, k * (C + H)]]);
      [1, -1].forEach(function (j) { wrap.folds.push([[j * (A + 1), k * C], [j * (A + H - 1), k * C]]); });
    });
    name(wrap, title + ' wrap', -A, -C, A, C);
    var node = { id: id, label: title, parent: null, at: [0, 0], rot: 0, shell: { x0: -l / 2 - T, y0: -w / 2 - T, x1: l / 2 + T, y1: w / 2 + T, t: T, h: h + T } };
    return { board: board, wrap: wrap, node: node, L: l + 2 * T, W: w + 2 * T, H: h + T, A: A, C: C };
  }

  /* ---------- Loose boards hinged by the wrap ----------
     Hinges sit on the outside paper. When closed, two boards are one thickness T apart round the corner. */
  function slab(id, label, parent, at, rot, x0, y0, x1, y1, T, stage, angle, open) {
    return { id: id, label: label, parent: parent, at: at, rot: rot, stage: stage || ALWAYS, angle: angle == null ? Q : angle, angle0: open || 0,
      shell: { x0: x0, y0: y0, x1: x1, y1: y1, t: T, h: T, solid: true } };
  }
  /* The boards spread flat with the real gutter between them: panel position -> drawing position. */
  function spread(nodes, extra) {
    return G.pose(nodes.map(function (n) {
      return { id: n.id, parent: n.parent, at: [n.at[0] - extra * Math.sin(n.rot), n.at[1] + extra * Math.cos(n.rot)], rot: n.rot, angle: 0, stage: ALWAYS };
    }), 0);
  }
  function boards(nodes, M, folds) {   // one greyboard drawing per board, plus the edges to mark on the wrap
    return nodes.map(function (n) {
      var S = n.shell, r = rect(S.x0 + PAPER, S.y0 + PAPER, S.x1 - PAPER, S.y1 - PAPER).map(function (p) { return G.apply(M[n.id], [p[0], p[1], 0]).slice(0, 2); });
      var xs = r.map(function (p) { return p[0]; }), ys = r.map(function (p) { return p[1]; });
      var b = { n: n, x0: Math.min.apply(0, xs), y0: Math.min.apply(0, ys), x1: Math.max.apply(0, xs), y1: Math.max.apply(0, ys) };
      b.lines = { b: [r[0], r[1]], r: [r[1], r[2]], t: [r[2], r[3]], l: [r[3], r[0]] };
      b.folds = (folds[n.id] || 'brtl').split('').map(function (k) { return b.lines[k]; });
      return b;
    });
  }
  function boardPart(list) {
    var p = part(false, null); p.outlines = [];
    list.forEach(function (b) { p.outlines.push(rect(b.x0, b.y0, b.x1, b.y1)); name(p, b.n.label, b.x0, b.y0, b.x1, b.y1); });
    return p;
  }
  function box2(x0, y0, x1, y1, cut) {   // rectangle with its far corners cut for the turn-in: cut = [bottom, top]
    var a = (cut || [0, 0])[0], b = (cut || [0, 0])[1];
    return G.clean([[x0 + a, y0], [x1 - a, y0], [x1, y0 + a], [x1, y1 - b], [x1 - b, y1], [x0 + b, y1], [x0, y1 - b], [x0, y0 + a]]);
  }

  /* ---------- Drawing: board pieces in one row, paper pieces in a row below ---------- */
  function compose(parts, nodes, homes) {
    function sheet(list) {
      var x = 0, lo = 1e9, hi = -1e9;
      list.forEach(function (p) {
        var all = [].concat.apply([], p.outlines || [p.outline]), xs = all.map(function (q) { return q[0]; }), ys = all.map(function (q) { return q[1]; });
        p.b = [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)];
        p.ox = x - p.b[0]; x += p.b[2] - p.b[0] + 12;
        lo = Math.min(lo, p.b[1]); hi = Math.max(hi, p.b[3]);
      });
      var h = Math.max.apply(0, list.map(function (p) { return p.b[3] - p.b[1]; }));
      list.forEach(function (p) { p.oy = h / 2 + (p.b[1] + p.b[3]) / 2; });
      return { width: x - 12, height: h, list: list };
    }
    function empty(w, h) { return { width: w, height: h, rigid: true, outlines: [], slots: [], creases: [], marks: [], panels: [] }; }
    function add(geo, p, ox, oy) {
      function at(q) { return [q[0] + ox, oy - q[1]]; }
      function put(list, items) { items.forEach(function (l) { var m = l.map(at); m.wrap = p.wrap; list.push(m); }); }
      put(geo.outlines, p.outlines || [p.outline]); put(geo.slots, p.holes); put(geo.creases, p.folds); put(geo.marks, p.marks);
      p.labels.forEach(function (l) { geo.panels.push({ label: l[0], size: [l[3] - l[1], l[4] - l[2]], x: l[1] + ox, y: oy - l[4], w: l[3] - l[1], h: l[4] - l[2] }); });
    }
    var A = sheet(parts.filter(function (p) { return !p.wrap; })), W = sheet(parts.filter(function (p) { return p.wrap; })), gap = 20;
    var geo = empty(Math.max(A.width, W.width), A.height + gap + W.height);
    geo.sheets = [[A, 0, 'greyboard'], [W, A.height + gap, 'wrap paper']].map(function (s) {
      var g = empty(s[0].width, s[0].height); g.name = s[2];
      s[0].list.forEach(function (p) { add(g, p, p.ox, p.oy); p.px = p.ox; p.py = p.oy + s[1]; add(geo, p, p.px, p.py); });
      return g;
    });
    // Printed paper only: the area an artwork file covers.
    var pr = W.list.filter(function (p) { return !p.lining; }), last = pr[pr.length - 1];
    geo.artArea = { x: 0, y: A.height + gap, w: last.px + last.b[2], h: W.height };
    geo.nodes = nodes; geo.page = {};
    nodes.forEach(function (n) {
      var h = homes[n.id] || homes[nodes[0].id], m = h.M ? h.M[n.id] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], p = h.wrap;
      geo.page[n.id] = [m[12] + p.px, p.py - m[13], m[0], -m[1], m[4], -m[5]];
    });
    return geo;
  }

  /* ---------- 1. Box with a lift-off lid ---------- */
  function lidPlace(base, lid, total, h) {
    return { flat: [base.L / 2 + lid.L / 2 + 20, 0], mid: [0, 0, total + h + 30], end: [0, 0, total], flip: true, t: [0, 0.5, 1] };
  }
  function liftOff(v, t) {
    var a = tray('base', v.l, v.w, v.h, t, 'Base'), b = tray('lid', a.L + 2 * GAP, a.W + 2 * GAP, v.lh, t, 'Lid');
    b.node.place = lidPlace(a, b, v.h + 2 * (t + 2 * PAPER), v.lh);
    return compose([a.board, b.board, b.wrap, a.wrap], [a.node, b.node], { base: a, lid: b });
  }

  /* ---------- 2. Shoulder box: a neck glued inside the base lines up base and lid ---------- */
  function shoulder(v, t) {
    var T = t + 2 * PAPER, Ln = v.l + 2 * T, Wn = v.w + 2 * T, hb = v.h - v.lh, hn = hb + v.nk;
    var a = tray('base', Ln + 2 * GAP, Wn + 2 * GAP, hb, t, 'Base'), b = tray('lid', Ln + 2 * GAP, Wn + 2 * GAP, v.lh, t, 'Lid');
    b.node.place = lidPlace(a, b, v.h + 2 * T, v.lh + v.nk);
    var x = [0], w = [Ln, Wn, Ln, Wn].map(function (s) { return s - 2 * PAPER; }), hh = hn - 2 * PAPER, i;
    w.forEach(function (s, i) { x.push(x[i] + s); });
    var board = part(false, rect(0, 0, x[4], hh)), wrap = part(true, rect(0, -TURN, x[4] + TURN, hh + TURN)); wrap.lining = true;
    for (i = 0; i < 4; i++) { name(board, 'Neck', x[i], 0, x[i + 1], hh); if (i) board.folds.push([[x[i], 0], [x[i], hh]]); }
    for (i = 1; i < 5; i++) wrap.folds.push([[x[i], -TURN], [x[i], hh + TURN]]);
    wrap.folds.push([[0, 0], [x[4] + TURN, 0]], [[0, hh], [x[4] + TURN, hh]]);
    name(wrap, 'Neck wrap', x[1], 0, x[3], hh);
    var neck = { id: 'neck', label: 'Neck', parent: null, at: [0, 0], rot: 0, lining: true, place: { flat: [0, 0, T] },
      shell: { x0: -Ln / 2, y0: -Wn / 2, x1: Ln / 2, y1: Wn / 2, t: T, h: hn, floor: false } };
    return compose([a.board, b.board, board, b.wrap, a.wrap, wrap], [a.node, b.node, neck], { base: a, lid: b, neck: { wrap: wrap } });
  }

  /* ---------- 3. Drawer in a rigid slipcase ---------- */
  function drawer(v, t) {
    var T = t + 2 * PAPER, d = tray('drawer', v.l, v.w, v.h, t, 'Drawer'), c = tray('case', d.W + 2 * GAP, d.H + 2 * GAP, d.L, t, 'Case back');
    var y = d.H / 2 - PAPER, slot = rect(d.A + y - 1, -6.5, d.A + y + 1, 6.5);
    d.board.holes.push(slot); d.wrap.holes.push(slot);
    var up = T + GAP;
    d.node.place = { flat: [d.L * 0.75, 0, up], mid: [d.L * 0.75, 0, up], end: [0, 0, up], t: [-2, -1, 1], from: 0 };
    c.node.place = { flat: [-d.L / 2 - T, 0, c.W / 2] };
    c.node.fix = [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1];   // stands the case on its side, open to the right
    var ribbon = slab('ribbon', 'Ribbon', 'drawer', [d.L / 2, 0, d.H / 2], -Q, -5, 0, 5, 18, 0.4, ALWAYS, -0.9);
    ribbon.lining = ribbon.loose = true;
    return compose([d.board, c.board, c.wrap, d.wrap], [d.node, c.node, ribbon], { drawer: d, 'case': c });
  }

  /* ---------- 4. Magnetic book-style box: tray glued into a hinged cover ---------- */
  function magnets(p, x, y) { [-1, 1].forEach(function (s) { p.marks.push(circle(s * x, y, MAGNET)); name(p, 'Magnet', s * x - MAGNET / 2, y - MAGNET / 2, s * x + MAGNET / 2, y + MAGNET / 2); }); }
  function magnetic(v, t) {
    var T = t + 2 * PAPER, a = tray('tray', v.l, v.w, v.h, t, 'Tray'), L = a.L / 2 + 1, W = a.W, Hs = a.H + 2 * T + GAP, gut = t + 1;
    a.node.place = { flat: [0, 0, T] };
    var N = [
      slab('bottom', 'Bottom board', null, [0, 0], 0, -L, -W / 2, L, W / 2, T),
      slab('spine', 'Spine', 'bottom', [0, W / 2 + T], 0, -L, 0, L, Hs, T),
      slab('cover', 'Cover', 'spine', [0, Hs], 0, -L, T, L, T + W, T, [0, 0.75], Q, -0.35),
      slab('flap', 'Front flap', 'cover', [0, W + 2 * T], 0, -L, 0, L, Hs - 1, T, [0.45, 1], Q, 0.15)];
    var M = spread(N, gut - T), list = boards(N, M, {}), board = boardPart(list), last = list[3], cut = 2 * TURN - 1.5 * t * Math.SQRT2;
    var wrap = part(true, box2(-L - TURN, list[0].y0 - TURN, L + TURN, last.y1 + TURN, [cut, cut]));
    list.forEach(function (b) { wrap.folds = wrap.folds.concat(b.folds); });
    name(wrap, 'Cover wrap', list[2].x0, list[2].y0, list[2].x1, list[2].y1);
    var y0 = list[2].y0 - gut - 10, y1 = last.y1 - 3, lining = part(true, rect(-L + 3, y0, L - 3, y1)); lining.lining = true;
    name(lining, 'Cover lining', -L + 3, y0, L - 3, y1);
    var mid = a.H / 2 - PAPER;   // height of the magnets on the tray front wall
    magnets(a.board, a.A * 0.6, -a.C - mid);
    magnets(board, a.A * 0.6, last.y0 + Hs - (T + a.H / 2) - PAPER);
    return compose([board, a.board, wrap, a.wrap, lining], N.concat(a.node), { bottom: { wrap: wrap, M: M }, spine: { wrap: wrap, M: M }, cover: { wrap: wrap, M: M }, flap: { wrap: wrap, M: M }, tray: a });
  }

  /* ---------- 5. Collapsible magnetic box: ships flat, side tabs hold it up with double-sided tape ---------- */
  function collapsible(v, t) {
    var T = t + 2 * PAPER, L = v.l / 2, W = v.w / 2 + T, h = v.h + T, Hs = v.h + 2 * T + GAP, X = L + T, gut = t + 1, e = gut - T, low = 13, d = Math.min(30, v.l / 2 - 2);
    var N = [slab('base', 'Base', null, [0, 0], 0, -L, -W, L, W, T),
      slab('front', 'Front wall', 'base', [0, -W - T], 2 * Q, -X, 0, X, h, T, [0.3, 0.58]),
      slab('back', 'Back wall', 'base', [0, W + T], 0, -X, 0, X, Hs, T, [0.3, 0.58]),
      slab('cover', 'Cover', 'back', [0, Hs], 0, -X, T, X, 2 * W + 2 * T, T, [0.6, 0.92]),
      slab('flap', 'Front flap', 'cover', [0, 2 * W + 3 * T], 0, -X, 0, X, Hs - 1, T, [0.7, 1])], folds = {};
    [1, -1].forEach(function (s) {
      var id = s > 0 ? 'right' : 'left';
      N.push(slab(id, 'Side wall', 'base', [s * (L + T), 0], -s * Q, -W, 0, W, h, T, [0.12, 0.42])); folds[id] = 'bt';
      [1, -1].forEach(function (k) {
        var x = k > 0 ? [2 - h, -low] : [low, h - 2];
        N.push(slab(id + (k > 0 ? '-tab-a' : '-tab-b'), 'Tab', id, [k * W, 0], -k * Q, x[0], T, x[1], T + d, T, [0, 0.25])); folds[N[N.length - 1].id] = 'b';
      });
    });
    var M = spread(N, e), list = boards(N, M, folds), at = {}, board = boardPart(list);
    list.forEach(function (b) { at[b.n.id] = b; });
    var side = 10, x1 = L + gut + h, end = at.flap.y1;
    function cross(inset, turned) {   // paper under the base, front and side walls
      var i = inset, T1 = turned ? TURN : -i, T2 = turned ? side : -i;
      return [rect(-L, -W - gut - 1, L, W + (turned ? gut + 1 : 0)), box2(-X - T2, at.front.y0 - T1, X + T2, -W - gut, turned ? [TURN, 0] : null),
        rect(-x1 + i, -W + i, x1 - i, W - i)].concat(turned ? [rect(-x1 - TURN, -W + 2, x1 + TURN, W - 2)] : [],
        [1, -1].map(function (s) { var a = s * (L + gut + low), b = s * (L + gut + h - 2 - i); return rect(Math.min(a, b), -W - gut - d + i, Math.max(a, b), W + gut + d - i); }));
    }
    var wrap = part(true, G.outerLoop(cross(0, true).concat([box2(-X - side, W + gut, X + side, end + TURN, [0, TURN])])));
    list.forEach(function (b) { wrap.folds = wrap.folds.concat(b.folds); });
    name(wrap, 'Base wrap', at.base.x0, at.base.y0, at.base.x1, at.base.y1); name(wrap, 'Cover wrap', at.cover.x0, at.cover.y0, at.cover.x1, at.cover.y1);
    var one = part(true, G.outerLoop(cross(2, false))), two = part(true, rect(-X + 2, at.back.y0 + 2, X - 2, end - 2)); one.lining = two.lining = true;
    name(one, 'Base lining', at.base.x0, at.base.y0, at.base.x1, at.base.y1); name(two, 'Cover lining', at.cover.x0, at.cover.y0, at.cover.x1, at.cover.y1);
    list.forEach(function (b) { if (b.n.label === 'Tab') board.marks.push(rect(b.x0 + 3, b.y0 + 3, b.x1 - 3, b.y1 - 3)); });
    var up = T + v.h / 2;
    magnets(board, X * 0.6, at.front.y1 + PAPER - up); magnets(board, X * 0.6, at.flap.y0 - PAPER + Hs - up);
    var home = { wrap: wrap, M: M };
    return compose([board, wrap, one, two], N, { base: home });
  }

  /* ---------- The styles ---------- */
  function F(l, w, h) { return [['l', 'Length'].concat(l), ['w', 'Width'].concat(w), ['h', 'Height'].concat(h)]; }
  var LWH = { x: 'l', y: 'w', z: 'h' }, GREY = [2, 1, 3];
  function th(t) { return t + 2 * PAPER; }
  function style(o) { return Object.assign({ rigid: true, t: GREY, options: [], axes: LWH, openEnd: 'Open' }, o); }
  Object.assign(B.STYLES, {
    'rigid-lid': style({ fields: F([200, 50, 500], [150, 50, 400], [60, 20, 250]).concat([['lh', 'Lid height', 30, 12, 250]]),
      rule: function (v) { return v.lh > v.h ? ['lh', 'Lid height cannot be more than the box height.'] : null; },
      off: function (v, t) { return { l: 4 * th(t) + 1, w: 4 * th(t) + 1, h: 2 * th(t) }; }, build: liftOff }),
    'rigid-shoulder': style({ fields: F([160, 50, 400], [160, 50, 400], [70, 35, 250]).concat([['lh', 'Lid height', 30, 14, 200], ['nk', 'Neck shows', 15, 6, 60]]),
      rule: function (v) { return v.h - v.lh < 14 ? ['lh', 'Lid height must leave at least 14 mm for the base.'] : v.nk > v.lh - 1 ? ['nk', 'The neck must show less than the lid height.'] : null; },
      off: function (v, t) { return { l: 4 * th(t) + 1, w: 4 * th(t) + 1, h: 2 * th(t) }; }, build: shoulder }),
    'rigid-drawer': style({ fields: F([150, 60, 400], [110, 50, 300], [40, 18, 150]),
      off: function (v, t) { return { l: 3 * th(t), w: 4 * th(t) + 1, h: 3 * th(t) + 1 }; }, build: drawer }),
    'rigid-magnetic': style({ fields: F([220, 80, 500], [160, 60, 400], [70, 25, 200]),
      off: function (v, t) { return { l: 2 * th(t) + 2, w: 4 * th(t), h: 3 * th(t) + GAP }; }, build: magnetic }),
    'rigid-collapsible': style({ fields: F([240, 100, 500], [180, 80, 400], [90, 35, 200]), openEnd: 'Flat',
      off: function (v, t) { return { l: 2 * th(t), w: 5 * th(t), h: 2 * th(t) + GAP }; }, build: collapsible })
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
