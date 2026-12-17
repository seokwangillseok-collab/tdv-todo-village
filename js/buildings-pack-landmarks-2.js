/* 투두 빌리지 v7 — Landmarks Pack 2: 12 iconic European monuments (4 Medieval + 4 Renaissance + 4 Modern Europe).
 * window.V6_LANDMARK_BUILDERS_2[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * level 0 = survey site, 1-2 = complete monument, 3 = + gilded finials / flags / lamps. Plinth reaches y=-0.3. */
(function (root) {
  'use strict';
  var PI = Math.PI, T, H, G, A, L3;
  var ST = 0xc8bda2, LM = 0xe7dec6, TV = 0xdacaa4, DK = 0x2a2726, GD = 0xe2b63e, WH = 0xf4f1ea, RD = 0xb52a2e,
    BL = 0x2c5690, TC = 0xc45a3a, GR = 0x508e44, EM = 0x2b8c4e, WD = 0x764f2f, IR = 0x2c3038, SL = 0x455364,
    CU = 0x52a68e, PK = 0xdfb2a8, BR = 0xa9523b, AQ = 0x9ce2dc;
  var GLOW = { emissive: 0xffd584, emissiveIntensity: 0.95, roughness: 0.35 };
  var GOLD = { metalness: 0.65, roughness: 0.3 };
  var GLS = { transparent: true, opacity: 0.46, roughness: 0.12, metalness: 0.25 };
  function P(m, x, y, z) { m.position.set(x, y, z); G.add(m); return m; }
  function B(w, hh, d, c, x, y, z, o) { return P(H.box(w, hh, d, c, o), x, y + hh / 2, z); }
  function Cy(rt, rb, hh, s, c, x, y, z, o) { return P(H.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z); }
  function Co(r, hh, s, c, x, y, z, o) { return P(H.cone(r, hh, s, c, o), x, y + hh / 2, z); }
  function Sp(r, c, x, y, z, o, sy) { var m = P(H.sphere(r, 12, 8, c, o), x, y, z); if (sy) m.scale.y = sy; return m; }
  function Cz(r, len, c, x, y, z, o) { var m = P(H.cyl(r, r, len, 14, c, o), x, y, z); m.rotation.x = PI / 2; return m; }
  function Cx(r, len, c, x, y, z, o) { var m = P(H.cyl(r, r, len, 14, c, o), x, y, z); m.rotation.z = PI / 2; return m; }
  function St(a, b, t, c, o) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], hz = Math.sqrt(dx * dx + dz * dz),
      m = H.box(t, t, Math.sqrt(hz * hz + dy * dy), c, o);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(dx, dz); m.rotation.x = -Math.atan2(dy, hz);
    return P(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  function glow(m) { if (A.glowEmbers) A.glowEmbers.push(m); return m; }
  function spark(x, y, z, r) {
    var m = Sp(r || 0.06, 0xd8f5ff, x, y, z, { emissive: 0x8ee2ff, emissiveIntensity: 1.0, roughness: 0.2 });
    if (A.sparkles) A.sparkles.push(m);
    return m;
  }
  function flag(x, y, z, hh, c, ph) {
    Cy(0.016, 0.018, hh, 6, DK, x, y, z);
    var g = new T.Group(), f = H.box(0.32, 0.16, 0.02, c);
    f.position.set(0.16, 0, 0); g.add(f); g.position.set(x, y + hh - 0.1, z); G.add(g);
    if (A.banners) A.banners.push({ mesh: g, phase: ph || 0 });
    if (L3) Sp(0.035, GD, x, y + hh + 0.03, z, GOLD);
  }
  function lamp(x, y, z) {
    Cy(0.018, 0.024, 0.36, 6, IR, x, y, z);
    glow(Sp(0.055, 0xffdc88, x, y + 0.4, z, GLOW));
  }
  function torch(x, y, z) {
    Cy(0.02, 0.024, 0.24, 6, IR, x, y, z);
    glow(Sp(0.06, 0xff9e38, x, y + 0.28, z, { emissive: 0xff7a20, emissiveIntensity: 1.1, roughness: 0.3 }));
  }
  function plinth(w, d) {
    B(w, 0.3, d, 0x948c7e, 0, -0.3, 0);
    B(w + 0.1, 0.06, d + 0.1, 0xb8b0a0, 0, 0, 0);
  }
  function arcade(x, y, z, len, hh, d, n, wc, ratio, rotY) {
    var g = new T.Group(), w = len / n * (ratio || 0.58), vh = hh * 0.62, i, cx, b, v;
    g.position.set(x, y, z); if (rotY) g.rotation.y = rotY;
    b = H.box(len, hh, d, wc); b.position.y = hh / 2; g.add(b);
    for (i = 0; i < n; i++) {
      cx = -len / 2 + len / n * (i + 0.5);
      v = H.box(w, vh, d + 0.02, DK); v.position.set(cx, vh / 2, 0); g.add(v);
      v = H.cyl(w / 2, w / 2, d + 0.02, 10, DK); v.rotation.x = PI / 2; v.position.set(cx, vh, 0); g.add(v);
    }
    G.add(g); return g;
  }
  function cols(n, x0, x1, y, z, hh, r, c) {
    for (var i = 0; i < n; i++) Cy(r, r * 1.1, hh, 8, c || WH, x0 + (x1 - x0) * i / (n - 1), y, z);
  }
  function merlons(x, y, z, len, n, alongZ, c) {
    var i, step = len / n, p;
    for (i = 0; i < n; i++) {
      p = -len / 2 + step * (i + 0.5);
      if (alongZ) B(0.11, 0.13, step * 0.52, c || ST, x, y, z + p);
      else B(step * 0.52, 0.13, 0.11, c || ST, x + p, y, z);
    }
  }
  function ribbedDome(cx, cy0, cz, prof, hts, ribC, domeC, n, opts) {
    var k, j, y = cy0, rb, rt, hh, len, g, r;
    for (k = 0; k < hts.length; k++) {
      rb = prof[k]; rt = prof[k + 1]; hh = hts[k];
      Cy(rt, rb, hh, n, domeC, cx, y, cz, opts || { flatShading: true });
      len = Math.sqrt(hh * hh + (rb - rt) * (rb - rt));
      for (j = 0; j < n; j++) {
        g = new T.Group(); g.position.set(cx, y + hh / 2, cz); g.rotation.y = j / n * PI * 2;
        r = H.box(0.038, len, 0.038, ribC); r.position.z = (rb + rt) / 2 + 0.01; r.rotation.x = -Math.atan2(rb - rt, hh);
        g.add(r); G.add(g);
      }
      y += hh;
    }
    return y;
  }
  function survey(w, d) {
    var i;
    B(w * 0.52, 0.06, d * 0.52, 0xb59f78, 0, 0, 0);
    for (i = 0; i < 4; i++) {
      Cy(0.02, 0.02, 0.42, 5, WD, (i % 2 ? 1 : -1) * w * 0.3, 0.06, (i < 2 ? 1 : -1) * d * 0.3);
      Sp(0.04, RD, (i % 2 ? 1 : -1) * w * 0.3, 0.5, (i < 2 ? 1 : -1) * d * 0.3);
    }
    B(w * 0.6, 0.02, 0.02, 0xe8dcc0, 0, 0.3, d * 0.3);
    B(w * 0.6, 0.02, 0.02, 0xe8dcc0, 0, 0.3, -d * 0.3);
    B(0.55, 0.32, 0.36, ST, 0, 0.06, 0);
  }
  function wrap(w, d, fn) {
    return function (THREE, h, era, level, anim) {
      T = THREE; H = h; A = anim || {}; L3 = level >= 3; G = new T.Group();
      plinth(w, d);
      if (!(level >= 1)) survey(w, d); else fn(level, era | 0);
      return G;
    };
  }
  /* ================= 1. fortress_citadel (Era 1) ================= */
  function fortressCitadel(lv) {
    var i, s, sx, sz, rf;
    B(3.6, 0.14, 3.4, 0x8e8678, 0, 0.06, 0);
    B(3.2, 0.04, 3.0, 0xb5ab96, 0, 0.2, 0);
    B(3.2, 0.95, 0.22, ST, 0, 0.2, -1.45); merlons(0, 1.15, -1.45, 2.7, 9, false, LM);
    B(0.22, 0.95, 2.9, ST, -1.55, 0.2, 0); merlons(-1.55, 1.15, 0, 2.4, 8, true, LM);
    B(0.22, 0.95, 2.9, ST, 1.55, 0.2, 0); merlons(1.55, 1.15, 0, 2.4, 8, true, LM);
    B(1.1, 0.95, 0.22, ST, -1.0, 0.2, 1.45); B(1.1, 0.95, 0.22, ST, 1.0, 0.2, 1.45);
    merlons(-1.0, 1.15, 1.45, 0.9, 3, false, LM); merlons(1.0, 1.15, 1.45, 0.9, 3, false, LM);
    B(1.05, 1.38, 0.5, 0xbfb498, 0, 0.2, 1.45);
    B(0.5, 0.65, 0.54, DK, 0, 0.2, 1.45); Cz(0.25, 0.54, DK, 0, 0.85, 1.45);
    for (i = -2; i <= 2; i++) B(0.025, 0.62, 0.03, IR, i * 0.09, 0.24, 1.66);
    B(0.48, 0.03, 0.03, IR, 0, 0.55, 1.66);
    B(0.56, 0.05, 0.55, WD, 0, 0.15, 1.85);
    for (s = -1; s <= 1; s += 2) {
      Cy(0.2, 0.22, 1.55, 10, LM, s * 0.5, 0.2, 1.55);
      Co(0.25, 0.55, 10, SL, s * 0.5, 1.75, 1.55, { flatShading: true });
    }
    B(0.18, 0.22, 0.04, RD, 0, 1.18, 1.71); B(0.09, 0.11, 0.05, GD, 0, 1.23, 1.72, GOLD);
    for (i = 0; i < 4; i++) {
      sx = (i % 2 ? 1 : -1) * 1.58; sz = (i < 2 ? 1 : -1) * 1.45;
      Cy(0.36, 0.42, 1.58, 12, ST, sx, 0.2, sz);
      Cy(0.42, 0.36, 0.14, 12, LM, sx, 1.72, sz);
      Cy(0.42, 0.42, 0.14, 12, ST, sx, 1.86, sz);
      Co(0.46, 0.85, 12, SL, sx, 2.0, sz, { flatShading: true });
      flag(sx, 2.82, sz, 0.62, i % 2 ? RD : BL, i * 0.9);
    }
    B(1.5, 2.55, 1.45, LM, 0, 0.2, -0.1);
    for (s = -1; s <= 1; s += 2) {
      B(0.2, 2.2, 0.22, ST, s * 0.72, 0.2, 0.62); B(0.2, 2.2, 0.22, ST, s * 0.72, 0.2, -0.82);
      B(0.16, 0.38, 0.04, 0xffd584, s * 0.35, 1.55, 0.64, GLOW);
      B(0.16, 0.38, 0.04, 0xffd584, s * 0.35, 2.05, 0.64, GLOW);
    }
    B(1.66, 0.14, 1.6, ST, 0, 2.72, -0.1);
    merlons(0, 2.86, 0.64, 1.5, 5, false, LM); merlons(0, 2.86, -0.84, 1.5, 5, false, LM);
    merlons(-0.77, 2.86, -0.1, 1.4, 5, true, LM); merlons(0.77, 2.86, -0.1, 1.4, 5, true, LM);
    rf = H.gableRoof(1.42, 0.82, 1.38, SL); rf.position.set(0, 2.86, -0.1); G.add(rf);
    for (i = 0; i < 4; i++) {
      sx = (i % 2 ? 1 : -1) * 0.72; sz = -0.1 + (i < 2 ? 1 : -1) * 0.68;
      Cy(0.17, 0.18, 0.72, 8, LM, sx, 2.75, sz);
      Co(0.22, 0.55, 8, SL, sx, 3.47, sz, { flatShading: true });
    }
    flag(0, 3.66, -0.1, 0.9, RD, 0.2);
    if (lv >= 2) {
      torch(-0.42, 0.2, 1.78); torch(0.42, 0.2, 1.78);
      Cy(0.22, 0.24, 0.25, 8, ST, -0.95, 0.2, 0.65);
    }
    if (L3) {
      Sp(0.08, GD, 0, 4.62, -0.1, GOLD);
      lamp(-1.1, 0.2, 1.75); lamp(1.1, 0.2, 1.75);
      flag(0, 1.58, 1.45, 0.55, GD, 1.4);
    }
  }
  /* ================= 2. great_windmill_keep (Era 1) ================= */
  function greatWindmillKeep(lv) {
    var i, s, a, sails, arm, slat, rf;
    Cy(0.86, 0.96, 0.55, 12, ST, 0, 0.06, -0.1);
    Cy(0.72, 0.86, 1.15, 12, LM, 0, 0.61, -0.1);
    Cy(0.58, 0.72, 0.82, 12, 0xf0e8d2, 0, 1.76, -0.1);
    Cy(0.98, 0.98, 0.07, 12, WD, 0, 1.38, -0.1);
    for (i = 0; i < 12; i++) {
      a = i * PI / 6;
      Cy(0.025, 0.025, 0.24, 5, WD, Math.cos(a) * 0.92, 1.45, -0.1 + Math.sin(a) * 0.92);
      St([Math.cos(a) * 0.78, 1.1, -0.1 + Math.sin(a) * 0.78], [Math.cos(a) * 0.95, 1.4, -0.1 + Math.sin(a) * 0.95], 0.03, WD);
    }
    Co(0.68, 0.78, 12, SL, 0, 2.58, -0.1, { flatShading: true });
    St([0, 2.68, -0.62], [0, 0.35, -1.35], 0.055, WD);
    St([-0.26, 1.65, -0.82], [0, 0.8, -1.15], 0.035, WD);
    St([0.26, 1.65, -0.82], [0, 0.8, -1.15], 0.035, WD);
    H.addWindow(G, 0, 1.0, 0.72, 0, 0.24, 0.3, WD, null);
    B(0.32, 0.52, 0.14, WD, 0, 0.06, 0.82);
    Cz(0.12, 0.32, WD, 0, 2.48, 0.52);
    sails = new T.Group();
    sails.position.set(0, 2.48, 0.68);
    sails.add(H.cyl(0.14, 0.14, 0.14, 10, IR));
    sails.children[0].rotation.x = PI / 2;
    for (i = 0; i < 4; i++) {
      arm = new T.Group(); arm.rotation.z = i * PI / 2 + PI / 4;
      var spar = H.box(0.065, 1.68, 0.055, WD); spar.position.y = 0.84; arm.add(spar);
      var sail = H.box(0.36, 1.24, 0.02, 0xf3ead4); sail.position.set(0.2, 0.98, 0.02); arm.add(sail);
      for (s = 0; s < 6; s++) {
        slat = H.box(0.4, 0.026, 0.032, WD); slat.position.set(0.2, 0.44 + s * 0.22, 0.03); arm.add(slat);
      }
      sails.add(arm);
    }
    G.add(sails);
    if (A.spinners) A.spinners.push({ mesh: sails, axis: 'z', speed: 0.55 });
    for (s = -1; s <= 1; s += 2) {
      B(1.12, 0.72, 1.25, ST, s * 1.28, 0.06, -0.15);
      B(1.16, 0.58, 1.28, LM, s * 1.28, 0.78, -0.15);
      var ht = new T.Group(); ht.position.set(s * 1.28, 0, -0.15);
      H.addHalfTimber(ht, 1.16, 0.58, 1.28, 0.78, WD); G.add(ht);
      rf = H.gableRoof(1.28, 0.58, 1.38, TC); rf.position.set(s * 1.28, 1.36, -0.15); G.add(rf);
      B(0.42, 0.48, 0.06, DK, s * 1.28, 0.06, 0.49); Cz(0.21, 0.06, DK, s * 1.28, 0.54, 0.49);
      H.addWindow(G, s * 1.28, 1.05, 0.5, 0, 0.24, 0.26, 0x5c3a22, null);
    }
    B(2.8, 0.03, 0.95, 0xd8c89c, 0, 0.06, 0.95);
    for (i = 0; i < 4; i++) Sp(0.11, 0xcab27c, -0.85 + i * 0.22, 0.16, 0.92 + (i % 2) * 0.14, null, 0.85);
    Cy(0.1, 0.11, 0.24, 8, WD, 0.85, 0.06, 0.95); Cy(0.1, 0.11, 0.24, 8, WD, 1.08, 0.06, 0.88);
    B(1.1, 0.24, 0.1, ST, -1.25, 0.06, 1.38); B(1.1, 0.24, 0.1, ST, 1.25, 0.06, 1.38);
    if (lv >= 2) {
      H.addDormer(G, -1.28, 1.56, 0.42, 0, LM, TC);
      H.addDormer(G, 1.28, 1.56, 0.42, 0, LM, TC);
    }
    if (L3) {
      Cy(0.015, 0.015, 0.32, 5, GD, 0, 3.36, -0.1, GOLD);
      Sp(0.06, GD, 0, 3.68, -0.1, GOLD);
      flag(-1.28, 1.94, -0.15, 0.55, RD, 0.4);
      flag(1.28, 1.94, -0.15, 0.55, GD, 1.3);
      lamp(-0.6, 0.06, 1.38); lamp(0.6, 0.06, 1.38);
    }
  }
  /* ================= 3. pilgrim_basilica (Era 1) ================= */
  function pilgrimBasilica(lv) {
    var i, s, a, rf;
    B(1.36, 1.55, 2.85, LM, 0, 0.06, -0.05);
    B(2.15, 0.86, 2.2, ST, 0, 0.06, -0.05);
    rf = H.gableRoof(1.48, 0.72, 2.95, SL); rf.position.set(0, 1.61, -0.05); G.add(rf);
    B(2.75, 1.42, 0.86, LM, 0, 0.06, -0.25);
    rf = H.gableRoof(0.96, 0.58, 2.82, SL); rf.position.set(0, 1.48, -0.25); rf.rotation.y = PI / 2; G.add(rf);
    for (s = -1; s <= 1; s += 2) {
      for (i = 0; i < 4; i++) {
        var bz = -0.95 + i * 0.65;
        B(0.14, 1.12, 0.14, ST, s * 1.14, 0.06, bz);
        St([s * 1.12, 1.05, bz], [s * 0.68, 1.45, bz], 0.06, LM);
        B(0.12, 0.34, 0.04, 0x7296b8, s * 0.69, 1.05, bz);
      }
    }
    Cy(0.66, 0.68, 1.28, 12, LM, 0, 0.06, -1.42);
    Co(0.7, 0.55, 12, SL, 0, 1.34, -1.42, { flatShading: true });
    for (i = -1; i <= 1; i++) {
      a = PI + i * 0.65;
      Cy(0.24, 0.25, 0.72, 8, ST, Math.sin(a) * 0.72, 0.06, -1.42 + Math.cos(a) * 0.72);
      Co(0.27, 0.3, 8, SL, Math.sin(a) * 0.72, 0.78, -1.42 + Math.cos(a) * 0.72);
    }
    B(2.26, 1.95, 0.36, 0xeae2cc, 0, 0.06, 1.42);
    for (i = -1; i <= 1; i++) {
      var pw = i === 0 ? 0.48 : 0.32, ph = i === 0 ? 0.62 : 0.46;
      B(pw + 0.14, ph + 0.18, 0.12, ST, i * 0.72, 0.06, 1.6);
      B(pw, ph, 0.16, DK, i * 0.72, 0.06, 1.62);
      Cz(pw / 2, 0.16, DK, i * 0.72, 0.06 + ph, 1.62);
    }
    Cz(0.36, 0.08, ST, 0, 1.45, 1.61);
    glow(Cz(0.3, 0.1, 0xff9e54, 0, 1.45, 1.63, { emissive: 0xe85a30, emissiveIntensity: 0.95, roughness: 0.25 }));
    Cz(0.16, 0.12, 0x4a82d8, 0, 1.45, 1.64, { emissive: 0x3468c8, emissiveIntensity: 0.85 });
    for (i = 0; i < 8; i++) {
      a = i * PI / 4;
      St([0, 1.45, 1.68], [Math.cos(a) * 0.3, 1.45 + Math.sin(a) * 0.3, 1.68], 0.022, LM);
    }
    for (s = -1; s <= 1; s += 2) {
      B(0.68, 2.85, 0.68, LM, s * 0.92, 0.06, 1.36);
      B(0.74, 0.08, 0.74, ST, s * 0.92, 1.75, 1.36);
      B(0.74, 0.08, 0.74, ST, s * 0.92, 2.88, 1.36);
      B(0.18, 0.56, 0.72, DK, s * 0.92, 2.15, 1.36);
      B(0.72, 0.56, 0.18, DK, s * 0.92, 2.15, 1.36);
      Co(0.42, 1.22, 8, SL, s * 0.92, 2.96, 1.36, { flatShading: true });
      Cy(0.016, 0.016, 0.24, 4, GD, s * 0.92, 4.16, 1.36, GOLD);
      B(0.12, 0.02, 0.02, GD, s * 0.92, 4.3, 1.36, GOLD);
    }
    Cy(0.5, 0.54, 1.15, 8, LM, 0, 1.95, -0.25);
    for (i = 0; i < 8; i++) {
      a = i * PI / 4;
      B(0.12, 0.42, 0.05, 0xffd584, Math.sin(a) * 0.52, 2.3, -0.25 + Math.cos(a) * 0.52, GLOW).rotation.y = a;
    }
    Co(0.55, 0.95, 8, SL, 0, 3.1, -0.25, { flatShading: true });
    Cy(0.018, 0.018, 0.3, 4, GD, 0, 4.02, -0.25, GOLD);
    B(0.16, 0.024, 0.024, GD, 0, 4.2, -0.25, GOLD);
    if (lv >= 2) {
      for (i = 0; i < 3; i++) B(2.2 - i * 0.16, 0.05, 0.16, ST, 0, 0.06 + i * 0.04, 1.92 - i * 0.12);
    }
    if (L3) {
      flag(-0.92, 2.96, 1.72, 0.55, BL, 0.3); flag(0.92, 2.96, 1.72, 0.55, GD, 1.1);
      lamp(-0.95, 0.06, 1.98); lamp(0.95, 0.06, 1.98);
    }
  }
  /* ================= 4. round_table_hall (Era 1) ================= */
  function roundTableHall(lv) {
    var i, s, a, rf, shCols = [RD, BL, GD, EM];
    Cy(1.18, 1.24, 0.55, 12, ST, 0, 0.06, -0.45);
    Cy(1.14, 1.18, 1.05, 12, LM, 0, 0.61, -0.45);
    Cy(1.24, 1.2, 0.1, 12, WD, 0, 1.62, -0.45);
    Co(1.32, 1.35, 12, SL, 0, 1.72, -0.45, { flatShading: true });
    Cy(0.32, 0.34, 0.42, 8, WD, 0, 2.88, -0.45);
    Co(0.38, 0.45, 8, SL, 0, 3.3, -0.45, { flatShading: true });
    B(1.75, 0.52, 1.6, ST, 0, 0.06, 0.55);
    B(1.72, 0.96, 1.56, LM, 0, 0.58, 0.55);
    var htg = new T.Group(); htg.position.set(0, 0, 0.55);
    H.addHalfTimber(htg, 1.72, 0.96, 1.56, 0.58, WD); G.add(htg);
    rf = H.gableRoof(1.92, 0.92, 1.72, SL); rf.position.set(0, 1.54, 0.55); G.add(rf);
    B(0.84, 0.92, 0.44, ST, 0, 0.06, 1.45);
    B(0.42, 0.64, 0.48, DK, 0, 0.06, 1.45); Cz(0.21, 0.48, DK, 0, 0.7, 1.45);
    rf = H.gableRoof(0.96, 0.42, 0.52, SL); rf.position.set(0, 0.98, 1.45); G.add(rf);
    for (i = 0; i < 12; i++) {
      a = i * PI / 6;
      if (Math.cos(a) > 0.75) continue;
      var rx = Math.sin(a) * 1.19, rz = -0.45 + Math.cos(a) * 1.19;
      B(0.06, 1.08, 0.06, WD, rx, 0.6, rz).rotation.y = a;
      var sh = B(0.22, 0.28, 0.04, shCols[i % 4], Math.sin(a + PI / 12) * 1.18, 0.98, -0.45 + Math.cos(a + PI / 12) * 1.18);
      sh.rotation.y = a + PI / 12;
      B(0.14, 0.34, 0.04, 0xffd584, Math.sin(a + PI / 12) * 1.17, 0.62, -0.45 + Math.cos(a + PI / 12) * 1.17, GLOW).rotation.y = a + PI / 12;
    }
    B(0.26, 0.32, 0.05, RD, 0, 1.62, 1.42); B(0.12, 0.16, 0.06, GD, 0, 1.68, 1.43, GOLD);
    for (s = -1; s <= 1; s += 2) {
      torch(s * 0.56, 0.06, 1.62);
      torch(s * 1.25, 0.06, 0.65);
      H.addWindow(G, s * 0.87, 1.02, 0.62, s * PI / 2, 0.24, 0.32, WD, null);
      H.addDormer(G, s * 0.58, 1.82, 0.55, s * PI / 2, LM, SL);
    }
    H.addChimney(G, -1.05, 1.25, -0.95, 0.95, ST, A);
    flag(0, 3.74, -0.45, 0.72, RD, 0.1);
    flag(-0.88, 1.54, 1.35, 0.65, BL, 0.8);
    flag(0.88, 1.54, 1.35, 0.65, GD, 1.6);
    if (lv >= 2) {
      B(1.1, 0.05, 0.4, ST, 0, 0.06, 1.78);
      for (s = -1; s <= 1; s += 2) flag(s * 1.42, 0.06, 1.35, 1.05, s > 0 ? RD : BL, s + 2);
    }
    if (L3) {
      Sp(0.08, GD, 0, 4.5, -0.45, GOLD);
      lamp(-0.85, 0.06, 1.75); lamp(0.85, 0.06, 1.75);
    }
  }
  /* ================= 5. venice_doge_palace (Era 2) ================= */
  function veniceDogePalace(lv) {
    var i, j, s, x, z;
    B(3.7, 0.08, 2.6, 0xeae5da, 0, 0.06, 0);
    B(3.3, 0.78, 2.2, 0x3b3532, 0, 0.14, 0);
    cols(11, -1.78, 1.78, 0.14, 1.22, 0.62, 0.048, WH);
    cols(11, -1.78, 1.78, 0.14, -1.22, 0.62, 0.048, WH);
    for (i = 0; i < 7; i++) {
      z = -1.18 + i * 2.36 / 6;
      Cy(0.048, 0.054, 0.62, 8, WH, -1.78, 0.14, z);
      Cy(0.048, 0.054, 0.62, 8, WH, 1.78, 0.14, z);
    }
    B(3.66, 0.14, 2.54, WH, 0, 0.76, 0);
    B(3.38, 0.6, 2.26, 0x453e3a, 0, 0.9, 0);
    cols(19, -1.78, 1.78, 0.9, 1.22, 0.48, 0.028, WH);
    for (i = 0; i < 11; i++) {
      z = -1.2 + i * 2.4 / 10;
      Cy(0.028, 0.032, 0.48, 6, WH, -1.78, 0.9, z);
      Cy(0.028, 0.032, 0.48, 6, WH, 1.78, 0.9, z);
    }
    B(3.68, 0.12, 2.56, WH, 0, 1.38, 0);
    B(3.62, 1.18, 2.48, PK, 0, 1.5, 0);
    for (i = 0; i < 10; i++) {
      x = -1.58 + i * 0.35;
      for (j = 0; j < 3; j++) {
        var dm = H.box(0.16, 0.16, 0.03, j % 2 ? WH : 0xf4dcd4);
        dm.rotation.z = PI / 4; dm.position.set(x, 1.74 + j * 0.34, 1.25); G.add(dm);
        var dm2 = H.box(0.16, 0.16, 0.03, j % 2 ? WH : 0xf4dcd4);
        dm2.rotation.z = PI / 4; dm2.position.set(x, 1.74 + j * 0.34, -1.25); G.add(dm2);
      }
    }
    for (i = -3; i <= 3; i++) {
      if (i === 0) continue;
      B(0.24, 0.52, 0.05, 0x3b4858, i * 0.48, 1.76, 1.25);
      B(0.28, 0.05, 0.07, WH, i * 0.48, 1.73, 1.25);
    }
    B(0.56, 0.84, 0.18, WH, 0, 1.52, 1.28);
    B(0.32, 0.56, 0.2, 0x3b4858, 0, 1.62, 1.3);
    Co(0.32, 0.48, 4, WH, 0, 2.36, 1.28).rotation.y = PI / 4;
    Sp(0.06, GD, 0, 2.88, 1.28, GOLD);
    B(3.72, 0.1, 2.58, WH, 0, 2.68, 0);
    for (i = 0; i < 15; i++) {
      x = -1.72 + i * 3.44 / 14;
      B(0.1, i % 2 ? 0.24 : 0.15, 0.06, WH, x, 2.78, 1.26);
      B(0.1, i % 2 ? 0.24 : 0.15, 0.06, WH, x, 2.78, -1.26);
    }
    for (i = 0; i < 10; i++) {
      z = -1.14 + i * 2.28 / 9;
      B(0.06, i % 2 ? 0.24 : 0.15, 0.1, WH, -1.82, 2.78, z);
      B(0.06, i % 2 ? 0.24 : 0.15, 0.1, WH, 1.82, 2.78, z);
    }
    B(3.2, 0.18, 2.05, 0x6b7e78, 0, 2.78, 0);
    for (s = -1; s <= 1; s += 2) {
      Cy(0.18, 0.2, 0.35, 8, WH, s * 1.15, 2.94, 0);
      Sp(0.2, CU, s * 1.15, 3.3, 0, null, 0.9);
      Cy(0.015, 0.015, 0.28, 4, GD, s * 1.15, 3.48, 0, GOLD);
    }
    if (lv >= 2) {
      for (s = -1; s <= 1; s += 2) {
        Cy(0.06, 0.07, 0.95, 8, WH, s * 1.55, 0.06, 1.46);
        Sp(0.07, GD, s * 1.55, 1.05, 1.46, GOLD);
      }
    }
    if (L3) {
      flag(-1.78, 2.78, 1.22, 0.7, RD, 0.2); flag(1.78, 2.78, 1.22, 0.7, GD, 1.0);
      lamp(-0.8, 0.06, 1.48); lamp(0.8, 0.06, 1.48);
    }
  }
  /* ================= 6. renaissance_bridge_plaza (Era 2) ================= */
  function renaissanceBridgePlaza(lv) {
    var i, s, bx, rf, shopCols = [0xebc488, 0xe8a878, 0xf2dfc0, 0xdca06e];
    B(3.6, 0.05, 2.4, 0x3ea4c8, 0, 0.06, 0, { emissive: 0x1e6e94, emissiveIntensity: 0.45, roughness: 0.15 });
    B(0.55, 0.78, 2.4, ST, -1.92, 0.06, 0); B(0.55, 0.78, 2.4, ST, 1.92, 0.06, 0);
    for (i = 0; i < 2; i++) {
      bx = -0.62 + i * 1.24;
      B(0.32, 0.78, 1.7, ST, bx, 0.06, 0);
      Co(0.22, 0.55, 4, ST, bx, 0.06, 0.92).rotation.y = PI / 4;
      Co(0.22, 0.55, 4, ST, bx, 0.06, -0.92).rotation.y = PI / 4;
    }
    for (i = -1; i <= 1; i++) {
      bx = i * 1.24;
      B(1.06, 0.26, 1.62, TV, bx, 0.58, 0);
      Cz(0.46, 1.64, 0x263442, bx, 0.24, 0);
      glow(Sp(0.06, 0xffd27a, bx, 0.66, 0.84, GLOW));
      glow(Sp(0.06, 0xffd27a, bx, 0.66, -0.84, GLOW));
    }
    B(4.3, 0.12, 1.66, LM, 0, 0.84, 0);
    var sxPos = [-1.52, -0.88, 0.88, 1.52];
    for (i = 0; i < sxPos.length; i++) {
      bx = sxPos[i];
      for (s = -1; s <= 1; s += 2) {
        var hh = 0.68 + (i % 2) * 0.16;
        B(0.58, hh, 0.62, shopCols[(i + (s > 0 ? 1 : 0)) % 4], bx, 0.96, s * 0.78);
        rf = H.gableRoof(0.66, 0.34, 0.7, TC); rf.position.set(bx, 0.96 + hh, s * 0.78); rf.rotation.y = PI / 2; G.add(rf);
        St([bx - 0.18, 0.72, s * 0.78], [bx - 0.18, 0.98, s * 1.06], 0.04, WD);
        St([bx + 0.18, 0.72, s * 0.78], [bx + 0.18, 0.98, s * 1.06], 0.04, WD);
        H.addWindow(G, bx, 1.26, s * 1.1, s > 0 ? 0 : PI, 0.2, 0.24, 0x4c6848, null);
      }
    }
    arcade(0, 0.96, 0.78, 1.05, 0.68, 0.16, 3, LM, 0.62);
    B(1.12, 0.08, 0.22, TV, 0, 1.64, 0.78);
    B(3.9, 0.56, 0.48, 0xf0dfbc, 0, 1.68, -0.78);
    for (i = -4; i <= 4; i++) B(0.14, 0.18, 0.04, 0x3b4858, i * 0.42, 1.88, -1.03);
    rf = H.gableRoof(0.6, 0.28, 3.98, TC); rf.position.set(0, 2.24, -0.78); rf.rotation.y = PI / 2; G.add(rf);
    if (lv >= 2) {
      spark(0, 0.14, 1.05, 0.06); spark(-1.24, 0.14, 1.05, 0.05);
      B(0.32, 0.22, 0.18, WD, 0, 0.96, 0.35);
    }
    if (L3) {
      flag(0, 2.52, -0.78, 0.62, RD, 0.3);
      flag(-1.52, 1.98, 0.78, 0.52, GD, 1.1);
      lamp(-1.92, 0.84, 0.9); lamp(1.92, 0.84, 0.9);
    }
  }
  /* ================= 7. medici_botanical_villa (Era 2) ================= */
  function mediciBotanicalVilla(lv) {
    var i, s, rf;
    B(3.9, 0.32, 1.75, TV, 0, 0.06, -0.85);
    B(3.96, 0.06, 1.8, WH, 0, 0.38, -0.85);
    for (i = 0; i < 4; i++) B(0.95, 0.08, 0.16, LM, 0, 0.06 + i * 0.08, 0.38 - i * 0.11);
    B(1.95, 1.24, 1.18, 0xf2e3c2, 0, 0.44, -0.92);
    arcade(0, 0.44, -0.34, 1.3, 0.58, 0.18, 3, LM, 0.6);
    for (i = -2; i <= 2; i++) H.addWindow(G, i * 0.36, 1.32, -0.32, 0, 0.2, 0.28, 0x486e46, null);
    B(2.12, 0.08, 1.32, TV, 0, 1.68, -0.92);
    rf = H.mansardRoof(2.16, 0.48, 1.36, TC); rf.position.set(0, 1.76, -0.92); G.add(rf);
    B(0.68, 0.42, 0.62, 0xf6ebd2, 0, 2.24, -0.92);
    B(0.18, 0.26, 0.64, DK, 0, 2.32, -0.92);
    rf = H.mansardRoof(0.78, 0.26, 0.72, TC); rf.position.set(0, 2.66, -0.92); G.add(rf);
    for (s = -1; s <= 1; s += 2) {
      B(0.92, 0.92, 0.96, 0xede0be, s * 1.4, 0.44, -0.78);
      arcade(s * 1.4, 0.44, -0.31, 0.76, 0.54, 0.14, 2, LM, 0.58);
      rf = H.mansardRoof(1.02, 0.36, 1.08, TC); rf.position.set(s * 1.4, 1.36, -0.78); G.add(rf);
    }
    B(3.7, 0.03, 1.65, 0xd9cba0, 0, 0.06, 0.88);
    for (s = -1; s <= 1; s += 2) {
      B(1.18, 0.12, 1.15, GR, s * 1.12, 0.08, 0.92);
      B(0.92, 0.15, 0.88, 0x3b7838, s * 1.12, 0.08, 0.92);
      B(0.55, 0.16, 0.52, 0xd8b884, s * 1.12, 0.09, 0.92);
      for (i = 0; i < 3; i++) {
        var cz = 0.25 + i * 0.62, cx = s * 1.76;
        Cy(0.03, 0.04, 0.24, 6, WD, cx, 0.06, cz);
        Co(0.14, 0.76, 7, 0x265a2e, cx, 0.26, cz, { flatShading: true });
      }
    }
    Cy(0.46, 0.5, 0.14, 14, WH, 0, 0.06, 0.98);
    Cy(0.4, 0.4, 0.04, 14, 0x56c0ea, 0, 0.17, 0.98, { emissive: 0x2b8ec4, emissiveIntensity: 0.45 });
    Cy(0.07, 0.11, 0.38, 8, WH, 0, 0.18, 0.98);
    Cy(0.24, 0.14, 0.07, 12, WH, 0, 0.54, 0.98);
    spark(0, 0.74, 0.98, 0.08);
    spark(-0.16, 0.58, 0.98, 0.05);
    spark(0.16, 0.58, 0.98, 0.05);
    if (lv >= 2) {
      for (s = -1; s <= 1; s += 2) {
        Cy(0.09, 0.07, 0.14, 8, TC, s * 0.62, 0.06, 1.56);
        Sp(0.1, EM, s * 0.62, 0.24, 1.56);
      }
    }
    if (L3) {
      Sp(0.07, GD, 0, 2.98, -0.92, GOLD);
      flag(-1.4, 1.72, -0.78, 0.55, RD, 0.3); flag(1.4, 1.72, -0.78, 0.55, GD, 1.2);
      lamp(-0.56, 0.06, 1.62); lamp(0.56, 0.06, 1.62);
    }
  }
  /* ================= 8. grand_bell_campanile (Era 2) ================= */
  function grandBellCampanile(lv) {
    var i, s, a;
    B(2.9, 0.1, 2.9, 0xeae5d8, 0, 0.06, 0);
    B(1.36, 0.18, 1.36, WH, 0, 0.16, 0);
    B(1.24, 0.64, 0.54, WH, 0, 0.16, 0.84);
    arcade(0, 0.16, 1.06, 1.06, 0.54, 0.12, 3, 0xf2ece0, 0.58);
    cols(4, -0.52, 0.52, 0.16, 1.14, 0.52, 0.035, PK);
    B(1.32, 0.1, 0.62, WH, 0, 0.8, 0.84);
    for (i = -2; i <= 2; i++) Sp(0.045, GD, i * 0.24, 0.94, 1.12, GOLD);
    B(0.96, 3.4, 0.96, BR, 0, 0.34, 0);
    for (s = -1; s <= 1; s += 2) {
      for (i = -2; i <= 2; i++) {
        B(0.055, 3.36, 0.05, 0x94432e, i * 0.21, 0.36, s * 0.49);
        B(0.05, 3.36, 0.055, 0x94432e, s * 0.49, 0.36, i * 0.21);
      }
    }
    B(1.06, 0.1, 1.06, WH, 0, 3.72, 0);
    B(0.98, 0.12, 0.98, WH, 0, 3.82, 0);
    for (i = 0; i < 4; i++) {
      var sx = (i % 2 ? 1 : -1) * 0.44, sz = (i < 2 ? 1 : -1) * 0.44;
      B(0.14, 0.82, 0.14, WH, sx, 3.84, sz);
    }
    for (s = -1; s <= 1; s += 2) {
      for (i = -1; i <= 1; i += 2) {
        Cy(0.036, 0.04, 0.72, 8, WH, i * 0.16, 3.92, s * 0.45);
        Cy(0.036, 0.04, 0.72, 8, WH, s * 0.45, 3.92, i * 0.16);
      }
    }
    for (i = -1; i <= 1; i++) {
      Cy(0.06, 0.12, 0.22, 8, 0x8a6c34, i * 0.22, 4.18, 0, { metalness: 0.6, roughness: 0.35 });
    }
    B(1.12, 0.12, 1.12, WH, 0, 4.64, 0);
    B(0.98, 0.4, 0.98, LM, 0, 4.76, 0);
    for (s = -1; s <= 1; s += 2) {
      B(0.28, 0.2, 0.04, GD, 0, 4.86, s * 0.5, GOLD);
      B(0.04, 0.2, 0.28, GD, s * 0.5, 4.86, 0, GOLD);
    }
    B(1.08, 0.08, 1.08, WH, 0, 5.14, 0);
    Co(0.72, 0.84, 4, 0xd8a83c, 0, 5.22, 0, { metalness: 0.55, roughness: 0.32, flatShading: true }).rotation.y = PI / 4;
    Sp(0.065, GD, 0, 6.08, 0, GOLD);
    Cy(0.032, 0.042, 0.18, 6, GD, 0, 6.12, 0, GOLD);
    B(0.24, 0.07, 0.025, GD, 0, 6.22, 0, GOLD);
    spark(0, 6.32, 0, 0.06);
    if (lv >= 2) {
      for (i = -1; i <= 1; i++) {
        Cy(0.05, 0.07, 0.18, 8, 0x8a6c34, i * 0.85, 0.16, 1.38);
        flag(i * 0.85, 0.34, 1.38, 1.15, i === 0 ? RD : GD, i + 1);
      }
    }
    if (L3) {
      for (i = 0; i < 4; i++) {
        a = i * PI / 2 + PI / 4;
        lamp(Math.cos(a) * 1.48, 0.06, Math.sin(a) * 1.48);
      }
    }
  }
  /* ================= 9. grand_central_terminus (Era 3) ================= */
  function grandCentralTerminus(lv) {
    var i, j, s, prev, th, p, rf;
    var gm = H.mat(AQ, GLS);
    B(3.9, 1.18, 0.92, LM, 0, 0.06, 1.16);
    arcade(0, 0.06, 1.6, 2.35, 0.84, 0.14, 5, 0xf2ead6, 0.56);
    B(3.98, 0.1, 1.0, TV, 0, 1.24, 1.16);
    for (s = -1; s <= 1; s += 2) {
      B(0.84, 1.38, 1.04, 0xeee4ca, s * 1.56, 0.06, 1.16);
      rf = H.mansardRoof(0.92, 0.56, 1.12, SL); rf.position.set(s * 1.56, 1.44, 1.16); G.add(rf);
      H.addWindow(G, s * 1.56, 0.98, 1.69, 0, 0.26, 0.34, null, null);
    }
    B(1.08, 0.72, 0.34, 0xf4ecd8, 0, 1.34, 1.48);
    rf = H.gableRoof(1.18, 0.44, 0.4, SL); rf.position.set(0, 2.06, 1.48); G.add(rf);
    Cz(0.32, 0.08, GD, 0, 1.78, 1.65, GOLD);
    Cz(0.27, 0.1, 0xfff8e6, 0, 1.78, 1.66, { emissive: 0xffe4a0, emissiveIntensity: 0.7 });
    var minP = new T.Group(), hrP = new T.Group();
    minP.position.set(0, 1.78, 1.72); hrP.position.set(0, 1.78, 1.73);
    var mh = H.box(0.024, 0.21, 0.015, DK); mh.position.y = 0.095; minP.add(mh);
    var hh = H.box(0.032, 0.14, 0.015, DK); hh.position.y = 0.06; hrP.add(hh);
    G.add(minP); G.add(hrP);
    if (A.clockHands) A.clockHands.push({ minute: minP, hour: hrP, speed: 0.45 });
    for (s = -1; s <= 1; s += 2) {
      var sx = s * 0.94, r = 0.84, cy = 0.78;
      B(1.66, 0.72, 2.28, AQ, sx, 0.06, -0.45, GLS).material = gm;
      Cz(r, 2.28, AQ, sx, cy, -0.45, GLS).material = gm;
      for (j = 0; j < 5; j++) {
        var gz = -1.56 + j * 0.55;
        prev = null;
        for (i = 0; i <= 8; i++) {
          th = PI * i / 8; p = [sx + Math.cos(th) * r, cy + Math.sin(th) * r, gz];
          if (prev) St(prev, p, 0.035, IR);
          prev = p;
        }
        B(0.04, 0.72, 0.04, IR, sx - r, 0.06, gz); B(0.04, 0.72, 0.04, IR, sx + r, 0.06, gz);
      }
      St([sx, cy + r, -1.58], [sx, cy + r, 0.68], 0.04, IR);
    }
    B(0.45, 0.16, 2.45, ST, 0, 0.06, -0.5);
    B(0.32, 0.16, 2.45, ST, -1.7, 0.06, -0.5);
    B(0.32, 0.16, 2.45, ST, 1.7, 0.06, -0.5);
    for (s = -1; s <= 1; s += 2) {
      B(0.03, 0.03, 2.5, IR, s * 0.94 - 0.18, 0.07, -0.55);
      B(0.03, 0.03, 2.5, IR, s * 0.94 + 0.18, 0.07, -0.55);
    }
    var lx = 0.94, lz = -1.18;
    B(0.38, 0.1, 1.05, IR, lx, 0.14, lz);
    Cz(0.16, 0.68, 0x1f4e3d, lx, 0.36, lz - 0.1);
    B(0.36, 0.34, 0.34, 0x1f4e3d, lx, 0.24, lz + 0.34);
    B(0.4, 0.04, 0.38, IR, lx, 0.58, lz + 0.34);
    Cy(0.055, 0.045, 0.26, 8, IR, lx, 0.48, lz - 0.34);
    Cy(0.065, 0.065, 0.1, 8, GD, lx, 0.5, lz - 0.06, GOLD);
    for (i = 0; i < 3; i++) {
      Cx(0.08, 0.42, RD, lx, 0.14, lz - 0.32 + i * 0.3);
    }
    if (A.chimneys) A.chimneys.push({ x: lx, y: 0.78, z: lz - 0.34 });
    if (lv >= 2) {
      B(1.5, 0.04, 0.42, AQ, 0, 0.88, 1.78, GLS).material = gm;
      St([-0.65, 0.88, 1.92], [-0.65, 0.06, 1.92], 0.03, IR);
      St([0.65, 0.88, 1.92], [0.65, 0.06, 1.92], 0.03, IR);
    }
    if (L3) {
      Sp(0.07, GD, 0, 2.56, 1.48, GOLD);
      flag(-1.56, 2.0, 1.16, 0.65, BL, 0.2); flag(1.56, 2.0, 1.16, 0.65, RD, 1.1);
      lamp(-1.2, 0.06, 1.82); lamp(1.2, 0.06, 1.82);
    }
  }
  /* ================= 10. national_pantheon (Era 3) ================= */
  function nationalPantheon(lv) {
    var i, a, y, rf;
    for (i = 0; i < 3; i++) B(3.6 - i * 0.12, 0.08, 3.6 - i * 0.12, LM, 0, 0.06 + i * 0.08, 0);
    B(3.05, 1.12, 1.52, LM, 0, 0.3, -0.1);
    B(1.56, 1.12, 2.75, LM, 0, 0.3, -0.1);
    B(3.15, 0.1, 1.62, TV, 0, 1.42, -0.1);
    B(1.66, 0.1, 2.85, TV, 0, 1.42, -0.1);
    cols(6, -0.82, 0.82, 0.3, 1.56, 1.1, 0.058, WH);
    cols(2, -0.62, 0.62, 0.3, 1.28, 1.1, 0.055, WH);
    for (i = 0; i < 6; i++) B(0.15, 0.06, 0.15, GD, -0.82 + i * 1.64 / 5, 1.38, 1.56, GOLD);
    B(1.88, 0.16, 0.52, WH, 0, 1.42, 1.42);
    rf = H.gableRoof(1.94, 0.48, 0.46, 0xf2ead6); rf.position.set(0, 1.58, 1.44); G.add(rf);
    B(0.32, 0.62, 0.08, DK, 0, 0.3, 1.27);
    B(1.78, 0.24, 1.78, TV, 0, 1.52, -0.1);
    Cy(0.76, 0.78, 0.96, 16, LM, 0, 1.76, -0.1);
    for (i = 0; i < 16; i++) {
      a = i * PI / 8;
      Cy(0.036, 0.042, 0.92, 6, WH, Math.sin(a) * 0.88, 1.76, -0.1 + Math.cos(a) * 0.88);
    }
    Cy(0.95, 0.95, 0.12, 16, WH, 0, 2.68, -0.1);
    Cy(0.74, 0.78, 0.32, 16, LM, 0, 2.8, -0.1);
    for (i = 0; i < 12; i++) {
      a = i * PI / 6;
      B(0.12, 0.18, 0.04, 0x3b4858, Math.sin(a) * 0.76, 2.87, -0.1 + Math.cos(a) * 0.76).rotation.y = a;
    }
    y = ribbedDome(0, 3.12, -0.1, [0.76, 0.68, 0.46, 0.22], [0.34, 0.36, 0.26], 0x3e8270, CU, 12);
    Cy(0.18, 0.22, 0.34, 8, WH, 0, y, -0.1);
    Co(0.22, 0.24, 8, CU, 0, y + 0.34, -0.1);
    Cy(0.016, 0.016, 0.26, 4, GD, 0, y + 0.56, -0.1, GOLD);
    B(0.14, 0.022, 0.022, GD, 0, y + 0.7, -0.1, GOLD);
    if (lv >= 2) {
      for (i = -1; i <= 1; i += 2) {
        B(0.26, 0.34, 0.26, TV, i * 1.28, 0.06, 1.56);
        Sp(0.1, GD, i * 1.28, 0.48, 1.56, GOLD);
      }
    }
    if (L3) {
      Sp(0.07, GD, 0, 2.1, 1.65, GOLD);
      flag(-1.45, 1.52, 0.65, 0.65, BL, 0.2); flag(1.45, 1.52, 0.65, 0.65, RD, 1.0);
      lamp(-0.98, 0.06, 1.75); lamp(0.98, 0.06, 1.75);
    }
  }
  /* ================= 11. royal_botanic_dome (Era 3) ================= */
  function royalBotanicDome(lv) {
    var i, j, s, a, th, prev, p;
    var gm = H.mat(AQ, GLS);
    B(4.0, 0.16, 2.2, LM, 0, 0.06, 0);
    for (i = 0; i < 3; i++) B(1.2 - i * 0.08, 0.05, 0.16, WH, 0, 0.06 + i * 0.04, 1.32 - i * 0.1);
    glow(Cy(0.75, 0.82, 0.9, 12, 0xffdf9a, 0, 0.22, 0, { emissive: 0xffc660, emissiveIntensity: 0.78, roughness: 0.6 }));
    for (i = -2; i <= 2; i++) {
      var px = i * 0.72, ph = i === 0 ? 1.15 : 0.62 + (Math.abs(i) === 1 ? 0.18 : 0);
      Cy(0.035, 0.055, ph, 6, WD, px, 0.22, 0);
      for (j = 0; j < 5; j++) {
        a = j * PI * 2 / 5 + i;
        var fr = H.box(0.38, 0.04, 0.16, j % 2 ? EM : GR);
        fr.position.set(px + Math.cos(a) * 0.2, 0.22 + ph, Math.sin(a) * 0.2);
        fr.rotation.y = -a; fr.rotation.z = -0.35; G.add(fr);
      }
      Sp(i === 0 ? 0.26 : 0.18, EM, px, 0.22 + ph, 0, null, 0.85);
    }
    Cy(0.98, 1.05, 0.88, 16, AQ, 0, 0.22, 0, GLS).material = gm;
    var y = ribbedDome(0, 1.1, 0, [1.0, 0.9, 0.66, 0.32], [0.46, 0.44, 0.32], WH, AQ, 12, GLS);
    Cy(1.04, 1.04, 0.04, 16, WH, 0, 1.1, 0);
    Cy(0.94, 0.94, 0.03, 16, WH, 0, 1.56, 0);
    Cy(0.32, 0.34, 0.36, 12, AQ, 0, y, 0, GLS).material = gm;
    for (i = 0; i < 8; i++) {
      a = i * PI / 4;
      B(0.025, 0.36, 0.025, WH, Math.cos(a) * 0.33, y, Math.sin(a) * 0.33);
    }
    Co(0.36, 0.28, 12, WH, 0, y + 0.36, 0);
    for (s = -1; s <= 1; s += 2) {
      var wx = s * 1.38;
      B(1.12, 0.62, 1.16, AQ, wx, 0.22, 0, GLS).material = gm;
      Cx(0.58, 1.12, AQ, wx, 0.84, 0, GLS).material = gm;
      for (j = 0; j < 4; j++) {
        var rx = s * (0.94 + j * 0.3);
        prev = null;
        for (i = 0; i <= 8; i++) {
          th = PI * i / 8; p = [rx, 0.84 + Math.sin(th) * 0.59, Math.cos(th) * 0.59];
          if (prev) St(prev, p, 0.032, WH);
          prev = p;
        }
        B(0.032, 0.62, 0.032, WH, rx, 0.22, 0.58); B(0.032, 0.62, 0.032, WH, rx, 0.22, -0.58);
      }
      St([s * 0.9, 1.43, 0], [s * 1.94, 1.43, 0], 0.035, WH);
      Sp(0.56, AQ, s * 1.94, 0.84, 0, GLS).material = gm;
    }
    B(0.76, 0.84, 0.42, AQ, 0, 0.22, 1.02, GLS).material = gm;
    B(0.82, 0.05, 0.48, WH, 0, 1.06, 1.02);
    if (lv >= 2) {
      for (s = -1; s <= 1; s += 2) {
        B(0.85, 0.1, 0.32, GR, s * 1.25, 0.06, 1.22);
        Sp(0.07, RD, s * 1.05, 0.2, 1.22); Sp(0.07, GD, s * 1.45, 0.2, 1.22);
      }
    }
    if (L3) {
      Cy(0.015, 0.015, 0.3, 5, GD, 0, y + 0.62, 0, GOLD);
      Sp(0.06, GD, 0, y + 0.92, 0, GOLD);
      spark(0, 0.38, 1.38, 0.06);
      lamp(-0.68, 0.06, 1.38); lamp(0.68, 0.06, 1.38);
    }
  }
  /* ================= 12. world_expo_palace (Era 3) ================= */
  function worldExpoPalace(lv) {
    var i, j, s, th, prev, p;
    var gm = H.mat(0xb0e8e4, GLS);
    var gi = 0x4b7d6e; /* Parisian Grand Palais verdigris-green iron */
    B(4.1, 0.14, 2.45, TV, 0, 0.06, 0);
    B(3.92, 1.04, 2.15, LM, 0, 0.2, 0);
    glow(B(3.5, 0.72, 1.5, 0xffe09c, 0, 0.32, 0, { emissive: 0xffc460, emissiveIntensity: 0.72, roughness: 0.5 }));
    for (s = -1; s <= 1; s += 2) {
      cols(5, s * 0.72, s * 1.62, 0.2, 1.12, 0.94, 0.042, WH);
      B(1.06, 0.14, 0.34, WH, s * 1.18, 1.14, 1.06);
      B(0.54, 1.22, 0.44, 0xf2ead6, s * 1.82, 0.2, 1.0);
    }
    arcade(0, 0.2, 1.14, 1.32, 1.08, 0.26, 3, 0xf5eedc, 0.56);
    cols(4, -0.62, 0.62, 0.2, 1.3, 1.04, 0.05, WH);
    B(1.48, 0.22, 0.4, WH, 0, 1.28, 1.16);
    B(4.08, 0.12, 2.28, WH, 0, 1.24, 0);
    var vr = 0.78, vc = 1.34;
    Cx(vr, 3.84, 0xb0e8e4, 0, vc, -0.04, GLS).material = gm;
    for (j = 0; j < 9; j++) {
      var gx = -1.88 + j * 0.47;
      prev = null;
      for (i = 0; i <= 10; i++) {
        th = PI * i / 10; p = [gx, vc + Math.sin(th) * (vr + 0.02), -0.04 + Math.cos(th) * (vr + 0.02)];
        if (prev) St(prev, p, 0.036, gi);
        prev = p;
      }
    }
    St([-1.92, vc + vr + 0.02, -0.04], [1.92, vc + vr + 0.02, -0.04], 0.045, gi);
    var cy = ribbedDome(0, 1.92, -0.04, [0.76, 0.66, 0.42, 0.16], [0.36, 0.36, 0.26], gi, 0xb0e8e4, 12, GLS);
    Cy(0.16, 0.18, 0.28, 8, gi, 0, cy, -0.04);
    Co(0.18, 0.22, 8, gi, 0, cy + 0.28, -0.04);
    Sp(0.06, GD, 0, cy + 0.54, -0.04, GOLD);
    for (s = -1; s <= 1; s += 2) {
      var qx = s * 1.82, qz = 1.04;
      B(0.34, 0.14, 0.26, WH, qx, 1.42, qz);
      B(0.18, 0.18, 0.2, GD, qx, 1.56, qz - 0.04, GOLD);
      for (i = -1; i <= 1; i++) {
        var hB = B(0.05, 0.18, 0.12, GD, qx + i * 0.08, 1.6, qz + 0.09, GOLD);
        hB.rotation.x = -0.32;
      }
      Sp(0.055, GD, qx, 1.82, qz - 0.04, GOLD);
    }
    for (i = 0; i < 3; i++) B(1.5 - i * 0.1, 0.06, 0.16, LM, 0, 0.06 + i * 0.05, 1.48 - i * 0.11);
    if (lv >= 2) {
      for (s = -1; s <= 1; s += 2) {
        B(0.24, 0.3, 0.24, LM, s * 0.96, 0.06, 1.44);
        Sp(0.08, GD, s * 0.96, 0.44, 1.44, GOLD);
      }
    }
    if (L3) {
      flag(0, 1.5, 1.24, 0.65, BL, 0.1);
      flag(-1.2, 1.36, 1.12, 0.6, RD, 0.9);
      flag(1.2, 1.36, 1.12, 0.6, GD, 1.7);
      lamp(-1.55, 0.06, 1.48); lamp(1.55, 0.06, 1.48);
    }
  }
  root.V6_LANDMARK_BUILDERS_2 = {
    fortress_citadel: wrap(4.0, 3.8, fortressCitadel),
    great_windmill_keep: wrap(4.0, 3.2, greatWindmillKeep),
    pilgrim_basilica: wrap(3.6, 4.2, pilgrimBasilica),
    round_table_hall: wrap(3.8, 3.8, roundTableHall),
    venice_doge_palace: wrap(4.2, 3.2, veniceDogePalace),
    renaissance_bridge_plaza: wrap(4.4, 2.6, renaissanceBridgePlaza),
    medici_botanical_villa: wrap(4.2, 3.8, mediciBotanicalVilla),
    grand_bell_campanile: wrap(3.4, 3.4, grandBellCampanile),
    grand_central_terminus: wrap(4.4, 3.8, grandCentralTerminus),
    national_pantheon: wrap(4.0, 4.0, nationalPantheon),
    royal_botanic_dome: wrap(4.4, 3.0, royalBotanicDome),
    world_expo_palace: wrap(4.4, 3.2, worldExpoPalace)
  };
})(typeof window !== 'undefined' ? window : this);
