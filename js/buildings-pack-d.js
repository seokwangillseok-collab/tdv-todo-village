/* 투두 빌리지 v6.5 — Building Pack D: 20 European buildings (10 Renaissance Era-2 unlocks + 10 19th-century Era-3 unlocks).
 * window.V6_BUILDING_BUILDERS_D[type] = function(THREE, h, era, level, anim) -> THREE.Group
 * Every builder: stone plinth down to y=-0.25, then composition via tiny shared helpers below. */
(function (root) {
  'use strict';
  var PI = Math.PI;
  var ST = 0xd8ccb0, LM = 0xe9e0c8, TC = 0xc4593a, BR = 0xa24f3b, BD = 0x8c3f30, SL = 0x37485c, WD = 0x7a5232,
    IR = 0x2a2c33, CU = 0x4fa58e, GD = 0xdcab3c, CR = 0xf1e7d2, GR = 0x5f9a48, DK = 0x2e2a28, MB = 0xf3f1ec,
    GL = 0x9fd6e2, RD = 0xc2282c;
  var GLOW = { emissive: 0xffa63c, emissiveIntensity: 1.1, roughness: 0.4 };
  var LAMP = { emissive: 0xffd88a, emissiveIntensity: 0.95, roughness: 0.3 };
  var GLS = { transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.25 };
  var Y = 0.07;
  var T, H, G, A, E, L, Q;

  /* ---------- composition helpers (module state set by init per build) ---------- */
  function init(t, h, era, lv, an) {
    T = t; H = h; A = an || {}; E = era >= 3 ? 3 : 2; L = lv || 1; G = new T.Group(); Q = null;
    return G;
  }
  function put(m, x, y, z, ry) { m.position.set(x, y, z); if (ry) m.rotation.y = ry; G.add(m); return m; }
  function bx(w, hh, d, c, x, y, z, o) { return put(H.box(w, hh, d, c, o), x, y + hh / 2, z); }
  function cy(rt, rb, hh, s, c, x, y, z, o) { return put(H.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z); }
  function cn(r, hh, s, c, x, y, z, o) { return put(H.cone(r, hh, s, c, o), x, y + hh / 2, z); }
  function sp(r, c, x, y, z, o, sy) { var m = put(H.sphere(r, 10, 8, c, o), x, y, z); if (sy) m.scale.set(1, sy, 1); return m; }
  function rf(w, hh, d, c, x, y, z, ry) { return put(H.gableRoof(w, hh, d, c), x, y, z, ry); }
  function mr(w, hh, d, c, x, y, z) { return put(H.mansardRoof(w, hh, d, c), x, y, z); }
  function rx(m) { m.rotation.x = PI / 2; return m; }
  function sub(x, y, z, ry, f) {
    var g = new T.Group(), p = G;
    g.position.set(x, y, z); g.rotation.y = ry || 0;
    G = g; f(); G = p; p.add(g);
    return g;
  }
  function pl(w, d, c) { bx(w, 0.3, d, c || 0x9a9284, 0, -0.25, 0); bx(w + 0.1, 0.05, d + 0.1, 0xb9b2a3, 0, 0.02, 0); }
  function blk(w, hh, d, c, x, y, z, t) {
    t = t || LM;
    bx(w, hh, d, c, x, y, z); bx(w + 0.08, 0.08, d + 0.08, t, x, y, z); bx(w + 0.1, 0.09, d + 0.1, t, x, y + hh - 0.09, z);
    Q = { x: x, y: y + hh, z: z, w: w, d: d };
  }
  function roof(hh, c, m, ax) {
    var q = Q;
    if (m) mr(q.w + 0.2, hh, q.d + 0.16, c, q.x, q.y, q.z);
    else if (ax) rf(q.d + 0.16, hh, q.w + 0.2, c, q.x, q.y, q.z, PI / 2);
    else rf(q.w + 0.2, hh, q.d + 0.16, c, q.x, q.y, q.z);
  }
  function wz(n, sd, y, w, hh, s, f) {
    var q = Q, i, x, z;
    for (i = 0; i < n; i++) {
      x = n > 1 ? (i / (n - 1) - 0.5) * (q.w - 0.7) : 0;
      H.addWindow(G, q.x + x, y, q.z + q.d / 2, 0, w, hh, s, f);
      H.addWindow(G, q.x - x, y, q.z - q.d / 2, PI, w, hh, s, f);
    }
    for (i = 0; i < sd; i++) {
      z = sd > 1 ? (i / (sd - 1) - 0.5) * (q.d - 0.7) : 0;
      H.addWindow(G, q.x + q.w / 2, y, q.z + z, PI / 2, w, hh, s, f);
      H.addWindow(G, q.x - q.w / 2, y, q.z + z, -PI / 2, w, hh, s, f);
    }
  }
  /* solid arched opening decal (door / window); c may be hex or material */
  function arch(x, y, z, w, hh, c, ry, dp, o, t) {
    dp = dp || 0.1; t = t || LM;
    return sub(x, y, z, ry, function () {
      var r = w / 2;
      bx(w + 0.14, hh - r, dp * 0.8, t, 0, 0, 0); put(rx(H.cyl(r + 0.07, r + 0.07, dp * 0.8, 12, t)), 0, hh - r, 0);
      bx(w, hh - r, dp, c, 0, 0, 0.02, o); put(rx(H.cyl(r, r, dp, 12, c, o)), 0, hh - r, 0.02);
    });
  }
  /* open arch (voussoir ring) with spring line at y */
  function oa(x, y, z, w, ry, c) {
    sub(x, y, z, ry, function () {
      var r = w / 2, k, a, m;
      for (k = 0; k < 5; k++) {
        a = PI * k / 4; m = H.box(0.8 * r + 0.02, 0.13, 0.26, c);
        m.rotation.z = a + PI / 2; put(m, r * Math.cos(a), r * Math.sin(a), 0);
      }
    });
  }
  function ringb(r, n, c, x, y, z, tw) {
    for (var k = 0; k < n; k++) { var a = 2 * PI * k / n; put(H.box(2 * PI * r / n * 1.05, tw, tw, c), x + Math.cos(a) * r, y, z + Math.sin(a) * r, -a); }
  }
  function cren(cx, cz, w, d, y, c) {
    var n = Math.floor(w / 0.24), m = Math.floor(d / 0.24), i;
    for (i = 0; i < n; i++) { var x = cx + (i / (n - 1) - 0.5) * (w - 0.12); bx(0.13, 0.13, 0.1, c, x, y, cz + d / 2 - 0.05); bx(0.13, 0.13, 0.1, c, x, y, cz - d / 2 + 0.05); }
    for (i = 1; i < m - 1; i++) { var z = cz + (i / (m - 1) - 0.5) * (d - 0.12); bx(0.1, 0.13, 0.13, c, cx + w / 2 - 0.05, y, z); bx(0.1, 0.13, 0.13, c, cx - w / 2 + 0.05, y, z); }
  }
  function col(x, y, z, hh, r, c) {
    cy(r, r * 1.1, hh, 10, c, x, y, z); bx(r * 3, 0.06, r * 3, c, x, y, z); bx(r * 3.2, 0.08, r * 3.2, c, x, y + hh - 0.08, z);
  }
  function lamp(x, z, hh) {
    hh = hh || 0.8;
    cy(0.02, 0.03, hh, 6, IR, x, Y, z); bx(0.1, 0.03, 0.1, IR, x, Y + hh, z); sp(0.07, 0xfff0c0, x, Y + hh + 0.07, z, LAMP);
  }
  function corners(w, d, hh) { lamp(w / 2, d / 2, hh); lamp(-w / 2, d / 2, hh); lamp(w / 2, -d / 2, hh); lamp(-w / 2, -d / 2, hh); }
  function tree(x, z, s, c) { s = s || 1; cy(0.04, 0.05, 0.3 * s, 5, WD, x, Y, z); sp(0.22 * s, c || GR, x, Y + 0.48 * s, z, null, 1.1); }
  function cyp(x, z, s) { s = s || 1; cy(0.03, 0.04, 0.12, 5, WD, x, Y, z); cn(0.14 * s, 0.9 * s, 7, 0x2f5d3a, x, Y + 0.1, z); }
  function flag(x, z, y, hh, c, ph) {
    cy(0.02, 0.02, hh, 5, IR, x, y, z);
    var m = bx(0.3, 0.18, 0.02, c, x + 0.16, y + hh - 0.2, z);
    A.banners && A.banners.push({ mesh: m, phase: ph || 0 });
    return m;
  }
  function barrel(x, y, z, lay, ry) {
    var g = sub(x, y + 0.17, z, ry || 0, function () {
      cy(0.16, 0.16, 0.34, 10, 0x8a5a32, 0, -0.17, 0); cy(0.17, 0.17, 0.03, 10, IR, 0, -0.1, 0); cy(0.17, 0.17, 0.03, 10, IR, 0, 0.08, 0);
    });
    if (lay) { g.rotation.z = PI / 2; g.position.y = y + 0.16; }
    return g;
  }
  function amph(x, z, c, s) {
    s = s || 1;
    sp(0.13 * s, c, x, Y + 0.2 * s, z, null, 1.3); cy(0.05 * s, 0.07 * s, 0.14 * s, 8, c, x, Y + 0.32 * s, z);
    cy(0.07 * s, 0.07 * s, 0.03, 8, 0x6a3f27, x, Y + 0.45 * s, z); bx(0.02, 0.14 * s, 0.02, c, x + 0.1 * s, Y + 0.34 * s, z); bx(0.02, 0.14 * s, 0.02, c, x - 0.1 * s, Y + 0.34 * s, z);
  }
  function vase(x, y, z, c) {
    sp(0.1, c, x, y + 0.12, z, { transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.1 }, 1.25);
    cy(0.03, 0.05, 0.12, 8, c, x, y + 0.22, z, { transparent: true, opacity: 0.85, roughness: 0.12 });
  }
  function fence(x0, z0, x1, z1, n) {
    var i, dx = (x1 - x0) / n, dz = (z1 - z0) / n, len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0));
    for (i = 0; i <= n; i++) cy(0.012, 0.012, 0.3, 4, IR, x0 + dx * i, Y, z0 + dz * i);
    put(H.box(len, 0.025, 0.025, IR), (x0 + x1) / 2, Y + 0.28, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
  }
  function orangeTree(x, z) {
    cy(0.1, 0.07, 0.13, 7, TC, x, Y, z); cy(0.015, 0.02, 0.14, 4, WD, x, Y + 0.13, z); sp(0.12, 0x3f8a3d, x, Y + 0.33, z);
    sp(0.025, 0xf08a1c, x + 0.08, Y + 0.34, z + 0.05); sp(0.025, 0xf08a1c, x - 0.06, Y + 0.38, z + 0.07); sp(0.025, 0xf08a1c, x + 0.02, Y + 0.28, z - 0.1);
  }
  function glowBox(w, hh, d, x, y, z) {
    var m = bx(w, hh, d, 0xffb347, x, y, z, GLOW);
    A.glowEmbers && A.glowEmbers.push(m);
    return m;
  }
  function statue(x, y, z, s, c) {
    c = c || MB; s = s || 1;
    cy(0.08 * s, 0.1 * s, 0.4 * s, 8, c, x, y, z); sp(0.065 * s, c, x, y + 0.46 * s, z); bx(0.04 * s, 0.22 * s, 0.04 * s, c, x + 0.1 * s, y + 0.25 * s, z);
  }
  function rail(len, x, z, ry) {
    var i, n = Math.floor(len / 0.2);
    sub(x, Y, z, ry || 0, function () {
      bx(len, 0.04, 0.05, IR, 0, 0.1, 0); for (i = 0; i <= n; i++) bx(0.03, 0.1, 0.03, IR, (i / n - 0.5) * len, 0, 0);
    });
  }
  function balustrade(w, y, z) {
    var n = Math.floor(w / 0.12), i;
    bx(w, 0.05, 0.12, LM, 0, y + 0.13, z); for (i = 0; i <= n; i++) cy(0.025, 0.025, 0.13, 6, LM, (i / n - 0.5) * (w - 0.1), y, z);
  }
  function dome(r, c, x, y, z, drumC) {
    cy(r, r * 1.05, 0.22, 16, drumC || LM, x, y, z);
    sp(r, c, x, y + 0.22, z, { roughness: 0.55, metalness: 0.25 }, 0.85);
    cy(0.06, 0.07, 0.12, 8, drumC || LM, x, y + 0.22 + r * 0.8, z); cn(0.05, 0.22, 6, GD, x, y + 0.34 + r * 0.8, z);
  }

  /* ---------- the 20 builders ---------- */
  var B = {};

  /* 1. 베네치아 유리공방 → 근대 크리스탈 공방 */
  B.glassworks = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.2, 2.6, 0x8d8578);
    blk(1.7, 1.0, 1.4, E === 3 ? CR : BR, -0.55, Y, -0.35, E === 3 ? LM : ST);
    if (E === 3) { roof(0.55, SL, 1); bx(0.8, 0.1, 0.5, GL, -0.55, Q.y + 0.35, -0.35, GLS); cn(0.1, 0.4, 6, 0xcdefff, -0.55, Q.y + 0.4, -0.35, GLS); }
    else roof(0.6, TC);
    wz(2, 1, Y + 0.6, 0.24, 0.3, 0x5c3c22, 0xd95848);
    /* furnace: arched brick body with amber kiln mouth */
    bx(0.95, 0.9, 0.85, 0x8a4634, 0.95, Y, 0.45); bx(1.03, 0.08, 0.93, ST, 0.95, Y + 0.82, 0.45);
    cy(0.3, 0.45, 0.4, 10, 0x7e3b2e, 0.95, Y + 0.9, 0.45);
    arch(0.95, Y, 0.88, 0.55, 0.68, DK, 0, 0.1, null, 0xb8a58a);
    glowBox(0.38, 0.34, 0.04, 0.95, Y + 0.1, 0.94);
    for (var i = 0; i < 3; i++) glowBox(0.07, 0.05, 0.05, 0.82 + i * 0.13, Y + 0.05, 1.0);
    h.addChimney(G, 0.95, Y + 1.3, 0.45, 1.05, BR, A);
    /* display table of coloured glass */
    bx(1.3, 0.22, 0.42, WD, -0.6, Y, 1.0); bx(1.4, 0.04, 0.5, 0x9a6b3e, -0.6, Y + 0.22, 1.0);
    var cs = [0x3aa6d8, 0xd8483f, 0x7a3fb8, 0x3fb878, 0xf0b23a];
    for (i = 0; i < 5; i++) vase(-1.1 + i * 0.25, Y + 0.26, 1.0, cs[i]);
    if (L > 1) { for (i = 0; i < 3; i++) vase(-1.35 + i * 0.2, Y, 0.55 + (i % 2) * 0.2, cs[(i + 2) % 5]); }
    if (L > 2) { lamp(1.5, 1.1); lamp(-1.5, 1.1); }
    return G;
  };

  /* 2. 정밀 시계공방 → 근대 시계탑 아틀리에 */
  B.clockmaker = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(2.2, 2.1, 0x948b7e);
    blk(1.3, 1.6, 1.1, E === 3 ? CR : 0xe8d6b0, 0, Y, 0, E === 3 ? LM : 0x7a5232);
    if (E === 2) h.addHalfTimber(G, 1.3, 1.6, 1.1, Y, 0x523622);
    if (E === 3) { roof(0.7, SL, 1); bx(0.5, 0.5, 0.5, CR, 0, Q.y + 0.35, 0); cn(0.38, 0.5, 4, CU, 0, Q.y + 0.85, 0); }
    else { roof(0.8, TC); h.addDormer(G, 0.36, Q.y + 0.34, 0, PI / 2, 0xf2e8d5, 0x8a3f2a); h.addDormer(G, -0.36, Q.y + 0.34, 0, -PI / 2, 0xf2e8d5, 0x8a3f2a); }
    /* golden facade clock */
    put(rx(H.cyl(0.4, 0.4, 0.07, 22, GD)), 0, 1.3, 0.58);
    put(rx(H.cyl(0.32, 0.32, 0.08, 22, 0xfff6dc)), 0, 1.3, 0.6);
    for (var i = 0; i < 4; i++) { var an = i * PI / 2; bx(i % 2 ? 0.1 : 0.04, i % 2 ? 0.04 : 0.1, 0.02, DK, Math.sin(an) * 0.26, 1.3 + Math.cos(an) * 0.26 - 0.05, 0.65); }
    var mn = sub(0, 1.3, 0.66, 0, function () { bx(0.035, 0.27, 0.02, DK, 0, 0, 0); });
    var hr = sub(0, 1.3, 0.665, 0, function () { bx(0.05, 0.18, 0.02, IR, 0, 0, 0); });
    mn.rotation.z = -0.5; hr.rotation.z = 0.9;
    A.clockHands && A.clockHands.push({ minute: mn, hour: hr, speed: 0.35 });
    sp(0.04, GD, 0, 1.3, 0.68);
    arch(0, Y, 0.57, 0.36, 0.6, WD, 0, 0.1); H.addWindow(G, -0.42, Y + 0.7, 0.55, 0, 0.2, 0.3, 0x3d5a46, 0xe8c040);
    /* wrought-iron bracket sign */
    bx(0.5, 0.035, 0.035, IR, 0.88, Y + 0.95, 0.52); cy(0.015, 0.015, 0.2, 4, IR, 0.65, Y + 0.8, 0.52);
    var sg = bx(0.32, 0.22, 0.025, GD, 1.0, Y + 0.68, 0.52); A.banners && A.banners.push({ mesh: sg, phase: 1 });
    sp(0.06, GD, 1.0, Y + 0.62, 0.55); if (L > 1) { lamp(0.85, 0.85, 0.7); tree(-0.85, 0.8, 0.7); } if (L > 2) { lamp(-0.85, -0.8, 0.7); }
    return G;
  };

  /* 3. 지중해 올리브 압착소 → 근대 정유 공방 */
  B.olive_press = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.2, 2.6, 0xa89b82);
    blk(1.7, 1.0, 1.3, 0xd7a45a, -0.55, Y, -0.4, LM); roof(0.55, TC, 0, 1);
    arch(-0.9, Y, 0.27, 0.5, 0.7, WD, 0, 0.1); arch(-0.25, Y + 0.3, 0.27, 0.26, 0.4, h.winMat(), 0, 0.1);
    wz(0, 2, Y + 0.55, 0.22, 0.3, 0x4d6b4a, null);
    /* outdoor stone press wheel on circular bed */
    cy(0.62, 0.66, 0.1, 18, 0x9a9284, 0.85, Y, 0.55); cy(0.06, 0.06, 0.55, 6, WD, 0.85, Y + 0.1, 0.55);
    var w = H.cyl(0.36, 0.36, 0.16, 18, 0xb7afa0); w.rotation.z = PI / 2; put(w, 0.85, Y + 0.48, 0.55);
    bx(0.8, 0.07, 0.07, WD, 0.85, Y + 0.45, 0.55); bx(0.07, 0.07, 0.8, WD, 0.85, Y + 0.45, 0.55);
    /* amphora oil jars */
    var cs = [0xb8673a, 0xa5552f, 0xc47b46, 0x9c5a35];
    amph(-1.35, 0.95, cs[0]); amph(-1.05, 1.1, cs[1], 1.2); amph(-0.7, 1.0, cs[2]); amph(-1.2, 0.6, cs[3], 0.85);
    if (L > 1) { amph(-0.4, 1.15, cs[1], 0.9); amph(0.1, 1.15, cs[0], 1.1); }
    cyp(1.45, -0.9, 1.2); if (L > 2) cyp(1.45, -0.3, 0.9);
    if (E === 3) { cy(0.2, 0.2, 0.42, 10, 0xb87333, 0.15, Y, 1.1, { metalness: 0.7, roughness: 0.3 }); cn(0.17, 0.24, 8, 0xb87333, 0.15, Y + 0.42, 1.1, { metalness: 0.7 }); lamp(1.4, 1.1, 0.7); }
    return G;
  };

  /* 4. 귀족 오랑주리 → 왕립 식물회랑 */
  B.orangery = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 2.1, 0xa7a091);
    bx(3.0, 0.35, 1.25, LM, 0, Y, -0.1); var i;
    for (i = 0; i < 5; i++) { var x = -1.2 + i * 0.6; arch(x, Y + 0.3, 0.52, 0.42, 0.92, 0xa6e0e8, 0, 0.06, GLS); }
    for (i = 0; i < 6; i++) bx(0.14, 1.25, 0.25, LM, -1.5 + i * 0.6, Y, 0.5);
    bx(3.1, 0.12, 1.4, LM, 0, Y + 1.25, -0.1); bx(3.2, 0.07, 1.5, ST, 0, Y + 1.37, -0.1);
    put(H.gableRoof(1.25, 0.5, 2.9, 0xb6e4ea, GLS), 0, Y + 1.44, -0.1, PI / 2);
    bx(3.0, 0.04, 0.05, LM, 0, Y + 1.92, -0.1);
    bx(0.55, 1.5, 1.3, LM, -1.45, Y, -0.1); bx(0.55, 1.5, 1.3, LM, 1.45, Y, -0.1);
    rf(0.7, 0.4, 1.4, TC, -1.45, Y + 1.5, -0.1); rf(0.7, 0.4, 1.4, TC, 1.45, Y + 1.5, -0.1);
    arch(-1.45, Y + 0.3, 0.58, 0.28, 0.7, h.winMat(), 0, 0.06); arch(1.45, Y + 0.3, 0.58, 0.28, 0.7, h.winMat(), 0, 0.06);
    for (i = 0; i < 7; i++) orangeTree(-1.35 + i * 0.45, 0.88);
    if (E === 3) { sp(0.5, 0xa6e0e8, 0, Y + 1.7, -0.1, GLS, 0.8); cy(0.04, 0.04, 0.3, 5, GD, 0, Y + 2.0, -0.1); }
    if (L > 1) { lamp(-1.6, 0.95, 0.6); lamp(1.6, 0.95, 0.6); } if (L > 2) { cy(0.25, 0.28, 0.12, 12, 0xc8c0b0, 0, Y, 1.25); cy(0.03, 0.03, 0.3, 5, 0x6ba6c8, 0, Y + 0.12, 1.25); }
    return G;
  };

  /* 5. 대리석 조각장 → 근대 석재 공방 */
  B.marble_yard = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.3, 2.8, 0x8d8a82);
    var bl = [[-1.2, -1.0, 0.55, 0.4, 0.45], [-0.6, -1.05, 0.5, 0.55, 0.4], [-0.9, -1.0, 0.4, 0.35, 0.4, 0.4], [-1.3, -0.4, 0.45, 0.3, 0.4]], i;
    for (i = 0; i < 3; i++) bx(bl[i][2], bl[i][3], bl[i][4], MB, bl[i][0], Y, bl[i][1]);
    bx(0.4, 0.3, 0.38, 0xe6e3dc, -0.9, Y + 0.55, -1.0); bx(0.45, 0.3, 0.4, MB, -1.3, Y, -0.4);
    /* unfinished marble pillar */
    cy(0.16, 0.18, 1.1, 12, MB, 0.2, Y, -0.9); bx(0.38, 0.12, 0.38, MB, 0.2, Y, -0.9); bx(0.32, 0.25, 0.32, 0xdedad2, 0.2, Y + 1.1, -0.9);
    /* A-frame hoist crane */
    var lg = H.cyl(0.04, 0.05, 1.7, 6, WD); lg.rotation.z = 0.4; put(lg, 0.55 - 0.0, Y + 0.8, 0.1);
    var lg2 = H.cyl(0.04, 0.05, 1.7, 6, WD); lg2.rotation.z = -0.4; put(lg2, 1.15, Y + 0.8, 0.1);
    bx(0.8, 0.07, 0.07, WD, 0.85, Y + 1.6, 0.1); bx(0.04, 0.5, 0.04, 0xcdb07a, 0.85, Y + 1.1, 0.1);
    bx(0.3, 0.25, 0.3, MB, 0.85, Y + 0.85, 0.1); bx(0.07, 0.7, 0.07, WD, 0.45, Y + 0.0, 0.1);
    /* covered sculptor shed */
    var sx = -0.2, sz = 0.95;
    for (i = 0; i < 4; i++) cy(0.04, 0.045, 0.9, 6, WD, sx + (i % 2 ? 0.65 : -0.65), Y, sz + (i < 2 ? 0.45 : -0.45));
    if (E === 3) { blk(1.3, 0.8, 0.9, BR, sx, Y, sz); rf(1.5, 0.35, 1.05, SL, sx, Y + 0.8, sz); H.addWindow(G, sx, Y + 0.4, sz + 0.45, 0, 0.3, 0.3, 0x3a4a5a, null); }
    else { rf(1.5, 0.35, 1.05, TC, sx, Y + 0.9, sz); statue(sx, Y, sz, 1.1); bx(0.5, 0.2, 0.3, WD, sx + 0.45, Y, sz); }
    if (E === 3) statue(1.1, Y, 1.1, 1.1);
    for (i = 0; i < 4; i++) bx(0.35, 0.05, 0.2, 0xcfc7b6, 1.0 + (i % 2) * 0.1, Y + i * 0.05, -1.0 + i * 0.01);
    if (L > 1) { bx(0.4, 0.3, 0.35, MB, 1.3, Y, 0.9); bx(0.35, 0.25, 0.3, 0xe2dfd8, 1.3, Y + 0.3, 0.9); }
    if (L > 2) { lamp(1.5, 1.2, 0.7); lamp(-1.5, 1.2, 0.7); }
    return G;
  };

  /* 6. 항해 지도제작소 → 지리학회 본부 */
  B.cartographer = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(2.5, 2.3, 0x9a9286);
    blk(1.5, 1.45, 1.3, E === 3 ? CR : LM, 0, Y, 0, ST);
    mr(1.72, 0.55, 1.5, E === 3 ? SL : TC, 0, Q.y, 0);
    var ty = Q.y + 0.5;
    bx(0.42, 0.3, 0.42, LM, 0, ty - 0.05, 0); for (var i = 0; i < 4; i++) cy(0.03, 0.03, 0.3, 6, LM, (i % 2 ? 0.19 : -0.19), ty + 0.2, (i < 2 ? 0.19 : -0.19));
    bx(0.5, 0.05, 0.5, ST, 0, ty + 0.5, 0); sp(0.15, 0x2f6f9a, 0, ty + 0.78, 0, { metalness: 0.3, roughness: 0.4 });
    for (i = 0; i < 3; i++) sub(0, ty + 0.78, 0, i * PI / 3, function () {
      for (var k = 0; k < 10; k++) { var an = 2 * PI * k / 10, m = H.box(0.17, 0.02, 0.02, GD, { metalness: 0.6, roughness: 0.3 }); m.rotation.z = an + PI / 2; put(m, 0.26 * Math.cos(an), 0.26 * Math.sin(an), 0); }
    });
    ringb(0.26, 10, GD, 0, ty + 0.78, 0, 0.02); cy(0.012, 0.012, 0.7, 4, GD, 0, ty + 0.43, 0); cn(0.035, 0.12, 5, GD, 0, ty + 1.15, 0);
    for (i = 0; i < 3; i++) arch(-0.45 + i * 0.45, Y + 0.65, 0.65, 0.3, 0.72, h.winMat(), 0, 0.08);
    arch(0, Y, 0.65, 0.4, 0.62, WD, 0, 0.1); bx(1.0, 0.04, 0.3, ST, 0, Y, 0.78);
    wz(0, 2, Y + 0.8, 0.24, 0.4, 0x2f4a6a, null);
    bx(0.55, 0.035, 0.035, IR, 0.95, Y + 1.3, 0.55); var m = bx(0.36, 0.55, 0.02, 0xecdcae, 1.1, Y + 0.7, 0.55);
    A.banners && A.banners.push({ mesh: m, phase: 0.5 }); bx(0.28, 0.02, 0.025, 0x8a4a2a, 1.1, Y + 1.0, 0.57); bx(0.2, 0.02, 0.025, 0x2f6f9a, 1.1, Y + 0.85, 0.57);
    if (L > 1) { sp(0.14, 0x2f6f9a, -1.0, Y + 0.3, 0.9, null); cy(0.06, 0.08, 0.14, 8, WD, -1.0, Y, 0.9); }
    if (L > 2) { lamp(1.0, 1.0, 0.7); lamp(-1.1, 0.4, 0.7); }
    return G;
  };

  /* 7. 르네상스 대학 칼리지 → 왕립 종합대학 */
  B.university = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 3.1, 0x9a9286);
    var rc = E === 3 ? SL : TC, i;
    bx(1.5, 0.03, 1.45, GR, 0, Y, 0.55); bx(0.28, 0.035, 1.45, 0xd9cfb8, 0, Y, 0.55);
    blk(3.0, 1.1, 0.9, LM, 0, Y, -1.0, ST); roof(0.5, rc, E === 3, 1); wz(5, 0, Y + 0.45, 0.24, 0.34, 0x4a5a46, null);
    blk(0.85, 1.0, 1.9, LM, -1.1, Y, 0.1, ST); roof(0.5, rc, E === 3); wz(0, 2, Y + 0.45, 0.24, 0.34, 0x4a5a46, null);
    blk(0.85, 1.0, 1.9, LM, 1.1, Y, 0.1, ST); roof(0.5, rc, E === 3); wz(0, 2, Y + 0.45, 0.24, 0.34, 0x4a5a46, null);
    /* inner cloister arcade */
    for (i = 0; i < 3; i++) { var z = -0.1 + i * 0.5; oa(-0.65, Y + 0.45, z, 0.4, -PI / 2, ST); oa(0.65, Y + 0.45, z, 0.4, PI / 2, ST); }
    for (i = 0; i < 4; i++) { cy(0.03, 0.03, 0.45, 6, LM, -0.67, Y, -0.35 + i * 0.5); cy(0.03, 0.03, 0.45, 6, LM, 0.67, Y, -0.35 + i * 0.5); }
    /* central lecture hall: portico + pediment + bell cupola */
    blk(1.2, 1.35, 0.5, CR, 0, Y, -0.65, LM);
    for (i = 0; i < 4; i++) col(-0.48 + i * 0.32, Y, -0.32, 1.2, 0.05, LM);
    bx(1.3, 0.14, 0.3, LM, 0, Y + 1.2, -0.32); rf(1.35, 0.42, 0.34, LM, 0, Y + 1.34, -0.32); sp(0.05, GD, 0, Y + 1.5, -0.14);
    arch(0, Y, -0.38, 0.34, 0.7, WD, 0, 0.08);
    var cyy = Y + 1.35 + 0.2; bx(0.4, 0.35, 0.4, LM, 0, cyy - 0.05, -0.8); for (i = 0; i < 4; i++) cy(0.025, 0.025, 0.3, 5, ST, (i % 2 ? 0.16 : -0.16), cyy + 0.3, -0.8 + (i < 2 ? 0.16 : -0.16));
    sp(0.08, GD, 0, cyy + 0.45, -0.8); cn(0.28, 0.35, 4, rc, 0, cyy + 0.6, -0.8); flag(0, -0.8, cyy + 0.95, 0.3, E === 3 ? RD : 0x2f4a8a, 0);
    for (i = 0; i < 3; i++) { sp(0.12, 0x3f7a38, -0.4 + i * 0.4, Y + 0.18, 0.85, null, 1.1); }
    if (L > 1) { lamp(-0.5, 1.15, 0.6); lamp(0.5, 1.15, 0.6); } if (L > 2) { statue(0, Y + 0.03, 0.4, 0.8); }
    return G;
  };

  /* 8. 로지아 아케이드 회랑 → 파리풍 갤러리 회랑 */
  B.loggia = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.4, 2.4, 0xa39b8c);
    bx(3.1, 0.1, 2.0, LM, 0, Y, 0); bx(3.2, 0.1, 2.1, ST, 0, Y + 0.0, 0);
    var i, y0 = Y + 0.15, k;
    for (i = 0; i < 4; i++) { bx(0.28, 1.0, 0.28, ST, -1.35 + i * 0.9, y0, 0.78); bx(0.28, 1.0, 0.28, ST, -1.35 + i * 0.9, y0, -0.78); }
    for (i = 0; i < 3; i++) { oa(-0.9 + i * 0.9, y0 + 1.0, 0.78, 0.62, 0, LM); oa(-0.9 + i * 0.9, y0 + 1.0, -0.78, 0.62, PI, LM); }
    for (k = 0; k < 2; k++) { bx(0.28, 1.0, 0.28, ST, k ? 1.35 : -1.35, y0, 0); oa(k ? 1.35 : -1.35, y0 + 1.0, 0.39, 0.5, k ? PI / 2 : -PI / 2, LM); oa(k ? 1.35 : -1.35, y0 + 1.0, -0.39, 0.5, k ? PI / 2 : -PI / 2, LM); }
    bx(3.2, 0.45, 2.1, LM, 0, y0 + 1.15, 0, { }); bx(3.3, 0.1, 2.2, ST, 0, y0 + 1.58, 0);
    bx(3.2, 0.06, 0.04, GD, 0, y0 + 1.3, 1.06);
    if (E === 3) { mr(3.1, 0.55, 1.9, SL, 0, y0 + 1.68, 0); bx(1.2, 0.2, 0.8, GL, 0, y0 + 2.18, 0, GLS); }
    else { mr(3.1, 0.6, 1.9, TC, 0, y0 + 1.68, 0); }
    cy(0.28, 0.3, 0.18, 10, 0xb9b2a3, 0, y0, 0); statue(0, y0 + 0.18, 0, 1.2);
    if (E === 3) { for (i = 0; i < 4; i++) lamp(-1.5 + i * 1.0, 1.25, 0.6); } else { amph(1.1, 1.2, 0xb8673a); amph(-1.1, 1.2, 0xa5552f); }
    if (L > 1) { statue(-0.9, y0, -0.3, 0.8); statue(0.9, y0, -0.3, 0.8); } if (L > 2) { lamp(-1.6, 1.25, 0.7); lamp(1.6, 1.25, 0.7); }
    return G;
  };

  /* 9. 포도주 와이너리 → 샴페인 양조장 */
  B.winery = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.4, 3.0, 0x948b7a);
    blk(1.6, 1.1, 1.2, E === 3 ? CR : 0xcfc3a8, -0.85, Y, -0.8, ST); roof(0.6, E === 3 ? SL : TC, 0, 1);
    arch(-0.85, Y, -0.2, 0.6, 0.75, WD, 0, 0.1); bx(0.04, 0.7, 0.03, IR, -0.85, Y, -0.13);
    H.addWindow(G, -1.4, Y + 0.65, -0.2, 0, 0.22, 0.3, 0x4a3a5a, 0x8a2c70); H.addWindow(G, -0.3, Y + 0.65, -0.2, 0, 0.22, 0.3, 0x4a3a5a, 0x8a2c70);
    wz(0, 2, Y + 0.65, 0.22, 0.3, 0x4a3a5a, null); H.addChimney(G, -1.35, Y + 1.0, -1.1, 0.8, BR, A);
    var r, p;
    for (r = 0; r < 3; r++) {
      var x = 0.3 + r * 0.55; bx(0.2, 0.5, 1.9, 0x3f8a3d, x, Y + 0.12, 0.3);
      for (p = 0; p < 4; p++) { cy(0.025, 0.025, 0.75, 5, WD, x, Y, -0.55 + p * 0.65); }
      bx(0.03, 0.03, 1.95, IR, x, Y + 0.7, 0.3);
      for (p = 0; p < 6; p++) sp(0.04, 0x6a2c70, x + (p % 2 ? 0.1 : -0.1), Y + 0.3, -0.5 + p * 0.33);
    }
    /* stacked oak barrels */
    for (p = 0; p < 3; p++) barrel(-1.45 + p * 0.36, Y, 0.95, 1, PI / 2); for (p = 0; p < 2; p++) barrel(-1.27 + p * 0.36, Y + 0.3, 0.95, 1, PI / 2); barrel(-1.09, Y + 0.6, 0.95, 1, PI / 2);
    barrel(0.0, Y, 1.1, 0); barrel(0.38, Y, 1.15, 0);
    if (E === 3) { for (p = 0; p < 2; p++) { cy(0.22, 0.22, 0.85, 12, 0xc9ced2, -0.3 + p * 0.5, Y, 0.1, { metalness: 0.7, roughness: 0.3 }); cn(0.2, 0.2, 12, 0xc9ced2, -0.3 + p * 0.5, Y + 0.85, 0.1, { metalness: 0.7 }); } }
    if (L > 1) { barrel(-1.45, Y, 1.35, 0); barrel(-1.1, Y, 1.35, 0); } if (L > 2) { lamp(1.6, 1.3, 0.7); tree(-1.55, -1.45, 1); }
    return G;
  };

  /* 10. 석조 성문·망루 → 근대 석조 관문 */
  B.gatehouse = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.3, 1.9, 0x8e877b); var i, sx;
    blk(1.7, 1.3, 0.95, ST, 0, Y, 0, 0xb9ae96); cren(0, 0, 1.7, 0.95, Y + 1.3, ST);
    arch(0, Y, 0.49, 0.8, 1.0, DK, 0, 0.12, null, 0xbfb49c); arch(0, Y, -0.49, 0.8, 1.0, DK, PI, 0.12, null, 0xbfb49c);
    for (i = 0; i < 6; i++) bx(0.05, 0.38, 0.05, WD, -0.28 + i * 0.112, Y + 0.7, 0.36); bx(0.64, 0.05, 0.05, WD, 0, Y + 0.76, 0.36); bx(0.64, 0.05, 0.05, WD, 0, Y + 0.95, 0.36);
    for (sx = -1; sx <= 1; sx += 2) {
      var x = sx * 1.15;
      cy(0.52, 0.58, 1.75, 12, ST, x, Y, 0); cy(0.62, 0.6, 0.12, 12, 0xbfb49c, x, Y + 1.75, 0);
      if (E === 3) { cn(0.72, 0.75, 12, SL, x, Y + 1.87, 0); lamp(x, 0.75, 0.6); }
      else { ringb(0.56, 12, ST, x, Y + 1.99, 0, 0.14); for (i = 0; i < 12; i++) { var an = i * PI / 6; bx(0.14, 0.14, 0.14, ST, x + Math.cos(an) * 0.57, Y + 1.87, Math.sin(an) * 0.57); } }
      for (i = 0; i < 2; i++) { bx(0.05, 0.3, 0.03, DK, x + (i ? 0.2 : -0.2), Y + 1.0, 0.56); } bx(0.05, 0.3, 0.03, DK, x, Y + 0.5, 0.58);
      flag(x, 0, Y + (E === 3 ? 2.5 : 2.0), 0.5, sx > 0 ? RD : 0x2f4a8a, sx);
    }
    flag(0, 0, Y + 1.5, 0.5, GD, 2);
    if (L > 1) { lamp(0.7, 0.85, 0.7); lamp(-0.7, 0.85, 0.7); } if (L > 2) { tree(1.55, -0.55, 0.9, 0x3f7a38); tree(-1.55, -0.55, 0.9, 0x3f7a38); }
    return G;
  };

  /* 11. 유럽 트램 차고지 */
  B.tram_depot = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.4, 2.7, 0x7f7c76); var i;
    blk(2.4, 1.2, 1.5, 0xa8503c, 0, Y, -0.6, 0xc9bfa8); roof(0.55, 0x4b5560); bx(1.4, 0.06, 0.9, GL, 0, Q.y + 0.33, -0.6, GLS);
    arch(0, Y, 0.17, 1.1, 1.05, h.winMat(), 0, 0.12, null, 0xc9bfa8); for (i = -2; i <= 2; i++) bx(0.03, 0.55, 0.03, IR, i * 0.18, Y, 0.24);
    arch(-0.95, Y + 0.4, 0.17, 0.26, 0.55, h.winMat(), 0, 0.08); arch(0.95, Y + 0.4, 0.17, 0.26, 0.55, h.winMat(), 0, 0.08);
    wz(0, 2, Y + 0.6, 0.24, 0.34, 0x3a4a5a, null);
    for (i = 0; i < 8; i++) bx(0.5, 0.03, 0.09, WD, 0, Y, 0.3 + i * 0.16); bx(0.04, 0.05, 1.5, IR, -0.15, Y + 0.03, 0.9); bx(0.04, 0.05, 1.5, IR, 0.15, Y + 0.03, 0.9);
    /* vintage yellow/cream streetcar */
    sub(0, Y + 0.08, 0.92, 0, function () {
      bx(0.46, 0.22, 0.92, 0xf0c64a, 0, 0.08, 0); bx(0.48, 0.22, 0.94, CR, 0, 0.3, 0); bx(0.5, 0.04, 0.98, 0xc9531f, 0, 0.52, 0); bx(0.44, 0.05, 0.86, CR, 0, 0.56, 0);
      for (var k = 0; k < 4; k++) { bx(0.5, 0.15, 0.13, 0x5a7ea6, 0, 0.32, -0.34 + k * 0.23, { roughness: 0.2 }); }
      bx(0.4, 0.17, 0.02, 0x5a7ea6, 0, 0.32, 0.48); sp(0.045, 0xfff2b0, 0, 0.16, 0.48, LAMP);
      bx(0.04, 0.12, 0.04, IR, 0, 0.6, 0); bx(0.3, 0.02, 0.02, IR, 0, 0.72, 0);
      for (k = 0; k < 4; k++) { var w = H.cyl(0.06, 0.06, 0.52, 10, IR); w.rotation.z = PI / 2; put(w, 0, 0.04, k < 2 ? 0.3 : -0.3); }
    });
    for (i = 0; i < 2; i++) { cy(0.02, 0.025, 1.0, 6, IR, i ? 1.4 : -1.4, Y, 1.2); bx(1.4, 0.02, 0.02, IR, i ? 0.7 : -0.7, Y + 1.0, 1.2); }
    if (L > 1) lamp(1.4, 0.4, 0.8); if (L > 2) { bx(0.9, 0.03, 0.03, IR, 0, Y + 0.95, 1.2); lamp(-1.4, 0.4, 0.8); }
    return G;
  };

  /* 12. 가스등 발전소·가스홀더 */
  B.gasworks = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 3.0, 0x6f6c68); var i, gx = 0.75, gz = 0.3;
    /* cylindrical iron-framed gasholder */
    cy(0.7, 0.72, 0.95, 20, 0x5d6672, gx, Y, gz, { metalness: 0.4, roughness: 0.6 }); cy(0.76, 0.76, 0.06, 20, IR, gx, Y + 0.95, gz);
    for (i = 0; i < 10; i++) { var an = i * PI / 5; cy(0.035, 0.035, 1.55, 5, IR, gx + Math.cos(an) * 0.86, Y, gz + Math.sin(an) * 0.86); }
    ringb(0.86, 16, IR, gx, Y + 1.5, gz, 0.05); ringb(0.86, 16, IR, gx, Y + 0.8, gz, 0.04); ringb(0.86, 16, IR, gx, Y + 0.2, gz, 0.04);
    cn(0.95, 0.25, 20, 0x4d5560, gx, Y + 1.55, gz, { metalness: 0.4 });
    for (i = 0; i < 5; i++) { var an2 = i * PI * 2 / 5; var d = H.box(0.04, 0.9, 0.03, IR); d.rotation.z = 0.5; put(d, gx + Math.cos(an2) * 0.87, Y + 0.7, gz + Math.sin(an2) * 0.87, -an2); }
    /* red-brick retort house with smoking stack */
    blk(1.55, 1.15, 1.2, 0xa04030, -0.95, Y, -0.65, 0xc9bfa8); roof(0.5, SL, 0, 1);
    for (i = 0; i < 3; i++) arch(-1.4 + i * 0.45, Y + 0.3, -0.04, 0.26, 0.6, h.winMat(), 0, 0.08);
    wz(0, 2, Y + 0.55, 0.22, 0.34, 0x3a4a5a, null);
    h.addChimney(G, -1.45, Y + 1.15, -0.95, 1.7, 0x8c3f30, A); bx(0.34, 0.1, 0.34, 0xc9bfa8, -1.45, Y + 1.0, -0.95);
    var pp = H.cyl(0.06, 0.06, 1.3, 8, 0x4a4f58); pp.rotation.z = PI / 2; put(pp, -0.1, Y + 0.45, -0.1); cy(0.07, 0.07, 0.4, 8, 0x4a4f58, 0.15, Y, -0.1);
    corners(3.2, 2.7, 0.9); if (L > 1) lamp(-0.2, 1.1, 0.9); if (L > 2) { cy(0.2, 0.2, 0.4, 10, 0x6b7480, -1.4, Y, 0.7); cy(0.2, 0.2, 0.4, 10, 0x6b7480, -0.9, Y, 0.9); }
    return G;
  };

  /* 13. 증기 방직공장 */
  B.textile_mill = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.4, 2.4, 0x77736c); var i, f, bk = 0xa24a38;
    blk(2.8, 2.0, 1.15, bk, 0, Y, -0.1, 0xc9bfa8);
    for (f = 0; f < 3; f++) { bx(2.88, 0.05, 1.23, 0xc9bfa8, 0, Y + 0.65 * f, -0.1); for (i = 0; i < 6; i++) arch(-1.1 + i * 0.44, Y + 0.14 + f * 0.65, 0.5, 0.24, 0.48, h.winMat(), 0, 0.07, null, 0xc9bfa8); }
    for (i = 0; i < 7; i++) bx(0.12, 1.95, 0.08, 0x8c3f30, -1.32 + i * 0.44, Y, 0.5);
    wz(0, 3, Y + 0.45, 0.22, 0.34, null, null); wz(0, 3, Y + 1.15, 0.22, 0.34, null, null); wz(0, 3, Y + 1.7, 0.2, 0.3, null, null);
    arch(0, Y, 0.5, 0.42, 0.55, WD, 0, 0.09, null, 0xc9bfa8);
    /* sawtooth skylight roof */
    for (i = 0; i < 5; i++) {
      var x = -1.12 + i * 0.56, s = H.box(0.66, 0.04, 1.1, SL); s.rotation.z = -0.5; put(s, x + 0.05, Y + 2.2, -0.1);
      bx(0.03, 0.3, 1.1, 0x8ed0e0, x - 0.28, Y + 2.0, -0.1, GLS);
    }
    h.addChimney(G, 1.55, Y, -0.2, 2.9, 0x8c3f30, A); bx(0.4, 0.12, 0.4, 0xc9bfa8, 1.55, Y + 2.0, -0.2);
    blk(0.6, 0.8, 0.6, bk, 1.45, Y, 0.85, 0xc9bfa8); roof(0.3, SL, 1);
    corners(3.2, 2.2, 0.8); if (L > 1) { bx(0.4, 0.1, 0.4, 0x6b7480, -0.9, Y, 0.95); bx(0.4, 0.1, 0.4, 0x6b7480, -0.4, Y, 0.95); } if (L > 2) cy(0.3, 0.3, 0.1, 10, WD, 0.3, Y, 0.95);
    return G;
  };

  /* 14. 왕립 병원·요양원 */
  B.hospital = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 2.9, 0x9a968c); var i;
    blk(0.95, 1.25, 2.4, CR, -1.25, Y, 0, BD); mr(1.1, 0.55, 2.5, SL, -1.25, Q.y, 0); wz(0, 4, Y + 0.65, 0.22, 0.34, 0x8c3f30, null);
    blk(0.95, 1.25, 2.4, CR, 1.25, Y, 0, BD); mr(1.1, 0.55, 2.5, SL, 1.25, Q.y, 0); wz(0, 4, Y + 0.65, 0.22, 0.34, 0x8c3f30, null);
    H.addWindow(G, 1.25, Y + 0.7, 1.2, 0, 0.22, 0.3, 0x8c3f30, null); H.addWindow(G, -1.25, Y + 0.7, 1.2, 0, 0.22, 0.3, 0x8c3f30, null);
    blk(1.5, 1.25, 1.1, CR, 0, Y, -0.3, BD); mr(1.7, 0.6, 1.25, SL, 0, Q.y, -0.3); h.addDormer(G, 0, Q.y + 0.2, 0.35, 0, CR, SL);
    for (i = 0; i < 3; i++) H.addWindow(G, -0.5 + i * 0.5, Y + 0.7, 0.26 + 0.0, 0, 0.22, 0.32, 0x8c3f30, null);
    /* central pediment with red cross */
    bx(0.9, 1.25, 0.2, LM, 0, Y, 0.3); rf(1.0, 0.42, 0.22, LM, 0, Y + 1.25, 0.32);
    bx(0.07, 0.24, 0.03, RD, 0, Y + 1.27, 0.46); bx(0.24, 0.07, 0.03, RD, 0, Y + 1.36, 0.46);
    arch(0, Y, 0.42, 0.4, 0.62, WD, 0, 0.08); bx(0.5, 0.06, 0.3, LM, 0, Y + 0.7, 0.5);
    bx(0.25, 0.25, 0.02, 0xffffff, 0, Y + 0.84, 0.42); bx(0.06, 0.18, 0.025, RD, 0, Y + 0.84, 0.435); bx(0.18, 0.06, 0.025, RD, 0, Y + 0.84, 0.435);
    /* manicured courtyard */
    bx(1.55, 0.03, 0.95, GR, 0, Y, 0.9); bx(0.28, 0.035, 0.95, 0xd9cfb8, 0, Y, 0.9);
    for (i = 0; i < 2; i++) { bx(0.5, 0.18, 0.12, 0x3f7a38, i ? 0.5 : -0.5, Y, 0.85); bx(0.5, 0.18, 0.12, 0x3f7a38, i ? 0.5 : -0.5, Y, 1.1); }
    fence(-0.75, 1.38, 0.75, 1.38, 8); if (L > 1) { lamp(-0.3, 1.2, 0.6); lamp(0.3, 1.2, 0.6); } if (L > 2) { tree(-1.5, 1.35, 0.9); tree(1.5, 1.35, 0.9); }
    return G;
  };

  /* 15. 근대 증권거래소 */
  B.stock_exchange = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.6, 3.0, 0xa09b90); var i;
    for (i = 0; i < 4; i++) bx(2.1 - i * 0.1, 0.08, 0.28, 0xd6cdb8, 0, Y + i * 0.08, 1.35 - i * 0.2);
    blk(2.5, 1.3, 1.9, LM, 0, Y + 0.32, -0.25, ST); wz(0, 3, Y + 0.95, 0.24, 0.4, null, null);
    bx(2.5, 0.35, 1.0, LM, 0, Y + 0.32, 0.85);
    for (i = 0; i < 6; i++) col(-0.95 + i * 0.38, Y + 0.32, 1.2, 1.25, 0.075, LM);
    for (i = 0; i < 5; i++) H.addWindow(G, -0.76 + i * 0.38, Y + 1.1, 0.72, 0, 0.18, 0.3, null, null);
    bx(2.1, 0.17, 0.6, LM, 0, Y + 1.57, 1.1); bx(2.15, 0.06, 0.62, GD, 0, Y + 1.74, 1.1); rf(2.2, 0.55, 0.62, LM, 0, Y + 1.8, 1.1);
    sp(0.16, GD, 0, Y + 2.0, 1.42, GLOW, 1); arch(0, Y + 0.32, 0.8, 0.5, 0.9, DK, 0, 0.1);
    bx(2.7, 0.12, 2.0, ST, 0, Y + 1.62, -0.25); balustrade(2.5, Y + 1.74, -1.2);
    dome(0.6, CU, 0, Y + 1.74, -0.3, LM);
    for (i = 0; i < 4; i++) lamp(-1.2 + i * 0.8, 1.55 - i * 0.0, 0.6);
    if (L > 1) { lamp(-1.55, 0.2, 0.7); lamp(1.55, 0.2, 0.7); } if (L > 2) { flag(1.0, -0.2, Y + 1.74, 0.6, RD, 0); flag(-1.0, -0.2, Y + 1.74, 0.6, 0x2f4a8a, 1); }
    return G;
  };

  /* 16. 유럽 그랜드 호텔 */
  B.grand_hotel = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 2.7, 0x9a968c); var i, f;
    blk(2.9, 1.9, 1.4, CR, 0, Y, -0.1, ST); bx(2.96, 0.55, 1.46, 0xe3d9bf, 0, Y, -0.1);
    for (i = 0; i < 6; i++) bx(2.96, 0.02, 1.47, 0xcbbfa3, 0, Y + 0.08 + i * 0.09, -0.1);
    for (f = 1; f < 3; f++) wz(f === 2 ? 5 : 5, 2, Y + 0.45 + f * 0.7 - 0.0, 0.22, 0.42, 0x8f2332, null);
    for (i = 0; i < 5; i++) { var x = -1.08 + i * 0.54; for (f = 0; f < 2; f++) { var by = Y + 0.95 + f * 0.65; bx(0.38, 0.03, 0.2, IR, x, by, 0.7); bx(0.38, 0.1, 0.02, IR, x, by + 0.14, 0.79); for (var k = 0; k < 4; k++) bx(0.015, 0.13, 0.015, IR, x - 0.15 + k * 0.1, by, 0.79); } }
    arch(0, Y, 0.62, 0.5, 0.78, h.winMat(), 0, 0.1, null, ST);
    var aw = H.box(1.0, 0.04, 0.55, 0xb0182e); aw.rotation.x = 0.45; put(aw, 0, Y + 0.88, 0.95);
    bx(1.0, 0.1, 0.03, 0x8f1226, 0, Y + 0.67, 1.17); cy(0.02, 0.02, 0.7, 5, IR, -0.45, Y, 1.17); cy(0.02, 0.02, 0.7, 5, IR, 0.45, Y, 1.17);
    mr(3.1, 0.85, 1.6, SL, 0, Y + 1.9, -0.1);
    for (i = 0; i < 4; i++) h.addDormer(G, -1.05 + i * 0.7, Y + 2.2, 0.5, 0, CR, SL); h.addChimney(G, 1.1, Y + 2.35, -0.3, 0.6, BR, A); h.addChimney(G, -1.1, Y + 2.35, -0.3, 0.6, BR, A);
    lamp(-0.65, 1.3, 0.8); lamp(0.65, 1.3, 0.8); if (L > 1) { lamp(-1.5, 1.2, 0.8); lamp(1.5, 1.2, 0.8); } if (L > 2) { flag(1.3, -0.1, Y + 2.7, 0.5, RD, 0); tree(-1.6, 1.15, 0.8); tree(1.6, 1.15, 0.8); }
    return G;
  };

  /* 17. 시립 중앙 도서관 */
  B.city_library = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 2.7, 0xa09b90); var i;
    blk(2.7, 1.35, 1.7, LM, 0, Y, -0.1, 0xcfc3a8);
    var xs = [-1.05, -0.65, 0.65, 1.05];
    for (i = 0; i < 4; i++) { arch(xs[i] * 1.0, Y + 0.45, 0.78, 0.26, 0.75, h.winMat(), 0, 0.06); }
    for (i = 0; i < 6; i++) bx(0.1, 1.3, 0.1, ST, -1.25 + i * 0.5, Y, 0.79);
    bx(2.76, 0.08, 0.12, ST, 0, Y + 1.2, 0.79); bx(2.8, 0.04, 0.14, GD, 0, Y + 1.0, 0.78);
    /* grand arched entrance with steps */
    bx(0.9, 0.08, 0.3, 0xd6cdb8, 0, Y, 1.0); bx(0.8, 0.08, 0.22, 0xd6cdb8, 0, Y + 0.08, 0.95);
    arch(0, Y + 0.16, 0.8, 0.55, 0.9, h.winMat(), 0, 0.1, null, ST); cy(0.04, 0.04, 0.9, 6, LM, -0.4, Y + 0.16, 0.85); cy(0.04, 0.04, 0.9, 6, LM, 0.4, Y + 0.16, 0.85);
    wz(0, 2, Y + 0.65, 0.24, 0.5, null, null);
    balustrade(2.7, Y + 1.35, 0.7); balustrade(2.7, Y + 1.35, -0.9); bx(0.12, 0.13, 1.6, LM, 1.35, Y + 1.35, -0.1); bx(0.12, 0.13, 1.6, LM, -1.35, Y + 1.35, -0.1);
    bx(2.5, 0.08, 1.5, SL, 0, Y + 1.35, -0.1);
    dome(0.6, CU, 0, Y + 1.43, -0.1, LM);
    for (i = 0; i < 2; i++) statue(i ? 1.2 : -1.2, Y + 1.43, 0.7, 0.6, 0xb8b09c);
    if (L > 1) { lamp(-0.9, 1.25, 0.8); lamp(0.9, 1.25, 0.8); } if (L > 2) { tree(-1.6, 1.15, 0.9); tree(1.6, 1.15, 0.9); lamp(-1.6, -1.0, 0.7); lamp(1.6, -1.0, 0.7); }
    return G;
  };

  /* 18. 근대 소방서·망루 */
  B.fire_station = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.1, 2.4, 0x7f7c76); var i, bk = 0xa5442f;
    blk(1.95, 1.15, 1.5, bk, -0.45, Y, -0.1, 0xd9cfb8); roof(0.5, SL, 0, 1);
    for (i = 0; i < 2; i++) { arch(-0.8 + i * 0.7, Y, 0.66, 0.55, 0.85, RD, 0, 0.1, null, 0xd9cfb8); bx(0.4, 0.2, 0.03, 0xf3d9a0, -0.8 + i * 0.7, Y + 0.55, 0.76, { emissive: 0xffd88a, emissiveIntensity: 0.5 }); bx(0.03, 0.55, 0.03, 0x9a1c1c, -0.8 + i * 0.7, Y, 0.78); }
    bx(0.5, 0.2, 0.02, GD, -0.45, Y + 0.9, 0.76); wz(0, 2, Y + 0.6, 0.22, 0.34, 0x8c3f30, null);
    /* brick hose-drying / lookout tower */
    blk(0.65, 2.3, 0.65, bk, 1.0, Y, -0.2, 0xd9cfb8); for (i = 0; i < 4; i++) bx(0.69, 0.05, 0.69, 0xd9cfb8, 1.0, Y + 0.45 + i * 0.5, -0.2);
    for (i = 0; i < 2; i++) { arch(1.0, Y + 0.6 + i * 0.7, 0.14, 0.14, 0.4, DK, 0, 0.06, null, 0xd9cfb8); }
    bx(0.07, 0.85, 0.03, 0xd9b36a, 1.0, Y + 0.0, 0.15); bx(0.02, 0.5, 0.02, 0x6a4a2a, 1.0, Y + 1.1, 0.15);
    var ty = Y + 2.3; bx(0.78, 0.08, 0.78, 0xd9cfb8, 1.0, ty, -0.2);
    for (i = 0; i < 4; i++) cy(0.03, 0.03, 0.4, 6, 0xd9cfb8, 1.0 + (i % 2 ? 0.28 : -0.28), ty + 0.08, -0.2 + (i < 2 ? 0.28 : -0.28));
    sp(0.1, GD, 1.0, ty + 0.3, -0.2, { metalness: 0.5 }, 1.1); sp(0.08, 0xfff0c0, 1.0, ty + 0.2, -0.2, LAMP);
    cn(0.5, 0.45, 4, SL, 1.0, ty + 0.48, -0.2); cy(0.012, 0.012, 0.35, 4, IR, 1.0, ty + 0.9, -0.2); sp(0.05, 0xffc060, 1.0, ty + 1.25, -0.2, LAMP);
    /* little red hose cart */
    bx(0.3, 0.15, 0.55, RD, -0.2, Y + 0.08, 1.1); for (i = 0; i < 2; i++) { var w = H.cyl(0.09, 0.09, 0.04, 10, IR); w.rotation.z = PI / 2; put(w, i ? -0.02 : -0.38, Y + 0.09, 1.1); }
    cy(0.1, 0.1, 0.06, 10, 0xd9b36a, -0.2, Y + 0.23, 1.1);
    corners(2.9, 2.2, 0.7); if (L > 2) { lamp(0, 1.0, 0.8); }
    return G;
  };

  /* 19. 강변 조선소 도크 */
  B.shipyard = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 3.0, 0x7a7266); var i, k;
    bx(1.7, 0.03, 2.8, 0x3b6f8e, -0.25, Y, 0, { roughness: 0.2, metalness: 0.3 }); bx(0.12, 0.2, 2.8, 0x8c8578, -1.1, Y, 0); bx(0.12, 0.2, 2.8, 0x8c8578, 0.6, Y, 0);
    for (i = 0; i < 5; i++) bx(0.1, 0.03, 0.1, 0x8c8578, -1.1, Y + 0.2, -1.2 + i * 0.6);
    var hy = Y + 0.12; bx(0.12, 0.1, 2.5, WD, -0.25, hy + 0.1, 0);
    for (i = 0; i < 4; i++) { bx(0.5, 0.12, 0.1, 0x6a4a2a, -0.25, hy, -0.9 + i * 0.6); bx(0.04, 0.22, 0.1, 0x6a4a2a, -0.5, hy, -0.9 + i * 0.6); bx(0.04, 0.22, 0.1, 0x6a4a2a, 0, hy, -0.9 + i * 0.6); }
    for (i = 0; i < 9; i++) {
      var tt = (i - 4) / 4.6, wd = 0.62 * (1 - tt * tt * 0.7), z = -1.0 + i * 0.25, hgt = 0.62 - Math.abs(tt) * 0.15;
      for (k = -1; k <= 1; k += 2) { var rb = H.box(0.035, hgt, 0.06, 0xb07a44); rb.rotation.z = k * 0.55; put(rb, -0.25 + k * wd * 0.42, hy + 0.1 + hgt * 0.42, z); }
    }
    for (k = -1; k <= 1; k += 2) { for (i = 0; i < 2; i++) { var pk = H.box(0.03, 0.2, 1.7 - i * 0.2, i ? 0xc58f55 : 0xa9743f); pk.rotation.z = k * 0.55; put(pk, -0.25 + k * (0.17 + i * 0.1), hy + 0.2 + i * 0.2, -0.1); } }
    cn(0.06, 0.3, 4, WD, -0.25, hy + 0.5, 1.35);
    /* wooden gantry crane */
    for (i = 0; i < 4; i++) cy(0.045, 0.05, 1.7, 6, WD, i % 2 ? 0.95 : -1.45, Y, i < 2 ? -0.7 : 0.7);
    bx(0.08, 0.08, 1.5, WD, -1.45, Y + 1.7, 0); bx(0.08, 0.08, 1.5, WD, 0.95, Y + 1.7, 0); bx(2.5, 0.1, 0.1, WD, -0.25, Y + 1.78, 0);
    bx(0.2, 0.12, 0.16, IR, -0.25, Y + 1.66, 0); bx(0.015, 0.6, 0.015, 0xcdb07a, -0.25, Y + 1.06, 0); bx(0.2, 0.15, 0.1, GD, -0.25, Y + 0.9, 0);
    /* brick workshop + planks */
    blk(1.0, 0.85, 1.0, BR, 1.2, Y, -1.0, 0xc9bfa8); roof(0.4, E === 3 ? SL : TC); H.addWindow(G, 1.2, Y + 0.45, -0.5, 0, 0.24, 0.3, 0x3a4a5a, null);
    for (i = 0; i < 5; i++) bx(0.7, 0.05, 0.2, i % 2 ? 0xc58f55 : 0xb88c5a, 1.2, Y + i * 0.05, 0.8); bx(0.7, 0.05, 0.18, 0xc58f55, 1.2, Y, 0.35); barrel(1.0, Y, 1.2, 0);
    if (L > 1) { lamp(0.75, 1.3, 0.8); } if (L > 2) { lamp(-1.5, -1.3, 0.8); barrel(1.4, Y, 1.2, 0); }
    return G;
  };

  /* 20. 개선문 기념광장 */
  B.triumph_arch = function (t, h, e, l, a) {
    init(t, h, e, l, a); pl(3.5, 3.1, 0xa9a396); var i, x;
    bx(3.3, 0.04, 2.9, 0xd2cab8, 0, Y, 0); for (i = -2; i <= 2; i++) { bx(0.04, 0.045, 2.9, 0x9a9284, i * 0.6, Y, 0); bx(3.3, 0.045, 0.04, 0x9a9284, 0, Y, i * 0.55); }
    cy(0.62, 0.66, 0.05, 20, 0xb8ae98, 0, Y, 1.0); cy(0.4, 0.4, 0.06, 20, 0xd2cab8, 0, Y + 0.05, 1.0);
    bx(1.7, 0.1, 1.1, 0xbfb49c, 0, Y, 0); var by = Y + 0.1;
    bx(0.5, 0.7, 1.0, LM, -0.58, by, 0); bx(0.5, 0.7, 1.0, LM, 0.58, by, 0);
    bx(1.66, 1.15, 1.0, LM, 0, by + 0.7, 0); bx(0.66, 0.02, 1.0, 0x6b655a, 0, by, 0);
    for (i = -1; i <= 1; i += 2) { put(rx(H.cyl(0.4, 0.4, 0.05, 16, 0xd9cfb8)), 0, by + 0.7, i * 0.5); put(rx(H.cyl(0.33, 0.33, 0.07, 16, 0x2e2a28)), 0, by + 0.7, i * 0.5); }
    bx(1.78, 0.1, 1.1, 0xd9cfb8, 0, by + 1.85, 0); bx(1.82, 0.07, 1.14, ST, 0, by + 1.95, 0); bx(1.7, 0.3, 1.0, LM, 0, by + 2.02, 0); bx(1.78, 0.07, 1.08, ST, 0, by + 2.32, 0);
    for (i = 0; i < 12; i++) bx(0.07, 0.1, 0.02, GD, -0.77 + i * 0.14, by + 1.88, 0.56);
    for (i = 0; i < 4; i++) { x = -0.77 + i * 0.51; bx(0.34, 0.2, 0.02, 0xc9bfa8, x, by + 2.07, 0.51); }
    for (x = -1; x <= 1; x += 2) {
      bx(0.34, 0.6, 0.03, 0xcfc4aa, x * 0.58, by + 0.5, 0.52); sp(0.05, LM, x * 0.58, by + 0.95, 0.55); bx(0.12, 0.3, 0.035, LM, x * 0.58, by + 0.55, 0.54);
      bx(0.34, 0.6, 0.03, 0xcfc4aa, x * 0.58, by + 0.5, -0.52); arch(x * 0.84 + x * 0.02, by, 0.0, 0.34, 0.9, 0x3b3631, x * PI / 2, 0.06, null, 0xd9cfb8);
      for (i = 0; i < 2; i++) lamp(x * 1.5, i ? 1.3 : -1.3, 0.9);
      bx(0.34, 0.07, 0.03, GD, x * 0.58, by + 1.15, 0.52);
    }
    bx(0.55, 0.12, 0.04, GD, 0, by + 1.65, 0.53); if (L > 1) { flag(0, 0, by + 2.4, 0.5, 0x2f4a8a, 0); } if (L > 2) { statue(-0.7, by + 2.4, 0, 0.7); statue(0.7, by + 2.4, 0, 0.7); }
    return G;
  };

  root.V6_BUILDING_BUILDERS_D = B;
})(typeof window !== 'undefined' ? window : globalThis);
