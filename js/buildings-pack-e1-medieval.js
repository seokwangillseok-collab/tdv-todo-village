/* TDV — To Do Village
 * Era-1 European craft pack: 16 builders.
 * window.V6_BUILDERS_E1[type] = function (THREE, h, era, level, anim) -> THREE.Group
 * Era 1 timber/thatch, era 2 stucco/terracotta, era 3 brick/limestone/mansard.
 * Plinths reach y = -0.25. Fisherman local +Z faces the water.
 */
(function (root) {
  'use strict';
  var PI = Math.PI;
  var IRON = { metalness: 0.62, roughness: 0.36 };
  var EMBER = { emissive: 0xff5a18, emissiveIntensity: 1.15, roughness: 0.42 };
  var PLAIN = { texRole: 'none' };
  var WATER = { transparent: true, opacity: 0.72, roughness: 0.1, metalness: 0.12 };
  var WAX = { emissive: 0xffc14a, emissiveIntensity: 0.45, roughness: 0.5 };

  function pal(E) {
    if (E === 1) {
      return {
        wall: 0xd2b48c, wallTex: 'wall_medieval', roof: 0xd4b15e, timber: 0x5c3a22, oak: 0xa56b3c,
        door: 0x4a301c, stone: 0x8e887c, cap: 0xb7b0a2, stoneTex: 'wall_renaissance',
        shutter: 0x6e3b2a, brick: 0x8d4532, flower: 0xd95848, awning: 0xb5523a, moss: 0x4e8a46
      };
    }
    if (E === 2) {
      return {
        wall: 0xf3e6cc, wallTex: 'wall_renaissance', roof: 0xc45c3e, timber: 0x6b4630, oak: 0xb07d48,
        door: 0x5a3824, stone: 0xc9c0ae, cap: 0xe4dcc8, stoneTex: 'wall_renaissance',
        shutter: 0x2c6a48, brick: 0xa24b38, flower: 0xe05868, awning: 0xc45c3e, moss: 0x5a9a50
      };
    }
    return {
      wall: 0xe6ded0, wallTex: 'wall_haussmann', roof: 0x3e4c5c, timber: 0x4a3424, oak: 0x8a623c,
      door: 0x3a2c24, stone: 0xd5cfc2, cap: 0xeee8dc, stoneTex: 'wall_haussmann',
      shutter: 0x1e3a5c, brick: 0x8c4034, flower: 0xd94858, awning: 0x3e4c5c, moss: 0x3f7844
    };
  }

  function kit(THREE, h, era, level, anim) {
    anim = anim || {};
    if (!anim.chimneys) anim.chimneys = [];
    if (!anim.banners) anim.banners = [];
    if (!anim.glowEmbers) anim.glowEmbers = [];
    if (!anim.spinners) anim.spinners = [];
    var G = new THREE.Group();
    var E = era >= 3 ? 3 : era >= 2 ? 2 : 1;
    var L = level >= 3 ? 3 : level >= 2 ? 2 : 1;
    var P = pal(E);
    var roofOpt = E === 1
      ? { flatShading: true, texRole: '' }
      : { flatShading: true, texRole: E === 3 ? 'roof_mansard' : 'roof_terracotta' };

    function put(m, x, y, z, ry) {
      m.position.set(x, y, z);
      if (ry) m.rotation.y = ry;
      G.add(m);
      return m;
    }
    function bx(w, hh, d, c, x, y, z, o) { return put(h.box(w, hh, d, c, o), x, y + hh * 0.5, z); }
    function cy(rt, rb, hh, s, c, x, y, z, o) { return put(h.cyl(rt, rb, hh, s, c, o), x, y + hh * 0.5, z); }
    function cn(r, hh, s, c, x, y, z, o) { return put(h.cone(r, hh, s, c, o), x, y + hh * 0.5, z); }
    function sp(r, c, x, y, z, o) { return put(h.sphere(r, 8, 6, c, o), x, y, z); }
    function roofMesh(w, hh, d) {
      if (E === 3) return h.mansardRoof(w, hh, d, P.roof, roofOpt);
      return h.gableRoof(w, hh, d, P.roof, roofOpt);
    }
    function roof(w, hh, d, x, y, z, alongX) {
      var m = alongX && E !== 3 ? h.gableRoof(d, hh, w, P.roof, roofOpt) : roofMesh(w, hh, d);
      put(m, x, y, z, alongX && E !== 3 ? PI / 2 : 0);
      return m;
    }
    function plinth(w, d, x, z) {
      x = x || 0; z = z || 0;
      bx(w, 0.32, d, P.stone, x, -0.25, z, { texRole: P.stoneTex });
      bx(w + 0.08, 0.05, d + 0.08, P.cap, x, 0.05, z, { texRole: P.stoneTex });
    }
    function ember(m) { anim.glowEmbers.push(m); return m; }
    function win(x, y, z, ry, flower) {
      h.addWindow(G, x, y, z, ry || 0, 0.22, 0.28, P.shutter, flower ? P.flower : null);
    }
    function smoke(x, y, z, hh) { h.addChimney(G, x, y, z, hh || 0.6, P.brick, anim); }
    function flag(x, y, z, c, ph, flip) {
      cy(0.015, 0.018, 0.66, 5, 0x2c3036, x, y, z, IRON);
      var m = bx(0.3, 0.18, 0.015, c, x + (flip ? -0.16 : 0.16), y + 0.5, z, PLAIN);
      anim.banners.push({ mesh: m, phase: ph || 0 });
      return m;
    }
    function shell(w, hh, d, yBase, o) {
      o = o || {};
      var wallC = o.wall || P.wall;
      var tex = o.tex || P.wallTex;
      bx(w, hh, d, wallC, 0, yBase, 0, { texRole: tex });
      if (E === 1 && !o.plain) h.addHalfTimber(G, w, hh, d, yBase, P.timber);
      if (E === 2) {
        var cs = [[-1, -1], [1, -1], [-1, 1], [1, 1]], qi;
        for (qi = 0; qi < 4; qi++) {
          bx(0.08, hh, 0.08, P.stone, cs[qi][0] * (w * 0.5 - 0.02), yBase, cs[qi][1] * (d * 0.5 - 0.02), { texRole: P.stoneTex });
        }
      }
      if (E === 3) bx(w + 0.08, 0.07, d + 0.08, P.cap, 0, yBase + hh - 0.07, 0, { texRole: P.stoneTex });
      var rh = o.rh || (E === 3 ? 0.5 : 0.58 + (L - 1) * 0.05);
      roof(w + 0.22, rh, d + 0.18, 0, yBase + hh, 0, !!o.alongX);
      var fz = d * 0.5 + 0.03;
      var wy = yBase + Math.min(hh * 0.62, hh - 0.2);
      if (!o.noDoor) {
        bx(0.32, 0.56, 0.05, P.door, o.dx || 0, yBase, fz);
        bx(0.04, 0.04, 0.03, 0xd4a43a, (o.dx || 0) + 0.1, yBase + 0.28, fz + 0.03, { metalness: 0.45, roughness: 0.35 });
      }
      if (!o.noWin) {
        win(w * 0.24, wy, fz, 0, E >= 2);
        if (L >= 2) win(-w * 0.24, wy, -d * 0.5 - 0.03, PI, L >= 3);
        if (L >= 3) win(w * 0.5 + 0.03, wy, 0, -PI / 2, false);
      }
      if (L >= 3 && !o.noDormer) h.addDormer(G, w * 0.28, yBase + hh + rh * 0.3, 0, -PI / 2, wallC, P.roof);
      return { w: w, hh: hh, d: d, y: yBase, top: yBase + hh, rh: rh, fz: fz };
    }
    return {
      g: G, E: E, L: L, P: P, h: h, anim: anim, THREE: THREE,
      put: put, bx: bx, cy: cy, cn: cn, sp: sp, roof: roof, plinth: plinth,
      ember: ember, win: win, smoke: smoke, flag: flag, shell: shell
    };
  }

  function barrel(k, x, y, z, lie) {
    var s = new k.THREE.Group();
    var body = k.h.cyl(0.145, 0.145, 0.3, 10, k.P.oak);
    body.position.y = 0.15; s.add(body);
    var a = k.h.cyl(0.156, 0.156, 0.018, 10, 0x2e3238, IRON);
    a.position.y = 0.08; s.add(a);
    var b = k.h.cyl(0.156, 0.156, 0.018, 10, 0x2e3238, IRON);
    b.position.y = 0.22; s.add(b);
    if (lie) s.position.set(x + 0.15, (y || 0) + 0.15, z), s.rotation.z = PI / 2;
    else s.position.set(x, y || 0, z);
    k.g.add(s);
    return s;
  }

  function sack(k, x, y, z, c) {
    var m = k.sp(0.11, c || 0xe2d2ae, x, y + 0.1, z, PLAIN);
    m.scale.set(0.82, 1.2, 0.7);
    k.bx(0.035, 0.04, 0.035, 0x6a4428, x, y + 0.2, z);
    return m;
  }

  function tree(k, x, z, s) {
    s = s || 1;
    k.cy(0.045 * s, 0.07 * s, 0.36 * s, 6, 0x5c3a22, x, 0, z);
    k.sp(0.26 * s, 0x3d8a3e, x, 0.46 * s, z, PLAIN);
    k.sp(0.18 * s, 0x4e9a48, x + 0.1 * s, 0.6 * s, z + 0.04 * s, PLAIN);
    var pts = [[0.08, 0.52, 0.12], [-0.1, 0.48, 0.06], [0.02, 0.66, -0.08], [0.14, 0.4, -0.02]];
    var n = k.L >= 2 ? 4 : 3, i;
    for (i = 0; i < n; i++) k.sp(0.032 * s, 0xc4382c, x + pts[i][0] * s, pts[i][1] * s, z + pts[i][2] * s, PLAIN);
  }

  function blooms(k, x, z, n) {
    var cols = [0xe05868, 0xf2c94c, 0x7b5cff, 0xff8a3a, 0xf7f7f7, 0x3a8ae0], i;
    for (i = 0; i < n; i++) {
      var fx = x + (i % 5) * 0.13;
      var fz = z + Math.floor(i / 5) * 0.13;
      k.cy(0.008, 0.01, 0.07, 4, 0x3d7a38, fx, 0, fz);
      k.sp(0.028, cols[i % 6], fx, 0.08, fz, PLAIN);
    }
  }

  function hut(k, x, z, w, hh, d) {
    var s = new k.THREE.Group();
    s.position.set(x, 0, z);
    var body = k.h.box(w, hh, d, k.P.wall, { texRole: k.P.wallTex });
    body.position.y = hh * 0.5; s.add(body);
    if (k.E === 1) k.h.addHalfTimber(s, w, hh, d, 0, k.P.timber);
    var rf = k.E === 3
      ? k.h.mansardRoof(w + 0.14, 0.38, d + 0.12, k.P.roof, { flatShading: true, texRole: 'roof_mansard' })
      : k.h.gableRoof(w + 0.14, 0.4, d + 0.12, k.P.roof, k.E === 1 ? { flatShading: true, texRole: '' } : { flatShading: true, texRole: 'roof_terracotta' });
    rf.position.y = hh; s.add(rf);
    var door = k.h.box(0.24, 0.42, 0.04, k.P.door);
    door.position.set(0, 0.21, d * 0.5 + 0.02); s.add(door);
    k.g.add(s);
    return s;
  }

  function vase(k, x, z, c, s) {
    s = s || 1;
    var body = k.sp(0.07 * s, c, x, 0.08 * s, z, PLAIN);
    body.scale.y = 1.25;
    k.cy(0.025 * s, 0.04 * s, 0.07 * s, 6, c, x, 0.13 * s, z, PLAIN);
  }

  function candle(k, x, y, z, hh) {
    hh = hh || 0.16;
    k.cy(0.022, 0.028, hh, 6, 0xfff6e8, x, y, z, PLAIN);
    k.ember(k.sp(0.018, 0xffc14a, x, y + hh + 0.02, z, EMBER));
  }

  function horse(k, x, z, ry, white) {
    var s = new k.THREE.Group();
    var body = white ? 0xf7f4ee : 0x6b4429;
    var dark = white ? 0xc8beb0 : 0x3a2818;
    function part(w, hh, d, c, px, py, pz) {
      var m = k.h.box(w, hh, d, c, PLAIN);
      m.position.set(px, py, pz); s.add(m); return m;
    }
    part(0.16, 0.15, 0.34, body, 0, 0.28, 0);
    part(0.1, 0.13, 0.12, body, 0, 0.4, 0.2);
    part(0.07, 0.07, 0.09, body, 0, 0.36, 0.28);
    part(0.025, 0.055, 0.04, dark, 0.028, 0.48, 0.18);
    part(0.025, 0.055, 0.04, dark, -0.028, 0.48, 0.18);
    part(0.035, 0.1, 0.1, white ? 0xe8e0d4 : 0x2a1c12, 0, 0.4, 0.12);
    part(0.04, 0.1, 0.04, dark, 0, 0.32, -0.18);
    part(0.17, 0.035, 0.14, white ? 0x2c4a7a : 0x8a3030, 0, 0.36, -0.02);
    var legs = [[-0.05, 0.1], [0.05, 0.1], [-0.05, -0.08], [0.05, -0.08]], i;
    for (i = 0; i < 4; i++) part(0.035, 0.2, 0.04, dark, legs[i][0], 0.1, legs[i][1]);
    part(0.018, 0.018, 0.018, 0x1a1a1a, 0.045, 0.42, 0.25);
    s.position.set(x, 0, z);
    s.rotation.y = ry || 0;
    k.g.add(s);
  }

  function boat(k, x, z, ry) {
    var s = new k.THREE.Group();
    var hull = k.h.box(0.26, 0.1, 0.58, 0x6d4a2c);
    hull.position.y = 0.05; s.add(hull);
    var bow = k.h.cone(0.13, 0.2, 4, 0x6d4a2c);
    bow.rotation.x = -PI / 2; bow.position.set(0, 0.05, 0.36); s.add(bow);
    var gunL = k.h.box(0.03, 0.06, 0.5, 0x8a5a32);
    gunL.position.set(-0.13, 0.1, -0.02); s.add(gunL);
    var gunR = k.h.box(0.03, 0.06, 0.5, 0x8a5a32);
    gunR.position.set(0.13, 0.1, -0.02); s.add(gunR);
    var seat = k.h.box(0.2, 0.025, 0.08, 0xc4a574);
    seat.position.set(0, 0.11, 0); s.add(seat);
    var oar = k.h.box(0.025, 0.018, 0.42, 0x8a6840);
    oar.position.set(0.16, 0.13, 0.02); oar.rotation.y = 0.45; s.add(oar);
    s.position.set(x, -0.1, z);
    s.rotation.y = ry || 0.35;
    k.g.add(s);
  }

  function vane(k, x, y, z) {
    var s = new k.THREE.Group();
    var pole = k.h.cyl(0.012, 0.015, 0.34, 5, 0x2c3036, IRON);
    pole.position.y = 0.17; s.add(pole);
    var arrow = k.h.box(0.26, 0.02, 0.05, 0xc9a24a);
    arrow.position.y = 0.34; s.add(arrow);
    var tail = k.h.box(0.06, 0.08, 0.015, 0x8a2430, PLAIN);
    tail.position.set(-0.12, 0.34, 0); s.add(tail);
    s.position.set(x, y, z);
    k.g.add(s);
    k.anim.spinners.push({ mesh: s, axis: 'y', speed: 0.4 });
  }

  function tripod(k, x, z, hh) {
    var s = new k.THREE.Group(), i;
    s.position.set(x, 0, z);
    for (i = 0; i < 3; i++) {
      var a = i * PI * 2 / 3;
      var p = k.h.box(0.045, hh, 0.045, k.P.oak);
      p.position.set(Math.sin(a) * 0.05, hh * 0.5, Math.cos(a) * 0.05);
      p.rotation.z = Math.sin(a) * 0.28;
      p.rotation.x = Math.cos(a) * 0.28;
      s.add(p);
    }
    var rope = k.h.cyl(0.01, 0.01, 0.42, 4, 0xc2b48a, PLAIN);
    rope.position.y = hh * 0.58; s.add(rope);
    var blk = k.h.box(0.14, 0.1, 0.12, k.P.stone, { texRole: k.P.stoneTex });
    blk.position.y = hh * 0.38; s.add(blk);
    k.g.add(s);
  }

  function disc(k, r, c, x, y, z) {
    var m = k.h.cyl(r, r, 0.025, 16, c, PLAIN);
    m.rotation.x = PI / 2;
    m.position.set(x, y, z);
    k.g.add(m);
    return m;
  }

  /* ------------------------------ 1 cooper ------------------------------ */
  function cooper(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.96 + (k.L - 1) * 0.14;
    k.plinth(1.95, 1.55);
    var s = k.shell(1.28, hh, 1.02, 0, { dx: -0.28 });
    var aw = k.bx(1.15, 0.03, 0.5, k.P.awning, -0.05, hh * 0.78, s.fz + 0.12);
    aw.rotation.x = 0.45;
    k.cy(0.02, 0.02, hh * 0.72, 5, k.P.timber, -0.55, 0, s.fz + 0.32);
    k.cy(0.02, 0.02, hh * 0.72, 5, k.P.timber, 0.42, 0, s.fz + 0.32);
    barrel(k, 0.92, 0, 0.15);
    barrel(k, 0.92, 0, -0.2);
    barrel(k, 0.62, 0, 0.42, true);
    if (k.L >= 2) { barrel(k, 0.92, 0.3, -0.02); barrel(k, 1.12, 0, 0.42); }
    if (k.L >= 3) { barrel(k, 1.12, 0.3, 0.15); k.smoke(0.28, s.top + s.rh * 0.4, -0.15, 0.5); }
    k.bx(0.06, 0.78, 0.06, k.P.oak, -1.02, 0, 0.15);
    k.bx(0.06, 0.78, 0.06, k.P.oak, -0.62, 0, 0.15);
    k.bx(0.48, 0.04, 0.05, k.P.oak, -0.82, 0.78, 0.15);
    var hoops = 3 + (k.L >= 2 ? 1 : 0), i;
    for (i = 0; i < hoops; i++) {
      var hoop = k.cy(0.1, 0.1, 0.016, 12, 0x3a3e44, -0.96 + i * 0.12, 0.58, 0.24, IRON);
      hoop.rotation.x = PI / 2;
    }
    k.bx(0.55, 0.05, 0.28, k.P.oak, -0.15, 0.42, -0.72);
    k.bx(0.06, 0.42, 0.22, k.P.timber, -0.36, 0, -0.72);
    k.bx(0.06, 0.42, 0.22, k.P.timber, 0.06, 0, -0.72);
    k.bx(0.04, 0.16, 0.04, k.P.oak, -0.05, 0.47, -0.72);
    return k.g;
  }

  /* ------------------------------ 2 tannery ----------------------------- */
  function tannery(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.9 + (k.L - 1) * 0.12;
    var wall = k.E === 3 ? 0xa34e3a : k.P.stone;
    var tex = k.E === 3 ? 'wall_brick' : k.P.stoneTex;
    k.plinth(2.15, 1.75);
    var s = k.shell(1.2, hh, 0.95, 0, { wall: wall, tex: tex, plain: true, dx: 0.22, rh: k.E === 3 ? 0.46 : 0.5 });
    var vats = [[-0.85, 0.55], [-0.35, 0.72], [0.15, 0.55]], vi;
    for (vi = 0; vi < (k.L >= 2 ? 3 : 2); vi++) {
      var vx = vats[vi][0], vz = vats[vi][1];
      k.cy(0.24, 0.28, 0.22, 12, 0x6a645c, vx, -0.04, vz, { texRole: k.P.stoneTex });
      k.cy(0.2, 0.2, 0.06, 12, vi === 1 ? 0x6a3a28 : 0x4a3428, vx, 0.08, vz, { transparent: true, opacity: 0.82, roughness: 0.15 });
      k.cy(0.28, 0.28, 0.045, 12, k.P.cap, vx, 0.12, vz, { texRole: k.P.stoneTex });
    }
    function frame(x, z, ry) {
      var g = new k.THREE.Group();
      g.position.set(x, 0, z); g.rotation.y = ry || 0;
      var p1 = k.h.box(0.04, 0.7, 0.04, k.P.oak); p1.position.set(-0.18, 0.35, 0); g.add(p1);
      var p2 = k.h.box(0.04, 0.7, 0.04, k.P.oak); p2.position.set(0.18, 0.35, 0); g.add(p2);
      var bar = k.h.box(0.4, 0.04, 0.04, k.P.oak); bar.position.set(0, 0.68, 0); g.add(bar);
      var hide = k.h.box(0.3, 0.42, 0.02, 0x8a5a32, PLAIN); hide.position.set(0, 0.4, 0.02); g.add(hide);
      k.g.add(g);
    }
    frame(-1.05, -0.15, 0.4);
    frame(1.0, 0.05, -0.5);
    if (k.L >= 3) { frame(1.05, -0.45, -0.2); hut(k, -0.95, -0.65, 0.55, 0.6, 0.45); }
    k.bx(0.16, 0.12, 0.16, 0xd8d2c4, 0.7, 0, 0.7, PLAIN);
    if (k.L >= 2) k.smoke(-0.35, s.top + s.rh * 0.35, -0.2, 0.48);
    return k.g;
  }

  /* ------------------------------ 3 pottery ----------------------------- */
  function pottery(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    k.plinth(2.05, 1.65);
    var clay = k.E === 3 ? 0xa34e3a : 0xc47a52;
    var tex = k.E === 3 ? 'wall_brick' : 'wall_brick';
    k.cy(0.5, 0.58, 0.72, 12, clay, -0.35, 0, 0.05, { texRole: tex });
    var dome = k.sp(0.48, clay, -0.35, 0.62, 0.05, { texRole: tex });
    dome.scale.y = 0.7;
    k.cy(0.1, 0.13, 0.28, 8, k.P.brick, -0.35, 0.95, 0.05, { texRole: 'wall_brick' });
    k.anim.chimneys.push({ x: -0.35, y: 1.32, z: 0.05 });
    var mouth = k.bx(0.24, 0.3, 0.06, 0x2a1812, -0.35, 0.16, 0.6);
    k.ember(k.bx(0.16, 0.2, 0.04, 0xff5a18, -0.35, 0.18, 0.64, EMBER));
    k.bx(0.28, 0.06, 0.08, 0x4a3024, -0.35, 0.34, 0.58);
    if (k.L >= 2) k.ember(k.sp(0.05, 0xffb020, -0.35, 0.22, 0.68, EMBER));
    hut(k, 0.78, -0.35, 0.7, 0.72 + (k.L - 1) * 0.08, 0.6);
    var cols = [0xc45c3e, 0xd8a05a, 0x8a4030, 0xe6d2b0, 0xa34e3a], n = 3 + k.L, i;
    for (i = 0; i < n; i++) vase(k, 0.35 + (i % 4) * 0.22, 0.55 + Math.floor(i / 4) * 0.28, cols[i % 5], 0.85 + (i % 2) * 0.25);
    k.cy(0.16, 0.16, 0.06, 10, k.P.oak, 0.25, 0.4, -0.15);
    k.cy(0.05, 0.05, 0.4, 6, k.P.timber, 0.25, 0, -0.15);
    k.bx(0.22, 0.04, 0.22, 0xc47a52, 0.25, 0.46, -0.15, PLAIN);
    if (k.L >= 3) {
      k.cy(0.32, 0.36, 0.4, 10, clay, -0.85, 0, -0.55, { texRole: tex });
      k.sp(0.3, clay, -0.85, 0.38, -0.55, { texRole: tex }).scale.y = 0.65;
    }
    return k.g;
  }

  /* ------------------------------ 4 apiary ------------------------------ */
  function apiary(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.78 + (k.L - 1) * 0.1;
    k.plinth(2.2, 1.85);
    k.cy(1.05, 1.12, 0.04, 10, 0x6aaa52, 0.05, 0.07, 0.2, PLAIN);
    var s = k.shell(1.05, hh, 0.82, 0, { dx: -0.22, rh: k.E === 3 ? 0.4 : 0.48, noDormer: k.L < 3 });
    var n = k.L >= 2 ? 6 : 5, i;
    for (i = 0; i < n; i++) {
      var hx = -0.95 + i * 0.34;
      var hz = 0.78;
      if (k.E === 1) {
        k.cy(0.15, 0.17, 0.07, 8, 0xc4a46a, hx, 0.08, hz, PLAIN);
        k.cn(0.17, 0.32, 8, 0xe6c86a, hx, 0.14, hz, PLAIN);
        k.bx(0.06, 0.07, 0.015, 0x4a3018, hx, 0.2, hz + 0.14);
      } else {
        var hive = k.E === 3 ? 0xf4f1ea : 0xd7b07a;
        k.bx(0.26, 0.22, 0.28, hive, hx, 0.08, hz, PLAIN);
        k.bx(0.3, 0.035, 0.32, k.P.roof, hx, 0.3, hz, k.E === 3 ? { texRole: 'roof_mansard' } : PLAIN);
        k.bx(0.08, 0.06, 0.015, 0x4a3018, hx, 0.16, hz + 0.15);
      }
    }
    blooms(k, -0.85, -0.85, 8 + k.L * 2);
    if (k.L >= 2) {
      k.sp(0.02, 0xf2c94c, 0.2, 0.48, 0.95, PLAIN);
      k.sp(0.015, 0x222222, 0.22, 0.49, 0.96, PLAIN);
      k.sp(0.02, 0xf2c94c, -0.4, 0.55, 0.7, PLAIN);
    }
    k.cy(0.08, 0.07, 0.1, 8, 0xe6c86a, 0.7, 0.08, -0.55, PLAIN);
    k.sp(0.06, 0xe6c86a, 0.7, 0.16, -0.55, PLAIN);
    if (k.L >= 3) k.smoke(0.25, s.top + s.rh * 0.3, -0.15, 0.4);
    return k.g;
  }

  /* ------------------------------ 5 orchard ----------------------------- */
  function orchard(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var W = 2.35, D = 2.0, t = 0.1, wh = 0.32;
    k.bx(W, wh + 0.25, t, k.P.stone, 0, -0.25, -D / 2, { texRole: k.P.stoneTex });
    k.bx(t, wh + 0.25, D, k.P.stone, -W / 2, -0.25, 0, { texRole: k.P.stoneTex });
    k.bx(t, wh + 0.25, D, k.P.stone, W / 2, -0.25, 0, { texRole: k.P.stoneTex });
    k.bx(W * 0.32, wh + 0.25, t, k.P.stone, -W * 0.32, -0.25, D / 2, { texRole: k.P.stoneTex });
    k.bx(W * 0.32, wh + 0.25, t, k.P.stone, W * 0.32, -0.25, D / 2, { texRole: k.P.stoneTex });
    k.cy(0.9, 0.95, 0.04, 10, 0x6aaa52, 0, 0.08, 0.05, PLAIN);
    k.plinth(0.85, 0.7, 0.7, -0.55);
    hut(k, 0.7, -0.55, 0.62, 0.7 + (k.L === 3 ? 0.12 : 0), 0.5);
    var spots = [[-0.7, -0.3], [-0.15, -0.05], [0.25, 0.35], [-0.55, 0.45], [0.15, 0.7]];
    var count = k.L >= 2 ? 5 : 4, i;
    for (i = 0; i < count; i++) tree(k, spots[i][0], spots[i][1], 0.82);
    k.cy(0.1, 0.08, 0.1, 8, 0xc4a05a, -0.15, 0.08, 0.78, PLAIN);
    k.sp(0.035, 0xc4382c, -0.15, 0.18, 0.78, PLAIN);
    k.sp(0.03, 0xd44838, -0.1, 0.19, 0.8, PLAIN);
    barrel(k, 0.35, 0, 0.72);
    if (k.L >= 3) {
      k.cy(0.1, 0.08, 0.1, 8, 0xc4a05a, 0.15, 0.08, 0.85, PLAIN);
      k.sp(0.035, 0xc4382c, 0.15, 0.18, 0.85, PLAIN);
      k.bx(0.35, 0.28, 0.28, k.P.oak, 0.72, 0.7, -0.35);
    }
    return k.g;
  }

  /* ------------------------------ 6 butcher ----------------------------- */
  function butcher(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.98 + (k.L - 1) * 0.14;
    k.plinth(2.05, 1.6);
    var s = k.shell(1.25, hh, 1.0, 0, { dx: -0.22 });
    var aw = k.bx(1.05, 0.03, 0.46, k.E === 1 ? 0xf2f2f2 : k.P.awning, 0, hh * 0.8, s.fz + 0.1, PLAIN);
    aw.rotation.x = 0.42;
    k.bx(0.7, 0.5, 0.28, k.P.oak, 0.15, 0.05, s.fz + 0.22);
    k.bx(0.76, 0.05, 0.34, k.P.cap, 0.15, 0.55, s.fz + 0.24, { texRole: k.P.stoneTex });
    k.bx(0.14, 0.06, 0.16, 0xa33a38, 0.0, 0.6, s.fz + 0.26, PLAIN);
    k.bx(0.1, 0.05, 0.12, 0xead8c8, 0.22, 0.6, s.fz + 0.28, PLAIN);
    k.bx(0.015, 0.2, 0.015, 0x2c3036, -0.25, hh * 0.55, s.fz + 0.08, IRON);
    k.sp(0.055, 0x8a3030, -0.25, hh * 0.48, s.fz + 0.08, PLAIN).scale.set(0.7, 1.15, 0.5);
    if (k.L >= 2) {
      k.bx(0.015, 0.18, 0.015, 0x2c3036, 0.05, hh * 0.55, s.fz + 0.08, IRON);
      k.sp(0.05, 0xc45a58, 0.05, hh * 0.5, s.fz + 0.08, PLAIN);
    }
    var sx = 0.95, sz = -0.35;
    k.bx(0.62, 0.7, 0.62, k.E === 1 ? k.P.stone : k.P.brick, sx, 0, sz, { texRole: k.E === 3 ? 'wall_brick' : k.P.stoneTex });
    k.roof(0.78, 0.36, 0.78, sx, 0.7, sz, false);
    k.smoke(sx, 0.78, sz - 0.05, 0.62);
    k.bx(0.2, 0.36, 0.04, k.P.door, sx, 0, sz + 0.32);
    k.ember(k.bx(0.1, 0.08, 0.03, 0xff6a22, sx, 0.48, sz + 0.33, EMBER));
    if (k.L >= 3) hut(k, -0.95, -0.4, 0.5, 0.62, 0.45);
    return k.g;
  }

  /* ------------------------------ 7 chandler ---------------------------- */
  function chandler(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 1.0 + (k.L - 1) * 0.12;
    k.plinth(1.7, 1.45);
    var s = k.shell(1.22, hh, 0.98, 0, { dx: -0.34, noWin: true });
    var pane = k.bx(0.5, 0.38, 0.045, 0xffe2b0, 0.22, 0.62, s.fz);
    pane.material = k.h.winMat();
    k.bx(0.56, 0.05, 0.06, k.P.timber, 0.22, 0.4, s.fz + 0.01);
    k.win(-0.34, hh * 0.72, -s.d * 0.5 - 0.03, PI, k.E >= 2);
    if (k.L >= 2) k.win(0.22, hh * 0.78, s.fz, 0, true);
    k.bx(0.48, 0.2, 0.3, 0x6a4428, 0.55, 0, s.fz + 0.28);
    var wax = k.bx(0.38, 0.05, 0.22, 0xffe08a, 0.55, 0.18, s.fz + 0.28, WAX);
    k.ember(wax);
    k.cy(0.012, 0.012, 0.36, 4, k.P.timber, 0.55, 0.2, s.fz + 0.28);
    var candles = 3 + k.L, i;
    for (i = 0; i < candles; i++) candle(k, -0.55 + i * 0.16, 0.08, -0.7, 0.12 + (i % 3) * 0.05);
    var sign = new k.THREE.Group();
    sign.position.set(0.72, 0.95, s.fz + 0.05);
    var board = k.h.box(0.18, 0.32, 0.025, 0xf3ecdf, PLAIN);
    board.position.y = -0.12; sign.add(board);
    var stick = k.h.cyl(0.025, 0.03, 0.14, 6, 0xfff6e8, PLAIN);
    stick.position.y = -0.12; sign.add(stick);
    var flame = k.h.sphere(0.025, 6, 5, 0xffc14a, EMBER);
    flame.position.y = -0.02; sign.add(flame);
    k.ember(flame);
    k.g.add(sign);
    k.anim.banners.push({ mesh: sign, phase: 0.8 });
    k.bx(0.04, 0.04, 0.22, 0x2c3036, 0.72, 1.02, s.fz - 0.02, IRON);
    if (k.L >= 3) {
      k.bx(0.04, 0.45, 0.04, k.P.timber, -0.7, 0.7, 0.15);
      k.bx(0.04, 0.45, 0.04, k.P.timber, 0.15, 0.7, 0.15);
      k.bx(0.9, 0.025, 0.025, k.P.oak, -0.28, 1.05, 0.15);
      candle(k, -0.5, 0.95, 0.15, 0.1);
      candle(k, -0.28, 0.95, 0.15, 0.14);
      k.smoke(0.3, s.top + s.rh * 0.35, -0.2, 0.45);
    }
    return k.g;
  }

  /* ------------------------------ 8 herbalist --------------------------- */
  function herbalist(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.85 + (k.L - 1) * 0.1;
    k.plinth(1.9, 1.65);
    var s = k.shell(1.15, hh, 0.95, 0, { rh: k.E === 3 ? 0.7 : 0.92, dx: 0.2 });
    k.smoke(-0.22, s.top + s.rh * 0.55, -0.05, 0.55);
    var moss = [[0.2, 0.45, 0.1], [-0.28, 0.38, -0.12], [0.05, 0.6, -0.2], [-0.1, 0.5, 0.18]], mi;
    for (mi = 0; mi < moss.length; mi++) {
      k.sp(0.1, k.P.moss, moss[mi][0], s.top + moss[mi][1] * s.rh, moss[mi][2], PLAIN).scale.y = 0.45;
    }
    var bundles = k.L >= 2 ? 4 : 3, bi;
    for (bi = 0; bi < bundles; bi++) {
      var bx0 = -0.4 + bi * 0.22;
      k.cy(0.008, 0.008, 0.12, 4, 0xc2b48a, bx0, hh - 0.12, s.fz + 0.02, PLAIN);
      var bun = k.cn(0.05, 0.12, 5, bi % 2 ? 0x6a8a40 : 0xc4a05a, bx0, hh - 0.28, s.fz + 0.04, PLAIN);
      bun.rotation.x = PI;
    }
    var beds = [[-0.85, 0.35], [-0.85, -0.15], [0.85, 0.25]], nBeds = k.L >= 3 ? 3 : 2, i;
    for (i = 0; i < nBeds; i++) {
      k.bx(0.42, 0.14, 0.28, 0x6a4428, beds[i][0], 0, beds[i][1]);
      k.bx(0.36, 0.06, 0.22, 0x5a4030, beds[i][0], 0.12, beds[i][1], PLAIN);
      k.cn(0.04, 0.1, 4, 0x4e9a48, beds[i][0] - 0.08, 0.16, beds[i][1], PLAIN);
      k.cn(0.035, 0.08, 4, 0x6aaa52, beds[i][0] + 0.06, 0.16, beds[i][1] + 0.04, PLAIN);
      k.sp(0.025, i === 1 ? 0xe05868 : 0xf2c94c, beds[i][0] + 0.08, 0.24, beds[i][1] - 0.04, PLAIN);
    }
    k.bx(0.28, 0.35, 0.08, k.P.oak, 0.85, 0.4, -0.55);
    k.cy(0.03, 0.03, 0.1, 6, 0x3a8a48, 0.78, 0.58, -0.5, { transparent: true, opacity: 0.75, roughness: 0.15 });
    k.cy(0.03, 0.03, 0.12, 6, 0xc45c3e, 0.9, 0.58, -0.5, { transparent: true, opacity: 0.75, roughness: 0.15 });
    blooms(k, 0.45, 0.7, 4 + k.L);
    return k.g;
  }

  /* ------------------------------ 9 fletcher ---------------------------- */
  function fletcher(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var hh = 0.92 + (k.L - 1) * 0.12;
    k.plinth(2.15, 1.7);
    var s = k.shell(1.2, hh, 0.98, 0, { dx: -0.25 });
    disc(k, 0.3, 0xf4f1ea, 0.95, 0.72, 0.15);
    disc(k, 0.2, 0xc2282c, 0.95, 0.72, 0.17);
    disc(k, 0.09, 0xe0b43a, 0.95, 0.72, 0.19);
    k.bx(0.05, 0.55, 0.05, k.P.oak, 0.78, 0, 0.15);
    k.bx(0.05, 0.55, 0.05, k.P.oak, 1.12, 0, 0.15);
    k.bx(0.4, 0.04, 0.04, k.P.oak, 0.95, 0.5, 0.15);
    k.bx(0.012, 0.012, 0.22, 0x3a2c22, 0.95, 0.72, 0.28);
    if (k.L >= 2) k.bx(0.012, 0.012, 0.18, 0x3a2c22, 0.88, 0.66, 0.26);
    var bows = 2 + (k.L >= 3 ? 1 : 0), i;
    for (i = 0; i < bows; i++) {
      var g = new k.THREE.Group();
      g.position.set(-0.85, 0.15, -0.15 + i * 0.28);
      var limb = k.h.box(0.025, 0.4, 0.025, k.P.oak); limb.position.y = 0.2; g.add(limb);
      var t1 = k.h.box(0.02, 0.1, 0.02, k.P.oak); t1.position.set(0.03, 0.36, 0); t1.rotation.z = 0.55; g.add(t1);
      var t2 = k.h.box(0.02, 0.1, 0.02, k.P.oak); t2.position.set(0.03, 0.04, 0); t2.rotation.z = -0.55; g.add(t2);
      var str = k.h.box(0.008, 0.36, 0.008, 0xe8e0d0, PLAIN); str.position.set(0.045, 0.2, 0); g.add(str);
      k.g.add(g);
    }
    k.bx(0.08, 0.22, 0.08, 0x6a4428, -0.55, 0, -0.65);
    for (i = 0; i < 4; i++) k.cy(0.008, 0.008, 0.28, 4, k.P.oak, -0.58 + i * 0.02, 0.2, -0.65);
    for (i = 0; i < 5; i++) {
      var sh = k.bx(0.1, 0.012, 0.035, 0xd8c49a, -0.2 + i * 0.1, 0.02, -0.62, PLAIN);
      sh.rotation.y = 0.4 * i;
      sh.rotation.z = 0.3;
    }
    k.bx(0.5, 0.05, 0.26, k.P.oak, 0.1, 0.42, -0.7);
    k.bx(0.05, 0.42, 0.2, k.P.timber, -0.12, 0, -0.7);
    k.bx(0.05, 0.42, 0.2, k.P.timber, 0.3, 0, -0.7);
    if (k.L >= 3) k.smoke(0.3, s.top + s.rh * 0.4, -0.1, 0.42);
    return k.g;
  }

  /* --------------------------- 10 charcoal kiln ------------------------- */
  function charcoal_kiln(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    k.plinth(2.15, 1.8);
    var mound = k.sp(0.58, k.E === 3 ? 0x4a4038 : 0x3a332c, -0.15, 0.22, 0.05, PLAIN);
    mound.scale.set(1.05, 0.62, 0.9);
    k.cy(0.12, 0.16, 0.16, 8, 0x2a2420, -0.15, 0.5, 0.05);
    k.anim.chimneys.push({ x: -0.15, y: 0.78, z: 0.05 });
    k.ember(k.bx(0.12, 0.1, 0.05, 0xff6a22, -0.15, 0.28, 0.52, EMBER));
    if (k.L >= 2) k.ember(k.sp(0.05, 0xffb020, 0.15, 0.36, 0.28, EMBER));
    var rows = 3 + (k.L >= 2 ? 1 : 0), cols = k.L >= 3 ? 4 : 3, r, c;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        var log = k.bx(0.34, 0.07, 0.07, c % 2 ? k.P.oak : k.P.timber, 0.85, r * 0.07, -0.35 + c * 0.09);
        if (r % 2) log.rotation.y = PI / 2;
      }
    }
    hut(k, 0.75, 0.55, 0.62, 0.66 + (k.L === 3 ? 0.12 : 0), 0.5);
    k.bx(0.04, 0.45, 0.12, 0x8a8478, -0.75, 0.02, 0.45);
    k.cy(0.02, 0.02, 0.55, 5, k.P.timber, -0.75, 0.15, 0.45);
    if (k.L >= 3) {
      var mound2 = k.sp(0.32, 0x3a332c, -0.85, 0.12, -0.45, PLAIN);
      mound2.scale.y = 0.55;
      k.anim.chimneys.push({ x: -0.85, y: 0.45, z: -0.45 });
    }
    return k.g;
  }

  /* --------------------------- 11 fisherman hut ------------------------- */
  function fisherman_hut(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var deckY = 0.4;
    var hh = 0.78 + (k.L - 1) * 0.1;
    k.plinth(1.45, 1.15, 0, -0.05);
    var cs = [[-0.48, -0.4], [0.48, -0.4], [-0.48, 0.4], [0.48, 0.4]], i;
    for (i = 0; i < 4; i++) k.bx(0.07, deckY, 0.07, k.P.timber, cs[i][0], 0, cs[i][1]);
    k.bx(1.15, 0.06, 0.95, k.P.oak, 0, deckY, 0);
    var s = k.shell(1.02, hh, 0.82, deckY + 0.06, { dx: 0, rh: k.E === 3 ? 0.4 : 0.5 });
    if (k.L >= 2) k.smoke(-0.22, s.top + s.rh * 0.35, -0.12, 0.42);
    var jz = 1.15;
    k.bx(0.5, 0.06, 0.95, k.P.oak, 0, 0.14, jz);
    var piles = [[-0.18, 0.8], [0.18, 0.8], [-0.18, 1.5], [0.18, 1.5]];
    for (i = 0; i < 4; i++) k.bx(0.07, 1.26, 0.07, k.P.timber, piles[i][0], -1.1, piles[i][1]);
    k.bx(0.5, 0.03, 0.03, k.P.oak, 0, 0.28, 0.8);
    k.bx(0.5, 0.03, 0.03, k.P.oak, 0, 0.28, 1.5);
    k.bx(0.36, 0.06, 0.22, k.P.oak, 0, 0.22, 0.52);
    k.bx(0.32, 0.06, 0.16, k.P.oak, 0, 0.14, 0.68);
    boat(k, 0.48, 1.42, 0.4);
    k.bx(0.012, 0.012, 0.28, 0xc2b48a, 0.22, 0.16, 1.35, PLAIN);
    k.bx(1.15, 0.05, 0.85, 0x3aa0b8, 0.2, -0.14, 1.5, WATER);
    k.bx(0.04, 0.5, 0.04, k.P.timber, -0.72, 0, 0.15);
    k.bx(0.04, 0.5, 0.04, k.P.timber, -0.28, 0, 0.15);
    k.bx(0.5, 0.025, 0.025, k.P.oak, -0.5, 0.46, 0.15);
    k.bx(0.5, 0.025, 0.025, k.P.oak, -0.5, 0.32, 0.15);
    var fishN = k.L >= 2 ? 4 : 3;
    for (i = 0; i < fishN; i++) {
      var fish = k.sp(0.04, i % 2 ? 0xc8ccd0 : 0xd8a05a, -0.66 + i * 0.12, 0.39, 0.16, PLAIN);
      fish.scale.set(0.5, 0.75, 1.3);
    }
    k.bx(0.42, 0.28, 0.015, 0xe4dcc8, 0.62, deckY + 0.35, 0.1, { transparent: true, opacity: 0.7, roughness: 0.4 });
    k.sp(0.07, 0xc4382c, 0.22, 0.22, jz + 0.15, PLAIN);
    k.sp(0.045, 0xf4f1ea, 0.22, 0.22, jz + 0.15, PLAIN).scale.y = 0.7;
    if (k.L >= 3) {
      barrel(k, -0.55, deckY + 0.06, -0.35);
      k.cy(0.08, 0.07, 0.1, 8, 0xc4a05a, 0.35, 0, 0.85, PLAIN);
    }
    return k.g;
  }

  /* ------------------------------ 12 granary ---------------------------- */
  function granary(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var w = 1.35 + (k.L - 1) * 0.08;
    var d = 0.95;
    var lift = 0.48;
    var hh = 0.82 + (k.L - 1) * 0.1;
    k.plinth(w + 0.45, d + 0.55);
    var pi, xs = [-w * 0.38, w * 0.38], zs = [-d * 0.38, d * 0.38];
    for (pi = 0; pi < 4; pi++) k.bx(0.08, lift, 0.08, k.E === 3 ? k.P.stone : k.P.timber, xs[pi % 2], 0, zs[pi < 2 ? 0 : 1], k.E === 3 ? { texRole: k.P.stoneTex } : undefined);
    k.bx(w + 0.08, 0.07, d + 0.08, k.P.oak, 0, lift, 0);
    var body = k.E === 3 ? k.P.brick : k.E === 2 ? k.P.wall : k.P.oak;
    var tex = k.E === 3 ? 'wall_brick' : k.E === 2 ? k.P.wallTex : 'wall_medieval';
    k.bx(w, hh, d, body, 0, lift + 0.07, 0, { texRole: tex });
    if (k.E === 1) k.h.addHalfTimber(k.g, w, hh, d, lift + 0.07, k.P.timber);
    var rh = k.E === 3 ? 0.55 : 0.78;
    k.roof(w + 0.24, rh, d + 0.2, 0, lift + 0.07 + hh, 0, true);
    k.win(0, lift + 0.07 + hh * 0.55, d * 0.5 + 0.03, 0, false);
    if (k.L >= 2) k.win(w * 0.5 + 0.03, lift + hh * 0.5, 0, -PI / 2, false);
    var beamZ = d * 0.5 + 0.35;
    k.bx(0.08, 0.08, 0.7, k.P.oak, 0.28, lift + hh + 0.15, beamZ - 0.15);
    var brace = k.bx(0.05, 0.36, 0.05, k.P.timber, 0.28, lift + hh - 0.1, d * 0.5 + 0.02);
    brace.rotation.x = 0.55;
    k.cy(0.045, 0.045, 0.04, 8, 0x2c3036, 0.28, lift + hh + 0.12, beamZ + 0.12, IRON);
    k.cy(0.012, 0.012, 0.4, 4, 0xc2b48a, 0.28, lift + hh - 0.22, beamZ + 0.12, PLAIN);
    sack(k, 0.28, lift + hh - 0.55, beamZ + 0.12, 0xe2d2ae);
    sack(k, -0.45, 0, 0.55, 0xd8c49a);
    sack(k, -0.22, 0, 0.62, 0xc4a574);
    if (k.L >= 2) sack(k, -0.35, 0.16, 0.5, 0xe8d8b8);
    if (k.L >= 3) {
      sack(k, 0.55, 0, 0.6);
      hut(k, -0.95, -0.15, 0.45, 0.55, 0.4);
      k.h.addDormer(k.g, 0.08, lift + hh + rh * 0.22, d * 0.22, 0, body, k.P.roof);
    }
    var ladder = k.bx(0.28, 0.04, 0.5, k.P.oak, -w * 0.5 - 0.12, lift * 0.35, 0.05);
    ladder.rotation.z = -0.15;
    vane(k, 0, lift + 0.07 + hh + rh * 0.85, 0);
    return k.g;
  }

  /* ---------------------------- 13 watchtower --------------------------- */
  function watchtower(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var shaft = 1.55 + k.L * 0.38;
    k.plinth(1.35, 1.35);
    var baseH = 0.7;
    var baseC = k.E === 3 ? k.P.wall : k.P.stone;
    var baseTex = k.E === 3 ? k.P.wallTex : k.P.stoneTex;
    k.bx(1.12, baseH, 1.12, baseC, 0, 0, 0, { texRole: baseTex });
    var upperC = k.E === 1 ? k.P.wall : k.E === 2 ? k.P.wall : 0xa34e3a;
    var upperTex = k.E === 3 ? 'wall_brick' : k.P.wallTex;
    k.bx(0.92, shaft - baseH, 0.92, upperC, 0, baseH, 0, { texRole: upperTex });
    if (k.E === 1) k.h.addHalfTimber(k.g, 0.92, shaft - baseH, 0.92, baseH, k.P.timber);
    var slits = 2 + (k.L >= 2 ? 1 : 0), si;
    for (si = 0; si < slits; si++) {
      k.bx(0.05, 0.16, 0.03, 0x1a1814, 0, baseH + 0.35 + si * 0.38, 0.47);
      k.bx(0.03, 0.16, 0.05, 0x1a1814, 0.47, baseH + 0.5 + si * 0.28, 0);
    }
    var balY = shaft - 0.08;
    k.bx(1.45, 0.08, 1.45, k.P.oak, 0, balY, 0);
    k.bx(1.4, 0.05, 0.04, k.P.timber, 0, balY + 0.16, 0.7);
    k.bx(1.4, 0.05, 0.04, k.P.timber, 0, balY + 0.16, -0.7);
    k.bx(0.04, 0.05, 1.4, k.P.timber, 0.7, balY + 0.16, 0);
    k.bx(0.04, 0.05, 1.4, k.P.timber, -0.7, balY + 0.16, 0);
    var posts = [[0.68, 0.68], [-0.68, 0.68], [0.68, -0.68], [-0.68, -0.68]];
    for (si = 0; si < 4; si++) k.bx(0.05, 0.22, 0.05, k.P.oak, posts[si][0], balY, posts[si][1]);
    if (k.L >= 3) {
      k.bx(1.2, 0.06, 1.2, k.P.oak, 0, baseH + 0.45, 0);
      k.bx(1.15, 0.04, 0.03, k.P.timber, 0, baseH + 0.58, 0.58);
    }
    if (k.E === 3) k.roof(1.15, 0.55, 1.15, 0, shaft + 0.12, 0, false);
    else k.cn(0.72, 0.62 + k.L * 0.04, 8, k.P.roof, 0, shaft + 0.08, 0, k.E === 1 ? { flatShading: true, texRole: '' } : { flatShading: true, texRole: 'roof_terracotta' });
    k.cy(0.1, 0.07, 0.08, 8, 0x2c3036, 0.48, balY + 0.08, 0.48, IRON);
    k.ember(k.sp(0.08, 0xff6a1a, 0.48, balY + 0.18, 0.48, EMBER));
    k.cy(0.012, 0.012, 0.55, 4, 0x2c3036, 0, shaft + 0.7, 0, IRON);
    var pen = k.bx(0.28, 0.14, 0.015, 0x8a2430, 0.16, shaft + 1.12, 0, PLAIN);
    k.anim.banners.push({ mesh: pen, phase: 0.4 });
    k.bx(0.22, 0.035, 0.45, k.P.oak, 0.62, shaft * 0.35, 0);
    if (k.L >= 2) k.bx(0.16, 0.12, 0.16, k.P.stone, -0.85, 0, 0.15, { texRole: k.P.stoneTex });
    return k.g;
  }

  /* ----------------------------- 14 guild hall -------------------------- */
  function guild_hall(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var w = 1.8 + (k.L === 3 ? 0.15 : 0);
    var d = 1.15;
    var H = 1.45 + (k.L - 1) * 0.12;
    k.plinth(w + 0.5, d + 0.7);
    var groundC = k.E === 1 ? k.P.stone : k.E === 2 ? k.P.wall : 0xa34e3a;
    var groundTex = k.E === 3 ? 'wall_brick' : k.E === 1 ? k.P.stoneTex : k.P.wallTex;
    k.bx(w, H * 0.48, d, groundC, 0, 0, 0, { texRole: groundTex });
    k.bx(w, H * 0.52, d, k.P.wall, 0, H * 0.48, 0, { texRole: k.P.wallTex });
    if (k.E === 1) k.h.addHalfTimber(k.g, w, H * 0.52, d, H * 0.48, k.P.timber);
    if (k.E === 3) k.bx(w + 0.08, 0.07, d + 0.06, k.P.cap, 0, H - 0.07, 0, { texRole: k.P.stoneTex });
    k.bx(w + 0.04, 0.06, d + 0.04, k.E === 1 ? k.P.timber : k.P.cap, 0, H * 0.48 - 0.02, 0);
    var fz = d * 0.5 + 0.03;
    k.bx(0.4, 0.7, 0.06, 0x2a2420, 0, 0, fz);
    var wi, slots = k.L >= 2 ? 3 : 2;
    for (wi = 0; wi < slots; wi++) {
      var wx = (wi - (slots - 1) / 2) * (w * 0.28);
      k.win(wx, H * 0.72, fz, 0, k.E >= 2 && wi === slots - 1);
    }
    k.win(-w * 0.32, H * 0.3, fz, 0, false);
    k.win(w * 0.32, H * 0.3, fz, 0, false);
    if (k.E === 3) {
      k.roof(w + 0.2, 0.62, d + 0.18, 0, H, 0, false);
      k.h.addDormer(k.g, -0.38, H + 0.18, d * 0.26, 0, k.P.wall, k.P.roof);
      k.h.addDormer(k.g, 0.38, H + 0.18, d * 0.26, 0, k.P.wall, k.P.roof);
      if (k.L >= 3) k.h.addDormer(k.g, 0, H + 0.2, 0.02, 0, k.P.wall, k.P.roof);
    } else {
      var rhG = 0.7, steps = 4 + (k.L === 3 ? 1 : 0), st;
      k.roof(w + 0.18, rhG, d + 0.16, 0, H, 0, false);
      for (st = 0; st < steps; st++) {
        k.bx((w + 0.1) * (1 - st / steps), rhG / steps + 0.02, 0.1, k.P.wall, 0, H + st * (rhG / steps), (d + 0.16) / 2 + 0.05, { texRole: k.P.wallTex });
      }
    }
    var pz = d * 0.5 + 0.32;
    k.cy(0.07, 0.085, 0.86, 8, k.P.stone, -0.4, 0, pz, { texRole: k.P.stoneTex });
    k.cy(0.07, 0.085, 0.86, 8, k.P.stone, 0.4, 0, pz, { texRole: k.P.stoneTex });
    k.bx(1.0, 0.1, 0.42, k.P.stone, 0, 0.86, pz, { texRole: k.P.stoneTex });
    for (wi = 0; wi <= 5; wi++) {
      var a = PI * wi / 5;
      var vous = k.bx(0.08, 0.08, 0.1, k.P.cap, Math.cos(a) * 0.32, 0.5 + Math.sin(a) * 0.32, pz + 0.16, { texRole: k.P.stoneTex });
      vous.rotation.z = a - PI / 2;
    }
    k.bx(0.55, 0.08, 0.28, k.P.cap, 0, 0, pz + 0.05, { texRole: k.P.stoneTex });
    k.flag(-0.72, H * 0.55, pz, 0x8a2430, 0.2, true);
    k.flag(0.72, H * 0.55, pz, 0x1e3a6e, 1.5, false);
    if (k.L >= 3) k.flag(0, H + 0.15, fz, 0xd4a43a, 2.4, false);
    k.bx(0.16, 0.2, 0.04, 0x8a2430, 0, H * 0.78, fz + 0.01, PLAIN);
    k.bx(0.035, 0.14, 0.02, 0xf2e6c0, 0, H * 0.78, fz + 0.04, PLAIN);
    k.bx(0.1, 0.035, 0.02, 0xf2e6c0, 0, H * 0.8, fz + 0.04, PLAIN);
    if (k.L >= 2) k.smoke(w * 0.28, H + 0.35, -0.15, 0.5);
    if (k.L >= 3) hut(k, w * 0.5 + 0.3, -0.15, 0.55, 0.85, 0.6);
    return k.g;
  }

  /* --------------------------- 15 stone mason --------------------------- */
  function stone_mason(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    k.plinth(2.15, 1.75);
    var posts = [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]], i;
    var ph = 0.95 + (k.L - 1) * 0.1;
    for (i = 0; i < 4; i++) k.bx(0.08, ph, 0.08, k.P.oak, posts[i][0], 0, posts[i][1]);
    k.roof(1.7, k.E === 3 ? 0.42 : 0.48, 1.15, 0, ph, 0, true);
    k.bx(1.5, 0.5, 0.08, k.E === 3 ? 0xa34e3a : k.P.stone, 0, 0, -0.5, { texRole: k.E === 3 ? 'wall_brick' : k.P.stoneTex });
    k.bx(0.62, 0.05, 0.32, k.P.oak, -0.15, 0.46, 0.35);
    k.bx(0.06, 0.46, 0.26, k.P.timber, -0.4, 0, 0.35);
    k.bx(0.06, 0.46, 0.26, k.P.timber, 0.1, 0, 0.35);
    k.bx(0.16, 0.08, 0.12, k.P.cap, -0.05, 0.51, 0.4, { texRole: k.P.stoneTex });
    k.bx(0.1, 0.015, 0.015, 0xc9a24a, 0.05, 0.52, 0.48, { metalness: 0.4, roughness: 0.35 });
    var cols = [0xb7b1a4, 0x9a9488, 0xcfc8b8, 0x8a8478];
    var n = 3 + k.L;
    for (i = 0; i < n; i++) {
      k.bx(0.28, 0.13, 0.16, cols[i % 4], 0.85, i * 0.13, -0.15 + (i % 2) * 0.08, { texRole: k.P.stoneTex });
    }
    k.bx(0.26, 0.2, 0.18, 0xcfc8b8, 0.85, 0, 0.45, { texRole: k.P.stoneTex });
    k.bx(0.035, 0.12, 0.02, 0x8a8478, 0.85, 0.08, 0.55);
    k.bx(0.1, 0.035, 0.02, 0x8a8478, 0.85, 0.1, 0.55);
    for (i = 0; i < 4; i++) {
      var chip = k.bx(0.05, 0.025, 0.04, cols[i % 4], 0.55 + i * 0.06, 0.02, 0.55, { texRole: k.P.stoneTex });
      chip.rotation.y = i * 0.6;
    }
    tripod(k, -0.85, 0.15, 1.05 + k.L * 0.08);
    if (k.L >= 3) {
      k.cy(0.12, 0.14, 0.55, 8, k.P.stone, -0.15, 0, -0.85, { texRole: k.P.stoneTex });
      k.bx(0.28, 0.06, 0.28, k.P.cap, -0.15, 0.55, -0.85, { texRole: k.P.stoneTex });
      k.cy(0.1, 0.12, 0.22, 8, k.P.stone, 0.35, 0, -0.8, { texRole: k.P.stoneTex });
    }
    return k.g;
  }

  /* ------------------------------ 16 stable ----------------------------- */
  function stable(THREE, h, era, level, anim) {
    var k = kit(THREE, h, era, level, anim);
    var w = 2.05, d = 1.25, wallH = 0.85 + (k.L - 1) * 0.08;
    k.plinth(w + 0.35, d + 0.55);
    k.bx(w, wallH, 0.08, k.P.wall, 0, 0, -d * 0.5, { texRole: k.P.wallTex });
    k.bx(0.08, wallH, d, k.P.wall, -w * 0.5, 0, 0, { texRole: k.P.wallTex });
    k.bx(0.08, wallH, d, k.P.wall, w * 0.5, 0, 0, { texRole: k.P.wallTex });
    if (k.E === 1) {
      k.bx(0.06, wallH, 0.06, k.P.timber, -w * 0.5, 0, -d * 0.5);
      k.bx(0.06, wallH, 0.06, k.P.timber, w * 0.5, 0, -d * 0.5);
    }
    var xs = [-0.68, 0, 0.68], i;
    for (i = 0; i < 3; i++) k.bx(0.07, wallH, 0.07, k.P.oak, xs[i], 0, d * 0.5);
    k.bx(w, 0.08, 0.1, k.P.oak, 0, wallH - 0.04, d * 0.5);
    k.bx(0.06, wallH * 0.7, 0.06, k.P.timber, 0, 0, 0.05);
    k.bx(w + 0.15, 0.07, d + 0.1, k.P.oak, 0, wallH, 0);
    k.roof(w + 0.35, k.E === 3 ? 0.48 : 0.62, d + 0.3, 0, wallH + 0.07, 0, true);
    k.bx(0.7, 0.12, 0.5, 0xd4b04a, -0.45, wallH + 0.07, -0.15, PLAIN);
    k.bx(0.4, 0.1, 0.35, 0xe0c05a, 0.35, wallH + 0.07, 0.05, PLAIN);
    k.cn(0.16, 0.18, 6, 0xe6c86a, -0.2, wallH + 0.14, -0.05, PLAIN);
    if (k.L >= 3) k.bx(0.55, 0.35, 0.08, k.P.oak, 0.15, wallH + 0.15, d * 0.5);
    horse(k, -0.42, 0.36, 0.05, false);
    horse(k, 0.42, 0.32, -0.04, true);
    k.bx(0.55, 0.16, 0.22, 0x6a4428, 0.15, 0, d * 0.5 + 0.4);
    k.bx(0.48, 0.06, 0.16, 0x6eb8c9, 0.15, 0.14, d * 0.5 + 0.4, WATER);
    k.bx(0.35, 0.22, 0.28, k.P.oak, -0.85, 0, d * 0.5 + 0.15);
    k.bx(0.08, 0.16, 0.02, 0xc9a24a, -0.85, 0.28, d * 0.5 + 0.28, { metalness: 0.35, roughness: 0.4 });
    if (k.L >= 2) sack(k, 0.85, 0, -0.2, 0xd8c49a);
    if (k.L >= 3) hut(k, w * 0.5 + 0.28, -0.25, 0.5, 0.7, 0.55);
    vane(k, 0, wallH + (k.E === 3 ? 0.55 : 0.7), 0);
    return k.g;
  }

  root.V6_BUILDERS_E1 = {
    cooper: cooper,
    tannery: tannery,
    pottery: pottery,
    apiary: apiary,
    orchard: orchard,
    butcher: butcher,
    chandler: chandler,
    herbalist: herbalist,
    fletcher: fletcher,
    charcoal_kiln: charcoal_kiln,
    fisherman_hut: fisherman_hut,
    granary: granary,
    watchtower: watchtower,
    guild_hall: guild_hall,
    stone_mason: stone_mason,
    stable: stable
  };
})(typeof window !== 'undefined' ? window : globalThis);
