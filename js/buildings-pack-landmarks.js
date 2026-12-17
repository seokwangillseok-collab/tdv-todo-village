/* 투두 빌리지 v7 — Landmarks pack: 8 iconic European monuments.
 * window.V6_LANDMARK_BUILDERS[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * level 0 = survey site, 1-2 = complete monument, 3 = + gilded finials / flags / lamps. Plinth reaches y=-0.3. */
(function (root) {
  'use strict';
  var PI = Math.PI, T, H, G, A, L3;
  var ST = 0xcfc3a6, LM = 0xe6dcc0, TV = 0xd9c9a0, DK = 0x2b2826, GD = 0xe0b43c, WH = 0xf3f1ec, RD = 0xb8282c,
    TC = 0xc4593a, GR = 0x5f9a48, WD = 0x7a5232, IR = 0x2a2c33, SG = 0x8fb59a, SD = 0xe3cf98, CU = 0x4fa58e;
  var GLOW = { emissive: 0xffd88a, emissiveIntensity: 0.9, roughness: 0.35 };
  var GLS = { transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.3 };

  function P(m, x, y, z) { m.position.set(x, y, z); G.add(m); return m; }
  function B(w, hh, d, c, x, y, z, o) { return P(H.box(w, hh, d, c, o), x, y + hh / 2, z); }
  function Cy(rt, rb, hh, s, c, x, y, z, o) { return P(H.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z); }
  function Co(r, hh, s, c, x, y, z, o) { return P(H.cone(r, hh, s, c, o), x, y + hh / 2, z); }
  function Sp(r, c, x, y, z, o, sy) { var m = P(H.sphere(r, 12, 8, c, o), x, y, z); if (sy) m.scale.y = sy; return m; }
  /* cylinder lying along z (arch tops, barrel vaults), centred at y */
  function Cz(r, len, c, x, y, z, o) { var m = P(H.cyl(r, r, len, 16, c, o), x, y, z); m.rotation.x = PI / 2; return m; }
  /* thin beam between two points [x,y,z] */
  function St(a, b, t, c, o) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], hz = Math.sqrt(dx * dx + dz * dz),
      m = H.box(t, t, Math.sqrt(hz * hz + dy * dy), c, o);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(dx, dz); m.rotation.x = -Math.atan2(dy, hz);
    return P(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  function glow(m) { if (A.glowEmbers) A.glowEmbers.push(m); return m; }
  function flag(x, y, z, hh, c, ph) {
    Cy(0.018, 0.018, hh, 6, DK, x, y, z);
    var g = new T.Group(), f = H.box(0.3, 0.17, 0.02, c);
    f.position.set(0.15, 0, 0); g.add(f); g.position.set(x, y + hh - 0.12, z); G.add(g);
    if (A.banners) A.banners.push({ mesh: g, phase: ph || 0 });
    if (L3) Sp(0.035, GD, x, y + hh + 0.03, z, { metalness: 0.6 });
  }
  function lamp(x, y, z) {
    Cy(0.02, 0.025, 0.34, 6, IR, x, y, z);
    glow(Sp(0.06, 0xffd88a, x, y + 0.38, z, GLOW));
  }
  function plinth(w, d) { B(w, 0.3, d, 0x9a9284, 0, -0.3, 0); B(w + 0.1, 0.06, d + 0.1, 0xb9b2a3, 0, 0, 0); }
  /* wall box with n dark arched openings (through both faces) */
  function arcade(x, y, z, len, hh, d, n, wc, ratio) {
    B(len, hh, d, wc, x, y, z);
    var w = len / n * (ratio || 0.6), vh = hh * 0.62, i, cx;
    for (i = 0; i < n; i++) {
      cx = x - len / 2 + len / n * (i + 0.5);
      B(w, vh, d + 0.02, DK, cx, y, z);
      Cz(w / 2, d + 0.02, DK, cx, y + vh, z);
    }
  }
  function cols(n, x0, x1, y, z, hh, r, c) {
    for (var i = 0; i < n; i++) Cy(r, r * 1.1, hh, 8, c || WH, x0 + (x1 - x0) * i / (n - 1), y, z);
  }
  function survey(w, d) {
    var i;
    B(w * 0.5, 0.06, d * 0.5, 0xb59f78, 0, 0, 0);
    for (i = 0; i < 4; i++) {
      Cy(0.02, 0.02, 0.4, 5, WD, (i % 2 ? 1 : -1) * w * 0.3, 0.06, (i < 2 ? 1 : -1) * d * 0.3);
      Sp(0.04, RD, (i % 2 ? 1 : -1) * w * 0.3, 0.5, (i < 2 ? 1 : -1) * d * 0.3);
    }
    B(w * 0.6, 0.02, 0.02, 0xe8dcc0, 0, 0.3, d * 0.3);
    B(w * 0.6, 0.02, 0.02, 0xe8dcc0, 0, 0.3, -d * 0.3);
    B(0.5, 0.3, 0.35, ST, 0, 0.06, 0);
  }
  function wrap(w, d, fn) {
    return function (THREE, h, era, level, anim) {
      T = THREE; H = h; A = anim || {}; L3 = level >= 3; G = new T.Group();
      plinth(w, d);
      if (!(level >= 1)) survey(w, d); else fn(level, era | 0);
      return G;
    };
  }

  /* ================= 1. stone aqueduct ================= */
  function aqueduct(lv) {
    var i, x;
    B(4.4, 0.12, 0.8, 0x7e8a6a, 0, 0.06, 0);
    arcade(0, 0.06, 0, 4.2, 1.15, 0.6, 5, ST, 0.58);
    for (i = 0; i < 6; i++) B(0.14, 1.15, 0.7, 0xbfb394, -2.1 + i * 0.84, 0.06, 0);
    B(4.3, 0.1, 0.7, LM, 0, 1.21, 0);
    arcade(0, 1.31, 0, 4.2, 0.62, 0.5, 10, LM, 0.5);
    B(4.4, 0.1, 0.64, ST, 0, 1.93, 0);
    B(4.3, 0.14, 0.08, ST, 0, 2.03, 0.27); B(4.3, 0.14, 0.08, ST, 0, 2.03, -0.27);
    B(4.2, 0.1, 0.46, 0x58b8e8, 0, 2.03, 0, { emissive: 0x2c8fcf, emissiveIntensity: 0.5, roughness: 0.1 });
    for (i = 0; i < 7; i++) {
      x = -1.9 + i * 0.63;
      B(0.18, 0.04, 0.12, GR, x, 1.93, 0.33); B(0.12, 0.06, 0.1, GR, x + 0.2, 0.06, -0.31);
    }
    Cy(0.05, 0.05, 0.1, 6, 0x58b8e8, 2.1, 1.1, 0.4, { emissive: 0x2c8fcf, emissiveIntensity: 0.6 });
    if (A.sparkles) A.sparkles.push(Sp(0.07, 0xbfeaff, 2.1, 1.0, 0.45, { emissive: 0x7fd0ff, emissiveIntensity: 0.9 }));
    B(0.6, 0.9, 0.9, 0xb9ad92, -2.3, 0.06, 0); B(0.6, 0.9, 0.9, 0xb9ad92, 2.3, 0.06, 0);
    if (lv >= 2) for (i = -1; i <= 1; i += 2) { B(0.2, 0.7, 0.16, ST, i * 0.84, 0.06, 0.38); B(0.2, 0.7, 0.16, ST, i * 0.84, 0.06, -0.38); }
    if (L3) { for (i = -1; i <= 1; i += 2) { lamp(i * 2.1, 2.08, 0.27); Sp(0.05, GD, i * 2.35, 1.0, 0, { metalness: 0.6 }); } flag(0, 2.08, 0, 0.55, 0x58b8e8, 0.4); }
  }

  /* ================= 2. tournament arena ================= */
  function arena(lv) {
    var i, s, st, c, g;
    B(3.7, 0.04, 2.5, SD, 0, 0.05, 0);
    B(3.0, 0.08, 0.06, WD, 0, 0.09, 0); B(3.0, 0.06, 0.06, WD, 0, 0.32, 0);
    for (i = 0; i < 7; i++) B(0.07, 0.36, 0.07, WD, -1.5 + i * 0.5, 0.09, 0);
    for (s = -1; s <= 1; s += 2) {
      c = s > 0 ? RD : 0x2a5a9a;
      for (st = 0; st < 3; st++) B(1.2, 0.16, 0.5 - st * 0.1, st % 2 ? 0x9a7650 : 0x8c6a48, s * 1.1, 0.06 + st * 0.16, -1.0 - st * 0.1);
      for (i = 0; i < 4; i++) Cy(0.03, 0.03, 0.95, 6, WD, s * 1.1 + (i < 2 ? -0.55 : 0.55), 0.06, -0.8 - (i % 2) * 0.35);
      for (i = 0; i < 8; i++) B(0.15, 0.12, 0.02, i % 2 ? GD : c, s * 1.1 - 0.52 + i * 0.15, 0.9, -0.62);
      B(1.3, 0.04, 0.9, c, s * 1.1, 1.0, -1.0);
      Co(0.5, 0.45, 4, c, s * 1.1, 1.04, -1.0, { flatShading: true }).rotation.y = PI / 4;
      Cy(0.015, 0.015, 0.2, 5, GD, s * 1.1, 1.45, -1.0);
    }
    for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i += 2) {
      flag(s * 1.75, 0.06, i * 1.1, 0.9, s * i > 0 ? RD : GD, s + i);
      B(0.1, 0.12, 0.02, 0x2a5a9a, s * 1.75, 0.2, i * 1.1 + 0.03); B(0.06, 0.08, 0.03, GD, s * 1.75, 0.22, i * 1.1 + 0.03);
    }
    B(1.4, 0.3, 0.1, WD, 0, 0.06, 1.1); B(1.4, 0.04, 0.12, RD, 0, 0.36, 1.1);
    if (lv >= 2) for (i = -2; i <= 2; i++) Cy(0.04, 0.04, 0.3, 6, GD, i * 0.35, 0.06, 1.15);
    if (L3) { lamp(-1.5, 0.06, 1.1); lamp(1.5, 0.06, 1.1); lamp(0, 0.06, -1.2); }
  }

  /* ================= 3. duomo cathedral ================= */
  function ribbedDome(cx, cy0, cz, prof, hts, ribC, domeC, n) {
    var k, j, a, y = cy0, rb, rt, hh, len, g, r;
    for (k = 0; k < hts.length; k++) {
      rb = prof[k]; rt = prof[k + 1]; hh = hts[k];
      Cy(rt, rb, hh, n, domeC, cx, y, cz, { flatShading: true });
      len = Math.sqrt(hh * hh + (rb - rt) * (rb - rt));
      for (j = 0; j < n; j++) {
        g = new T.Group(); g.position.set(cx, y + hh / 2, cz); g.rotation.y = j / n * PI * 2;
        r = H.box(0.045, len, 0.045, ribC); r.position.z = (rb + rt) / 2 + 0.01; r.rotation.x = -Math.atan2(rb - rt, hh);
        g.add(r); G.add(g);
      }
      y += hh;
    }
    return y;
  }
  function duomo(lv) {
    var i, y;
    B(2.2, 0.9, 1.0, WH, -0.5, 0.06, 0);
    for (i = 0; i < 4; i++) B(2.24, 0.07, 1.04, SG, -0.5, 0.2 + i * 0.22, 0);
    B(2.3, 0.1, 1.1, SG, -0.5, 0.96, 0);
    B(2.4, 0.5, 0.9, 0xe9e5da, -0.5, 0.96, 0).scale.set(0.82, 1, 0.8);
    var pr = H.gableRoof(1.2, 0.45, 1.1, 0xb8553a); pr.position.set(-0.5, 1.4, 0); pr.rotation.y = PI / 2; G.add(pr);
    B(0.5, 0.6, 0.08, SG, -1.55, 0.06, 0.52); B(0.34, 0.5, 0.1, DK, -1.55, 0.06, 0.52);
    for (i = -1; i <= 1; i++) B(0.18, 0.4, 0.04, 0x6a7c8c, -0.8 + i * 0.5 + 0.5, 0.35, 0.51);
    Cy(0.78, 0.82, 0.8, 8, 0xf1ece0, 0.95, 0.06, 0, { flatShading: true });
    for (i = 0; i < 8; i++) B(0.14, 0.34, 0.03, 0x6a7c8c, 0.95 + Math.sin(i * PI / 4 + PI / 8) * 0.8, 0.45, Math.cos(i * PI / 4 + PI / 8) * 0.8).rotation.y = i * PI / 4 + PI / 8;
    Cy(0.84, 0.84, 0.06, 8, SG, 0.95, 0.86, 0);
    y = ribbedDome(0.95, 0.92, 0, [0.82, 0.74, 0.5, 0.26], [0.45, 0.5, 0.4], WH, 0xc4593a, 8);
    Cy(0.2, 0.26, 0.1, 8, WH, 0.95, y, 0);
    Cy(0.16, 0.16, 0.3, 8, WH, 0.95, y + 0.1, 0);
    for (i = 0; i < 8; i++) Cy(0.015, 0.015, 0.3, 4, 0xf8f4ea, 0.95 + Math.sin(i * PI / 4) * 0.16, y + 0.1, Math.cos(i * PI / 4) * 0.16);
    Co(0.17, 0.2, 8, WH, 0.95, y + 0.4, 0);
    Sp(0.08, GD, 0.95, y + 0.64, 0, { metalness: 0.7, roughness: 0.3 });
    Cy(0.012, 0.012, 0.16, 4, GD, 0.95, y + 0.7, 0);
    /* campanile */
    B(0.5, 2.7, 0.5, WH, -1.65, 0.06, 0.9);
    for (i = 0; i < 9; i++) B(0.52, 0.07, 0.52, i % 2 ? SG : 0xe4a8a0, -1.65, 0.3 + i * 0.28, 0.9);
    for (i = 0; i < 4; i++) { B(0.12, 0.34, 0.52, 0x48566a, -1.65, 0.6 + i * 0.5, 0.9); B(0.52, 0.34, 0.12, 0x48566a, -1.65, 0.6 + i * 0.5, 0.9); }
    B(0.6, 0.1, 0.6, SG, -1.65, 2.76, 0.9); B(0.56, 0.4, 0.56, WH, -1.65, 2.86, 0.9);
    B(0.1, 0.3, 0.58, DK, -1.65, 2.9, 0.9); B(0.58, 0.3, 0.1, DK, -1.65, 2.9, 0.9);
    B(0.7, 0.07, 0.7, 0xb8553a, -1.65, 3.26, 0.9);
    if (lv >= 2) { B(0.5, 0.05, 0.4, 0xc5bda9, 0.2, 0.06, 1.2); B(0.5, 0.05, 0.4, 0xc5bda9, 0.2, 0.11, 1.2).scale.set(0.8, 1, 0.8); }
    if (L3) { Sp(0.07, GD, -1.65, 3.38, 0.9, { metalness: 0.7 }); flag(-1.3, 0.06, 1.2, 0.8, RD, 0.2); lamp(-0.3, 0.06, 0.8); lamp(0.9, 0.06, 1.0); }
  }

  /* ================= 4. royal palace ================= */
  function palace(lv) {
    var i, s, rf;
    function wing(x, z, w, d, hh) {
      B(w, hh, d, 0xefe3c4, x, 0.06, z); B(w + 0.08, 0.07, d + 0.08, TV, x, 0.06 + hh * 0.5, z); B(w + 0.1, 0.09, d + 0.1, TV, x, 0.06 + hh, z);
      rf = H.mansardRoof(w + 0.1, 0.4, d + 0.1, 0x4a5a6c); rf.position.set(x, 0.15 + hh, z); G.add(rf);
      for (i = 0; i < Math.floor(w / 0.35); i++) { H.addWindow(G, x - w / 2 + 0.25 + i * 0.35, 0.35, z + d / 2, 0, 0.14, 0.26, 0.04); H.addWindow(G, x - w / 2 + 0.25 + i * 0.35, 0.7, z + d / 2, 0, 0.14, 0.26, 0.04); }
    }
    wing(0, -0.95, 3.6, 0.8, 1.0);
    for (s = -1; s <= 1; s += 2) wing(s * 1.4, 0.2, 0.8, 1.7, 0.9);
    B(1.1, 1.25, 0.2, 0xf4ead0, 0, 0.06, -0.5);
    B(1.3, 0.1, 0.25, GD, 0, 1.31, -0.46, { metalness: 0.5 });
    var pd = H.gableRoof(1.3, 0.3, 0.3, GD, { metalness: 0.5 }); pd.position.set(0, 1.41, -0.46); G.add(pd);
    cols(6, -0.5, 0.5, 0.06, -0.33, 0.9, 0.04, 0xfff6e0);
    for (i = 0; i < 5; i++) { Cz(0.08, 0.08, DK, -0.4 + i * 0.2, 0.9, -0.33); B(0.16, 0.06, 0.08, 0xfff6e0, -0.4 + i * 0.2, 0.9, -0.33); }
    B(0.3, 0.55, 0.1, 0x6b3a2a, 0, 0.06, -0.38);
    for (i = 0; i < 17; i++) B(0.06, 0.12, 0.06, WH, -1.6 + i * 0.2, 1.45, -0.95 - 0.0);
    B(3.4, 0.04, 0.06, WH, 0, 1.52, -0.95);
    B(1.8, 0.03, 1.5, 0xd4c698, 0, 0.06, 0.2);
    for (s = -1; s <= 1; s += 2) { B(0.7, 0.1, 0.5, GR, s * 0.55, 0.09, 0.45); B(0.6, 0.12, 0.08, 0xc65a8a, s * 0.55, 0.1, 0.45); B(0.08, 0.12, 0.4, 0xe0b43c, s * 0.55, 0.1, 0.45); }
    Cy(0.32, 0.36, 0.1, 12, 0xe9e5da, 0, 0.06, 0.2); Cy(0.05, 0.08, 0.3, 8, 0xe9e5da, 0, 0.16, 0.2); Cy(0.2, 0.1, 0.06, 12, 0xe9e5da, 0, 0.42, 0.2);
    Cy(0.28, 0.28, 0.03, 12, 0x58b8e8, 0, 0.14, 0.2, { emissive: 0x2c8fcf, emissiveIntensity: 0.4 });
    if (A.sparkles) { A.sparkles.push(Sp(0.07, 0xdff6ff, 0, 0.55, 0.2, { emissive: 0x9fe0ff, emissiveIntensity: 1 })); A.sparkles.push(Sp(0.05, 0xdff6ff, 0.15, 0.4, 0.2, { emissive: 0x9fe0ff, emissiveIntensity: 1 })); }
    if (lv >= 2) for (s = -1; s <= 1; s += 2) { Cy(0.08, 0.1, 0.25, 8, 0xe9e5da, s * 0.8, 0.06, 1.0); Sp(0.09, GR, s * 0.8, 0.4, 1.0); }
    if (L3) { for (s = -1; s <= 1; s += 2) { lamp(s * 0.9, 0.06, 0.95); Sp(0.06, GD, s * 1.75, 1.5, -0.95, { metalness: 0.6 }); } flag(0, 1.7, -0.46, 0.5, RD, 0.5); }
  }

  /* ================= 5. grand colosseum ================= */
  function colosseum(lv) {
    var N = 24, A0 = 1.8, B0 = 1.45, t, k, i, a, dx, dz, len, s, m, ys = [0.06, 0.46, 0.86], sc = [1, 0.95, 0.9], hs = 0.4;
    function seg(i, sca, y, hh, d, c, open) {
      a = i / N * PI * 2; dx = -A0 * Math.sin(a); dz = B0 * Math.cos(a);
      len = Math.sqrt(dx * dx + dz * dz) * PI * 2 / N * 1.04 * sca;
      var g = new T.Group(); g.position.set(A0 * sca * Math.cos(a), y, B0 * sca * Math.sin(a)); g.rotation.y = -Math.atan2(dz, dx);
      var b = H.box(len, hh, d, c); b.position.y = hh / 2; g.add(b);
      if (open) { var v = H.box(len * 0.42, hh * 0.6, d + 0.02, DK); v.position.y = hh * 0.3; g.add(v); v = H.cyl(len * 0.21, len * 0.21, d + 0.02, 10, DK); v.rotation.x = PI / 2; v.position.y = hh * 0.6; g.add(v); }
      G.add(g); return g;
    }
    for (t = 0; t < 3; t++) for (i = 0; i < N; i++) seg(i, sc[t], ys[t], hs, 0.26, t % 2 ? 0xe0d0a4 : TV, true);
    for (i = 0; i < N; i++) { seg(i, 0.86, 1.26, 0.3, 0.24, 0xd0be90, false); if (i % 2) { var w = seg(i, 0.86, 1.3, 0.12, 0.26, GD, false); w.children[0].material = H.mat(GD, { metalness: 0.4 }); } }
    for (i = 0; i < N; i++) seg(i, 0.86, 1.56, 0.06, 0.34, 0xf0e4c0, false);
    for (k = 0; k < 3; k++) for (i = 0; i < N; i++) seg(i, 0.74 - k * 0.1, 0.06, 0.8 - k * 0.25, 0.2, k % 2 ? 0xe9dcb0 : 0xc9b88a, false);
    m = Cy(1, 1, 0.04, 28, SD, 0, 0.06, 0); m.scale.set(A0 * 0.5, 1, B0 * 0.5);
    m = Cy(1, 1, 0.03, 20, 0xb89f6a, 0, 0.1, 0); m.scale.set(0.35, 1, 0.22);
    for (i = 0; i < 4; i++) { s = i < 2 ? 1 : -1; Cy(0.03, 0.04, 0.4, 6, TV, s * 0.9, 0.06, (i % 2 ? 1 : -1) * 0.45); }
    for (i = 0; i < 4; i++) flag((i < 2 ? 1 : -1) * 1.5, 1.6, (i % 2 ? 1 : -1) * 0.95, 0.7, i % 2 ? RD : GD, i);
    B(0.5, 0.5, 0.12, TV, 0, 0.06, B0 + 0.1); B(0.3, 0.4, 0.14, DK, 0, 0.06, B0 + 0.1);
    if (lv >= 2) for (i = 0; i < 6; i++) { a = i / 6 * PI * 2 + 0.3; Cy(0.025, 0.025, 0.55, 6, GD, 2.0 * Math.cos(a), 0.06, 1.65 * Math.sin(a), { metalness: 0.5 }); }
    if (L3) for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 4; lamp(A0 * 1.12 * Math.cos(a), 0.06, B0 * 1.12 * Math.sin(a)); }
  }

  /* ================= 6. iron spire ================= */
  function spire(lv) {
    var Y = [0.1, 1.5, 2.6, 3.6, 4.6, 5.4, 5.9], W = [1.0, 0.62, 0.4, 0.27, 0.16, 0.09, 0.03], k, j, i, a, b, c, f, sx = [1, 1, -1, -1], sz = [1, -1, -1, 1];
    function pt(k, j) { return [sx[j] * W[k], Y[k], sz[j] * W[k]]; }
    B(3.4, 0.08, 3.4, 0xb9b09a, 0, 0.0, 0); B(2.9, 0.05, 2.9, GR, 0, 0.08, 0);
    for (i = 0; i < 4; i++) B(1.0, 0.18, 1.0, 0x8a8478, sx[i] * 1.0, 0.0, sz[i] * 1.0);
    for (k = 0; k < Y.length - 1; k++) {
      for (j = 0; j < 4; j++) {
        a = pt(k, j); b = pt(k + 1, j); St(a, b, k < 2 ? 0.1 : 0.06, IR);
        c = pt(k + 1, (j + 1) % 4); f = pt(k, (j + 1) % 4);
        St(a, c, 0.035, IR); St(f, b, 0.035, IR);
        St(a, f, 0.045, IR);
      }
    }
    for (j = 0; j < 4; j++) {
      a = pt(0, j); b = pt(0, (j + 1) % 4);
      var pts = [], n = 6;
      for (i = 0; i <= n; i++) { var u = i / n; pts.push([a[0] + (b[0] - a[0]) * u, 0.15 + Math.sin(u * PI) * 0.65, a[2] + (b[2] - a[2]) * u]); }
      for (i = 0; i < n; i++) St(pts[i], pts[i + 1], 0.05, IR);
    }
    for (k = 1; k <= 2; k++) {
      B(W[k] * 2 + 0.24, 0.07, W[k] * 2 + 0.24, 0x3b3d46, 0, Y[k], 0);
      B(W[k] * 2 + 0.24, 0.12, 0.02, 0x4a4c56, 0, Y[k] + 0.07, W[k] + 0.11); B(W[k] * 2 + 0.24, 0.12, 0.02, 0x4a4c56, 0, Y[k] + 0.07, -W[k] - 0.11);
      B(0.02, 0.12, W[k] * 2 + 0.24, 0x4a4c56, W[k] + 0.11, Y[k] + 0.07, 0); B(0.02, 0.12, W[k] * 2 + 0.24, 0x4a4c56, -W[k] - 0.11, Y[k] + 0.07, 0);
    }
    B(0.36, 0.3, 0.36, 0x3b3d46, 0, Y[3], 0); B(0.4, 0.05, 0.4, GD, 0, Y[3] + 0.3, 0, { metalness: 0.5 });
    Cy(0.012, 0.05, 0.5, 6, IR, 0, Y[5] - 0.05, 0);
    glow(Sp(0.1, 0xffd060, 0, 6.05, 0, { emissive: 0xffb830, emissiveIntensity: 1.3, roughness: 0.3 }));
    Cy(0.008, 0.008, 0.18, 4, GD, 0, 6.12, 0);
    if (lv >= 2) for (i = 0; i < 4; i++) lamp(sx[i] * 1.4, 0.08, sz[i] * 1.4);
    if (L3) { for (i = 0; i < 4; i++) Sp(0.04, GD, sx[i] * W[1] * 1.0, Y[1] + 0.26, sz[i] * W[1], { metalness: 0.7 }); flag(1.45, 0.08, 1.45, 0.9, RD, 0.3); flag(-1.45, 0.08, -1.45, 0.9, 0x2a5a9a, 1.2); }
  }

  /* ================= 7. crystal palace ================= */
  function crystal(lv) {
    var i, j, k, x, n;
    var gm = H.mat(0x9fe6e0, GLS);
    function glassBox(w, hh, d, x, y, z) { var m = new T.Mesh(H.box(w, hh, d, 0x9fe6e0, GLS).geometry, gm); m.position.set(x, y + hh / 2, z); G.add(m); return m; }
    B(3.8, 0.14, 1.5, 0x7a8a96, 0, 0.0, 0);
    glow(B(3.4, 0.7, 1.0, 0xffe2a0, 0, 0.1, 0, { emissive: 0xffc866, emissiveIntensity: 0.9, roughness: 0.6 }));
    for (k = 0; k < 3; k++) {
      var w = 3.7 - k * 0.55, hh = 0.38, y = 0.14 + k * 0.38, d = 1.4 - k * 0.22;
      glassBox(w, hh, d, 0, y, 0);
      n = Math.round(w / 0.2);
      for (i = 0; i <= n; i++) { x = -w / 2 + w * i / n; B(0.03, hh, 0.03, WH, x, y, d / 2); B(0.03, hh, 0.03, WH, x, y, -d / 2); }
      B(w + 0.04, 0.04, d + 0.04, 0x3a6fb0, 0, y + hh, 0); B(w + 0.04, 0.03, 0.03, 0x3a6fb0, 0, y + hh / 2, d / 2); B(w + 0.04, 0.03, 0.03, 0x3a6fb0, 0, y + hh / 2, -d / 2);
    }
    /* central barrel-vault transept */
    B(1.0, 0.95, 1.5, 0x9fe6e0, 0, 0.14, 0, GLS);
    var vr = 0.52, vc = 1.09;
    Cz(vr, 1.5, 0x9fe6e0, 0, vc, 0, GLS).material = gm;
    var gz = [-0.74, -0.37, 0, 0.37, 0.74];
    for (j = 0; j < gz.length; j++) {
      var prev = null;
      for (i = 0; i <= 10; i++) {
        var th = PI * i / 10, p = [Math.cos(th) * vr, vc + Math.sin(th) * vr, gz[j]];
        if (prev) St(prev, p, 0.04, WH);
        prev = p;
      }
      B(0.04, 0.95, 0.04, WH, vr, 0.14, gz[j]); B(0.04, 0.95, 0.04, WH, -vr, 0.14, gz[j]);
    }
    for (i = 0; i < 3; i++) St([-0.0, vc + vr, -0.75 + i * 0.75], [0, vc + vr, -0.0 + i * 0.75], 0.03, WH);
    St([0, vc + vr, -0.75], [0, vc + vr, 0.75], 0.04, WH);
    for (i = 0; i < 4; i++) { x = -1.55 + i * 1.03; if (Math.abs(x) < 0.7) x += x < 0 ? -0.75 : 0.75; Cy(0.02, 0.02, 0.2, 5, 0x6a4a2a, x, 0.14, 0.15 * (i % 2 ? 1 : -1)); Sp(0.13, 0x2fa05a, x, 0.4, 0.15 * (i % 2 ? 1 : -1), null, 1.1); }
    Cy(0.02, 0.02, 0.2, 5, 0x6a4a2a, 0, 0.14, 0); Sp(0.17, 0x2fa05a, 0, 0.5, 0, null, 1.3);
    for (j = -1; j <= 1; j += 2) { B(0.2, 0.3, 0.2, 0x3a6fb0, j * 1.9, 0.14, 0.55); Cy(0.0, 0.14, 0.2, 6, 0x9fe6e0, j * 1.9, 0.44, 0.55, GLS).material = gm; B(0.2, 0.3, 0.2, 0x3a6fb0, j * 1.9, 0.14, -0.55); }
    B(1.0, 0.04, 0.5, 0xd9d3c0, 0, 0.0, 0.95);
    for (i = 0; i < 3; i++) B(1.0 - i * 0.1, 0.05, 0.14, 0xd9d3c0, 0, 0.0 + i * 0.04, 0.85 + (2 - i) * 0.1 - 0.0);
    if (lv >= 2) for (i = 0; i < 2; i++) { Cy(0.06, 0.08, 0.2, 8, WH, i ? 1.4 : -1.4, 0.0, 1.0); Sp(0.1, GR, i ? 1.4 : -1.4, 0.3, 1.0); }
    if (L3) { for (i = -1; i <= 1; i += 2) { flag(i * 0.5, 1.6, 0, 0.5, 0x3a6fb0, i); Sp(0.05, GD, i * 1.7, 1.15, 0, { metalness: 0.6 }); lamp(i * 1.5, 0.0, 0.95); } }
  }

  /* ================= 8. grand opera ================= */
  function opera(lv) {
    var i, y, r, n, a, prev, j, s;
    for (i = 0; i < 5; i++) B(2.6 - i * 0.12, 0.08, 0.2, 0xe9e2d0, 0, 0.06 + i * 0.08, 1.05 - i * 0.12);
    for (i = 0; i < 5; i++) B(0.7, 0.012, 0.2, 0xa8202e, 0, 0.14 + i * 0.08, 1.05 - i * 0.12);
    B(3.4, 0.9, 1.6, 0xe9dfc4, 0, 0.46, 0.0);
    B(3.5, 0.08, 1.7, LM, 0, 0.46, 0);
    arcade(0, 0.54, 0.7, 3.0, 0.7, 0.2, 7, 0xf0e6cc, 0.5);
    for (i = 0; i < 8; i++) { Cy(0.05, 0.055, 0.7, 8, WH, -1.5 + i * 3.0 / 7, 0.54, 0.84); B(0.14, 0.05, 0.14, 0xf8f0d8, -1.5 + i * 3.0 / 7, 1.24, 0.84); }
    for (i = 0; i < 7; i++) Cy(0.06, 0.06, 0.02, 12, GD, -1.29 + i * 3.0 / 7, 1.38, 0.74, { metalness: 0.6 }).rotation.x = PI / 2;
    B(3.2, 0.12, 0.3, LM, 0, 1.3, 0.78);
    B(3.4, 0.6, 1.5, 0xe9dfc4, 0, 1.42, -0.05);
    for (i = 0; i < 6; i++) Cy(0.04, 0.045, 0.45, 8, WH, -1.3 + i * 0.52, 1.5, 0.82);
    B(3.4, 0.1, 1.6, LM, 0, 2.02, 0);
    var pd = H.gableRoof(1.6, 0.42, 0.34, 0xf4ead0); pd.position.set(0, 2.12, 0.7); G.add(pd);
    Sp(0.12, GD, 0, 2.4, 0.74, { metalness: 0.6 });
    for (s = -1; s <= 1; s += 2) {
      B(0.7, 0.9, 1.1, 0xe4d9bb, s * 1.3, 2.02, -0.2); B(0.74, 0.07, 1.14, GD, s * 1.3, 2.02 + 0.9, -0.2, { metalness: 0.5 });
      var mr = H.mansardRoof(0.75, 0.3, 1.15, CU); mr.position.set(s * 1.3, 2.97, -0.2); G.add(mr);
      B(0.1, 0.4, 0.04, GD, s * 1.55, 2.04, 0.36, { metalness: 0.5 }); B(0.28, 0.1, 0.05, GD, s * 1.3, 2.62, 0.38, { metalness: 0.5 });
      Sp(0.1, GD, s * 1.3, 3.34, -0.2, { metalness: 0.7 });
    }
    B(1.2, 0.5, 1.2, 0xe9dfc4, 0, 2.12, -0.05);
    Cy(0.58, 0.62, 0.35, 16, 0xe4d9bb, 0, 2.62, -0.05);
    for (i = 0; i < 8; i++) { a = i * PI / 4; B(0.06, 0.2, 0.03, DK, Math.sin(a) * 0.6, 2.7, -0.05 + Math.cos(a) * 0.6).rotation.y = a; }
    r = 0.6; var dm = H.sphere(r, 16, 10, CU, { metalness: 0.3, roughness: 0.55 }); dm.scale.set(1, 0.95, 1); dm.position.set(0, 2.97, -0.05); G.add(dm);
    n = 8;
    for (j = 0; j < n; j++) {
      prev = null;
      for (i = 0; i <= 5; i++) { a = i / 6 * (PI / 2 - 0.05); var q = [Math.sin(j / n * PI * 2) * Math.cos(a) * (r + 0.02), 2.97 + Math.sin(a) * r * 0.95 + 0.0, -0.05 + Math.cos(j / n * PI * 2) * Math.cos(a) * (r + 0.02)]; if (prev) St(prev, q, 0.035, GD, { metalness: 0.5 }); prev = q; }
    }
    Cy(0.1, 0.12, 0.2, 8, 0xe4d9bb, 0, 3.52, -0.05); Co(0.1, 0.18, 8, CU, 0, 3.72, -0.05); Sp(0.05, GD, 0, 3.94, -0.05, { metalness: 0.7 });
    for (s = -1; s <= 1; s += 2) { lamp(s * 1.2, 0.0, 1.45); lamp(s * 0.55, 0.0, 1.5); }
    if (lv >= 2) for (s = -1; s <= 1; s += 2) { B(0.2, 0.1, 0.5, 0xd4cdb8, s * 0.8, 0.06, 1.35); Sp(0.08, GD, s * 1.55, 0.7, 1.0, { metalness: 0.6 }); }
    if (L3) { for (s = -1; s <= 1; s += 2) { B(0.34, 0.04, 0.04, GD, s * 1.3 + s * 0.17, 3.45, -0.2, { metalness: 0.7 }); B(0.34, 0.04, 0.04, GD, s * 1.3 - s * 0.17, 3.52, -0.2, { metalness: 0.7 }); flag(s * 1.6, 2.1, -0.5, 0.7, RD, s); } }
  }

    root.V6_LANDMARK_BUILDERS = {
    stone_aqueduct: wrap(4.7, 1.0, aqueduct),
    tournament_arena: wrap(4.0, 2.7, arena),
    duomo_cathedral: wrap(4.0, 2.4, duomo),
    royal_palace: wrap(4.0, 2.7, palace),
    grand_colosseum: wrap(4.2, 3.6, colosseum),
    iron_spire: wrap(3.6, 3.6, spire),
    crystal_palace: wrap(4.2, 2.1, crystal),
    grand_opera: wrap(3.8, 2.6, opera)
  };
})(typeof window !== 'undefined' ? window : this);
