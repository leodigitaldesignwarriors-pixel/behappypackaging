/* SVG, DXF and PDF files, all drawn from Boxes.build() output. */
(function (root) {
  'use strict';
  var G = root.BoxGeometry;
  var PT = 72 / 25.4;            // points per mm
  var MARGIN = 10, OVERLAP = 10;
  var PAPER = { a4: { name: 'A4', w: 210, h: 297 }, letter: { name: 'US Letter', w: 215.9, h: 279.4 } };

  function n(v) { return String(+v.toFixed(4)); }
  function d(pts) { return 'M' + pts.map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join('L') + 'Z'; }

  /* Bleed goes round printed parts only: greyboard has none. */
  function printed(geo) { return geo.rigid ? geo.outlines.filter(function (o) { return o.wrap; }) : geo.outlines; }
  /* Rigid boxes keep board and paper on their own layers. */
  function layer(geo, shape, fold) { return geo.rigid ? (shape.wrap ? (fold ? 'WRAP_FOLD' : 'WRAP_CUT') : (fold ? 'BOARD_VGROOVE' : 'BOARD_CUT')) : fold ? 'CREASE' : 'CUT'; }
  var LAYERS = ['BOARD_CUT', 'BOARD_VGROOVE', 'WRAP_CUT', 'WRAP_FOLD'];

  /* Path data shared by the on-screen preview and the SVG download. */
  function paths(geo, bleed) {
    return {
      cut: geo.outlines.concat(geo.slots).map(d),
      crease: geo.creases.map(function (l) { return d(l).slice(0, -1); }),
      mark: (geo.marks || []).map(d),
      tear: (geo.tears || []).map(function (l) { return d(l).slice(0, -1); }),
      bleed: bleed ? printed(geo).map(function (o) { return d(G.offsetOutline(o, G.BLEED)); }) : []
    };
  }

  function svg(geo, opt) {
    var p = paths(geo, opt.bleed), w = geo.width + 2 * MARGIN, h = geo.height + 2 * MARGIN;
    function group(id, colour, list, extra) {
      return '  <g id="' + id + '" fill="none" stroke="' + colour + '" stroke-width="0.25"' + (extra || '') + '>\n' +
        list.map(function (x) { return '    <path d="' + x + '"/>\n'; }).join('') + '  </g>\n';
    }
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + n(w) + 'mm" height="' + n(h) +
      'mm" viewBox="' + [-MARGIN, -MARGIN, n(w), n(h)].join(' ') + '">\n  <title>' + opt.title + '</title>\n' +
      (opt.bleed ? group('BLEED', '#00963c', p.bleed) : '') +
      (geo.rigid ? LAYERS.map(function (l, i) {
        var list = (i % 2 ? geo.creases : geo.outlines.concat(geo.slots)).filter(function (s) { return layer(geo, s, i % 2) === l; });
        return group(l, i % 2 ? '#0000ff' : '#ff0000', list.map(function (s) { return i % 2 ? d(s).slice(0, -1) : d(s); }), i % 2 ? ' stroke-dasharray="3 2"' : '');
      }).join('') + group('MARK_DO_NOT_CUT', '#8a2be2', p.mark) :
      group('CUT', '#ff0000', p.cut) +
      group('CREASE', '#0000ff', p.crease, ' stroke-dasharray="3 2"') +
      (p.tear.length ? group('PERFORATION', '#ff7800', p.tear, ' stroke-dasharray="1.5 1"') : '') +
      (p.mark.length ? group('MARK_DO_NOT_CUT', '#8a2be2', p.mark) : '')) + '</svg>\n';
  }

  /* Artwork guide: the sheet as seen from the OUTSIDE, with no margin, so a design exported at this
     exact size lines up in the 3D mockup and on the printed side. */
  function guide(geo, title) {
    var R = geo.artArea || { x: 0, y: 0, w: geo.width, h: geo.height };
    function flip(p) { return [R.x + R.w - p[0], p[1] - R.y]; }
    function inside(l) { return l.every(function (p) { return p[0] > R.x - 0.01 && p[0] < R.x + R.w + 0.01 && p[1] > R.y - 0.01; }); }
    function set(list, end) { return list.filter(inside).map(function (l) { var s = d(l.map(flip)); return '    <path d="' + (end ? s.slice(0, -1) : s) + '"/>\n'; }).join(''); }
    var names = geo.panels.filter(function (q) { return q.x > R.x - 0.01 && q.x + q.w < R.x + R.w + 0.01 && q.y > R.y - 0.01; }).map(function (q) {
      var c = flip([q.x + q.w / 2, q.y + q.h / 2]), f = Math.min(6, q.h * 0.3, q.w / q.label.length * 1.4);
      return '    <text x="' + n(c[0]) + '" y="' + n(c[1] + f / 3) + '" font-size="' + n(f) + '">' + q.label + '</text>\n';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + n(R.w) + 'mm" height="' + n(R.h) + 'mm" viewBox="0 0 ' + n(R.w) + ' ' + n(R.h) + '">\n  <title>' + title +
      '. Artwork guide, outside view. Hide these lines, then export your design at this exact size.</title>\n  <g id="GUIDE_CUT" fill="none" stroke="#ff0000" stroke-width="0.25">\n' + set(geo.outlines.concat(geo.slots)) +
      '  </g>\n  <g id="GUIDE_FOLD" fill="none" stroke="#0000ff" stroke-width="0.25" stroke-dasharray="3 2">\n' + set(geo.creases, true) +
      '  </g>\n  <g id="GUIDE_NAMES" fill="#777777" font-family="Arial, sans-serif" text-anchor="middle">\n' + names + '  </g>\n</svg>\n';
  }

  /* DXF R12: mm, two layers. Cut shapes are closed polylines so corners always join. */
  function dxf(geo) {
    var o = [], marks = geo.marks || [], tears = geo.tears || [], extra = geo.rigid || marks.length;
    function w() { for (var i = 0; i < arguments.length; i += 2) o.push(arguments[i], arguments[i + 1]); }
    function xy(p, a, b) { w(a, n(p[0]), b, n(geo.height - p[1])); }   // DXF y points up
    w(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 9, '$INSUNITS', 70, 4, 9, '$MEASUREMENT', 70, 1,
      9, '$EXTMIN', 10, 0, 20, 0, 30, 0, 9, '$EXTMAX', 10, n(geo.width), 20, n(geo.height), 30, 0, 0, 'ENDSEC');
    w(0, 'SECTION', 2, 'TABLES');
    w(0, 'TABLE', 2, 'LTYPE', 70, 2,
      0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, 0,
      0, 'LTYPE', 2, 'DASHED', 70, 0, 3, 'Dashed line', 72, 65, 73, 2, 40, 5, 49, 3, 49, -2, 0, 'ENDTAB');
    w(0, 'TABLE', 2, 'LAYER', 70, (geo.rigid ? 4 : 2) + (extra ? 1 : 0) + (tears.length ? 1 : 0));
    (geo.rigid ? LAYERS : ['CUT', 'CREASE']).forEach(function (l, i) { w(0, 'LAYER', 2, l, 70, 0, 62, i % 2 ? 5 : 1, 6, i % 2 ? 'DASHED' : 'CONTINUOUS'); });
    if (tears.length) w(0, 'LAYER', 2, 'PERFORATION', 70, 0, 62, 30, 6, 'DASHED');
    if (extra) w(0, 'LAYER', 2, 'MARK_DO_NOT_CUT', 70, 0, 62, 6, 6, 'CONTINUOUS');
    w(0, 'ENDTAB', 0, 'ENDSEC');
    w(0, 'SECTION', 2, 'ENTITIES');
    geo.outlines.concat(geo.slots, marks).forEach(function (loop, i) {
      var L = i < geo.outlines.length + geo.slots.length ? layer(geo, loop) : 'MARK_DO_NOT_CUT';
      w(0, 'POLYLINE', 8, L, 66, 1, 10, 0, 20, 0, 30, 0, 70, 1);
      loop.forEach(function (p) { w(0, 'VERTEX', 8, L); xy(p, 10, 20); w(30, 0); });
      w(0, 'SEQEND', 8, L);
    });
    geo.creases.forEach(function (l) {
      if (l.length === 2) { w(0, 'LINE', 8, layer(geo, l, true)); xy(l[0], 10, 20); w(30, 0); xy(l[1], 11, 21); w(31, 0); return; }
      w(0, 'POLYLINE', 8, 'CREASE', 66, 1, 10, 0, 20, 0, 30, 0, 70, 0);   // curved fold
      l.forEach(function (p) { w(0, 'VERTEX', 8, 'CREASE'); xy(p, 10, 20); w(30, 0); });
      w(0, 'SEQEND', 8, 'CREASE');
    });
    tears.forEach(function (l) { w(0, 'LINE', 8, 'PERFORATION'); xy(l[0], 10, 20); w(30, 0); xy(l[1], 11, 21); w(31, 0); });
    w(0, 'ENDSEC', 0, 'EOF');
    return o.join('\r\n') + '\r\n';
  }

  /* ---------- PDF ----------
     Page content is written in mm with y pointing down; one matrix turns it into points. */
  function pdfFile(pages, title) {
    var objs = [null, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>', null,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Title (' + title + ') /Creator (Box template generator) >>'], kids = [];
    pages.forEach(function (p) {
      var body = PT.toFixed(8) + ' 0 0 ' + (-PT).toFixed(8) + ' 0 ' + n(p.h * PT) + ' cm\n' + p.ops.join('\n') + '\n';
      var id = objs.length;
      kids.push(id + ' 0 R');
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(p.w * PT) + ' ' + n(p.h * PT) + '] /Contents ' + (id + 1) +
        ' 0 R /Resources << /Font << /F1 3 0 R >> >> >>', '<< /Length ' + body.length + ' >>\nstream\n' + body + 'endstream');
    });
    objs[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>';
    var out = '%PDF-1.4\n', at = [];
    for (var i = 1; i < objs.length; i++) { at[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (i = 1; i < objs.length; i++) out += ('0000000000' + at[i]).slice(-10) + ' 00000 n \n';
    return out + 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info 4 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  }

  function line(x0, y0, x1, y1) { return n(x0) + ' ' + n(y0) + ' m ' + n(x1) + ' ' + n(y1) + ' l S'; }
  function text(s, x, y, size) {
    return 'BT /F1 ' + size + ' Tf 1 0 0 -1 ' + n(x) + ' ' + n(y) + ' Tm (' + s.replace(/[()\\]/g, '\\$&') + ') Tj ET';
  }
  function loopOps(pts, open) {
    return pts.map(function (p, i) { return n(p[0]) + ' ' + n(p[1]) + (i ? ' l' : ' m'); }).join(' ') + (open ? ' S' : ' s');
  }
  function drawing(geo, bleed) {
    var o = ['0.25 w 0 J 0 j [] 0 d'];
    if (bleed) { o.push('0 0.59 0.24 RG'); printed(geo).forEach(function (l) { o.push(loopOps(G.offsetOutline(l, G.BLEED))); }); }
    if (geo.marks) { o.push('0.54 0.17 0.89 RG'); geo.marks.forEach(function (s) { o.push(loopOps(s)); }); }
    o.push('1 0 0 RG');
    geo.outlines.concat(geo.slots).forEach(function (s) { o.push(loopOps(s)); });
    o.push('0 0 1 RG [3 2] 0 d');
    geo.creases.forEach(function (l) { o.push(loopOps(l, true)); });
    if (geo.tears && geo.tears.length) { o.push('1 0.47 0 RG [1.5 1] 0 d'); geo.tears.forEach(function (l) { o.push(loopOps(l, true)); }); }
    o.push('[] 0 d');
    return o;
  }
  function testLine(x, y) {
    return ['0 G 0 g 0.25 w', line(x, y, x + 100, y), line(x, y - 1.5, x, y + 1.5), line(x + 100, y - 1.5, x + 100, y + 1.5),
      text('This line must measure 100 mm', x + 102.5, y + 0.8, 2.3)];
  }

  /* Rigid boxes get one page for the greyboard and one for the paper, because they are cut from different sheets. */
  function pdfFull(geo, opt) {
    return pdfFile((geo.sheets || [geo]).map(function (g) { return fullPage(g, opt.title + (g.name ? ', ' + g.name : ''), opt.bleed); }), opt.title);
  }
  function fullPage(geo, title, bleed) {
    var w = geo.width + 2 * MARGIN, h = geo.height + 2 * MARGIN;
    var ops = ['q 1 0 0 1 ' + MARGIN + ' ' + MARGIN + ' cm'].concat(drawing(geo, bleed), 'Q', testLine(MARGIN, h - 4),
      text('Print at Actual size (100%).  ' + title, MARGIN, 4.5, 2.3));
    return { w: w, h: h, ops: ops };
  }

  function tileLayout(geo, paperId, bleed) {
    var paper = PAPER[paperId], pad = bleed ? G.BLEED + 0.5 : 0.5;
    var stepX = paper.w - 2 * MARGIN - OVERLAP, stepY = paper.h - 2 * MARGIN - OVERLAP;
    var cols = Math.max(1, Math.ceil((geo.width + 2 * pad - OVERLAP) / stepX));
    var rows = Math.max(1, Math.ceil((geo.height + 2 * pad - OVERLAP) / stepY));
    return { paper: paper, stepX: stepX, stepY: stepY, cols: cols, rows: rows,
      offX: (cols * stepX + OVERLAP - geo.width) / 2, offY: (rows * stepY + OVERLAP - geo.height) / 2 };
  }

  function tileCount(geo, paperId, bleed) { return (geo.sheets || [geo]).reduce(function (s, g) { var T = tileLayout(g, paperId, bleed); return s + T.cols * T.rows; }, 0); }
  function pdfTiled(geo, opt) {
    return pdfFile([].concat.apply([], (geo.sheets || [geo]).map(function (g) { return tiles(g, opt); })), opt.title);
  }
  function tiles(geo, opt) {
    var T = tileLayout(geo, opt.paper, opt.bleed), P = T.paper, pages = [];
    var pw = P.w - 2 * MARGIN, ph = P.h - 2 * MARGIN, art = drawing(geo, opt.bleed);
    function mark(x, y) { return [line(x - 4, y, x + 4, y), line(x, y - 4, x, y + 4)]; }
    for (var r = 0; r < T.rows; r++) for (var c = 0; c < T.cols; c++) {
      var name = String.fromCharCode(65 + r) + (c + 1), R = MARGIN + pw, B = MARGIN + ph, h = OVERLAP / 2;
      var ops = ['q ' + [MARGIN, MARGIN, n(pw), n(ph)].join(' ') + ' re W n q 1 0 0 1 ' +
        n(MARGIN + T.offX - c * T.stepX) + ' ' + n(MARGIN + T.offY - r * T.stepY) + ' cm'].concat(art, 'Q Q');
      // Alignment crosses sit in the middle of each overlap, so both pages carry the same cross.
      ops.push('0.45 G 0.2 w');
      [0.2, 0.8].forEach(function (f) {
        if (c > 0) ops = ops.concat(mark(MARGIN + h, MARGIN + ph * f));
        if (c < T.cols - 1) ops = ops.concat(mark(R - h, MARGIN + ph * f));
        if (r > 0) ops = ops.concat(mark(MARGIN + pw * f, MARGIN + h));
        if (r < T.rows - 1) ops = ops.concat(mark(MARGIN + pw * f, B - h));
      });
      // Page frame: the edge of the printed area.
      ops.push('0.7 G 0.15 w [1 1] 0 d ' + [MARGIN, MARGIN, n(pw), n(ph)].join(' ') + ' re S [] 0 d', '0 g',
        text(name, MARGIN, 8, 5),
        text((geo.name ? geo.name.charAt(0).toUpperCase() + geo.name.slice(1) + '.  ' : '') + 'Row ' + String.fromCharCode(65 + r) + ' of ' + String.fromCharCode(64 + T.rows) + ', column ' + (c + 1) + ' of ' + T.cols +
          '.  Print at Actual size (100%) on ' + P.name + '.', MARGIN + 12, 7.6, 2.8));
      if (!pages.length) ops = ops.concat(testLine(MARGIN, P.h - 5));
      pages.push({ w: P.w, h: P.h, ops: ops });
    }
    return pages;
  }

  root.BoxExports = { paths: paths, svg: svg, dxf: dxf, pdfFull: pdfFull, pdfTiled: pdfTiled, tileCount: tileCount, guide: guide, tileLayout: tileLayout, PAPER: PAPER };
})(typeof globalThis !== 'undefined' ? globalThis : window);
