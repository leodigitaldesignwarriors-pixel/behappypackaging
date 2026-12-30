/* 3D mockup: every panel is a board of real thickness, hinged at its fold line, drawn with paper
   materials, soft light and shadows. Loaded only when the 3D view is opened. Plain WebGL 2, no library.
   Still pictures sharpen over about a second: each pass adds one more light direction to the average. */
(function () {
  'use strict';
  var G = window.BoxGeometry, PASSES = 96, MAP = 1024;

  /* ---------- Shaders ---------- */
  var HEAD = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n';
  var SHADOW_VS = HEAD + 'layout(location=0) in vec3 p;uniform mat4 vp,m;void main(){gl_Position=vp*m*vec4(p,1.);}';
  var SHADOW_FS = HEAD + 'void main(){}';
  var VS = HEAD + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;layout(location=3) in float k;' +
    'uniform mat4 vp,m;out vec3 wp,wn;out vec2 vt;flat out float vk;' +
    'void main(){vec4 w=m*vec4(p,1.);wp=w.xyz;wn=mat3(m)*n;vt=t;vk=k;gl_Position=vp*w;}';
  var FS = HEAD + 'in vec3 wp,wn;in vec2 vt;flat in float vk;out vec4 o;' +
    'uniform vec3 eye,key,key0,dome,outer,inner,core,back,artX,artY,foil;uniform float rough,coat,grain,flute,texel,floorOn,swap,artOn,foilOn;' +
    'uniform mat4 keyM,domeM;uniform sampler2DShadow keyS,domeS;uniform sampler2D art;' +
    'const float KEY=.80,DOME=.56;' +
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}' +
    'float seen(sampler2DShadow s,mat4 M,vec3 p){vec3 q=(M*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.;return texture(s,q);}' +
    // A softbox round the main light and a dimmer strip opposite, for coated paper and foil to reflect.
    'vec3 studio(vec3 d,float r){vec3 x=normalize(cross(vec3(0,0,1),key0)),y=cross(key0,x);float e=.08+r*.7;' +
    'float a=dot(d,x),b=dot(d,y),f=smoothstep(0.,.3+r,dot(d,key0));' +
    'float s=f*(1.-smoothstep(.42-e*.5,.42+e,abs(a)))*(1.-smoothstep(.3-e*.5,.3+e,abs(b)));' +
    'float w=(1.-smoothstep(.1,.16+e,abs(dot(d,normalize(vec3(-key0.x,-key0.y,.5)))-.86)));' +
    'return vec3(mix(.30,.62,smoothstep(-.35-r,.7+r,d.z)))+s*mix(1.9,.8,r)+w*.35*(1.-r);}' +
    'void main(){' +
    'if(floorOn>.5){vec3 q=wp+vec3(0,0,texel);' +
    'float lost=KEY*key.z*(1.-seen(keyS,keyM,q))+DOME*2.*dome.z*(1.-seen(domeS,domeM,q));o=vec4(back*(1.-.85*lost/(KEY*key0.z+DOME)),1.);return;}' +
    'vec3 n=normalize(wn),v=normalize(eye-wp);float k=vk;' +
    'if(k>3.5){k=gl_FrontFacing?0.:1.;if(!gl_FrontFacing)n=-n;}' +
    'vec3 gn=n,c;float r=.85,f=.25,metal=0.;' +
    'bool out_=k<.5;' +
    'if(k<1.5){c=(out_&&swap<.5)?outer:inner;' +
    'float fib=noise(vt*vec2(1.1,5.))*.5+noise(vt*vec2(6.,1.3)+9.)*.5,speck=smoothstep(.86,1.,noise(vt*2.3+31.));' +
    'float g=(out_||grain>.5)?grain:grain*.6;c*=1.+g*((fib-.5)*.34-speck*.22)+(noise(vt*.05)-.5)*.03;' +
    'if(flute>0.)n=normalize(n+normalize(cross(n,vec3(.31,.2,.93)))*sin(vt.x*6.2832/flute)*.012);' +
    'if(out_&&swap<.5){r=rough;f=coat;' +
    'if(artOn>.5){vec2 a=vec2(dot(artX,vec3(vt,1.)),dot(artY,vec3(vt,1.)));vec4 t=texture(art,a);' +
    'if(all(greaterThan(a,vec2(0)))&&all(lessThan(a,vec2(1)))&&t.a>.002){vec3 ink=pow(t.rgb/t.a,vec3(2.2));' +
    'if(foilOn>.5)metal=t.a;else c=mix(c,ink*(1.+grain*(fib-.5)*.2),t.a);}}}}' +
    'else if(k<3.5){c=core;float h=vt.y;' +
    'if(flute>0.){float wave=sin(vt.x*6.2832/flute)*.62,skin=smoothstep(.72,.8,abs(h)),w=k>2.5?1.-smoothstep(.12,.3,abs(h-wave)):.55;c=core*mix(.34,1.,max(skin,w));}}' +
    'vec3 q=wp+gn*texel*1.6;float kl=max(dot(n,key),0.),vis=kl>0.?seen(keyS,keyM,q):0.,dl=max(dot(n,dome),0.);' +
    'float lit=KEY*kl*vis+(dl>0.?DOME*2.*dl*seen(domeS,domeM,q)*(.8+.4*dome.z):0.)+.10+.10*max(-n.z,0.);' +
    'vec3 hv=normalize(key+v);float nh=max(dot(n,hv),0.),nv=max(dot(n,v),.02),a2=r*r*r*r,dn=nh*nh*(a2-1.)+1.;' +
    'float D=a2/(3.1416*dn*dn),fr=.04+.96*pow(1.-nv,5.);vec3 R=reflect(-v,n);' +
    'vec3 col=c*lit+f*(KEY*kl*vis*D*.05*vec3(1)+fr*studio(R,r)*min(lit,1.));' +
    'if(metal>0.){float s=noise(vt*7.)*.05;vec3 e=studio(normalize(R+s),.22);col=mix(col,foil*(e*.95*min(.35+lit,1.)+KEY*kl*vis*.12),metal);}' +
    'o=vec4(col,1.);}';
  var FULL_VS = HEAD + 'out vec2 q;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=p;gl_Position=vec4(p*2.-1.,0,1);}';
  var COPY_FS = HEAD + 'in vec2 q;out vec4 o;uniform sampler2D s;uniform float done;' +
    'void main(){vec3 c=texture(s,q).rgb;if(done>.5){vec2 e=q-.5;c*=1.-.22*dot(e,e);' +
    'c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c));c=pow(max(c,0.),vec3(1./2.2));' +
    'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;}o=vec4(c,1.);}';

  /* ---------- Shapes ---------- */
  /* Triangles for a flat shape with holes: join each hole to the edge, then cut off ears. */
  function triangulate(poly, holes) {
    function turn(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    function ccw(p, want) { var s = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return (s > 0) === want ? p.slice() : p.slice().reverse(); }
    var P = ccw(poly, true), out = [];
    holes.forEach(function (h) {
      h = ccw(h, false);
      var best = 1e18, bi = 0, bj = 0;
      P.forEach(function (p, i) { h.forEach(function (q, j) { var d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; bi = i; bj = j; } }); });
      P = P.slice(0, bi + 1).concat(h.slice(bj), h.slice(0, bj + 1), P.slice(bi));
    });
    var guard = 5000;
    while (P.length > 3 && guard--) {
      var cut = -1, flat = -1;
      for (var i = 0; i < P.length && cut < 0; i++) {
        var a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length], k = turn(a, b, c);
        if (Math.abs(k) < 1e-9) { flat = i; continue; }
        if (k < 0) continue;
        var ok = P.every(function (p) {
          if (p === a || p === b || p === c || (p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) return true;
          return !(turn(a, b, p) >= -1e-9 && turn(b, c, p) >= -1e-9 && turn(c, a, p) >= -1e-9);
        });
        if (ok) { out.push([a, b, c]); cut = i; }
      }
      if (cut < 0) cut = flat;
      if (cut < 0) break;
      P.splice(cut, 1);
    }
    if (P.length === 3) out.push(P);
    return out;
  }
  function pageOf(m) { return function (x, y) { return [m[0] + m[2] * x + m[4] * y, m[1] + m[3] * x + m[5] * y]; }; }
  function polyOf(n) { return n.poly || n.loops[0]; }

  /* Vertex layout: position 3, normal 3, place on the flat sheet 2, kind 1.
     Kinds: 0 outside, 1 inside, 2 cut edge along the flutes, 3 cut edge across them, 4 thin sheet. */
  function panelMesh(n, t, map) {
    var v = [], z = t / 2, page = pageOf(map), poly = polyOf(n), holes = n.holes || (n.loops ? n.loops.slice(1) : []);
    triangulate(poly, holes).forEach(function (T) {
      [z, -z].forEach(function (h) { T.forEach(function (p) { var q = page(p[0], p[1]); v.push(p[0], p[1], h, 0, 0, h > 0 ? 1 : -1, q[0], q[1], h > 0 ? 1 : 0); }); });
    });
    [poly].concat(holes).forEach(function (loop, r) {
      var s = 0, run = 0; loop.forEach(function (a, i) { var b = loop[(i + 1) % loop.length]; s += a[0] * b[1] - b[0] * a[1]; });
      var f = (s > 0) === (r === 0) ? 1 : -1;
      loop.forEach(function (a, i) {
        var b = loop[(i + 1) % loop.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = f * (b[1] - a[1]) / l, ny = f * (a[0] - b[0]) / l;
        var A = page(a[0], a[1]), B = page(b[0], b[1]), kind = Math.abs(B[0] - A[0]) > Math.abs(B[1] - A[1]) ? 3 : 2;
        [[a, -1, 0], [b, -1, l], [b, 1, l], [a, -1, 0], [b, 1, l], [a, 1, 0]].forEach(function (c) { v.push(c[0][0], c[0][1], c[1] * z, nx, ny, 0, run + c[2], c[1], kind); });
        run += l;
      });
    });
    // Rounded outside of the fold, so corners look like bent board.
    var H = hinge(n);
    if (H) for (var k = 0; k < 16; k++) {
      var A = [Math.cos(k * Math.PI / 8), Math.sin(k * Math.PI / 8)], B = [Math.cos((k + 1) * Math.PI / 8), Math.sin((k + 1) * Math.PI / 8)];
      var side = A[1] + B[1] < 1e-6 || A[0] + B[0] < -1e-6 ? 0 : 1;
      [[H[0], A], [H[1], A], [H[1], B], [H[0], A], [H[1], B], [H[0], B]].forEach(function (c) { var q = page(c[0], c[1][0] * z); v.push(c[0], c[1][0] * z, c[1][1] * z, 0, c[1][0], c[1][1], q[0], q[1], side); });
      H.forEach(function (x, e) { [[0, 0], A, B].forEach(function (c) { v.push(x, c[0] * z, c[1] * z, e ? 1 : -1, 0, 0, c[0], c[1], 2); }); });
    }
    return v;
  }
  function hinge(n) {
    if (!n.parent) return null;
    if (n.hinge) return n.hinge.length ? n.hinge : [-n.hinge / 2, n.hinge / 2];
    var x = n.poly.filter(function (p) { return Math.abs(p[1]) < 1e-7; }).map(function (p) { return p[0]; });
    return [Math.min.apply(0, x), Math.max.apply(0, x)];
  }

  /* Paper-wrapped rigid part: a rounded slab, or a tray with walls. Local z = 0 is its outside face. */
  function shellMesh(n, map) {
    var S = n.shell, v = [], page = pageOf(map), cx = (S.x0 + S.x1) / 2, cy = (S.y0 + S.y1) / 2, a = (S.x1 - S.x0) / 2, b = (S.y1 - S.y0) / 2;
    var T = S.t, H = S.h, r = Math.min(0.6, T * 0.3), rc = Math.min(1, a / 2, b / 2), segs = [];
    function arc(da0, z0, sx, sz, from, kind) {   // quarter turn between a side and a face
      for (var i = 0; i < 4; i++) segs.push([0, 1].map(function (j) {
        var q = from + (i + j) * Math.PI / 8, c = Math.cos(q), s = Math.sin(q);
        return { d: da0 + sx * c * r, z: z0 + sz * s * r, nr: sx * c, nz: sz * s, k: kind };
      }));
    }
    function wall(d, z0, z1, nr, kind) { segs.push([{ d: d, z: z0, nr: nr, nz: 0, k: kind }, { d: d, z: z1, nr: nr, nz: 0, k: kind }]); }
    if (S.floor !== false) arc(-r, r, 1, -1, 0, 0);
    wall(0, S.floor === false ? 0 : r, H - r, 1, 0);
    arc(-r, H - r, 1, 1, 0, 0);
    if (S.solid) cap(-r, H, 1, 1);
    else {
      segs.push([{ d: -r, z: H, nr: 0, nz: 1, k: 0 }, { d: r - T, z: H, nr: 0, nz: 1, k: 0 }]);
      arc(r - T, H - r, -1, 1, 0, 0);
      wall(-T, H - r, S.floor === false ? 0 : T, -1, 1);
      if (S.floor !== false) cap(-T, T, 1, 1);
    }
    if (S.floor !== false) cap(-r, 0, -1, 0);
    function ring(side, d) {   // points along one side at inset d, from mid-corner to mid-corner
      var out = [], R = Math.max(0.05, rc + d), w = (side % 2 ? b : a) + d, e = (side % 2 ? a : b) + d;
      [-1, 1].forEach(function (s) {
        for (var i = 0; i <= 3; i++) {
          var q = (s < 0 ? 3 - i : i) * Math.PI / 12;
          out.push([s * (w - R + R * Math.sin(q)), e - R + R * Math.cos(q), s * Math.sin(q), Math.cos(q)]);
        }
      });
      return out;
    }
    function turned(side, x, y) { return side === 0 ? [x, -y] : side === 1 ? [y, x] : side === 2 ? [-x, y] : [-y, -x]; }
    segs.forEach(function (sg) {
      for (var side = 0; side < 4; side++) {
        var A = ring(side, sg[0].d), B = ring(side, sg[1].d), half = side % 2 ? a : b;
        var put = function (q, s) {
          var p = turned(side, q[0], q[1]), m = turned(side, q[2] * s.nr, q[3] * s.nr), u = turned(side, q[0], half + (s.k ? 2 * H + T - s.z : s.z > H / 2 ? s.z - s.d : s.z + s.d));
          var f = page(cx + u[0], cy + u[1]);
          v.push(cx + p[0], cy + p[1], s.z, m[0], m[1], s.nz, f[0], f[1], s.k);
        };
        for (var i = 0; i < A.length - 1; i++) { put(A[i], sg[0]); put(A[i + 1], sg[0]); put(B[i + 1], sg[1]); put(A[i], sg[0]); put(B[i + 1], sg[1]); put(B[i], sg[1]); }
      }
    });
    function cap(d, z, nz, kind) {
      var loop = [];
      for (var side = 0; side < 4; side++) ring(side, d).forEach(function (q) { loop.push(turned(side, q[0], q[1])); });
      loop.forEach(function (p, i) {
        [[0, 0], p, loop[(i + 1) % loop.length]].forEach(function (c) { var f = page(cx + c[0], cy + c[1]); v.push(cx + c[0], cy + c[1], z, 0, 0, nz, f[0], f[1], kind); });
      });
    }
    return v;
  }

  /* Curved sheet (pillow box): smooth the normals and put every triangle the same way round on the flat sheet. */
  function sheetMesh(s) {
    var v = [], sum = {}, keys = [], i, k;
    for (i = 0; i < s.tri.length; i += 18) {
      var c = i / 3, u = s.uv, flip = (u[c + 2] - u[c]) * (u[c + 5] - u[c + 1]) - (u[c + 3] - u[c + 1]) * (u[c + 4] - u[c]) < 0;
      var P = (flip ? [0, 2, 1] : [0, 1, 2]).map(function (j) { return [s.tri[i + j * 6], s.tri[i + j * 6 + 1], s.tri[i + j * 6 + 2], u[c + j * 2], u[c + j * 2 + 1]]; });
      var a = [0, 1, 2].map(function (q) { return P[1][q] - P[0][q]; }), b = [0, 1, 2].map(function (q) { return P[2][q] - P[0][q]; });
      var n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) continue;
      var part = s.part[i / 18];
      P.forEach(function (p) {
        k = part + '/' + p[3].toFixed(3) + '/' + p[4].toFixed(3);
        var q = sum[k] = sum[k] || [0, 0, 0];
        n.forEach(function (x, j) { q[j] += x; });
        keys.push(k); v.push(p[0], p[1], p[2], 0, 0, 0, p[3], p[4], 4);
      });
    }
    keys.forEach(function (k, j) { var q = sum[k], l = Math.hypot(q[0], q[1], q[2]) || 1; for (i = 0; i < 3; i++) v[j * 9 + 3 + i] = q[i] / l; });
    return v;
  }

  /* ---------- Vectors ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function lookAt(eye, c) {
    var z = norm(sub(eye, c)), x = norm(cross(Math.abs(z[2]) > 0.999 ? [0, 1, 0] : [0, 0, 1], z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  }
  function turnDir(m, d) { return [0, 1, 2].map(function (i) { return m[i] * d[0] + m[4 + i] * d[1] + m[8 + i] * d[2]; }); }
  function unturn(m, d) { return [0, 1, 2].map(function (i) { return m[i * 4] * d[0] + m[i * 4 + 1] * d[1] + m[i * 4 + 2] * d[2]; }); }
  function linear(hex) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(hex.substr(i, 2), 16) / 255, 2.2); }); }
  var IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  /* The outermost face on each side of the closed box, with its place on the flat sheet: where a logo can go. */
  function findFaces(geo, t) {
    if (geo.faces) return geo.faces;
    var M = G.pose(geo.nodes, 1), all = [], out = [];
    geo.nodes.forEach(function (n) {
      if (n.hidden || n.inner) return;   // inner: folded away inside, so no place for a logo
      var page = pageOf(geo.page[n.id]), S = n.shell;
      function add(pts, normal, toPage) { all.push({ n: n, pts: pts, normal: normal, page: toPage }); }
      if (!S) { add(polyOf(n).map(function (p) { return [p[0], p[1], -t / 2]; }), [0, 0, -1], function (p) { return page(p[0], p[1]); }); return; }
      add([[S.x0, S.y0, 0], [S.x1, S.y0, 0], [S.x1, S.y1, 0], [S.x0, S.y1, 0]], [0, 0, -1], function (p) { return page(p[0], p[1]); });
      if (S.solid) return;
      [[S.x0, -1, 0], [S.x1, 1, 0], [S.y0, -1, 1], [S.y1, 1, 1]].forEach(function (w) {
        var i = w[2], j = 1 - i, lo = [S.x0, S.y0][j], hi = [S.x1, S.y1][j], nm = [0, 0, 0]; nm[i] = w[1];
        add([[lo, 0], [hi, 0], [hi, S.h], [lo, S.h]].map(function (c) { var p = [0, 0, c[1]]; p[i] = w[0]; p[j] = c[0]; return p; }), nm,
          function (p) { var q = [p[0], p[1]]; q[i] = w[0] + w[1] * p[2]; return page(q[0], q[1]); });
      });
    });
    [['Top', [0, 0, 1]], ['Front', [0, -1, 0]], ['Right side', [1, 0, 0]], ['Left side', [-1, 0, 0]], ['Back', [0, 1, 0]]].forEach(function (d) {
      var best = null;
      all.forEach(function (f) {
        var m = M[f.n.id], N = turnDir(m, f.normal);
        if (dot(N, d[1]) < 0.45 || out.some(function (o) { return o.src === f; })) return;
        var W = f.pts.map(function (p) { return G.apply(m, p); }), far = -1e9, size = 0;
        W.forEach(function (p) { far = Math.max(far, dot(p, d[1])); });
        W.forEach(function (p, i) { if (i > 1) { var c = cross(sub(W[i - 1], W[0]), sub(p, W[0])); size += Math.hypot(c[0], c[1], c[2]) / 2; } });
        var score = far + dot(N, d[1]) * 20 + Math.min(size, 1e4) * 1e-5;
        if (!best || score > best.score) best = { score: score, src: f, N: N, m: m, W: W };
      });
      if (!best) return;
      var f = best.src, up = d[0] === 'Top' ? [0, 1, 0] : [0, 0, 1], k = dot(up, best.N);
      up = norm(sub(up, best.N.map(function (x) { return x * k; })));
      var right = cross(up, best.N), A = 0, c = [0, 0, 0], ref = f.pts[0];
      f.pts.forEach(function (p, i) {   // middle of the face, by area
        if (i < 2) return;
        var q = cross(sub(f.pts[i - 1], ref), sub(p, ref)), s = dot(q, f.normal) / 2; A += s;
        for (var j = 0; j < 3; j++) c[j] += s * (ref[j] + f.pts[i - 1][j] + p[j]) / 3;
      });
      c = c.map(function (x) { return x / A; });
      var lr = unturn(best.m, right), lu = unturn(best.m, up), p0 = f.page(c);
      function along(d) { var q = f.page([c[0] + d[0], c[1] + d[1], c[2] + d[2]]); return [q[0] - p0[0], q[1] - p0[1]]; }
      function reach(d) { var r = 1e9, hi = 0, lo = 0; f.pts.forEach(function (p) { var x = dot(sub(p, c), d); hi = Math.max(hi, x); lo = Math.max(lo, -x); }); r = Math.min(hi, lo); return 2 * r; }
      out.push({ name: d[0], src: f, c: p0, r: along(lr), u: along(lu), w: reach(lr), h: reach(lu) });
    });
    return out;
  }

  /* ---------- Viewer ---------- */
  window.createBox3D = function (host) {
    var canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    host.appendChild(canvas);
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) { canvas.remove(); return null; }
    var deep = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    if (!deep) PASSES = 24;
    var tags = ['L', 'W', 'H'].map(function () {
      var s = document.createElement('span'); s.className = 'tag3d'; host.appendChild(s); return s;
    });
    function program(vs, fs, names) {
      var p = gl.createProgram(), o = { p: p };
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
        var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('3D shader: ' + gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      names.split(',').forEach(function (n) { o[n] = gl.getUniformLocation(p, n); });
      return o;
    }
    var shade = program(VS, FS, 'vp,m,eye,key,key0,dome,outer,inner,core,back,artX,artY,foil,rough,coat,grain,flute,texel,floorOn,swap,artOn,foilOn,keyM,domeM,keyS,domeS,art');
    var cast = program(SHADOW_VS, SHADOW_FS, 'vp,m'), copy = program(FULL_VS, COPY_FS, 's,done');
    gl.enable(gl.DEPTH_TEST);

    function texture(w, h, format) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      return t;
    }
    var maps = [0, 1].map(function () {
      var t = texture(MAP, MAP, gl.DEPTH_COMPONENT24), f = gl.createFramebuffer();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
      gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      return { t: t, f: f };
    });
    var view = null;   // one pass, and the running average of all passes
    function targets(w, h) {
      if (view && view.w === w && view.h === h) return;
      if (view) { [view.one, view.sum].forEach(function (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }); gl.deleteRenderbuffer(view.depth); }
      view = { w: w, h: h, depth: gl.createRenderbuffer() };
      gl.bindRenderbuffer(gl.RENDERBUFFER, view.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      ['one', 'sum'].forEach(function (k) {
        var t = texture(w, h, deep ? gl.RGBA16F : gl.RGBA8), f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (k === 'one') gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, view.depth);
        view[k] = { t: t, f: f };
      });
    }
    var empty = texture(1, 1, gl.RGBA8);

    var S = { geo: null, t: 1, bufs: [], box: null, faces: [], closed: 1, az: 0.62, el: 0.42, zoom: 1, queued: false, pass: 0, perFrame: 6, last: 0,
      look: { outer: '#b9966c', inner: '#b9966c', core: '#b98f60', rough: 0.85, coat: 0.25, grain: 1, flute: 0 }, art: null, artTex: null };

    function upload(id, data, n) {
      var o = { id: id, n: data.length / 9, vao: gl.createVertexArray(), buf: gl.createBuffer(), node: n, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] };
      for (var i = 0; i < data.length; i += 9) for (var k = 0; k < 3; k++) { o.lo[k] = Math.min(o.lo[k], data[i + k]); o.hi[k] = Math.max(o.hi[k], data[i + k]); }
      gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 36, a[2]); });
      gl.bindVertexArray(null);
      return o;
    }
    function drop() { S.bufs.forEach(function (b) { gl.deleteBuffer(b.buf); gl.deleteVertexArray(b.vao); }); S.bufs = []; }
    var ground = upload('ground', [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].reduce(function (a, p) { return a.concat([p[0], p[1], 0, 0, 0, 1, 0, 0, 0]); }, []));

    function build(closed) {   // curved boxes change shape while folding, so their mesh is made again
      if (!S.geo.surface) return;
      drop(); S.bufs = [upload('surface', sheetMesh(S.geo.surface(closed)))]; S.shape = closed;
    }
    function matrices(closed) { var M = G.pose(S.geo.nodes, closed); M.surface = IDENTITY; return M; }
    /* Space the box takes up at a point in the folding. */
    function bounds(M) {
      var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      function take(v, i) { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }
      S.bufs.forEach(function (b) {
        var n = b.node;
        if (n && !n.shell) polyOf(n).forEach(function (p) { [-S.t / 2, S.t / 2].forEach(function (z) { G.apply(M[b.id], [p[0], p[1], z]).forEach(take); }); });
        else for (var i = 0; i < 8; i++) G.apply(M[b.id], [i & 1 ? b.hi[0] : b.lo[0], i & 2 ? b.hi[1] : b.lo[1], i & 4 ? b.hi[2] : b.lo[2]]).forEach(take);
      });
      return [lo, hi];
    }

    function perspective(tan, asp, near, far, jx, jy) {
      return [1 / (tan * asp), 0, 0, 0, 0, 1 / tan, 0, 0, jx, jy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0];
    }
    /* Camera, bounds and lights for this frame. */
    function scene(w, h) {
      if (S.geo.surface && S.shape !== S.closed) build(S.closed);
      var M = matrices(S.closed), b = bounds(M), lo = b[0], hi = b[1], c = [0, 1, 2].map(function (i) { return (lo[i] + hi[i]) / 2; });
      var rad = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 2, asp = w / h, tan = Math.tan(0.24);
      var dist = rad / Math.sin(0.24) / Math.min(1, asp) * 1.02 / S.zoom;
      var eye = [c[0] + dist * Math.sin(S.az) * Math.cos(S.el), c[1] - dist * Math.cos(S.az) * Math.cos(S.el), c[2] + dist * Math.sin(S.el)];
      return { M: M, c: c, rad: rad, floor: lo[2], asp: asp, tan: tan, eye: eye, near: Math.max(1, dist - rad * 1.2), far: dist + rad * 4, look: lookAt(eye, c) };
    }
    // The light stays put beside the camera, so dragging feels like turning the box on a table.
    function lightDir(side, front, up) { var a = S.az, r = [Math.cos(a), Math.sin(a), 0], f = [Math.sin(a), -Math.cos(a), 0]; return norm([r[0] * side + f[0] * front, r[1] * side + f[1] * front, up]); }
    function shadowMap(C, dir, map) {
      var R = C.rad * 1.05, D = R * 2, vp = G.mul([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / D, 0, 0, 0, -1, 1], lookAt([C.c[0] + dir[0] * D, C.c[1] + dir[1] * D, C.c[2] + dir[2] * D], C.c));
      // The box spans distances D-R to D+R from the light; the floor can lie further, so depth reaches 2D.
      gl.bindFramebuffer(gl.FRAMEBUFFER, map.f); gl.viewport(0, 0, MAP, MAP); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(cast.vp, false, vp);
      S.bufs.forEach(function (b) { gl.uniformMatrix4fv(cast.m, false, C.M[b.id]); gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); });
      return vp;
    }
    function onePass(C, i, w, h) {
      var gx = (0.5 + (i + 1) * 0.7548776662) % 1, gy = (0.5 + (i + 1) * 0.5698402910) % 1, hx = (0.3 + (i + 1) * 0.6180339887) % 1, hy = (0.7 + (i + 1) * 0.4142135624) % 1;
      var key0 = lightDir(-0.62, 0.42, 1), ja = hx * 6.2832, jr = 0.13 * Math.sqrt(hy);
      var key = norm([key0[0] + Math.cos(ja) * jr, key0[1] + Math.sin(ja) * jr, key0[2]]), z = 0.06 + 0.94 * gx, rr = Math.sqrt(1 - z * z), dome = [rr * Math.cos(gy * 6.2832), rr * Math.sin(gy * 6.2832), z];
      gl.useProgram(cast.p); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      var keyM = shadowMap(C, key, maps[0]), domeM = shadowMap(C, dome, maps[1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, view.one.f); gl.viewport(0, 0, w, h);
      var bg = [0.80, 0.815, 0.81], L = S.look;
      gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shade.p);
      gl.uniformMatrix4fv(shade.vp, false, G.mul(perspective(C.tan, C.asp, C.near, C.far, (gy - 0.5) * 2 / w, (hx - 0.5) * 2 / h), C.look));
      gl.uniformMatrix4fv(shade.keyM, false, keyM); gl.uniformMatrix4fv(shade.domeM, false, domeM);
      gl.uniform3fv(shade.eye, C.eye); gl.uniform3fv(shade.key, key); gl.uniform3fv(shade.key0, key0); gl.uniform3fv(shade.dome, dome); gl.uniform3fv(shade.back, bg);
      ['outer', 'inner', 'core'].forEach(function (k) { gl.uniform3fv(shade[k], linear(L[k])); });
      ['rough', 'coat', 'grain', 'flute'].forEach(function (k) { gl.uniform1f(shade[k], L[k]); });
      gl.uniform1f(shade.texel, C.rad * 2.1 / MAP);
      var A = S.artMap && S.artTex ? S.artMap : null;
      gl.uniform1f(shade.artOn, A ? 1 : 0); gl.uniform1f(shade.foilOn, A && S.art.foil ? 1 : 0);
      if (A) { gl.uniform3fv(shade.artX, A[0]); gl.uniform3fv(shade.artY, A[1]); gl.uniform3fv(shade.foil, S.art.foil === 'silver' ? [0.86, 0.88, 0.9] : [0.95, 0.66, 0.25]); }
      [[maps[0].t, 'keyS'], [maps[1].t, 'domeS'], [A ? S.artTex : empty, 'art']].forEach(function (x, u) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x[0]); gl.uniform1i(shade[x[1]], u); });
      gl.uniform1f(shade.floorOn, 0);
      S.bufs.forEach(function (b) {
        gl.uniform1f(shade.swap, b.node && b.node.lining ? 1 : 0);
        gl.uniformMatrix4fv(shade.m, false, C.M[b.id]); gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n);
      });
      if (C.eye[2] > C.floor + 1) {   // from underneath, leave the floor out so the base can be seen
        var q = C.rad * 30;
        gl.uniform1f(shade.floorOn, 1); gl.uniformMatrix4fv(shade.m, false, [q, 0, 0, 0, 0, q, 0, 0, 0, 0, 1, 0, C.c[0], C.c[1], C.floor - 0.05, 1]);
        gl.bindVertexArray(ground.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      // Fold this pass into the running average.
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (i + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      paint(view.one.t, view.sum.f, 0); gl.disable(gl.BLEND);
    }
    function paint(tex, to, done) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.useProgram(copy.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(copy.s, 0); gl.uniform1f(copy.done, done); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function render(w, h, count) {
      if (!view || view.w !== w || view.h !== h) S.pass = 0;
      targets(w, h);
      var C = scene(w, h), end = Math.min(PASSES, S.pass + count);
      while (S.pass < end) onePass(C, S.pass++, w, h);
      return C;
    }
    function show(w, h) {
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); paint(view.sum.t, null, 1);
    }

    function draw(now) {
      S.queued = false;
      var w = host.clientWidth, h = host.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!S.geo || !w || !h || gl.isContextLost()) return;
      // Do more passes per frame on fast graphics and fewer on slow ones.
      var gone = now - S.last; S.last = now;
      if (gone > 45 && gone < 1000) S.perFrame = Math.max(2, Math.floor(S.perFrame * 0.7)); else if (gone < 24) S.perFrame = Math.min(12, S.perFrame + 1);
      if (S.saving) return;
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr), C = render(pw, ph, S.perFrame); show(pw, ph);
      labels(G.mul(perspective(C.tan, C.asp, C.near, C.far, 0, 0), C.look), C.rad, w, h);
      if (S.pass < PASSES) later();
    }
    // Size labels on the closed box, on the edges nearest the viewer.
    function labels(vp, rad, w, h) {
      var B = S.box, ox = (B[1][0] - B[0][0]) / 2, oy = (B[1][1] - B[0][1]) / 2, top = B[1][2] - B[0][2], gap = rad * 0.09;
      var sx = Math.sin(S.az) >= 0 ? 1 : -1, sy = Math.cos(S.az) >= 0 ? -1 : 1, side = Math.abs(Math.sin(S.az)) > Math.abs(Math.cos(S.az));
      var at = [[0, sy * (oy + gap), 0], [sx * (ox + gap), 0, 0],
        side ? [sx * (ox + gap * 0.6), -sy * (oy + gap * 0.6), top / 2] : [-sx * (ox + gap * 0.6), sy * (oy + gap * 0.6), top / 2]];
      tags.forEach(function (t, i) {
        t.hidden = S.closed < 0.995 || !t.textContent;
        var p = [at[i][0] + (B[0][0] + B[1][0]) / 2, at[i][1] + (B[0][1] + B[1][1]) / 2, at[i][2] + B[0][2]], q = [0, 1, 3].map(function (r) { return vp[r] * p[0] + vp[4 + r] * p[1] + vp[8 + r] * p[2] + vp[12 + r]; });
        var room = t.offsetWidth / 2 + 4, px = Math.max(room, Math.min(w - room, (q[0] / q[2] + 1) / 2 * w));   // keep it on screen
        t.style.transform = 'translate(-50%,-50%) translate(' + px.toFixed(1) + 'px,' + ((1 - q[1] / q[2]) / 2 * h).toFixed(1) + 'px)';
      });
    }
    function later() { if (!S.queued) { S.queued = true; requestAnimationFrame(draw); } }
    function queue() { S.pass = 0; if (!S.saving) later(); }   // something changed, so start the average again

    /* Where the artwork sits on the flat sheet, as two rows that turn sheet mm into picture 0 to 1. */
    function placeArt() {
      S.artMap = null;
      if (!S.art || !S.geo) return;
      var a = S.art, g = S.geo;
      if (a.mode === 'sheet') {   // drawn on the artwork guide, which shows the outside and so is mirrored
        var R = g.artArea || { x: 0, y: 0, w: g.width, h: g.height };
        S.artMap = [[-1 / R.w, 0, 1 + R.x / R.w], [0, 1 / R.h, -R.y / R.h]];
        return;
      }
      var f = S.faces.filter(function (f) { return f.name === a.face; })[0] || S.faces[0];
      if (!f) return;
      var k = Math.min(f.w / a.canvas.width, f.h / a.canvas.height) * a.size, w = a.canvas.width * k, h = a.canvas.height * k;
      S.artMap = [[f.r[0] / w, f.r[1] / w, 0.5 - (f.r[0] * f.c[0] + f.r[1] * f.c[1]) / w], [-f.u[0] / h, -f.u[1] / h, 0.5 + (f.u[0] * f.c[0] + f.u[1] * f.c[1]) / h]];
    }

    var drag = null;
    function turn(dx, dy) { S.az -= dx; S.el = Math.max(-1.45, Math.min(1.45, S.el + dy)); queue(); }
    canvas.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      turn((e.clientX - drag[0]) * 0.01, (e.clientY - drag[1]) * 0.01);
      drag = [e.clientX, e.clientY];
    });
    ['pointerup', 'pointercancel'].forEach(function (k) { canvas.addEventListener(k, function () { drag = null; }); });
    canvas.addEventListener('webglcontextlost', function () { S.geo = null; canvas.remove(); tags.forEach(function (t) { t.remove(); }); host.dispatchEvent(new CustomEvent('lost3d')); });
    new ResizeObserver(queue).observe(host);

    return {
      setBox: function (geo, t, names) {
        S.geo = geo; S.t = t; drop();
        S.bufs = geo.nodes.map(function (n) { return upload(n.id, n.shell ? shellMesh(n, geo.page[n.id]) : panelMesh(n, t, geo.page[n.id]), n); });
        build(1);
        S.box = bounds(matrices(1)); S.faces = findFaces(geo, t);
        tags.forEach(function (t, i) { t.textContent = names[i]; });
        canvas.setAttribute('aria-label', '3D mockup of the folded box: ' + names.filter(Boolean).join(', '));
        placeArt(); queue();
      },
      faces: function () { return S.faces.map(function (f) { return f.name; }); },
      /* outer, inner, core: #rrggbb. rough and coat set the shine, grain the fibres, flute the wave length in mm. */
      setLook: function (o) { Object.assign(S.look, o); queue(); },
      /* { canvas, mode: 'logo' or 'sheet', face, size 0 to 1, foil: '', 'gold' or 'silver' }, or null. */
      setArt: function (a) {
        if (S.artTex && (!a || !S.art || a.canvas !== S.art.canvas)) { gl.deleteTexture(S.artTex); S.artTex = null; }
        S.art = a;
        if (a && !S.artTex) {
          S.artTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.artTex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a.canvas);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        placeArt(); queue();
      },
      setClosed: function (v) { S.closed = v; queue(); },
      zoom: function (f) { S.zoom = f ? Math.max(0.5, Math.min(4, S.zoom * f)) : 1; if (!f) { S.az = 0.62; S.el = 0.42; } queue(); },
      turn: turn,
      /* A finished picture without the size labels. */
      picture: function (w, h, done) {
        if (S.saving) return;
        // Short bursts, timed so the graphics card is never held for long: a long burst can make it reset.
        var n = 2, pixel = new Uint8Array(4), ch = new MessageChannel();
        S.saving = true; S.pass = 0;
        ch.port1.onmessage = function () {
          if (!S.geo || gl.isContextLost()) { S.saving = false; done(null); return; }
          var t0 = performance.now();
          render(w, h, n);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);   // wait for the card
          n = Math.max(1, Math.min(8, Math.round(n * 60 / Math.max(5, performance.now() - t0))));
          if (S.pass < PASSES) { ch.port2.postMessage(0); return; }
          show(w, h);
          canvas.toBlob(done, 'image/png');
          S.saving = false; queue();
        };
        ch.port2.postMessage(0);
      }
    };
  };
})();
