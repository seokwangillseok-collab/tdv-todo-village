/* TDV v15 — European Old-Town Architectural Builder Pack (12 standalone builders)
 * window.V6_BUILDERS_OLDTOWN[type] = function (THREE, h, era, level, anim) -> THREE.Group
 * Era 1 Medieval Old-Town: stone_archway, cobbler_row, herb_cloister, cheese_cellar
 * Era 2 Renaissance Florence: florentine_loggia, silversmith_palazzo, trattoria_courtyard, fresco_chapel
 * Era 3 Modern Paris/Dresden: haussmann_corner, patisserie_arcade, baroque_townhouse, iron_conservatory
 * Facades face +Z; plinths reach y = -0.30; all geometries/materials reuse h AssetCache.
 */
(function (root) {
  'use strict';

  var PI = Math.PI, OCT = PI / 8, PL = { noTex: true };
  var IR = { metalness: 0.62, roughness: 0.38, noTex: true };
  var GD = { metalness: 0.68, roughness: 0.28, noTex: true };
  var CU = { metalness: 0.38, roughness: 0.44, noTex: true };
  var LN = { emissive: 0xffa838, emissiveIntensity: 0.95, roughness: 0.32, noTex: true };
  var EM = { emissive: 0xff5a18, emissiveIntensity: 1.1, roughness: 0.4, noTex: true };
  var GL = { transparent: true, opacity: 0.44, roughness: 0.16, metalness: 0.12, noTex: true };
  var WT = { transparent: true, opacity: 0.78, roughness: 0.1, metalness: 0.14, noTex: true };
  var MB = { roughness: 0.62, metalness: 0.04, noTex: true };

  var C_IR = 0x262d34, C_GD = 0xdba840, C_CU = 0x4e9682, C_OAK = 0x7a502e, C_TM = 0x4d311d;
  var C_DR = 0x422a1a, C_CY = 0x295932, C_FL = 0x467e3e, C_GS = 0x95dfd0, C_GK = 0xbbe2f0;

  var PALS = [
    null,
    { wall: 0xdccaa8, wallTex: 'wall_medieval', stone: 0x9c9484, cap: 0xbcb4a4, stoneTex: 'wall_renaissance',
      roof: 0x9c553b, roofAlt: 0xb56642, roofTex: 'roof_terracotta', brick: 0x924836, shutter: 0x5c3626,
      accent: 0xb83c32, cream: 0xe8dcc2, trim: 0xb5aa96, flower: 0xd95048, slate: 0x47525e },
    { wall: 0xf0e1c4, wallTex: 'wall_renaissance', stone: 0xc4baa6, cap: 0xe2d9c6, stoneTex: 'wall_renaissance',
      roof: 0xc45a3c, roofAlt: 0xd06844, roofTex: 'roof_terracotta', brick: 0xa44e38, shutter: 0x2b6242,
      accent: 0xb62e34, cream: 0xf4ead4, trim: 0xd8ceb8, flower: 0xe05468, slate: 0x445264 },
    { wall: 0xeee6d6, wallTex: 'wall_haussmann', stone: 0xd0c9bc, cap: 0xede7dc, stoneTex: 'wall_haussmann',
      roof: 0x3b485a, roofAlt: 0x48566a, roofTex: 'roof_mansard', brick: 0x8e4234, shutter: 0x243b54,
      accent: 0x84283c, cream: 0xf6efe0, trim: 0xe4dccb, flower: 0xd84660, slate: 0x364356 }
  ];

  function kit(THREE, h, era, level, anim) {
    var E = era >= 3 ? 3 : era >= 2 ? 2 : 1, L = level >= 3 ? 3 : level >= 2 ? 2 : 1;
    var P = PALS[E], G = new THREE.Group();
    var stTex = { texRole: E === 3 ? 'wall_haussmann' : 'wall_renaissance' }, wTex = { texRole: P.wallTex };

    function put(m, x, y, z, ry, par) { m.position.set(x, y, z); if (ry) m.rotation.y = ry; (par || G).add(m); return m; }
    function piv(x, y, z, ry, par) { return put(new THREE.Group(), x, y, z, ry, par); }
    function bx(w, hh, d, c, x, y, z, o, par) { return put(h.box(w, hh, d, c, o || PL), x, y + hh * 0.5, z, 0, par); }
    function cy(rt, rb, hh, s, c, x, y, z, o, par, ry) { return put(h.cyl(rt, rb, hh, s || 8, c, o || PL), x, y + hh * 0.5, z, ry, par); }
    function cn(r, hh, s, c, x, y, z, o, par, ry) { return put(h.cone(r, hh, s || 8, c, o || PL), x, y + hh * 0.5, z, ry, par); }
    function sp(r, c, x, y, z, o, sx, sy, sz, par) {
      var m = put(h.sphere(r, 9, 7, c, o || PL), x, y, z, 0, par);
      if (sx !== undefined) m.scale.set(sx, sy !== undefined ? sy : sx, sz !== undefined ? sz : sx);
      return m;
    }
    function disc(r, t, s, c, x, y, z, o, par) { var m = put(h.cyl(r, r, t, s || 12, c, o || PL), x, y, z, 0, par); m.rotation.x = PI * 0.5; return m; }
    function beam(a, b, w, hh, c, o, par) {
      var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (len < 0.0001) return null;
      var m = h.box(w, hh || w, len, c, o || PL);
      m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(dx, dz); m.rotation.x = -Math.atan2(dy, Math.sqrt(dx * dx + dz * dz));
      return put(m, (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5, 0, par);
    }
    function plinth(w, d, tx) {
      var tr = tx ? { texRole: tx } : stTex;
      bx(w, 0.36, d, P.stone, 0, -0.30, 0, tr); bx(w + 0.08, 0.05, d + 0.08, P.cap, 0, 0.02, 0, tr);
    }
    function octPlinth(r) {
      cy(r, r * 1.04, 0.36, 8, P.stone, 0, -0.30, 0, stTex, null, OCT);
      cy(r + 0.05, r + 0.05, 0.05, 8, P.cap, 0, 0.02, 0, stTex, null, OCT);
    }
    function gable(w, hh, d, c, x, y, z, alongX, tx) {
      var ro = { flatShading: true, texRole: tx || P.roofTex };
      return put(alongX ? h.gableRoof(d, hh, w, c, ro) : h.gableRoof(w, hh, d, c, ro), x, y, z, alongX ? PI * 0.5 : 0);
    }
    function mansard(w, hh, d, c, x, y, z, tx) { return put(h.mansardRoof(w, hh, d, c, { flatShading: true, texRole: tx || 'roof_mansard' }), x, y, z); }
    function pane(w, hh, d, x, y, z, ry, par) {
      var m = h.box(w, hh, d || 0.028, 0xffe4a1, PL); m.material = h.winMat(); m.castShadow = false;
      return put(m, x, y + hh * 0.5, z, ry, par);
    }
    function glowDisc(r, d, x, y, z, par) {
      var m = h.cyl(r, r, d || 0.03, 12, 0xffe4a1, PL); m.material = h.winMat(); m.castShadow = false; m.rotation.x = PI * 0.5;
      return put(m, x, y, z, 0, par);
    }
    function win(x, y, z, ry, w, hh, sh, fl) { h.addWindow(G, x, y, z, ry || 0, w || 0.24, hh || 0.30, sh, fl); }
    function dormer(x, y, z, ry, wc, rc) { h.addDormer(G, x, y, z, ry || 0, wc || P.cream, rc || P.roof); }
    function chimney(x, y, z, hh, bc) { h.addChimney(G, x, y, z, hh || 0.55, bc || P.brick, anim); }
    function tChim(x, y, z) { if (anim && anim.chimneys) anim.chimneys.push({ x: x, y: y, z: z }); }
    function tBan(m, ph) { if (anim && anim.banners) anim.banners.push({ mesh: m, phase: ph || 0 }); return m; }
    function tEmb(m) { if (anim && anim.glowEmbers) anim.glowEmbers.push(m); return m; }
    function tSpin(m, ax, sv) { if (anim && anim.spinners) anim.spinners.push({ mesh: m, axis: ax || 'y', speed: sv || 0.42 }); return m; }
    function tClk(mn, hr, sv) { if (anim && anim.clockHands) anim.clockHands.push({ minute: mn, hour: hr, speed: sv || 0.34 }); }
    function tSpk(m) { if (anim && anim.sparkles) anim.sparkles.push(m); return m; }

    function slimWin(x, y, z, ry, w, hh, fc, sh, arched, fl) {
      var p = piv(x, y, z, ry);
      if (sh) bx(w + 0.22, hh + 0.01, 0.02, sh, 0, 0, 0.004, PL, p);
      bx(w + 0.055, hh + 0.055, 0.036, fc || P.trim, 0, -0.028, 0.014, PL, p);
      pane(w, hh, 0.028, 0, 0, 0.024, 0, p);
      if (arched) glowDisc(w * 0.5, 0.03, 0, hh, 0.025, p);
      if (fl) bx(w + 0.06, 0.075, 0.09, fl, 0, -0.08, 0.05, PL, p);
      return p;
    }
    function openArch(x, y, z, span, depth, thick, sc, tx, ry, segs) {
      var n = segs || 3, p = piv(x, y, z, ry), R = span * 0.5 + thick * 0.44;
      var segLen = 2 * R * Math.sin(PI / (n * 2)) * 1.18, opt = tx ? { texRole: tx } : PL;
      for (var i = 0; i < n; i++) {
        var th = (i + 0.5) * (PI / n), key = (i === ((n - 1) >> 1));
        var m = h.box(segLen, key ? thick * 1.28 : thick, key ? depth + 0.035 : depth, sc, opt);
        m.position.set(-Math.cos(th) * R, Math.sin(th) * R, 0); m.rotation.z = th - PI * 0.5; p.add(m);
      }
      return p;
    }
    function col(x, y, z, hh, r, sc, cc) {
      cy(r * 0.9, r * 1.04, hh - 0.05, 8, sc || P.cream, x, y, z);
      bx(r * 2.6, 0.05, r * 2.6, cc || P.cap, x, y + hh - 0.05, z);
    }
    function cypress(x, y, z, s) { s = s || 1; cy(0.026 * s, 0.038 * s, 0.14 * s, 5, C_TM, x, y, z); cn(0.13 * s, 0.66 * s, 7, C_CY, x, y + 0.11 * s, z); }
    function lantern(x, y, z, hang) {
      if (hang) cy(0.012, 0.012, 0.14, 5, C_IR, x, y + 0.08, z, IR);
      else cy(0.018, 0.026, 0.40, 6, C_IR, x, y - 0.40, z, IR);
      tEmb(sp(0.05, 0xffd278, x, y + 0.025, z, LN)); cn(0.07, 0.055, 4, C_IR, x, y + 0.065, z, IR);
    }
    function banner(x, y, z, w, hh, c, ph, ry, hang) {
      var p = piv(x, y, z, ry);
      if (hang) { bx(w + 0.04, 0.024, 0.024, C_IR, 0, 0, 0, IR, p); bx(w, hh, 0.022, c, 0, -hh, 0, PL, p); }
      else { bx(w, hh, 0.022, c, w * 0.5, -hh * 0.5, 0, PL, p); bx(w, 0.028, 0.026, C_GD, w * 0.5, -hh * 0.5, 0, GD, p); }
      return tBan(p, ph);
    }
    function awning(x, y, z, w, d, cA, cB, n) {
      var p = piv(x, y, z, 0), cnt = n || 5, sw = w / cnt;
      for (var i = 0; i < cnt; i++) bx(sw + 0.004, 0.026, d, i % 2 ? cB : cA, -w * 0.5 + sw * (i + 0.5), 0, d * 0.48, PL, p).rotation.x = 0.38;
      bx(w, 0.05, 0.024, cA, 0, -d * 0.24, d * 0.92, PL, p);
    }
    function barrel(x, y, z, lie, c) {
      var p = piv(x, y, z, 0);
      cy(0.095, 0.095, 0.22, 8, c || C_OAK, 0, 0, 0, PL, p); cy(0.104, 0.104, 0.03, 8, C_IR, 0, 0.095, 0, IR, p);
      if (lie) { p.position.set(x + 0.11, y + 0.095, z); p.rotation.z = PI * 0.5; }
    }
    function rail(x0, z0, x1, z1, y, hh, posts) {
      beam([x0, y + hh, z0], [x1, y + hh, z1], 0.024, 0.024, C_IR, IR);
      var cnt = Math.max(2, posts || 3);
      for (var i = 0; i < cnt; i++) { var t = i / (cnt - 1); cy(0.011, 0.012, hh, 5, C_IR, x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, IR); }
    }
    function vane(x, y, z) {
      var p = piv(x, y, z, 0);
      cy(0.012, 0.016, 0.26, 5, C_IR, 0, 0, 0, IR, p);
      bx(0.24, 0.022, 0.036, C_GD, 0, 0.22, 0, GD, p); bx(0.06, 0.07, 0.016, P.accent, -0.10, 0.19, 0, PL, p);
      return tSpin(p, 'y', 0.42);
    }
    return {
      g: G, E: E, L: L, P: P, stTex: stTex, wTex: wTex, put: put, piv: piv, bx: bx, cy: cy, cn: cn, sp: sp, disc: disc,
      beam: beam, plinth: plinth, octPlinth: octPlinth, gable: gable, mansard: mansard, pane: pane, glowDisc: glowDisc,
      win: win, dormer: dormer, chimney: chimney, tChim: tChim, tBan: tBan, tEmb: tEmb, tSpin: tSpin, tClk: tClk, tSpk: tSpk,
      slimWin: slimWin, openArch: openArch, col: col, cypress: cypress, lantern: lantern, banner: banner, awning: awning,
      barrel: barrel, rail: rail, vane: vane
    };
  }

  function def(fn) {
    return function (THREE, h, era, level, anim) { var k = kit(THREE, h, era, level, anim); fn(k, h); return k.g; };
  }

  /* ==================== ERA 1: MEDIEVAL OLD-TOWN (4) ==================== */

  /* 1. stone_archway — Provencal arched stone passage gatehouse */
  var stone_archway = def(function (k) {
    var P = k.P, E = k.E, L = k.L, pierC = E === 1 ? 0xa39884 : (E === 2 ? 0xc8bca6 : 0xded8ca);
    var galC = E === 1 ? 0xe0cea8 : (E === 2 ? 0xf0ddb8 : 0xf2ece0);
    k.plinth(2.44, 1.84);
    k.bx(0.92, 0.03, 1.88, E === 3 ? 0xb5b2a8 : 0x8d8474, 0, 0.055, 0, k.stTex);
    [-0.78, 0.78].forEach(function (sx) {
      k.bx(0.68, 1.06, 1.24, pierC, sx, 0.06, 0, k.stTex);
      k.bx(0.76, 0.24, 1.32, P.stone, sx, 0.06, 0, k.stTex);
    });
    k.bx(2.36, 0.09, 1.34, P.cap, 0, 1.08, 0, k.stTex);
    k.openArch(0, 0.56, 0.57, 0.86, 0.16, 0.13, P.cap, P.stoneTex, 0, 5);
    k.openArch(0, 0.56, -0.57, 0.86, 0.16, 0.13, P.cap, P.stoneTex, 0, 3);
    k.bx(0.96, 0.18, 1.20, pierC, 0, 0.96, 0, k.stTex);
    k.bx(2.26, 0.72, 1.36, galC, 0, 1.16, 0, k.wTex);
    if (E <= 2) {
      k.bx(2.32, 0.06, 1.42, C_TM, 0, 1.16, 0); k.bx(2.32, 0.06, 1.42, C_TM, 0, 1.83, 0);
      k.bx(0.065, 0.72, 0.065, C_TM, -1.12, 1.16, 0.67); k.bx(0.065, 0.72, 0.065, C_TM, 1.12, 1.16, 0.67);
      k.beam([-1.08, 1.22, 0.69], [-0.40, 1.84, 0.69], 0.045, 0.045, C_TM);
      k.beam([1.08, 1.22, 0.69], [0.40, 1.84, 0.69], 0.045, 0.045, C_TM);
    } else k.bx(2.34, 0.07, 1.44, P.cap, 0, 1.82, 0, k.stTex);
    if (E === 3) k.mansard(2.40, 0.56, 1.50, P.roof, 0, 1.88, 0, 'roof_mansard');
    else k.gable(2.48, 0.74, 1.54, E === 1 ? 0x8f4d35 : P.roof, 0, 1.88, 0, true, 'roof_terracotta');
    k.win(-0.58, 1.52, 0.70, 0, 0.24, 0.28, P.shutter, E >= 2 ? P.flower : null);
    k.slimWin(0, 1.38, 0.69, 0, 0.22, 0.26, C_TM, null, true);
    k.slimWin(0.58, 1.38, 0.69, 0, 0.24, 0.28, C_TM, P.shutter);
    k.slimWin(0, 1.38, -0.69, PI, 0.24, 0.26, C_TM);
    k.lantern(0, 0.79, 0.32, true);
    k.beam([-0.92, 1.66, 0.68], [-0.92, 1.66, 0.96], 0.026, 0.026, C_IR, IR);
    k.banner(-0.92, 1.64, 0.92, 0.24, 0.44, P.accent, 0.4, 0, true);
    if (L >= 2) {
      k.dormer(0, 2.14, 0.56, 0, galC, P.roof);
      [-0.50, 0.50].forEach(function (bxp) { k.cy(0.055, 0.07, 0.24, 6, P.cap, bxp, 0.06, 0.74, k.stTex); });
    }
    if (L >= 3) {
      k.cy(0.27, 0.29, 1.24, 8, pierC, 1.04, 1.06, 0.46, k.stTex);
      k.cy(0.31, 0.31, 0.06, 8, P.cap, 1.04, 2.26, 0.46, k.stTex);
      k.cn(0.35, 0.56, 8, E === 3 ? P.slate : P.roof, 1.04, 2.32, 0.46, { flatShading: true, texRole: P.roofTex });
      k.pane(0.10, 0.22, 0.04, 1.04, 1.88, 0.73, 0); k.vane(1.04, 2.86, 0.46);
    }
  });

  /* 2. cobbler_row — Twin narrow 2-story stepped medieval half-timbered townhouses */
  var cobbler_row = def(function (k) {
    var P = k.P, E = k.E, L = k.L, hL = 1.48, hR = 1.74;
    var wL = E === 1 ? 0xeadac0 : (E === 2 ? 0xf3e4c8 : 0xf0e9da);
    var wR = E === 1 ? 0xd9bc8a : (E === 2 ? 0xe8bd76 : 0xe4dac6);
    k.plinth(2.38, 1.88);
    k.bx(1.02, 0.68, 1.34, P.cap, -0.52, 0.06, -0.06, k.stTex);
    k.bx(1.06, hL - 0.68, 1.40, wL, -0.52, 0.74, -0.04, k.wTex);
    k.bx(1.00, 0.74, 1.38, E === 1 ? 0xcab898 : wR, 0.50, 0.06, -0.04, k.wTex);
    k.bx(1.04, hR - 0.74, 1.44, wR, 0.50, 0.80, -0.02, k.wTex);
    if (E <= 2) {
      var bc = E === 1 ? C_TM : P.cap;
      k.bx(1.10, 0.055, 1.44, bc, -0.52, 0.72, -0.04); k.bx(1.08, 0.055, 1.48, bc, 0.50, 0.78, -0.02);
      if (E === 1) {
        k.bx(0.06, hL - 0.68, 0.06, C_TM, -1.03, 0.74, 0.65);
        k.bx(0.06, hR - 0.74, 0.06, C_TM, 0.01, 0.80, 0.69); k.bx(0.06, hR - 0.74, 0.06, C_TM, 0.99, 0.80, 0.69);
        k.beam([0.04, 0.84, 0.70], [0.96, 1.70, 0.70], 0.045, 0.045, C_TM);
      }
    }
    if (E === 3) {
      k.mansard(1.14, 0.46, 1.50, P.roof, -0.52, hL + 0.06, -0.04);
      k.mansard(1.12, 0.52, 1.54, P.roofAlt, 0.50, hR + 0.06, -0.02);
    } else {
      k.gable(1.18, 0.68, 1.54, E === 1 ? 0x9b4f36 : P.roof, -0.52, hL + 0.06, -0.04, false, 'roof_terracotta');
      k.gable(1.16, 0.78, 1.58, E === 1 ? 0xb45e3c : P.roofAlt, 0.50, hR + 0.06, -0.02, false, 'roof_terracotta');
    }
    k.bx(0.28, 0.50, 0.05, C_DR, -0.80, 0.06, 0.62); k.bx(0.30, 0.52, 0.05, C_DR, 0.26, 0.06, 0.66);
    k.slimWin(-0.34, 0.22, 0.62, 0, 0.40, 0.32, C_TM);
    k.slimWin(0.72, 0.24, 0.66, 0, 0.24, 0.30, C_TM, P.shutter);
    k.awning(-0.46, 0.64, 0.64, 0.96, 0.34, 0xc23832, 0xf6ebd4, 4);
    k.bx(0.56, 0.48, 0.24, wR, 0.50, 1.02, 0.78, k.wTex);
    k.gable(0.64, 0.20, 0.30, P.roof, 0.50, 1.50, 0.78);
    k.pane(0.42, 0.34, 0.03, 0.50, 1.09, 0.90);
    k.pane(0.16, 0.34, 0.03, 0.22, 1.09, 0.78, -PI * 0.5); k.pane(0.16, 0.34, 0.03, 0.78, 1.09, 0.78, PI * 0.5);
    k.win(-0.52, 1.14, 0.68, 0, 0.26, 0.30, P.shutter, 0xe24b56);
    k.slimWin(0.50, 1.94, 0.72, 0, 0.18, 0.22, C_TM, null, true);
    k.chimney(-0.02, hL + 0.46, -0.34, 0.58); k.bx(0.42, 0.14, 0.18, C_OAK, -0.34, 0.06, 0.80);
    if (L >= 2) {
      k.beam([-1.04, 0.92, 0.62], [-1.04, 0.92, 0.94], 0.025, 0.025, C_IR, IR);
      k.banner(-1.04, 0.90, 0.88, 0.22, 0.24, 0x9c3228, 1.1, PI * 0.5, true);
      k.dormer(-0.52, hL + 0.34, 0.44, 0, wL, P.roof);
    }
    if (L >= 3) { k.lantern(0.02, 0.64, 0.74, true); k.barrel(0.92, 0.06, 0.78); }
  });

  /* 3. herb_cloister — U-shaped arched stone monastery cloister & inner herb garden */
  var herb_cloister = def(function (k) {
    var P = k.P, E = k.E, L = k.L, clC = E === 1 ? 0xb5aa96 : (E === 2 ? 0xd8cdb8 : 0xe4ded0);
    var rfC = E === 3 ? P.slate : (E === 1 ? 0xa3563a : 0xc45a3c);
    k.plinth(2.66, 2.54);
    k.bx(2.44, 0.03, 2.34, P.cap, 0, 0.055, 0, k.stTex);
    k.bx(1.36, 0.035, 1.24, 0x5d8d4a, 0, 0.07, 0.22);
    k.bx(2.40, 0.96, 0.56, clC, 0, 0.06, -0.88, k.stTex);
    k.gable(2.50, 0.52, 0.68, rfC, 0, 1.02, -0.88, true);
    k.slimWin(-0.62, 0.42, -0.59, 0, 0.22, 0.30, P.stone, null, true);
    k.slimWin(0.62, 0.42, -0.59, 0, 0.22, 0.30, P.stone, null, true);
    k.bx(0.28, 0.48, 0.05, C_DR, 0, 0.06, -0.59);
    // U-shaped outer enclosure walls + arched cloister arcade wings
    [-1, 1].forEach(function (s) {
      k.bx(0.16, 0.78, 1.54, clC, s * 1.14, 0.06, 0.14, k.stTex);
      k.bx(0.84, 0.34, 0.14, clC, s * 0.78, 0.06, 1.14, k.stTex);
      [-0.44, 0.18, 0.80].forEach(function (cz) { k.cy(0.038, 0.044, 0.56, 8, P.cream, s * 0.76, 0.08, cz); });
      k.bx(0.11, 0.055, 1.38, P.cap, s * 0.76, 0.62, 0.18, k.stTex);
      k.openArch(s * 0.76, 0.52, -0.13, 0.54, 0.10, 0.075, P.cap, P.stoneTex, PI * 0.5, 3);
      k.openArch(s * 0.76, 0.52, 0.49, 0.54, 0.10, 0.075, P.cap, P.stoneTex, PI * 0.5, 3);
      k.bx(0.56, 0.06, 1.62, rfC, s * 0.95, 0.72, 0.18, { flatShading: true, texRole: P.roofTex }).rotation.z = s * 0.26;
    });
    // Central miniature stone fountain + manicured low hedges + twin cypresses
    k.cy(0.24, 0.27, 0.16, 8, P.cap, 0, 0.08, 0.20, k.stTex);
    k.cy(0.20, 0.20, 0.025, 8, 0x45b6c8, 0, 0.22, 0.20, WT);
    k.cy(0.045, 0.058, 0.24, 6, P.cap, 0, 0.14, 0.20);
    k.tSpk(k.sp(0.036, 0xcff6ff, 0, 0.42, 0.20, { emissive: 0x8ae8ff, emissiveIntensity: 0.75, noTex: true }));
    [[-0.44, -0.18], [0.44, -0.18], [-0.44, 0.58], [0.44, 0.58]].forEach(function (b, i) {
      k.bx(0.32, 0.10, 0.28, i % 2 ? 0x528846 : C_FL, b[0], 0.09, b[1]);
    });
    k.cypress(-0.98, 0.07, 1.04, 1.08); k.cypress(0.98, 0.07, 1.04, 1.08);
    if (L >= 2) {
      k.bx(0.34, 0.34, 0.12, clC, 0, 1.48, -0.88, k.stTex);
      k.gable(0.42, 0.16, 0.18, rfC, 0, 1.82, -0.88);
      k.cy(0.04, 0.065, 0.11, 7, C_GD, 0, 1.54, -0.88, GD);
      k.lantern(-0.38, 0.56, 1.14); k.lantern(0.38, 0.56, 1.14);
    }
    if (L >= 3) { k.chimney(0.84, 1.02, -0.96, 0.52); k.sp(0.04, 0x9b6fd0, -0.44, 0.21, 0.58); k.sp(0.04, 0xe4b848, 0.44, 0.21, 0.58); }
  });

  /* 4. cheese_cellar — Thick-walled Provencal vaulted limestone cellar house */
  var cheese_cellar = def(function (k) {
    var P = k.P, E = k.E, L = k.L;
    var caveC = E === 1 ? 0xa69b86 : (E === 2 ? 0xc8baa0 : 0xdad3c4);
    var loftC = E === 1 ? 0xdccaa8 : (E === 2 ? 0xecd8b2 : 0xefe7d6);
    k.plinth(2.48, 2.08);
    k.bx(1.94, 0.80, 1.44, caveC, -0.06, 0.06, -0.18, k.stTex);
    k.bx(0.22, 0.72, 0.24, P.stone, -1.04, 0.06, 0.44, k.stTex); k.bx(0.22, 0.72, 0.24, P.stone, 0.92, 0.06, 0.44, k.stTex);
    k.bx(2.04, 0.07, 1.52, P.cap, -0.06, 0.84, -0.18, k.stTex);
    k.openArch(-0.24, 0.44, 0.55, 0.58, 0.14, 0.10, P.cap, P.stoneTex, 0, 5);
    k.bx(0.54, 0.46, 0.06, C_DR, -0.24, 0.06, 0.54); k.disc(0.27, 0.06, 10, C_DR, -0.24, 0.52, 0.54);
    k.bx(0.54, 0.03, 0.08, C_IR, -0.24, 0.28, 0.55, IR);
    k.slimWin(0.54, 0.30, 0.55, 0, 0.26, 0.26, P.cap, P.shutter, true);
    k.bx(1.74, 0.56, 1.30, loftC, -0.06, 0.91, -0.18, k.wTex);
    k.win(-0.44, 1.18, 0.49, 0, 0.24, 0.26, P.shutter, E >= 2 ? 0xf2c94c : null);
    k.bx(0.28, 0.34, 0.05, C_OAK, 0.30, 1.00, 0.48);
    k.beam([0.30, 1.42, 0.46], [0.30, 1.42, 0.82], 0.055, 0.055, C_TM);
    k.cy(0.012, 0.012, 0.24, 4, 0xcab690, 0.30, 1.18, 0.78);
    if (E === 3) k.mansard(1.90, 0.50, 1.46, P.roof, -0.06, 1.47, -0.18);
    else k.gable(2.00, 0.72, 1.50, E === 1 ? 0x8a5838 : P.roof, -0.06, 1.47, -0.18, true, 'roof_terracotta');
    k.chimney(-0.70, 1.46, -0.52, 0.58); k.lantern(-0.62, 0.66, 0.62, true);
    // Stacked oak aging barrels & golden-waxed cheese wheels outside
    k.barrel(0.62, 0.06, 0.76); k.barrel(0.84, 0.06, 0.74, false, 0x6b4324); k.barrel(0.62, 0.28, 0.76, true);
    k.bx(0.58, 0.16, 0.24, C_OAK, -0.82, 0.06, 0.78);
    k.cy(0.085, 0.085, 0.06, 10, 0xf2c84b, -0.96, 0.22, 0.78);
    k.cy(0.085, 0.085, 0.06, 10, 0xe8b438, -0.78, 0.22, 0.78);
    k.cy(0.075, 0.075, 0.055, 10, 0xc23c34, -0.86, 0.28, 0.78);
    if (L >= 2) {
      k.cy(0.03, 0.035, 0.64, 5, C_TM, 1.12, 0.06, 0.22); k.cy(0.03, 0.035, 0.64, 5, C_TM, 1.12, 0.06, -0.42);
      k.bx(0.38, 0.05, 0.78, E === 3 ? P.roof : 0xb45c3c, 1.04, 0.72, -0.10, { flatShading: true, texRole: P.roofTex }).rotation.z = -0.32;
      k.dormer(0.28, 1.72, 0.34, 0, loftC, P.roof);
    }
    if (L >= 3) {
      k.beam([0.96, 1.16, 0.42], [1.24, 1.16, 0.42], 0.025, 0.025, C_IR, IR);
      k.banner(1.18, 1.14, 0.42, 0.20, 0.22, 0xe8b438, 2.0, 0, true);
      k.cy(0.085, 0.085, 0.06, 10, 0xf2c84b, -0.64, 0.22, 0.78);
    }
  });

  /* ==================== ERA 2: RENAISSANCE FLORENCE (4) ==================== */

  /* 5. florentine_loggia — Sunlit 3-arch Florentine stone loggia (Loggia dei Lanzi) */
  var florentine_loggia = def(function (k) {
    var P = k.P, E = k.E, L = k.L, rfC = E === 3 ? P.slate : 0xc65b3c;
    var pietra = E === 1 ? 0xa9a090 : (E === 2 ? 0xcac2b2 : 0xddd7ca);
    var ochre = E === 1 ? 0xd4b278 : (E === 2 ? 0xebc272 : 0xefe5d0);
    k.plinth(2.68, 2.04);
    k.bx(2.50, 0.14, 1.62, pietra, 0, 0.06, -0.06, k.stTex);
    k.bx(2.34, 0.07, 0.24, P.cream, 0, 0.06, 0.84, k.stTex);
    k.bx(2.38, 1.24, 0.26, ochre, 0, 0.20, -0.72, k.stTex);
    [-1.11, -0.37, 0.37, 1.11].forEach(function (cx) { k.col(cx, 0.20, 0.62, 0.80, 0.058, P.cream, pietra); });
    [-0.74, 0, 0.74].forEach(function (ax, i) {
      k.slimWin(ax, 0.56, -0.59, 0, 0.28, 0.44, pietra, null, true);
      k.openArch(ax, 0.96, 0.62, 0.64, 0.14, 0.095, pietra, P.stoneTex, 0, 3);
      var sc = i === 1 ? 1.14 : 0.94;
      k.bx(0.20 * sc, 0.26 * sc, 0.20 * sc, pietra, ax, 0.20, 0.08, MB);
      k.cy(0.055 * sc, 0.075 * sc, 0.14 * sc, 8, 0xf7f5ef, ax, 0.20 + 0.26 * sc, 0.08, MB);
      k.sp(0.058 * sc, 0xf7f5ef, ax, 0.20 + 0.45 * sc, 0.08, MB);
    });
    k.openArch(-1.11, 0.96, -0.02, 1.06, 0.14, 0.095, pietra, P.stoneTex, PI * 0.5, 3);
    k.openArch(1.11, 0.96, -0.02, 1.06, 0.14, 0.095, pietra, P.stoneTex, PI * 0.5, 3);
    k.bx(2.40, 0.26, 1.54, ochre, 0, 1.32, -0.04, k.stTex);
    k.bx(2.54, 0.08, 1.66, pietra, 0, 1.56, -0.04, k.stTex);
    [-0.37, 0.37].forEach(function (mx) { k.disc(0.085, 0.04, 10, E === 3 ? C_GD : P.cream, mx, 1.36, 0.73, E === 3 ? GD : MB); });
    k.gable(2.68, 0.46, 1.82, rfC, 0, 1.64, -0.04, true, E === 3 ? 'roof_mansard' : 'roof_terracotta');
    if (L >= 2) { k.lantern(-1.14, 0.62, 0.86); k.lantern(1.14, 0.62, 0.86); }
    if (L >= 3) {
      k.cy(0.015, 0.018, 0.54, 5, C_IR, -1.24, 1.24, 0.74, IR); k.banner(-1.24, 1.66, 0.74, 0.26, 0.18, P.accent, 0.2);
      k.cy(0.015, 0.018, 0.54, 5, C_IR, 1.24, 1.24, 0.74, IR); k.banner(1.24, 1.66, 0.74, 0.26, 0.18, P.accent, 1.7, PI);
      k.disc(0.10, 0.05, 10, C_GD, 0, 1.44, 0.74, GD);
    }
  });

  /* 6. silversmith_palazzo — Grand 3-story Tuscan ochre-stone corner palazzo */
  var silversmith_palazzo = def(function (k) {
    var P = k.P, E = k.E, L = k.L, W = 1.98, D = 1.54, rfC = E === 3 ? P.slate : 0xc3583a;
    var rustC = E === 1 ? 0xa79c88 : (E === 2 ? 0xc8b99e : 0xdad3c4);
    var ochrC = E === 1 ? 0xd4ae6a : (E === 2 ? 0xe6b86a : 0xede2ca);
    var shutC = E === 1 ? 0x3b4d32 : (E === 2 ? 0x245a3c : 0x223c52);
    k.plinth(2.40, 2.02);
    k.bx(W, 0.72, D, rustC, 0, 0.06, -0.06, k.stTex);
    k.bx(W + 0.10, 0.08, D + 0.10, P.cap, 0, 0.76, -0.06, k.stTex);
    k.bx(W - 0.04, 1.30, D - 0.04, ochrC, 0, 0.84, -0.06, k.stTex);
    k.bx(W + 0.08, 0.065, D + 0.08, P.cap, 0, 1.48, -0.06, k.stTex);
    k.bx(W + 0.22, 0.09, D + 0.22, P.cap, 0, 2.14, -0.06, k.stTex);
    k.gable(W + 0.34, 0.44, D + 0.34, rfC, 0, 2.23, -0.06, true, E === 3 ? 'roof_mansard' : 'roof_terracotta');
    k.openArch(-0.46, 0.44, 0.72, 0.42, 0.08, 0.075, P.cap, P.stoneTex, 0, 3);
    k.bx(0.38, 0.48, 0.05, C_DR, -0.46, 0.06, 0.71);
    k.slimWin(0.42, 0.20, 0.71, 0, 0.56, 0.34, 0xc8d0d8, null, true);
    [-0.62, 0, 0.62].forEach(function (wx) {
      k.slimWin(wx, 0.98, 0.70, 0, 0.22, 0.30, P.cap, shutC, true);
      k.slimWin(wx, 1.66, 0.70, 0, 0.20, 0.26, P.cap, shutC);
    });
    k.slimWin(W * 0.5 - 0.02, 0.98, -0.06, PI * 0.5, 0.24, 0.30, P.cap, shutC);
    k.slimWin(W * 0.5 - 0.02, 1.66, -0.06, PI * 0.5, 0.22, 0.26, P.cap, shutC);
    k.beam([W * 0.5 - 0.02, 0.88, 0.64], [W * 0.5 + 0.26, 0.88, 0.64], 0.024, 0.024, C_IR, IR);
    k.banner(W * 0.5 + 0.22, 0.86, 0.64, 0.18, 0.24, 0xd4dce4, 0.8, 0, true);
    k.lantern(-W * 0.5 - 0.06, 0.66, 0.72, true);
    if (L >= 2) {
      var by = 2.48;
      k.bx(0.96, 0.14, 0.74, P.cap, 0, by, -0.06, k.stTex);
      [[-0.40, 0.24], [0.40, 0.24], [-0.40, -0.36], [0.40, -0.36]].forEach(function (c) {
        k.cy(0.03, 0.036, 0.38, 6, P.cream, c[0], by + 0.14, c[1]);
      });
      k.pane(0.44, 0.26, 0.32, 0, by + 0.16, -0.06);
      k.gable(1.12, 0.26, 0.88, rfC, 0, by + 0.52, -0.06, true, E === 3 ? 'roof_mansard' : 'roof_terracotta');
    }
    if (L >= 3) {
      k.chimney(-0.74, 2.28, -0.44, 0.48); k.sp(0.048, C_GD, 0, 3.28, -0.06, GD);
      k.cy(0.014, 0.016, 0.42, 5, C_IR, 0.52, 2.54, 0.28, IR); k.banner(0.52, 2.86, 0.28, 0.24, 0.14, P.accent, 2.3);
    }
  });

  /* 7. trattoria_courtyard — Warm sienna Italian trattoria with vine-covered pergola */
  var trattoria_courtyard = def(function (k) {
    var P = k.P, E = k.E, L = k.L, rfC = E === 3 ? P.slate : 0xc45638;
    var sienna = E === 1 ? 0xc87a52 : (E === 2 ? 0xd87e52 : 0xe09b72);
    var pC = E === 3 ? C_IR : C_OAK, pO = E === 3 ? IR : PL;
    k.plinth(2.74, 2.24);
    k.bx(1.30, 0.035, 1.88, 0xb87456, 0.58, 0.055, 0.04, k.stTex);
    k.bx(1.30, 1.32, 1.46, sienna, -0.58, 0.06, -0.14, k.stTex);
    k.bx(1.38, 0.07, 1.54, P.cream, -0.58, 1.36, -0.14, k.stTex);
    k.gable(1.48, 0.52, 1.62, rfC, -0.58, 1.43, -0.14, false, E === 3 ? 'roof_mansard' : 'roof_terracotta');
    k.bx(0.32, 0.54, 0.05, C_DR, -0.58, 0.06, 0.60); k.disc(0.16, 0.05, 10, C_DR, -0.58, 0.60, 0.60);
    k.slimWin(-0.92, 0.85, 0.60, 0, 0.22, 0.26, P.cream, 0x2c6442, false, 0xe24a52);
    k.slimWin(-0.24, 0.85, 0.60, 0, 0.22, 0.26, P.cream, 0x2c6442, false, 0xf2c94c);
    k.slimWin(0.08, 0.68, -0.10, PI * 0.5, 0.34, 0.30, P.cream, null, true);
    k.chimney(-0.96, 1.44, -0.46, 0.58);
    // Vine-covered wooden pergola courtyard
    [[0.14, -0.68], [1.14, -0.68], [0.14, 0.72], [1.14, 0.72]].forEach(function (pt) { k.cy(0.032, 0.038, 0.96, 6, pC, pt[0], 0.08, pt[1], pO); });
    k.bx(1.12, 0.05, 0.06, pC, 0.64, 1.02, -0.68, pO); k.bx(1.12, 0.05, 0.06, pC, 0.64, 1.02, 0.72, pO);
    k.bx(0.06, 0.05, 1.50, pC, 0.14, 1.04, 0.02, pO); k.bx(0.06, 0.05, 1.50, pC, 1.14, 1.04, 0.02, pO);
    k.sp(0.28, 0x3f7a38, 0.42, 1.12, -0.34, PL, 1.4, 0.42, 1.3);
    k.sp(0.30, 0x4f8e42, 0.86, 1.14, 0.16, PL, 1.3, 0.40, 1.5);
    k.sp(0.24, 0x3a6f34, 0.46, 1.10, 0.52, PL, 1.2, 0.38, 1.1);
    [-0.24, 0.36].forEach(function (tz) {
      k.cy(0.025, 0.04, 0.24, 6, C_TM, 0.64, 0.08, tz);
      k.bx(0.30, 0.05, 0.30, 0xf8f4ec, 0.64, 0.31, tz);
      k.bx(0.15, 0.054, 0.31, 0xc83232, 0.64, 0.312, tz); k.bx(0.31, 0.054, 0.15, 0xc83232, 0.64, 0.312, tz);
      k.bx(0.12, 0.16, 0.12, C_OAK, 0.40, 0.08, tz); k.bx(0.12, 0.16, 0.12, C_OAK, 0.88, 0.08, tz);
    });
    k.barrel(-1.04, 0.06, 0.74); k.barrel(-0.22, 0.06, 0.76, true, 0x6b4222);
    [[0.42, 0.02], [0.86, 0.02], [0.64, 0.68]].forEach(function (l) { k.tEmb(k.sp(0.044, 0xffd278, l[0], 0.94, l[1], LN)); });
    if (L >= 2) {
      k.awning(-0.58, 0.78, 0.62, 0.86, 0.28, 0x2e6a42, 0xf6ebd4, 4);
      k.cy(0.18, 0.22, 0.26, 8, P.brick, 0.24, 0.08, -0.78, { texRole: 'wall_brick' });
      k.sp(0.18, P.brick, 0.24, 0.36, -0.78, PL, 1, 0.72, 1);
      k.tEmb(k.sp(0.06, 0xff7a22, 0.24, 0.28, -0.58, EM));
    }
    if (L >= 3) {
      k.beam([-1.24, 1.04, 0.56], [-1.24, 1.04, 0.84], 0.024, 0.024, C_IR, IR);
      k.banner(-1.24, 1.02, 0.80, 0.22, 0.28, 0x8d2634, 1.5, PI * 0.5, true);
      k.cypress(1.16, 0.08, 0.92, 0.88);
    }
  });

  /* 8. fresco_chapel — Octagonal Florentine baptistery-inspired mini-chapel */
  var fresco_chapel = def(function (k, h) {
    var E = k.E, L = k.L, crM = E === 1 ? 0xe4d9c0 : 0xf4eee0;
    var grM = E === 1 ? 0x3b5944 : (E === 2 ? 0x26543d : 0x2b4b44);
    var dmC = E === 3 ? 0x526478 : 0xc85c3d, dmT = E === 3 ? 'roof_mansard' : 'roof_terracotta';
    k.octPlinth(1.24);
    k.cy(1.06, 1.12, 0.09, 8, crM, 0, 0.06, 0, k.stTex, null, OCT);
    k.cy(0.94, 0.96, 1.24, 8, crM, 0, 0.15, 0, k.stTex, null, OCT);
    [0.20, 0.72, 1.18].forEach(function (by) { k.cy(0.975, 0.975, 0.095, 8, grM, 0, by, 0, MB, null, OCT); });
    k.cy(1.02, 1.00, 0.08, 8, crM, 0, 1.35, 0, MB, null, OCT);
    for (var i = 0; i < 4; i++) {
      var a = i * PI * 0.5 + OCT;
      k.bx(0.075, 1.22, 0.075, grM, Math.sin(a) * 0.93, 0.16, Math.cos(a) * 0.93, MB);
      k.beam([Math.sin(a) * 0.95, 1.43, Math.cos(a) * 0.95], [Math.sin(a) * 0.18, 2.24, Math.cos(a) * 0.18], 0.038, 0.038, crM, MB);
    }
    k.cy(0.58, 0.98, 0.42, 8, dmC, 0, 1.43, 0, { flatShading: true, texRole: dmT }, null, OCT);
    k.cn(0.60, 0.42, 8, dmC, 0, 1.85, 0, { flatShading: true, texRole: dmT }, null, OCT);
    k.cy(0.20, 0.22, 0.26, 8, crM, 0, 2.20, 0, MB, null, OCT);
    var cg = h.cyl(0.16, 0.16, 0.16, 8, 0xffe4a1, PL); cg.material = h.winMat(); cg.castShadow = false; k.put(cg, 0, 2.33, 0, OCT);
    k.cn(0.23, 0.20, 8, crM, 0, 2.46, 0, MB, null, OCT);
    k.cy(0.015, 0.018, 0.24, 5, C_GD, 0, 2.64, 0, GD); k.bx(0.14, 0.025, 0.025, C_GD, 0, 2.78, 0, GD);
    k.col(-0.24, 0.15, 0.89, 0.52, 0.032, crM, grM); k.col(0.24, 0.15, 0.89, 0.52, 0.032, crM, grM);
    k.bx(0.36, 0.50, 0.055, C_GD, 0, 0.15, 0.88, GD);
    k.disc(0.18, 0.055, 12, grM, 0, 1.00, 0.88, MB); k.glowDisc(0.13, 0.045, 0, 1.00, 0.90);
    k.slimWin(-0.88, 0.62, 0, -PI * 0.5, 0.22, 0.40, grM, null, true);
    k.slimWin(0.88, 0.62, 0, PI * 0.5, 0.22, 0.40, grM, null, true);
    k.slimWin(0, 0.62, -0.88, PI, 0.22, 0.40, grM, null, true);
    if (L >= 2) {
      k.cypress(-1.04, 0.06, 0.72, 1.02); k.cypress(1.04, 0.06, 0.72, 1.02);
      k.lantern(-0.46, 0.58, 0.96); k.lantern(0.46, 0.58, 0.96);
    }
    if (L >= 3) {
      for (var u = 0; u < 4; u++) { var ua = u * PI * 0.5 + OCT; k.cn(0.055, 0.18, 6, crM, Math.sin(ua) * 0.92, 1.43, Math.cos(ua) * 0.92, MB); }
      k.tSpk(k.sp(0.045, 0xfff0a8, 0, 2.86, 0, { emissive: 0xffd866, emissiveIntensity: 0.95, noTex: true }));
      k.cy(0.014, 0.016, 0.50, 5, C_IR, 0.66, 0.15, 0.88, IR); k.banner(0.66, 0.56, 0.88, 0.24, 0.16, 0xb82e36, 0.9);
    }
  });

  /* ==================== ERA 3: MODERN PARIS / DRESDEN (4) ==================== */

  /* 9. haussmann_corner — Iconic 4-story Parisian beveled corner apartment mansion */
  var haussmann_corner = def(function (k) {
    var P = k.P, E = k.E, L = k.L, H = 2.08;
    var lTex = { texRole: E === 1 ? 'wall_medieval' : (E === 2 ? 'wall_renaissance' : 'wall_haussmann') };
    var lC = E === 1 ? 0xded0b2 : (E === 2 ? 0xefe2c6 : 0xf2eadb);
    var slC = E === 1 ? 0x545d68 : (E === 2 ? 0x455264 : 0x354356), rfT = E === 1 ? 'roof_terracotta' : 'roof_mansard';
    k.plinth(2.40, 2.16, 'wall_haussmann');
    k.bx(1.88, H, 1.56, lC, -0.10, 0.06, -0.06, lTex);
    k.cy(0.46, 0.46, H, 8, lC, 0.68, 0.06, 0.56, lTex, null, OCT);
    // Continuous 2nd & 4th floor limestone balcony ledges + wrought-iron balustrades
    [0.60, 1.62].forEach(function (by) {
      k.bx(2.02, 0.065, 1.70, P.cream, -0.10, by, -0.06, lTex);
      k.cy(0.54, 0.52, 0.065, 8, P.cream, 0.68, by, 0.56, lTex, null, OCT);
      k.bx(1.56, 0.13, 0.022, C_IR, -0.25, by + 0.065, 0.80, IR);
      k.beam([0.56, by + 0.18, 1.03], [1.07, by + 0.18, 0.71], 0.024, 0.024, C_IR, IR);
      k.beam([0.56, by + 0.10, 1.03], [1.07, by + 0.10, 0.71], 0.018, 0.018, C_IR, IR);
    });
    k.bx(1.98, 0.08, 1.66, P.cap, -0.10, H + 0.02, -0.06, lTex);
    // Ground floor arcade + rhythmic tall French windows (2nd, 3rd & 4th floors + beveled corner)
    k.bx(0.32, 0.50, 0.05, C_DR, -0.68, 0.06, 0.73);
    k.slimWin(-0.14, 0.14, 0.72, 0, 0.44, 0.34, P.cap, null, true);
    k.slimWin(0.98, 0.14, 0.86, PI * 0.25, 0.26, 0.34, C_GD);
    [0.72, 1.18, 1.70].forEach(function (wy) {
      k.slimWin(-0.68, wy, 0.72, 0, 0.22, 0.34, P.trim);
      k.slimWin(-0.14, wy, 0.72, 0, 0.22, 0.34, P.trim);
      k.slimWin(0.98, wy, 0.86, PI * 0.25, 0.20, 0.34, P.trim);
    });
    // Dark blue-slate Mansard roof + dormers + signature conical slate corner turret
    k.mansard(2.00, 0.54, 1.68, slC, -0.10, H + 0.08, -0.06, rfT);
    k.dormer(-0.62, H + 0.30, 0.62, 0, lC, slC); k.dormer(0.02, H + 0.30, 0.62, 0, lC, slC);
    k.cy(0.45, 0.48, 0.30, 8, slC, 0.68, H + 0.08, 0.56, { flatShading: true, texRole: rfT }, null, OCT);
    k.cn(0.48, 0.72, 8, slC, 0.68, H + 0.38, 0.56, { flatShading: true, texRole: rfT }, null, OCT);
    k.sp(0.048, C_GD, 0.68, H + 1.14, 0.56, GD);
    // Terracotta chimney pots on Parisian limestone stack
    k.bx(0.36, 0.36, 0.20, lC, -0.68, H + 0.50, -0.44, lTex);
    k.cy(0.04, 0.048, 0.14, 6, 0xc45c3e, -0.78, H + 0.86, -0.44);
    k.cy(0.04, 0.048, 0.14, 6, 0xc45c3e, -0.58, H + 0.86, -0.44);
    k.tChim(-0.68, H + 1.04, -0.44);
    if (L >= 2) { k.lantern(1.06, 0.56, 0.98); k.bx(0.56, 0.04, 0.24, C_IR, -0.14, 0.56, 0.82, IR); }
    if (L >= 3) {
      k.bx(1.10, 0.05, 0.04, C_GD, -0.10, H + 0.62, -0.06, GD);
      k.cy(0.014, 0.016, 0.40, 5, C_GD, -0.40, 1.68, 0.84, GD); k.banner(-0.40, 2.00, 0.84, 0.24, 0.15, 0x264b8c, 0.5);
      k.cy(0.04, 0.048, 0.14, 6, 0xc45c3e, -0.68, H + 0.86, -0.44); k.tChim(-0.58, H + 1.04, -0.44);
    }
  });

  /* 10. patisserie_arcade — Belle Epoque Parisian covered shopping Passage */
  var patisserie_arcade = def(function (k, h) {
    var P = k.P, E = k.E, L = k.L;
    var sT = { texRole: E === 1 ? 'wall_medieval' : (E === 2 ? 'wall_renaissance' : 'wall_haussmann') };
    var crW = E === 1 ? 0xe0d0b0 : (E === 2 ? 0xf0e2c4 : 0xf4ecdc);
    var capC = E === 1 ? 0x9c563c : (E === 2 ? 0xc25a3c : 0x384658), capT = E <= 2 ? 'roof_terracotta' : 'roof_mansard';
    k.plinth(2.60, 2.16, 'wall_haussmann');
    k.bx(0.84, 0.035, 2.04, 0xeae4d6, 0, 0.055, 0); k.bx(0.24, 0.04, 1.96, 0x56606b, 0, 0.056, 0);
    [-0.80, 0.80].forEach(function (wx) {
      k.bx(0.80, 1.46, 1.66, crW, wx, 0.06, -0.06, sT);
      k.bx(0.88, 0.07, 1.74, P.cap, wx, 1.48, -0.06, sT);
      if (E === 3) k.mansard(0.88, 0.44, 1.74, capC, wx, 1.55, -0.06, capT);
      else k.gable(0.92, 0.46, 1.76, capC, wx, 1.55, -0.06, false, capT);
      k.slimWin(wx, 0.18, 0.77, 0, 0.54, 0.44, C_GD, null, true);
      k.slimWin(wx, 0.96, 0.77, 0, 0.26, 0.32, P.cap, null, false, E >= 2 ? 0xd94858 : null);
    });
    // Translucent arched glass-and-iron barrel skylight vault spanning between the twin wings
    var vR = 0.46, vY = 1.48;
    for (var vi = 0; vi < 4; vi++) {
      var a0 = PI * (vi / 4), a1 = PI * ((vi + 1) / 4);
      var x0 = -Math.cos(a0) * vR, y0 = vY + Math.sin(a0) * vR, x1 = -Math.cos(a1) * vR, y1 = vY + Math.sin(a1) * vR;
      var gp = h.box(Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) + 0.015, 0.022, 1.66, C_GK, GL);
      gp.castShadow = false; gp.receiveShadow = false;
      gp.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, -0.06); gp.rotation.z = Math.atan2(y1 - y0, x1 - x0); k.g.add(gp);
    }
    k.openArch(0, vY - 0.02, 0.74, 0.86, 0.06, 0.045, C_IR, null, 0, 3);
    k.openArch(0, vY - 0.02, -0.86, 0.86, 0.06, 0.045, C_IR, null, 0, 3);
    k.bx(0.045, 0.07, 1.68, C_GD, 0, vY + vR + 0.02, -0.06, GD);
    k.bx(0.94, 0.24, 0.06, C_GD, 0, 1.18, 0.76, GD); k.bx(0.84, 0.16, 0.075, 0x243b38, 0, 1.22, 0.76);
    k.lantern(0, 1.40, 0.26, true); k.lantern(0, 1.40, -0.38, true);
    k.pane(0.96, 0.44, 0.03, -0.39, 0.20, -0.06, PI * 0.5); k.pane(0.96, 0.44, 0.03, 0.39, 0.20, -0.06, -PI * 0.5);
    k.awning(-0.80, 0.78, 0.78, 0.76, 0.30, 0x7c2034, 0xf6ede0, 5);
    if (L >= 2) {
      k.cy(0.02, 0.036, 0.24, 6, C_IR, -0.82, 0.06, 0.94, IR); k.cy(0.14, 0.14, 0.026, 10, 0xf6efe2, -0.82, 0.30, 0.94);
      k.cy(0.07, 0.05, 0.14, 7, 0xb26444, 0.62, 0.06, 0.94); k.sp(0.09, C_FL, 0.62, 0.26, 0.94);
    }
    if (L >= 3) {
      k.dormer(-0.80, 1.76, 0.62, 0, crW, capC); k.dormer(0.80, 1.76, 0.62, 0, crW, capC);
      k.disc(0.11, 0.05, 12, C_GD, 0, vY + vR + 0.04, 0.78, GD);
      k.beam([1.22, 1.12, 0.68], [1.22, 1.12, 0.96], 0.022, 0.022, C_GD, GD);
      k.banner(1.22, 1.10, 0.92, 0.22, 0.30, 0x7c2034, 1.9, PI * 0.5, true);
    }
  });

  /* 11. baroque_townhouse — Dresden-inspired warm sandstone Baroque noble townhouse */
  var baroque_townhouse = def(function (k) {
    var P = k.P, E = k.E, L = k.L, H = 1.68;
    var sT = { texRole: E === 1 ? 'wall_medieval' : (E === 2 ? 'wall_renaissance' : 'wall_haussmann') };
    var sand = E === 1 ? 0xcab084 : (E === 2 ? 0xdcc08c : 0xe2ca9c), sandL = E === 1 ? 0xdccaa4 : 0xefe0be;
    var rfC = E === 1 ? 0x9b4f36 : (E === 2 ? 0xb85238 : 0x3b4858), rfT = E <= 2 ? 'roof_terracotta' : 'roof_mansard';
    k.plinth(2.30, 1.98, 'wall_haussmann');
    k.bx(0.68, 0.12, 0.24, sandL, 0, 0.06, 0.74, sT);
    k.bx(1.74, 0.54, 1.38, P.stone, 0, 0.06, -0.06, sT);
    k.bx(1.74, H - 0.54, 1.38, sand, 0, 0.60, -0.06, sT);
    k.bx(1.86, 0.08, 1.48, sandL, 0, H + 0.02, -0.06, sT);
    // 4 ornate sandstone pilasters + gilded capital frieze + sculpted curved Baroque volute gable
    [-0.82, -0.28, 0.28, 0.82].forEach(function (px) { k.bx(0.095, H - 0.54, 0.07, sandL, px, 0.60, 0.64, sT); });
    k.bx(1.80, 0.065, 0.10, C_GD, 0, H - 0.03, 0.64, GD);
    k.bx(0.96, 0.32, 0.16, sand, 0, H + 0.10, 0.56, sT);
    k.bx(0.56, 0.26, 0.16, sand, 0, H + 0.40, 0.56, sT);
    k.disc(0.30, 0.16, 12, sandL, 0, H + 0.64, 0.56, sT);
    k.disc(0.16, 0.14, 10, sandL, -0.46, H + 0.40, 0.57, sT); k.disc(0.16, 0.14, 10, sandL, 0.46, H + 0.40, 0.57, sT);
    k.sp(0.062, C_GD, 0, H + 0.96, 0.56, GD);
    k.openArch(0, 0.38, 0.65, 0.36, 0.08, 0.07, sandL, P.stoneTex, 0, 3);
    k.bx(0.34, 0.42, 0.05, C_DR, 0, 0.06, 0.64);
    k.bx(0.46, 0.05, 0.18, sandL, 0, 0.62, 0.71); k.rail(-0.21, 0.78, 0.21, 0.78, 0.67, 0.14, 3);
    k.slimWin(-0.55, 0.16, 0.64, 0, 0.22, 0.30, sandL); k.slimWin(0.55, 0.16, 0.64, 0, 0.22, 0.30, sandL);
    [-0.55, 0, 0.55].forEach(function (wx) {
      k.slimWin(wx, 0.70, 0.64, 0, 0.22, 0.36, sandL, null, true);
      k.pane(0.20, 0.28, 0.03, wx, 1.26, 0.65);
    });
    // Steep roof + oxidized verdigris copper-patina cupola + rooftop chimney
    k.mansard(1.84, 0.54, 1.48, rfC, 0, H + 0.10, -0.06, rfT);
    var cY = H + 0.62;
    k.cy(0.28, 0.31, 0.22, 8, sandL, 0, cY, -0.10, sT, null, OCT);
    k.sp(0.30, C_CU, 0, cY + 0.28, -0.10, CU, 1, 0.84, 1);
    k.cn(0.16, 0.36, 8, C_CU, 0, cY + 0.52, -0.10, CU, null, OCT);
    k.sp(0.05, C_GD, 0, cY + 0.90, -0.10, GD);
    k.chimney(-0.62, H + 0.50, -0.44, 0.50);
    if (L >= 2) {
      k.lantern(-0.34, 0.50, 0.76); k.lantern(0.34, 0.50, 0.76);
      k.disc(0.14, 0.04, 12, 0xfaf6ec, 0, H + 0.64, 0.65);
      var hrP = k.piv(0, H + 0.64, 0.68), mnP = k.piv(0, H + 0.64, 0.69);
      k.bx(0.018, 0.075, 0.014, C_IR, 0, 0, 0, IR, hrP); k.bx(0.014, 0.105, 0.014, C_GD, 0, 0, 0, GD, mnP);
      k.tClk(mnP, hrP, 0.36);
    }
    if (L >= 3) { k.cy(0.014, 0.016, 0.42, 5, C_GD, 0.62, H + 0.10, 0.64, GD); k.banner(0.62, H + 0.44, 0.64, 0.24, 0.16, 0xc8a436, 1.4); }
  });

  /* 12. iron_conservatory — Graceful Art Nouveau wrought-iron & sea-green glass pavilion */
  var iron_conservatory = def(function (k, h) {
    var E = k.E, L = k.L;
    var sT = { texRole: E === 1 ? 'wall_medieval' : (E === 2 ? 'wall_renaissance' : 'wall_haussmann') };
    var baseC = E === 1 ? 0xb4aa96 : (E === 2 ? 0xdcd2bc : 0xeae4d6);
    var irC = E === 1 ? 0x3b352e : (E === 2 ? 0x38463e : 0x223238), irO = E === 1 ? PL : IR;
    var glC = E === 1 ? 0xb0d8c8 : C_GS;
    k.plinth(2.54, 2.24, 'wall_haussmann');
    k.cy(0.84, 0.88, 0.34, 8, baseC, 0, 0.06, -0.06, sT, null, OCT);
    k.bx(2.22, 0.32, 0.88, baseC, 0, 0.06, -0.06, sT);
    k.bx(0.66, 0.30, 0.50, baseC, 0, 0.06, 0.70, sT);
    k.cy(0.72, 0.72, 0.05, 8, 0x523b28, 0, 0.38, -0.06, PL, null, OCT);
    // Lush miniature exotic palms & Mediterranean cypresses clearly visible inside
    k.cy(0.036, 0.052, 0.68, 6, 0x6b4a2e, 0, 0.40, -0.06);
    for (var fi = 0; fi < 5; fi++) {
      var fa = fi * (PI * 2 / 5);
      k.beam([0, 1.06, -0.06], [Math.cos(fa) * 0.42, 0.94, -0.06 + Math.sin(fa) * 0.42], 0.11, 0.025, 0x3a8244);
    }
    k.cypress(-0.42, 0.40, -0.18, 0.74); k.cypress(0.42, 0.40, -0.18, 0.74);
    k.sp(0.16, 0x4b9448, -0.82, 0.52, -0.06); k.sp(0.16, 0x4b9448, 0.82, 0.52, -0.06);
    // Warm interior glow + translucent sea-green vaulted octagonal glass dome & side wings
    var cg = h.cyl(0.12, 0.14, 0.24, 8, 0xffe4a1, PL); cg.material = h.winMat(); cg.castShadow = false; k.put(cg, 0, 1.48, -0.06, OCT);
    k.pane(0.42, 0.54, 0.03, 0, 0.36, 0.94);
    var drum = k.cy(0.78, 0.80, 0.76, 8, glC, 0, 0.40, -0.06, GL, null, OCT);
    var dm1 = k.cy(0.50, 0.80, 0.38, 8, glC, 0, 1.16, -0.06, GL, null, OCT);
    var dm2 = k.cn(0.52, 0.36, 8, glC, 0, 1.54, -0.06, GL, null, OCT);
    var cup = k.cy(0.15, 0.18, 0.18, 8, glC, 0, 1.84, -0.06, GL, null, OCT);
    drum.castShadow = dm1.castShadow = dm2.castShadow = cup.castShadow = false;
    drum.receiveShadow = dm1.receiveShadow = dm2.receiveShadow = false;
    k.cn(0.18, 0.16, 8, irC, 0, 2.02, -0.06, irO, null, OCT);
    [-0.82, 0.82].forEach(function (sx) {
      var w = k.bx(0.62, 0.62, 0.80, glC, sx, 0.38, -0.06, GL);
      var r = k.gable(0.64, 0.24, 0.84, glC, sx, 1.00, -0.06, true);
      r.material = h.mat(glC, GL); w.castShadow = r.castShadow = false;
    });
    k.cy(0.82, 0.82, 0.05, 8, irC, 0, 1.14, -0.06, irO, null, OCT);
    for (var ri = 0; ri < 8; ri++) {
      var a = ri * (PI * 0.25) + OCT, cx = Math.sin(a) * 0.78, cz = -0.06 + Math.cos(a) * 0.78;
      k.cy(0.016, 0.018, 0.76, 5, irC, cx, 0.40, cz, irO);
      if (ri % 2 === 0) k.beam([cx, 1.16, cz], [Math.sin(a) * 0.16, 1.86, -0.06 + Math.cos(a) * 0.16], 0.024, 0.024, irC, irO);
    }
    k.bx(2.26, 0.04, 0.84, irC, 0, 0.98, -0.06, irO);
    k.openArch(0, 0.76, 0.94, 0.56, 0.08, 0.05, irC, null, 0, 3);
    k.cy(0.022, 0.026, 0.72, 6, irC, -0.30, 0.06, 0.94, irO); k.cy(0.022, 0.026, 0.72, 6, irC, 0.30, 0.06, 0.94, irO);
    if (L >= 2) {
      k.lantern(-0.56, 0.62, 0.96); k.lantern(0.56, 0.62, 0.96);
      [-0.94, 0.94].forEach(function (px) { k.cy(0.08, 0.06, 0.16, 7, 0xb66644, px, 0.06, 0.74); k.sp(0.11, C_FL, px, 0.28, 0.74); });
    }
    if (L >= 3) {
      k.disc(0.095, 0.04, 10, C_GD, 0, 1.09, 0.96, GD);
      k.tSpk(k.sp(0.042, 0xb8ffea, 0, 1.24, -0.06, { emissive: 0x70ffd8, emissiveIntensity: 0.9, noTex: true }));
      k.vane(0, 2.16, -0.06);
    }
  });

  root.V6_BUILDERS_OLDTOWN = {
    stone_archway: stone_archway, cobbler_row: cobbler_row, herb_cloister: herb_cloister, cheese_cellar: cheese_cellar,
    florentine_loggia: florentine_loggia, silversmith_palazzo: silversmith_palazzo, trattoria_courtyard: trattoria_courtyard, fresco_chapel: fresco_chapel,
    haussmann_corner: haussmann_corner, patisserie_arcade: patisserie_arcade, baroque_townhouse: baroque_townhouse, iron_conservatory: iron_conservatory
  };
})(typeof window !== 'undefined' ? window : globalThis);
