/* 투두 빌리지 v5 — buildings-pack-a.js
 * 11 detailed, era-evolving builders:
 *   cottage, manor_house, well, garden, lumber, farm, dairy, blacksmith, weaver, windmill, watermill
 * Signature: function(THREE, h, era 1|2|3, level 1|2|3, anim) -> THREE.Group
 * Attaches window.V5_BUILDING_BUILDERS_A (plain script). Base at y=0, plinth reaches y=-0.25.
 */
(function (root) {
  'use strict';
  const PI = Math.PI, U = undefined;
  const C = {
    stone: 0x8d897f, stoneD: 0x6f6c64, stoneL: 0xb9b2a0, moss: 0x6f8a4e, wood: 0x7a5230, woodD: 0x4a3221, plank: 0xc09058,
    pine: 0xb98550, thatch: 0xcdb064, shingle: 0x7b5238, terra: 0xc4553a, slate: 0x3b4350, iron: 0x2a2d33, brick: 0xa4492f,
    brickD: 0x7e3624, cream: 0xefe3c8, blush: 0xe9c1b5, sage: 0xb7c8a6, stucco: 0xe9c48f, white: 0xf1ede4, green: 0x4f8f3e,
    leaf: 0x6aa84f, dark: 0x1d2a33, water: 0x4aa8d8, hay: 0xe0c060, gold: 0xd8a93a, copper: 0x5fae9c, brass: 0xc9a14a,
    glass: 0xaee4e0, soil: 0x5a3d26, grass: 0x7fae56, red: 0xb3293a, blue: 0x2f5fb3, ochre: 0xd9a22a, wool: 0xf3efe6, bronze: 0x8a6a3a
  };
  const clamp = (v) => Math.max(1, Math.min(3, (v | 0) || 1));
  const GLASS = { transparent: true, opacity: 0.34, roughness: 0.1, metalness: 0.2 };
  const WATER = { transparent: true, opacity: 0.82, roughness: 0.05, metalness: 0.3, emissive: 0x2a7ab0, emissiveIntensity: 0.25 };

  /* ───────────── kit: placement helpers bound to a group (y arg = bottom for solids) ───────────── */
  function kit(THREE, h, g) {
    const k = { g, THREE, h };
    k.put = (m, x, y, z, ry, rx, rz) => {
      m.position.set(x, y, z);
      if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
      g.add(m); return m;
    };
    k.box = (w, hh, d, c, x, y, z, o, ry) => k.put(h.box(w, hh, d, c, o), x, y + hh / 2, z, ry);
    k.cyl = (rt, rb, hh, s, c, x, y, z, o) => k.put(h.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z);
    k.cylX = (r, len, s, c, x, y, z, o) => k.put(h.cyl(r, r, len, s, c, o), x, y, z, 0, 0, PI / 2);   // axis along X, y = centre
    k.cylZ = (r, len, s, c, x, y, z, o) => k.put(h.cyl(r, r, len, s, c, o), x, y, z, 0, PI / 2, 0);   // axis along Z, y = centre
    k.cone = (r, hh, s, c, x, y, z, o) => k.put(h.cone(r, hh, s, c, o), x, y + hh / 2, z);
    k.ball = (r, c, x, y, z, o, sx, sy, sz) => {
      const m = k.put(h.sphere(r, 10, 8, c, o), x, y, z);
      if (sx !== U) m.scale.set(sx, sy, sz); return m;
    };
    k.torus = (r, t, c, x, y, z, rx, ry, o, segs, half) => {
      const rg = new THREE.Group(), n = segs || (r > 0.45 ? 10 : 8), cnt = half ? Math.ceil(n / 2) : n;
      const len = 2 * r * Math.sin(PI / n) + t * 0.6, d = t * 2;
      for (let i = 0; i < cnt; i++) {
        const a = (i + 0.5) / n * PI * 2, seg = h.box(len, d, d, c, o);
        seg.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); seg.rotation.z = a + PI / 2; rg.add(seg);
      }
      return k.put(rg, x, y, z, ry, rx);
    };
    k.win = (x, y, z, ry, ww, wh, sh, sill) => {
      ww = ww || 0.24; wh = wh || 0.30;
      const wg = new THREE.Group(), fr = h.box(ww + 0.07, wh + 0.07, 0.045, C.woodD), pn = h.box(ww, wh, 0.055, 0xffe4a1);
      pn.material = h.winMat(); pn.position.z = 0.008; wg.add(fr, pn);
      if (sill) { const sl = h.box(ww + 0.1, 0.04, 0.08, C.stone); sl.position.set(0, -wh * 0.5 - 0.02, 0.024); wg.add(sl); }
      if (sh) {
        const sw = ww * 0.42, sx = ww * 0.5 + sw * 0.5 + 0.02;
        [-1, 1].forEach((s) => { const st = h.box(sw, wh + 0.02, 0.03, sh); st.position.set(s * sx, 0, 0.022); st.rotation.y = -s * 0.16; wg.add(st); });
      }
      return k.put(wg, x, y, z, ry);
    };
    k.glow = (m) => { m.material = h.winMat(); return m; };
    k.gable = (w, hh, d, c, x, y, z, o, ry) => k.put(h.gableRoof(w, hh, d, c, o), x, y, z, ry);
    k.hip = (w, d, hh, c, x, y, z, o) => {               // 4-sided pyramid/hip roof for any rectangle
      const gp = new THREE.Group(), cn = h.cone(w / Math.SQRT2, hh, 4, c, o);
      cn.rotation.y = PI / 4; cn.position.y = hh / 2; gp.add(cn); gp.scale.z = d / w;
      return k.put(gp, x, y, z);
    };
    k.sub = (x, z, ry) => { const sg = new THREE.Group(); k.put(sg, x, 0, z, ry); return kit(THREE, h, sg); };
    k.lamp = (x, z, tall) => {                           // wrought-iron globe streetlamp
      tall = tall || 0.9;
      k.cyl(0.025, 0.045, tall, 6, C.iron, x, 0, z); k.cyl(0.07, 0.07, 0.04, 8, C.iron, x, 0, z);
      k.box(0.15, 0.03, 0.15, C.iron, x, tall, z); k.glow(k.ball(0.07, 0xffe2a0, x, tall + 0.11, z));
      k.cone(0.1, 0.08, 4, C.iron, x, tall + 0.18, z);
    };
    k.fence = (x1, z1, x2, z2, c, hh, step, rails) => {   // posts + rails from (x1,z1) to (x2,z2)
      hh = hh || 0.28; const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (step || 0.3))), ry = -Math.atan2(dz, dx);
      for (let i = 0; i <= n; i++) k.box(0.045, hh, 0.045, c, x1 + dx * i / n, 0, z1 + dz * i / n);
      (rails || [0.4, 0.78]).forEach((f) => k.box(L, 0.028, 0.024, c, (x1 + x2) / 2, hh * f, (z1 + z2) / 2, U, ry));
    };
    k.barrel = (x, z, r, hh, c) => {
      r = r || 0.1; hh = hh || 0.2; k.cyl(r, r, hh, 10, c || C.wood, x, 0, z);
      [0.25, 0.75].forEach((f) => k.cyl(r * 1.06, r * 1.06, 0.016, 10, C.iron, x, hh * f, z));
    };
    k.hay = (x, z, ry, y0) => { y0 = y0 || 0; k.box(0.245, 0.012, 0.155, C.woodD, x, y0 + 0.06, z, U, ry); return k.box(0.24, 0.14, 0.15, C.hay, x, y0, z, U, ry); };
    k.logs = (x, z, rows, len, alongZ) => {              // neat horizontal log pyramid
      for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) {
        const o = (i - (rows - r - 1) / 2) * 0.115, c = (i + r) % 2 ? C.pine : C.plank, y = 0.055 + r * 0.098;
        if (alongZ) k.cylZ(0.052, len, 7, c, x + o, y, z); else k.cylX(0.052, len, 7, c, x, y, z + o);
      }
    };
    k.planks = (x, z, n, ry) => { for (let i = 0; i < n; i++) k.box(0.5, 0.032, 0.2, i % 2 ? C.plank : C.pine, x, i * 0.045, z, U, ry); [-0.18, 0.18].forEach((s) => k.box(0.04, 0.03, 0.22, C.woodD, x + s, 0, z, U, ry)); };
    k.pot = (x, z, c, f, y0) => { y0 = y0 || 0; k.cyl(0.05, 0.037, 0.09, 8, C.terra, x, y0, z); k.ball(0.07, c || C.leaf, x, y0 + 0.14, z); k.ball(0.025, f || 0xe2506b, x + 0.03, y0 + 0.2, z); };
    k.flowers = (x, z, w, d, cols, n, y) => {
      for (let i = 0; i < n; i++) k.ball(0.028, cols[i % cols.length], x + (((i * 37) % 100) / 100 - 0.5) * w, (y || 0.1) + (i % 3) * 0.015, z + (((i * 53) % 100) / 100 - 0.5) * d);
    };
    k.cypress = (x, z, s) => { s = s || 1; k.cyl(0.02, 0.03, 0.12 * s, 5, C.woodD, x, 0, z); k.cone(0.12 * s, 0.75 * s, 8, 0x2f5a35, x, 0.1 * s, z); k.cone(0.08 * s, 0.4 * s, 8, 0x3b6b3d, x, 0.6 * s, z); };
    k.sheep = (x, z, ry) => {
      const s = k.sub(x, z, ry);
      s.ball(0.1, C.wool, 0, 0.17, 0, U, 1, 0.85, 1.3); s.ball(0.07, C.wool, 0, 0.23, -0.04);
      s.box(0.07, 0.07, 0.08, 0x3a2f2a, 0, 0.17, 0.15); [-1, 1].forEach((q) => { s.box(0.03, 0.02, 0.03, 0x3a2f2a, q * 0.045, 0.25, 0.14); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p) => s.cyl(0.015, 0.015, 0.1, 5, 0x3a2f2a, p[0] * 0.05, 0, p[1] * 0.08));
    };
    k.cow = (x, z, ry) => {
      const s = k.sub(x, z, ry);
      s.box(0.19, 0.15, 0.36, C.wool, 0, 0.12, 0); s.box(0.2, 0.08, 0.1, 0x4a3a30, 0, 0.17, 0.05); s.box(0.1, 0.1, 0.1, 0xe8d6cc, 0, 0.2, 0.23);
      s.box(0.05, 0.03, 0.04, 0xd9a0a0, 0, 0.185, 0.29); [-1, 1].forEach((q) => { s.cone(0.012, 0.05, 4, C.cream, q * 0.05, 0.28, 0.22); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p) => s.cyl(0.02, 0.02, 0.12, 5, 0x4a3a30, p[0] * 0.065, 0, p[1] * 0.13));
      s.box(0.015, 0.14, 0.015, 0x4a3a30, 0, 0.1, -0.19);
    };
    return k;
  }

  /* ───────────── walls: plinth + N floors (jetty, timber, windows, door, quoins) ───────────── */
  function body(k, h, o) {
    const g = k.g, w = o.w, d = o.d, n = o.n || 1, fh = o.fh || 0.6, jet = o.jet || 0, ww = o.ww || 0.26, wh = o.wh || 0.32;
    k.box(w + 0.16, 0.3, d + 0.16, o.stone || C.stone, 0, -0.25, 0);
    let y = 0.05, fw = w, fd = d;
    for (let f = 0; f < n; f++) {
      fw = w + (f > 0 ? jet : 0); fd = d + (f > 0 ? jet : 0);
      const col = Array.isArray(o.wall) ? o.wall[Math.min(f, o.wall.length - 1)] : o.wall;
      k.box(fw, fh, fd, col, 0, y, 0);
      if (f > 0 && jet) {                                  // jetty joist ends & knee brackets
        [-1, 1].forEach((s) => { k.box(0.06, 0.07, fd - 0.04, C.woodD, s * (fw / 2 - 0.05), y - 0.06, 0); k.box(fw - 0.04, 0.07, 0.06, C.woodD, 0, y - 0.06, s * (fd / 2 - 0.05)); });
        [-0.5, 0.5].forEach((s) => k.box(0.05, 0.1, 0.14, C.woodD, s * fw * 0.7 / 1.4, y - 0.12, fd / 2 - 0.04));
      }
      if (o.timber && f >= (o.tf || 0)) {
        h.addHalfTimber(g, fw, fh, fd, y, o.timber);
        if (o.sideTimber) {
          [-1, 1].forEach((s) => k.box(0.045, fh, 0.055, o.timber, s * (fw / 2 + 0.008), y, 0));
        }
      }
      if (o.cornice) { k.box(fw + 0.1, 0.06, fd + 0.1, o.cornice, 0, y + fh - 0.04, 0); if (f > 0) k.box(fw + 0.05, 0.035, fd + 0.05, o.cornice, 0, y - 0.015, 0); }
      const wy = y + fh * 0.5, sh = o.shut, fl = o.flow, sl = o.noSideSill ? false : true;
      const xs = f === 0 ? [-0.3 * fw, 0.3 * fw] : (o.topSingle && f === n - 1 ? [0] : (fw > 1.9 ? [-0.34 * fw, 0, 0.34 * fw] : [-0.28 * fw, 0.28 * fw]));
      if (o.door === false && f === 0) xs.splice(0, xs.length, -0.38 * fw, 0.38 * fw);
      xs.forEach((x, xi) => {
        if (o.compactFront && f > 0) k.win(x, wy, fd / 2 + 0.01, 0, ww, wh, sh, sl);
        else h.addWindow(g, x, wy, fd / 2, 0, ww, wh, sh, (f === 0 && (!o.oneFlower || xi === 0)) ? fl : U);
      });
      k.win(fw / 2 + 0.01, wy, 0, PI / 2, ww, wh, sh, sl);
      k.win(-fw / 2 - 0.01, wy, 0, -PI / 2, ww, wh, sh, sl);
      k.win(0, wy, -fd / 2 - 0.01, PI, ww, wh, sh, sl);
      y += fh;
    }
    if (o.quoins) {
      const qs = 0.12, qh = y - 0.05;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p) => k.box(qs, qh, qs, o.quoins, p[0] * (fw / 2 - qs * 0.22), 0.05, p[1] * (fd / 2 - qs * 0.22)));
    }
    if (o.door !== false) {                                 // front door, step, optional round arch
      const dc = o.doorC || C.wood, z = d / 2;
      k.box(0.36, 0.52, 0.05, o.doorFrame || C.woodD, 0, 0.05, z + 0.01);
      k.box(0.28, 0.46, 0.06, dc, 0, 0.05, z + 0.02); k.ball(0.018, C.gold, 0.08, 0.3, z + 0.06);
      if (o.arch) { k.put(h.cyl(0.18, 0.18, 0.05, 12, o.doorFrame || C.stoneL), 0, 0.56, z + 0.01, 0, PI / 2); k.put(h.cyl(0.14, 0.14, 0.06, 12, dc), 0, 0.51, z + 0.02, 0, PI / 2); }
      k.box(0.5, 0.07, 0.2, o.stone || C.stone, 0, -0.02, z + 0.1);
    }
    return { top: y, w: fw, d: fd };
  }
  const ridgeZ = (k, w, d, hh, c, y, o) => { k.gable(w + 0.24, hh, d + 0.22, c, 0, y, 0, o); k.box(0.09, 0.07, d + 0.3, C.woodD, 0, y + hh - 0.02, 0); };
  const ridgeX = (k, w, d, hh, c, y, o, x, z) => { k.gable(d + 0.22, hh, w + 0.24, c, x || 0, y, z || 0, o, PI / 2); k.box(w + 0.3, 0.07, 0.09, C.woodD, x || 0, y + hh - 0.02, z || 0); };
  const leanTo = (k, w, d, c, x, y, z, ry) => k.put(k.h.box(w, 0.05, d, c), x, y, z, ry || 0, 0, 0.3);

  /* ───────────── 1. COTTAGE ───────────── */
  function cottage(k, h, era, lv, A) {
    const w = 1.45 + lv * 0.17, d = 1.25 + lv * 0.1, g = k.g;
    if (era === 1) {
      const jet = lv > 1 ? 0.16 : 0;
      const shCol = [0x3d6b4a, 0x8a3b2b, 0x2f5d8a][lv - 1];
      const b = body(k, h, { w, d, n: lv > 1 ? 2 : 1, fh: 0.64, wall: [C.cream, 0xe2cfa6], timber: C.woodD, tf: lv > 1 ? 1 : 0, sideTimber: true, jet, shut: shCol, flow: [0xd94a6a, 0xf2c14e, 0xe0693a][lv - 1], compactFront: true, noSideSill: true, oneFlower: lv > 1 });
      const rh = 0.62 + 0.12 * lv; ridgeZ(k, b.w, b.d, rh, lv === 1 ? C.thatch : C.shingle, b.top, { flatShading: true });
      k.win(0, b.top + 0.24, b.d / 2 + 0.11, 0, 0.17, 0.2, U, false);
      k.win(0, b.top + 0.24, -b.d / 2 - 0.11, PI, 0.17, 0.2, U, false);
      h.addChimney(g, w * 0.36, b.top - 0.15, -d * 0.15, rh * 0.7 + 0.3, C.stone, A);
      k.logs(-w / 2 - 0.28, 0.1, 2, 0.36, 1); k.box(0.42, 0.03, 0.12, C.woodD, -w / 2 - 0.28, 0.26, 0.1);
      const fz = d / 2 + 0.52;                              // front garden picket fence with gate gap
      k.fence(-w / 2 - 0.28, fz, -0.22, fz, C.white, 0.2, 0.44, [0.5]); k.fence(0.22, fz, w / 2 + 0.28, fz, C.white, 0.2, 0.44, [0.5]);
      k.flowers(0, d / 2 + 0.36, w * 1.1, 0.1, [0xd94a6a, 0xf2c14e, 0xffffff], 3, 0.03);
      if (lv >= 3) { k.box(0.75, 0.5, 0.68, C.cream, w / 2 + 0.42, 0.05, -0.1); leanTo(k, 0.96, 0.82, C.shingle, w / 2 + 0.42, 0.62, -0.1, 0); k.barrel(w / 2 + 0.22, d / 2 + 0.1, 0.09, 0.2); }
    } else if (era === 2) {
      const n = lv > 1 ? 2 : 1;
      const b = body(k, h, { w, d, n, fh: 0.66, wall: [C.stucco, 0xf0d4a4], stone: C.stoneL, quoins: C.stoneL, shut: 0x2f6f6a, flow: 0xd0455a, arch: true, doorC: 0x4a7a5a, doorFrame: C.stoneL, cornice: 0xf5e6c8, compactFront: true, noSideSill: true, oneFlower: lv >= 3 });
      const rh = 0.46 + 0.08 * lv; k.gable(b.w + 0.34, rh, b.d + 0.3, C.terra, 0, b.top, 0); k.box(0.11, 0.07, b.d + 0.38, 0x9b3f2a, 0, b.top + rh - 0.02, 0);
      [-1, 1].forEach((s) => k.box(0.05, 0.05, b.d + 0.34, 0xa94a30, s * (b.w / 2 + 0.12), b.top + 0.02, 0));
      h.addChimney(g, -w * 0.3, b.top - 0.1, -d * 0.2, rh + 0.35, C.terra, A);
      k.pot(0.35, d / 2 + 0.2); k.pot(-0.35, d / 2 + 0.2, 0x4f8f3e, 0xf2c14e);
      for (let i = 0; i < 3; i++) k.ball(0.09, i % 2 ? 0x3f7a35 : C.leaf, -w / 2 - 0.02, 0.16 + i * 0.22, d / 2 - 0.06);
      if (lv >= 2) {                                        // balcony
        const by = 0.05 + 0.66 - 0.01; k.box(0.9, 0.05, 0.34, C.stoneL, 0, by, d / 2 + 0.15);
        for (let i = 0; i < 4; i++) k.box(0.025, 0.2, 0.025, C.iron, -0.39 + i * 0.26, by + 0.05, d / 2 + 0.3); k.box(0.9, 0.025, 0.03, C.iron, 0, by + 0.25, d / 2 + 0.3);
        [-1, 1].forEach((s) => k.box(0.03, 0.2, 0.3, C.iron, s * 0.44, by + 0.05, d / 2 + 0.15));
        k.pot(0.3, d / 2 + 0.2, U, 0xf2c14e, by + 0.05);
      }
      if (lv >= 3) { k.box(0.7, 0.55, 0.8, C.stucco, w / 2 + 0.4, 0.05, -0.05); k.hip(0.9, 1.0, 0.35, C.terra, w / 2 + 0.4, 0.6, -0.05); k.pot(w / 2 + 0.3, 0.4); }
    } else {
      const n = lv === 1 ? 2 : 3, col = [C.cream, C.blush, C.sage][lv - 1], ww = w * 0.92;
      const b = body(k, h, { w: ww, d: d * 0.95, n, fh: 0.62, wall: [col], stone: C.stoneL, quoins: C.white, shut: 0x2f4a3a, flow: U, ww: 0.26, wh: 0.38, cornice: C.white, doorC: 0x2f4a3a, doorFrame: C.white, compactFront: true, noSideSill: true, topSingle: n >= 3 });
      k.put(h.mansardRoof(b.w + 0.12, 0.6, b.d + 0.12, C.slate), 0, b.top, 0); k.box(b.w + 0.2, 0.04, b.d + 0.2, C.white, 0, b.top - 0.01, 0);
      k.box(b.w * 0.72, 0.05, b.d * 0.72, C.stoneL, 0, b.top + 0.58, 0); k.box(b.w * 0.68, 0.05, 0.05, C.iron, 0, b.top + 0.63, 0, { metalness: 0.5 }); // zinc mansard ridge cap
      h.addDormer(g, 0, b.top + 0.2, b.d / 2 - 0.1, 0, col, C.slate);
      h.addDormer(g, 0, b.top + 0.2, -b.d / 2 + 0.1, PI, col, C.slate);
      h.addChimney(g, b.w * 0.3, b.top + 0.1, -b.d * 0.25, 0.55, C.brick, A);
      const by = 0.05 + 0.62 - 0.01; k.box(0.82, 0.045, 0.3, C.iron, 0, by, b.d / 2 + 0.13);   // wrought-iron balcony
      for (let i = 0; i < 4; i++) k.box(0.018, 0.2, 0.018, C.iron, -0.36 + i * 0.24, by + 0.04, b.d / 2 + 0.27); k.box(0.82, 0.022, 0.03, C.iron, 0, by + 0.24, b.d / 2 + 0.27);
      [-1, 1].forEach((s) => k.box(0.025, 0.2, 0.26, C.iron, s * 0.4, by + 0.04, b.d / 2 + 0.13));
      k.box(0.6, 0.06, 0.16, C.stoneL, 0, -0.04, b.d / 2 + 0.22);
      k.lamp(b.w / 2 + 0.32, b.d / 2 + 0.2, 0.85);
    }
  }

  /* ───────────── 2. MANOR HOUSE ───────────── */
  function manor_house(k, h, era, lv, A) {
    const g = k.g, w = 2.0 + lv * 0.12, d = 1.2;
    if (era === 1) {
      const b = body(k, h, { w, d, n: 2, fh: 0.7, wall: [0x9a958a, 0xe6d6b0], timber: C.woodD, tf: 1, jet: 0, shut: 0x6b2f2f, flow: U, stone: C.stoneD, ww: 0.24, wh: 0.36, doorC: 0x4a3221, arch: true });
      ridgeX(k, b.w, b.d, 0.75, 0x5a4a44, b.top, { flatShading: true });
      h.addChimney(g, -w * 0.3, b.top, 0.0, 1.0, C.stone, A); h.addChimney(g, w * 0.15, b.top, 0.0, 0.9, C.stone, A);
      const tur = (x, z, hh) => {                            // stone corner turret w/ conical spire
        k.cyl(0.34, 0.38, hh, 10, C.stone, x, -0.2, z); k.cyl(0.4, 0.4, 0.08, 10, C.stoneD, x, hh - 0.2, z);
        for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.7; k.box(0.05, 0.2, 0.03, C.dark, x + Math.sin(a) * 0.36, hh * 0.45 + i * 0.25, z + Math.cos(a) * 0.36, U, a); }
        k.cone(0.46, 0.85, 10, 0x7a3030, x, hh - 0.12, z, { flatShading: true }); k.cyl(0.015, 0.015, 0.4, 4, C.woodD, x, hh + 0.7, z);
        const bn = k.box(0.26, 0.15, 0.015, C.red, x + 0.14, hh + 1.0, z); A.banners.push({ mesh: bn, phase: x });
      };
      tur(w / 2, d / 2, 1.9);
      if (lv >= 2) {                                         // L-shaped rear wing
        const s = k.sub(-(w / 2 - 0.55), -(d / 2 + 0.55), 0);
        const wb = body(s, h, { w: 1.1, d: 1.1, n: 2, fh: 0.7, wall: [0x9a958a, 0xe6d6b0], timber: C.woodD, tf: 1, shut: 0x6b2f2f, stone: C.stoneD, door: false });
        ridgeZ(s, wb.w, wb.d, 0.7, 0x5a4a44, wb.top, { flatShading: true });
      }
      if (lv >= 3) {                                         // 2nd turret + courtyard wall with gate arch
        tur(-w / 2, d / 2, 1.5);
        const wz = d / 2 + 0.9; [-1, 1].forEach((s) => k.box(0.8, 0.4, 0.14, C.stone, s * 0.85, -0.1, wz)); k.box(0.9, 0.12, 0.14, C.stoneD, 0, 0.18, wz);
        [-0.5, 0.5].forEach((s) => k.box(0.14, 0.62, 0.18, C.stoneD, s, -0.1, wz)); k.put(h.cyl(0.25, 0.25, 0.15, 12, C.stoneD), 0, 0.2, wz, 0, PI / 2);
      }
    } else if (era === 2) {
      const b = body(k, h, { w: w + 0.2, d, n: 2, fh: 0.68, wall: [C.cream, 0xf3dfb4], stone: C.stoneL, shut: 0x2f6f6a, flow: U, arch: true, doorC: 0x4a7a5a, doorFrame: C.stoneL, cornice: C.white, ww: 0.24, wh: 0.34 });
      k.hip(b.w + 0.4, b.d + 0.4, 0.58, C.terra, 0, b.top, 0); k.box(b.w + 0.1, 0.06, b.d + 0.1, C.white, 0, b.top - 0.02, 0);
      h.addChimney(g, -b.w * 0.25, b.top, 0, 0.6, C.terra, A); h.addChimney(g, b.w * 0.25, b.top, 0, 0.6, C.terra, A);
      const n = 6, lz = d / 2 + 0.3, cw = (b.w - 0.3) / (n - 1);      // colonnade loggia
      k.box(b.w - 0.1, 0.05, 0.42, C.stoneL, 0, -0.02, lz - 0.05);
      for (let i = 0; i < n; i++) { const x = -b.w / 2 + 0.15 + i * cw; k.cyl(0.045, 0.05, 0.64, 10, C.white, x, 0.03, lz); k.box(0.12, 0.04, 0.12, C.white, x, 0.67, lz); k.box(0.11, 0.03, 0.11, C.white, x, 0.0, lz); }
      k.box(b.w - 0.1, 0.1, 0.16, C.white, 0, 0.71, lz); for (let i = 0; i < 14; i++) k.cyl(0.015, 0.015, 0.1, 5, C.white, -b.w / 2 + 0.2 + i * (b.w - 0.4) / 13, 0.81, lz);
      k.box(b.w - 0.2, 0.025, 0.05, C.white, 0, 0.91, lz);
      if (lv >= 2) [-1, 1].forEach((s) => { const sw = k.sub(s * (b.w / 2 + 0.5), 0.0, 0); const wb = body(sw, h, { w: 0.9, d: 1.0, n: 1, fh: 0.7, wall: [C.cream], stone: C.stoneL, shut: 0x2f6f6a, cornice: C.white, door: false, arch: true }); sw.hip(1.2, 1.3, 0.4, C.terra, 0, wb.top, 0); });
      if (lv >= 3) {                                          // cupola, urns, cypress
        k.cyl(0.24, 0.26, 0.28, 10, C.cream, 0, b.top + 0.4, 0); k.cyl(0.28, 0.28, 0.04, 10, C.white, 0, b.top + 0.66, 0); k.ball(0.26, C.terra, 0, b.top + 0.68, 0, U, 1, 0.8, 1); k.cyl(0.015, 0.015, 0.18, 4, C.gold, 0, b.top + 0.85, 0);
        [-1, 1].forEach((s) => { k.cypress(s * (b.w / 2 + 0.9), d / 2 + 0.5, 1.2); k.cyl(0.05, 0.035, 0.12, 8, C.stoneL, s * (b.w / 2 - 0.12), b.top + 0.0, 0.0); });
      }
    } else {
      const b = body(k, h, { w: w + 0.2, d, n: 2, fh: 0.72, wall: [C.cream], stone: C.stoneL, shut: 0x30443a, ww: 0.26, wh: 0.4, cornice: C.white, door: false });
      k.put(h.mansardRoof(b.w + 0.12, 0.6, b.d + 0.12, C.slate), 0, b.top, 0); k.box(b.w + 0.2, 0.04, b.d + 0.2, C.white, 0, b.top - 0.01, 0);
      [-0.7, 0.7].forEach((x) => h.addDormer(g, x, b.top + 0.22, b.d / 2 - 0.1, 0, C.cream, C.slate)); h.addDormer(g, 0, b.top + 0.22, b.d / 2 - 0.1, 0, C.cream, C.slate);
      h.addChimney(g, -b.w * 0.3, b.top + 0.1, -0.2, 0.6, C.brick, A); h.addChimney(g, b.w * 0.3, b.top + 0.1, -0.2, 0.6, C.brick, A);
      const pz = d / 2 + 0.17;                                  // central pavilion + pediment
      k.box(0.95, 1.44, 0.34, C.cream, 0, 0.05, pz); h.addHalfTimber && 0;
      [-0.42, 0.42].forEach((x) => k.box(0.08, 1.44, 0.06, C.white, x, 0.05, pz + 0.18)); [-0.2, 0.2].forEach((x) => k.cyl(0.045, 0.05, 0.7, 10, C.white, x, 0.05, pz + 0.26));
      k.box(0.95, 0.1, 0.36, C.white, 0, 0.75, pz); k.gable(1.1, 0.3, 0.36, C.white, 0, 1.49, pz);
      k.box(0.3, 0.52, 0.05, 0x30443a, 0, 0.1, pz + 0.19); k.put(h.cyl(0.15, 0.15, 0.05, 12, 0x30443a), 0, 0.62, pz + 0.19, 0, PI / 2);
      h.addWindow(g, 0, 1.12, pz + 0.17, 0, 0.3, 0.4, 0x30443a, U);
      for (let i = 0; i < 3; i++) k.box(1.2 + i * 0.25, 0.07, 0.2, C.stoneL, 0, -0.18 + i * 0.07, pz + 0.3 + i * 0.14 - 0.03 * i);   // grand steps
      const dc = k.cyl(0.3, 0.32, 0.22, 10, C.cream, 0, b.top + 0.6, 0); k.ball(0.33, C.copper, 0, b.top + 0.8, 0, U, 1, 0.85, 1); k.cyl(0.015, 0.015, 0.2, 4, C.gold, 0, b.top + 1.05, 0); k.ball(0.03, C.gold, 0, b.top + 1.27, 0);
      if (lv >= 2) {                                             // wrought-iron terrace railings & wings
        const rz = pz + 0.62, rw = b.w; for (let i = 0; i < 20; i++) k.box(0.014, 0.16, 0.014, C.iron, -rw / 2 + i * rw / 19, -0.02, rz);
        k.box(rw, 0.02, 0.03, C.iron, 0, 0.14, rz); [-1, 1].forEach((s) => k.ball(0.04, C.iron, s * rw / 2, 0.2, rz));
        [-1, 1].forEach((s) => { const sw = k.sub(s * (b.w / 2 + 0.52), 0, 0); const wb = body(sw, h, { w: 0.95, d: 1.0, n: 2, fh: 0.62, wall: [C.cream], stone: C.stoneL, shut: 0x30443a, cornice: C.white, door: false, wh: 0.34 }); sw.k = 0; sw.put(h.mansardRoof(1.05, 0.5, 1.1, C.slate), 0, wb.top, 0); });
      }
      if (lv >= 3) [-1, 1].forEach((s) => k.lamp(s * (b.w / 2 + 0.25), pz + 0.7, 0.95));
    }
  }

  /* ───────────── 3. WELL / FOUNTAIN ───────────── */
  function well(k, h, era, lv, A) {
    const pr = 1.04 + 0.08 * lv;
    const WATER_DEEP = { transparent: true, opacity: 0.88, roughness: 0.06, metalness: 0.32, emissive: 0x164a66, emissiveIntensity: 0.25, noTex: true };
    const trough = (x, z, ry) => {
      const s = k.sub(x, z, ry || 0);
      s.box(0.52, 0.16, 0.22, C.wood, 0, 0.06, 0); s.box(0.54, 0.03, 0.24, C.woodD, 0, 0.21, 0);
      s.box(0.44, 0.03, 0.14, C.water, 0, 0.19, 0, WATER_DEEP);
    };
    const windlass = (yRoll, crankC, ropeH) => {
      k.cylX(0.042, 1.16, 8, C.woodD, 0, yRoll, 0);
      k.box(0.04, 0.24, 0.04, crankC, 0.60, yRoll - 0.10, 0);
      k.cylX(0.024, 0.12, 6, C.wood, 0.66, yRoll - 0.10, 0);
      k.cyl(0.014, 0.014, ropeH, 5, 0xcab37c, 0, yRoll - ropeH, 0);
      k.cyl(0.085, 0.068, 0.13, 8, C.wood, 0, yRoll - ropeH - 0.08, 0);
      k.cyl(0.088, 0.088, 0.018, 8, C.iron, 0, yRoll - ropeH - 0.02, 0);
    };

    if (era === 1) {
      // Circular cobblestone apron plinth (y = -0.25..0.06) + perimeter cobble curb stones
      k.cyl(pr, pr + 0.06, 0.31, 14, 0x928b7e, 0, -0.25, 0);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.box(0.30, 0.04, 0.14, i % 2 ? C.stone : C.stoneD, Math.cos(a) * (pr - 0.12), 0.05, Math.sin(a) * (pr - 0.12), U, PI / 2 - a); }
      // Octagonal carved stone well curb + coping rim + dark shimmering water
      k.cyl(0.50, 0.55, 0.52, 8, C.stone, 0, 0.06, 0);
      k.cyl(0.56, 0.54, 0.08, 8, C.stoneL, 0, 0.54, 0);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8; k.box(0.18, 0.14, 0.08, i % 2 ? C.stoneD : C.stone, Math.cos(a) * 0.50, 0.18 + (i % 2) * 0.14, Math.sin(a) * 0.50, U, PI / 2 - a); }
      k.cyl(0.41, 0.41, 0.03, 8, 0x1a4b63, 0, 0.56, 0, WATER_DEEP);
      // Twin sturdy oak posts + diagonal knee braces + pitched shingled gable roof & ridge beam
      [-1, 1].forEach((s) => {
        k.box(0.09, 0.94, 0.09, C.wood, s * 0.50, 0.58, 0);
        k.box(0.06, 0.30, 0.06, C.woodD, s * 0.40, 1.24, 0).rotation.z = s * 0.65;
      });
      k.box(1.16, 0.07, 0.10, C.woodD, 0, 1.48, 0);
      k.gable(1.36, 0.48, 1.04, C.shingle, 0, 1.52, 0, { flatShading: true });
      k.box(0.06, 0.06, 1.10, C.woodD, 0, 1.98, 0);
      windlass(1.06, C.iron, 0.36);
      trough(0.76, 0.46, -0.35);
      k.pot(-0.74, 0.46, C.leaf, 0xe2506b, 0.06);
      if (lv >= 2) { k.pot(-0.88, 0.24, 0x4f8f3e, 0xf2c14e, 0.06); k.box(0.54, 0.06, 0.16, C.wood, 0.0, 0.14, 0.84); [-0.2, 0.2].forEach((x) => k.box(0.05, 0.14, 0.14, C.woodD, x, 0.06, 0.84)); }
      if (lv >= 3) { k.lamp(-0.88, -0.58, 0.92); k.barrel(0.84, -0.48, 0.1, 0.22); }
    } else if (era === 2) {
      // Circular flagstone apron plinth (y = -0.25..0.06) + octagonal stone terrace step
      k.cyl(pr + 0.1, pr + 0.16, 0.31, 14, C.stoneL, 0, -0.25, 0);
      k.cyl(0.76, 0.80, 0.06, 8, 0xe3dac8, 0, 0.05, 0);
      // Detailed octagonal carved limestone well curb + coping rim + shimmering water
      k.cyl(0.52, 0.56, 0.52, 8, C.white, 0, 0.10, 0);
      k.cyl(0.59, 0.56, 0.09, 8, 0xe8e0cf, 0, 0.58, 0);
      k.cyl(0.43, 0.43, 0.03, 8, 0x1e5c78, 0, 0.61, 0, WATER_DEEP);
      // Twin carved stone columns + capitals + terracotta tiled gable canopy roof
      [-1, 1].forEach((s) => {
        k.box(0.14, 0.08, 0.14, C.stoneL, s * 0.52, 0.62, 0);
        k.cyl(0.06, 0.07, 0.88, 8, C.white, s * 0.52, 0.68, 0);
        k.box(0.15, 0.07, 0.15, C.stoneL, s * 0.52, 1.54, 0);
      });
      k.box(1.26, 0.09, 0.18, 0xf2e7d3, 0, 1.58, 0);
      k.gable(1.44, 0.46, 1.12, C.terra, 0, 1.66, 0, { flatShading: true });
      k.box(0.09, 0.07, 1.18, 0x9b3f2a, 0, 2.10, 0);
      k.cyl(0.02, 0.03, 0.18, 6, C.gold, 0, 2.16, 0, { metalness: 0.6 });
      windlass(1.14, C.brass, 0.36);
      trough(0.84, 0.48, -0.35);
      k.pot(-0.82, 0.48, C.leaf, 0xe2506b, 0.06);
      if (lv >= 2) { k.pot(-0.94, 0.22, 0x4f8f3e, 0xf2c14e, 0.06); [-1, 1].forEach((s) => { k.box(0.46, 0.05, 0.14, C.white, 0, 0.16, s * 0.96); [-0.18, 0.18].forEach((x) => k.box(0.05, 0.12, 0.12, C.stoneL, x, 0.05, s * 0.96)); }); }
      if (lv >= 3) { k.lamp(-0.96, -0.62, 0.95); k.lamp(0.96, -0.62, 0.95); }
    } else {
      // Era 3: Belle Époque Wrought-Iron Cupola Well Pavilion
      const ir = { metalness: 0.55, roughness: 0.4 };
      k.cyl(pr + 0.14, pr + 0.2, 0.31, 14, 0xb4ada0, 0, -0.25, 0);
      k.cyl(0.78, 0.84, 0.06, 8, C.stoneL, 0, 0.05, 0);
      // Octagonal carved granite well curb + brass rim + dark shimmering water
      k.cyl(0.52, 0.58, 0.54, 8, C.stoneL, 0, 0.10, 0);
      k.cyl(0.60, 0.58, 0.08, 8, 0xded8cc, 0, 0.60, 0);
      k.cyl(0.50, 0.50, 0.03, 8, C.brass, 0, 0.67, 0, { metalness: 0.6, roughness: 0.35 });
      k.cyl(0.43, 0.43, 0.03, 8, 0x1a5672, 0, 0.66, 0, WATER_DEEP);
      // Twin wrought-iron & stone pillars + wrought-iron cupola dome & gilded finial
      [-1, 1].forEach((s) => {
        k.box(0.14, 0.14, 0.14, C.stoneL, s * 0.54, 0.64, 0);
        k.cyl(0.042, 0.052, 0.88, 8, C.iron, s * 0.54, 0.76, 0, ir);
        k.box(0.04, 0.26, 0.04, C.iron, s * 0.44, 1.42, 0, ir).rotation.z = s * 0.65;
      });
      k.cyl(0.66, 0.68, 0.08, 8, C.iron, 0, 1.62, 0, ir);
      k.cyl(0.60, 0.64, 0.06, 8, C.brass, 0, 1.70, 0, { metalness: 0.6 });
      k.ball(0.58, C.copper, 0, 1.74, 0, { metalness: 0.35, roughness: 0.42 }, 1, 0.78, 1);
      k.cyl(0.022, 0.032, 0.26, 6, C.gold, 0, 2.18, 0, { metalness: 0.7 });
      k.ball(0.055, C.gold, 0, 2.46, 0, { metalness: 0.7 });
      windlass(1.18, C.brass, 0.36);
      trough(0.86, 0.48, -0.35);
      k.pot(-0.84, 0.48, C.leaf, 0xe2506b, 0.06);
      if (lv >= 2) { k.lamp(-0.98, 0.62, 0.94); k.box(0.50, 0.05, 0.14, C.stoneL, 0, 0.16, 0.96); [-0.2, 0.2].forEach((x) => k.box(0.05, 0.12, 0.12, C.iron, x, 0.05, 0.96, ir)); }
      if (lv >= 3) { k.lamp(0.98, -0.62, 0.98); k.pot(0.94, 0.12, 0x4f8f3e, 0xf2c14e, 0.06); }
    }
  }

  /* ───────────── 4. GARDEN / CONSERVATORY ───────────── */
  function garden(k, h, era, lv, A) {
    if (era === 1) {
      const S = 1.0;
      k.box(2.14, 0.27, 2.14, 0x7c7669, 0, -0.25, 0);
      k.box(2.06, 0.04, 2.06, 0x6b8f4a, 0, 0.0, 0);
      [[-S, 0], [S, 0], [0, -S]].forEach((p, i) => k.box(i < 2 ? 0.14 : 2.14, 0.3, i < 2 ? 2.14 : 0.14, C.stone, p[0], -0.1, p[1]));
      [-1, 1].forEach((s) => k.box(0.8, 0.3, 0.14, C.stone, s * 0.65, -0.1, S));
      k.box(0.3, 0.04, 2.0, 0xc7b58a, 0, 0.0, 0); k.box(2.0, 0.04, 0.3, 0xc7b58a, 0, 0.0, 0);
      const cols = [[0xe0507a, 0xffffff], [0xf2c14e, 0xb783d9], [0xd96b3a, 0xf7e07a], [0x9a7ad9, 0xe0507a]];
      [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach((p, i) => {
        k.box(0.7, 0.14, 0.7, C.woodD, p[0], 0.0, p[1]); k.box(0.62, 0.05, 0.62, C.soil, p[0], 0.12, p[1]);
        for (let r = 0; r < 3; r++) k.box(0.55, 0.05, 0.05, 0x3f6b2f, p[0], 0.16, p[1] - 0.18 + r * 0.18);
        k.flowers(p[0], p[1], 0.55, 0.55, cols[i], 4 + lv * 2, 0.22);
      });
      [-1, 1].forEach((s) => { k.box(0.06, 0.7, 0.06, C.wood, s * 0.38, 0.0, S + 0.02); k.box(0.06, 0.04, 0.05, C.wood, s * 0.38, 0.7, S + 0.02); });
      k.box(0.82, 0.05, 0.07, C.wood, 0, 0.7, S + 0.02); k.put(h.cyl(0.38, 0.38, 0.05, 10, C.wood), 0, 0.72, S + 0.02, 0, PI / 2); for (let i = 0; i < 6; i++) k.ball(0.04, C.leaf, -0.34 + i * 0.136, 0.72 + Math.sin(i / 5 * PI) * 0.12, S + 0.03);
      k.ball(0.03, 0xe0507a, -0.3, 0.8, S + 0.05); k.ball(0.03, 0xf2c14e, 0.1, 0.9, S + 0.05);
      if (lv >= 2) { [-0.15, 0.15].forEach((x) => { k.cone(0.09, 0.16, 8, C.hay, 0.85 + x * 0.3, 0.0, -0.8 + x); k.cone(0.03, 0.04, 6, C.hay, 0.85 + x * 0.3, 0.16, -0.8 + x); }); k.box(0.5, 0.06, 0.14, C.wood, -0.85, 0.1, 0.0); k.box(0.04, 0.12, 0.12, C.woodD, -1.0, 0, 0.0); k.box(0.04, 0.12, 0.12, C.woodD, -0.7, 0, 0.0); }
      if (lv >= 3) { k.box(0.5, 0.4, 0.4, C.cream, 0.0, 0.0, -S + 0.0); k.gable(0.64, 0.3, 0.5, C.shingle, 0, 0.4, -S, { flatShading: true }); }
    } else if (era === 2) {
      k.box(2.24, 0.28, 2.24, 0xcdbf98, 0, -0.25, 0); k.box(0.34, 0.03, 2.1, 0xe3d6b0, 0, 0.02, 0); k.box(2.1, 0.03, 0.34, 0xe3d6b0, 0, 0.02, 0);
      [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]].forEach((p, i) => {
        k.box(0.8, 0.1, 0.8, 0x6a9a48, p[0], 0.0, p[1]);                                  // lawn square
        [-1, 1].forEach((s) => { k.box(0.84, 0.14, 0.06, 0x2f6a35, p[0], 0.0, p[1] + s * 0.4); k.box(0.06, 0.14, 0.84, 0x2f6a35, p[0] + s * 0.4, 0.0, p[1]); });
        k.flowers(p[0], p[1], 0.5, 0.5, [0xe0507a, 0xf7f0e0, 0xf2c14e], 4, 0.14);
      });
      k.cyl(0.14, 0.18, 0.04, 8, C.stoneL, 0, 0.0, 0); k.cyl(0.07, 0.1, 0.34, 8, C.white, 0, 0.04, 0); k.cyl(0.2, 0.2, 0.03, 12, C.brass, 0, 0.38, 0, { metalness: 0.6, roughness: 0.4 });
      k.box(0.02, 0.1, 0.16, C.brass, 0, 0.41, 0.0, { metalness: 0.6 }, 0.4);
      const cp = [[-1.05, -1.05], [1.05, -1.05], [-1.05, 1.05], [1.05, 1.05], [0, -1.05], [0, 1.05], [-1.05, 0], [1.05, 0]];
      cp.slice(0, 2 + lv * 2).forEach((p, i) => k.cypress(p[0], p[1], 1.2 + (i % 2) * 0.2));
      [-1, 1].forEach((s) => { k.box(0.5, 0.05, 0.16, C.white, s * 0.0, 0.17, s * 1.0 + (s > 0 ? 0.12 : -0.12)); [-0.2, 0.2].forEach((x) => k.box(0.05, 0.17, 0.14, C.white, x, 0.0, s * 1.0 + (s > 0 ? 0.12 : -0.12))); });
      if (lv >= 3) [[-1, 0], [1, 0]].forEach((p) => { k.cyl(0.07, 0.04, 0.2, 8, C.terra, p[0] * 0.5, 0.0, p[1] + 0.3); k.ball(0.08, C.leaf, p[0] * 0.5, 0.27, p[1] + 0.3); k.cyl(0.05, 0.08, 0.3, 8, C.white, p[0] * 1.1, 0, 0.0); k.ball(0.06, C.stoneL, p[0] * 1.1, 0.36, 0); });
    } else {
      k.box(2.5, 0.38, 1.5, C.white, 0, -0.25, 0); k.box(2.56, 0.04, 1.56, C.stoneL, 0, 0.1, 0);
      const ir = C.iron;
      k.ball(0.66, C.glass, 0, 0.12, 0, GLASS, 1, 1.0, 1);
      [0, PI / 2].forEach((a) => k.torus(0.66, 0.016, ir, 0, 0.12, 0, 0, a, U, 10, true));
      [[0.35, 0.62], [0.85, 0.44]].forEach((p) => k.torus(p[1], 0.014, ir, 0, 0.12 + 0.66 * Math.sin(p[0]), 0, PI / 2, 0, U, 8));
      [-1, 1].forEach((s) => {
        k.cylX(0.46, 0.7, 14, C.glass, s * 0.98, 0.1, 0, GLASS); k.put(h.cyl(0.46, 0.46, 0.02, 14, C.glass, GLASS), s * 1.33, 0.1, 0, 0, 0, PI / 2);
        [0.82, 1.32].forEach((x) => k.torus(0.46, 0.016, ir, s * x, 0.1, 0, 0, PI / 2, U, 8, true));
        k.box(0.7, 0.025, 0.025, ir, s * 0.98, 0.1 + 0.46, 0); [-0.23, 0.23].forEach((z) => k.box(0.7, 0.02, 0.02, ir, s * 0.98, 0.1 + 0.42, z));
        k.ball(0.14, C.leaf, s * 0.95, 0.2, 0.15); k.ball(0.12, 0x3f8f45, s * 1.12, 0.2, -0.15); k.flowers(s * 0.95, 0.0, 0.5, 0.3, [0xe0507a, 0xf2c14e], 3, 0.14);
      });
      const palm = (x, z, ht, nf) => { nf = nf || 4; k.cyl(0.025, 0.04, ht, 6, 0x7a5a30, x, 0.1, z); for (let i = 0; i < nf; i++) { const a = i / nf * PI * 2; k.ball(0.1, i % 2 ? 0x3f9a4a : 0x2f8040, x + Math.cos(a) * 0.12, 0.1 + ht - 0.02, z + Math.sin(a) * 0.12, U, 2.2, 0.18, 0.7).rotation.y = -a; } };
      palm(0, 0, 0.55 + lv * 0.04, 5); if (lv >= 2) { palm(0.96, 0.05, 0.3, 3); palm(-0.96, -0.05, 0.32, 3); } if (lv >= 3) palm(0.28, -0.2, 0.38, 3);
      if (lv >= 2) [-1, 1].forEach((s) => { k.box(0.4, 0.4, 0.4, C.glass, s * 1.48, 0.1, 0, GLASS); k.hip(0.5, 0.5, 0.25, C.glass, s * 1.48, 0.5, 0, GLASS); [-1, 1].forEach((pz) => k.box(0.025, 0.4, 0.025, ir, s * 1.68, 0.1, pz * 0.2)); });
      if (lv >= 3) { k.ball(0.22, C.glass, 0, 0.12 + 0.62, 0, GLASS); k.torus(0.22, 0.012, ir, 0, 0.74, 0, 0, 0, U, 8, true); k.cyl(0.012, 0.012, 0.2, 4, C.brass, 0, 1.0, 0); k.ball(0.025, C.brass, 0, 1.2, 0); }
      k.box(0.34, 0.3, 0.14, C.glass, 0, 0.1, 0.75, GLASS); k.box(0.34, 0.025, 0.14, ir, 0, 0.4, 0.75); k.box(0.34, 0.06, 0.16, C.stoneL, 0, -0.04, 0.88);
      k.lamp(-1.0, 0.95, 0.5); k.lamp(1.0, 0.95, 0.5);
    }
  }

  /* ───────────── 5. LUMBER ───────────── */
  function lumber(k, h, era, lv, A) {
    const g = k.g, rows = Math.min(3, 1 + lv);
    const sawbuck = (x, z, ry) => {
      const s = k.sub(x, z, ry || 0);
      [-0.22, 0.22].forEach((qx) => {
        s.box(0.04, 0.32, 0.04, C.woodD, qx, 0.02, 0).rotation.x = 0.45;
        s.box(0.04, 0.32, 0.04, C.woodD, qx, 0.02, 0).rotation.x = -0.45;
      });
      s.box(0.52, 0.04, 0.04, C.woodD, 0, 0.12, 0);
      s.cylX(0.055, 0.68, 7, C.pine, 0, 0.26, 0);
    };
    const dryShed = (x, z, w, d, roofC, postC) => {
      [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach((p) => k.box(0.065, 0.74, 0.065, postC || C.woodD, x + p[0], 0.04, z + p[1]));
      k.put(h.box(w + 0.26, 0.06, d + 0.22, roofC, { flatShading: true }), x, 0.80, z, 0, 0, -0.22);
      k.planks(x, z, 3 + lv, 0);
    };

    if (era === 1) {
      // Grounded stone & packed-earth yard plinth
      k.box(2.75, 0.29, 1.95, 0x857f72, 0.08, -0.25, 0.02);
      // Timber-framed sawyer workshop (left-center) with shingled overhanging roof & ridge beam
      const ws = k.sub(-0.36, -0.14, 0), wh = 0.78 + (lv > 1 ? 0.16 : 0);
      ws.box(1.42, 0.28, 1.14, C.stone, 0, -0.23, 0);
      ws.box(1.32, wh, 1.04, C.cream, 0, 0.05, 0);
      h.addHalfTimber(ws.g, 1.32, wh, 1.04, 0.05, C.woodD);
      ws.gable(1.66, 0.58, 1.32, C.shingle, 0, 0.05 + wh, 0, { flatShading: true });
      ws.box(0.08, 0.07, 1.38, C.woodD, 0, 0.05 + wh + 0.56, 0);
      [-1, 1].forEach((s) => ws.box(0.05, 0.06, 1.32, C.woodD, s * 0.82, 0.05 + wh, 0));
      ws.box(0.36, 0.52, 0.06, C.wood, -0.24, 0.05, 0.53);
      // Glowing shuttered windows on 3 sides (+Z, -X, -Z)
      ws.win(0.32, 0.48, 0.53, 0, 0.24, 0.26, 0x5c3c22, true);
      ws.win(-0.67, 0.48, 0, -PI / 2, 0.24, 0.26, 0x5c3c22, true);
      ws.win(0.0, 0.48, -0.53, PI, 0.26, 0.26, 0x5c3c22, true);
      h.addChimney(ws.g, -0.44, 0.05 + wh - 0.1, -0.26, 0.72, C.stone, A);
      // Covered timber drying shed (+X) + log pyramid + carpenter's sawbuck + chopping stump
      dryShed(0.84, -0.14, 0.84, 0.92, C.shingle, C.woodD);
      k.logs(0.96, 0.70, rows, 0.56);
      sawbuck(-0.14, 0.78, 0.18);
      k.cyl(0.13, 0.15, 0.24, 8, C.pine, -0.88, 0.04, 0.72);
      k.box(0.035, 0.24, 0.035, C.wood, -0.88, 0.26, 0.72).rotation.z = 0.7;
      k.box(0.09, 0.06, 0.024, 0x888a90, -0.80, 0.38, 0.72, { metalness: 0.7 });
      if (lv >= 2) k.barrel(0.36, 0.72, 0.09, 0.2);
      if (lv >= 3) k.lamp(-1.12, 0.78, 0.88);
    } else if (era === 2) {
      k.box(2.85, 0.29, 2.02, C.stoneL, 0.08, -0.25, 0.02);
      const ws = k.sub(-0.34, -0.14, 0), wh = 0.90 + (lv > 1 ? 0.24 : 0);
      ws.box(1.54, 0.28, 1.22, C.stoneL, 0, -0.23, 0);
      ws.box(1.46, wh, 1.14, C.stucco, 0, 0.05, 0);
      h.addHalfTimber(ws.g, 1.46, wh, 1.14, 0.05, C.woodD);
      ws.box(1.54, 0.07, 1.22, 0xf5e6c8, 0, 0.05 + wh - 0.04, 0);
      ws.gable(1.80, 0.56, 1.42, C.terra, 0, 0.05 + wh, 0, { flatShading: true });
      ws.box(0.10, 0.07, 1.48, 0x9b3f2a, 0, 0.05 + wh + 0.54, 0);
      ws.box(0.56, 0.54, 0.06, C.wood, -0.22, 0.05, 0.58);
      ws.box(0.03, 0.54, 0.07, C.woodD, -0.22, 0.05, 0.59);
      ws.box(0.42, 0.16, 0.04, C.woodD, 0.44, 0.05 + wh - 0.22, 0.62); ws.box(0.36, 0.11, 0.03, C.hay, 0.44, 0.05 + wh - 0.19, 0.64);
      // Glowing olive-shuttered windows on 3 sides (+Z, -X, -Z)
      ws.win(0.38, 0.50, 0.58, 0, 0.24, 0.28, 0x2f6f6a, true);
      ws.win(-0.74, 0.52, 0, -PI / 2, 0.24, 0.28, 0x2f6f6a, true);
      ws.win(0.0, 0.52, -0.58, PI, 0.28, 0.28, 0x2f6f6a, true);
      h.addChimney(ws.g, -0.48, 0.05 + wh - 0.1, -0.28, 0.68, C.terra, A);
      dryShed(0.94, -0.14, 0.88, 0.96, C.terra, C.woodD);
      k.logs(0.98, 0.74, rows, 0.6);
      sawbuck(-0.18, 0.82, 0.1);
      k.barrel(-0.96, 0.76, 0.10, 0.22);
      if (lv >= 3) k.lamp(-1.16, 0.84, 0.92);
    } else {
      k.box(2.95, 0.29, 2.04, C.stoneD, 0.08, -0.25, 0.02);
      const ws = k.sub(-0.34, -0.14, 0), wh = 1.18 + (lv > 1 ? 0.14 : 0);
      ws.box(1.66, 0.28, 1.24, C.stoneD, 0, -0.23, 0);
      ws.box(1.58, wh, 1.16, C.brick, 0, 0.05, 0);
      ws.box(1.66, 0.08, 1.24, C.stoneL, 0, 0.68, 0);
      ws.box(1.68, 0.08, 1.26, C.stoneL, 0, 0.05 + wh - 0.04, 0);
      ws.gable(1.88, 0.54, 1.44, C.slate, 0, 0.05 + wh, 0, { flatShading: true });
      ws.box(0.09, 0.07, 1.50, C.stoneL, 0, 0.05 + wh + 0.52, 0);
      ws.box(0.56, 0.54, 0.06, C.iron, -0.24, 0.05, 0.59);
      ws.put(h.cyl(0.28, 0.28, 0.06, 10, C.iron), -0.24, 0.59, 0.59, 0, PI / 2);
      // Glowing iron-framed windows on 3 sides (+Z, -X, -Z)
      ws.win(0.40, 0.44, 0.59, 0, 0.26, 0.34, C.iron, true);
      ws.win(0.0, 0.96, 0.59, 0, 0.28, 0.32, C.iron, true);
      ws.win(-0.80, 0.88, 0, -PI / 2, 0.26, 0.34, C.iron, true);
      ws.win(0.0, 0.88, -0.59, PI, 0.28, 0.34, C.iron, true);
      // Brick steam smokestack + workshop chimney
      k.cyl(0.11, 0.19, 2.5, 10, C.brickD, 0.38, -0.1, -0.78); k.cyl(0.15, 0.15, 0.1, 10, C.stoneL, 0.38, 2.38, -0.78);
      A.chimneys.push({ x: 0.38, y: 2.52, z: -0.78 });
      h.addChimney(ws.g, -0.54, 0.05 + wh, -0.30, 0.55, C.brickD, A);
      dryShed(1.00, -0.16, 0.90, 0.96, C.slate, C.iron);
      // Spinning circular saw bench + sawbuck + log stack
      const saw = k.cyl(0.2, 0.2, 0.04, 14, 0xaab0b8, 0.96, 0.34, 0.72, { metalness: 0.7, roughness: 0.4 }); saw.rotation.x = PI / 2; A.spinners.push({ mesh: saw, axis: 'z', speed: 3 });
      k.box(0.64, 0.16, 0.26, C.wood, 0.96, 0.04, 0.72);
      k.logs(-1.26, 0.68, rows, 0.55);
      sawbuck(-0.14, 0.82, 0.1);
      k.lamp(-1.14, 0.94, 0.86);
    }
  }

  /* ───────────── 6. FARM ───────────── */
  function farm(k, h, era, lv, A) {
    const dryWall = (x1, z1, x2, z2, c, hh) => {
      hh = hh || 0.24; const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx);
      k.box(L, hh, 0.13, c || C.stone, (x1 + x2) / 2, 0.0, (z1 + z2) / 2, U, ry);
      k.box(L + 0.04, 0.045, 0.16, C.stoneL, (x1 + x2) / 2, hh, (z1 + z2) / 2, U, ry);
      k.box(0.18, hh + 0.08, 0.18, C.stoneD, x1, 0.0, z1); k.box(0.18, hh + 0.08, 0.18, C.stoneD, x2, 0.0, z2);
    };
    const hayWagon = (x, z, ry) => {
      const s = k.sub(x, z, ry || 0);
      s.box(0.54, 0.12, 0.34, C.wood, 0, 0.12, 0);
      [-1, 1].forEach((q) => s.box(0.54, 0.08, 0.03, C.woodD, 0, 0.24, q * 0.16));
      [[-0.18, 0.18], [0.18, 0.18], [-0.18, -0.18], [0.18, -0.18]].forEach((p) => s.cylZ(0.11, 0.04, 8, C.woodD, p[0], 0.11, p[1]));
      s.box(0.24, 0.03, 0.03, C.woodD, 0.38, 0.14, 0.07); s.box(0.24, 0.03, 0.03, C.woodD, 0.38, 0.14, -0.07);
      s.ball(0.20, C.hay, 0, 0.30, 0, U, 1.35, 0.72, 0.85);
    };
    const barn = (x, z, w, d, fh, wallC, roofC, ridgeC, shutC, opts) => {
      opts = opts || {};
      const s = k.sub(x, z, 0);
      s.box(w + 0.14, 0.30, d + 0.14, opts.stone || C.stone, 0, -0.25, 0);
      s.box(w, fh, d, wallC, 0, 0.05, 0);
      if (opts.timber) h.addHalfTimber(s.g, w, fh, d, 0.05, opts.timber);
      if (opts.quoins) {
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p) => s.box(0.12, fh, 0.12, opts.quoins, p[0] * (w / 2 - 0.03), 0.05, p[1] * (d / 2 - 0.03)));
      }
      if (opts.cornice) s.box(w + 0.1, 0.06, d + 0.1, opts.cornice, 0, 0.05 + fh - 0.04, 0);
      const top = 0.05 + fh, rh = opts.rh || 0.58;
      s.gable(w + 0.30, rh, d + 0.28, roofC, 0, top, 0, { flatShading: true });
      s.box(0.09, 0.07, d + 0.34, ridgeC || C.woodD, 0, top + rh - 0.02, 0);
      // Double barn doors + X bracing
      const bz = d / 2 + 0.01;
      s.box(0.54, 0.56, 0.06, opts.doorC || C.wood, 0, 0.05, bz);
      s.box(0.03, 0.56, 0.07, opts.trimC || C.cream, 0, 0.05, bz + 0.01);
      [-1, 1].forEach((q) => { s.box(0.30, 0.03, 0.03, opts.trimC || C.cream, q * 0.14, 0.32, bz + 0.04).rotation.z = q * 0.85; });
      // Gable loft hatch with golden hay & protruding hoist beam
      s.box(0.28, 0.26, 0.05, C.woodD, 0, top + 0.16, bz + 0.03);
      s.box(0.20, 0.18, 0.04, C.hay, 0, top + 0.20, bz + 0.05);
      s.box(0.06, 0.06, 0.36, C.woodD, 0, top + 0.44, bz + 0.12);
      // Shuttered glowing windows on ALL 4 sides (+Z, -Z, -X, +X)
      const wy = 0.05 + fh * 0.54;
      s.win(-w * 0.35, wy, bz + 0.01, 0, 0.20, 0.24, shutC, false);
      s.win(w * 0.35, wy, bz + 0.01, 0, 0.20, 0.24, shutC, false);
      s.win(-w * 0.26, wy, -bz - 0.01, PI, 0.22, 0.24, shutC, false);
      s.win(w * 0.26, wy, -bz - 0.01, PI, 0.22, 0.24, shutC, false);
      s.win(-w / 2 - 0.01, wy, 0, -PI / 2, 0.22, 0.24, shutC, false);
      s.win(w / 2 + 0.01, wy, 0, PI / 2, 0.22, 0.24, shutC, false);
      h.addChimney(s.g, -w * 0.32, top - 0.08, -d * 0.22, rh * 0.75 + 0.25, opts.chimC || C.stone, A);
      return s;
    };
    const wheatTerraces = (z0, w) => {
      // Two golden terraced wheat plots with low stone retaining edge
      for (let t = 0; t < 2; t++) {
        const tz = z0 + t * 0.52, ty = (1 - t) * 0.10;
        k.box(w, 0.26 + ty, 0.48, C.soil, 0, -0.25, tz);
        k.box(w + 0.06, 0.14 + ty, 0.07, C.stone, 0, -0.10, tz + 0.25);
        for (let c = 0; c < 5; c++) {
          const cx = -w * 0.42 + c * (w * 0.84 / 4);
          k.cone(0.075, 0.25, 5, (c + t) % 2 ? C.gold : 0xe8c85a, cx, ty + 0.02, tz - 0.06);
          k.cone(0.065, 0.20, 5, (c + t) % 2 ? 0xe5be4a : C.gold, cx + 0.09, ty + 0.02, tz + 0.10);
        }
      }
    };

    if (era === 1) {
      barn(-0.14, -0.48, 1.44, 0.98, 0.78, 0x9b3f2e, C.shingle, C.woodD, 0x4f3420, { timber: C.cream, stone: C.stone, chimC: C.stone });
      wheatTerraces(0.46, 2.04);
      dryWall(-1.08, 1.26, 1.08, 1.26, C.stone, 0.22);
      dryWall(1.08, 1.26, 1.08, 0.22, C.stone, 0.22);
      hayWagon(0.98, -0.20, -0.35);
      k.hay(0.84, 0.24, 0.15); k.hay(0.84, 0.24, 0.15, 0.14);
      k.cypress(-1.16, -0.62, 1.15);
      if (lv >= 2) { k.cyl(0.24, 0.26, 1.08, 10, C.stoneL, -1.16, -0.05, 0.06); k.cone(0.29, 0.30, 10, C.shingle, -1.16, 1.02, 0.06); }
      if (lv >= 3) { k.cyl(0.022, 0.022, 0.48, 4, C.wood, -0.92, 0.05, 0.96); k.box(0.36, 0.03, 0.03, C.wood, -0.92, 0.36, 0.96); k.cone(0.09, 0.11, 6, 0x6b4a2e, -0.92, 0.50, 0.96); }
    } else if (era === 2) {
      barn(0.34, -0.46, 1.38, 0.96, 0.80, C.stucco, C.terra, 0x9b3f2a, 0x2f6f6a, { quoins: C.stoneL, cornice: 0xf5e6c8, stone: C.stoneL, chimC: C.terra, rh: 0.48, doorC: C.wood, trimC: C.stoneL });
      wheatTerraces(0.46, 2.12);
      dryWall(-1.12, 1.26, 1.12, 1.26, C.stoneL, 0.24);
      dryWall(-1.12, 1.26, -1.12, 0.22, C.stoneL, 0.24);
      // Sunlit vineyard trellis row alongside upper terrace
      for (let i = 0; i < 4; i++) { const vx = -0.82 + i * 0.54; k.box(0.04, 0.34, 0.04, C.woodD, vx, 0.08, 0.46); k.ball(0.09, i % 2 ? 0x3f8f3a : 0x56a845, vx + 0.14, 0.26, 0.46); }
      hayWagon(-0.88, -0.34, 0.38);
      k.barrel(-0.56, 0.10, 0.09, 0.20); k.hay(-0.96, 0.08, 0.2);
      k.cypress(1.26, -0.58, 1.22); k.cypress(-1.24, -0.78, 1.0);
      if (lv >= 2) k.barrel(-0.36, 0.12, 0.09, 0.20);
      if (lv >= 3) k.pot(1.18, 0.34, 0x3f8f3a, 0xe2506b);
    } else {
      barn(0.52, -0.44, 1.34, 0.96, 0.84, C.brick, C.slate, C.stoneL, C.iron, { quoins: C.stoneL, cornice: C.stoneL, stone: C.stoneD, chimC: C.brickD, rh: 0.50, doorC: C.woodD, trimC: C.white });
      // Glass-and-iron botanical conservatory wing (cached primitives only — 0 toruses!)
      const gh = k.sub(-0.78, -0.38, 0);
      gh.box(1.10, 0.30, 0.94, C.stoneL, 0, -0.25, 0);
      gh.box(1.04, 0.42, 0.88, C.glass, 0, 0.05, 0, GLASS);
      gh.gable(1.04, 0.36, 0.88, C.glass, 0, 0.47, 0, GLASS);
      [-0.50, 0, 0.50].forEach((gx) => { gh.box(0.03, 0.42, 0.03, C.iron, gx, 0.05, 0.44); gh.box(0.03, 0.42, 0.03, C.iron, gx, 0.05, -0.44); });
      gh.box(1.06, 0.03, 0.03, C.iron, 0, 0.82, 0);
      for (let i = 0; i < 4; i++) gh.ball(0.11, i % 2 ? C.leaf : 0x3f8f45, -0.32 + i * 0.22, 0.20, (i % 2 ? 0.14 : -0.14));
      wheatTerraces(0.48, 2.12);
      dryWall(-1.12, 1.28, 1.12, 1.28, C.stoneD, 0.24);
      hayWagon(1.04, 0.24, -0.42);
      k.hay(-1.12, 0.42, 0.25);
      k.cypress(1.36, -0.64, 1.2);
      if (lv >= 2) k.barrel(0.16, 0.14, 0.09, 0.20);
      if (lv >= 3) k.lamp(-1.26, 0.96, 0.86);
    }
  }

  /* ───────────── 7. DAIRY ───────────── */
  function dairy(k, h, era, lv, A) {
    const g = k.g, nA = lv + 1;
    const animals = (cx, cz, sp) => { for (let i = 0; i < nA; i++) { const x = cx + (i - (nA - 1) / 2) * sp, z = cz + (i % 2 ? 0.2 : -0.1); (i % 2 ? k.cow : k.sheep)(x, z, 0.5 + i * 1.3); } };
    const churns = (x, z) => { for (let i = 0; i < 3; i++) { const xx = x + i * 0.17; k.cyl(0.055, 0.075, 0.22, 8, 0xb9bec4, xx, 0, z, { metalness: 0.7, roughness: 0.4 }); k.cyl(0.04, 0.055, 0.04, 8, 0xb9bec4, xx, 0.22, z, { metalness: 0.7 }); k.cyl(0.07, 0.07, 0.015, 8, C.iron, xx, 0.15, z); } };
    if (era === 1) {
      k.box(1.5, 0.04, 1.4, C.grass, -0.35, -0.03, 0.85); k.fence(-1.1, 0.15, -1.1, 1.55, C.woodD, 0.3, 0.4); k.fence(-1.1, 1.55, 0.4, 1.55, C.woodD, 0.3, 0.4); k.fence(0.4, 1.55, 0.4, 0.4, C.woodD, 0.3, 0.4);
      animals(-0.35, 0.95, 0.4);
      const b = body(k, h, { w: 1.5, d: 1.1, n: 1, fh: 0.7, wall: [C.cream], timber: C.woodD, stone: C.stone, shut: 0x3d6b4a, flow: 0xd94a6a, ww: 0.24 });
      const sx = 1.1, bb = k.sub(sx, -0.2, 0); const cb = body(bb, h, { w: 1.4, d: 1.1, n: 1, fh: 0.7, wall: [C.cream], timber: C.woodD, stone: C.stone, shut: 0x3d6b4a, flow: 0xd94a6a, ww: 0.24 });
      bb.gable(1.7, 0.6, 1.3, C.shingle, 0, cb.top, 0, { flatShading: true }); bb.box(0.07, 0.06, 1.34, C.woodD, 0, cb.top + 0.58, 0); h.addChimney(bb.g, 0.4, cb.top - 0.1, -0.2, 0.7, C.stone, A);
      churns(0.3, 1.0 + 0.0); k.hay(1.55, 0.75, 0.2); k.hay(1.6, 0.9, 0); k.hay(1.58, 0.82, 0, 0.14);
    } else if (era === 2) {
      [-1.2, 1.2].forEach((x) => {                                  // cheesemaker courtyard: U-shape, two side wings
        const sw = k.sub(x, -0.1, 0), wb = body(sw, h, { w: 0.8, d: 1.5, n: 1, fh: 0.66, wall: [C.stucco], stone: C.stoneL, shut: 0x2f6f6a, cornice: 0xf5e6c8, door: false });
        sw.gable(1.0, 0.4, 1.7, C.terra, 0, wb.top, 0); sw.box(0.06, 0.05, 1.7, 0x9b3f2a, 0, wb.top + 0.38, 0);
      });
      const N = k.box(1.7, 0.66, 0.5, C.stucco, 0, 0.05, -0.85); for (let i = 0; i < 4; i++) { k.cyl(0.04, 0.045, 0.5, 8, C.white, -0.6 + i * 0.4, 0.0, 0.0); }
      k.box(1.7, 0.07, 0.14, C.white, 0, 0.5, 0.0); k.gable(1.9, 0.38, 0.8, C.terra, 0, 0.71, -0.85, U, 0);
      k.cyl(0.6, 0.62, 0.05, 14, 0xcdbf98, 0, -0.03, 0.35);
      animals(0, 0.45, 0.4);
      for (let i = 0; i < 3 + lv; i++) { k.cyl(0.1, 0.1, 0.05, 12, 0xe8c24a, 1.2 - 0.2 + (i % 2) * 0.25, 0.05 * Math.floor(i / 2) + 0.0, 0.7 + (i % 3) * 0.0); }
      churns(-1.5, 0.95); k.barrel(-1.2, 0.95, 0.09, 0.2); k.pot(0.0, -0.45); k.hay(1.5, 0.95, 0.3);
    } else {
      const b = body(k, h, { w: 1.9, d: 1.2, n: 2, fh: 0.58, wall: [C.brick, C.brick], stone: C.stoneD, shut: 0xe8e0cc, flow: 0xe0507a, cornice: C.stoneL, ww: 0.24, wh: 0.34, doorC: 0x2f4a3a, doorFrame: C.stoneL });
      k.gable(b.w + 0.3, 0.7, b.d + 0.26, C.slate, 0, b.top, 0); k.box(0.07, 0.05, b.d + 0.3, C.stoneL, 0, b.top + 0.68, 0);
      h.addDormer(g, -0.4, b.top + 0.2, b.d / 2 - 0.05, 0, C.cream, C.slate); h.addDormer(g, 0.4, b.top + 0.2, b.d / 2 - 0.05, 0, C.cream, C.slate);
      h.addChimney(g, 0.6, b.top - 0.1, -0.2, 0.9, C.brickD, A);
      k.fence(-1.2, 0.75, -1.2, 1.8, C.white, 0.28, 0.35); k.fence(-1.2, 1.8, 0.2, 1.8, C.white, 0.28, 0.35); k.fence(0.2, 1.8, 0.2, 1.1, C.white, 0.28, 0.35); k.box(1.3, 0.03, 1.0, C.grass, -0.5, -0.03, 1.35);
      animals(-0.5, 1.35, 0.35); churns(0.85, 0.95); k.hay(1.2, 1.2, 0.2);
      for (let i = 0; i < 3 + lv; i++) k.cyl(0.09, 0.09, 0.05, 12, 0xe8c24a, 1.3 + (i % 2) * 0.2, Math.floor(i / 2) * 0.05, 0.5);
      if (lv >= 2) { k.cyl(0.22, 0.22, 1.0, 10, C.stoneL, 1.35, -0.1, -0.2); k.ball(0.22, C.copper, 1.35, 0.9, -0.2, U, 1, 0.7, 1); }
      k.lamp(-0.8, 0.8, 0.7);
    }
  }

  /* ───────────── 8. BLACKSMITH ───────────── */
  const EMBER = { emissive: 0xff4a10, emissiveIntensity: 1.3, roughness: 0.6 };
  function anvil(k, x, z, ry) {
    k.cyl(0.14, 0.17, 0.26, 9, C.woodD, x, 0, z); k.box(0.14, 0.05, 0.22, C.iron, x, 0.26, z, { metalness: 0.6, roughness: 0.5 }, ry);
    k.box(0.08, 0.06, 0.12, C.iron, x, 0.31, z, { metalness: 0.6 }, ry); k.box(0.12, 0.05, 0.3, C.iron, x, 0.37, z, { metalness: 0.6, roughness: 0.4 }, ry); k.cone(0.045, 0.16, 5, C.iron, x, 0.4, z + 0.2).rotation.x = PI / 2;
  }
  function rack(k, x, z, ry) {
    const s = k.sub(x, z, ry); [-0.3, 0.3].forEach((q) => s.box(0.05, 0.7, 0.05, C.woodD, q, 0, 0)); s.box(0.7, 0.04, 0.05, C.woodD, 0, 0.58, 0); s.box(0.7, 0.04, 0.05, C.woodD, 0, 0.35, 0);
    for (let i = 0; i < 4; i++) { const q = -0.22 + i * 0.15; s.box(0.025, 0.28, 0.02, C.wood, q, 0.3, 0.04); s.box(0.1, 0.07, 0.04, C.iron, q, 0.56, 0.04, { metalness: 0.6 }); }
    s.box(0.02, 0.3, 0.02, C.iron, 0.28, 0.0, 0.05); s.box(0.1, 0.02, 0.02, C.iron, 0.28, 0.3, 0.05);
  }
  function forge(k, h, A, x, z, big) {
    const s = k.sub(x, z, 0); s.box(0.62, 0.36, 0.5, C.stoneD, 0, 0.0, 0); s.box(0.66, 0.05, 0.54, C.stone, 0, 0.36, 0);
    const em = s.box(0.44, 0.05, 0.32, 0xff5a1a, 0, 0.4, 0.0, EMBER); A.glowEmbers.push(em);
    A.glowEmbers.push(s.ball(0.05, 0xffb347, 0.1, 0.46, 0.05, EMBER));
    if (big) { const e2 = s.ball(0.045, 0xff7a2a, -0.12, 0.45, -0.05, EMBER); A.glowEmbers.push(e2); }
    s.box(0.6, 0.08, 0.1, C.stoneD, 0, 0.45, -0.22); s.box(0.1, 0.2, 0.1, C.stone, 0.25, 0.4, 0.2);
    s.cone(0.38, 0.5, 4, C.stone, 0, 0.95, -0.12).rotation.y = PI / 4; s.box(0.34, 0.5, 0.3, C.stone, 0, 0.4, -0.15);
    h.addChimney(s.g, 0, 0.9, -0.15, 0.9, C.stone, A);
    return s;
  }
  function blacksmith(k, h, era, lv, A) {
    const g = k.g, w = 1.55 + lv * 0.1;
    if (era === 1) {
      const b = body(k, h, { w, d: 1.25, n: lv >= 2 ? 2 : 1, fh: 0.74, wall: [0x8a857a, 0xe0cfa8], timber: C.woodD, tf: 1, stone: C.stoneD, shut: C.iron, door: false, ww: 0.22, wh: 0.26 });
      ridgeZ(k, b.w, b.d, 0.55, C.shingle, b.top, { flatShading: true });
      k.box(0.8, 0.55, 0.06, C.woodD, -0.2, 0.05, 0.64); [-0.3, -0.1].forEach((x) => k.box(0.02, 0.55, 0.02, C.iron, x, 0.05, 0.68));
      const fx = w / 2 + 0.55;
      [[0.3, 0.5], [0.3, -0.5], [0.85, 0.5], [0.85, -0.5]].forEach((p) => k.box(0.07, 0.8, 0.07, C.wood, w / 2 + p[0] * 0.9 - 0.0, 0.05, p[1]));
      leanTo(k, 1.05, 1.25, C.shingle, fx, 0.86, 0, 0).rotation.z = -0.15;
      forge(k, h, A, fx - 0.15, -0.1, false);
      anvil(k, fx + 0.1, 0.4, PI / 2); rack(k, -0.8, -0.7, PI);
      k.cyl(0.13, 0.13, 0.26, 10, C.woodD, fx + 0.55, 0, 0.35); k.cyl(0.115, 0.115, 0.01, 10, C.water, fx + 0.55, 0.26, 0.35, WATER);
      k.box(0.26, 0.03, 0.03, C.iron, fx + 0.55, 0.28, 0.35);
      k.logs(-w / 2 - 0.3, 0.2, 2 + lv, 0.3, 1); k.box(0.3, 0.2, 0.2, 0x35383e, -w / 2 - 0.3, 0.0, 0.8);
      if (lv >= 3) { k.box(0.5, 0.06, 0.2, C.wood, 0.0, 0.0, 0.9); [-0.3, 0.3].forEach((x) => k.box(0.06, 0.24, 0.06, C.woodD, x, 0.0, 0.9)); k.cyl(0.16, 0.16, 0.04, 10, 0x8a6a4a, -0.6, 0.0, 1.0); }
    } else if (era === 2) {
      const b = body(k, h, { w: w + 0.3, d: 1.3, n: 2, fh: 0.7, wall: [C.stoneL, C.stucco], stone: C.stoneD, shut: 0x2f4a3a, ww: 0.22, wh: 0.3, door: false, cornice: 0xf5e6c8 });
      k.hip(b.w + 0.3, b.d + 0.3, 0.55, C.terra, 0, b.top, 0);
      k.box(0.9, 0.62, 0.06, C.dark, 0, 0.05, 0.66); k.put(h.cyl(0.45, 0.45, 0.06, 14, C.dark), 0, 0.67, 0.66, 0, PI / 2); k.put(h.cyl(0.52, 0.52, 0.05, 14, C.stoneL), 0, 0.67, 0.64, 0, PI / 2);
      const fl = k.glow(k.box(0.7, 0.4, 0.02, 0xffa24a, 0, 0.1, 0.7)); fl.material = h.mat(0xff5a1a, EMBER); A.glowEmbers.push(fl);
      forge(k, h, A, w / 2 + 0.6, -0.1, true); anvil(k, w / 2 + 0.4, 0.55, PI / 2); rack(k, -0.9, 0.9, 0);
      k.barrel(w / 2 + 0.9, 0.55, 0.12, 0.26, C.woodD); k.cyl(0.115, 0.115, 0.01, 10, C.water, w / 2 + 0.9, 0.26, 0.55, WATER);
      k.cyl(0.3, 0.34, 0.8, 12, C.brickD, -w / 2 - 0.5, 0, -0.2); k.cyl(0.2, 0.3, 0.3, 12, C.brickD, -w / 2 - 0.5, 0.8, -0.2); h.addChimney(g, -w / 2 - 0.5, 1.1, -0.2, 0.5, C.brickD, A);
      A.glowEmbers.push(k.box(0.16, 0.14, 0.04, 0xff7a2a, -w / 2 - 0.5, 0.15, 0.1, EMBER));
      if (lv >= 2) k.box(0.7, 0.07, 0.25, C.wood, 0.0, 0.0, 1.0);
      if (lv >= 3) { k.cyl(0.04, 0.04, 0.9, 6, C.iron, 1.5, 0, 1.0); k.box(0.5, 0.03, 0.04, C.iron, 1.28, 0.9, 1.0); k.ball(0.08, 0xff7a2a, 1.05, 0.8, 1.0, EMBER); }
    } else {
      const b = body(k, h, { w: w + 0.4, d: 1.4, n: 2, fh: 0.66, wall: [C.brick], stone: C.stoneD, shut: C.iron, ww: 0.0, door: false, cornice: C.stoneL });
      for (let i = 0; i < 4; i++) { const x = -0.7 + i * 0.47; k.box(0.24, 0.42, 0.04, C.iron, x, 0.78, 0.71); k.put(h.cyl(0.12, 0.12, 0.04, 10, C.iron), x, 1.2, 0.71, 0, PI / 2); k.glow(k.box(0.18, 0.36, 0.02, 0xffdc90, x, 0.8, 0.74)); k.glow(k.put(h.cyl(0.09, 0.09, 0.02, 10, 0xffdc90), x, 1.16, 0.74, 0, PI / 2)); }
      for (let i = 0; i < 2 + (lv > 1 ? 1 : 0); i++) k.gable(0.9, 0.38, 1.5, C.slate, -0.7 + i * 0.95, b.top, 0);
      k.box(0.8, 0.58, 0.06, C.dark, 0, 0.05, 0.71); k.put(h.cyl(0.4, 0.4, 0.06, 14, C.dark), 0, 0.63, 0.71, 0, PI / 2);
      const fl = k.box(0.6, 0.42, 0.02, 0xff5a1a, 0, 0.08, 0.75, EMBER); A.glowEmbers.push(fl);
      const sx = -w / 2 - 0.45; k.cyl(0.13, 0.2, 2.8, 10, C.brickD, sx, -0.1, -0.35); k.cyl(0.17, 0.17, 0.1, 10, C.stoneL, sx, 2.65, -0.35); k.cyl(0.2, 0.2, 0.05, 10, C.stoneL, sx, 1.3, -0.35); k.cyl(0.19, 0.2, 0.05, 10, C.stoneL, sx, 0.4, -0.35);
      A.chimneys.push({ x: sx, y: 2.8, z: -0.35 }); if (lv >= 2) h.addChimney(g, w / 2 + 0.1, b.top, -0.4, 0.7, C.brickD, A);
      anvil(k, w / 2 + 0.55, 0.65, PI / 2); rack(k, w / 2 + 0.7, -0.3, -PI / 2); k.barrel(w / 2 + 0.6, 0.15, 0.12, 0.26, C.iron);
      k.box(0.3, 0.2, 0.3, 0x35383e, -0.9, 0.0, 1.0); A.glowEmbers.push(k.box(0.1, 0.03, 0.1, 0xff7a2a, -0.9, 0.2, 1.0, EMBER)); k.lamp(0.8, 1.0, 0.8);
    }
  }

  /* ───────────── 9. WEAVER ───────────── */
  function dryRack(k, A, x, z, n, ry, hi) {
    const s = k.sub(x, z, ry), W = 0.34 * n + 0.2, cols = [C.red, C.blue, C.ochre, 0x4f8f3e, 0x8e44ad];
    [-1, 1].forEach((q) => { s.box(0.06, hi, 0.06, C.woodD, q * W / 2, 0, 0); s.box(0.05, 0.05, 0.22, C.woodD, q * W / 2, 0.0, 0.0); });
    s.box(W + 0.1, 0.05, 0.05, C.wood, 0, hi, 0);
    for (let i = 0; i < n; i++) {
      const x0 = -W / 2 + 0.22 + i * 0.34, bn = s.box(0.28, hi * 0.62, 0.018, cols[i % cols.length], x0, hi * 0.36, 0, { side: 2, roughness: 0.9 });
      s.box(0.29, 0.02, 0.02, C.cream, x0, hi * 0.36 + hi * 0.62 - 0.02, 0); s.box(0.29, 0.015, 0.022, C.cream, x0, hi * 0.5, 0.0);
      A.banners.push({ mesh: bn, phase: x + z + i * 0.9 });
    }
  }
  function weaver(k, h, era, lv, A) {
    const g = k.g;
    if (era === 1) {
      const w = 1.55 + lv * 0.1, b = body(k, h, { w, d: 1.2, n: 2, fh: 0.62, wall: [C.cream, 0xe8d6a8], timber: C.woodD, jet: lv > 1 ? 0.14 : 0, shut: 0x2f5fb3, flow: 0xd94a6a });
      ridgeZ(k, b.w, b.d, 0.7, lv > 1 ? C.shingle : C.thatch, b.top, { flatShading: true }); h.addDormer(g, 0.0, b.top + 0.22, b.d / 2 - 0.0, 0, C.cream, C.shingle);
      h.addChimney(g, -w * 0.35, b.top - 0.1, -0.2, 0.85, C.stone, A);
      dryRack(k, A, w / 2 + 0.7, 0.2, 2 + (lv > 1 ? 1 : 0), 0.0, 0.8); if (lv >= 2) dryRack(k, A, w / 2 + 0.7, -0.6, 2, 0, 0.7);
      [-0.5, -0.15].forEach((x, i) => { k.cyl(0.09, 0.07, 0.12, 8, 0xb8924f, x, 0, b.d / 2 + 0.28); k.ball(0.075, C.wool, x, 0.17, b.d / 2 + 0.28, U, 1, 0.8, 1); });
      k.cyl(0.06, 0.05, 0.1, 8, 0xb8924f, -w / 2 - 0.25, 0, 0.2); k.ball(0.06, 0xd9a22a, -w / 2 - 0.25, 0.14, 0.2);
    } else if (era === 2) {
      const w = 1.9, b = body(k, h, { w, d: 1.3, n: 2, fh: 0.68, wall: [C.stucco, 0xe3b890], stone: C.stoneL, shut: 0x8e2b3a, flow: 0xf2c14e, arch: true, doorC: 0x6b2f3a, cornice: 0xf5e6c8 });
      k.hip(b.w + 0.34, b.d + 0.34, 0.5, C.terra, 0, b.top, 0); h.addDormer(g, 0, b.top + 0.15, b.d / 2 - 0.1, 0, C.stucco, C.terra); h.addChimney(g, w * 0.3, b.top - 0.1, -0.3, 0.45, C.terra, A);
      const lz = b.d / 2 + 0.3; k.box(w - 0.3, 0.04, 0.42, C.stoneL, 0, 0.55, lz - 0.05);                      // silk gallery with banners
      for (let i = 0; i < 4; i++) k.cyl(0.04, 0.045, 0.5, 8, C.white, -0.7 + i * 0.47, 0.05, lz);
      dryRack(k, A, 1.5, 0.55, 2 + lv, 0, 0.8); dryRack(k, A, -1.5, 0.55, 2, 0, 0.7);
      k.cylX(0.05, 0.3, 8, 0xb3293a, 0.5, 0.06, lz + 0.35); k.cylX(0.05, 0.3, 8, 0x2f5fb3, 0.5, 0.16, lz + 0.35); k.cylX(0.05, 0.3, 8, 0xd9a22a, 0.2, 0.06, lz + 0.35); k.pot(-0.6, lz + 0.3, U, 0xf2c14e);
      if (lv >= 3) { k.box(0.3, 0.3, 0.3, 0xf5e6c8, -1.1, 0.0, lz + 0.2); k.cylX(0.04, 0.34, 6, 0x8e44ad, -1.1, 0.34, lz + 0.2); }
    } else {
      const w = 2.0 + lv * 0.1, b = body(k, h, { w, d: 1.2, n: lv > 1 ? 3 : 2, fh: 0.66, wall: [0xd9c9a8, C.cream], stone: C.stoneL, shut: C.iron, ww: 0.32, wh: 0.5, cornice: C.white, doorC: 0x2f4a3a, doorFrame: C.white });
      k.put(h.mansardRoof(b.w + 0.12, 0.55, b.d + 0.12, C.slate), 0, b.top, 0); k.box(b.w + 0.2, 0.04, b.d + 0.2, C.white, 0, b.top - 0.01, 0);
      for (let i = -1; i <= 1; i++) h.addDormer(g, i * 0.6, b.top + 0.2, b.d / 2 - 0.1, 0, C.cream, C.slate);
      for (let i = 0; i < 3; i++) k.gable(0.5, 0.3, 0.7, C.glass, -0.55 + i * 0.55, b.top + 0.5, -0.1, GLASS);                    // north-light skylights
      h.addChimney(g, w * 0.35, b.top + 0.1, -0.3, 0.6, C.brick, A);
      dryRack(k, A, w / 2 + 0.55, 0.5, 3, 0, 0.85); const cols = [C.red, C.blue, C.ochre];
      for (let i = 0; i < 3; i++) { k.cylX(0.06, 0.4, 8, cols[i], -w / 2 - 0.3, 0.06 + (i === 2 ? 0.12 : 0), b.d / 2 + 0.25 - (i % 2) * 0.1 - (i === 2 ? 0 : 0.0)); }
      k.lamp(-w / 2 - 0.1, b.d / 2 + 0.55, 0.85);
    }
  }

  /* ───────────── sail helpers ───────────── */
  function sailCross(THREE, h, len, cloth, frame, slats) {
    const sg = new THREE.Group(), s = kit(THREE, h, sg);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group(), a = kit(THREE, h, arm);
      a.box(0.05, len, 0.035, frame, 0, 0.05, 0); a.box(0.025, len * 0.82, 0.025, frame, 0.21, 0.14, 0.0);
      for (let j = 0; j < slats; j++) a.box(0.21, 0.016, 0.02, frame, 0.105, 0.16 + j * (len * 0.8 / slats), 0);
      a.box(0.07, len * 0.8, 0.012, cloth, 0.1, 0.14, -0.012, { transparent: true, opacity: 0.5, side: 2 });
      arm.rotation.z = i * PI / 2; sg.add(arm);
    }
    s.ball(0.1, frame, 0, 0, 0.02); s.cone(0.06, 0.12, 6, C.iron, 0, 0, 0.08).rotation.x = PI / 2;
    return sg;
  }
  function wheelXY(THREE, h, R, rimC, spokeC, n) {                 // sail wheel (XY plane), brass rim
    const sg = new THREE.Group(), s = kit(THREE, h, sg);
    s.torus(R, 0.032, rimC, 0, 0, 0, 0, 0, { metalness: 0.6, roughness: 0.4 }, 10); s.torus(R * 0.55, 0.018, rimC, 0, 0, 0, 0, 0, { metalness: 0.6 }, 8);
    for (let i = 0; i < n; i++) { const sp = s.box(0.03, R * 2, 0.025, spokeC, 0, -R, 0); sp.rotation.z = i * PI / n; }
    for (let i = 0; i < n * 2; i++) { const a = i * PI / n, v = s.box(0.1, R * 0.38, 0.015, C.cream, Math.cos(a) * R * 0.78, 0, 0, { side: 2 }); v.position.set(-Math.sin(a) * R * 0.78, Math.cos(a) * R * 0.78, 0); v.rotation.z = a; }
    s.ball(0.11, rimC, 0, 0, 0.0, { metalness: 0.6 });
    return sg;
  }

  /* ───────────── 10. WINDMILL ───────────── */
  function windmill(k, h, era, lv, A) {
    const g = k.g, len = 0.95 + lv * 0.12;
    if (era === 1) {
      k.cyl(0.72, 0.8, 0.5, 10, C.stone, 0, -0.25, 0); k.cyl(0.72, 0.72, 0.05, 10, C.stoneD, 0, 0.25, 0);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.box(0.06, 0.55, 0.06, C.woodD, Math.cos(a) * 0.45, 0.28, Math.sin(a) * 0.45).rotation.z = Math.cos(a) * 0.4; }
      k.cyl(0.1, 0.1, 0.5, 6, C.wood, 0, 0.25, 0);
      k.box(0.95, 1.0, 0.85, C.plank, 0, 0.7, 0); h.addHalfTimber(g, 0.95, 1.0, 0.85, 0.7, C.woodD);
      ridgeX(k, 0.95, 0.85, 0.7, C.shingle, 1.7, { flatShading: true });
      k.box(0.3, 0.38, 0.04, C.woodD, 0, 1.0, -0.43); h.addWindow(g, 0.48, 1.25, 0, PI / 2, 0.2, 0.22, C.woodD, U);
      const hub = sailCross(k.THREE, h, len, C.cream, C.wood, 6); hub.position.set(0, 1.55, 0.52); g.add(hub); A.spinners.push({ mesh: hub, axis: 'z', speed: 0.7 });
      k.cyl(0.14, 0.14, 0.14, 8, C.woodD, 0, 1.5, 0.45).rotation.x = PI / 2;
      const ramp = k.box(0.34, 0.05, 1.3, C.wood, 0, 0.25, -1.0); ramp.rotation.x = -0.4; ramp.position.set(0, 0.45, -0.98);
      [-1, 1].forEach((s) => k.box(0.03, 0.2, 1.2, C.woodD, s * 0.18, 0.4, -1.0).rotation.x = -0.4); k.box(0.7, 0.04, 0.5, C.woodD, 0, 0.98, -0.65);
      k.box(0.05, 0.05, 1.0, C.woodD, 0.0, 0.5, 0.85).rotation.x = 0.0;
      for (let i = 0; i < 2 + lv; i++) { k.ball(0.11, C.cream, -0.65 + (i % 2) * 0.16, 0.12 + Math.floor(i / 2) * 0.16, 0.85 - Math.floor(i / 2) * 0.05, U, 1, 1.2, 1); }
      k.cyl(0.02, 0.02, 0.2, 4, C.woodD, -0.65, 0.0, 0.95);
    } else if (era === 2) {
      k.cyl(0.62, 0.74, 0.1, 14, C.stoneD, 0, -0.25, 0); k.cyl(0.5, 0.72, 1.75, 14, C.stoneL, 0, -0.1, 0);
      [0.3, 0.8, 1.3].forEach((y) => k.cyl(0.62 - y * 0.12 + 0.02, 0.62 - y * 0.12 + 0.02, 0.04, 14, C.stone, 0, y, 0));
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, y = 0.25 + (i % 5) * 0.28, r = 0.72 - 0.22 * (y + 0.1) / 1.75; k.box(0.14, 0.09, 0.05, i % 2 ? C.stone : C.stoneD, Math.cos(a) * r, y, Math.sin(a) * r, U, PI / 2 - a); }
      const rz = (y) => 0.72 - 0.22 * (y + 0.1) / 1.75; k.box(0.28, 0.5, 0.05, C.woodD, 0, 0.05, rz(0.3)); k.put(h.cyl(0.14, 0.14, 0.05, 12, C.woodD), 0, 0.55, rz(0.55), 0, PI / 2);
      h.addWindow(g, 0.0, 1.0, rz(1.0), 0, 0.22, 0.3, 0x2f6f6a, U); h.addWindow(g, rz(1.0), 1.0, 0, PI / 2, 0.22, 0.3, 0x2f6f6a, U); h.addWindow(g, -rz(1.0), 1.0, 0, -PI / 2, 0.22, 0.3, 0x2f6f6a, U);
      k.cyl(0.74, 0.74, 0.05, 14, C.wood, 0, 1.2, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.box(0.025, 0.2, 0.025, C.woodD, Math.cos(a) * 0.73, 1.25, Math.sin(a) * 0.73); } k.torus(0.73, 0.014, C.woodD, 0, 1.45, 0, PI / 2, 0, U, 10);
      k.cone(0.66, 0.85, 14, C.terra, 0, 1.64, 0, { flatShading: true }); k.cyl(0.02, 0.02, 0.2, 4, C.iron, 0, 2.5, 0); k.ball(0.04, C.gold, 0, 2.7, 0);
      const hub = sailCross(k.THREE, h, len + 0.1, C.cream, C.wood, 7); hub.position.set(0, 1.85, 0.6); g.add(hub); A.spinners.push({ mesh: hub, axis: 'z', speed: 0.6 });
      for (let i = 0; i < 2 + lv; i++) k.ball(0.1, C.cream, 0.8 + (i % 2) * 0.14, 0.1 + Math.floor(i / 2) * 0.15, 0.4, U, 1, 1.2, 1); k.box(0.5, 0.04, 0.3, C.wood, 0.9, 0.0, 0.3);
    } else {
      k.cyl(0.62, 0.78, 0.1, 14, C.stoneD, 0, -0.25, 0); k.cyl(0.5, 0.72, 1.7, 14, C.brick, 0, -0.1, 0);
      [0.2, 0.7, 1.2].forEach((y) => k.cyl(0.62 - y * 0.12 + 0.03, 0.62 - y * 0.12 + 0.03, 0.05, 14, C.iron, 0, y, 0)); k.cyl(0.54, 0.56, 0.06, 14, C.stoneL, 0, 1.55, 0);
      const rz = (y) => 0.72 - 0.22 * (y + 0.1) / 1.7; k.box(0.3, 0.5, 0.05, C.iron, 0, 0.05, rz(0.3)); k.put(h.cyl(0.15, 0.15, 0.05, 12, C.iron), 0, 0.55, rz(0.55), 0, PI / 2);
      [0.8, 1.2].forEach((y) => { h.addWindow(g, 0.0, y, rz(y), 0, 0.2, 0.28, C.iron, U); }); h.addWindow(g, rz(0.9), 0.9, 0, PI / 2, 0.2, 0.28, C.iron, U); h.addWindow(g, -rz(0.9), 0.9, 0, -PI / 2, 0.2, 0.28, C.iron, U);
      k.ball(0.58, C.copper, 0, 1.58, 0, { metalness: 0.4, roughness: 0.5 }, 1, 0.78, 1); k.cyl(0.02, 0.02, 0.22, 4, C.brass, 0, 2.0, 0); k.ball(0.045, C.brass, 0, 2.28, 0, { metalness: 0.7 });
      const cz = rz(1.45) + 0.03; k.put(h.cyl(0.23, 0.23, 0.04, 14, C.brass, { metalness: 0.7 }), 0, 1.35, cz - 0.005, 0, PI / 2); k.put(h.cyl(0.19, 0.19, 0.05, 14, C.white), 0, 1.35, cz + 0.005, 0, PI / 2);
      k.box(0.02, 0.13, 0.015, C.iron, 0, 1.38, cz + 0.035); k.box(0.1, 0.02, 0.015, C.iron, 0.04, 1.35, cz + 0.035);
      for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; k.box(0.016, 0.032, 0.01, C.iron, Math.sin(a) * 0.15, 1.35 + Math.cos(a) * 0.15, cz + 0.032); }
      const wheel = wheelXY(k.THREE, h, len + 0.2, C.brass, C.iron, 6 + lv); wheel.position.set(0, 1.62, 0.72); g.add(wheel); A.spinners.push({ mesh: wheel, axis: 'z', speed: 0.5 });
      k.cyl(0.07, 0.07, 0.3, 6, C.iron, 0, 1.5, 0.45).rotation.x = PI / 2;
      k.box(0.5, 0.5, 0.5, C.brick, 1.0, 0.0, -0.3); k.box(0.56, 0.06, 0.56, C.stoneL, 1.0, 0.5, -0.3); h.addChimney(g, 1.0, 0.55, -0.3, 1.2, C.brickD, A);
      for (let i = 0; i < 2 + lv; i++) k.ball(0.1, C.cream, -0.9 + (i % 2) * 0.14, 0.1 + Math.floor(i / 2) * 0.15, 0.5, U, 1, 1.2, 1); k.lamp(0.85, 0.7, 0.7);
    }
  }

  /* ───────────── 11. WATERMILL ───────────── */
  function waterwheel(k, h, A, x, y, R, w, c1, c2, np, spokes) {
    const wg = new k.THREE.Group(), s = kit(k.THREE, h, wg), L = 2 * R * Math.sin(PI / np) + 0.015;
    for (let i = 0; i < np; i++) {
      const a = (i + 0.5) / np * PI * 2, a0 = i / np * PI * 2;
      s.put(h.box(w, 0.045, L, c1), 0, R * Math.cos(a), R * Math.sin(a), 0, a);
      s.put(h.box(w + 0.04, 0.15, 0.035, c2), 0, (R + 0.05) * Math.cos(a0), (R + 0.05) * Math.sin(a0), 0, a0);
    }
    for (let i = 0; i < spokes; i++) [-1, 1].forEach((q) => s.put(h.box(0.04, R * 2, 0.045, c2), q * w * 0.38, 0, 0, 0, i * PI / spokes));
    s.cylX(0.085, w + 0.34, 8, C.woodD, 0, 0, 0); [-1, 1].forEach((q) => s.cylX(0.04, 0.06, 6, C.iron, q * (w / 2 + 0.2), 0, 0));
    wg.position.set(x, y, 0); k.g.add(wg); A.waterwheels.push({ mesh: wg, speed: 0.8, axis: 'x' }); return wg;
  }
  function watermill(k, h, era, lv, A) {
    const g = k.g, w = 1.5 + lv * 0.1, d = 1.3, iron = era === 3;
    const wall = era === 1 ? [C.stone, C.cream] : era === 2 ? [C.stoneL, C.stoneL] : [C.brick, C.brick];
    const b = body(k, h, { w, d, n: 2, fh: era === 1 ? 0.58 : 0.64, wall, timber: era === 1 ? C.woodD : U, tf: 1, stone: C.stoneD, shut: era === 3 ? C.iron : 0x3d6b4a, flow: U, ww: 0.22, wh: 0.3, door: true, arch: era === 2, doorC: C.wood, cornice: era === 1 ? U : C.stoneL, jet: 0 });
    if (era === 1) { ridgeZ(k, b.w, b.d, 0.72, C.shingle, b.top, { flatShading: true }); }
    else if (era === 2) { k.gable(b.w + 0.34, 0.6, b.d + 0.3, C.terra, 0, b.top, 0); k.box(0.1, 0.06, b.d + 0.36, 0x9b3f2a, 0, b.top + 0.58, 0); }
    else { k.gable(b.w + 0.3, 0.55, b.d + 0.26, C.slate, 0, b.top, 0); k.box(0.07, 0.05, b.d + 0.3, C.stoneL, 0, b.top + 0.54, 0); }
    h.addChimney(g, -w * 0.3, b.top - 0.1, -0.3, era === 3 ? 1.2 : 0.7, era === 3 ? C.brickD : C.stone, A);
    const hy = b.top + 0.15;                                                   // hoist beam, pulley, rope and sack
    k.box(0.07, 0.07, 0.6, C.woodD, 0, hy, d / 2 + 0.2); k.put(h.cyl(0.07, 0.07, 0.05, 10, C.iron), 0, hy - 0.06, d / 2 + 0.45, 0, 0, PI / 2); k.box(0.05, 0.05, 0.22, C.woodD, 0, hy - 0.12, d / 2 - 0.05, U).rotation.x = 0.0;
    k.cyl(0.01, 0.01, 0.5, 4, 0xc9b27a, 0, hy - 0.62, d / 2 + 0.45); k.ball(0.08, C.cream, 0, hy - 0.7, d / 2 + 0.45, U, 1, 1.2, 1); k.box(0.4, 0.32, 0.04, C.woodD, 0, b.top - 0.6, d / 2 + 0.005);
    const R = 0.58 + lv * 0.05, wx = w / 2 + 0.2, cy = R * 0.82 - 0.05;
    waterwheel(k, h, A, wx + 0.05, cy, R, 0.32, iron ? C.iron : C.wood, iron ? C.iron : C.woodD, iron ? 14 : 12, iron ? 6 : 4);
    const ty = cy + R + 0.2, tx = wx + 0.9;                                    // elevated mill-race trough
    for (let i = 0; i < 3; i++) { const px = wx - 0.15 + i * 0.5; k.box(0.07, ty + 0.05, 0.07, C.woodD, px, -0.1, -0.2); k.box(0.07, ty + 0.05, 0.07, C.woodD, px, -0.1, 0.2); k.box(0.07, 0.04, 0.5, C.woodD, px, ty - 0.05, 0.0); }
    k.box(1.6, 0.14, 0.4, C.wood, wx + 0.3 + 0.0, ty - 0.1, 0.0); [-0.19, 0.19].forEach((z) => k.box(1.6, 0.14, 0.03, C.woodD, wx + 0.3, ty - 0.03, z)); k.box(1.5, 0.03, 0.34, C.water, wx + 0.3, ty + 0.05, 0.0, WATER);
    k.box(1.5, 0.03, 0.9, C.water, wx + 0.55, -0.1, 0.0, WATER); k.ball(0.07, C.stone, wx + 1.0, -0.05, 0.3); k.ball(0.06, C.stoneD, wx + 1.1, -0.05, -0.25);
    if (iron) { A.chimneys.push({ x: -w / 2 - 0.3, y: 1.6, z: 0.4 }); k.cyl(0.1, 0.16, 1.6, 10, C.brickD, -w / 2 - 0.3, -0.05, 0.4); k.cyl(0.14, 0.14, 0.08, 10, C.stoneL, -w / 2 - 0.3, 1.55, 0.4); }
    k.barrel(-0.5, d / 2 + 0.25, 0.1, 0.22); for (let i = 0; i < 1 + lv; i++) k.ball(0.1, C.cream, 0.55 + (i % 2) * 0.15, 0.1 + Math.floor(i / 2) * 0.15, d / 2 + 0.3, U, 1, 1.2, 1);
    if (lv >= 3 && !iron) k.lamp(-w / 2 - 0.25, d / 2 + 0.2, 0.7);
  }

  /* ───────────── export ───────────── */
  const mk = (fn) => function (THREE, h, era, level, anim) {
    anim = anim || {}; ['spinners', 'waterwheels', 'glowEmbers', 'banners', 'chimneys'].forEach((n) => { anim[n] = anim[n] || []; });
    const g = new THREE.Group(), k = kit(THREE, h, g);
    fn(k, h, clamp(era), clamp(level), anim);
    return g;
  };
  root.V5_BUILDING_BUILDERS_A = {
    cottage: mk(cottage), manor_house: mk(manor_house), well: mk(well), garden: mk(garden), lumber: mk(lumber), farm: mk(farm),
    dairy: mk(dairy), blacksmith: mk(blacksmith), weaver: mk(weaver), windmill: mk(windmill), watermill: mk(watermill)
  };
})(typeof window !== 'undefined' ? window : globalThis);
