/* 투두 빌리지 v6 — buildings-pack-c.js
 * 11 European builders: harbor, printing_press, apothecary, guild_bank, art_atelier, bell_palazzo,
 *                       train_station, department_store, bandstand, post_office, ferris_park
 * Signature: function(THREE, h, era 1|2|3, level 1|2|3, anim) -> THREE.Group   (plain script)
 * Attaches window.V6_BUILDING_BUILDERS_C. Plinth reaches y=-0.25. Local +Z = street/front (harbor: toward water).
 */
(function (root) {
  'use strict';
  const PI = Math.PI, U = undefined;
  const C = {
    stone: 0x8d897f, stoneD: 0x6f6c64, stoneL: 0xb9b2a0, wood: 0x7a5230, woodD: 0x4a3221, plank: 0xc09058, pine: 0xb98550,
    thatch: 0xcdb064, shingle: 0x7b5238, terra: 0xc4553a, slate: 0x3b4350, iron: 0x2a2d33, brick: 0xa4492f, brickD: 0x7e3624,
    cream: 0xefe3c8, lime: 0xe6dcc3, stucco: 0xe9c48f, ochre: 0xd9a22a, marble: 0xf4f1ea, green: 0x4f8f3e, leaf: 0x6aa84f,
    dark: 0x1d2a33, gold: 0xd8a93a, copper: 0x5fae9c, glass: 0xaee4e0, red: 0xb3293a, blue: 0x2f5fb3, navy: 0x23305f,
    burg: 0x7a1f2e, emerald: 0x1f6b52, bronze: 0x8a6a3a, sand: 0xd8c9a0
  };
  const clamp = (v) => Math.max(1, Math.min(3, (v | 0) || 1));
  const GL = { transparent: true, opacity: 0.36, roughness: 0.1, metalness: 0.2, side: 2 };
  const BOOKS = [0xb3293a, 0x2f5fb3, 0xd8a93a, 0x4f8f3e, 0x7a3a8a, 0x2a2d33];

  function kit(THREE, h, g) {
    const k = { g, THREE, h };
    k.put = (m, x, y, z, ry, rx, rz) => {
      m.position.set(x, y, z);
      if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
      g.add(m); return m;
    };
    k.box = (w, hh, d, c, x, y, z, o, ry, rx, rz) => k.put(h.box(w, hh, d, c, o), x, y + hh / 2, z, ry, rx, rz);
    k.cyl = (rt, rb, hh, s, c, x, y, z, o) => k.put(h.cyl(rt, rb, hh, s, c, o), x, y + hh / 2, z);
    k.cylZ = (r, len, s, c, x, y, z, o) => k.put(h.cyl(r, r, len, s, c, o), x, y, z, 0, PI / 2);
    k.cone = (r, hh, s, c, x, y, z, o) => k.put(h.cone(r, hh, s, c, o), x, y + hh / 2, z);
    k.ball = (r, c, x, y, z, o, sx, sy, sz) => {
      const m = k.put(h.sphere(r, 10, 8, c, o), x, y, z);
      if (sx !== U) m.scale.set(sx, sy, sz); return m;
    };
    k.glow = (m) => { m.material = h.winMat(); return m; };
    k.gable = (w, hh, d, c, x, y, z, o, ry) => k.put(h.gableRoof(w, hh, d, c, o), x, y, z, ry);
    k.mans = (w, hh, d, c, x, y, z, o) => k.put(h.mansardRoof(w, hh, d, c, o), x, y, z);
    k.hip = (w, d, hh, c, x, y, z, o) => {
      const gp = new THREE.Group(), cn = h.cone(w / Math.SQRT2, hh, 4, c, o);
      cn.rotation.y = PI / 4; cn.position.y = hh / 2; gp.add(cn); gp.scale.z = d / w;
      return k.put(gp, x, y, z);
    };
    k.sub = (x, z, ry, y) => { const sg = new THREE.Group(); k.put(sg, x, y || 0, z, ry); return kit(THREE, h, sg); };
    k.arcH = (r, t, c, x, y, z, ry, o) => k.put(new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 16, PI), h.mat(c, o)), x, y, z, ry);
    k.vault = (r, len, x, y, z, c, o) => {            // translucent half-barrel along Z (open ends)
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14, 1, true, PI / 2, PI), h.mat(c, o || GL));
      return k.put(m, x, y, z, 0, PI / 2);
    };
    k.plinth = (w, d, c, x, z) => k.box(w + 0.16, 0.3, d + 0.16, c || C.stone, x || 0, -0.25, z || 0);
    k.lamp = (x, z, tall) => {
      tall = tall || 0.8;
      k.cyl(0.025, 0.045, tall, 6, C.iron, x, 0, z); k.cyl(0.07, 0.07, 0.04, 8, C.iron, x, 0, z);
      k.box(0.13, 0.03, 0.13, C.iron, x, tall, z); const gl = k.glow(k.ball(0.065, 0xffe2a0, x, tall + 0.1, z));
      k.cone(0.09, 0.07, 4, C.iron, x, tall + 0.16, z); return gl;
    };
    k.win = (x, y, z, w, hh, ry, arch, fc, lit) => {  // y = sill; glowing window with frame (+ optional arched head)
      const s = k.sub(x, z, ry); fc = fc || C.lime;
      s.box(w + 0.06, hh + 0.06, 0.03, fc, 0, y - 0.03, 0);
      s.glow(s.box(w, hh, 0.05, C.glass, 0, y, 0)); s.box(0.014, hh, 0.056, fc, 0, y, 0);
      if (arch) { s.cylZ(w / 2 + 0.03, 0.03, 10, fc, 0, y + hh, 0); s.glow(s.cylZ(w / 2, 0.05, 10, C.glass, 0, y + hh, 0)); }
      else s.box(w + 0.1, 0.03, 0.06, fc, 0, y + hh + 0.03, 0);
      return s;
    };
    k.door = (x, z, w, hh, c, arch, ry) => {
      const s = k.sub(x, z, ry);
      s.box(w, hh, 0.05, c, 0, 0.05, 0); s.box(0.014, hh, 0.056, C.dark, 0, 0.05, 0);
      if (arch) { s.cylZ(w / 2, 0.05, 10, c, 0, 0.05 + hh, 0); s.box(w + 0.08, 0.02, 0.06, C.lime, 0, 0.03, 0); }
      s.ball(0.016, C.gold, w * 0.3, 0.05 + hh * 0.45, 0.03); return s;
    };
    k.facade = (w, d, rows, fh, cols, ww, wh, arch, fc, doorX, r0) => {  // windows on front + both sides
      for (let r = r0 || 0; r < rows; r++) {
        const y = 0.05 + r * fh + (fh - wh - (arch ? ww / 2 : 0.03)) * 0.5 + 0.01;
        for (let i = 0; i < cols; i++) {
          const x = (i - (cols - 1) / 2) * (w * 0.84 / Math.max(1, cols - 1 || 1));
          if (r === 0 && doorX !== U && Math.abs(x - doorX) < 0.12) continue;
          k.win(cols > 1 ? x : 0, y, d / 2, ww, wh, 0, arch, fc);
        }
        [-1, 1].forEach((sd) => [-d / 5, d / 5].forEach((z) => k.win(sd * w / 2, y, z, ww, wh, sd * PI / 2, arch, fc)));
      }
    };
    k.crenel = (w, d, y, c, s) => {                  // merlon ring around a rectangle
      s = s || 0.085; const nx = Math.max(2, Math.round(w / (s * 2))), nz = Math.max(2, Math.round(d / (s * 2)));
      for (let i = 0; i < nx; i++) { const x = -w / 2 + s + (w - 2 * s) * i / (nx - 1); k.box(s, s, 0.05, c, x, y, d / 2); k.box(s, s, 0.05, c, x, y, -d / 2); }
      for (let i = 1; i < nz - 1; i++) { const z = -d / 2 + s + (d - 2 * s) * i / (nz - 1); k.box(0.05, s, s, c, w / 2, y, z); k.box(0.05, s, s, c, -w / 2, y, z); }
    };
    k.col = (x, z, y, hh, r, c, s) => {
      k.box(r * 2.8, 0.04, r * 2.8, c, x, y, z); k.cyl(r * 0.86, r, hh - 0.08, s || 10, c, x, y + 0.04, z);
      k.box(r * 3, 0.04, r * 3, c, x, y + hh - 0.04, z); k.ball(r * 0.8, c, x - r * 1.2, y + hh - 0.06, z, U, 1, 1, 1); k.ball(r * 0.8, c, x + r * 1.2, y + hh - 0.06, z, U, 1, 1, 1);
    };
    k.flag = (x, y, z, cols, A, ph, len) => {         // swinging banner on pole (pivot at pole)
      const pv = new THREE.Group(), n = cols.length, ln = len || 0.34;
      cols.forEach((c, i) => pv.add(k.put0(h.box(ln / n, 0.2, 0.012, c), ln / n * (i + 0.5), 0, 0)));
      k.put(pv, x, y, z); A.banners.push({ mesh: pv, phase: ph || 0 }); return pv;
    };
    k.put0 = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    k.clock = (x, y, z, r, A, ry, spd) => {
      const s = k.sub(x, z, ry), mn = new THREE.Group(), hr = new THREE.Group();
      s.cylZ(r * 1.12, 0.03, 16, C.gold, 0, y, 0); s.cylZ(r, 0.045, 16, C.cream, 0, y, 0);
      for (let i = 0; i < 4; i++) s.box(0.018, 0.018, 0.05, C.dark, Math.sin(i * PI / 2) * r * 0.82, y + Math.cos(i * PI / 2) * r * 0.82 - 0.009, 0);
      mn.add(k.put0(h.box(0.014, r * 0.85, 0.012, C.dark), 0, r * 0.42, 0)); hr.add(k.put0(h.box(0.022, r * 0.55, 0.012, C.dark), 0, r * 0.27, 0));
      mn.position.set(0, y, 0.035); hr.position.set(0, y, 0.032); s.g.add(hr, mn); hr.rotation.z = -1; mn.rotation.z = -2.4;
      A.clockHands.push({ minute: mn, hour: hr, speed: spd || 0.35 }); return s;
    };
    k.dormers = (xs, y, z, wall, roof) => xs.forEach((x) => h.addDormer(g, x, y, z, 0, wall, roof));
    k.chim = (x, y, z, hh, c, A) => h.addChimney(g, x, y, z, hh, c, A);
    k.barrel = (x, z, r, hh, c, y) => {
      r = r || 0.1; hh = hh || 0.2; y = y || 0; k.cyl(r, r, hh, 10, c || C.wood, x, y, z);
      [0.25, 0.75].forEach((f) => k.cyl(r * 1.06, r * 1.06, 0.016, 10, C.iron, x, y + hh * f, z));
    };
    k.pot = (x, z, c, y0) => { y0 = y0 || 0; k.cyl(0.05, 0.037, 0.09, 8, C.terra, x, y0, z); k.ball(0.07, c || C.leaf, x, y0 + 0.14, z); k.ball(0.025, 0xe2506b, x + 0.03, y0 + 0.2, z); };
    k.flowers = (x, z, w, d, cols, n, y) => {
      for (let i = 0; i < n; i++) k.ball(0.03, cols[i % cols.length], x + (((i * 37) % 100) / 100 - 0.5) * w, (y || 0.1) + (i % 3) * 0.015, z + (((i * 53) % 100) / 100 - 0.5) * d);
    };
    k.awn = (x, y, z, w, c1, c2, rx) => {              // striped awning, top edge at y, sloping toward +Z
      const n = Math.max(2, Math.round(w / 0.06)), sw = w / n;
      for (let i = 0; i < n; i++) k.put(h.box(sw, 0.012, 0.15, i % 2 ? c2 : c1), x - w / 2 + sw * (i + 0.5), y - 0.04, z + 0.07, 0, rx || 0.5);
    };
    k.balc = (x, y, z, w) => {
      k.box(w, 0.02, 0.09, C.iron, x, y, z + 0.04); k.box(w, 0.014, 0.014, C.iron, x, y + 0.09, z + 0.085);
      for (let i = 0; i <= 5; i++) k.box(0.012, 0.09, 0.012, C.iron, x - w / 2 + w * i / 5, y + 0.01, z + 0.085);
    };
    k.dome = (r, c, x, y, z, rib, ribC, sy) => {       // ribbed dome sitting at y (centre of base circle)
      const dg = new THREE.Group(); dg.add(k.put0(h.sphere(r, 12, 8, c), 0, 0, 0));
      for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, 0.012, 5, 14, PI), h.mat(ribC || C.gold)); a.rotation.y = i * PI / 4; dg.add(a); }
      dg.scale.set(1, sy || 1.1, 1); return k.put(dg, x, y, z);
    };
    return k;
  }

  /* ───────────────────────── HARBOR ───────────────────────── */
  function harbor(k, h, E, L, A) {
    const w = 1.2, d = 0.78, z0 = -0.5, s = k.sub(0, z0), H = E === 3 ? 1.0 : 0.72, wc = E === 1 ? C.wood : E === 2 ? C.stucco : C.brick;
    s.box(w + 0.16, 0.3, d + 0.16, C.stone, 0, -0.25, 0); s.box(w, H, d, wc, 0, 0.05, 0);
    if (E === 1) {
      h.addHalfTimber(s.g, w, H, d, 0.05, C.woodD);
      s.gable(w + 0.2, 0.5, d + 0.2, L > 1 ? C.shingle : C.thatch, 0, H + 0.05, 0, L > 1 ? { flatShading: true } : U);
      s.box(0.36, 0.4, 0.05, C.woodD, 0, 0.05, d / 2 + 0.01); s.box(0.014, 0.4, 0.056, C.dark, 0, 0.05, d / 2 + 0.01);
      s.box(0.05, 0.05, 0.3, C.woodD, 0, H + 0.34, d / 2 + 0.12); s.cylZ(0.05, 0.03, 8, C.iron, 0, H + 0.3, d / 2 + 0.24);
    } else {
      [-0.3, 0.3].forEach((x) => { s.cylZ(0.19, 0.03, 10, C.lime, x, 0.45, d / 2); s.box(0.38, 0.4, 0.03, C.lime, x, 0.05, d / 2); s.cylZ(0.15, 0.05, 10, C.dark, x, 0.45, d / 2); s.box(0.3, 0.4, 0.05, C.dark, x, 0.05, d / 2); });
      if (E === 2) {
        s.gable(w + 0.2, 0.5, d + 0.2, C.terra, 0, H + 0.05, 0); s.box(0.06, 0.06, 0.06, C.gold, 0, H + 0.58, d / 2 + 0.05);
        [-0.5, 0.5].forEach((x) => s.box(0.07, 0.62, 0.05, C.lime, x, 0.05, d / 2 + 0.01));
      } else {
        s.box(w + 0.04, 0.04, d + 0.04, C.lime, 0, 0.56, 0); s.box(w + 0.1, 0.05, d + 0.1, C.lime, 0, H + 0.05, 0);
        s.mans(w + 0.12, 0.5, d + 0.12, C.slate, 0, H + 0.1, 0); h.addDormer(s.g, -0.3, H + 0.27, d / 2 - 0.1, 0, C.cream, C.slate); h.addDormer(s.g, 0.3, H + 0.27, d / 2 - 0.1, 0, C.cream, C.slate);
        [-0.4, 0, 0.4].forEach((x) => s.win(x, 0.66, d / 2, 0.15, 0.2, 0, true, C.lime));
        k.chim(-0.35, H + 0.2, z0 - 0.1, 0.5, C.brickD, A);
      }
    }
    s.win(w / 2, 0.3, 0, 0.14, 0.2, PI / 2, E > 1, E === 1 ? C.woodD : C.lime);
    // pier / quay deck out to z = 1.35 on deep pilings
    if (E === 1) { for (let i = 0; i < 8; i++) k.box(0.24, 0.06, 1.05, i % 2 ? C.pine : C.plank, -0.84 + i * 0.24, 0, 0.825); k.box(2.0, 0.05, 0.05, C.woodD, 0, -0.04, 1.34); }
    else {
      const sc = E === 3 ? C.stoneL : C.stone;
      k.box(2.0, 0.32, 1.05, sc, 0, -0.25, 0.825); k.box(1.9, 0.03, 0.95, E === 3 ? C.sand : C.stoneL, 0, 0.07, 0.8); k.box(2.0, 1.2, 0.1, C.stoneD, 0, -1.2, 1.32);
      for (let i = 0; i < 4; i++) k.box(2.01, 0.01, 0.01, C.stoneD, 0, 0.07 + 0.01 * 0, 0.45 + i * 0.28);
    }
    [-0.92, -0.3, 0.3, 0.92].forEach((x) => [E === 1 ? 0.45 : 1.4, E === 1 ? 1.32 : 1.4].forEach((z, j) => { if (E === 1 || j === 0) { k.cyl(0.05, 0.055, 1.35, 6, C.woodD, x, -1.2, z); k.cyl(0.06, 0.06, 0.03, 6, C.iron, x, 0.1, z); } }));
    [-0.8, 0.8].forEach((x) => k.cyl(0.04, 0.05, 0.12, 8, E === 1 ? C.wood : C.iron, x, 0.07, 1.25));
    // jib crane
    const cc = E === 3 ? C.iron : C.wood, cx = -0.78, cz = 0.7;
    k.cyl(0.04, 0.05, 0.9, 6, cc, cx, 0.07, cz); k.box(0.05, 0.05, 0.62, cc, cx, 0.93, cz + 0.27, U, 0, -0.3);
    k.box(0.04, 0.04, 0.4, cc, cx, 0.45, cz - 0.1, U, 0, 0.9); k.cyl(0.006, 0.006, 0.5, 4, C.bronze, cx, 0.55, cz + 0.56);
    k.box(0.14, 0.13, 0.14, E === 1 ? C.pine : E === 2 ? C.terra : C.blue, cx, 0.42, cz + 0.56); k.box(0.15, 0.015, 0.15, C.woodD, cx, 0.5, cz + 0.56);
    // cargo + dressing
    if (E === 1) {
      k.barrel(0.55, 0.5, 0.1, 0.2, C.pine); k.barrel(0.78, 0.55, 0.1, 0.2, C.wood); k.barrel(0.66, 0.52, 0.1, 0.2, C.plank, 0.2);
      k.cyl(0.025, 0.03, 0.8, 6, C.woodD, 0.88, 0.07, 1.05); k.box(0.2, 0.02, 0.02, C.woodD, 0.8, 0.75, 1.05); k.cyl(0.005, 0.005, 0.07, 3, C.bronze, 0.72, 0.68, 1.05); k.glow(k.ball(0.04, 0xffd27a, 0.72, 0.64, 1.05));
    } else if (E === 2) {
      k.barrel(0.5, 0.55, 0.1, 0.2, C.wine || 0x6a3d2a); k.barrel(0.75, 0.55, 0.1, 0.2, C.wood); [0xc43a2a, 0xe0a82e, 0x5a8a3a, 0xe6dcc3].forEach((c, i) => k.ball(0.07, c, 0.15 + i * 0.16, 0.12, 0.62 + (i % 2) * 0.1, U, 1, 0.8, 1));
      k.cyl(0.02, 0.025, 1.0, 6, C.woodD, 0.88, 0.07, 1.22); k.flag(0.88, 1.0, 1.22, [C.red, C.cream, C.blue], A, 0.4, 0.3);
    } else {
      [0, 1, 2].forEach((i) => k.box(0.16, 0.14, 0.16, [C.blue, C.bronze, C.red][i], 0.35 + i * 0.17, 0.07, 0.6 + (i % 2) * 0.05)); k.box(0.16, 0.14, 0.16, C.bronze, 0.43, 0.21, 0.62);
      k.lamp(-0.4, 1.25, 0.7); k.lamp(0.1, 1.28, 0.7);
      const lx = 0.8, lz = 1.02, rr = (i) => 0.13 - 0.04 * i / 4;       // red & white striped lighthouse
      k.cyl(0.15, 0.16, 0.05, 10, C.stoneL, lx, 0.07, lz);
      for (let i = 0; i < 4; i++) k.cyl(rr(i + 1), rr(i), 0.22, 10, i % 2 ? C.marble : C.red, lx, 0.12 + i * 0.22, lz);
      k.cyl(0.14, 0.12, 0.03, 10, C.iron, lx, 1.0, lz); const gl = k.glow(k.cyl(0.065, 0.065, 0.13, 8, C.glass, lx, 1.03, lz));
      k.cone(0.1, 0.1, 8, C.red, lx, 1.16, lz); k.ball(0.025, C.gold, lx, 1.28, lz); A.glowEmbers.push(gl);
      k.cyl(0.005, 0.005, 0.1, 4, C.iron, lx - 0.07, 1.03, lz); k.cyl(0.005, 0.005, 0.1, 4, C.iron, lx + 0.07, 1.03, lz);
    }
    if (E === 1) { [0.28, 0.44].forEach((x, i) => k.cyl(0.07, 0.07, 0.06, 8, C.thatch, -0.4 + x, 0.07, 0.5 + i * 0.1)); }
    if (L >= 2) { k.box(0.2, 0.12, 0.16, C.woodD, -0.2, 0.07, 0.55); k.barrel(-0.05, 0.6, 0.09, 0.18, E === 3 ? C.dark : C.wood); }
    if (L >= 3) {                                                           // moored skiff
      k.box(0.3, 0.09, 0.7, C.woodD, 1.22, -0.1, 0.95); k.cone(0.15, 0.2, 4, C.woodD, 1.22, -0.1, 1.38, U).rotation.x = PI / 2;
      k.box(0.26, 0.015, 0.6, C.plank, 1.22, -0.02, 0.95); k.box(0.2, 0.03, 0.05, C.plank, 1.22, 0.0, 0.9);
      if (E > 1) k.cyl(0.012, 0.012, 0.5, 4, C.woodD, 1.22, -0.02, 0.95);
    }
  }

  /* ───────────────────────── PRINTING PRESS ───────────────────────── */
  function printing_press(k, h, E, L, A) {
    const e3 = E === 3, w = 1.3, d = 0.9, n = e3 ? (L >= 3 ? 3 : 2) : 2, fh = e3 ? 0.5 : 0.55, top = 0.05 + n * fh;
    k.plinth(w, d); k.box(w, n * fh, d, e3 ? C.brick : C.stucco, 0, 0.05, 0);
    if (e3) {
      for (let r = 1; r <= n; r++) k.box(w + 0.04, 0.035, d + 0.04, C.lime, 0, 0.05 + r * fh - 0.02, 0);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { for (let j = 0; j < n * 3; j++) k.box(0.1, 0.13, 0.1, C.lime, sx * (w / 2 - 0.03), 0.07 + j * fh / 3, sz * (d / 2 - 0.03)); }));
      k.facade(w, d, n, fh, 3, 0.15, 0.2, true, C.lime, 0);
      k.door(0, d / 2, 0.24, 0.3, C.woodD, true); k.box(w + 0.12, 0.06, d + 0.12, C.lime, 0, top, 0);
      k.gable(w + 0.12, 0.3, d + 0.12, C.slate, 0, top + 0.06, 0); k.gable(0.7, 0.24, 0.05, C.lime, 0, top + 0.06, d / 2 + 0.09);
      k.glow(k.cylZ(0.05, 0.03, 10, C.glass, 0, top + 0.15, d / 2 + 0.13)); k.box(0.5, 0.025, 0.05, C.gold, 0, top + 0.01, d / 2 + 0.07);
      k.chim(0.42, top, -0.25, 1.0, C.brickD, A); k.cyl(0.1, 0.1, 0.05, 8, C.lime, 0.42, top + 0.98, -0.25);
      k.lamp(0.85, 0.5, 0.75); for (let i = 0; i < 3 + L; i++) k.box(0.2, 0.025, 0.14, i % 2 ? C.cream : C.lime, -0.88, 0.0 + i * 0.027, 0.45, U, 0.1 * i);
    } else {
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { for (let j = 0; j < n * 3; j++) k.box(0.1, 0.12, 0.1, j % 2 ? C.cream : C.stoneL, sx * (w / 2 - 0.03), 0.07 + j * fh / 3, sz * (d / 2 - 0.03)); }));
      k.facade(w, d, n, fh, 3, 0.15, 0.2, true, C.stoneL, U, 1);
      k.box(0.46, 0.46, 0.03, C.stoneD, -0.3, 0.12, d / 2 - 0.01); k.win(-0.3, 0.17, d / 2 + 0.02, 0.3, 0.2, 0, true, C.woodD);   // recessed arched bookshop window
      for (let i = 0; i < 4; i++) k.box(0.04, 0.05, 0.03, BOOKS[i], -0.4 + i * 0.07, 0.19, d / 2 + 0.05);
      k.door(0.3, d / 2, 0.22, 0.34, C.woodD, true);
      k.box(w + 0.1, 0.05, d + 0.1, C.stoneL, 0, top, 0); k.gable(w + 0.2, 0.55, d + 0.2, C.terra, 0, top + 0.05, 0);
      k.win(0, top + 0.12, (d + 0.2) / 2, 0.14, 0.14, 0, true, C.stoneL); k.chim(-0.4, top, -0.2, 0.7, C.stone, A);
      // stall
      k.box(0.4, 0.04, 0.3, C.wood, 0.95, 0.28, 0.5); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p) => k.cyl(0.015, 0.015, 0.28, 5, C.woodD, 0.95 + p[0] * 0.18, 0, 0.5 + p[1] * 0.13));
      for (let i = 0; i < 7; i++) k.box(0.04, 0.09, 0.06, BOOKS[i % 6], 0.8 + i * 0.05, 0.32, 0.58, U, 0, 0, i % 3 === 0 ? 0.2 : 0);
      for (let i = 0; i < 3 + L; i++) k.box(0.15, 0.03, 0.11, BOOKS[(i + 2) % 6], 0.98, 0.32 + i * 0.032, 0.42, U, i * 0.3);
      k.put(h.box(0.5, 0.015, 0.36, C.red), 0.95, 0.72, 0.58, 0, 0.18); [-1, 1].forEach((sx) => k.cyl(0.012, 0.012, 0.64, 4, C.woodD, 0.95 + sx * 0.22, 0.05, 0.7));
    }
    // hanging quill & book sign
    const sx = -0.72, sg = new k.THREE.Group();
    k.box(0.02, 0.02, 0.26, C.iron, sx, 0.88, d / 2 + 0.13);
    sg.add(k.put0(h.box(0.04, 0.2, 0.17, C.wood), 0, -0.12, 0), k.put0(h.box(0.05, 0.08, 0.1, C.red), 0, -0.1, 0), k.put0(h.cone(0.02, 0.12, 4, C.gold), 0, -0.2, 0));
    k.put(sg, sx, 0.88, d / 2 + 0.22); A.banners.push({ mesh: sg, phase: 0.6 });
    if (L >= 2) k.lamp(-0.95, 0.55, 0.6);
  }

  /* ───────────────────────── APOTHECARY ───────────────────────── */
  function apothecary(k, h, E, L, A) {
    const e3 = E === 3, w = 1.2, d = 0.85, n = 2, fh = e3 ? 0.55 : 0.52, top = 0.05 + n * fh, wc = e3 ? C.emerald : C.stucco;
    k.plinth(w, d); k.box(w, n * fh, d, wc, 0, 0.05, 0);
    const vial = (x, y, z, c) => { const m = k.cyl(0.018, 0.018, 0.07, 6, c, x, y, z, { emissive: c, emissiveIntensity: 0.9 }); k.ball(0.015, C.gold, x, y + 0.09, z); A.glowEmbers.push(m); };
    if (e3) {
      [1, 2].forEach((r) => k.box(w + 0.04, 0.04, d + 0.04, C.gold, 0, 0.05 + r * fh - 0.02, 0));
      [-1, 1].forEach((sx) => k.box(0.06, n * fh, 0.06, C.gold, sx * (w / 2), 0.05, d / 2));
      k.facade(w, d, 2, fh, 3, 0.15, 0.2, true, C.gold, U, 1);
      k.box(0.68, 0.36, 0.04, C.dark, -0.2, 0.1, d / 2 + 0.01); k.glow(k.box(0.6, 0.3, 0.05, C.glass, -0.2, 0.13, d / 2 + 0.01));
      [0xc43a2a, 0x3ac46a, 0xe0b82e, 0x3a8ac4, 0xc43a2a, 0x3ac46a].forEach((c, i) => { vial(-0.4 + (i % 3) * 0.2, 0.2 + (i > 2 ? 0.1 : 0.0), d / 2 + 0.06, c); });
      k.door(0.38, d / 2, 0.2, 0.34, C.gold, true);
      k.box(w + 0.1, 0.04, d + 0.1, C.gold, 0, top, 0); k.mans(w + 0.1, 0.5, d + 0.1, C.slate, 0, top + 0.04, 0);
      k.dormers(L >= 3 ? [-0.38, 0, 0.38] : [-0.28, 0.28], top + 0.2, d / 2 - 0.1, C.emerald, C.slate); k.chim(0.4, top + 0.1, -0.2, 0.5, C.brickD, A);
      k.box(0.34, 0.02, 0.02, C.gold, 0.7, 0.62, d / 2 + 0.18); k.box(0.02, 0.02, 0.2, C.iron, 0.7, 0.62, d / 2 + 0.08);   // bracket + globe lamp
      const gb = k.glow(k.ball(0.09, 0xcfffe0, 0.7, 0.72, d / 2 + 0.2)); k.cone(0.07, 0.05, 8, C.gold, 0.7, 0.8, d / 2 + 0.2); A.glowEmbers.push(gb);
      k.glow(k.box(0.05, 0.16, 0.03, 0x4fe08a, 0.0, top - 0.2, d / 2 + 0.07)); k.glow(k.box(0.16, 0.05, 0.03, 0x4fe08a, 0, top - 0.145, d / 2 + 0.07));
      k.lamp(-0.85, 0.5, 0.65);
    } else {
      k.facade(w, d, n, fh, 3, 0.15, 0.2, true, C.woodD, U, 1);
      k.box(0.5, 0.07, 0.2, C.woodD, -0.25, 0.05, d / 2 + 0.06); [-1, 1].forEach((q) => k.box(0.03, 0.34, 0.2, C.woodD, -0.25 + q * 0.235, 0.1, d / 2 + 0.06));   // arched bay with elixir vials
      k.glow(k.box(0.44, 0.3, 0.05, C.glass, -0.25, 0.12, d / 2 + 0.02)); k.glow(k.cylZ(0.22, 0.05, 10, C.glass, -0.25, 0.42, d / 2 + 0.02));
      [0.17, 0.29].forEach((y) => k.box(0.46, 0.015, 0.12, C.wood, -0.25, y, d / 2 + 0.1));
      [0xc43a2a, 0x3ac46a, 0xe0b82e, 0x8a3ac4, 0x3a8ac4].forEach((c, i) => { vial(-0.4 + i * 0.075, 0.185, d / 2 + 0.1, c); vial(-0.37 + i * 0.07, 0.305, d / 2 + 0.1, [0xe0b82e, 0xc43a2a, 0x3ac46a, 0x3a8ac4, 0x8a3ac4][i]); });
      k.box(0.46, 0.3, 0.015, C.glass, -0.25, 0.12, d / 2 + 0.17, GL); k.arcH(0.24, 0.02, C.woodD, -0.25, 0.42, d / 2 + 0.16);
      k.door(0.3, d / 2, 0.22, 0.34, C.woodD, true);
      k.box(w + 0.1, 0.05, d + 0.1, C.stoneL, 0, top, 0); k.hip(w + 0.2, d + 0.2, 0.55, C.terra, 0, top + 0.05, 0); k.chim(-0.35, top, -0.2, 0.6, C.terra, A);
      k.pot(0.62, 0.52, C.leaf); k.pot(0.78, 0.45, C.green, 0); k.pot(-0.7, 0.5, C.leaf); k.box(0.3, 0.03, 0.08, C.woodD, 0.3, 0.55, d / 2 + 0.07); k.pot(0.22, d / 2 + 0.07, C.leaf, 0.58); k.pot(0.38, d / 2 + 0.07, C.green, 0.58);
      for (let i = 0; i < 10; i++) k.ball(0.055 + (i % 3) * 0.008, i % 2 ? C.green : C.leaf, w / 2 + 0.01 + (i % 2) * 0.02, 0.15 + i * 0.09, -0.2 + (i % 4) * 0.14, U, 0.5, 1, 1);
    }
    const sg = new k.THREE.Group(); const sx = -0.72;   // hanging mortar & pestle sign
    k.box(0.02, 0.02, 0.26, C.iron, sx, 0.9, d / 2 + 0.13);
    sg.add(k.put0(h.box(0.03, 0.18, 0.17, C.woodD), 0, -0.12, 0), k.put0(h.cyl(0.055, 0.035, 0.06, 8, e3 ? C.gold : C.bronze), 0, -0.13, 0.0), k.put0(h.box(0.015, 0.12, 0.015, C.cream), 0.03, -0.08, 0));
    k.put(sg, sx, 0.9, d / 2 + 0.22); A.banners.push({ mesh: sg, phase: 1.1 });
  }

  /* ───────────────────────── GUILD BANK ───────────────────────── */
  function guild_bank(k, h, E, L, A) {
    const e3 = E === 3, w = e3 ? 1.8 : 1.7, d = e3 ? 1.15 : 1.0, fh = e3 ? 0.58 : 0.45, n = e3 ? 2 : 3, top = 0.05 + n * fh;
    k.plinth(w, d, e3 ? C.stoneL : C.stone); k.box(w, n * fh, d, e3 ? C.marble : C.stone, 0, 0.05, 0);
    if (!e3) {
      for (let i = 1; i < 12; i++) k.box(w + 0.012, 0.012, d + 0.012, C.stoneD, 0, 0.05 + i * 0.115, 0);
      k.facade(w, d, 3, fh, 5, 0.12, 0.2, true, C.stoneL, U, 1);
      k.box(w - 0.16, 0.36, 0.06, C.dark, 0, 0.05, d / 2 - 0.02); k.box(w - 0.12, 0.02, 0.24, C.stoneL, 0, 0.05, d / 2 + 0.06);   // loggia
      for (let i = 0; i < 6; i++) k.col(-0.65 + i * 0.26, d / 2 + 0.12, 0.07, 0.26, 0.035, C.stoneL, 8);
      for (let i = 0; i < 5; i++) k.arcH(0.13, 0.02, C.stoneL, -0.52 + i * 0.26, 0.33, d / 2 + 0.12);
      k.box(w - 0.1, 0.08, 0.26, C.stoneL, 0, 0.05 + fh - 0.08, d / 2 + 0.06);
      k.door(0, d / 2 + 0.01, 0.2, 0.26, C.woodD, true);
      k.box(w + 0.2, 0.08, d + 0.2, C.stoneL, 0, top, 0); k.box(w + 0.28, 0.04, d + 0.28, C.stoneD, 0, top + 0.08, 0);
      k.hip(w + 0.2, d + 0.2, 0.5, C.terra, 0, top + 0.12, 0);
      k.cylZ(0.1, 0.03, 16, C.gold, 0, 0.05 + fh * 2 + 0.25, d / 2 + 0.01); k.cylZ(0.065, 0.045, 12, 0xf0c860, 0, 0.05 + fh * 2 + 0.25, d / 2 + 0.01); k.box(0.02, 0.07, 0.05, C.gold, 0, 0.05 + fh * 2 + 0.215, d / 2 + 0.01);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { k.cone(0.03, 0.1, 6, C.gold, sx * (w / 2 + 0.08), top + 0.1, sz * (d / 2 + 0.08)); k.ball(0.04, C.gold, sx * (w / 2 + 0.08), top + 0.1, sz * (d / 2 + 0.08)); }));
      k.chim(-0.55, top + 0.1, -0.2, 0.5, C.stone, A); k.chim(0.55, top + 0.1, -0.2, 0.5, C.stone, A);
      if (L >= 2) k.lamp(0.98, 0.6, 0.55); if (L >= 3) k.lamp(-0.98, 0.6, 0.55);
    } else {
      k.facade(w, d, 2, fh, 5, 0.14, 0.24, true, C.lime, 0);
      k.box(1.3, 0.18, 0.42, C.marble, 0, 0.05, d / 2 + 0.2); k.box(1.1, 0.12, 0.12, C.marble, 0, 0.05, d / 2 + 0.47); k.box(1.0, 0.06, 0.12, C.marble, 0, 0.05, d / 2 + 0.59);
      for (let i = 0; i < 6; i++) k.col(-0.5 + i * 0.2, d / 2 + 0.2, 0.23, 0.93, 0.05, C.marble, 10);
      k.box(1.35, 0.1, 0.42, C.marble, 0, 1.16, d / 2 + 0.2); k.gable(1.45, 0.28, 0.4, C.marble, 0, 1.26, d / 2 + 0.2); k.cylZ(0.05, 0.03, 10, C.gold, 0, 1.4, d / 2 + 0.42);
      k.door(0, d / 2 + 0.01, 0.24, 0.34, C.woodD, true); k.box(w + 0.1, 0.08, d + 0.1, C.marble, 0, top, 0); k.box(w + 0.14, 0.03, d + 0.14, C.gold, 0, top + 0.08, 0);
      for (let i = 0; i < 8; i++) { k.box(0.025, 0.08, 0.025, C.marble, -0.78 + i * 0.22, top + 0.11, d / 2 + 0.03); k.box(0.025, 0.08, 0.025, C.marble, -0.78 + i * 0.22, top + 0.11, -d / 2 - 0.03); }
      k.cyl(0.36, 0.38, 0.24, 14, C.marble, 0, top + 0.11, -0.12); [0, 1, 2, 3, 4, 5].forEach((i) => k.win(0.0 + Math.sin(i * PI / 3 + 0.5) * 0.37, top + 0.2, -0.12 + Math.cos(i * PI / 3 + 0.5) * 0.37, 0.07, 0.1, i * PI / 3 + 0.5, true, C.lime));
      k.dome(0.34, C.copper, 0, top + 0.35, -0.12, 1, C.gold, 0.85); k.cyl(0.05, 0.06, 0.1, 8, C.copper, 0, top + 0.6, -0.12); k.ball(0.04, C.gold, 0, top + 0.74, -0.12);
      if (L >= 2) [-0.78, 0.78].forEach((x) => { k.cyl(0.07, 0.08, 0.12, 8, C.stoneL, x, 0.05, d / 2 + 0.55); k.ball(0.06, C.gold, x, 0.24, d / 2 + 0.55); });
      if (L >= 3) { k.lamp(-0.98, 0.7, 0.6); k.lamp(0.98, 0.7, 0.6); }
    }
  }

  /* ───────────────────────── ART ATELIER ───────────────────────── */
  function art_atelier(k, h, E, L, A) {
    const statue = (x, z, c, hh) => {
      k.box(0.2, 0.05, 0.2, C.stoneL, x, 0.05, z); k.box(0.14, hh || 0.2, 0.14, C.marble, x, 0.1, z); const y = 0.1 + (hh || 0.2);
      k.cone(0.07, 0.2, 8, c, x, y, z); k.cyl(0.035, 0.045, 0.12, 8, c, x, y + 0.15, z); k.ball(0.04, c, x, y + 0.3, z); k.box(0.015, 0.14, 0.015, c, x + 0.06, y + 0.18, z, U, 0, 0, -0.6);
    };
    if (E < 3) {
      const w = 1.0, d = 0.8, n = 2, fh = 0.5, top = 0.05 + n * fh, bx = -0.35;
      k.plinth(w, d, C.stone, bx, 0); k.box(w, n * fh, d, C.ochre, bx, 0.05, 0);
      k.facade(w, d, n, fh, 3, 0.15, 0.2, true, C.cream, U, 1); k.door(bx, d / 2, 0.22, 0.3, C.woodD, true);
      k.box(w + 0.1, 0.05, d + 0.1, C.cream, bx, top, 0); k.gable(d + 0.2, 0.5, w + 0.2, C.terra, bx, top + 0.05, 0, U, PI / 2);
      const th = Math.atan(0.5 / 0.5), len = 0.62;                    // tall sloped skylight on the front slope
      k.put(h.box(w * 0.78, 0.02, len, C.glass, GL), bx, top + 0.3, 0.27, 0, th); [-2, -1, 0, 1, 2].forEach((i) => k.put(h.box(0.02, 0.03, len, C.iron), bx + i * w * 0.19, top + 0.31, 0.27, 0, th));
      k.put(h.box(w * 0.82, 0.03, 0.03, C.iron), bx, top + 0.14, 0.4, 0, th); k.put(h.box(w * 0.82, 0.03, 0.03, C.iron), bx, top + 0.38, 0.14, 0, th);
      k.chim(bx - 0.3, top, -0.25, 0.6, C.terra, A);
      k.box(0.95, 0.02, 0.95, C.sand, 0.55, 0.0, 0.05); k.box(0.95, 0.24, 0.05, C.ochre, 0.55, 0.05, -0.42); k.box(0.05, 0.24, 0.9, C.ochre, 1.0, 0.05, 0.02);
      k.box(0.4, 0.2, 0.05, C.ochre, 0.8, 0.05, 0.5); k.box(0.2, 0.2, 0.05, C.ochre, 0.25, 0.05, 0.5);
      statue(0.6, 0.0, C.marble, 0.22);
      if (L >= 2) statue(0.85, -0.28, 0xe9e2d2, 0.12); if (L >= 3) { k.pot(0.3, 0.3, C.leaf); k.pot(0.9, 0.3, C.green); }
      k.cyl(0.01, 0.01, 0.34, 4, C.woodD, 0.25, 0.05, 0.25).rotation.z = 0.12; k.cyl(0.01, 0.01, 0.34, 4, C.woodD, 0.35, 0.05, 0.25).rotation.z = -0.12;   // easel
      k.cyl(0.01, 0.01, 0.3, 4, C.woodD, 0.3, 0.05, 0.19); k.box(0.12, 0.14, 0.015, C.cream, 0.3, 0.2, 0.25);
      [0xc43a2a, 0x2f5fb3, 0xd8a93a].forEach((c, i) => k.box(0.03, 0.03, 0.02, c, 0.265 + i * 0.035, 0.24 - (i % 2) * 0.035, 0.26)); 
    } else {
      const w = 1.9, d = 1.1, n = 2, fh = 0.56, top = 0.05 + n * fh;
      k.plinth(w, d, C.stoneL); k.box(w, n * fh, d, C.lime, 0, 0.05, 0);
      [-0.93, -0.64, -0.32, 0.32, 0.64, 0.93].forEach((x) => { k.box(0.06, n * fh - 0.1, 0.04, C.marble, x, 0.15, d / 2 + 0.02); k.box(0.08, 0.04, 0.06, C.marble, x, 0.05 + n * fh - 0.08, d / 2 + 0.02); });
      k.facade(w, d, 2, fh, 6, 0.1, 0.22, true, C.marble, U);
      k.box(0.32, 0.6, 0.05, C.dark, 0, 0.05, d / 2 + 0.0); k.cylZ(0.16, 0.05, 12, C.dark, 0, 0.65, d / 2); k.glow(k.cylZ(0.12, 0.06, 12, C.glass, 0, 0.65, d / 2)); k.cylZ(0.2, 0.03, 12, C.gold, 0, 0.65, d / 2 - 0.01);
      for (let i = 0; i < 2; i++) k.box(0.7 - i * 0.1, 0.05 * (i + 1), 0.16, C.marble, 0, 0.05, d / 2 + 0.3 - 0.14 * i);
      k.box(w + 0.1, 0.07, d + 0.1, C.marble, 0, top, 0); k.box(w + 0.14, 0.035, d + 0.14, C.gold, 0, top + 0.07, 0); k.box(w + 0.06, 0.1, d + 0.06, C.lime, 0, top + 0.105, 0);
      k.box(1.0, 0.18, 0.7, C.lime, 0, top + 0.1, 0); k.box(1.08, 0.025, 0.78, C.gold, 0, top + 0.28, 0);
      k.vault(0.4, 0.9, 0, top + 0.3, 0); for (let i = 0; i < 6; i++) k.arcH(0.4, 0.012, C.iron, 0, top + 0.3, -0.42 + i * 0.168, 0);
      k.glow(k.box(0.78, 0.015, 0.02, C.glass, 0, top + 0.3, 0.46)); k.box(0.02, 0.4, 0.02, C.iron, 0, top + 0.3, 0.47); k.arcH(0.4, 0.016, C.gold, 0, top + 0.3, 0.46); k.ball(0.04, C.gold, 0, top + 0.72, 0);
      [-0.78, 0.78].forEach((x, i) => { k.cyl(0.1, 0.12, 0.14, 8, C.stoneL, x, 0.05, d / 2 + 0.55); k.box(0.2, 0.2, 0.2, C.marble, x, 0.19, d / 2 + 0.55); statue(x, d / 2 + 0.55, i ? C.gold : C.marble, 0.2); });
      if (L >= 2) [-0.95, 0.95].forEach((x) => k.lamp(x, 0.7, 0.7)); if (L >= 3) [-0.4, 0.4].forEach((x) => k.ball(0.04, C.gold, x, top + 0.2, d / 2 + 0.05));
    }
  }

  /* ───────────────────────── BELL PALAZZO ───────────────────────── */
  function bell_palazzo(k, h, E, L, A) {
    if (E < 3) {
      const w = 1.5, d = 0.8, n = 2, fh = 0.5, top = 0.05 + n * fh, tx = 0.4, th = 1.55 + L * 0.12;
      k.plinth(w, d); k.box(w, n * fh, d, C.stone, 0, 0.05, 0); for (let i = 1; i < 9; i++) k.box(w + 0.012, 0.01, d + 0.012, C.stoneD, 0, 0.05 + i * 0.11, 0);
      k.facade(w, d, 2, fh, 4, 0.12, 0.2, true, C.stoneL, U); k.door(-0.4, d / 2, 0.22, 0.3, C.woodD, true);
      k.box(w + 0.14, 0.07, d + 0.14, C.stoneL, 0, top, 0); k.crenel(w + 0.14, d + 0.14, top + 0.07, C.stoneL); k.hip(w - 0.2, d - 0.2, 0.3, C.terra, 0, top + 0.05, 0);
      k.box(0.34, th, 0.34, C.stone, tx, 0.05, 0); for (let i = 1; i < 12; i++) if (0.05 + i * 0.11 < th) k.box(0.352, 0.01, 0.352, C.stoneD, tx, 0.05 + i * 0.11, 0);
      [0.5, 0.95].forEach((y) => { k.box(0.03, 0.14, 0.03, C.dark, tx, y, 0.18); k.box(0.03, 0.14, 0.03, C.dark, tx + 0.18, y, 0, U); });
      const gy = 0.05 + th; k.box(0.5, 0.1, 0.5, C.stoneL, tx, gy, 0); k.crenel(0.5, 0.5, gy + 0.1, C.stoneL, 0.07);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => k.box(0.04, 0.3, 0.04, C.stoneL, tx + sx * 0.12, gy + 0.1, sz * 0.12)));
      k.box(0.3, 0.03, 0.3, C.stoneL, tx, gy + 0.38, 0); k.hip(0.38, 0.38, 0.34, C.terra, tx, gy + 0.41, 0); k.cyl(0.01, 0.01, 0.16, 4, C.gold, tx, gy + 0.74, 0); k.ball(0.025, C.gold, tx, gy + 0.9, 0);
      const bell = new k.THREE.Group(); bell.add(k.put0(h.cone(0.075, 0.12, 10, C.bronze), 0, -0.1, 0), k.put0(h.sphere(0.02, 6, 5, C.bronze), 0, -0.17, 0));
      k.put(bell, tx, gy + 0.34, 0); A.banners.push({ mesh: bell, phase: 0.5 }); k.box(0.2, 0.025, 0.025, C.woodD, tx, gy + 0.34, 0);
      k.flag(tx, gy + 0.78, 0, [C.red, C.cream], A, 1.0, 0.18);
      k.box(0.34, 0.06, 0.04, C.stoneD, -0.55, top - 0.18, d / 2 + 0.01); k.cylZ(0.07, 0.03, 12, C.gold, -0.55, top - 0.28, d / 2 + 0.03);
      if (L >= 2) { k.lamp(-0.9, 0.5, 0.6); k.lamp(0.9, 0.5, 0.6); }
    } else {
      const fh = 0.5, wn = L >= 2 ? 3 : 2, W = [-0.7, 0.7];
      k.plinth(2.2, 0.85, C.stoneL); const tp = 0.05 + wn * fh, cp = 0.05 + 3 * fh;
      W.forEach((x, i) => {
        k.box(0.8, wn * fh, 0.8, C.lime, x, 0.05, 0); k.box(0.86, 0.05, 0.86, C.marble, x, tp - 0.02, 0);
        k.mans(0.84, 0.42, 0.84, C.slate, x, tp + 0.03, 0); k.dormers([x - 0.2, x + 0.2], tp + 0.2, 0.32, C.cream, C.slate); k.chim(x + (i ? 0.25 : -0.25), tp + 0.1, -0.2, 0.45, C.brick, A);
        for (let r = 0; r < wn; r++) [-0.25, 0, 0.25].forEach((dx) => k.win(x + dx, 0.05 + r * fh + 0.12, 0.4, 0.13, 0.22, 0, true, C.marble));
        k.win(x + (i ? 0.4 : -0.4), 0.2, 0.0, 0.13, 0.22, i ? PI / 2 : -PI / 2, true, C.marble);
      });
      k.box(0.85, 3 * fh, 0.95, C.lime, 0, 0.05, 0.04); k.box(0.92, 0.05, 1.02, C.marble, 0, cp - 0.02, 0.04); k.box(0.92, 0.04, 1.02, C.gold, 0, cp + 0.03, 0.04);
      for (let i = 0; i < 4; i++) k.box(0.05, 3 * fh - 0.1, 0.04, C.marble, -0.36 + i * 0.24, 0.1, 0.53);
      for (let r = 1; r < 3; r++) [-0.2, 0.2].forEach((dx) => k.win(dx, 0.05 + r * fh + 0.1, 0.52, 0.14, 0.24, 0, true, C.marble)); k.win(0, 0.05 + 2 * fh + 0.1, 0.52, 0.14, 0.24, 0, true, C.marble);
      [-0.22, 0, 0.22].forEach((dx) => k.door(dx, 0.52, 0.14, 0.28, C.woodD, true)); k.balc(0, 0.05 + 2 * fh - 0.02, 0.52, 0.7);
      for (let i = 0; i < 2; i++) k.box(0.8 - i * 0.12, 0.05 * (i + 1), 0.14, C.marble, 0, 0.05, 0.66 + 0.14 * (1 - i));
      k.mans(0.88, 0.4, 1.0, C.slate, 0, cp + 0.06, 0.04); k.dormers([-0.22, 0.22], cp + 0.22, 0.42, C.cream, C.slate);
      k.box(0.44, 0.34, 0.44, C.lime, 0, cp + 0.4, 0.04); k.box(0.5, 0.04, 0.5, C.gold, 0, cp + 0.72, 0.04);
      k.clock(0, cp + 0.58, 0.27, 0.12, A, 0, 0.35); k.clock(0, cp + 0.58, -0.19, 0.12, A, PI, 0.35); k.cone(0.34, 0.6, 4, C.gold, 0, cp + 0.76, 0.04).rotation.y = PI / 4;
      k.cyl(0.008, 0.008, 0.2, 4, C.gold, 0, cp + 1.36, 0.04); k.ball(0.03, C.gold, 0, cp + 1.58, 0.04);
      const px = -0.7, py = tp + 0.4; k.cyl(0.012, 0.016, 0.95, 5, C.iron, px, py - 0.1, -0.1); k.flag(px, py + 0.7, -0.1, [C.blue, C.marble, C.red], A, 0.2, 0.36); k.ball(0.02, C.gold, px, py + 0.86, -0.1);
      if (L >= 3) { k.lamp(-1.0, 0.65, 0.65); k.lamp(1.0, 0.65, 0.65); }
    }
  }

  /* ───────────────────────── TRAIN STATION ───────────────────────── */
  function train_station(k, h, E, L, A) {
    const hw = 2.0, hd = 0.62, hz = -0.62, fh = 0.5, top = 0.05 + 2 * fh;
    const s = k.sub(0, hz); k.plinth(hw, hd, C.stone, 0, hz); k.plinth(1.7, 1.55, C.stone, -0.15, 0.7 + 0.1);
    s.box(hw, 2 * fh, hd, C.brick, 0, 0.05, 0); s.box(hw + 0.04, 0.035, hd + 0.04, C.lime, 0, 0.05 + fh - 0.02, 0);
    for (let i = 0; i < 9; i++) s.box(0.07, 0.04, hd + 0.03, C.lime, -0.8 + i * 0.2, 0.05, 0);
    [-0.7, -0.35, 0.35, 0.7].forEach((x) => { s.win(x, 0.15, hd / 2, 0.13, 0.22, 0, true, C.lime); s.win(x, 0.05 + fh + 0.1, hd / 2, 0.13, 0.22, 0, true, C.lime); });
    s.box(0.7, 2 * fh + 0.3, hd + 0.08, C.lime, 0, 0.05, 0.04);                           // central clock pavilion
    s.cylZ(0.26, 0.06, 14, C.lime, 0, 0.45, hd / 2 + 0.06); s.glow(s.cylZ(0.2, 0.065, 14, C.glass, 0, 0.45, hd / 2 + 0.06)); s.box(0.4, 0.45, 0.065, C.glass, 0, 0.05, hd / 2 + 0.06); s.glow(s.box(0.4, 0.45, 0.066, C.glass, 0, 0.05, hd / 2 + 0.06));
    s.box(0.5, 0.025, 0.07, C.dark, 0, 0.5, hd / 2 + 0.06); s.gable(0.76, 0.32, hd + 0.1, C.slate, 0, 2 * fh + 0.35, 0.04); s.gable(0.7, 0.28, 0.05, C.lime, 0, 2 * fh + 0.35, hd / 2 + 0.1);
    s.cylZ(0.2, 0.05, 16, C.gold, 0, 0.05 + 2 * fh + 0.02 - 0.2, hd / 2 + 0.08); s.clock(0, 0.05 + 2 * fh - 0.18, hd / 2 + 0.1, 0.16, A, 0, 0.4);
    [-1, 1].forEach((sx) => { s.box(0.64, 0.04, hd + 0.08, C.lime, sx * 0.67, top - 0.02, 0); s.hip(0.64, hd + 0.08, 0.3, C.slate, sx * 0.67, top + 0.02, 0); s.box(0.5, 0.05, 0.12, C.dark, sx * 0.67, top + 0.02, hd / 2 + 0.01); });
    k.chim(-0.85, top + 0.1, hz - 0.1, 0.45, C.brickD, A);
    // arched train shed (translucent glass over iron ribs)
    const sx = -0.28, sz0 = -0.3, sl = 1.45;
    k.vault(0.6, sl, sx, 0.05, sz0 + sl / 2, C.glass); for (let i = 0; i < 6; i++) k.arcH(0.6, 0.016, C.iron, sx, 0.05, sz0 + i * sl / 5, 0);
    k.box(0.03, 0.03, sl, C.iron, sx, 0.64, sz0 + sl / 2); [-1, 1].forEach((q) => k.box(0.04, 0.05, sl, C.iron, sx + q * 0.6, 0.05, sz0 + sl / 2)); k.arcH(0.62, 0.02, C.gold, sx, 0.05, sz0 + sl, 0);
    // platform
    const px = 0.62; k.box(0.5, 0.1, 1.5, C.stoneL, px, 0.05, 0.45); k.box(0.04, 0.102, 1.5, C.gold, px - 0.23, 0.05, 0.45);
    k.lamp(px + 0.15, 0.1, 0.6); k.lamp(px + 0.15, 0.85, 0.6); k.box(0.16, 0.05, 0.3, C.woodD, px + 0.1, 0.15, 0.5); k.box(0.16, 0.1, 0.03, C.woodD, px + 0.19, 0.18, 0.5);
    k.box(0.09, 0.05, 0.09, C.bronze, px, 0.15, 0.25); k.box(0.09, 0.05, 0.09, C.blue, px - 0.05, 0.15, 0.3);
    // rails + sleepers
    [-0.1, 0.1].forEach((q) => k.box(0.014, 0.025, 1.75, C.iron, sx + q, 0.05, sz0 + 0.9)); for (let i = 0; i < 12; i++) k.box(0.3, 0.015, 0.03, C.woodD, sx, 0.05, sz0 + 0.12 + i * 0.14);
    // vintage steam locomotive (faces +Z)
    const lz = 0.45, lo = k.sub(sx, lz), wr = 0.075;
    lo.box(0.17, 0.035, 0.62, C.iron, 0, 0.1, 0); lo.cylZ(0.085, 0.44, 12, 0x2e5a3a, 0, 0.23, 0.08); lo.cylZ(0.09, 0.02, 12, C.gold, 0, 0.23, 0.3); lo.cylZ(0.09, 0.02, 12, C.gold, 0, 0.23, -0.08);
    lo.cylZ(0.088, 0.02, 12, C.red, 0, 0.23, 0.2); lo.glow(lo.ball(0.03, 0xffe2a0, 0, 0.23, 0.32));
    lo.cyl(0.025, 0.04, 0.12, 8, C.iron, 0, 0.3, 0.24); lo.cyl(0.045, 0.025, 0.03, 8, C.iron, 0, 0.42, 0.24);
    lo.ball(0.045, C.brass || C.gold, 0, 0.32, 0.08, U, 1, 0.9, 1); lo.cyl(0.012, 0.012, 0.05, 6, C.gold, 0, 0.35, 0.08);
    lo.box(0.17, 0.2, 0.18, 0x7a1f2e, 0, 0.1, -0.2); lo.box(0.2, 0.025, 0.22, C.iron, 0, 0.3, -0.2); lo.glow(lo.box(0.02, 0.07, 0.04, C.glass, 0.09, 0.2, -0.2)); lo.glow(lo.box(0.02, 0.07, 0.04, C.glass, -0.09, 0.2, -0.2));
    lo.box(0.15, 0.1, 0.2, C.dark, 0, 0.1, -0.42); for (let i = 0; i < 3; i++) lo.ball(0.025, C.dark, (i - 1) * 0.03, 0.21, -0.42);
    [-1, 1].forEach((q) => [-0.2, -0.02, 0.14, 0.3].forEach((z, i) => {
      const r = i === 0 ? 0.045 : wr * (i === 3 ? 0.7 : 1); lo.put(h.cyl(r, r, 0.02, 10, C.iron), q * 0.1, r + 0.075, z, 0, 0, PI / 2); lo.put(h.cyl(r * 0.3, r * 0.3, 0.026, 6, C.gold), q * 0.1, r + 0.075, z, 0, 0, PI / 2);
    }));
    [-1, 1].forEach((q) => lo.box(0.014, 0.014, 0.34, C.gold, q * 0.115, 0.1, 0.05));
    A.chimneys.push({ x: sx, y: 0.52, z: lz + 0.24 });
    if (L >= 2) { const tn = k.sub(sx, lz - 0.62); tn.box(0.16, 0.12, 0.32, C.dark, 0, 0.09, 0); tn.box(0.17, 0.03, 0.34, C.iron, 0, 0.21, 0); [-1, 1].forEach((q) => [-0.1, 0.1].forEach((z) => tn.put(h.cyl(0.04, 0.04, 0.02, 8, C.iron), q * 0.1, 0.09, z, 0, 0, PI / 2))); for (let i = 0; i < 5; i++) tn.ball(0.03, C.dark, (i - 2) * 0.03, 0.2, 0.05 - (i % 2) * 0.1); }
    if (L >= 3) { k.lamp(-1.0, 0.1, 0.6); k.box(0.2, 0.16, 0.12, C.wood, 0.9, 0.05, 0.9); k.box(0.2, 0.16, 0.12, C.bronze, 0.92, 0.21, 0.92); }
  }

  /* ───────────────────────── DEPARTMENT STORE ───────────────────────── */
  function department_store(k, h, E, L, A) {
    const w = 1.6, d = 1.1, n = L >= 2 ? 3 : 2, fh = 0.5, top = 0.05 + n * fh;
    k.plinth(w, d, C.stoneL); k.box(w, n * fh, d, C.lime, 0, 0.05, 0);
    for (let r = 1; r < n; r++) k.box(w + 0.05, 0.04, d + 0.05, C.marble, 0, 0.05 + r * fh - 0.02, 0);
    for (let i = 0; i < 9; i++) k.box(w + 0.01, 0.008, d + 0.01, C.sand, 0, 0.05 + i * 0.11 + 0.06, 0);
    [-1, 1].forEach((sx) => k.box(0.1, n * fh, 0.06, C.marble, sx * (w / 2), 0.05, d / 2));
    [-0.5, 0.5].forEach((x) => {                                                       // wide glowing arched display windows + awnings
      k.box(0.4, 0.3, 0.04, C.dark, x, 0.08, d / 2); k.glow(k.box(0.36, 0.26, 0.05, C.glass, x, 0.1, d / 2)); k.glow(k.cylZ(0.18, 0.05, 12, C.glass, x, 0.36, d / 2)); k.cylZ(0.21, 0.03, 12, C.gold, x, 0.36, d / 2 - 0.005);
      k.awn(x, 0.58, d / 2, 0.42, C.burg, C.gold, 0.55); for (let i = 0; i < 3; i++) k.box(0.06, 0.1, 0.05, [C.gold, C.red, C.navy][i], x - 0.1 + i * 0.1, 0.1, d / 2 - 0.03);
    });
    for (let r = 1; r < n; r++) {
      const y = 0.05 + r * fh + 0.12;
      [-0.6, -0.3, 0, 0.3, 0.6].forEach((x) => { k.win(x, y, d / 2, 0.14, 0.22, 0, r === 1, C.marble); if (r === 1) k.balc(x, y - 0.02, d / 2 + 0.01, 0.24); else k.box(0.2, 0.03, 0.05, C.marble, x, y + 0.26, d / 2 + 0.02); });
      [-1, 1].forEach((sd) => [-0.3, 0, 0.3].forEach((z) => k.win(sd * w / 2, y, z, 0.14, 0.22, sd * PI / 2, r === 1, C.marble)));
    }
    k.door(0, d / 2 + 0.02, 0.26, 0.32, C.woodD, true); k.awn(0, 0.5, d / 2, 0.32, C.gold, C.burg, 0.55);
    k.box(w + 0.1, 0.06, d + 0.1, C.marble, 0, top, 0); k.box(w + 0.14, 0.025, d + 0.14, C.gold, 0, top + 0.06, 0);
    k.mans(w + 0.1, 0.5, d + 0.1, C.slate, 0, top + 0.08, 0); k.dormers([-0.5, -0.17, 0.17], top + 0.22, d / 2 - 0.1, C.cream, C.slate);
    k.box(w + 0.02, 0.02, 0.02, C.gold, 0, top + 0.58, 0); k.chim(-0.55, top + 0.1, -0.3, 0.45, C.brick, A);
    const cx = w / 2 - 0.15, cz = d / 2 - 0.15, cy = top + 0.1;                              // corner cupola
    k.cyl(0.19, 0.21, 0.26, 12, C.lime, cx, cy, cz); k.box(0.46, 0.03, 0.46, C.gold, cx, cy + 0.26, cz);
    [0, 1, 2, 3, 4, 5].forEach((i) => k.win(cx + Math.sin(i * PI / 3) * 0.2, cy + 0.07, cz + Math.cos(i * PI / 3) * 0.2, 0.06, 0.12, i * PI / 3, true, C.gold));
    k.dome(0.2, C.slate, cx, cy + 0.29, cz, 1, C.gold, 1.25); k.cyl(0.02, 0.03, 0.1, 6, C.gold, cx, cy + 0.52, cz); k.ball(0.035, C.gold, cx, cy + 0.65, cz);
    if (L >= 3) { k.cyl(0.1, 0.11, 0.14, 10, C.lime, -cx, top + 0.1, cz); k.dome(0.1, C.slate, -cx, top + 0.24, cz, 1, C.gold, 1.2); k.ball(0.025, C.gold, -cx, top + 0.4, cz); }
    k.lamp(-0.9, 0.62, 0.65); k.lamp(0.9, 0.62, 0.65);
    [C.burg, C.gold, C.navy].forEach((c, i) => k.box(0.1, 0.16, 0.1, c, -0.7 + i * 0.12, 0.05, d / 2 + 0.3 - 0.0, U, i * 0.4));
  }

  /* ───────────────────────── BANDSTAND ───────────────────────── */
  function bandstand(k, h, E, L, A) {
    k.plinth(1.7, 1.7, C.stone); k.cyl(1.05, 1.1, 0.05, 8, C.sand, 0, 0.0, 0);
    k.cyl(0.78, 0.84, 0.1, 8, C.stoneL, 0, 0.03, 0); k.cyl(0.68, 0.72, 0.1, 8, C.stone, 0, 0.13, 0); k.cyl(0.62, 0.62, 0.03, 8, C.plank, 0, 0.23, 0);
    const ln = 2 * 0.6 * Math.sin(PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4 + PI / 8, x = Math.sin(a) * 0.6, z = Math.cos(a) * 0.6, b = a + PI / 8, bx = Math.sin(b) * 0.57, bz = Math.cos(b) * 0.57;
      k.cyl(0.022, 0.028, 0.72, 6, C.iron, x, 0.25, z); k.cyl(0.04, 0.04, 0.03, 6, C.iron, x, 0.25, z); k.ball(0.035, C.gold, x, 0.99, z);
      if (i !== 3) {                                                                   // railing (gap = steps side)
        k.box(ln, 0.02, 0.02, C.iron, bx, 0.52, bz, U, b); k.box(ln, 0.015, 0.015, C.iron, bx, 0.28, bz, U, b);
        for (let j = 0; j < 4; j++) k.box(0.012, 0.22, 0.012, C.iron, bx + Math.cos(b) * (j - 1.5) * ln * 0.25, 0.3, bz - Math.sin(b) * (j - 1.5) * ln * 0.25);
      }
      const sc = k.sub(Math.sin(b) * 0.78, Math.cos(b) * 0.78, b); sc.cylZ(0.17, 0.03, 8, C.copper, 0, 1.0, 0); sc.ball(0.035, C.gold, 0, 0.95, 0.03);   // scalloped roof edge
    }
    k.cyl(0.9, 0.92, 0.05, 8, C.copper, 0, 0.97, 0); k.cone(0.88, 0.5, 8, C.copper, 0, 1.02, 0); k.cone(0.5, 0.3, 8, 0x6fc2ae, 0, 1.38, 0);
    k.cyl(0.012, 0.012, 0.2, 5, C.gold, 0, 1.64, 0); k.ball(0.04, C.gold, 0, 1.86, 0); k.cone(0.025, 0.1, 6, C.gold, 0, 1.88, 0);
    k.cyl(0.004, 0.004, 0.2, 4, C.iron, 0, 0.8, 0); const lan = k.glow(k.ball(0.07, 0xffd88a, 0, 0.7, 0)); k.cone(0.045, 0.04, 6, C.gold, 0, 0.77, 0); A.glowEmbers.push(lan);
    for (let i = 0; i < 3 + (L >= 2 ? 2 : 0); i++) {
      const a = -0.8 + i * 0.4, x = Math.sin(a) * 0.3, z = -Math.cos(a) * 0.3;
      k.cyl(0.008, 0.012, 0.14, 4, C.iron, x, 0.26, z); k.put(h.box(0.1, 0.07, 0.01, C.cream), x, 0.42, z + 0.02, a * 0.3, -0.3);
      if (i % 2 === 0) k.cyl(0.05, 0.05, 0.05, 8, C.wood, x * 1.5, 0.26, z * 1.5 + 0.1);
    }
    k.box(0.12, 0.012, 0.1, C.gold, 0.22, 0.26, 0.1); k.box(0.1, 0.1, 0.1, C.burg, 0.0, 0.26, 0.0, U, 0.5);
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4, x = Math.sin(a) * 0.99, z = Math.cos(a) * 0.99;
      k.box(0.34, 0.07, 0.3, C.stoneD, x, 0.0, z, U, a + PI / 2); k.flowers(x, z, 0.3, 0.26, [0xe2506b, 0xf2c14e, 0xeaeaf2, 0xa86ad8, 0xff8a3d], 12 + L * 3, 0.1); k.ball(0.07, C.leaf, x, 0.1, z, U, 1.4, 0.5, 1.2);
    }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; if (L >= 2 || i % 2) k.lamp(Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.6); }
  }

  /* ───────────────────────── POST OFFICE ───────────────────────── */
  function post_office(k, h, E, L, A) {
    const w = 1.7, d = 0.9, n = 2, fh = 0.52, top = 0.05 + n * fh;
    k.plinth(w, d); k.box(w, n * fh, d, C.brick, 0, 0.05, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { for (let j = 0; j < 6; j++) k.box(0.1, 0.13, 0.1, C.lime, sx * (w / 2 - 0.03), 0.07 + j * 0.17, sz * (d / 2 - 0.03)); }));
    k.box(w + 0.04, 0.035, d + 0.04, C.lime, 0, 0.05 + fh - 0.02, 0); for (let i = 0; i < 4; i++) k.box(0.04, 0.04, d + 0.03, C.lime, -0.7 + i * 0.46, 0.05, 0, U);
    k.facade(w, d, 2, fh, 5, 0.12, 0.2, true, C.lime, 0);
    k.box(0.72, 0.06, 0.34, C.lime, 0, 0.05, d / 2 + 0.17); [-0.28, -0.1, 0.1, 0.28].forEach((x) => k.col(x, d / 2 + 0.3, 0.11, 0.36, 0.035, C.lime, 8));
    [-1, 0, 1].forEach((i) => k.arcH(0.09, 0.02, C.lime, i * 0.19, 0.47, d / 2 + 0.3)); k.box(0.72, 0.06, 0.34, C.lime, 0, 0.5, d / 2 + 0.17);
    k.door(0, d / 2 + 0.02, 0.24, 0.32, C.woodD, true); k.gable(0.78, 0.2, 0.34, C.lime, 0, 0.56, d / 2 + 0.17);
    k.cylZ(0.065, 0.03, 12, C.gold, 0, 0.7, d / 2 + 0.35); k.cylZ(0.04, 0.04, 8, 0xf0c860, 0, 0.7, d / 2 + 0.35); k.cone(0.025, 0.05, 4, C.gold, 0, 0.74, d / 2 + 0.36);
    k.box(w + 0.12, 0.06, d + 0.12, C.lime, 0, top, 0); k.box(w + 0.16, 0.025, d + 0.16, C.gold, 0, top + 0.06, 0);
    k.mans(w + 0.1, 0.5, d + 0.1, C.slate, 0, top + 0.08, 0); k.dormers(L >= 3 ? [-0.6, -0.2, 0.2, 0.6] : [-0.4, 0.0, 0.4], top + 0.22, d / 2 - 0.1, C.lime, C.slate);
    k.chim(-0.7, top + 0.1, -0.2, 0.5, C.brickD, A); k.chim(0.7, top + 0.1, -0.2, 0.5, C.brickD, A);
    const my = top + 0.55; k.cyl(0.014, 0.02, 0.7, 6, C.iron, 0, my - 0.2, -0.1);                       // telegraph mast with cross-arms
    [0.25, 0.42, 0.56].forEach((y, i) => { const a = 0.34 - i * 0.07; k.box(a * 2, 0.02, 0.02, C.iron, 0, my + y - 0.2, -0.1); [-1, 1].forEach((q) => { k.cyl(0.008, 0.012, 0.04, 5, C.cream, q * a * 0.9, my + y - 0.2 + 0.02, -0.1); k.cyl(0.002, 0.002, 0.55, 3, C.iron, q * a * 0.9, my + y - 0.17, 0.0, U).rotation.x = PI / 2; }); });
    k.box(0.3, 0.015, 0.015, C.iron, 0, my + 0.25, -0.1, U, 0, 0, 0.3); k.cone(0.02, 0.06, 4, C.gold, 0, my + 0.5, -0.1);
    const px = 0.95, pz = 0.55;                                                                       // crimson postbox
    k.cyl(0.07, 0.08, 0.3, 12, C.red, px, 0.0, pz); k.ball(0.07, C.red, px, 0.3, pz, U, 1, 0.55, 1); k.box(0.07, 0.015, 0.03, C.dark, px, 0.19, pz + 0.07); k.cyl(0.075, 0.075, 0.02, 12, C.gold, px, 0.14, pz); k.cyl(0.08, 0.08, 0.02, 12, C.dark, px, 0.0, pz);
    k.lamp(-0.95, 0.6, 0.75); if (L >= 2) { k.box(0.14, 0.12, 0.1, C.bronze, -0.75, 0.0, 0.62, U, 0.3); k.box(0.1, 0.1, 0.1, C.cream, -0.7, 0.12, 0.62, U, 0.1); } if (L >= 3) k.lamp(0.9, -0.1, 0.6);
  }

  /* ───────────────────────── FERRIS PARK ───────────────────────── */
  function ferris_park(k, h, E, L, A) {
    const R = 0.78, hy = 1.0, cols = [C.red, C.navy, C.cream, C.gold], T = k.THREE, ph = hy - 0.08, len = Math.hypot(0.55, ph);
    k.plinth(2.0, 1.4, C.stone); k.box(2.0, 0.08, 1.4, C.stoneL, 0, 0.0, 0); k.box(1.9, 0.015, 1.3, C.sand, 0, 0.08, 0); k.box(0.9, 0.06, 0.5, C.stone, 0, 0.08, 0);
    [-0.2, 0.2].forEach((z) => {                                                                      // A-frame towers
      [-1, 1].forEach((q) => { k.box(0.05, len, 0.05, C.iron, q * 0.275, (0.08 + hy) / 2 - len / 2, z, U, 0, 0, q * Math.atan(0.55 / ph)); k.box(0.12, 0.04, 0.1, C.gold, q * 0.55, 0.08, z); });
      k.box(0.84, 0.03, 0.04, C.iron, 0, 0.3, z); k.box(0.48, 0.03, 0.04, C.iron, 0, 0.6, z); k.cylZ(0.06, 0.08, 10, C.iron, 0, hy, z);
    });
    k.cylZ(0.035, 0.5, 8, C.gold, 0, hy, 0);
    const wh = new T.Group(), cabs = [], rim = (z, r, c) => wh.add(k.put0(new T.Mesh(new T.TorusGeometry(r, 0.016, 6, 40), h.mat(c)), 0, 0, z));
    rim(0.1, R, C.iron); rim(-0.1, R, C.iron); rim(0, R, C.iron); rim(0.1, R * 0.55, C.gold); rim(-0.1, R * 0.55, C.gold);
    for (let i = 0; i < 8; i++) [0.1, -0.1].forEach((z) => { const sp = k.put0(h.box(0.012, R * 2, 0.012, C.iron), 0, 0, z); sp.rotation.z = i * PI / 8; wh.add(sp); });
    const hub = k.put0(h.cyl(0.07, 0.07, 0.3, 10, C.gold), 0, 0, 0); hub.rotation.x = PI / 2; wh.add(hub);
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4, cb = new T.Group(), c = cols[i % 4], gw = h.box(0.1, 0.06, 0.14, C.glass), rf = h.cone(0.1, 0.06, 4, i % 2 ? C.gold : C.iron);
      gw.material = h.winMat(); rf.rotation.y = PI / 4;
      cb.add(k.put0(h.box(0.15, 0.12, 0.13, c), 0, -0.14, 0), k.put0(h.box(0.17, 0.02, 0.15, C.iron), 0, -0.075, 0), k.put0(rf, 0, -0.04, 0), k.put0(gw, 0, -0.13, 0), k.put0(h.cyl(0.004, 0.004, 0.09, 3, C.iron), 0, -0.02, 0));
      cb.position.set(Math.sin(a) * R, Math.cos(a) * R, 0); wh.add(cb); cabs.push(cb);
      const bulb = h.sphere(0.018, 6, 5, 0xffe2a0); bulb.material = h.winMat(); bulb.position.set(Math.sin(a + PI / 8) * R, Math.cos(a + PI / 8) * R, 0.11); wh.add(bulb);
    }
    const upd = wh.updateMatrixWorld;                                                                  // keep cabins upright while wheel turns
    wh.updateMatrixWorld = function (f) { cabs.forEach((c) => { c.rotation.z = -this.rotation.z; }); upd.call(this, f); };
    k.put(wh, 0, hy, 0); A.spinners.push({ mesh: wh, axis: 'z', speed: 0.45 });
    const kx = 0.75, kz = 0.45;                                                                        // ticket kiosk
    k.cyl(0.2, 0.2, 0.26, 8, C.cream, kx, 0.08, kz); k.glow(k.box(0.16, 0.1, 0.05, C.glass, kx, 0.17, kz + 0.19)); k.cyl(0.22, 0.22, 0.03, 8, C.gold, kx, 0.34, kz);
    for (let i = 0; i < 8; i += 2) k.box(0.07, 0.26, 0.205, C.red, kx + Math.sin(i * PI / 4) * 0.0, 0.08, kz, U, i * PI / 4);
    k.cone(0.27, 0.2, 8, C.red, kx, 0.37, kz); k.ball(0.03, C.gold, kx, 0.58, kz); k.flag(kx, 0.68, kz, [C.red, C.cream, C.navy], A, 0.9, 0.2); k.cyl(0.006, 0.006, 0.14, 3, C.gold, kx, 0.56, kz);
    k.lamp(-0.85, 0.5, 0.6); k.lamp(0.4, 0.5, 0.6); if (L >= 2) { k.lamp(-0.85, -0.5, 0.6); k.lamp(0.9, -0.2, 0.6); }
    const N = 5 + L * 2; for (let i = 0; i < N; i++) { const t = i / (N - 1); k.glow(k.ball(0.02, [0xffe2a0, 0xff9a9a, 0x9ad0ff][i % 3], -0.85 + 1.25 * t, 0.66 - 0.12 * Math.sin(t * PI), 0.5)); }
    if (L >= 3) [0, 1, 2].forEach((i) => k.box(0.12, 0.05, 0.12, [C.wood, C.bronze, C.woodD][i], -0.6 + i * 0.25, 0.08, 0.58, U, 0.2 * i));
  }

  /* ───────────────────────── export ───────────────────────── */
  const mk = (fn) => function (THREE, h, era, level, anim) {
    anim = anim || {}; ['spinners', 'banners', 'glowEmbers', 'chimneys', 'clockHands'].forEach((n) => { anim[n] = anim[n] || []; });
    const g = new THREE.Group(), k = kit(THREE, h, g);
    fn(k, h, clamp(era), clamp(level), anim);
    return g;
  };
  root.V6_BUILDING_BUILDERS_C = {
    harbor: mk(harbor), printing_press: mk(printing_press), apothecary: mk(apothecary), guild_bank: mk(guild_bank),
    art_atelier: mk(art_atelier), bell_palazzo: mk(bell_palazzo), train_station: mk(train_station),
    department_store: mk(department_store), bandstand: mk(bandstand), post_office: mk(post_office), ferris_park: mk(ferris_park)
  };
})(typeof window !== 'undefined' ? window : globalThis);
