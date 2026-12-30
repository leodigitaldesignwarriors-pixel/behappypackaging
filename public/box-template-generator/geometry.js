/* Mailer box geometry (roll-end, tuck-front) and the folding and outline maths shared by every box.
   All values in mm. L, W, H are INSIDE sizes, t is board thickness. Other box styles are in boxes.js. */
(function (root) {
  'use strict';

  var LIMITS = { L: [60, 600], W: [50, 500], H: [20, 200], t: [0.3, 5] };
  var BLEED = 3;

  function toInside(s, t) {
    return { L: s.L - 6 * t, W: s.W - 2 * t, H: s.H - 2 * t };
  }
  function toOutside(s, t) {
    return { L: s.L + 6 * t, W: s.W + 2 * t, H: s.H + 2 * t };
  }

  function dimensions(L, W, H, t) {
    var tabW = Math.min(40, Math.max(12, 0.15 * W));
    var flapH = H - t - 1;
    return {
      L: L, W: W, H: H, t: t,
      baseL: L + 5 * t, baseW: W + t,
      frontL: L + 3 * t, frontH: H + t / 2,
      backL: L + 3 * t, backH: H + t,
      lidL: L + 6 * t - 1, lidW: W,
      tuckL: L - 1, tuckH: H - t,
      sideL: W - 1, outerH: H, stripW: 2 * t, innerH: H - t / 2 - 0.5,
      flapL: Math.min(W / 2 - 2, Math.max(25, 1.2 * H)), flapH: flapH,
      // The flap sits between the base and the top strip with 0.5 mm clear at each end.
      flapGap: t / 2 + 0.5,
      flapTaper: Math.min(4, 0.15 * flapH),
      tuckCorner: Math.min(8, (H - t) / 3),
      tabW: tabW, tabD: t,
      tabAt: 0.25 * (W - 1),        // tab centres, measured from the middle of the side
      slotL: tabW + 1, slotW: t + 0.5,
      slotIn: 2 * t,                // slot centre, measured in from the base side fold
      sheetW: L + 4 * H + 10 * t - 1,
      sheetH: 2 * W + 3 * H + 1.5 * t
    };
  }

  function clean(pts) {
    return pts.filter(function (p, i) {
      var q = pts[(i + pts.length - 1) % pts.length];
      return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6;
    });
  }

  /* Flat drawing. Origin is the top left of the sheet and y points down. */
  function build(L, W, H, t) {
    var d = dimensions(L, W, H, t);
    var cx = d.sheetW / 2;
    var y1 = d.tuckH, y2 = y1 + d.lidW, y3 = y2 + d.backH, y4 = y3 + d.baseW, y5 = y4 + d.frontH;
    var mid = (y3 + y4) / 2, s0 = mid - d.sideL / 2, s1 = mid + d.sideL / 2;
    var bf1 = y3 - d.flapGap, bf0 = bf1 - d.flapH;   // back flap, top and bottom
    var ff0 = y4 + d.flapGap, ff1 = ff0 + d.flapH;   // front flap
    var hb = d.baseL / 2, hw = d.backL / 2, hl = d.lidL / 2, ht = d.tuckL / 2;
    var xo = hb + d.outerH, xs = xo + d.stripW, xi = xs + d.innerH, xt = xi + d.tabD;
    var c = d.tuckCorner, tp = d.flapTaper, fx = hw + d.flapL;
    var ta = mid - d.tabAt, tb = mid + d.tabAt, tw = d.tabW / 2;

    // Right half from top to bottom, x measured from the centre line.
    var half = [
      [ht - c, 0], [ht, c], [ht, y1], [hl, y1], [hl, y2], [hw, y2],
      [hw, bf0], [fx, bf0 + tp], [fx, bf1 - tp], [hw, bf1], [hw, y3], [hb, y3],
      [hb, s0], [xi, s0],
      [xi, ta - tw], [xt, ta - tw], [xt, ta + tw], [xi, ta + tw],
      [xi, tb - tw], [xt, tb - tw], [xt, tb + tw], [xi, tb + tw],
      [xi, s1], [hb, s1], [hb, y4], [hw, y4],
      [hw, ff0], [fx, ff0 + tp], [fx, ff1 - tp], [hw, ff1], [hw, y5]
    ];
    var right = half.map(function (p) { return [cx + p[0], p[1]]; });
    var left = half.map(function (p) { return [cx - p[0], p[1]]; }).reverse();

    var slots = [], creases = [], panels = [];
    function rect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    function panel(id, label, a, b, x0, y0, x1, y1) {
      panels.push({ id: id, label: label, size: [a, b], x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    function hfold(w, y) { creases.push([[cx - w, y], [cx + w, y]]); }

    hfold(ht, y1); hfold(Math.min(hl, hw), y2); hfold(hw, y3); hfold(hw, y4);
    panel('tuck', 'Tuck', d.tuckL, d.tuckH, cx - ht, 0, cx + ht, y1);
    panel('lid', 'Lid', d.lidL, d.lidW, cx - hl, y1, cx + hl, y2);
    panel('back', 'Back wall', d.backL, d.backH, cx - hw, y2, cx + hw, y3);
    panel('base', 'Base', d.baseL, d.baseW, cx - hb, y3, cx + hb, y4);
    panel('front', 'Front wall', d.frontL, d.frontH, cx - hw, y4, cx + hw, y5);

    [-1, 1].forEach(function (s) {
      function X(v) { return cx + s * v; }
      function sidePanel(id, label, a, b, u0, v0, u1, v1) {
        panel(id + (s < 0 ? '-left' : '-right'), label, a, b,
          Math.min(X(u0), X(u1)), v0, Math.max(X(u0), X(u1)), v1);
      }
      [hb, xo, xs].forEach(function (x) { creases.push([[X(x), s0], [X(x), s1]]); });
      creases.push([[X(hw), bf0], [X(hw), bf1]], [[X(hw), ff0], [X(hw), ff1]]);
      [ta, tb].forEach(function (y) {
        var sx = X(hb - d.slotIn);
        slots.push(rect(sx - d.slotW / 2, y - d.slotL / 2, sx + d.slotW / 2, y + d.slotL / 2));
      });
      sidePanel('back-flap', 'Flap', d.flapL, d.flapH, hw, bf0, fx, bf1);
      sidePanel('front-flap', 'Flap', d.flapL, d.flapH, hw, ff0, fx, ff1);
      sidePanel('outer', 'Outer side', d.sideL, d.outerH, hb, s0, xo, s1);
      sidePanel('strip', 'Top strip', d.sideL, d.stripW, xo, s0, xs, s1);
      sidePanel('inner', 'Inner side', d.sideL, d.innerH, xs, s0, xi, s1);
    });

    var outline = clean(right.concat(left));
    return {
      dims: d, width: d.sheetW, height: d.sheetH,
      outline: outline, outlines: [outline], slots: slots, creases: creases, panels: panels
    };
  }

  /* ---------- Fold model, used by the 3D view and the fit checks ----------
     Each node is a flat panel hinged to its parent. Local axes: x along the hinge,
     y away from it, z towards the inside of the box. rot turns it in the parent plane.
     stage is the part of the closing movement (0 flat, 1 closed) in which it folds. */
  function foldModel(d) {
    function r(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
    var nodes = [], Q = Math.PI / 2;
    function add(id, parent, at, rot, stage, hinge, parts, loops) {
      nodes.push({ id: id, parent: parent, at: at, rot: rot, stage: stage, hinge: hinge,
        parts: parts, loops: loops || parts });
    }
    var hb = d.baseL / 2, hw = d.baseW / 2, sx = hb - d.slotIn, sw = d.slotW / 2, sl = d.slotL / 2, a = d.tabAt;
    var parts = [r(-sx + sw, -hw, sx - sw, hw)], slots = [];
    [-1, 1].forEach(function (s) {
      function rs(x0, y0, x1, y1) { return r(Math.min(s * x0, s * x1), y0, Math.max(s * x0, s * x1), y1); }
      parts.push(rs(sx + sw, -hw, hb, hw), rs(sx - sw, -hw, sx + sw, -a - sl),
        rs(sx - sw, -a + sl, sx + sw, a - sl), rs(sx - sw, a + sl, sx + sw, hw));
      slots.push(rs(sx - sw, -a - sl, sx + sw, -a + sl), rs(sx - sw, a - sl, sx + sw, a + sl));
    });
    add('base', null, [0, 0], 0, null, 0, parts, [r(-hb, -hw, hb, hw)].concat(slots));

    var c = d.tuckCorner, T = d.tuckL / 2, tp = d.flapTaper, f = d.flapH / 2, S = d.sideL / 2, w = d.tabW / 2;
    add('back', 'base', [0, hw], 0, [0, 0.3], d.backL, [r(-d.backL / 2, 0, d.backL / 2, d.backH)]);
    add('front', 'base', [0, -hw], 2 * Q, [0, 0.3], d.frontL, [r(-d.frontL / 2, 0, d.frontL / 2, d.frontH)]);
    add('lid', 'back', [0, d.backH], 0, [0.72, 1], Math.min(d.lidL, d.backL), [r(-d.lidL / 2, 0, d.lidL / 2, d.lidW)]);
    add('tuck', 'lid', [0, d.lidW], 0, [0.68, 0.92], d.tuckL,
      [[[-T, 0], [T, 0], [T, d.tuckH - c], [T - c, d.tuckH], [-T + c, d.tuckH], [-T, d.tuckH - c]]]);
    [-1, 1].forEach(function (s) {
      var n = s < 0 ? '-left' : '-right';
      var flap = [[[-f, 0], [f, 0], [f - tp, d.flapL], [-f + tp, d.flapL]]];
      add('back-flap' + n, 'back', [s * d.backL / 2, d.flapGap + f], -s * Q, [0.08, 0.36], d.flapH, flap);
      add('front-flap' + n, 'front', [s * d.frontL / 2, d.flapGap + f], -s * Q, [0.08, 0.36], d.flapH, flap);
      add('outer' + n, 'base', [s * hb, 0], -s * Q, [0.34, 0.54], d.sideL, [r(-S, 0, S, d.outerH)]);
      add('strip' + n, 'outer' + n, [0, d.outerH], 0, [0.5, 0.64], d.sideL, [r(-S, 0, S, d.stripW)]);
      var i = d.innerH, k = i + d.tabD;
      add('inner' + n, 'strip' + n, [0, d.stripW], 0, [0.54, 0.7], d.sideL,
        [r(-S, 0, S, i), r(-a - w, i, -a + w, k), r(a - w, i, a + w, k)],
        [[[-S, 0], [S, 0], [S, i], [a + w, i], [a + w, k], [a - w, k], [a - w, i],
          [-a + w, i], [-a + w, k], [-a - w, k], [-a - w, i], [-S, i]]]);
    });
    return nodes;
  }

  // Column-major 4x4 product.
  function mul(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function apply(m, p) {
    return [0, 1, 2].map(function (i) { return m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]; });
  }

  function ease(closed, a, b) {
    var u = Math.min(1, Math.max(0, (closed - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  /* First panel of a piece. stand: turns upright while folding. place: a second piece
     (lid or sleeve) that travels flat -> mid -> end, optionally turning over. */
  function rootMatrix(n, closed) {
    var p = n.place || { flat: [0, 0] }, z = p.rz || 0, x = n.stand ? ease(closed, 0.05, 0.5) * Math.PI / 2 : 0, at = [p.flat[0], p.flat[1], p.flat[2] || 0], when = p.t || [0.6, 0.8, 1];
    if (p.end) {
      var a = ease(closed, when[0], when[1]), b = ease(closed, p.from == null ? when[1] : p.from, when[2]);
      at = at.map(function (v, i) { return b > 0 || a === 1 ? p.mid[i] + (p.end[i] - p.mid[i]) * b : v + (p.mid[i] - v) * a; });
      if (p.flip) x += Math.PI * a;
    }
    var cz = Math.cos(z), sz = Math.sin(z), cx = Math.cos(x), sx = Math.sin(x);
    var m = [cz, sz * cx, sz * sx, 0, -sz, cz * cx, cz * sx, 0, 0, -sx, cx, 0, at[0], at[1], at[2], 1];
    return n.fix ? mul(m, n.fix) : m;
  }

  /* World matrix of every panel for closed = 0 (flat) to 1 (closed). */
  function pose(nodes, closed) {
    var out = {};
    nodes.forEach(function (n) {
      if (!n.parent) { out[n.id] = rootMatrix(n, closed); return; }
      var from = n.angle0 || 0, a = from + ease(closed, n.stage[0], n.stage[1]) * ((n.angle == null ? Math.PI / 2 : n.angle) - from);
      var cr = Math.cos(n.rot), sr = Math.sin(n.rot), ca = Math.cos(a), sa = Math.sin(a);
      // translate(at) * rotateZ(rot) * rotateX(a)
      out[n.id] = mul(out[n.parent], [
        cr, sr, 0, 0,
        -sr * ca, cr * ca, sa, 0,
        sr * sa, -cr * sa, ca, 0,
        n.at[0], n.at[1], n.at[2] || 0, 1]);
    });
    return out;
  }

  /* ---------- Bleed: outward offset of the outer cut line ----------
     Builds the raw offset path, splits it wherever it crosses itself, then walks
     round the outside. Narrow gaps between panels close up correctly. */
  function offsetOutline(pts, dist) {
    var n = pts.length, area = 0, i;
    for (i = 0; i < n; i++) { var q = pts[(i + 1) % n]; area += pts[i][0] * q[1] - q[0] * pts[i][1]; }
    var sg = area > 0 ? 1 : -1, raw = [];
    for (i = 0; i < n; i++) {
      var p = pts[i], d1 = dir(pts[(i + n - 1) % n], p), d2 = dir(p, pts[(i + 1) % n]);
      var n1 = [sg * d1[1], -sg * d1[0]], n2 = [sg * d2[1], -sg * d2[0]];
      if ((d1[0] * d2[1] - d1[1] * d2[0]) * sg >= -1e-9) {
        var k = dist / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
        raw.push([p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k]);
      } else {
        raw.push([p[0] + n1[0] * dist, p[1] + n1[1] * dist], p, [p[0] + n2[0] * dist, p[1] + n2[1] * dist]);
      }
    }
    return outerLoop([clean(raw)]);
  }

  function dir(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }

  /* Outside boundary of any set of connected closed loops. */
  function outerLoop(loops) {
    var segs = [], i, j;
    loops.forEach(function (l) { l.forEach(function (a, i) { segs.push({ a: a, b: l[(i + 1) % l.length], cuts: [0, 1] }); }); });
    function touch(s, p) {  // cut s at p if p lies on it
      var dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], l2 = dx * dx + dy * dy;
      var u = ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / l2;
      if (u > 0 && u < 1 && Math.hypot(s.a[0] + u * dx - p[0], s.a[1] + u * dy - p[1]) < 1e-5) s.cuts.push(u);
    }
    for (i = 0; i < segs.length; i++) for (j = i + 1; j < segs.length; j++) {
      var s = segs[i], o = segs[j];
      touch(s, o.a); touch(s, o.b); touch(o, s.a); touch(o, s.b);
      var rx = s.b[0] - s.a[0], ry = s.b[1] - s.a[1], ox = o.b[0] - o.a[0], oy = o.b[1] - o.a[1];
      var den = rx * oy - ry * ox;
      if (Math.abs(den) < 1e-9) continue;
      var ex = o.a[0] - s.a[0], ey = o.a[1] - s.a[1];
      var u = (ex * oy - ey * ox) / den, v = (ex * ry - ey * rx) / den;
      if (u > 0 && u < 1 && v > 0 && v < 1) { s.cuts.push(u); o.cuts.push(v); }
    }
    var V = [], links = [];
    function vertex(p) {
      for (var i = 0; i < V.length; i++) if (Math.abs(V[i][0] - p[0]) < 2e-5 && Math.abs(V[i][1] - p[1]) < 2e-5) return i;
      V.push(p); links.push([]); return V.length - 1;
    }
    segs.forEach(function (s) {
      var prev = -1;
      s.cuts.sort(function (a, b) { return a - b; }).forEach(function (u) {
        var v = vertex([s.a[0] + u * (s.b[0] - s.a[0]), s.a[1] + u * (s.b[1] - s.a[1])]);
        if (prev >= 0 && prev !== v && links[prev].indexOf(v) < 0) { links[prev].push(v); links[v].push(prev); }
        prev = v;
      });
    });
    var start = 0;
    V.forEach(function (p, i) { if (p[0] < V[start][0] - 1e-9 || (Math.abs(p[0] - V[start][0]) <= 1e-9 && p[1] < V[start][1])) start = i; });
    var out = [], at = start, back = Math.PI, from = -1;
    do {
      out.push(V[at]);
      var best = -1, turn = 10;
      links[at].forEach(function (nx) {
        if (nx === from && links[at].length > 1) return;
        var a = Math.atan2(V[nx][1] - V[at][1], V[nx][0] - V[at][0]) - back;
        while (a <= 1e-9) a += 2 * Math.PI;
        while (a > 2 * Math.PI + 1e-9) a -= 2 * Math.PI;
        if (a < turn) { turn = a; best = nx; }
      });
      from = at; at = best;
      back = Math.atan2(V[from][1] - V[at][1], V[from][0] - V[at][0]);
    } while (at !== start && out.length < 5000);
    return out.filter(function (p, i) {   // drop points in the middle of straight lines
      var a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length];
      var u = dir(a, p), v = dir(p, b);
      return Math.abs(u[0] * v[1] - u[1] * v[0]) > 1e-6;
    });
  }

  root.BoxGeometry = {
    LIMITS: LIMITS, BLEED: BLEED, toInside: toInside, toOutside: toOutside, build: build,
    foldModel: foldModel, pose: pose, ease: ease, mul: mul, apply: apply, clean: clean, offsetOutline: offsetOutline, outerLoop: outerLoop
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
