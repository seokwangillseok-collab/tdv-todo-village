/* 투두 빌리지 — Pack E2: 17 Renaissance (Florentine / Venetian) buildings.
 * window.V6_BUILDERS_E2[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * era 1 = faded rustic, era 2 = Renaissance, era 3 = refined 19th-c. (gas lamps, gilding, iron rails).
 * level 1-3 adds detail. Plinth reaches y=-0.25. Water builders: local +Z faces the water. */
(function (root) {
  'use strict';
  var PI = Math.PI, T, H, G, A, E3, E1, L2, L3;
  var ST = 0xcfc3a6, ST2 = 0xb9b2a3, DK = 0x2b2826, GD = 0xe0b43c, WH = 0xf3f1ec, RD = 0xb8282c, TC = 0xc4593a,
    GR = 0x5f9a48, WD = 0x7a5232, WD2 = 0x523622, IR = 0x2a2c33, BR = 0xa65842, CU = 0x4fa58e, CR = 0xf1e6cc,
    SL = 0x4a5a6c, WT = 0x3fb8c4;
  var GLOW = { emissive: 0xffc870, emissiveIntensity: 0.9, roughness: 0.4 };
  var MET = { metalness: 0.6, roughness: 0.35 };

  function mix(a, b, t) {
    var r = ((a >> 16 & 255) * (1 - t) + (b >> 16 & 255) * t) | 0, g = ((a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t) | 0,
      bl = ((a & 255) * (1 - t) + (b & 255) * t) | 0;
    return (r << 16) | (g << 8) | bl;
  }
  function W(c) { return E1 ? mix(c, 0xcdbf9f, 0.45) : c; }
  function P(m, x, y, z, ry) { m.position.set(x, y, z); if (ry) m.rotation.y = ry; G.add(m); return m; }
  function B(w, hh, d, c, x, y, z, o) { return P(H.box(w, hh, d, c, o), x, y + hh / 2, z); }
  function Cy(rt, rb, hh, s, c, x, y, z, o) { return P(H.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z); }
  function Co(r, hh, s, c, x, y, z, o) { return P(H.cone(r, hh, s, c, o), x, y + hh / 2, z); }
  function Sp(r, c, x, y, z, o, sx, sy, sz) { var m = P(H.sphere(r, 10, 8, c, o), x, y, z); if (sy) m.scale.set(sx, sy, sz); return m; }
  function Rf(w, hh, d, c, x, y, z, ry) { return P(H.gableRoof(w, hh, d, c), x, y, z, ry); }
  function Cz(r, len, c, x, y, z, o) { var m = P(H.cyl(r, r, len, 14, c, o), x, y, z); m.rotation.x = PI / 2; return m; }
  function Cx(r, len, c, x, y, z, o) { var m = P(H.cyl(r, r, len, 12, c, o), x, y, z); m.rotation.z = PI / 2; return m; }
  function Tor(r, tube, arc, c, x, y, z, o) { var m = P(new T.Mesh(new T.TorusGeometry(r, tube, 6, 14, arc), H.mat(c, o)), x, y, z); m.castShadow = true; return m; }
  function Pl(w, d, x, z) {
    x = x || 0; z = z || 0;
    B(w, 0.25, d, 0x9a9284, x, -0.25, z); B(w + 0.1, 0.05, d + 0.1, ST2, x, 0, z);
  }
  function glow(m) { if (A.glowEmbers) A.glowEmbers.push(m); return m; }
  function banner(x, y, z, w, hh, c, ph, ry) {
    var g = new T.Group(), f = H.box(w, hh, 0.02, c);
    f.position.set(w / 2, 0, 0); g.add(f); g.position.set(x, y, z); if (ry) g.rotation.y = ry; G.add(g);
    if (A.banners) A.banners.push({ mesh: g, phase: ph || 0 });
    return g;
  }
  function flag(x, y, z, hh, c, ph) {
    Cy(0.018, 0.022, hh, 6, DK, x, y, z); banner(x, y + hh - 0.12, z, 0.34, 0.2, c, ph);
    Sp(0.035, GD, x, y + hh + 0.03, z, MET);
  }
  function gas(x, z) { /* era-3 gas lamp */
    if (!E3) return;
    Cy(0.02, 0.03, 0.45, 6, IR, x, 0.04, z); B(0.1, 0.03, 0.1, IR, x, 0.49, z);
    glow(Sp(0.06, 0xffe0a0, x, 0.58, z, GLOW)); Co(0.08, 0.07, 4, IR, x, 0.63, z);
  }
  function Arch(x, y, z, w, hh, glass, fc) { /* arched opening on a +Z face at z */
    fc = fc || ST2;
    B(w + 0.1, hh, 0.05, fc, x, y, z); Cz((w + 0.1) / 2, 0.05, fc, x, y + hh, z);
    var a = B(w, hh, 0.06, DK, x, y, z + 0.008), b = Cz(w / 2, 0.06, DK, x, y + hh, z + 0.008);
    if (glass) { a.material = H.winMat(); b.material = H.winMat(); }
  }
  function Cols(n, x0, x1, y, z, hh, r, c) {
    for (var i = 0; i < n; i++) {
      var x = x0 + (x1 - x0) * i / (n - 1);
      Cy(r, r * 1.1, hh, 8, c || WH, x, y, z); B(r * 2.8, 0.05, r * 2.8, ST2, x, y, z); B(r * 2.8, 0.05, r * 2.8, ST2, x, y + hh, z);
    }
  }
  function Cornice(w, d, y, c, x, z) { B(w + 0.14, 0.07, d + 0.14, c || 0xdcd2ba, x || 0, y, z || 0); B(w + 0.06, 0.05, d + 0.06, ST2, x || 0, y - 0.05, z || 0); }
  function Rail(x0, x1, y, z) { /* balustrade */
    var n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.1)), i;
    for (i = 0; i <= n; i++) Cy(0.015, 0.018, 0.14, 5, E3 ? IR : WH, x0 + (x1 - x0) * i / n, y, z);
    B(Math.abs(x1 - x0), 0.025, 0.03, E3 ? IR : WH, (x0 + x1) / 2, y + 0.14, z);
  }
  function Door(x, z, w, hh, c) { B(w, hh, 0.06, c || WD, x, 0, z); Cz(w / 2, 0.06, c || WD, x, hh, z); Sp(0.02, GD, x + w * 0.3, hh * 0.5, z + 0.04, MET); }
  function Awning(x, y, z, w, cA, cB, d) { /* striped sloped awning, n strips */
    var n = Math.round(w / 0.16), sw = w / n, i, m;
    for (i = 0; i < n; i++) { m = B(sw, 0.03, d || 0.34, i % 2 ? cB : cA, x - w / 2 + sw * (i + 0.5), y, z + (d || 0.34) / 2); m.rotation.x = 0.4; }
    B(w, 0.05, 0.03, cA, x, y - 0.1, z + (d || 0.34) * 0.9);
  }
  function Fence(x0, x1, z, c) { var i, n = Math.round(Math.abs(x1 - x0) / 0.12); for (i = 0; i <= n; i++) B(0.03, 0.2, 0.03, c || WD, x0 + (x1 - x0) * i / n, 0.04, z); B(Math.abs(x1 - x0), 0.03, 0.03, c || WD, (x0 + x1) / 2, 0.16, z); }
  function Cypress(x, z, s) { s = s || 1; Cy(0.03, 0.04, 0.12 * s, 5, WD2, x, 0.04, z); Sp(0.13 * s, 0x2f6a3a, x, 0.12 * s + 0.28 * s, z, null, 1, 2.6, 1); }
  function Barrel(x, z, c) { Cy(0.09, 0.09, 0.2, 8, c || WD, x, 0.04, z); Cy(0.095, 0.095, 0.02, 8, IR, x, 0.1, z); Cy(0.095, 0.095, 0.02, 8, IR, x, 0.2, z); }
  function Crate(x, z, s, c) { B(s, s, s, c || 0xa07848, x, 0.04, z); B(s + 0.01, 0.025, s + 0.01, WD2, x, 0.04 + s * 0.5, z); }
  function Quay(w, zf, depth) { /* stone landing, front edge zf, pilings down to y=-1.1 */
    var z0 = zf - depth / 2, i;
    B(w, 0.25, depth, 0xa9a290, 0, -0.25, z0); B(w + 0.06, 0.05, depth + 0.06, ST2, 0, 0, z0);
    for (i = 0; i < 6; i++) { var x = -w / 2 + 0.12 + (w - 0.24) * i / 5; Cy(0.06, 0.07, 1.2, 7, WD2, x, -1.1, zf - 0.06); }
    B(w, 0.04, 0.09, 0x8d867a, 0, 0.05, zf - 0.02);
  }
  function Wins(xs, y, z, w, hh, sh, fl) { for (var i = 0; i < xs.length; i++) H.addWindow(G, xs[i], y, z, 0, w, hh, sh, fl); }

  function def(fn) {
    return function (THREE, h, era, level, anim) {
      T = THREE; H = h; A = anim || {}; G = new T.Group();
      ['spinners', 'banners', 'glowEmbers', 'chimneys', 'sparkles'].forEach(function (k) { if (anim && !anim[k]) anim[k] = []; });
      E1 = era <= 1; E3 = era >= 3; L2 = level >= 2; L3 = level >= 3;
      fn(); var g = G; G = null; return g;
    };
  }

  /* 1. perfumer — Provence stucco house, lavender rows, copper alembic */
  var perfumer = def(function () {
    var wc = W(0xf0d48c), i, r, x;
    Pl(2.9, 2.7, 0, 0.2);
    B(1.5, 1.0, 1.2, wc, -0.35, 0.02, -0.25); Cornice(1.5, 1.2, 1.0, 0xe8dcc0, -0.35, -0.25);
    Rf(1.7, 0.5, 1.4, E3 ? SL : TC, -0.35, 1.07, -0.25);
    Wins([-1.0, 0.3], 0.62, 0.37, 0.24, 0.3, 0x7a64b8, 0xc77dd0);
    if (L2) { B(0.3, 0.3, 0.3, wc, -0.35, 1.07, -0.7); H.addWindow(G, 0.42, 0.62, -0.25, PI / 2, 0.24, 0.3, 0x7a64b8); }
    Door(-0.35, 0.36, 0.3, 0.52); Awning(-0.35, 0.74, 0.34, 0.96, 0xe8dcc0, 0xc2503a);
    Cy(0.2, 0.24, 0.3, 10, BR, 1.0, 0.02, -0.3); B(0.1, 0.12, 0.05, DK, 1.0, 0.1, -0.06);
    glow(Sp(0.05, 0xff8a30, 1.0, 0.16, -0.05, { emissive: 0xff6a10, emissiveIntensity: 1 }));
    Sp(0.24, 0xc87a3c, 1.0, 0.5, -0.3, MET, 1, 0.9, 1); Co(0.09, 0.2, 8, 0xc87a3c, 1.0, 0.66, -0.3, MET);
    Cx(0.03, 0.4, 0xc87a3c, 0.86, 0.84, -0.3, MET); Cy(0.05, 0.05, 0.2, 8, 0xb8682c, 0.66, 0.5, -0.3, MET);
    Sp(0.07, 0xc87a3c, 0.66, 0.74, -0.3, MET);
    H.addChimney(G, -0.8, 1.0, -0.55, 0.45, BR, A);
    for (r = 0; r < 3; r++) {
      B(1.9, 0.05, 0.1, 0x6e4a2e, -0.2, 0.04, 0.85 + r * 0.22);
      for (i = 0; i < 10; i++) { x = -1.1 + i * 0.2 + (r % 2) * 0.08; Sp(0.055, r === 1 ? 0x9b6fd0 : 0x7a58c0, x, 0.17, 0.85 + r * 0.22, null, 1, 1.7, 1); }
    }
    if (L3) { Cy(0.12, 0.14, 0.12, 8, BR, 1.1, 0.04, 0.7); Sp(0.12, 0x6fa84a, 1.1, 0.24, 0.7); }
    gas(1.25, 0.8);
  });

  /* 2. jeweler — ornate shop, gilded bay window, crimson awning, golden ring sign */
  var jeweler = def(function () {
    var sc = W(0xdcd0b4), i;
    Pl(2.5, 2.1);
    B(1.7, 1.3, 1.2, sc, 0, 0.02, -0.1); B(1.76, 0.12, 1.26, 0xefe5cb, 0, 0.0, -0.1);
    for (i = 0; i < 5; i++) B(0.08, 1.3, 0.06, 0xefe5cb, -0.82 + i * 0.41, 0.02, 0.52);
    Cornice(1.7, 1.2, 1.3, 0xefe5cb, 0, -0.1);
    Rf(1.9, 0.45, 1.4, E3 ? SL : 0x8d4a38, 0, 1.4, -0.1);
    B(0.9, 0.5, 0.26, GD, 0, 0.55, 0.62, MET); B(0.78, 0.38, 0.28, 0x2b2826, 0, 0.61, 0.62);
    B(0.72, 0.32, 0.3, 0x2b2826, 0, 0.64, 0.62).material = H.winMat();
    B(0.98, 0.06, 0.34, GD, 0, 1.03, 0.62, MET); B(0.98, 0.05, 0.34, GD, 0, 0.5, 0.62, MET);
    Door(-0.62, 0.52, 0.26, 0.52, 0x3a2418); Wins([-0.62, 0.62], 1.02, 0.52, 0.22, 0.26, 0x7a1f2a);
    H.addWindow(G, 0.62, 0.62, 0.52, 0, 0.22, 0.34); if (L2) H.addWindow(G, 0, 1.02, 0.52, 0, 0.22, 0.26, 0x7a1f2a);
    Awning(0, 0.9, 0.7, 1.2, 0xa8142c, 0xe8d8b0, 0.3);
    Cy(0.015, 0.015, 0.5, 5, IR, 1.05, 0.5, 0.45); B(0.4, 0.02, 0.02, IR, 1.25, 0.98, 0.45);
    var g = new T.Group(); G.add(g); g.position.set(1.25, 0.8, 0.45);
    var ring = new T.Mesh(new T.TorusGeometry(0.1, 0.025, 6, 14), H.mat(GD, MET)); g.add(ring);
    var gem = H.sphere(0.04, 6, 5, 0xd83a5a, { emissive: 0xa02040, emissiveIntensity: 0.6 }); gem.position.set(0, 0.12, 0); g.add(gem);
    if (A.banners) A.banners.push({ mesh: g, phase: 1.3 });
    if (L3) { Sp(0.05, GD, -0.85, 1.85, -0.1, MET); Co(0.07, 0.14, 6, GD, 0.85, 1.4, 0.4, MET); }
    gas(-1.1, 0.75); gas(1.05, 0.9);
  });

  /* 3. luthier — Cremona ochre workshop, arched balcony, violin signboard */
  var luthier = def(function () {
    var oc = W(0xd9a354), i;
    Pl(2.5, 2.2);
    B(1.7, 0.8, 1.2, oc, 0, 0.02, 0); B(1.6, 0.78, 1.1, W(0xe6c07a), 0, 0.82, 0);
    H.addHalfTimber(G, 1.6, 0.78, 1.1, 0.82, WD2);
    Rf(1.85, 0.5, 1.3, TC, 0, 1.6, 0);
    Arch(-0.5, 0.0, 0.6, 0.3, 0.5, false); Door(-0.5, 0.64, 0.24, 0.42, 0x3a2418);
    Arch(0.4, 0.2, 0.6, 0.4, 0.3, true);
    B(1.3, 0.05, 0.4, ST2, 0, 0.78, 0.78); Rail(-0.62, 0.62, 0.83, 0.94);
    for (i = 0; i < 3; i++) Cy(0.04, 0.05, 0.4, 7, ST2, -0.55 + i * 0.55, 0.4, 0.88);
    for (i = 0; i < 3; i++) { Arch(-0.45 + i * 0.45, 0.9, 0.56, 0.22, 0.34, true, WD2); }
    Cx(0.03, 0.34, WD2, 1.05, 0.88, 0.55); B(0.03, 0.03, 0.32, WD2, 1.22, 0.88, 0.55);
    var g = new T.Group(); G.add(g); g.position.set(1.22, 0.72, 0.55); g.rotation.y = 0.2;
    var b1 = H.sphere(0.1, 8, 6, 0xb86a22, { roughness: 0.4 }); b1.scale.set(1, 1.2, 0.25); b1.position.y = -0.07; g.add(b1);
    var b2 = H.sphere(0.075, 8, 6, 0xb86a22); b2.scale.set(1, 1.1, 0.25); b2.position.y = 0.07; g.add(b2);
    var nk = H.box(0.025, 0.2, 0.02, 0x3a2418); nk.position.y = 0.24; g.add(nk);
    if (A.banners) A.banners.push({ mesh: g, phase: 0.6 });
    H.addChimney(G, 0.65, 1.6, -0.3, 0.4, BR, A);
    if (L2) { for (i = 0; i < 3; i++) Sp(0.06, [0xc23a4a, 0xe8c040, 0xe87a9a][i], -0.55 + i * 0.55, 0.98, 0.94, null, 1, 0.7, 1); }
    if (L3) B(0.4, 0.16, 0.05, 0x3a2418, 0, 1.35, 0.6);
    gas(-1.1, 0.9);
  });

  /* 4. silk_dyer — courtyard workshop with dye vats and silk banners */
  var silk_dyer = def(function () {
    var wc = W(0xe9d3b0), i, cols = [0x2a3fa0, 0xc0203a, 0xf0b020], vc;
    Pl(2.8, 2.6);
    B(2.4, 0.9, 0.8, wc, 0, 0.02, -0.8); Cornice(2.4, 0.8, 0.92, 0xefe5cb, 0, -0.8);
    Rf(2.55, 0.45, 0.95, TC, 0, 1.0, -0.8, 0);
    B(0.2, 0.9, 1.5, wc, -1.1, 0.02, 0.0); B(0.2, 0.9, 1.5, wc, 1.1, 0.02, 0.0);
    Rf(0.4, 0.3, 1.5, TC, -1.1, 0.92, 0); Rf(0.4, 0.3, 1.5, TC, 1.1, 0.92, 0);
    Arch(0, 0.0, -0.39, 0.34, 0.5, false); Wins([-0.8, 0.8], 0.5, -0.38, 0.24, 0.3, 0x2a3fa0);
    for (i = 0; i < 3; i++) {
      vc = cols[i]; var x = -0.55 + i * 0.55;
      Cy(0.22, 0.24, 0.3, 12, 0xa9a290, x, 0.04, 0.1); Cy(0.17, 0.17, 0.02, 12, vc, x, 0.33, 0.1, { roughness: 0.2 });
      Cy(0.25, 0.25, 0.04, 12, 0x8d867a, x, 0.3, 0.1);
    }
    Cy(0.015, 0.015, 1.2, 5, WD2, -0.9, 0.04, 0.55); Cy(0.015, 0.015, 1.2, 5, WD2, 0.9, 0.04, 0.55);
    B(1.8, 0.03, 0.03, WD2, 0, 1.2, 0.55);
    for (i = 0; i < 5; i++) banner(-0.78 + i * 0.4, 1.05, 0.56, 0.22, 0.6, [0x2a3fa0, 0xc0203a, 0xf0b020, 0x7a2a8a, 0x2f8a5a][i], i * 0.9);
    if (L2) { for (i = 0; i < 4; i++) Cy(0.012, 0.012, 0.5, 4, WD2, -0.6 + i * 0.4, 0.04, 0.98); B(1.4, 0.02, 0.02, WD2, 0, 0.54, 0.98); for (i = 0; i < 3; i++) banner(-0.5 + i * 0.5, 0.2, 0.98, 0.3, 0.34, cols[i], i); }
    if (L3) { Barrel(1.15, 0.9, 0x6a4a2a); Barrel(-1.15, 0.9, 0x6a4a2a); }
    gas(0, 1.15);
  });

  /* 5. bookbinder — narrow tall shop, stepped stone facade, bookstall, study dormer */
  var bookbinder = def(function () {
    var sc = W(0xcdbf9f), i, bc = [0xa8322c, 0x2f5a8a, 0x3f7a4a, 0xc89a30, 0x6a3a7a, 0x8a5a2a];
    Pl(2.2, 2.2);
    B(1.1, 1.7, 1.0, sc, -0.2, 0.02, -0.2); Cornice(1.1, 1.0, 1.7, 0xe0d6bc, -0.2, -0.2);
    B(0.9, 0.2, 0.8, sc, -0.2, 1.77, -0.2); B(0.6, 0.2, 0.7, sc, -0.2, 1.97, -0.2); B(0.3, 0.15, 0.6, sc, -0.2, 2.17, -0.2);
    B(0.5, 0.04, 0.6, GD, -0.2, 2.32, -0.2, MET);
    Arch(-0.2, 0.0, 0.31, 0.3, 0.5, false); Door(-0.2, 0.34, 0.24, 0.42, 0x3a2418);
    Wins([-0.55, 0.15], 0.9, 0.31, 0.2, 0.3, 0x3f5a8a); Wins([-0.55, 0.15], 1.35, 0.31, 0.2, 0.3, 0x3f5a8a);
    H.addDormer(G, -0.2, 2.1, 0.3, 0, 0xe6dcc0, E3 ? SL : TC);
    glow(Sp(0.03, 0xffe0a0, -0.2, 2.3, 0.45, GLOW));
    B(0.9, 0.04, 0.4, WD, 0.85, 0.34, 0.45); Cy(0.02, 0.02, 0.3, 5, WD2, 0.5, 0.04, 0.3); Cy(0.02, 0.02, 0.3, 5, WD2, 1.2, 0.04, 0.3);
    Cy(0.02, 0.02, 0.3, 5, WD2, 0.5, 0.04, 0.6); Cy(0.02, 0.02, 0.3, 5, WD2, 1.2, 0.04, 0.6);
    for (i = 0; i < 6; i++) B(0.09, 0.15, 0.1, bc[i], 0.55 + i * 0.12, 0.38, 0.45 + (i % 2) * 0.05);
    var m = B(1.0, 0.03, 0.5, RD, 0.85, 0.9, 0.4); m.rotation.x = 0.25; Cy(0.015, 0.015, 0.6, 5, WD2, 0.4, 0.3, 0.2); Cy(0.015, 0.015, 0.6, 5, WD2, 1.3, 0.3, 0.2);
    if (L2) { for (i = 0; i < 4; i++) B(0.12, 0.05, 0.16, bc[i], 0.55 + i * 0.2, 0.12, 0.8); B(0.9, 0.08, 0.3, WD, 0.85, 0.04, 0.8); }
    if (L3) { H.addDormer(G, -0.2, 1.85, -0.5, PI, 0xe6dcc0, TC); Sp(0.05, GD, -0.2, 2.42, -0.2, MET); }
    gas(-0.95, 0.5);
  });

  /* 6. spice_house — colonnaded Mediterranean warehouse, spice sacks, trade flag */
  var spice_house = def(function () {
    var i, sc = [0xe8a21c, 0x9a5a2c, 0x2f3c8a, 0xc84a1c, 0x6a8a3a];
    Pl(3.0, 2.3);
    B(2.6, 1.0, 0.9, W(0xe2c898), 0, 0.02, -0.55); Cornice(2.6, 0.9, 1.0, 0xefe5cb, 0, -0.55);
    Rf(2.8, 0.55, 1.4, TC, 0, 1.07, -0.3); B(2.6, 0.07, 0.5, ST2, 0, 1.0, 0.1);
    Cols(6, -1.15, 1.15, 0.04, 0.45, 0.98, 0.06, 0xe8dcc0);
    for (i = 0; i < 5; i++) Cz(0.2, 0.14, 0xe0d4b8, -0.92 + i * 0.46, 0.98, 0.45);
    B(2.5, 0.08, 0.2, 0xe0d4b8, 0, 1.0, 0.45);
    Arch(-0.5, 0, -0.1, 0.4, 0.55, false); Arch(0.5, 0, -0.1, 0.4, 0.55, false);
    for (i = 0; i < 10; i++) {
      var c = sc[i % 5], x = -1.1 + (i % 5) * 0.5, z = 0.2 + Math.floor(i / 5) * 0.2;
      Sp(0.15, 0xc9b48a, x, 0.2, z, null, 1, 0.9, 0.8); Co(0.12, 0.1, 8, c, x, 0.3, z);
    }
    if (L2) for (i = 0; i < 3; i++) { Sp(0.12, 0xc9b48a, -0.4 + i * 0.4, 0.5, 0.2, null, 1, 0.8, 0.8); Co(0.1, 0.08, 8, sc[i], -0.4 + i * 0.4, 0.55, 0.2); }
    if (L3) { Barrel(1.3, 0.9, 0x6a4a2a); Crate(-1.3, 0.9, 0.2); }
    flag(1.35, 1.0, -0.6, 0.8, 0xc0203a, 0); Sp(0.05, GD, 1.35, 1.85, -0.6, MET);
    gas(0, 1.0); H.addChimney(G, -1.0, 1.0, -0.6, 0.35, BR, A);
  });

  /* 7. botanical_courtyard — cloister garden */
  var botanical_courtyard = def(function () {
    var i, j, fc = [0xe84a6a, 0xf0c030, 0xb060d0, 0xf08a30];
    Pl(3.0, 3.0);
    B(2.8, 0.06, 2.8, 0x6aa04a, 0, 0.0, 0);
    B(0.4, 0.015, 2.7, 0xd9cdae, 0, 0.06, 0); B(2.7, 0.015, 0.4, 0xd9cdae, 0, 0.06, 0);
    B(2.9, 0.4, 0.12, 0xe0d4b8, 0, 0.02, -1.4); B(0.12, 0.4, 2.9, 0xe0d4b8, -1.4, 0.02, 0); B(0.12, 0.4, 2.9, 0xe0d4b8, 1.4, 0.02, 0);
    B(1.0, 0.4, 0.12, 0xe0d4b8, -0.95, 0.02, 1.4); B(1.0, 0.4, 0.12, 0xe0d4b8, 0.95, 0.02, 1.4);
    Cols(2, -0.46, 0.46, 0.04, 1.4, 0.8, 0.05, WH); Cz(0.46, 0.08, 0xe0d4b8, 0, 0.84, 1.4); B(1.0, 0.1, 0.1, 0xe0d4b8, 0, 0.8, 1.4);
    Rf(2.9, 0.3, 0.2, TC, 0, 0.42, -1.4, 0);
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) {
      var cx = i * 0.8, cz = j * 0.8, k;
      B(0.8, 0.08, 0.8, 0x6e4a2e, cx, 0.06, cz); B(0.7, 0.03, 0.7, 0x4f8a3a, cx, 0.14, cz);
      for (k = 0; k < 6; k++) Sp(0.055, fc[(k + (i > 0 ? 1 : 0) + (j > 0 ? 2 : 0)) % 4], cx - 0.25 + (k % 3) * 0.25, 0.22, cz - 0.15 + Math.floor(k / 3) * 0.3);
    }
    Cypress(-1.2, -1.2, 1.2); Cypress(1.2, -1.2, 1.2); Cypress(-1.2, 1.2, 1); Cypress(1.2, 1.2, 1);
    Cy(0.26, 0.3, 0.14, 12, ST2, 0, 0.06, 0); Cy(0.2, 0.2, 0.1, 12, 0xe0d4b8, 0, 0.2, 0);
    Cy(0.17, 0.17, 0.02, 12, WT, 0, 0.29, 0, { roughness: 0.1 });
    Cy(0.04, 0.05, 0.28, 8, ST, 0, 0.06, 0); Sp(0.09, ST2, 0, 0.42, 0, null, 1, 0.5, 1);
    for (i = 0; i < 6; i++) { var a = i * PI / 3, s = Sp(0.025, 0xfff4b0, Math.sin(a) * 0.3, 0.38, Math.cos(a) * 0.3, { emissive: 0xffe890, emissiveIntensity: 0.8 }); if (A.sparkles) A.sparkles.push(s); }
    if (L2) { Cy(0.02, 0.02, 0.4, 5, WD2, -0.2, 0.06, -1.1); B(0.3, 0.2, 0.04, WD, -0.2, 0.4, -1.1); B(1.0, 0.05, 0.25, WD, 0.6, 0.18, -1.2); }
    if (L3) { Sp(0.12, 0xd04a6a, -1.2, 0.18, 0.2); Sp(0.12, 0xf0c030, -1.2, 0.18, -0.2); }
    gas(-0.6, 1.5); gas(0.6, 1.5);
  });

  /* 8. fencing_school — noble hall, arched colonnade, sandy court, weapon rack, pennants */
  var fencing_school = def(function () {
    var i, wc = W(0xe2d0a8);
    Pl(3.0, 2.8);
    B(2.6, 1.0, 0.8, wc, 0, 0.02, -0.9); Cornice(2.6, 0.8, 1.0, 0xefe5cb, 0, -0.9);
    Rf(2.8, 0.5, 1.0, TC, 0, 1.07, -0.9);
    for (i = 0; i < 4; i++) Arch(-0.9 + i * 0.6, 0.0, -0.49, 0.28, 0.56, i % 2 === 1, 0xefe5cb);
    B(2.6, 0.06, 1.1, 0xe0c27a, 0, 0.0, 0.5);
    Cols(5, -1.2, 1.2, 0.04, 0.0, 0.7, 0.05, WH); B(2.6, 0.08, 0.14, 0xe0d4b8, 0, 0.74, 0.0);
    for (i = 0; i < 4; i++) Cz(0.27, 0.12, 0xe0d4b8, -0.9 + i * 0.6, 0.78, 0.0);
    B(0.9, 0.012, 0.9, 0xcaa860, 0, 0.06, 0.65); B(0.9, 0.014, 0.02, 0x8a6a30, 0, 0.065, 0.65);
    B(0.8, 0.04, 0.12, WD, 1.0, 0.5, -0.45); Cy(0.02, 0.02, 0.5, 5, WD2, 0.62, 0.04, -0.44); Cy(0.02, 0.02, 0.5, 5, WD2, 1.38, 0.04, -0.44);
    for (i = 0; i < 4; i++) { B(0.02, 0.5, 0.015, 0xc8ccd4, 0.8 + i * 0.13, 0.56, -0.4, MET); B(0.05, 0.015, 0.03, GD, 0.8 + i * 0.13, 0.54, -0.4, MET); }
    flag(-1.4, 0.04, 0.9, 1.1, 0xa8142c, 0); flag(1.4, 0.04, 0.9, 1.1, 0x2a3fa0, 1.5);
    if (L2) { flag(-1.3, 1.07, -0.9, 0.6, GD, 2); flag(1.3, 1.07, -0.9, 0.6, GD, 3); }
    if (L3) { Cy(0.03, 0.03, 0.4, 6, WD2, -0.9, 0.06, 0.95); Sp(0.1, 0xc0402a, -0.9, 0.5, 0.95); }
    gas(-1.2, 1.2); gas(1.2, 1.2);
  });

  /* 9. academy_music — classical conservatory */
  var academy_music = def(function () {
    var i, wc = W(0xe9e1cf);
    Pl(2.9, 2.4);
    B(2.4, 1.1, 1.3, wc, 0, 0.02, -0.2); Cornice(2.4, 1.3, 1.1, 0xf4efe0, 0, -0.2);
    Rf(2.5, 0.4, 1.5, E3 ? SL : 0x8d4a38, 0, 1.2, -0.2);
    B(1.5, 0.04, 0.5, ST2, 0, 0.0, 0.7); B(1.5, 0.08, 0.5, 0xd8d0b8, 0, 0.0, 0.7);
    Cols(6, -0.66, 0.66, 0.08, 0.86, 0.85, 0.06, WH);
    B(1.6, 0.1, 0.5, 0xf4efe0, 0, 0.93, 0.7); Rf(1.7, 0.3, 0.14, 0xf4efe0, 0, 1.03, 0.92);
    Sp(0.05, GD, 0, 1.37, 0.92, MET);
    Tor(0.09, 0.015, PI * 1.2, GD, 0, 1.55, 0.9, MET).rotation.z = PI * 0.9; B(0.015, 0.14, 0.015, GD, 0, 1.38, 0.92, MET);
    B(0.01, 0.12, 0.01, GD, 0, 1.46, 0.92, MET);
    for (i = 0; i < 2; i++) { var x = i ? 0.95 : -0.95; Arch(x, 0.15, 0.46, 0.26, 0.5, true, 0xf4efe0); Arch(x, 0.8, 0.46, 0.2, 0.2, true, 0xf4efe0); }
    Arch(0, 0.08, 0.46, 0.3, 0.55, false, 0xf4efe0);
    if (L2) { Sp(0.07, GD, -1.1, 1.22, 0.4, MET); Sp(0.07, GD, 1.1, 1.22, 0.4, MET); }
    if (L3) { Rail(-1.0, 1.0, 1.1, 0.5); flag(1.2, 1.2, -0.7, 0.5, GD, 0.5); }
    gas(-1.0, 1.15); gas(1.0, 1.15);
  });

  /* 10. terracotta_kiln — brick tileworks, glowing kiln, tall chimney, tile stacks */
  var terracotta_kiln = def(function () {
    var i, j, hb = W(BR), k = { emissive: 0xff5a10, emissiveIntensity: 1, roughness: 0.5 };
    Pl(2.8, 2.4);
    B(1.5, 0.9, 1.2, hb, -0.4, 0.02, -0.3); Rf(1.7, 0.4, 1.4, TC, -0.4, 0.92, -0.3);
    for (i = 0; i < 4; i++) B(1.52, 0.03, 1.22, mix(hb, 0x3a2418, 0.2), -0.4, 0.2 + i * 0.2, -0.3);
    Cy(0.38, 0.44, 0.8, 10, 0xc07058, 0.95, 0.02, -0.4); Sp(0.37, 0xc07058, 0.95, 0.82, -0.4, null, 1, 0.5, 1);
    B(0.34, 0.34, 0.06, DK, 0.95, 0.1, -0.02); Cz(0.17, 0.06, DK, 0.95, 0.44, -0.02);
    glow(B(0.26, 0.24, 0.05, 0xff7a2a, 0.95, 0.12, -0.0, k));
    glow(Cz(0.13, 0.05, 0xff7a2a, 0.95, 0.36, -0.0, k));
    H.addChimney(G, 0.95, 1.0, -0.4, 1.0, BR, A);
    Arch(-0.4, 0.0, 0.3, 0.3, 0.5, false); Door(-0.4, 0.33, 0.22, 0.4, 0x3a2418);
    for (j = 0; j < 3; j++) for (i = 0; i < 4 - j; i++) B(0.5, 0.06, 0.32, 0xd8683a, -0.9 + j * 0.0, 0.04 + i * 0.07, 0.9 + j * 0.34, null);
    for (i = 0; i < 6; i++) B(0.5, 0.05, 0.3, mix(0xd8683a, 0xb04a28, (i % 3) * 0.2), 0.45, 0.04 + i * 0.06, 0.85);
    B(0.5, 0.05, 0.3, 0xd8683a, 1.1, 0.04, 0.85); B(0.5, 0.05, 0.3, 0xc8582a, 1.1, 0.09, 0.85);
    if (L2) { Cy(0.1, 0.1, 0.2, 8, 0xb04a28, -1.2, 0.04, 0.6); Cy(0.08, 0.1, 0.16, 8, 0xb04a28, -1.2, 0.24, 0.6); }
    if (L3) { Barrel(0.0, 0.95, 0x6a4a2a); Crate(-0.3, 0.95, 0.16); }
    gas(-1.2, 1.0);
  });

  /* 11. mosaic_studio — arched courtyard studio, mosaic mural, skylight, marble tables */
  var mosaic_studio = def(function () {
    var i, j, pal = [0x2a6fb0, 0xd8402c, 0xf0c030, 0x3f9a5a, 0xf4efe0, 0x7a3a8a];
    Pl(2.8, 2.5);
    B(2.0, 1.1, 1.0, W(0xf0e2c0), 0, 0.02, -0.5); Cornice(2.0, 1.0, 1.1, 0xfff4dc, 0, -0.5);
    Rf(2.1, 0.3, 1.2, TC, 0, 1.2, -0.5);
    var sk = B(0.5, 0.06, 0.4, 0x2b2826, 0.4, 1.28, -0.5); sk.material = H.winMat();
    B(0.54, 0.02, 0.04, IR, 0.4, 1.34, -0.3); B(0.54, 0.02, 0.04, IR, 0.4, 1.34, -0.7);
    B(1.2, 0.8, 0.04, 0xf4efe0, -0.3, 0.2, -0.0);
    for (i = 0; i < 8; i++) for (j = 0; j < 5; j++) B(0.13, 0.13, 0.03, pal[(i * 2 + j * 3 + (i > 3 ? 1 : 0)) % 6], -0.78 + i * 0.145, 0.27 + j * 0.14, 0.01);
    Cz(0.6, 0.04, 0xf4efe0, -0.3, 1.0, 0.0); Arch(0.65, 0.0, 0.0, 0.3, 0.55, false);
    Cy(0.02, 0.02, 0.5, 5, WD2, 0.0, 0.04, 0.0); B(0.9, 0.04, 0.5, 0xf4f0e8, 1.0, 0.4, 0.85, { roughness: 0.2 });
    for (i = 0; i < 2; i++) { Cy(0.04, 0.05, 0.36, 6, ST2, 0.7 + i * 0.6, 0.04, 0.85); }
    for (i = 0; i < 5; i++) B(0.08, 0.02, 0.08, pal[i], 0.75 + i * 0.1, 0.46, 0.85);
    B(0.7, 0.04, 0.4, 0xf4f0e8, -0.8, 0.34, 0.9, { roughness: 0.2 }); Cy(0.04, 0.05, 0.3, 6, ST2, -1.0, 0.04, 0.9); Cy(0.04, 0.05, 0.3, 6, ST2, -0.6, 0.04, 0.9);
    if (L2) for (i = 0; i < 4; i++) B(0.08, 0.03, 0.08, pal[i + 1], -1.0 + i * 0.12, 0.38, 0.9);
    if (L3) { Sp(0.1, 0x3f9a5a, 1.3, 0.14, 0.3); Cy(0.12, 0.14, 0.12, 8, TC, 1.3, 0.04, 0.3); }
    gas(-1.3, 1.1); gas(1.3, 1.1);
  });

  /* 12. observing_tower — octagonal stone astronomy tower */
  var observing_tower = def(function () {
    var i, a, n = 20;
    Pl(2.0, 2.0);
    Cy(0.65, 0.78, 0.2, 8, ST2, 0, 0.02, 0);
    Cy(0.52, 0.62, 2.0, 8, W(0xd8cdb0), 0, 0.2, 0);
    for (i = 0; i < n; i++) { a = i * 0.62; B(0.16, 0.04, 0.1, 0xefe5cb, Math.sin(a) * 0.6, 0.4 + i * 0.09, Math.cos(a) * 0.6).rotation.y = a; }
    for (i = 0; i < 4; i++) Cy(0.55 - i * 0.01, 0.55 - i * 0.01, 0.04, 8, 0xefe5cb, 0, 0.7 + i * 0.5, 0);
    Arch(0, 0.2, 0.62, 0.22, 0.4, false); Door(0, 0.63, 0.16, 0.3, 0x3a2418);
    Arch(0, 1.0, 0.56, 0.16, 0.26, true); Arch(0, 1.6, 0.54, 0.16, 0.24, true);
    Cy(0.72, 0.66, 0.1, 8, ST2, 0, 2.2, 0); Cy(0.7, 0.7, 0.04, 8, 0xefe5cb, 0, 2.3, 0);
    for (i = 0; i < 8; i++) { a = i * PI / 4 + PI / 8; Cy(0.02, 0.02, 0.18, 5, E3 ? IR : ST2, Math.sin(a) * 0.66, 2.34, Math.cos(a) * 0.66); }
    Cy(0.46, 0.5, 0.5, 8, W(0xe0d4b8), 0, 2.34, 0); Arch(0, 2.34, 0.45, 0.2, 0.3, true);
    var dm = Sp(0.5, E3 ? CU : 0xb8682c, 0, 2.84, 0, MET, 1, 0.8, 1);
    Sp(0.04, GD, 0, 3.24, 0, MET);
    var tg = new T.Group(); G.add(tg); tg.position.set(0.1, 2.5, 0.7); tg.rotation.x = -0.7;
    var tb = H.cyl(0.05, 0.07, 0.6, 10, 0xc8963a, MET); tb.position.z = 0.15; tb.rotation.x = PI / 2; tg.add(tb);
    var tr = H.cyl(0.075, 0.075, 0.06, 10, 0x6a4a1a, MET); tr.position.z = 0.46; tr.rotation.x = PI / 2; tg.add(tr);
    B(0.05, 0.3, 0.05, WD2, 0.1, 2.2, 0.7);
    if (L2) { var s = Sp(0.03, 0xfff4b0, -0.5, 3.1, 0.3, { emissive: 0xffe890, emissiveIntensity: 0.9 }); if (A.sparkles) A.sparkles.push(s); }
    if (L3) flag(0, 3.28, 0, 0.3, RD, 0);
    gas(-0.8, 0.9); gas(0.8, 0.9);
  });

  /* 13. merchant_palazzo — Florentine rusticated 3-story palazzo */
  var merchant_palazzo = def(function () {
    var i, f, sc = [W(0xb5a284), W(0xc9b898), W(0xdcd0b4)], hs = [0.8, 0.7, 0.62], y = 0.02, wy;
    Pl(2.9, 2.0);
    for (f = 0; f < 3; f++) {
      B(2.5, hs[f], 1.5, sc[f], 0, y, 0);
      for (i = 0; i < 5; i++) B(2.52, 0.02, 1.52, mix(sc[f], DK, 0.25), 0, y + 0.1 + i * hs[f] / 5, 0);
      B(2.56, 0.05, 1.56, 0xefe5cb, 0, y + hs[f], 0);
      for (i = 0; i < 5; i++) {
        var x = -0.95 + i * 0.475;
        if (f === 0 && i === 2) { Arch(x, 0.02, 0.76, 0.3, 0.45, false); Door(x, 0.79, 0.24, 0.38, 0x3a2418); }
        else Arch(x, y + hs[f] * 0.25, 0.76, 0.2, hs[f] * 0.4, f > 0, 0xefe5cb);
      }
      y += hs[f] + 0.05;
    }
    B(2.8, 0.14, 1.8, 0xe8dcc0, 0, y, 0); B(2.9, 0.06, 1.9, 0xcfc3a6, 0, y + 0.14, 0);
    B(2.4, 0.1, 1.4, 0x8d4a38, 0, y + 0.2, 0);
    var lan = B(0.7, 0.28, 0.5, 0x2b2826, 0, y + 0.3, 0); lan.material = H.winMat(); B(0.8, 0.04, 0.6, 0xe8dcc0, 0, y + 0.58, 0);
    Rf(0.8, 0.2, 0.6, E3 ? SL : TC, 0, y + 0.62, 0, 0);
    Rail(-1.2, 1.2, y + 0.2, 0.76); Rail(-1.2, 1.2, y + 0.2, -0.76);
    B(0.4, 0.06, 0.2, 0xa9a290, 0, 0.0, 0.88); B(0.3, 0.06, 0.1, 0xa9a290, 0, 0.0, 0.97);
    if (L2) { Sp(0.07, 0xc0203a, -1.1, y + 0.3, 0.76); Sp(0.07, 0xc0203a, 1.1, y + 0.3, 0.76); }
    if (L3) { flag(1.1, y + 0.2, -0.6, 0.55, 0xc0203a, 0); for (i = 0; i < 2; i++) Sp(0.09, GD, -0.85 + i * 1.7, 0.5, 0.95, MET); }
    gas(-0.6, 1.0); gas(0.6, 1.0);
  });

  /* 14. public_bath — domed stone bathhouse with steaming pool */
  var public_bath = def(function () {
    var i, a, wc = W(0xe2d8c0);
    Pl(3.0, 2.6);
    B(1.8, 0.8, 1.4, wc, -0.3, 0.02, -0.4); Cornice(1.8, 1.4, 0.8, 0xf4efe0, -0.3, -0.4);
    Cy(0.6, 0.64, 0.25, 12, wc, -0.3, 0.86, -0.4);
    Sp(0.62, E3 ? CU : 0xd8cdb0, -0.3, 1.1, -0.4, MET, 1, 0.9, 1);
    Cy(0.08, 0.1, 0.12, 8, 0xf4efe0, -0.3, 1.62, -0.4); Sp(0.06, GD, -0.3, 1.78, -0.4, MET);
    for (i = 0; i < 6; i++) { a = i * PI / 3; B(0.1, 0.14, 0.03, DK, -0.3 + Math.sin(a) * 0.63, 0.92, -0.4 + Math.cos(a) * 0.63).rotation.y = a; }
    Cols(5, -1.1, 0.5, 0.04, 0.5, 0.65, 0.05, WH); B(1.8, 0.08, 0.14, 0xf4efe0, -0.3, 0.69, 0.5);
    for (i = 0; i < 4; i++) Cz(0.2, 0.12, 0xf4efe0, -0.9 + i * 0.4, 0.74, 0.5);
    Arch(-0.3, 0.0, 0.3, 0.3, 0.45, false); Arch(-0.9, 0.2, 0.3, 0.2, 0.3, true); Arch(0.3, 0.2, 0.3, 0.2, 0.3, true);
    B(1.0, 0.1, 0.9, 0xe0d4b8, 1.0, 0.0, 0.8); B(0.86, 0.04, 0.76, WT, 1.0, 0.08, 0.8, { roughness: 0.1, emissive: 0x1a6a7a, emissiveIntensity: 0.4 });
    for (i = 0; i < 4; i++) { Cy(0.03, 0.03, 0.12, 6, 0xf4efe0, 0.62 + (i % 2) * 0.76, 0.1, 0.5 + Math.floor(i / 2) * 0.6); }
    A.chimneys && A.chimneys.push({ x: 1.0, y: 0.25, z: 0.8 }); A.chimneys && A.chimneys.push({ x: 0.85, y: 0.25, z: 0.65 });
    if (L2) for (i = 0; i < 3; i++) Sp(0.05, 0xf4f8f8, 0.8 + i * 0.2, 0.3 + i * 0.1, 0.8, { transparent: true, opacity: 0.55 });
    if (L3) { A.chimneys && A.chimneys.push({ x: -0.3, y: 1.9, z: -0.4 }); B(0.5, 0.04, 0.2, 0xf4efe0, 1.0, 0.0, 1.35); }
    gas(-1.3, 0.9); gas(1.5, 1.2);
  });

  /* 15. customs_house — Venetian port customs hall on a quay (+Z = water) */
  var customs_house = def(function () {
    var i, wc = W(0xd9cdb0);
    Pl(2.8, 1.7, 0, -0.35); Quay(3.0, 1.25, 0.95);
    B(2.4, 1.0, 1.1, wc, 0, 0.02, -0.35); Cornice(2.4, 1.1, 1.0, 0xf0e6cc, 0, -0.35);
    Rf(2.5, 0.45, 1.3, E3 ? SL : TC, 0, 1.07, -0.35);
    B(0.9, 0.9, 0.2, 0xe8dcc0, 0, 0.02, 0.28); B(0.96, 0.06, 0.26, 0xf4efe0, 0, 0.9, 0.28);
    Rf(0.96, 0.3, 0.26, 0xf4efe0, 0, 0.96, 0.28);
    Arch(0, 0.0, 0.38, 0.5, 0.65, false, 0xf4efe0); B(0.46, 0.02, 0.05, WT, 0, 0.02, 0.4, { roughness: 0.1 });
    for (i = 0; i < 2; i++) { var x = i ? 0.8 : -0.8; Arch(x, 0.15, 0.22, 0.24, 0.45, true, 0xf4efe0); Arch(x, 0.72, 0.22, 0.2, 0.24, true, 0xf4efe0); }
    B(0.7, 0.05, 0.2, ST2, 0, 0.0, 0.62); B(0.5, 0.05, 0.14, ST2, 0, 0.0, 0.76);
    flag(1.1, 1.0, -0.3, 0.7, 0xc0203a, 0); B(0.2, 0.2, 0.02, GD, 0.8, 0.5, 0.4, MET);
    Crate(-1.1, 0.8, 0.22); Crate(-0.8, 0.9, 0.18, 0x8a6840); Barrel(1.1, 0.85); Barrel(1.3, 0.95);
    for (i = 0; i < 2; i++) Cy(0.05, 0.06, 0.4, 7, WD2, -1.4 + i * 2.8, 0.02, 1.2);
    if (L2) { Crate(-1.2, 1.05, 0.15, 0xb88a48); Sp(0.1, 0xc9b48a, 0.8, 0.14, 1.0, null, 1, 0.9, 0.8); }
    if (L3) { Cy(0.02, 0.02, 0.5, 5, IR, 1.35, 0.04, 1.15); Sp(0.05, GD, 1.35, 0.58, 1.15, MET); }
    gas(-1.4, 0.7); gas(1.4, 0.7);
  });

  /* 16. venetian_pier — striped pali, landing, pavilion, black gondola (+Z = water) */
  var venetian_pier = def(function () {
    var i, a;
    Pl(2.4, 1.2, 0, -0.5); Quay(3.0, 1.3, 1.1);
    B(1.3, 0.1, 0.8, 0xd8cdb0, -0.5, 0.02, -0.2);
    Cols(4, -1.05, 0.05, 0.12, 0.1, 0.8, 0.04, WH); Cols(4, -1.05, 0.05, 0.12, -0.5, 0.8, 0.04, WH);
    B(1.3, 0.08, 0.8, 0xf4efe0, -0.5, 0.92, -0.2);
    Co(0.78, 0.5, 4, 0xa8142c, -0.5, 1.0, -0.2).rotation.y = PI / 4;
    Sp(0.06, GD, -0.5, 1.55, -0.2, MET);
    for (i = 0; i < 4; i++) Cz(0.17, 0.06, 0xf4efe0, -0.95 + i * 0.3, 0.92, 0.1);
    B(0.5, 0.2, 0.2, 0xf4efe0, -0.5, 0.12, -0.5); B(0.54, 0.04, 0.24, GD, -0.5, 0.32, -0.5, MET);
    for (i = 0; i < 4; i++) {
      var x = -1.2 + i * 0.8, z = 1.18;
      for (a = 0; a < 6; a++) Cy(0.055, 0.055, 0.14, 8, a % 2 ? 0x2a4fa0 : 0xc01c2c, x, 0.04 + a * 0.14, z - (i % 2) * 0.1);
      Sp(0.065, GD, x, 0.92, z - (i % 2) * 0.1, MET);
    }
    var gd = new T.Group(); gd.position.set(0.6, -0.04, 1.72); gd.rotation.y = PI / 2; G.add(gd);
    var hull = H.sphere(0.25, 12, 8, 0x14141a, { roughness: 0.15, metalness: 0.3 }); hull.scale.set(0.5, 0.28, 3.0); gd.add(hull);
    var pr = H.box(0.05, 0.3, 0.1, 0x14141a); pr.position.set(0, 0.14, 0.75); gd.add(pr);
    var ferro = H.box(0.04, 0.2, 0.025, 0xd0d4d8, MET); ferro.position.set(0, 0.28, 0.77); gd.add(ferro);
    for (i = 0; i < 4; i++) { var tt = H.box(0.12, 0.012, 0.012, 0xd0d4d8, MET); tt.position.set(0, 0.17 + i * 0.05, 0.78); gd.add(tt); }
    var pr2 = H.box(0.05, 0.22, 0.1, 0x14141a); pr2.position.set(0, 0.1, -0.7); gd.add(pr2);
    var fe = H.box(0.34, 0.16, 0.42, 0x1a1a22); fe.position.set(0, 0.14, 0.05); gd.add(fe);
    var cs = H.box(0.3, 0.02, 0.4, 0xa8142c); cs.position.set(0, 0.23, 0.05); gd.add(cs);
    var st = H.box(0.26, 0.05, 0.12, 0xa8142c); st.position.set(0, 0.08, -0.3); gd.add(st);
    var oar = H.box(0.02, 0.02, 0.5, WD2); oar.position.set(0.22, 0.28, -0.4); oar.rotation.y = 0.3; gd.add(oar);
    if (L2) { banner(-1.4, 1.0, -0.3, 0.3, 0.18, 0xa8142c, 0); Cy(0.015, 0.015, 0.9, 5, DK, -1.4, 0.04, -0.3); }
    if (L3) for (i = 0; i < 3; i++) Sp(0.05, [0xd04a6a, 0xf0c030, 0xb060d0][i], -0.8 + i * 0.3, 0.2, -0.55);
    gas(-1.3, 0.9); gas(1.4, 0.9);
  });

  /* 17. bell_foundry — stone & brick foundry, glowing furnace, hoist, bronze bells */
  var bell_foundry = def(function () {
    var i, hb = W(BR), k = { emissive: 0xff5a10, emissiveIntensity: 1, roughness: 0.5 }, bz = { metalness: 0.75, roughness: 0.3 };
    Pl(2.9, 2.4);
    B(1.8, 0.45, 1.3, W(0xa9a290), -0.3, 0.02, -0.3); B(1.8, 0.65, 1.3, hb, -0.3, 0.47, -0.3);
    Rf(2.0, 0.5, 1.5, E3 ? SL : TC, -0.3, 1.12, -0.3);
    Cy(0.3, 0.34, 0.6, 10, 0x6a5a50, 0.95, 0.02, -0.35); Sp(0.28, 0x6a5a50, 0.95, 0.65, -0.35, null, 1, 0.6, 1);
    B(0.3, 0.3, 0.06, DK, 0.95, 0.1, -0.03); Cz(0.15, 0.06, DK, 0.95, 0.4, -0.03);
    glow(B(0.22, 0.22, 0.05, 0xff8a2a, 0.95, 0.12, 0.0, k)); glow(Cz(0.11, 0.05, 0xff8a2a, 0.95, 0.34, 0.0, k));
    H.addChimney(G, 0.95, 0.8, -0.35, 1.2, BR, A);
    Arch(-0.3, 0.0, 0.36, 0.34, 0.55, false, ST2); Door(-0.3, 0.39, 0.26, 0.45, 0x3a2418);
    Wins([-0.9, 0.3], 0.5, 0.36, 0.22, 0.28, WD2);
    Cy(0.03, 0.04, 1.3, 6, WD, -1.25, 0.04, 0.7); Cy(0.03, 0.04, 1.3, 6, WD, -0.35, 0.04, 0.7);
    B(1.1, 0.07, 0.07, WD, -0.8, 1.3, 0.7); B(0.05, 0.4, 0.05, WD2, -1.05, 0.9, 0.7).rotation.z = 0.7; B(0.05, 0.4, 0.05, WD2, -0.55, 0.9, 0.7).rotation.z = -0.7;
    Cy(0.008, 0.008, 0.3, 4, IR, -0.8, 0.98, 0.7);
    function bell(x, y, z, s) { Cy(0.1 * s, 0.17 * s, 0.24 * s, 12, GD, x, y, z, bz); Cy(0.17 * s, 0.19 * s, 0.03 * s, 12, 0xb8862a, x, y, z, bz); Sp(0.1 * s, GD, x, y + 0.24 * s, z, bz, 1, 0.6, 1); Sp(0.035 * s, 0x8a5a1a, x, y + 0.01, z); }
    bell(-0.8, 0.7, 0.7, 1.0);
    bell(0.5, 0.04, 0.9, 1.0); bell(0.85, 0.04, 0.85, 0.7);
    if (L2) { bell(1.15, 0.04, 0.95, 0.5); B(0.4, 0.05, 0.3, WD, 0.8, 0.0, 0.9); }
    if (L3) { Barrel(-1.3, 0.2, 0x6a4a2a); Crate(1.3, 0.8, 0.16); Sp(0.05, GD, -0.8, 1.42, 0.7, MET); }
    gas(-1.35, 1.1);
  });

  root.V6_BUILDERS_E2 = {
    perfumer: perfumer, jeweler: jeweler, luthier: luthier, silk_dyer: silk_dyer, bookbinder: bookbinder,
    spice_house: spice_house, botanical_courtyard: botanical_courtyard, fencing_school: fencing_school,
    academy_music: academy_music, terracotta_kiln: terracotta_kiln, mosaic_studio: mosaic_studio,
    observing_tower: observing_tower, merchant_palazzo: merchant_palazzo, public_bath: public_bath,
    customs_house: customs_house, venetian_pier: venetian_pier, bell_foundry: bell_foundry
  };
})(typeof window !== 'undefined' ? window : this);
