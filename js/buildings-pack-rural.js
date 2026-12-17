/* 투두 빌리지 v6.6 — Rural & Industry Pack: paddy_field, ranch, hill_mine, steam_factory.
 * window.V6_RURAL_INDUSTRY_BUILDERS[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * Footprints fit inside the sim radii (2.05 / 2.15 / 1.95 / 2.25). Ground y=0, plinths dip to y=-0.25. */
(function (root) {
  'use strict';
  var PI = Math.PI;
  var WD = 0x7a5232, WL = 0xa87a4a, WDK = 0x4a3220, ST = 0x9a958a, STL = 0xb9b2a3, DIRT = 0x8a6a45,
    BRICK = 0xa8482f, BRICKD = 0x8a3a28, IRON = 0x2a2c33, IRONL = 0x4a4f58, STRAW = 0xe0bd62, GRASS = 0x5f9a48,
    EMER = 0x3f9a4a, GOLD = 0xd9b13c, WATER = 0x8fd6d0, GLS = { transparent: true, opacity: 0.6, roughness: 0.1, metalness: 0.2 },
    WATERO = { transparent: true, opacity: 0.82, roughness: 0.08, metalness: 0.25, emissive: 0x2a8a88, emissiveIntensity: 0.18 },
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
    k.grass = function (r, c) { k.cy(r, r + 0.05, 0.3, 14, c || GRASS, 0, -0.27, 0); };
    k.pushAnim = function (key, item) { if (!k.anim[key]) k.anim[key] = []; k.anim[key].push(item); };
    return k;
  }

  /* split-rail fence segment from (x1,z1) to (x2,z2) */
  function fence(k, x1, z1, x2, z2, c, skipGate) {
    var dx = x2 - x1, dz = z2 - z1, len = Math.sqrt(dx * dx + dz * dz), n = Math.max(1, Math.round(len / 0.5)), i, t, x, z;
    var ry = Math.atan2(dx, dz) - PI / 2;
    for (i = 0; i <= n; i++) { t = i / n; k.bx(0.06, 0.34, 0.06, c, x1 + dx * t, 0, z1 + dz * t); }
    if (skipGate) return;
    for (i = 0; i < 2; i++) {
      var m = k.bx(len, 0.04, 0.04, c, x1 + dx / 2, 0.14 + i * 0.13, z1 + dz / 2);
      m.rotation.y = ry;
    }
  }

  /* ============================== paddy_field ============================== */
  function paddy_field(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i, j;
    var rich = lv >= 2 || e >= 2;
    k.grass(2.0, 0x6aa84f);
    // terraces: three stepped plots descending toward +z
    var terr = [{ z: -1.05, y: 0.34, w: 3.1, d: 0.95 }, { z: 0.0, y: 0.17, w: 3.5, d: 1.0 }, { z: 1.08, y: 0.0, w: 3.7, d: 0.95 }];
    for (i = 0; i < terr.length; i++) {
      var T = terr[i];
      // earthen bund + stone retaining wall in later eras
      k.bx(T.w + 0.16, T.y + 0.12, T.d + 0.16, (rich && i > 0) ? STL : DIRT, 0, -0.1, T.z, rich && i > 0 ? { texRole: 'wall' } : undefined);
      k.bx(T.w - 0.1, 0.05, T.d - 0.1, WATER, 0, T.y + 0.03, T.z, WATERO);
      var cols = Math.round((T.w - 0.4) / 0.28), rows = e >= 2 ? 3 : 2;
      for (j = 0; j < cols; j++) {
        for (var r = 0; r < rows; r++) {
          var cx = (j / (cols - 1) - 0.5) * (T.w - 0.5);
          var cz = T.z + (r - (rows - 1) / 2) * 0.28;
          var ripe = (lv >= 2 || e >= 3) && ((i + j) % 2 === 0);
          k.cn(0.07, ripe ? 0.34 : 0.26, 5, ripe ? GOLD : EMER, cx, T.y + 0.05, cz);
          if (lv >= 3) k.cn(0.05, 0.2, 5, ripe ? 0xe8c652 : 0x58b25a, cx + 0.1, T.y + 0.05, cz + 0.07);
        }
      }
    }
    // wooden irrigation sluice channel along the right edge
    k.bx(0.2, 0.08, 2.9, WD, 1.62, 0.0, 0.0);
    k.bx(0.12, 0.03, 2.8, WATER, 1.62, 0.07, 0, WATERO);
    k.bx(0.06, 0.2, 0.3, WDK, 1.62, 0.04, -0.4); k.bx(0.3, 0.05, 0.06, WDK, 1.62, 0.24, -0.4); // sluice gate
    // field hut (원두막) on stilts, back-left
    var hx = -1.15, hz = -1.2, hy = 0.34;
    for (i = 0; i < 4; i++) k.bx(0.07, 0.62, 0.07, WD, hx + (i % 2 ? 0.3 : -0.3), hy, hz + (i < 2 ? 0.3 : -0.3));
    k.bx(0.8, 0.07, 0.8, WL, hx, hy + 0.62, hz);
    for (i = 0; i < 4; i++) k.bx(0.05, 0.4, 0.05, WD, hx + (i % 2 ? 0.34 : -0.34), hy + 0.69, hz + (i < 2 ? 0.34 : -0.34));
    k.roof(1.05, 0.38, 1.05, STRAW, hx, hy + 1.09, hz, 0, { texRole: 'roof_terracotta' });
    k.bx(0.04, 0.5, 0.5, WL, hx + 0.52, hy - 0.08, hz).rotation.z = 0.5; // ladder
    // scarecrow, front-left terrace
    var sx = -0.9, sz = 1.05;
    k.bx(0.05, 0.55, 0.05, WD, sx, 0.05, sz);
    k.bx(0.5, 0.05, 0.05, WD, sx, 0.4, sz);
    k.sp(0.08, 0xe9d3a0, sx, 0.66, sz);
    k.cy(0.15, 0.15, 0.02, 8, STRAW, sx, 0.72, sz); k.cy(0.07, 0.08, 0.07, 8, STRAW, sx, 0.74, sz);
    k.bx(0.2, 0.2, 0.06, 0xb04a3a, sx, 0.22, sz + 0.02);
    // era extras
    if (e >= 2) { // stone sluice wall + small haystack
      k.bx(0.32, 0.22, 0.36, ST, 1.62, -0.02, 0.6, { texRole: 'wall' });
      k.cy(0.14, 0.2, 0.3, 8, STRAW, 1.1, 0.0, 1.55); k.cn(0.15, 0.16, 8, STRAW, 1.1, 0.3, 1.55);
    }
    if (e >= 3 || lv >= 3) { // irrigation wheel
      var pv = new THREE.Group(); pv.position.set(1.9, 0.5, -0.4); g.add(pv);
      var wh = h.cyl(0.4, 0.4, 0.06, 12, WD); wh.rotation.x = PI / 2; pv.add(wh);
      for (i = 0; i < 4; i++) { var sp = h.box(0.8, 0.04, 0.05, WL); sp.rotation.z = i * PI / 4; pv.add(sp); }
      k.bx(0.08, 0.5, 0.08, WD, 1.9, 0, -0.4);
      k.pushAnim('spinners', { mesh: pv, axis: 'z', speed: 0.5 });
    }
    return g;
  }

  /* ================================= ranch ================================= */
  function cow(k, x, z, ry, spotted) {
    var c = new k.g.constructor();
    var body = spotted ? 0xf3ead6 : 0x6a4630, patch = spotted ? 0x4b3326 : 0xf3ead6;
    k.bx(0.3, 0.2, 0.52, body, 0, 0.18, 0, undefined, c);
    k.bx(0.12, 0.1, 0.1, patch, 0.08, 0.3, 0.1, undefined, c);
    k.bx(0.1, 0.12, 0.08, patch, -0.1, 0.22, -0.12, undefined, c);
    k.bx(0.18, 0.17, 0.18, body, 0, 0.3, 0.33, undefined, c);
    k.bx(0.12, 0.07, 0.07, 0xe9b6a4, 0, 0.27, 0.43, undefined, c);
    k.bx(0.025, 0.07, 0.025, 0xf5efe0, -0.09, 0.42, 0.33, undefined, c);
    k.bx(0.025, 0.07, 0.025, 0xf5efe0, 0.09, 0.42, 0.33, undefined, c);
    k.bx(0.03, 0.03, 0.02, 0x222222, -0.05, 0.34, 0.425, undefined, c);
    k.bx(0.03, 0.03, 0.02, 0x222222, 0.05, 0.34, 0.425, undefined, c);
    for (var i = 0; i < 4; i++) k.bx(0.06, 0.12, 0.06, body === 0x6a4630 ? 0x4a3020 : 0xe4d8bc, (i % 2 ? 0.1 : -0.1), 0, (i < 2 ? 0.18 : -0.18), undefined, c);
    k.put(c, x, 0, z, ry);
    return c;
  }
  function sheep(k, x, z, ry) {
    var c = new k.g.constructor();
    k.sp(0.17, 0xf7f4ec, 0, 0.22, 0, undefined, 0.85, c);
    k.sp(0.1, 0xf7f4ec, 0.06, 0.3, -0.06, undefined, 0.9, c);
    k.bx(0.1, 0.1, 0.12, 0x3b3430, 0, 0.26, 0.2, undefined, c);
    for (var i = 0; i < 4; i++) k.bx(0.035, 0.1, 0.035, 0x3b3430, (i % 2 ? 0.07 : -0.07), 0, (i < 2 ? 0.07 : -0.07), undefined, c);
    k.put(c, x, 0, z, ry);
    return c;
  }
  function ranch(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i;
    k.grass(2.1, 0x72b055);
    // split-rail paddock ~2.8 wide, open toward the barn at back
    var fc = e >= 3 ? 0xd8d2c4 : WL, x0 = -1.4, x1 = 1.4, z0 = -0.2, z1 = 1.85;
    fence(k, x0, z1, x1, z1, fc); fence(k, x0, z0, x0, z1, fc); fence(k, x1, z0, x1, z1, fc);
    fence(k, x0, z0, -0.35, z0, fc); fence(k, 0.35, z0, x1, z0, fc);
    k.bx(0.06, 0.4, 0.06, WDK, -0.35, 0, z0); k.bx(0.06, 0.4, 0.06, WDK, 0.35, 0, z0);
    // grass tufts
    for (i = 0; i < 8; i++) k.cn(0.07, 0.14, 5, 0x4f9a40, -1.2 + (i % 4) * 0.8, 0, 0.3 + Math.floor(i / 4) * 1.2 + (i % 3) * 0.1);
    // animals
    cow(k, -0.75, 1.0, 0.6, true); cow(k, 0.6, 0.7, -0.9, false); cow(k, 0.1, 1.5, 2.6, true);
    if (lv >= 2 || e >= 2) cow(k, -0.5, 0.35, 0.2, false);
    sheep(k, 0.95, 1.4, 1.2); sheep(k, -1.05, 0.5, -0.5); if (lv >= 3 || e >= 3) sheep(k, 0.4, 0.25, 0.3);
    // barn (red walls, timber trim, loft hay door)
    var by = 0, bz = -1.35, bw = 2.2, bd = 1.1;
    k.bx(bw + 0.1, 0.3, bd + 0.1, 0x9a9284, 0, -0.25, bz);
    k.bx(bw, 0.95, bd, 0xb03a2e, 0, by, bz, { texRole: 'wall' });
    for (i = -2; i <= 2; i++) k.bx(0.07, 0.95, 0.04, 0xf0e6d2, i * 0.45, by, bz + bd / 2 + 0.02);
    k.roof(bd + 0.35, 0.62, bw + 0.3, e >= 3 ? 0x4f5b6a : 0x6a3a2a, 0, by + 0.95, bz, PI / 2);
    k.bx(0.5, 0.55, 0.05, WDK, 0, 0, bz + bd / 2 + 0.03); k.bx(0.05, 0.55, 0.06, 0xf0e6d2, 0, 0, bz + bd / 2 + 0.05); // doors
    var rb = k.bx(0.4, 0.05, 0.06, 0xf0e6d2, 0, 0.3, bz + bd / 2 + 0.06); rb.rotation.z = 0.8;
    k.bx(0.3, 0.3, 0.05, WDK, 0, 1.0, bz + bd / 2 + 0.03); k.bx(0.2, 0.2, 0.06, STRAW, 0, 1.05, bz + bd / 2 + 0.05); // loft door
    k.bx(0.04, 0.04, 0.3, WDK, 0, 1.55, bz + bd / 2 + 0.15); // hoist beam
    // hay bales + trough
    for (i = 0; i < 5; i++) k.bx(0.3, 0.2, 0.22, STRAW, -1.45 + (i % 3) * 0.32 - (i > 2 ? 0.16 : 0), i > 2 ? 0.2 : 0, -0.55, { texRole: undefined });
    k.cy(0.18, 0.2, 0.3, 8, STRAW, 1.45, 0, -0.55); k.cn(0.19, 0.18, 8, STRAW, 1.45, 0.3, -0.55);
    k.bx(0.7, 0.14, 0.2, WD, 0.95, 0.0, 1.15); k.bx(0.6, 0.04, 0.12, WATER, 0.95, 0.12, 1.15, WATERO);
    if (e >= 2) { k.cy(0.28, 0.3, 0.9, 10, STL, 1.55, 0, -1.4, { texRole: 'wall' }); k.cn(0.32, 0.3, 10, 0x7a4a3a, 1.55, 0.9, -1.4); } // silo
    if (e >= 3 || lv >= 3) k.bx(0.5, 0.08, 0.2, 0xe8e2d2, -1.1, 0.28, -0.1); // sign board
    return g;
  }

  /* =============================== hill_mine =============================== */
  function hill_mine(THREE, h, era, level, anim) {
    var k = kit(THREE, h, anim), g = k.g, e = era >= 3 ? 3 : era >= 2 ? 2 : 1, lv = level || 1, i;
    k.grass(1.95, 0x6b9a55);
    var ROCK = 0x8b8a86, ROCKD = 0x6f6d6a;
    // granite hillside mound (back, -z)
    k.cy(1.5, 1.85, 0.55, 7, ROCK, 0, -0.1, -0.85, { flatShading: true });
    k.cy(1.15, 1.45, 0.55, 7, ROCKD, 0.05, 0.4, -0.95, { flatShading: true });
    k.cy(0.7, 1.0, 0.45, 6, ROCK, -0.1, 0.9, -1.05, { flatShading: true });
    k.sp(0.45, ROCK, 1.1, 0.35, -0.2, { flatShading: true }, 0.7); k.sp(0.32, ROCKD, -1.25, 0.25, -0.3, { flatShading: true }, 0.7);
    // tunnel portal facing +z, shored with dark timber
    var pz = -0.2;
    k.bx(0.78, 0.7, 0.22, 0x15110e, 0, 0, pz - 0.02);
    k.cy(0.39, 0.39, 0.22, 10, 0x15110e, 0, 0.7, pz - 0.02).rotation.x = PI / 2;
    k.bx(0.1, 0.88, 0.14, WDK, -0.46, 0, pz + 0.1); k.bx(0.1, 0.88, 0.14, WDK, 0.46, 0, pz + 0.1);
    k.bx(1.08, 0.12, 0.16, WDK, 0, 0.86, pz + 0.1);
    var arch = k.bx(0.3, 0.08, 0.14, WDK, -0.3, 1.0, pz + 0.1); arch.rotation.z = 0.7;
    var arch2 = k.bx(0.3, 0.08, 0.14, WDK, 0.3, 1.0, pz + 0.1); arch2.rotation.z = -0.7;
    k.bx(0.06, 0.06, 0.06, 0xffd88a, 0, 0.78, pz + 0.2, { emissive: 0xffc860, emissiveIntensity: 1.2 });
    // rails
    var railLen = 1.9;
    for (i = -1; i <= 1; i += 2) k.bx(0.04, 0.04, railLen, IRONL, i * 0.14, 0.03, pz + railLen / 2 + 0.1, { metalness: 0.5 });
    for (i = 0; i < 8; i++) k.bx(0.46, 0.03, 0.07, WDK, 0, 0.0, pz + 0.2 + i * 0.24);
    // minecart (loaded)
    var cz = pz + 1.0;
    k.bx(0.4, 0.2, 0.5, e >= 2 ? IRON : WD, 0, 0.1, cz, { metalness: e >= 2 ? 0.4 : 0.05 });
    k.bx(0.44, 0.04, 0.54, e >= 2 ? IRONL : WDK, 0, 0.3, cz);
    for (i = 0; i < 4; i++) k.cy(0.06, 0.06, 0.04, 8, IRON, (i % 2 ? 0.22 : -0.22), 0.01, cz + (i < 2 ? 0.17 : -0.17)).rotation.z = PI / 2;
    for (i = 0; i < 5; i++) k.sp(0.08, e >= 2 ? 0x8a5a3a : 0xb8b2a2, -0.12 + (i % 3) * 0.12, 0.34, cz - 0.12 + (i % 2) * 0.2, { flatShading: true });
    // ore piles
    for (i = 0; i < 6; i++) k.sp(0.12 + (i % 3) * 0.03, (e >= 2 && i % 2) ? 0x9b5a3a : 0xb8b2a2, -1.35 + (i % 3) * 0.28, 0.1 + Math.floor(i / 3) * 0.12, 0.75 + Math.floor(i / 3) * 0.08, { flatShading: true }, 0.8);
    k.bx(0.4, 0.2, 0.3, 0xa6a193, 1.3, 0, 0.9, { texRole: 'wall' }); k.bx(0.3, 0.2, 0.3, 0xb6b0a2, 1.35, 0.2, 0.9);
    // headframe + winch pulley (era-evolving)
    var hx = 1.2, hz = 0.1, mat = e >= 2 ? IRONL : WD, th = 1.5 + (e >= 2 ? 0.2 : 0);
    var o = e >= 2 ? { metalness: 0.4 } : undefined;
    for (i = 0; i < 2; i++) {
      var s = i ? 1 : -1;
      var a = k.bx(0.08, th, 0.08, mat, hx + s * 0.22, 0, hz + 0.2, o); a.rotation.z = -s * 0.13; a.position.x = hx + s * 0.14;
      var b = k.bx(0.08, th, 0.08, mat, hx + s * 0.22, 0, hz - 0.2, o); b.rotation.z = -s * 0.13; b.position.x = hx + s * 0.14;
    }
    k.bx(0.5, 0.06, 0.5, mat, hx, th * 0.55, hz, o); k.bx(0.5, 0.06, 0.5, mat, hx, th * 0.3, hz, o);
    k.bx(0.1, 0.1, 0.55, mat, hx, th - 0.02, hz, o);
    var pv = new THREE.Group(); pv.position.set(hx, th + 0.12, hz); g.add(pv);
    var wh = h.cyl(0.24, 0.24, 0.07, 12, e >= 2 ? IRON : WDK, e >= 2 ? { metalness: 0.5 } : undefined); wh.rotation.x = PI / 2; pv.add(wh);
    for (i = 0; i < 3; i++) { var sp = h.box(0.5, 0.04, 0.05, e >= 2 ? IRONL : WL); sp.rotation.z = i * PI / 3; pv.add(sp); }
    k.pushAnim('spinners', { mesh: pv, axis: 'z', speed: e >= 3 ? 2.6 : 1.4 });
    k.bx(0.02, th * 0.6, 0.02, 0x2a2420, hx, 0.3, hz); // hoist rope
    k.bx(0.2, 0.14, 0.2, WD, hx, 0.08, hz);          // bucket
    // lanterns / props
    k.bx(0.06, 0.5, 0.06, WDK, -0.75, 0, pz + 0.6); k.sp(0.07, 0xffd88a, -0.75, 0.55, pz + 0.6, { emissive: 0xffc860, emissiveIntensity: 1.0 });
    if (lv >= 2) { for (i = 0; i < 3; i++) k.bx(0.22, 0.05, 0.05, WD, -1.5, i * 0.06 + 0.02, -0.2 + i * 0.02); k.bx(0.3, 0.3, 0.3, WD, -1.2, 0, 0.2); }
    // Era 3: red-brick steam engine shed + smoking stack
    if (e >= 3) {
      var sx = 1.25, sz = 1.2;
      k.bx(0.9, 0.55, 0.65, BRICK, sx, 0, sz, { texRole: 'wall_brick' });
      k.roof(0.8, 0.28, 0.9, 0x3b4452, sx, 0.55, sz, PI / 2);
      k.bx(0.2, 0.28, 0.04, WDK, sx, 0, sz + 0.34); k.bx(0.18, 0.14, 0.04, 0xffb55a, sx - 0.28, 0.25, sz + 0.34, SKY);
      k.cy(0.09, 0.12, 1.0, 8, BRICKD, sx - 0.25, 0.4, sz - 0.1, { texRole: 'wall_brick' }); k.bx(0.28, 0.06, 0.28, STL, sx - 0.25, 1.38, sz - 0.1);
      k.pushAnim('chimneys', { x: sx - 0.25, y: 1.5, z: sz - 0.1 });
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
