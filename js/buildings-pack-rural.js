/* 투두 빌리지 v6.6 — Rural & Industry Pack: paddy_field, ranch, hill_mine, steam_factory.
 * window.V6_RURAL_INDUSTRY_BUILDERS[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * Footprints fit inside the sim radii (2.05 / 2.15 / 1.95 / 2.25). Ground y=0, plinths dip to y=-0.25. */
(function (root) {
  'use strict';
  var PI = Math.PI;
  var WD = 0x7a5232, WL = 0xa87a4a, WDK = 0x4a3220, ST = 0x9a958a, STL = 0xb9b2a3, BUND = 0x7d7668, DIRT = 0x8a6a45,
    BRICK = 0xa8482f, BRICKD = 0x8a3a28, IRON = 0x2a2c33, IRONL = 0x4a4f58, STRAW = 0xe0bd62, GRASS = 0x5f9a48,
    EMER = 0x3f9a4a, GOLD = 0xd9b13c, WATER = 0x58aeb0, GLS = { transparent: true, opacity: 0.6, roughness: 0.1, metalness: 0.2 },
    WATERO = { transparent: true, opacity: 0.86, roughness: 0.06, metalness: 0.28, emissive: 0x1b686e, emissiveIntensity: 0.22, noTex: true },
    SKY = { emissive: 0xffb44a, emissiveIntensity: 1.15, roughness: 0.3, transparent: true, opacity: 0.8 };

  function kit(THREE, h, anim) {
    var g = new THREE.Group();
    var k = { g: g, anim: anim || {} };
    k.put = function (m, x, y, z, ry, parent) { m.position.set(x, y, z); if (ry) m.rotation.y = ry; (parent || g).add(m); return m; };
    k.bx = function (w, hh, d, c, x, y, z, o, p) { return k.put(h.box(w, hh, d, c, o), x, y + hh / 2, z, 0, p); };
    k.cy = function (rt, rb, hh, s, c, x, y, z, o, p) { return k.put(h.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z, 0, p); };
    k.cn = function (r, hh, s, c, x, y, z, o, p) { return k.put(h.cone(r, hh, s, c, o), x, y + hh / 2, z, 0, p); };
    k.sp = function (r, c, x, y, z, o, sy, p) { var m = k.put(h.sphere(r, 8, 6, c, o), x, y, z, 0, p); if (sy) m.scale.set(1, sy, 1); return m; };
    k.roof = function (w, hh, d, c, x, y, z, ry, o) { return k.put(h.gableRoof(w, hh, d, c, o), x, y, z, ry); };
    k.tilt = function (m, rx, rz) { if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; return m; };
    k.grass = function (r, c) { k.cy(r, r + 0.05, 0.3, 14, c || GRASS, 0, -0.27, 0, { noTex: true }); };
    k.win = function (x, y, z, ry, ww, wh, sh) {
      ww = ww || 0.24; wh = wh || 0.26;
      var wg = new THREE.Group();
      wg.add(h.box(ww + 0.06, wh + 0.06, 0.04, WDK));
      var pn = h.box(ww, wh, 0.05, 0xffe4a1);
      pn.material = h.winMat();
      pn.position.z = 0.008;
      wg.add(pn);
      if (sh) {
        var sw = ww * 0.42, sx = ww * 0.5 + sw * 0.5 + 0.02;
        var l = h.box(sw, wh + 0.02, 0.028, sh); l.position.set(-sx, 0, 0.02); l.rotation.y = 0.16; wg.add(l);
        var r = h.box(sw, wh + 0.02, 0.028, sh); r.position.set(sx, 0, 0.02); r.rotation.y = -0.16; wg.add(r);
      }
      return k.put(wg, x, y, z, ry);
    };
    k.pushAnim = function (key, item) { if (!k.anim[key]) k.anim[key] = []; k.anim[key].push(item); };
    return k;
  }

  /* split-rail fence segment from (x1,z1) to (x2,z2) */
  function fence(k, x1, z1, x2, z2, c, skipEnd, singleRail) {
    var dx = x2 - x1, dz = z2 - z1, len = Math.sqrt(dx * dx + dz * dz), n = Math.max(1, Math.round(len / 0.96)), i, t;
    var ry = Math.atan2(dx, dz) - PI / 2;
    var iEnd = skipEnd ? n - 1 : n;
    for (i = 0; i <= iEnd; i++) { t = i / n; k.bx(0.06, 0.34, 0.06, c, x1 + dx * t, 0, z1 + dz * t); }
    var nRails = singleRail ? 1 : 2;
    for (i = 0; i < nRails; i++) {
      var m = k.bx(len, 0.04, 0.04, c, x1 + dx / 2, singleRail ? 0.22 : (0.14 + i * 0.13), z1 + dz / 2);
      m.rotation.y = ry;
    }
  }

  /* ============================== paddy_field ============================== */
  function paddy_field(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i, j;
    var rich = lv >= 2 || e >= 2;
    k.grass(2.02, 0x5c8f44);
    // 3 stepped terraces descending toward +z with deep water & dry-stone retaining bunds (0x7d7668)
    var terr = [
      { z: -1.04, y: 0.34, w: 3.05, d: 0.92 },
      { z: 0.0,   y: 0.17, w: 3.45, d: 0.98 },
      { z: 1.06,  y: 0.0,  w: 3.65, d: 0.94 }
    ];
    for (i = 0; i < terr.length; i++) {
      var T = terr[i];
      // Dry-stone retaining terrace bund + raised dry-stone front lip
      k.bx(T.w + 0.18, T.y + 0.16, T.d + 0.18, BUND, 0, -0.14, T.z, { flatShading: true });
      k.bx(T.w + 0.22, 0.07, 0.12, 0x8e8677, 0, T.y + 0.01, T.z + T.d * 0.5 + 0.04);
      // Recessed deep shimmering paddy water pool
      k.bx(T.w - 0.12, 0.05, T.d - 0.14, WATER, 0, T.y + 0.02, T.z - 0.02, WATERO);
      var cols = Math.max(5, Math.round((T.w - 0.55) / 0.48));
      var rows = 2;
      for (j = 0; j < cols; j++) {
        for (var r = 0; r < rows; r++) {
          var cx = (j / (cols - 1) - 0.5) * (T.w - 0.62);
          var cz = T.z - 0.02 + (r - 0.5) * 0.36;
          if (i === 0 && cx < -0.52) continue; // clear space for stone/timber tool hut
          var ripe = (lv >= 2 || e >= 2) && ((i + j) % 2 === 0);
          k.cn(0.095, ripe ? 0.34 : 0.26, 5, ripe ? GOLD : EMER, cx, T.y + 0.05, cz);
        }
      }
      if (lv >= 3) k.cn(0.11, 0.36, 5, 0xe8c652, (i - 1) * 0.65, T.y + 0.05, T.z);
    }
    // Timber & dry-stone water-gate sluice channel along right edge (+X)
    k.bx(0.32, 0.14, 2.96, BUND, 1.62, -0.04, 0.0);
    k.bx(0.14, 0.05, 2.86, WATER, 1.62, 0.09, 0, WATERO);
    // Stone cheek piers + timber sluice gate frame + sliding wooden gate + waterfall lip
    k.bx(0.12, 0.32, 0.24, BUND, 1.44, 0.02, -0.44);
    k.bx(0.12, 0.32, 0.24, BUND, 1.80, 0.02, -0.44);
    k.bx(0.06, 0.46, 0.06, WDK, 1.46, 0.06, -0.44);
    k.bx(0.06, 0.46, 0.06, WDK, 1.78, 0.06, -0.44);
    k.bx(0.42, 0.07, 0.08, WDK, 1.62, 0.48, -0.44);
    k.bx(0.24, 0.24, 0.04, WD, 1.62, 0.16, -0.44);
    k.bx(0.16, 0.03, 0.28, 0x8be2e0, 1.62, 0.08, -0.22, WATERO);
    // Cozy timber & dry-stone tool hut on back-left terrace
    var hx = -1.10, hz = -1.14, hy = 0.36;
    k.bx(0.96, 0.26, 0.88, BUND, hx, hy - 0.12, hz);
    k.bx(0.84, 0.64, 0.76, e >= 2 ? 0xeedcc0 : 0xc79c63, hx, hy + 0.14, hz);
    k.bx(0.07, 0.64, 0.07, WDK, hx - 0.41, hy + 0.14, hz + 0.37);
    k.bx(0.07, 0.64, 0.07, WDK, hx + 0.41, hy + 0.14, hz + 0.37);
    k.bx(0.26, 0.44, 0.05, WDK, hx - 0.14, hy + 0.14, hz + 0.39);
    k.win(hx + 0.20, hy + 0.48, hz + 0.39, 0, 0.18, 0.20, WDK);
    k.win(hx + 0.43, hy + 0.48, hz, PI / 2, 0.18, 0.20, WDK);
    k.roof(1.12, 0.42, 1.04, e >= 3 ? 0x455260 : e >= 2 ? 0xc2573b : STRAW, hx, hy + 0.78, hz, 0);
    k.bx(0.07, 0.06, 1.08, WDK, hx, hy + 1.19, hz);
    // Scarecrow, front-left terrace
    var sx = -0.95, sz = 1.06;
    k.bx(0.05, 0.54, 0.05, WD, sx, 0.05, sz);
    k.bx(0.46, 0.05, 0.05, WD, sx, 0.38, sz);
    k.sp(0.08, 0xe9d3a0, sx, 0.64, sz);
    k.cy(0.15, 0.15, 0.025, 8, STRAW, sx, 0.70, sz);
    k.bx(0.2, 0.2, 0.06, 0xb04a3a, sx, 0.22, sz + 0.02);
    // Era & level extras
    if (rich) {
      k.cy(0.14, 0.2, 0.3, 8, STRAW, 1.1, 0.0, 1.54);
      k.cn(0.15, 0.16, 8, STRAW, 1.1, 0.3, 1.54);
    }
    if (e >= 3 || lv >= 3) { // spinning irrigation waterwheel
      var pv = new THREE.Group(); pv.position.set(1.88, 0.48, -0.15); g.add(pv);
      var wh = h.cyl(0.38, 0.38, 0.06, 12, WD); wh.rotation.x = PI / 2; pv.add(wh);
      for (i = 0; i < 4; i++) { var sp = h.box(0.76, 0.04, 0.05, WL); sp.rotation.z = i * PI / 4; pv.add(sp); }
      k.bx(0.08, 0.48, 0.08, WD, 1.88, 0, -0.15);
      k.pushAnim('spinners', { mesh: pv, axis: 'z', speed: 0.55 });
    }
    return g;
  }

  /* ================================= ranch ================================= */
  function cow(k, x, z, ry, spotted) {
    var c = new k.g.constructor();
    var body = spotted ? 0xf3ead6 : 0x6a4630;
    k.bx(0.3, 0.2, 0.52, body, 0, 0.18, 0, undefined, c);
    if (spotted) k.bx(0.14, 0.11, 0.14, 0x4b3326, 0.06, 0.29, 0.06, undefined, c);
    k.bx(0.18, 0.17, 0.18, body, 0, 0.3, 0.33, undefined, c);
    k.bx(0.12, 0.07, 0.07, 0xe9b6a4, 0, 0.27, 0.43, undefined, c);
    k.bx(0.22, 0.03, 0.03, 0xf5efe0, 0, 0.44, 0.33, undefined, c);
    for (var i = 0; i < 4; i++) k.bx(0.06, 0.12, 0.06, body === 0x6a4630 ? 0x4a3020 : 0xe4d8bc, (i % 2 ? 0.1 : -0.1), 0, (i < 2 ? 0.18 : -0.18), undefined, c);
    k.put(c, x, 0, z, ry);
    return c;
  }
  function sheep(k, x, z, ry) {
    var c = new k.g.constructor();
    k.sp(0.17, 0xf7f4ec, 0, 0.22, 0, undefined, 0.85, c);
    k.bx(0.1, 0.1, 0.12, 0x3b3430, 0, 0.26, 0.2, undefined, c);
    for (var i = 0; i < 4; i++) k.bx(0.035, 0.1, 0.035, 0x3b3430, (i % 2 ? 0.07 : -0.07), 0, (i < 2 ? 0.07 : -0.07), undefined, c);
    k.put(c, x, 0, z, ry);
    return c;
  }
  function ranch(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i;
    k.grass(2.1, 0x72b055);
    // Split-rail paddock ~2.8 wide, open toward the barn at back (shared corner posts)
    var fc = e >= 3 ? 0xd8d2c4 : WL, x0 = -1.4, x1 = 1.4, z0 = -0.2, z1 = 1.82;
    fence(k, x0, z1, x1, z1, fc, true);
    fence(k, x1, z1, x1, z0, fc, true);
    fence(k, x0, z0, x0, z1, fc, true);
    fence(k, x0, z0, -0.35, z0, fc, false, true);
    fence(k, 0.35, z0, x1, z0, fc, false, true);
    // Grass tufts
    for (i = 0; i < 3; i++) k.cn(0.08, 0.15, 5, 0x4f9a40, -0.9 + i * 0.9, 0, 0.55 + (i % 2) * 0.85);
    // Animals
    cow(k, -0.75, 1.0, 0.6, true); cow(k, 0.6, 0.7, -0.9, false); cow(k, 0.1, 1.48, 2.6, true);
    if (lv >= 2 || e >= 2) cow(k, -0.5, 0.35, 0.2, false);
    sheep(k, 0.95, 1.38, 1.2); sheep(k, -1.05, 0.5, -0.5); if (lv >= 3 || e >= 3) sheep(k, 0.4, 0.25, 0.3);
    // Barn (red walls, timber trim, shuttered side/rear windows, loft hay door & timber roof ridge cap)
    var by = 0, bz = -1.35, bw = 2.2, bd = 1.1;
    var shutC = e >= 3 ? 0x3b4856 : 0xf0e6d2;
    k.bx(bw + 0.14, 0.3, bd + 0.14, 0x9a9284, 0, -0.25, bz);
    k.bx(bw, 0.95, bd, 0xb03a2e, 0, by, bz, { texRole: 'wall' });
    [-0.95, 0.95].forEach(function (qx) {
      k.bx(0.08, 0.95, 0.05, 0xf0e6d2, qx, by, bz + bd / 2 + 0.02);
      k.bx(0.08, 0.95, 0.05, 0xf0e6d2, qx, by, bz - bd / 2 - 0.02);
    });
    k.roof(bd + 0.35, 0.62, bw + 0.3, e >= 3 ? 0x4f5b6a : 0x6a3a2a, 0, by + 0.95, bz, PI / 2);
    k.bx(bw + 0.34, 0.07, 0.09, WDK, 0, by + 1.55, bz); // timber roof ridge cap
    // Front double doors + loft hatch + hoist beam
    k.bx(0.5, 0.55, 0.05, WDK, 0, 0, bz + bd / 2 + 0.03);
    k.bx(0.05, 0.55, 0.06, 0xf0e6d2, 0, 0, bz + bd / 2 + 0.05);
    var rb = k.bx(0.4, 0.05, 0.06, 0xf0e6d2, 0, 0.3, bz + bd / 2 + 0.06); rb.rotation.z = 0.8;
    k.bx(0.3, 0.3, 0.05, WDK, 0, 1.0, bz + bd / 2 + 0.03);
    k.bx(0.2, 0.2, 0.06, STRAW, 0, 1.05, bz + bd / 2 + 0.05);
    k.bx(0.05, 0.05, 0.34, WDK, 0, 1.53, bz + bd / 2 + 0.14);
    // Shuttered glowing windows on rear (-Z) and both sides (±X)
    k.win(-0.56, 0.50, bz - bd / 2 - 0.02, PI, 0.24, 0.26, shutC);
    k.win(0.56, 0.50, bz - bd / 2 - 0.02, PI, 0.24, 0.26, shutC);
    k.win(-bw / 2 - 0.02, 0.50, bz, -PI / 2, 0.24, 0.26, shutC);
    k.win(bw / 2 + 0.02, 0.50, bz + 0.20, PI / 2, 0.24, 0.26, shutC);
    // Hay bales + haystack + trough
    for (i = 0; i < 3; i++) k.bx(0.3, 0.2, 0.22, STRAW, -1.42 + (i % 2) * 0.32 - (i > 1 ? 0.16 : 0), i > 1 ? 0.2 : 0, -0.55);
    k.cy(0.18, 0.2, 0.3, 8, STRAW, 1.45, 0, -0.55); k.cn(0.19, 0.18, 8, STRAW, 1.45, 0.3, -0.55);
    k.bx(0.7, 0.14, 0.2, WD, 0.95, 0.0, 1.15); k.bx(0.6, 0.04, 0.12, WATER, 0.95, 0.12, 1.15, WATERO);
    if (e >= 2) { k.cy(0.28, 0.3, 0.9, 10, STL, 1.56, 0, -1.48, { texRole: 'wall' }); k.cn(0.32, 0.3, 10, 0x7a4a3a, 1.56, 0.9, -1.48); }
    if (e >= 3 || lv >= 3) k.bx(0.5, 0.08, 0.2, 0xe8e2d2, -1.1, 0.28, -0.1);
    return g;
  }

  /* =============================== hill_mine =============================== */
  function hill_mine(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i;
    k.grass(1.95, 0x567c41);
    var GRAN = 0x66645e, SLATE = 0x53524d, GRANL = 0x78746c, MOSS1 = 0x547342, MOSS2 = 0x466338;
    var rkOpt = { flatShading: true, noTex: true };
    var msOpt = { flatShading: true, noTex: true };

    // Craggy dark granite & slate terraced rockwork (back hillside, -Z) — angular faceted ledges, no pale smooth cylinders
    var b1 = k.bx(2.65, 0.72, 1.38, SLATE, 0.0, -0.12, -0.96, rkOpt); b1.rotation.y = 0.06;
    var b2 = k.bx(1.18, 0.64, 1.05, GRAN, -1.04, -0.10, -0.64, rkOpt); b2.rotation.y = 0.34;
    var b3 = k.bx(1.12, 0.58, 0.96, GRANL, 1.02, -0.10, -0.62, rkOpt); b3.rotation.y = -0.30;
    var m1 = k.bx(2.05, 0.62, 1.08, GRAN, -0.06, 0.52, -1.04, rkOpt); m1.rotation.y = -0.09;
    var m2 = k.cy(0.62, 0.88, 0.66, 5, SLATE, -0.78, 0.44, -0.86, rkOpt); m2.rotation.y = 0.4;
    var m3 = k.cy(0.54, 0.78, 0.58, 5, GRANL, 0.72, 0.44, -0.92, rkOpt); m3.rotation.y = -0.35;
    var t1 = k.cy(0.46, 0.76, 0.56, 5, GRAN, -0.14, 1.06, -1.10, rkOpt); t1.rotation.y = 0.22;
    var t2 = k.cy(0.32, 0.54, 0.44, 5, SLATE, 0.42, 0.96, -1.06, rkOpt); t2.rotation.y = -0.5;
    // Flanking crag boulders near tunnel mouth
    var bl = k.cy(0.28, 0.42, 0.34, 5, GRANL, -0.82, -0.04, -0.14, rkOpt); bl.rotation.y = 0.6;
    var br = k.cy(0.24, 0.36, 0.30, 5, SLATE, 0.78, -0.04, -0.18, rkOpt); br.rotation.y = -0.4;
    // Olive-moss grassy crag ledges crowning the rock terraces
    var ms1 = k.bx(2.08, 0.10, 1.02, MOSS1, -0.04, 1.08, -1.02, msOpt); ms1.rotation.y = -0.09;
    var ms2 = k.bx(1.06, 0.09, 0.86, MOSS2, -1.02, 0.50, -0.62, msOpt); ms2.rotation.y = 0.34;
    var ms3 = k.cy(0.48, 0.54, 0.10, 6, MOSS1, -0.14, 1.56, -1.10, msOpt); ms3.rotation.y = 0.2;
    var ms4 = k.bx(0.96, 0.09, 0.78, MOSS2, 0.98, 0.44, -0.62, msOpt); ms4.rotation.y = -0.30;
    // 2 small hillside pine/cypress saplings perched on the mossy crags
    var pine = function (px, py, pz, s) {
      k.cy(0.03 * s, 0.04 * s, 0.18 * s, 5, WDK, px, py, pz);
      k.cn(0.20 * s, 0.42 * s, 6, 0x355c34, px, py + 0.14 * s, pz, msOpt);
      k.cn(0.14 * s, 0.32 * s, 6, 0x43703d, px, py + 0.38 * s, pz, msOpt);
    };
    pine(-0.96, 0.58, -0.78, 1.0);
    pine(0.54, 1.12, -1.04, 0.88);

    // Deep recessed tunnel portal with iron-banded stone portal masonry + heavy timber shoring + glowing lantern
    var pz = -0.24;
    k.bx(0.76, 0.72, 0.34, 0x110d0b, 0, 0, pz - 0.10);
    k.cy(0.38, 0.38, 0.34, 10, 0x110d0b, 0, 0.72, pz - 0.10).rotation.x = PI / 2;
    // Iron-banded carved stone portal masonry framing the rock opening
    k.bx(0.22, 0.92, 0.26, GRANL, -0.50, 0, pz + 0.04, rkOpt);
    k.bx(0.22, 0.92, 0.26, GRANL, 0.50, 0, pz + 0.04, rkOpt);
    k.bx(1.24, 0.22, 0.28, GRAN, 0, 0.90, pz + 0.04, rkOpt);
    k.bx(0.26, 0.06, 0.30, IRON, -0.50, 0.54, pz + 0.05, { metalness: 0.55 });
    k.bx(0.26, 0.06, 0.30, IRON, 0.50, 0.54, pz + 0.05, { metalness: 0.55 });
    // Heavy timber shoring posts, overhead lintel & diagonal knee braces
    k.bx(0.11, 0.90, 0.14, WDK, -0.40, 0, pz + 0.16);
    k.bx(0.11, 0.90, 0.14, WDK, 0.40, 0, pz + 0.16);
    k.bx(1.02, 0.12, 0.16, WDK, 0, 0.86, pz + 0.16);
    var brL = k.bx(0.28, 0.08, 0.12, WDK, -0.26, 0.72, pz + 0.16); brL.rotation.z = 0.78;
    var brR = k.bx(0.28, 0.08, 0.12, WDK, 0.26, 0.72, pz + 0.16); brR.rotation.z = -0.78;
    // Hanging warm glowing mine lantern (registered to anim.glowEmbers!)
    k.bx(0.03, 0.10, 0.03, IRON, 0, 0.78, pz + 0.24);
    var lanternGlow = k.bx(0.09, 0.11, 0.09, 0xffd278, 0, 0.68, pz + 0.24, { emissive: 0xffa030, emissiveIntensity: 1.35, roughness: 0.2 });
    k.pushAnim('glowEmbers', lanternGlow);

    // Crisp rail track running out of portal
    var railLen = 1.85;
    for (i = -1; i <= 1; i += 2) k.bx(0.04, 0.04, railLen, IRONL, i * 0.15, 0.03, pz + railLen / 2 + 0.08, { metalness: 0.55 });
    for (i = 0; i < 6; i++) k.bx(0.48, 0.03, 0.07, WDK, 0, 0.0, pz + 0.22 + i * 0.30);

    // Loaded ore minecart on rails
    var cz = pz + 0.98;
    k.bx(0.42, 0.22, 0.52, e >= 2 ? IRON : WD, 0, 0.10, cz, { metalness: e >= 2 ? 0.45 : 0.05 });
    k.bx(0.46, 0.04, 0.56, e >= 2 ? IRONL : WDK, 0, 0.31, cz);
    for (i = 0; i < 4; i++) k.cy(0.06, 0.06, 0.04, 8, IRON, (i % 2 ? 0.23 : -0.23), 0.01, cz + (i < 2 ? 0.17 : -0.17)).rotation.z = PI / 2;
    for (i = 0; i < 4; i++) k.sp(0.085, e >= 2 ? 0x8a5a3a : GRANL, -0.10 + (i % 2) * 0.20, 0.35, cz - 0.10 + Math.floor(i / 2) * 0.20, rkOpt);

    // Headframe + spinning winch pulley (era-evolving, anim.spinners)
    var hx = 1.14, hz = 0.22, hMat = e >= 2 ? IRONL : WD, th = 1.48 + (e >= 2 ? 0.18 : 0);
    var hOpt = e >= 2 ? { metalness: 0.45 } : undefined;
    for (i = 0; i < 2; i++) {
      var s = i ? 1 : -1;
      var a = k.bx(0.08, th, 0.08, hMat, hx + s * 0.20, 0, hz + 0.18, hOpt); a.rotation.z = -s * 0.13; a.position.x = hx + s * 0.13;
      var b = k.bx(0.08, th, 0.08, hMat, hx + s * 0.20, 0, hz - 0.18, hOpt); b.rotation.z = -s * 0.13; b.position.x = hx + s * 0.13;
    }
    k.bx(0.46, 0.06, 0.46, hMat, hx, th * 0.52, hz, hOpt);
    k.bx(0.10, 0.10, 0.52, hMat, hx, th - 0.02, hz, hOpt);
    var pv = new THREE.Group(); pv.position.set(hx, th + 0.12, hz); g.add(pv);
    var wh = h.cyl(0.24, 0.24, 0.07, 12, e >= 2 ? IRON : WDK, e >= 2 ? { metalness: 0.5 } : undefined); wh.rotation.x = PI / 2; pv.add(wh);
    for (i = 0; i < 3; i++) { var sp = h.box(0.48, 0.04, 0.05, e >= 2 ? IRONL : WL); sp.rotation.z = i * PI / 3; pv.add(sp); }
    k.pushAnim('spinners', { mesh: pv, axis: 'z', speed: e >= 3 ? 2.6 : 1.4 });
    k.bx(0.02, th * 0.58, 0.02, 0x2a2420, hx, 0.26, hz);
    k.bx(0.20, 0.14, 0.20, WD, hx, 0.06, hz);

    // Proper Ore Sorting Shed (Era 1: stone & timber -> Era 2: terracotta brick -> Era 3: red-brick steam engine house w/ stack!)
    var sx = -1.06, sz = 0.68;
    var sw = e === 3 ? 1.02 : 0.92, sd = e === 3 ? 0.78 : 0.72, sh = e === 3 ? 0.72 : (e === 2 ? 0.64 : 0.56);
    k.bx(sw + 0.10, 0.28, sd + 0.10, SLATE, sx, -0.24, sz);
    if (e === 1) {
      // Era 1: Stone base + timber-framed upper sorting shed + shingled roof + glowing window + stone chimney
      k.bx(sw, 0.26, sd, GRANL, sx, 0.04, sz, rkOpt);
      k.bx(sw - 0.02, sh - 0.24, sd - 0.02, 0xe8d9bc, sx, 0.30, sz);
      k.bx(0.06, sh, 0.06, WDK, sx - sw / 2 + 0.02, 0.04, sz + sd / 2 - 0.02);
      k.bx(0.06, sh, 0.06, WDK, sx + sw / 2 - 0.02, 0.04, sz + sd / 2 - 0.02);
      k.roof(sd + 0.24, 0.34, sw + 0.24, 0x764c30, sx, 0.04 + sh, sz, PI / 2);
      k.bx(sw + 0.28, 0.06, 0.07, WDK, sx, 0.04 + sh + 0.33, sz);
      k.bx(0.24, 0.38, 0.05, WDK, sx + 0.18, 0.04, sz + sd / 2 + 0.01);
      k.win(sx - 0.20, 0.38, sz + sd / 2 + 0.02, 0, 0.20, 0.20, WDK);
      k.win(sx - sw / 2 - 0.02, 0.38, sz, -PI / 2, 0.20, 0.20, WDK);
      h.addChimney(g, sx - 0.28, 0.04 + sh - 0.04, sz - 0.16, 0.56, GRANL, anim);
    } else if (e === 2) {
      // Era 2: Terracotta brick & stucco ore sorting house + terracotta roof + chimney
      k.bx(sw, sh, sd, 0xc97b54, sx, 0.04, sz, { texRole: 'wall_brick' });
      k.bx(sw + 0.08, 0.06, sd + 0.08, STL, sx, 0.04 + sh - 0.04, sz);
      k.roof(sd + 0.24, 0.34, sw + 0.24, 0xc25438, sx, 0.04 + sh, sz, PI / 2);
      k.bx(sw + 0.28, 0.06, 0.08, 0x9b3e26, sx, 0.04 + sh + 0.33, sz);
      k.bx(0.24, 0.42, 0.05, WDK, sx + 0.20, 0.04, sz + sd / 2 + 0.01);
      k.win(sx - 0.20, 0.40, sz + sd / 2 + 0.02, 0, 0.22, 0.24, 0x3b6049);
      k.win(sx - sw / 2 - 0.02, 0.40, sz, -PI / 2, 0.22, 0.24, 0x3b6049);
      h.addChimney(g, sx - 0.28, 0.04 + sh - 0.04, sz - 0.16, 0.68, BRICK, anim);
    } else {
      // Era 3: Red-brick steam engine house + slate roof + tall smoking brick stack
      k.bx(sw, sh, sd, BRICK, sx, 0.04, sz, { texRole: 'wall_brick' });
      k.bx(sw + 0.08, 0.07, sd + 0.08, STL, sx, 0.04 + sh - 0.05, sz);
      k.roof(sd + 0.24, 0.34, sw + 0.24, 0x384654, sx, 0.04 + sh, sz, PI / 2);
      k.bx(sw + 0.28, 0.06, 0.08, STL, sx, 0.04 + sh + 0.33, sz);
      k.bx(0.26, 0.44, 0.05, IRON, sx + 0.22, 0.04, sz + sd / 2 + 0.01);
      k.win(sx - 0.22, 0.42, sz + sd / 2 + 0.02, 0, 0.24, 0.28, IRON);
      k.win(sx - sw / 2 - 0.02, 0.42, sz, -PI / 2, 0.24, 0.28, IRON);
      k.cy(0.09, 0.14, 1.38, 8, BRICKD, sx - 0.30, 0.32, sz - 0.18, { texRole: 'wall_brick' });
      k.bx(0.28, 0.07, 0.28, STL, sx - 0.30, 1.68, sz - 0.18);
      k.pushAnim('chimneys', { x: sx - 0.30, y: 1.80, z: sz - 0.18 });
    }

    // Ore heap & stacked dressed stone blocks near yard edge
    for (i = 0; i < 4; i++) k.sp(0.13 + (i % 2) * 0.03, (e >= 2 && i % 2) ? 0x9b5a3a : GRANL, 0.84 + (i % 2) * 0.24, 0.10 + Math.floor(i / 2) * 0.12, 1.02 + Math.floor(i / 2) * 0.10, rkOpt, 0.8);
    if (lv >= 2) {
      k.bx(0.32, 0.20, 0.26, GRANL, 1.18, 0.02, 1.06, rkOpt);
      k.bx(0.26, 0.26, 0.26, WD, -0.58, 0.02, 1.24);
    }
    if (lv >= 3) {
      k.bx(0.05, 0.56, 0.05, e >= 3 ? IRON : WDK, 0.56, 0.02, 1.24);
      var postGlow = k.sp(0.075, 0xffd88a, 0.56, 0.62, 1.24, { emissive: 0xffb848, emissiveIntensity: 1.1 });
      k.pushAnim('glowEmbers', postGlow);
    }
    return g;
  }

  /* ============================== steam_factory ============================== */
  function steam_factory(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, lv = level || 1, i;
    var FW = 3.0, FD = 1.3, FH = 1.25, fz = -0.35;
    k.bx(FW + 1.1, 0.3, FD + 2.1, 0x8a847a, 0, -0.25, 0.15);
    k.bx(FW + 0.9, 0.05, FD + 1.9, 0xb9b2a3, 0, 0.02, 0.15);
    // main hall: 2 storeys of weathered red brick + stone string courses
    k.bx(FW, FH * 2 - 0.4, FD, BRICK, 0, 0.05, fz, { texRole: 'wall_brick' });
    k.bx(FW + 0.06, 0.1, FD + 0.06, STL, 0, 0.05, fz); k.bx(FW + 0.06, 0.07, FD + 0.06, STL, 0, 1.2, fz); k.bx(FW + 0.1, 0.1, FD + 0.1, STL, 0, FH * 2 - 0.45, fz);
    // arched cast-iron windows (2 rows)
    var wins = 6, wx, row;
    for (row = 0; row < 2; row++) {
      for (i = 0; i < wins; i++) {
        wx = (i / (wins - 1) - 0.5) * (FW - 0.55);
        var wy = 0.35 + row * 0.95, z = fz + FD / 2 + 0.02;
        k.bx(0.3, 0.5, 0.04, IRON, wx, wy, z);
        k.cy(0.15, 0.15, 0.04, 8, IRON, wx, wy + 0.5, z).rotation.x = PI / 2;
        k.bx(0.24, 0.46, 0.05, 0xffc66a, wx, wy + 0.02, z + 0.01, SKY);
        k.cy(0.12, 0.12, 0.05, 8, 0xffc66a, wx, wy + 0.48, z + 0.01, SKY).rotation.x = PI / 2;
        k.bx(0.025, 0.46, 0.06, IRON, wx, wy + 0.02, z + 0.02); k.bx(0.24, 0.025, 0.06, IRON, wx, wy + 0.25, z + 0.02);
      }
    }
    // loading doors
    k.bx(0.5, 0.65, 0.05, WDK, 0, 0.05, fz + FD / 2 + 0.04); k.cy(0.25, 0.25, 0.05, 10, WDK, 0, 0.7, fz + FD / 2 + 0.04).rotation.x = PI / 2;
    // sawtooth north-light roof: 5 teeth along x, steep glass face toward -z (north), sloped brick/slate face toward +z
    var teeth = 5, tw = FW / teeth, ry = FH * 2 - 0.4 + 0.05;
    for (i = 0; i < teeth; i++) {
      var tx = -FW / 2 + tw * (i + 0.5);
      var slope = k.bx(tw + 0.02, 0.05, FD * 0.72, 0x45505e, tx - 0.0, ry + 0.2, fz + 0.1, { flatShading: true });
      slope.rotation.x = 0.0; slope.rotation.z = 0; slope.rotation.x = -0.52; slope.position.z = fz + FD * 0.18; slope.position.y = ry + 0.27;
      k.bx(tw + 0.02, 0.44, 0.05, 0xffc66a, tx, ry, fz - FD * 0.26, SKY); // glass strip, faces north
      k.bx(0.04, 0.46, 0.06, IRON, tx - tw / 2, ry, fz - FD * 0.26);
      k.bx(tw + 0.02, 0.06, FD * 0.5, BRICKD, tx, ry - 0.04, fz); // base of tooth
      k.bx(0.05, 0.4, FD * 0.6, BRICKD, tx - tw / 2, ry, fz + 0.05); // gable cheek
    }
    // twin tapered brick smokestacks, rear corners
    var sxs = [-1.15, 1.15], sh = 2.9;
    for (i = 0; i < 2; i++) {
      k.bx(0.4, 0.35, 0.4, STL, sxs[i], 0.05, fz - FD / 2 - 0.25);
      k.cy(0.1, 0.19, sh, 8, i ? BRICK : BRICKD, sxs[i], 0.4, fz - FD / 2 - 0.25, { texRole: 'wall_brick' });
      k.cy(0.15, 0.1, 0.12, 8, STL, sxs[i], 0.4 + sh, fz - FD / 2 - 0.25);
      k.cy(0.12, 0.12, 0.05, 8, 0x333333, sxs[i], 0.4 + sh + 0.12, fz - FD / 2 - 0.25);
      k.pushAnim('chimneys', { x: sxs[i], y: 0.4 + sh + 0.2, z: fz - FD / 2 - 0.25 });
    }
    // boiler house annex (right) with arched door
    k.bx(0.8, 0.8, 0.9, BRICKD, FW / 2 + 0.25, 0.05, fz + 0.1, { texRole: 'wall_brick' });
    k.roof(1.0, 0.3, 1.0, 0x3b4452, FW / 2 + 0.25, 0.85, fz + 0.1, PI / 2);
    // iron loading crane + coal / steel yard, front (+z)
    var cxp = -1.05, czp = 1.25;
    k.bx(0.08, 1.5, 0.08, IRON, cxp, 0.02, czp, { metalness: 0.5 }); k.bx(0.08, 1.5, 0.08, IRON, cxp + 0.32, 0.02, czp, { metalness: 0.5 });
    k.bx(0.5, 0.07, 0.1, IRON, cxp + 0.16, 1.5, czp, { metalness: 0.5 }); k.bx(1.0, 0.06, 0.07, IRONL, cxp + 0.5, 1.58, czp, { metalness: 0.5 });
    var d1 = k.bx(0.05, 0.9, 0.05, IRONL, cxp + 0.1, 0.8, czp); d1.rotation.z = 0.55;
    k.bx(0.015, 0.55, 0.015, 0x222222, cxp + 0.95, 1.05, czp); k.bx(0.18, 0.12, 0.18, 0x4a3220, cxp + 0.95, 0.87, czp); // hook crate
    // coal heap
    for (i = 0; i < 7; i++) k.sp(0.17 - (i % 3) * 0.02, 0x23232a, 0.5 + (i % 4) * 0.22, 0.12 + Math.floor(i / 4) * 0.16, 1.3 + (i % 3) * 0.12, { flatShading: true }, 0.8);
    // steel ingots / barrels
    for (i = 0; i < 6; i++) k.bx(0.42, 0.07, 0.12, 0x7a828e, 1.4 - (i % 2) * 0.04, i * 0.075 + 0.02, 1.35, { metalness: 0.6 });
    for (i = 0; i < 3; i++) k.cy(0.1, 0.1, 0.22, 8, WD, 0.2 + i * 0.25, 0.02, 1.7);
    // yard rails
    for (i = -1; i <= 1; i += 2) k.bx(0.04, 0.03, 1.8, IRONL, i * 0.12 + 0.2, 0.03, 1.1);
    if (lv >= 2) { k.bx(0.5, 0.35, 0.3, 0x7a828e, -1.6, 0.0, 0.7, { metalness: 0.5 }); }
    if (lv >= 3) { var pv = new THREE.Group(); pv.position.set(FW / 2 + 0.7, 0.5, fz + 0.1); g.add(pv); var fw = h.cyl(0.32, 0.32, 0.06, 12, IRON, { metalness: 0.5 }); fw.rotation.x = PI / 2; pv.add(fw); var sk = h.box(0.64, 0.05, 0.06, IRONL); pv.add(sk); k.pushAnim('spinners', { mesh: pv, axis: 'z', speed: 2.2 }); }
    return g;
  }

  root.V6_RURAL_INDUSTRY_BUILDERS = { paddy_field: paddy_field, ranch: ranch, hill_mine: hill_mine, steam_factory: steam_factory };
})(typeof window !== 'undefined' ? window : globalThis);
