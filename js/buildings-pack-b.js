/**
 * 투두 빌리지 v5 — Ultra-Detailed Architectural Building Pack B
 * Exposes: window.V5_BUILDING_BUILDERS_B
 * Buildings (9): market, bakery, tavern, chapel, theater, abbey, manor, clock_tower, observatory
 * Signature: function(THREE, h, era, level, anim) -> THREE.Group
 */
(function (global) {
  'use strict';

  function p(mesh, x, y, z, rx, ry, rz) {
    if (x || y || z) mesh.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    return mesh;
  }

  function addPlinthBox(g, h, w, d, topY, hex) {
    var hh = topY + 0.25;
    g.add(p(h.box(w, hh, d, hex || 0x8f887d), 0, -0.25 + hh * 0.5, 0));
  }

  function addPlinthCyl(g, h, rt, rb, topY, segs, hex) {
    var hh = topY + 0.25;
    g.add(p(h.cyl(rt, rb, hh, segs || 12, hex || 0x999287), 0, -0.25 + hh * 0.5, 0));
  }

  function addLantern(THREE, g, h, x, y, z, height, isModern) {
    var hh = height || 1.15;
    var poleHex = isModern ? 0x2a323b : 0x593c24;
    var opts = isModern ? { metalness: 0.5, roughness: 0.4 } : {};
    g.add(p(h.cyl(0.032, 0.048, hh, 6, poleHex, opts), x, y + hh * 0.5, z));
    var glowOpts = { emissive: 0xffaa33, emissiveIntensity: 0.85, roughness: 0.2 };
    if (isModern) {
      g.add(p(h.sphere(0.105, 7, 6, 0xfff0be, glowOpts), x, y + hh + 0.08, z));
      g.add(p(h.cone(0.13, 0.09, 6, poleHex, opts), x, y + hh + 0.17, z));
    } else {
      g.add(p(h.box(0.26, 0.04, 0.04, poleHex), x + 0.11, y + hh - 0.05, z));
      g.add(p(h.box(0.11, 0.15, 0.11, 0xfff0be, glowOpts), x + 0.21, y + hh - 0.15, z));
    }
  }

  function addBarrel(g, h, x, y, z) {
    g.add(p(h.cyl(0.13, 0.13, 0.34, 8, 0x7c502d), x, y + 0.17, z));
    g.add(p(h.cyl(0.14, 0.14, 0.04, 8, 0x3b3f45, { metalness: 0.5 }), x, y + 0.09, z));
    g.add(p(h.cyl(0.14, 0.14, 0.04, 8, 0x3b3f45, { metalness: 0.5 }), x, y + 0.25, z));
  }

  function addArchDoor(g, h, x, y, z, w, hh, doorHex, frameHex) {
    var dHex = doorHex || 0x52341e;
    var fHex = frameHex || 0x857e74;
    g.add(p(h.box(w + 0.1, hh + 0.05, 0.1, fHex), x, y + hh * 0.5, z));
    g.add(p(h.cyl((w + 0.1) * 0.5, (w + 0.1) * 0.5, 0.1, 10, fHex), x, y + hh, z, Math.PI / 2, 0, 0));
    g.add(p(h.box(w, hh, 0.12, dHex), x, y + hh * 0.5, z + 0.01));
    g.add(p(h.cyl(w * 0.5, w * 0.5, 0.12, 10, dHex), x, y + hh, z + 0.01, Math.PI / 2, 0, 0));
  }

  function addRoseWindow(THREE, g, h, x, y, z, r, rotY) {
    var rg = new THREE.Group();
    rg.position.set(x, y, z);
    if (rotY) rg.rotation.y = rotY;
    rg.add(p(h.cyl(r + 0.06, r + 0.06, 0.08, 14, 0x7a746c), 0, 0, 0, Math.PI / 2, 0, 0));
    var pane = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09, 14), h.winMat());
    pane.rotation.x = Math.PI / 2;
    rg.add(pane);
    var jewelColors = [0xd94242, 0x3b6fd9, 0xf0b83a, 0x3ca36e];
    for (var i = 0; i < 4; i++) {
      var a = (i * Math.PI) / 2 + Math.PI / 4;
      rg.add(p(
        h.cyl(r * 0.25, r * 0.25, 0.105, 8, jewelColors[i], { emissive: jewelColors[i], emissiveIntensity: 0.45 }),
        Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, 0.005, Math.PI / 2, 0, 0
      ));
    }
    rg.add(p(h.box(r * 2.02, 0.035, 0.11, 0x4a453f), 0, 0, 0.006));
    rg.add(p(h.box(0.035, r * 2.02, 0.11, 0x4a453f), 0, 0, 0.006));
    g.add(rg);
  }

  function addScaffolding(g, h, rx, rz, height) {
    var wood = 0x996c40;
    var plank = 0xbd905e;
    var hh = height || 1.85;
    var posts = [[-rx, -rz], [rx, -rz], [-rx, rz], [rx, rz]];
    for (var i = 0; i < posts.length; i++) {
      g.add(p(h.cyl(0.042, 0.048, hh, 6, wood), posts[i][0], hh * 0.5, posts[i][1]));
    }
    g.add(p(h.box(rx * 2.1, 0.06, 0.16, plank), 0, hh * 0.46, rz));
    g.add(p(h.box(rx * 2.1, 0.06, 0.16, plank), 0, hh * 0.46, -rz));
    g.add(p(h.box(0.16, 0.06, rz * 2.1, plank), rx, hh * 0.78, 0));
    g.add(p(h.box(0.16, 0.06, rz * 2.1, plank), -rx, hh * 0.78, 0));
    g.add(p(h.box(rx * 1.9, 0.05, 0.05, wood), 0, hh * 0.62, rz, 0, 0, 0.38));
    g.add(p(h.box(rx * 1.9, 0.05, 0.05, wood), 0, hh * 0.62, -rz, 0, 0, -0.38));
  }

  function addSurveySite(g, h, rad, stoneHex) {
    addPlinthCyl(g, h, rad, rad + 0.14, 0.1, 14, 0xa89f8e);
    var s = rad * 0.68;
    var stakes = [[-s, -s * 0.8], [s, -s * 0.8], [-s, s * 0.8], [s, s * 0.8]];
    for (var i = 0; i < stakes.length; i++) {
      g.add(p(h.cyl(0.045, 0.05, 0.72, 5, 0x6e4a2c), stakes[i][0], 0.42, stakes[i][1]));
    }
    // Cut stone & timber supply stack
    g.add(p(h.box(0.75, 0.36, 0.52, stoneHex || 0xbdb5a6), -0.48, 0.28, 0.18));
    g.add(p(h.box(0.55, 0.28, 0.46, stoneHex || 0xbdb5a6), 0.32, 0.24, -0.28));
    for (var t = 0; t < 3; t++) {
      g.add(p(h.cyl(0.08, 0.08, 0.95, 6, 0x855a36), 0.45, 0.18, 0.42 + t * 0.17, 0, 0, Math.PI / 2));
    }
    g.add(p(h.cyl(0.08, 0.08, 0.95, 6, 0x855a36), 0.45, 0.31, 0.59, 0, 0, Math.PI / 2));
  }

  function addBannerPole(THREE, g, h, x, y, z, poleH, clothHex, anim, phase) {
    g.add(p(h.cyl(0.036, 0.045, poleH, 6, 0x664428), x, y + poleH * 0.5, z));
    g.add(p(h.sphere(0.065, 6, 5, 0xe0b648, { metalness: 0.6 }), x, y + poleH + 0.04, z));
    var piv = new THREE.Group();
    piv.position.set(x, y + poleH - 0.18, z);
    var cloth = h.box(0.62, 0.32, 0.035, clothHex, { doubleSide: true });
    cloth.position.set(0.32, 0, 0);
    piv.add(cloth);
    var trim = h.box(0.14, 0.325, 0.04, 0xe8c454);
    trim.position.set(0.56, 0, 0);
    piv.add(trim);
    g.add(piv);
    if (anim && anim.banners) anim.banners.push({ mesh: piv, phase: phase || 0 });
  }

  // =========================================================================
  // 1. MARKET (시장 가판대 → 광장 상회 → 유럽 중앙 마켓홀)
  // =========================================================================
  function buildMarket(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = Math.max(1, level || 1);
    var padHex = era === 1 ? 0x9c9487 : era === 2 ? 0xd9cbb8 : 0xcbd0d6;
    addPlinthCyl(g, h, 2.02, 2.16, 0.14, 14, padHex);

    if (era === 1) {
      var stalls = [
        { x: -0.78, z: -0.18, ry: 0.32, col: 0xc94038, goods: 0xd9483b },
        { x: 0.78, z: 0.22, ry: -0.36, col: 0x3469a8, goods: 0xe3b43c }
      ];
      if (lv >= 2) stalls.push({ x: 0.04, z: -1.02, ry: 0.04, col: 0xd99b26, goods: 0x5ca348 });
      for (var i = 0; i < stalls.length; i++) {
        var s = stalls[i];
        var sg = new THREE.Group();
        sg.position.set(s.x, 0.14, s.z);
        sg.rotation.y = s.ry;
        sg.add(p(h.box(1.14, 0.42, 0.58, 0x704a2d), 0, 0.21, 0));
        // Produce crates & sacks
        sg.add(p(h.box(0.3, 0.22, 0.26, 0xb8864c), -0.3, 0.51, 0.02));
        sg.add(p(h.sphere(0.12, 6, 5, s.goods), -0.3, 0.64, 0.02));
        sg.add(p(h.box(0.28, 0.18, 0.26, 0xc79558), 0.06, 0.49, -0.02));
        sg.add(p(h.sphere(0.11, 6, 5, 0xe8d9b8), 0.34, 0.48, 0.04));
        // 4 timber posts
        var px = [-0.52, 0.52], pz = [-0.27, 0.27];
        for (var a = 0; a < 2; a++) {
          for (var b = 0; b < 2; b++) {
            sg.add(p(h.cyl(0.036, 0.042, 1.08, 6, 0x5c3c22), px[a], 0.54, pz[b]));
          }
        }
        // Striped cloth pitched canopy
        sg.add(p(h.gableRoof(1.32, 0.48, 0.82, s.col, { flatShading: true }), 0, 1.0, 0));
        sg.add(p(h.gableRoof(1.33, 0.49, 0.26, 0xf7eed8, { flatShading: true }), 0, 1.005, 0));
        g.add(sg);
      }
      addBarrel(g, h, -0.15, 0.14, 0.92);
      addBarrel(g, h, 0.18, 0.14, 0.98);
      addBannerPole(THREE, g, h, 0.05, 0.14, 0.42, 1.85, 0xc94038, anim, 0.4);
      if (lv >= 3) addLantern(THREE, g, h, -1.28, 0.14, 0.95, 1.32, false);
    } else if (era === 2) {
      var plaster = 0xf0dfc4;
      var terra = 0xc45c3e;
      var cols = [[-1.18, -0.78], [0, -0.78], [1.18, -0.78], [-1.18, 0.78], [0, 0.78], [1.18, 0.78]];
      for (var c = 0; c < cols.length; c++) {
        g.add(p(h.cyl(0.11, 0.135, 1.32, 8, plaster), cols[c][0], 0.8, cols[c][1]));
        g.add(p(h.box(0.3, 0.12, 0.3, 0xd8c8ae), cols[c][0], 0.2, cols[c][1]));
      }
      g.add(p(h.box(2.7, 0.26, 1.92, plaster), 0, 1.54, 0));
      g.add(p(h.gableRoof(2.94, 0.9, 2.14, terra, { flatShading: true }), 0, 1.66, 0));
      // Interior merchant counter & amphorae
      g.add(p(h.box(1.85, 0.44, 0.72, 0x734d30), 0, 0.36, 0));
      g.add(p(h.cyl(0.08, 0.13, 0.34, 7, 0xc76c44), -0.62, 0.74, 0.05));
      g.add(p(h.cyl(0.08, 0.13, 0.34, 7, 0xd9a248), -0.32, 0.74, -0.05));
      g.add(p(h.box(0.42, 0.24, 0.32, 0xc4453a), 0.38, 0.7, 0));
      addBarrel(g, h, 1.32, 0.14, 0.12);
      if (lv >= 2) {
        g.add(p(h.cyl(0.3, 0.34, 0.56, 8, plaster), 0, 2.55, 0));
        g.add(p(h.cone(0.42, 0.46, 8, terra, { flatShading: true }), 0, 3.04, 0));
      }
      addLantern(THREE, g, h, -1.52, 0.14, 1.02, 1.42, false);
      addLantern(THREE, g, h, 1.52, 0.14, 1.02, 1.42, false);
    } else {
      // Era 3: 19th-Century Grand Covered Market Hall
      var brick = 0xb85e49;
      var trim = 0xf2e8da;
      var iron = 0x2c3540;
      var slate = 0x384a5e;
      g.add(p(h.box(2.85, 1.34, 1.88, brick), 0, 0.81, 0));
      g.add(p(h.box(2.96, 0.12, 1.98, trim), 0, 1.48, 0));
      g.add(p(h.mansardRoof(2.98, 0.62, 2.02, slate, { flatShading: true }), 0, 1.54, 0));
      // Soaring glass-and-iron vaulted roof with warm interior glow
      g.add(p(h.cyl(0.64, 0.64, 1.72, 12, 0xbfe6f5, { transparent: true, opacity: 0.64, emissive: 0xffc66e, emissiveIntensity: 0.25, roughness: 0.18 }), 0, 2.12, 0, Math.PI / 2, 0, 0));
      for (var rib = -0.78; rib <= 0.8; rib += 0.39) {
        g.add(p(h.cyl(0.67, 0.67, 0.06, 12, iron, { metalness: 0.5 }), 0, 2.12, rib, Math.PI / 2, 0, 0));
      }
      // Entrance clock gable
      g.add(p(h.box(0.88, 0.68, 0.22, trim), 0, 1.88, 0.96));
      g.add(p(h.gableRoof(1.02, 0.38, 0.28, slate, { flatShading: true }), 0, 2.22, 0.96));
      g.add(p(h.cyl(0.22, 0.22, 0.06, 12, 0xfff6dd, { emissive: 0xffd27a, emissiveIntensity: 0.4 }), 0, 1.94, 1.08, Math.PI / 2, 0, 0));
      g.add(p(h.cyl(0.25, 0.25, 0.04, 12, 0xd9ae48, { metalness: 0.65 }), 0, 1.94, 1.06, Math.PI / 2, 0, 0));
      addArchDoor(g, h, 0, 0.14, 0.94, 0.62, 0.72, 0x3b4859, trim);
      h.addWindow(g, -0.92, 0.86, 0.95, 0, 0.38, 0.52, null, null);
      h.addWindow(g, 0.92, 0.86, 0.95, 0, 0.38, 0.52, null, null);
      h.addWindow(g, -0.92, 0.86, -0.95, Math.PI, 0.38, 0.52, null, null);
      h.addWindow(g, 0.92, 0.86, -0.95, Math.PI, 0.38, 0.52, null, null);
      addLantern(THREE, g, h, -1.62, 0.14, 1.18, 1.48, true);
      addLantern(THREE, g, h, 1.62, 0.14, 1.18, 1.48, true);
    }
    return g;
  }

  // =========================================================================
  // 2. BAKERY (화덕 빵집 → 광장 베이커리 → 파리풍 노천 카페)
  // =========================================================================
  function buildBakery(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = Math.max(1, level || 1);
    addPlinthBox(g, h, 2.35, 1.88, 0.16, era === 3 ? 0xbcb8b0 : 0x8d867b);

    if (era === 1) {
      var wallH = 1.08 + (lv - 1) * 0.1;
      g.add(p(h.box(1.68, wallH, 1.4, 0xf0e2c8), -0.18, 0.16 + wallH * 0.5, 0));
      var timberG = new THREE.Group();
      timberG.position.x = -0.18;
      h.addHalfTimber(timberG, 1.68, wallH, 1.4, 0.16, 0x543824);
      g.add(timberG);
      g.add(p(h.gableRoof(1.98, 0.96, 1.64, 0x7c4c2b, { flatShading: true }), -0.18, 0.16 + wallH, 0));
      // Protruding clay-brick domed hearth oven on right side
      g.add(p(h.box(0.68, 0.44, 0.72, 0x857e74), 0.9, 0.38, -0.05));
      g.add(p(h.sphere(0.46, 10, 7, 0xb85c3e), 0.9, 0.62, -0.05));
      // Glowing hearth opening
      var fire = p(h.box(0.24, 0.22, 0.08, 0xff7b29, { emissive: 0xff5a14, emissiveIntensity: 1.2 }), 0.9, 0.56, 0.34);
      g.add(fire);
      if (anim && anim.glowEmbers) anim.glowEmbers.push(fire);
      h.addChimney(g, 0.88, 0.82, -0.14, 1.25, 0x9c553b, anim);
      // Bread counter & golden loaves outside
      g.add(p(h.box(0.82, 0.36, 0.38, 0x6e4a2e), -0.36, 0.34, 0.92));
      g.add(p(h.sphere(0.11, 6, 5, 0xd9963b), -0.56, 0.58, 0.92));
      g.add(p(h.sphere(0.11, 6, 5, 0xe0a248), -0.34, 0.58, 0.92));
      g.add(p(h.sphere(0.1, 6, 5, 0xd48b35), -0.12, 0.58, 0.92));
      h.addWindow(g, -0.62, 0.72, 0.71, 0, 0.26, 0.28, 0x6b4226, 0xd95b43);
      h.addWindow(g, 0.22, 0.72, 0.71, 0, 0.26, 0.28, 0x6b4226, null);
      if (lv >= 2) h.addDormer(g, -0.18, 0.16 + wallH + 0.35, 0.56, 0, 0xf0e2c8, 0x693e22);
    } else if (era === 2) {
      g.add(p(h.box(1.98, 1.26, 1.46, 0xf5dfba), 0, 0.79, 0));
      g.add(p(h.gableRoof(2.24, 0.8, 1.7, 0xc75b39, { flatShading: true }), 0, 1.42, 0));
      // Striped Mediterranean awning
      g.add(p(h.box(1.66, 0.08, 0.68, 0xc94238), 0, 1.06, 1.0, 0.34, 0, 0));
      g.add(p(h.box(0.54, 0.09, 0.69, 0xfaf0dc), 0, 1.065, 1.0, 0.34, 0, 0));
      g.add(p(h.box(0.9, 0.34, 0.34, 0x7d5536), 0, 0.33, 0.96));
      g.add(p(h.sphere(0.1, 6, 5, 0xe3a844), -0.24, 0.55, 0.96));
      g.add(p(h.sphere(0.1, 6, 5, 0xd99236), 0.02, 0.55, 0.96));
      g.add(p(h.sphere(0.1, 6, 5, 0xe8b654), 0.26, 0.55, 0.96));
      h.addWindow(g, -0.58, 0.86, 0.74, 0, 0.28, 0.34, 0x456e52, 0xe36252);
      h.addWindow(g, 0.58, 0.86, 0.74, 0, 0.28, 0.34, 0x456e52, 0xf0be42);
      h.addChimney(g, 0.74, 1.42, -0.32, 0.98, 0xb87553, anim);
      if (lv >= 2) h.addDormer(g, 0, 1.72, 0.62, 0, 0xf5dfba, 0xc75b39);
    } else {
      // Era 3: Parisian Sidewalk Café
      var cream = 0xf5ecdc;
      var burgundy = 0x822634;
      var gold = 0xd9b04c;
      g.add(p(h.box(2.04, 1.52, 1.38, cream), 0, 0.92, -0.22));
      g.add(p(h.box(2.08, 0.58, 1.42, burgundy), 0, 0.45, -0.22));
      g.add(p(h.box(2.14, 0.08, 1.48, gold, { metalness: 0.5 }), 0, 1.68, -0.22));
      g.add(p(h.mansardRoof(2.18, 0.7, 1.54, 0x35485e, { flatShading: true }), 0, 1.72, -0.22));
      h.addDormer(g, -0.48, 2.02, 0.44, 0, cream, 0x35485e);
      h.addDormer(g, 0.48, 2.02, 0.44, 0, cream, 0x35485e);
      // Burgundy-and-cream café awning
      g.add(p(h.box(1.86, 0.08, 0.58, burgundy), 0, 1.12, 0.72, 0.3, 0, 0));
      g.add(p(h.box(0.56, 0.085, 0.59, 0xf7efe0), 0, 1.125, 0.72, 0.3, 0, 0));
      // 3 Outdoor Parisian bistro tables with striped umbrellas
      var tables = [[-0.64, 0.96, 0xf2e8d5], [0.06, 1.06, 0xb83846], [0.76, 0.92, 0x3a648c]];
      for (var t = 0; t < tables.length; t++) {
        var tx = tables[t][0], tz = tables[t][1];
        g.add(p(h.cyl(0.03, 0.045, 0.38, 6, 0x262d36, { metalness: 0.5 }), tx, 0.35, tz));
        g.add(p(h.cyl(0.24, 0.24, 0.04, 10, 0xfaf5eb), tx, 0.55, tz));
        g.add(p(h.cyl(0.02, 0.02, 0.66, 5, 0x5c422c), tx, 0.88, tz));
        g.add(p(h.cone(0.36, 0.16, 8, tables[t][2], { flatShading: true }), tx, 1.22, tz));
      }
      h.addWindow(g, -0.56, 1.32, 0.48, 0, 0.3, 0.34, null, 0xd94e67);
      h.addWindow(g, 0.56, 1.32, 0.48, 0, 0.3, 0.34, null, 0xd94e67);
      h.addWindow(g, -0.56, 0.66, 0.48, 0, 0.36, 0.36, null, null);
      h.addWindow(g, 0.56, 0.66, 0.48, 0, 0.36, 0.36, null, null);
      addLantern(THREE, g, h, -1.24, 0.16, 1.02, 1.46, true);
      h.addChimney(g, 0.68, 2.02, -0.45, 0.68, 0xa86454, anim);
    }
    return g;
  }

  // =========================================================================
  // 3. TAVERN (중세 선술집 → 길드 양조장 → 벨에포크 브라세리)
  // =========================================================================
  function buildTavern(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = Math.max(1, level || 1);
    addPlinthBox(g, h, 2.55, 2.05, 0.18, 0x8a8378);

    if (era === 1) {
      // Foundation 2-story jettied half-timber medieval tavern
      g.add(p(h.box(1.96, 0.92, 1.52, 0x999082), 0, 0.64, 0)); // Stone ground floor
      // Overhanging jettied 2nd floor
      g.add(p(h.box(2.22, 0.92, 1.76, 0xf2e6ce), 0, 1.56, 0));
      h.addHalfTimber(g, 2.22, 0.92, 1.76, 1.1, 0x4f3420);
      g.add(p(h.gableRoof(2.54, 1.24, 2.02, 0x6e3d28, { flatShading: true }), 0, 2.02, 0));
      h.addDormer(g, 0, 2.48, 0.78, 0, 0xf2e6ce, 0x5c3220);
      // Warm glowing lantern porch & arched door
      addArchDoor(g, h, 0, 0.18, 0.76, 0.46, 0.58, 0x4d301c, 0x736c62);
      g.add(p(h.box(0.86, 0.08, 0.52, 0x633c22), 0, 0.98, 0.98, 0.25, 0, 0));
      g.add(p(h.box(0.14, 0.18, 0.14, 0xfff0b8, { emissive: 0xffa829, emissiveIntensity: 0.95 }), 0, 0.84, 1.16));
      // Hanging wooden tavern signboard (anim.banners!)
      g.add(p(h.box(0.58, 0.05, 0.05, 0x2c3036, { metalness: 0.5 }), 1.22, 1.62, 0.62));
      var signPiv = new THREE.Group();
      signPiv.position.set(1.42, 1.6, 0.62);
      signPiv.add(p(h.box(0.36, 0.3, 0.05, 0x8c5932), 0, -0.2, 0));
      signPiv.add(p(h.cyl(0.08, 0.08, 0.07, 8, 0xe8b848), 0, -0.2, 0, Math.PI / 2, 0, 0));
      g.add(signPiv);
      if (anim && anim.banners) anim.banners.push({ mesh: signPiv, phase: 1.1 });
      // Stacked oak ale barrels
      addBarrel(g, h, -0.92, 0.18, 0.92);
      addBarrel(g, h, -0.62, 0.18, 0.96);
      addBarrel(g, h, -0.78, 0.52, 0.94);
      h.addWindow(g, -0.64, 1.56, 0.89, 0, 0.28, 0.3, 0x8a382c, 0xe8b948);
      h.addWindow(g, 0.64, 1.56, 0.89, 0, 0.28, 0.3, 0x8a382c, 0xd95848);
      h.addWindow(g, -0.64, 0.64, 0.77, 0, 0.24, 0.26, 0x5c3a22, null);
      h.addWindow(g, 0.64, 0.64, 0.77, 0, 0.24, 0.26, 0x5c3a22, null);
      h.addChimney(g, -0.76, 2.1, -0.45, 1.28, 0x8c523b, anim);
      if (lv >= 2) {
        g.add(p(h.box(0.86, 1.05, 1.12, 0xf2e6ce), -1.32, 0.7, -0.15));
        g.add(p(h.gableRoof(1.06, 0.68, 1.28, 0x6e3d28, { flatShading: true }), -1.32, 1.22, -0.15, 0, Math.PI / 2, 0));
      }
    } else if (era === 2) {
      // Renaissance guild inn & brewery courtyard
      var stucco = 0xf2dfc0;
      var terra = 0xc4583b;
      g.add(p(h.box(2.12, 1.58, 1.52, stucco), -0.1, 0.97, -0.15));
      g.add(p(h.gableRoof(2.38, 0.88, 1.76, terra, { flatShading: true }), -0.1, 1.76, -0.15));
      // Side terracotta brewery wing & stone arch
      g.add(p(h.box(1.02, 1.08, 1.18, 0xead2ae), 1.12, 0.72, 0.22));
      g.add(p(h.gableRoof(1.18, 0.56, 1.32, terra, { flatShading: true }), 1.12, 1.26, 0.22, 0, Math.PI / 2, 0));
      addArchDoor(g, h, -0.1, 0.18, 0.62, 0.52, 0.64, 0x633b22, 0xd8c8ae);
      addBarrel(g, h, 0.68, 0.18, 0.92);
      addBarrel(g, h, 0.98, 0.18, 0.95);
      // Hanging guild inn sign
      g.add(p(h.box(0.46, 0.04, 0.04, 0x3b332c), -1.25, 1.48, 0.5));
      var gSign = new THREE.Group();
      gSign.position.set(-1.42, 1.46, 0.5);
      gSign.add(p(h.box(0.32, 0.28, 0.04, 0xd9a841, { metalness: 0.4 }), 0, -0.18, 0));
      g.add(gSign);
      if (anim && anim.banners) anim.banners.push({ mesh: gSign, phase: 2.0 });
      h.addWindow(g, -0.68, 1.32, 0.62, 0, 0.28, 0.36, 0x4b6e4e, 0xe86b51);
      h.addWindow(g, 0.48, 1.32, 0.62, 0, 0.28, 0.36, 0x4b6e4e, 0xf2c14e);
      h.addChimney(g, -0.82, 1.76, -0.45, 0.95, 0xb8704e, anim);
    } else {
      // Era 3: Belle Époque European Brasserie
      var cream = 0xf4ead8;
      var green = 0x264d3b;
      var brass = 0xd9b24c;
      g.add(p(h.box(2.32, 1.72, 1.56, cream), 0, 1.04, 0));
      g.add(p(h.box(2.38, 0.68, 1.62, green), 0, 0.52, 0));
      g.add(p(h.box(2.44, 0.09, 1.68, brass, { metalness: 0.55 }), 0, 1.9, 0));
      g.add(p(h.mansardRoof(2.46, 0.78, 1.7, 0x34475c, { flatShading: true }), 0, 1.94, 0));
      h.addDormer(g, -0.58, 2.28, 0.74, 0, cream, 0x34475c);
      h.addDormer(g, 0.58, 2.28, 0.74, 0, cream, 0x34475c);
      // Glowing glass bay windows
      var bay1 = p(h.box(0.62, 0.54, 0.24, 0x264d3b), -0.66, 0.56, 0.86);
      var bay2 = p(h.box(0.62, 0.54, 0.24, 0x264d3b), 0.66, 0.56, 0.86);
      g.add(bay1, bay2);
      h.addWindow(g, -0.66, 0.56, 0.98, 0, 0.48, 0.4, null, null);
      h.addWindow(g, 0.66, 0.56, 0.98, 0, 0.48, 0.4, null, null);
      h.addWindow(g, -0.66, 1.38, 0.79, 0, 0.3, 0.38, null, 0xd94a5a);
      h.addWindow(g, 0, 1.38, 0.79, 0, 0.3, 0.38, null, 0xd94a5a);
      h.addWindow(g, 0.66, 1.38, 0.79, 0, 0.3, 0.38, null, 0xd94a5a);
      // Entrance canopy & streetlamps
      g.add(p(h.box(0.72, 0.08, 0.46, 0x8c2836), 0, 1.02, 1.02, 0.2, 0, 0));
      addLantern(THREE, g, h, -1.36, 0.18, 1.08, 1.5, true);
      addLantern(THREE, g, h, 1.36, 0.18, 1.08, 1.5, true);
      h.addChimney(g, 0.82, 2.35, -0.38, 0.65, 0xa86454, anim);
    }
    return g;
  }

  // =========================================================================
  // 4. CHAPEL (시골 석조 교회 → 로마네스크 성당 → 네오고딕 교회)
  // =========================================================================
  function buildChapel(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = Math.max(1, level || 1);
    addPlinthBox(g, h, 2.35, 2.75, 0.2, 0x8f887d);
    // Front entry steps
    g.add(p(h.box(0.86, 0.14, 0.34, 0xa8a196), 0, 0.07, 1.48));
    var gold = 0xe3b94a;

    if (era === 1) {
      var stone = 0xb5ada0;
      var slate = 0x4d5663;
      g.add(p(h.box(1.78, 1.38, 2.22, stone), 0, 0.89, -0.05));
      g.add(p(h.gableRoof(2.08, 1.18, 2.48, slate, { flatShading: true }), 0, 1.58, -0.05));
      // Stone buttresses
      for (var bz = -0.82; bz <= 0.84; bz += 0.82) {
        g.add(p(h.box(0.22, 1.12, 0.26, 0x9c9487), -0.96, 0.76, bz));
        g.add(p(h.box(0.22, 1.12, 0.26, 0x9c9487), 0.96, 0.76, bz));
      }
      addArchDoor(g, h, 0, 0.2, 1.07, 0.48, 0.62, 0x52341e, 0x8c857a);
      addRoseWindow(THREE, g, h, 0, 1.46, 1.08, 0.26, 0);
      // Wooden bell gable on front ridge
      g.add(p(h.box(0.56, 0.62, 0.24, stone), 0, 2.86, 0.92));
      g.add(p(h.cone(0.11, 0.16, 7, 0xc7993e, { metalness: 0.6 }), 0, 2.84, 0.92));
      g.add(p(h.cyl(0.03, 0.03, 0.42, 6, gold, { metalness: 0.6 }), 0, 3.35, 0.92));
      g.add(p(h.box(0.24, 0.045, 0.045, gold, { metalness: 0.6 }), 0, 3.42, 0.92));
      h.addWindow(g, -0.9, 0.94, -0.35, -Math.PI / 2, 0.2, 0.46, null, null);
      h.addWindow(g, 0.9, 0.94, -0.35, Math.PI / 2, 0.2, 0.46, null, null);
    } else if (era === 2) {
      // Romanesque stone church with tall square bell tower & terracotta roof
      var stone2 = 0xe8dcc6;
      var terra = 0xc2573b;
      g.add(p(h.box(1.9, 1.52, 2.28, stone2), -0.15, 0.96, -0.05));
      g.add(p(h.gableRoof(2.16, 0.92, 2.52, terra, { flatShading: true }), -0.15, 1.72, -0.05));
      // Semicircular apse
      g.add(p(h.cyl(0.68, 0.68, 1.24, 10, stone2), -0.15, 0.82, -1.18));
      g.add(p(h.cone(0.76, 0.46, 10, terra, { flatShading: true }), -0.15, 1.66, -1.18));
      // Tall square Romanesque bell tower
      g.add(p(h.box(0.86, 3.15, 0.86, stone2), 0.78, 1.78, 0.62));
      g.add(p(h.cone(0.68, 0.78, 4, terra, { flatShading: true }), 0.78, 3.74, 0.62, 0, Math.PI / 4, 0));
      g.add(p(h.cyl(0.032, 0.032, 0.45, 6, gold, { metalness: 0.65 }), 0.78, 4.3, 0.62));
      g.add(p(h.box(0.24, 0.05, 0.05, gold, { metalness: 0.65 }), 0.78, 4.38, 0.62));
      addArchDoor(g, h, -0.15, 0.2, 1.1, 0.52, 0.68, 0x5c3820, 0xd4c4a8);
      addRoseWindow(THREE, g, h, -0.15, 1.56, 1.11, 0.28, 0);
      h.addWindow(g, 0.78, 2.86, 1.06, 0, 0.26, 0.46, null, null);
    } else {
      // Era 3: Neo-Gothic tall-spired European church
      var stone3 = 0xe3e6eb;
      var slate3 = 0x35485c;
      var copper = 0x4b9987;
      g.add(p(h.box(1.94, 1.68, 2.38, stone3), 0, 1.04, -0.1));
      g.add(p(h.gableRoof(2.2, 1.24, 2.58, slate3, { flatShading: true }), 0, 1.88, -0.1));
      // Tall front Neo-Gothic spire tower
      g.add(p(h.box(1.04, 2.75, 1.04, stone3), 0, 1.58, 0.74));
      g.add(p(h.cone(0.76, 1.95, 8, copper, { flatShading: true, metalness: 0.35 }), 0, 3.92, 0.74));
      g.add(p(h.cyl(0.032, 0.032, 0.52, 6, gold, { metalness: 0.7 }), 0, 5.1, 0.74));
      g.add(p(h.box(0.28, 0.05, 0.05, gold, { metalness: 0.7 }), 0, 5.2, 0.74));
      addArchDoor(g, h, 0, 0.2, 1.26, 0.52, 0.7, 0x3b4859, 0xcfd4dc);
      addRoseWindow(THREE, g, h, 0, 1.95, 1.27, 0.3, 0);
      h.addWindow(g, -0.98, 1.12, -0.55, -Math.PI / 2, 0.22, 0.62, null, null);
      h.addWindow(g, -0.98, 1.12, 0.12, -Math.PI / 2, 0.22, 0.62, null, null);
      h.addWindow(g, 0.98, 1.12, -0.55, Math.PI / 2, 0.22, 0.62, null, null);
      h.addWindow(g, 0.98, 1.12, 0.12, Math.PI / 2, 0.22, 0.62, null, null);
      if (lv >= 2) {
        addLantern(THREE, g, h, -1.08, 0.2, 1.32, 1.38, true);
        addLantern(THREE, g, h, 1.08, 0.2, 1.32, 1.38, true);
      }
    }
    return g;
  }

  // =========================================================================
  // 5. THEATER (음유시인 극장 → 르네상스 음악당 → 벨에포크 오페라극장)
  // =========================================================================
  function buildTheater(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = Math.max(1, level || 1);

    if (era === 1) {
      // Medieval troubadour wooden amphitheater stage with colorful banners
      addPlinthCyl(g, h, 2.22, 2.35, 0.16, 14, 0x999082);
      // Raised timber stage
      g.add(p(h.box(2.15, 0.44, 1.15, 0x7d5332), 0, 0.38, -0.55));
      // Backdrop wall & pitched timber stage awning
      g.add(p(h.box(2.05, 1.18, 0.16, 0xeadbc2), 0, 1.18, -1.06));
      g.add(p(h.box(1.55, 0.86, 0.06, 0x3b689c), 0, 1.16, -0.96)); // Painted sky backdrop
      g.add(p(h.cyl(0.05, 0.055, 1.48, 6, 0x5c3c22), -0.98, 1.3, -0.08));
      g.add(p(h.cyl(0.05, 0.055, 1.48, 6, 0x5c3c22), 0.98, 1.3, -0.08));
      g.add(p(h.gableRoof(2.38, 0.68, 1.38, 0xb83c34, { flatShading: true }), 0, 1.98, -0.55));
      // Tiered wooden spectator benches in semicircle
      var benches = [-0.65, 0, 0.65];
      for (var b = 0; b < benches.length; b++) {
        var bx = benches[b] * 1.45;
        var bz = 0.72 + (b === 1 ? 0.32 : 0.08);
        g.add(p(h.box(0.88, 0.24, 0.32, 0x8f623a), bx, 0.28, bz, 0, -benches[b] * 0.52, 0));
      }
      addBannerPole(THREE, g, h, -1.25, 0.16, -0.2, 2.15, 0xd4423b, anim, 0.2);
      addBannerPole(THREE, g, h, 1.25, 0.16, -0.2, 2.15, 0xe3b136, anim, 1.8);
      if (lv >= 2) addBannerPole(THREE, g, h, 0, 2.58, -0.55, 0.85, 0x3669a8, anim, 3.1);
    } else if (era === 2) {
      // Renaissance stone concert hall with classical columns & triangular pediment
      addPlinthBox(g, h, 2.95, 2.45, 0.22, 0xcfc3b0);
      var stone = 0xf2e4cc;
      var terra = 0xc25438;
      g.add(p(h.box(2.55, 1.56, 1.88, stone), 0, 1.0, -0.15));
      g.add(p(h.gableRoof(2.82, 0.86, 2.08, terra, { flatShading: true }), 0, 1.78, -0.15));
      // Classical front portico columns & pediment
      for (var cx = -0.9; cx <= 0.91; cx += 0.6) {
        g.add(p(h.cyl(0.11, 0.13, 1.42, 8, 0xfaf2e4), cx, 0.93, 1.02));
      }
      g.add(p(h.box(2.26, 0.2, 0.48, stone), 0, 1.72, 0.96));
      g.add(p(h.gableRoof(2.38, 0.56, 0.56, 0xebd9bc, { flatShading: true }), 0, 1.82, 0.96));
      addArchDoor(g, h, 0, 0.22, 0.79, 0.62, 0.78, 0x5c3720, 0xd9c8ae);
      h.addWindow(g, -0.82, 1.12, 0.8, 0, 0.28, 0.44, null, null);
      h.addWindow(g, 0.82, 1.12, 0.8, 0, 0.28, 0.44, null, null);
      addLantern(THREE, g, h, -1.35, 0.22, 1.12, 1.38, false);
      addLantern(THREE, g, h, 1.35, 0.22, 1.12, 1.38, false);
    } else {
      // Era 3: Belle Époque Grand Opera House
      var cream = 0xf4ecde;
      var gold = 0xe0b648;
      var copper = 0x459482;
      var crimson = 0x992434;
      addPlinthBox(g, h, 3.25, 2.68, 0.26, 0xc8c5be);
      // Wide grand staircase
      g.add(p(h.box(1.95, 0.18, 0.55, 0xe0dcd4), 0, 0.09, 1.52));
      g.add(p(h.box(1.65, 0.16, 0.32, 0xe8e4dc), 0, 0.22, 1.32));
      // Main Beaux-Arts hall + gilded cornice
      g.add(p(h.box(2.86, 1.66, 2.02, cream), 0, 1.09, -0.1));
      g.add(p(h.box(3.0, 0.14, 2.16, gold, { metalness: 0.6, roughness: 0.3 }), 0, 1.94, -0.1));
      g.add(p(h.mansardRoof(2.96, 0.62, 2.12, 0x35485c, { flatShading: true }), 0, 2.0, -0.1));
      // Grand ribbed copper-green dome!
      g.add(p(h.cyl(0.92, 0.96, 0.42, 14, cream), 0, 2.66, -0.15));
      g.add(p(h.sphere(0.94, 14, 10, copper, { metalness: 0.32, roughness: 0.42 }), 0, 2.94, -0.15));
      g.add(p(h.cyl(0.18, 0.24, 0.34, 8, gold, { metalness: 0.65 }), 0, 3.92, -0.15));
      g.add(p(h.sphere(0.14, 7, 6, gold, { metalness: 0.7 }), 0, 4.16, -0.15));
      // Classical 6-column portico + crimson velvet entrance canopy
      for (var oc = -1.1; oc <= 1.11; oc += 0.44) {
        g.add(p(h.cyl(0.09, 0.105, 1.5, 8, 0xfaf5eb), oc, 1.02, 1.05));
      }
      g.add(p(h.box(2.58, 0.22, 0.42, cream), 0, 1.84, 1.0));
      g.add(p(h.gableRoof(2.68, 0.52, 0.48, cream, { flatShading: true }), 0, 1.95, 1.0));
      g.add(p(h.box(1.12, 0.1, 0.56, crimson), 0, 0.98, 1.24, 0.14, 0, 0));
      h.addWindow(g, -0.82, 1.26, 0.92, 0, 0.3, 0.52, null, null);
      h.addWindow(g, 0, 1.26, 0.92, 0, 0.36, 0.56, null, null);
      h.addWindow(g, 0.82, 1.26, 0.92, 0, 0.3, 0.52, null, null);
      addLantern(THREE, g, h, -1.48, 0.26, 1.28, 1.55, true);
      addLantern(THREE, g, h, 1.48, 0.26, 1.28, 1.55, true);
    }
    return g;
  }

  // =========================================================================
  // 6. ABBEY LANDMARK (대성당 수도원, stages level = 0..3)
  // =========================================================================
  function buildAbbey(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = level !== undefined ? level : 0;
    var stone = era === 1 ? 0xc7bdb0 : era === 2 ? 0xebdfc9 : 0xe0e4eb;
    var roof = era === 1 ? 0x4c5361 : era === 2 ? 0xb85239 : 0x35495e;
    var gold = 0xe3b948;

    if (lv <= 0) {
      addSurveySite(g, h, 2.28, stone);
      return g;
    }

    // Raised stepped stone plinth (down to y=-0.25)
    addPlinthBox(g, h, 3.75, 2.85, 0.32, 0x999186);

    if (lv === 1) {
      g.add(p(h.box(3.25, 0.82, 2.15, stone), 0, 0.73, 0));
      addScaffolding(g, h, 1.85, 1.32, 1.95);
      return g;
    }

    // Stage 2+: Vaulted nave + roof + flying buttresses + cloister arches + rose window
    g.add(p(h.box(2.25, 1.82, 2.95, stone), 0, 1.23, 0));
    g.add(p(h.gableRoof(2.54, 1.32, 3.18, roof, { flatShading: true }), 0, 2.14, 0));
    // Flying buttresses along both sides
    for (var fz = -0.95; fz <= 0.96; fz += 0.64) {
      g.add(p(h.box(0.28, 1.55, 0.26, 0xaba396), -1.42, 1.08, fz));
      g.add(p(h.box(0.55, 0.14, 0.18, stone), -1.22, 1.66, fz, 0, 0, 0.58));
      g.add(p(h.box(0.28, 1.55, 0.26, 0xaba396), 1.42, 1.08, fz));
      g.add(p(h.box(0.55, 0.14, 0.18, stone), 1.22, 1.66, fz, 0, 0, -0.58));
    }
    addArchDoor(g, h, 0, 0.32, 1.48, 0.62, 0.82, 0x4d3220, 0x948c80);
    addRoseWindow(THREE, g, h, 0, 1.66, 1.49, 0.42, 0);

    if (lv === 2) {
      // Half-built bell tower + scaffolding
      g.add(p(h.box(0.95, 2.25, 0.95, stone), -0.92, 1.44, 0.96));
      addScaffolding(g, h, 1.55, 1.45, 2.65);
      return g;
    }

    // Stage 3+: Magnificent Gothic Abbey Cathedral (transepts, twin spires, central spire + golden cross)
    g.add(p(h.box(3.38, 1.62, 1.24, stone), 0, 1.13, -0.12));
    g.add(p(h.gableRoof(1.48, 1.02, 3.56, roof, { flatShading: true }), 0, 1.94, -0.12, 0, Math.PI / 2, 0));
    // Twin Gothic front spires
    var tx = [-0.94, 0.94];
    for (var ti = 0; ti < 2; ti++) {
      g.add(p(h.box(0.86, 3.25, 0.86, stone), tx[ti], 1.94, 1.06));
      g.add(p(h.cone(0.66, 1.82, 4, roof, { flatShading: true }), tx[ti], 4.46, 1.06, 0, Math.PI / 4, 0));
      g.add(p(h.cyl(0.035, 0.035, 0.5, 6, gold, { metalness: 0.7 }), tx[ti], 5.56, 1.06));
      g.add(p(h.box(0.24, 0.048, 0.048, gold, { metalness: 0.7 }), tx[ti], 5.64, 1.06));
      h.addWindow(g, tx[ti], 2.96, 1.5, 0, 0.24, 0.56, null, null);
    }
    // Central tall crossing spire
    g.add(p(h.cyl(0.24, 0.34, 1.25, 8, stone), 0, 3.45, -0.12));
    g.add(p(h.cone(0.32, 1.38, 8, era === 3 ? 0x4b9987 : roof, { flatShading: true }), 0, 4.74, -0.12));
    g.add(p(h.cyl(0.032, 0.032, 0.48, 6, gold, { metalness: 0.75 }), 0, 5.62, -0.12));
    g.add(p(h.box(0.26, 0.05, 0.05, gold, { metalness: 0.75 }), 0, 5.7, -0.12));
    addLantern(THREE, g, h, -1.62, 0.32, 1.55, 1.48, era === 3);
    addLantern(THREE, g, h, 1.62, 0.32, 1.55, 1.48, era === 3);
    return g;
  }

  // =========================================================================
  // 7. MANOR LANDMARK (영주의 석조 성채 / 유럽 샤토, stages level = 0..3)
  // =========================================================================
  function buildManor(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = level !== undefined ? level : 0;
    var stone = era === 1 ? 0xaba396 : era === 2 ? 0xe8d8be : 0xf0eadf;
    var roof = era === 1 ? 0x4a5568 : era === 2 ? 0xc25438 : 0x2f4359;

    if (lv <= 0) {
      addSurveySite(g, h, 2.28, stone);
      addBannerPole(THREE, g, h, 1.15, 0.1, 0.85, 1.7, 0xc93b3b, anim, 0.6);
      return g;
    }

    addPlinthBox(g, h, 3.85, 3.0, 0.36, 0x8e877c);

    if (lv === 1) {
      // Curtain wall base & corner tower footings
      g.add(p(h.box(3.15, 0.88, 2.25, stone), 0, 0.8, 0));
      addScaffolding(g, h, 1.92, 1.45, 2.0);
      return g;
    }

    if (lv === 2) {
      // Rising Great Hall + central keep with scaffolding
      g.add(p(h.box(2.95, 1.75, 1.98, stone), 0, 1.24, 0));
      g.add(p(h.gableRoof(3.2, 1.08, 2.22, roof, { flatShading: true }), 0, 2.12, 0));
      g.add(p(h.box(1.38, 2.2, 1.38, stone), 0, 1.46, -0.15));
      addArchDoor(g, h, 0, 0.36, 1.0, 0.64, 0.86, 0x4a301e, 0x80796f);
      addScaffolding(g, h, 1.65, 1.25, 2.8);
      return g;
    }

    // Stage 3+: Completed Grand Keep (Era 1-2) OR Ornate French Château (Era 3)!
    if (era === 3) {
      var gold = 0xe0b648;
      // Symmetrical French Château wings + central mansard pavilion
      g.add(p(h.box(3.38, 1.86, 1.78, stone), 0, 1.29, -0.05));
      g.add(p(h.box(3.52, 0.12, 1.92, gold, { metalness: 0.55 }), 0, 2.24, -0.05));
      g.add(p(h.mansardRoof(3.48, 0.88, 1.88, roof, { flatShading: true }), 0, 2.28, -0.05));
      // Central grand pavilion dome
      g.add(p(h.box(1.24, 2.42, 1.98, 0xf7f2e8), 0, 1.57, -0.05));
      g.add(p(h.mansardRoof(1.36, 1.22, 2.08, roof, { flatShading: true }), 0, 2.78, -0.05));
      g.add(p(h.box(0.86, 0.1, 1.24, gold, { metalness: 0.65 }), 0, 4.02, -0.05));
      // Corner château turrets with conical slate roofs
      var ct = [[-1.68, 0.88], [1.68, 0.88], [-1.68, -0.96], [1.68, -0.96]];
      for (var k = 0; k < ct.length; k++) {
        g.add(p(h.cyl(0.42, 0.46, 2.38, 10, stone), ct[k][0], 1.55, ct[k][1]));
        g.add(p(h.cone(0.56, 1.28, 10, roof, { flatShading: true }), ct[k][0], 3.38, ct[k][1]));
      }
      // Grand balustraded entrance steps & dormers
      g.add(p(h.box(1.35, 0.28, 0.58, 0xe0dad0), 0, 0.22, 1.22));
      h.addDormer(g, -0.96, 2.66, 0.82, 0, stone, roof);
      h.addDormer(g, 0.96, 2.66, 0.82, 0, stone, roof);
      h.addWindow(g, -1.0, 1.56, 0.86, 0, 0.3, 0.52, null, null);
      h.addWindow(g, 0, 1.82, 0.96, 0, 0.36, 0.58, null, null);
      h.addWindow(g, 1.0, 1.56, 0.86, 0, 0.3, 0.52, null, null);
      addBannerPole(THREE, g, h, 0, 4.02, -0.05, 1.15, 0x2f5ea8, anim, 0.8);
      addLantern(THREE, g, h, -1.78, 0.36, 1.46, 1.5, true);
      addLantern(THREE, g, h, 1.78, 0.36, 1.46, 1.5, true);
    } else {
      // Medieval/Renaissance Grand Stone Keep & Corner Watchtowers
      g.add(p(h.box(2.96, 1.82, 1.98, stone), 0, 1.27, 0));
      g.add(p(h.gableRoof(3.2, 1.08, 2.22, roof, { flatShading: true }), 0, 2.18, 0));
      // 4 cylindrical corner watchtowers with conical roofs
      var towers = [[-1.58, 0.94], [1.58, 0.94], [-1.58, -0.94], [1.58, -0.94]];
      for (var t = 0; t < towers.length; t++) {
        g.add(p(h.cyl(0.46, 0.52, 2.68, 10, stone), towers[t][0], 1.7, towers[t][1]));
        g.add(p(h.cone(0.64, 1.18, 10, roof, { flatShading: true }), towers[t][0], 3.62, towers[t][1]));
      }
      // Crenellated Central Keep Tower
      g.add(p(h.box(1.42, 3.05, 1.42, stone), 0, 2.75, -0.12));
      // Battlement merlons
      for (var m = -0.56; m <= 0.58; m += 0.38) {
        g.add(p(h.box(0.22, 0.22, 0.16, stone), m, 4.38, 0.64));
        g.add(p(h.box(0.22, 0.22, 0.16, stone), m, 4.38, -0.88));
      }
      g.add(p(h.cone(1.06, 1.52, 4, roof, { flatShading: true }), 0, 5.04, -0.12, 0, Math.PI / 4, 0));
      addArchDoor(g, h, 0, 0.36, 1.0, 0.68, 0.9, 0x3b281a, 0x7a7368);
      h.addWindow(g, -0.78, 1.54, 1.0, 0, 0.28, 0.42, null, null);
      h.addWindow(g, 0.78, 1.54, 1.0, 0, 0.28, 0.42, null, null);
      h.addWindow(g, 0, 3.32, 0.6, 0, 0.3, 0.46, null, null);
      addBannerPole(THREE, g, h, 0, 5.72, -0.12, 1.08, 0xc93b3b, anim, 0.3);
      addLantern(THREE, g, h, -1.78, 0.36, 1.52, 1.45, false);
      addLantern(THREE, g, h, 1.78, 0.36, 1.52, 1.45, false);
    }
    return g;
  }

  // =========================================================================
  // 8. CLOCK TOWER LANDMARK (대광장 시계탑, stages level = 0..3)
  // =========================================================================
  function buildClockTower(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = level !== undefined ? level : 0;
    var shaftHex = era === 1 ? 0xb5aba0 : era === 2 ? 0xe8d9be : 0xc46b54;
    var trimHex = era === 3 ? 0xf2e9da : 0x9c9487;
    var spireHex = era === 1 ? 0x455061 : era === 2 ? 0xc25438 : 0x459482;
    var gold = 0xe3b948;

    if (lv <= 0) {
      addSurveySite(g, h, 1.85, shaftHex);
      return g;
    }

    // Stepped plaza plinth (down to y=-0.25)
    addPlinthBox(g, h, 2.55, 2.55, 0.32, 0xa8a196);
    g.add(p(h.box(1.92, 0.28, 1.92, trimHex), 0, 0.46, 0));

    if (lv === 1) {
      g.add(p(h.box(1.48, 1.65, 1.48, shaftHex), 0, 1.42, 0));
      addScaffolding(g, h, 1.15, 1.15, 2.35);
      return g;
    }

    // Stage 2+: Tall masonry shaft with pilasters & arched doorway
    g.add(p(h.box(1.46, 2.95, 1.46, shaftHex), 0, 2.08, 0));
    g.add(p(h.box(1.64, 0.16, 1.64, trimHex), 0, 3.55, 0));
    addArchDoor(g, h, 0, 0.6, 0.74, 0.48, 0.68, 0x4f3320, trimHex);
    h.addWindow(g, 0, 2.05, 0.75, 0, 0.26, 0.5, null, null);
    h.addWindow(g, 0, 2.05, -0.75, Math.PI, 0.26, 0.5, null, null);

    if (lv === 2) {
      // Belfry housing under construction
      g.add(p(h.box(1.36, 1.12, 1.36, trimHex), 0, 4.18, 0));
      addScaffolding(g, h, 1.05, 1.05, 4.75);
      return g;
    }

    // Stage 3+: Iconic European Grand Clock Tower with 4 animated clock faces!
    g.add(p(h.box(1.52, 1.18, 1.52, trimHex), 0, 4.22, 0));
    g.add(p(h.box(1.72, 0.16, 1.72, gold, { metalness: 0.6 }), 0, 4.84, 0));

    // 4 Illuminated Clock Faces with animated hour & minute hands!
    var faces = [
      { x: 0, z: 0.79, ry: 0 },
      { x: 0, z: -0.79, ry: Math.PI },
      { x: 0.79, z: 0, ry: Math.PI / 2 },
      { x: -0.79, z: 0, ry: -Math.PI / 2 }
    ];
    for (var fi = 0; fi < faces.length; fi++) {
      var f = faces[fi];
      var cg = new THREE.Group();
      cg.position.set(f.x, 4.22, f.z);
      cg.rotation.y = f.ry;
      // Golden bezel & glowing ivory dial
      cg.add(p(h.cyl(0.49, 0.49, 0.06, 16, gold, { metalness: 0.65 }), 0, 0, 0, Math.PI / 2, 0, 0));
      cg.add(p(h.cyl(0.42, 0.42, 0.08, 16, 0xfff8e3, { emissive: 0xffd98a, emissiveIntensity: 0.55 }), 0, 0, 0.01, Math.PI / 2, 0, 0));
      // Hour hand pivot
      var hourPiv = new THREE.Group();
      hourPiv.position.set(0, 0, 0.065);
      hourPiv.add(p(h.box(0.045, 0.24, 0.02, 0x1f262e), 0, 0.1, 0));
      cg.add(hourPiv);
      // Minute hand pivot
      var minPiv = new THREE.Group();
      minPiv.position.set(0, 0, 0.08);
      minPiv.add(p(h.box(0.032, 0.34, 0.02, 0x1f262e), 0, 0.15, 0));
      cg.add(minPiv);
      cg.add(p(h.sphere(0.045, 6, 5, gold, { metalness: 0.7 }), 0, 0, 0.09));
      g.add(cg);
      if (anim && anim.clockHands) {
        anim.clockHands.push({ hour: hourPiv, minute: minPiv, speed: 0.35 });
      }
    }

    // Open belfry gallery + hanging golden bell
    var bPosts = [[-0.56, -0.56], [0.56, -0.56], [-0.56, 0.56], [0.56, 0.56]];
    for (var bp = 0; bp < bPosts.length; bp++) {
      g.add(p(h.cyl(0.085, 0.095, 0.88, 8, trimHex), bPosts[bp][0], 5.32, bPosts[bp][1]));
    }
    g.add(p(h.cone(0.24, 0.34, 10, gold, { metalness: 0.7, roughness: 0.25 }), 0, 5.36, 0));
    // Tall gilded copper spire
    g.add(p(h.cone(0.92, 2.05, 4, spireHex, { flatShading: true, metalness: 0.35 }), 0, 6.76, 0, 0, Math.PI / 4, 0));
    g.add(p(h.cyl(0.035, 0.04, 0.65, 6, gold, { metalness: 0.75 }), 0, 8.05, 0));
    g.add(p(h.sphere(0.11, 7, 6, gold, { metalness: 0.75 }), 0, 7.98, 0));
    addLantern(THREE, g, h, -1.05, 0.32, 1.05, 1.38, era === 3);
    addLantern(THREE, g, h, 1.05, 0.32, 1.05, 1.38, era === 3);
    return g;
  }

  // =========================================================================
  // 9. OBSERVATORY LANDMARK (왕립 천문·박물관, stages level = 0..3)
  // =========================================================================
  function buildObservatory(THREE, h, era, level, anim) {
    var g = new THREE.Group();
    var lv = level !== undefined ? level : 0;
    var stone = era === 1 ? 0xcbc2b4 : era === 2 ? 0xf0e4ce : 0xebeef2;
    var domeHex = era === 1 ? 0x6b5c4d : era === 2 ? 0x4c8c7c : 0x3f8f7d;
    var brass = 0xd9ad46;

    if (lv <= 0) {
      addSurveySite(g, h, 2.15, stone);
      // Small brass survey astrolabe tripod
      g.add(p(h.cyl(0.04, 0.06, 0.85, 6, brass, { metalness: 0.6 }), 0, 0.52, 0));
      g.add(p(h.sphere(0.16, 8, 6, brass, { metalness: 0.65 }), 0, 1.02, 0));
      return g;
    }

    // Grand circular stepped stone plinth (down to y=-0.25)
    addPlinthCyl(g, h, 2.38, 2.52, 0.3, 18, 0xb5afa5);

    if (lv === 1) {
      g.add(p(h.cyl(1.48, 1.56, 1.12, 16, stone), 0, 0.86, -0.15));
      g.add(p(h.box(1.55, 0.75, 1.05, stone), 0, 0.68, 1.12));
      addScaffolding(g, h, 1.78, 1.65, 2.15);
      return g;
    }

    // Stage 2+: Classical museum entrance pavilion + grand cylindrical rotunda drum
    g.add(p(h.cyl(1.44, 1.52, 2.22, 18, stone), 0, 1.41, -0.22));
    g.add(p(h.cyl(1.56, 1.56, 0.16, 18, brass, { metalness: 0.5 }), 0, 2.54, -0.22));
    // Classical columned museum entrance wing
    g.add(p(h.box(1.92, 1.38, 1.08, stone), 0, 0.99, 1.08));
    for (var mc = -0.72; mc <= 0.73; mc += 0.48) {
      g.add(p(h.cyl(0.085, 0.1, 1.24, 8, 0xfaf6ee), mc, 0.92, 1.72));
    }
    g.add(p(h.box(2.04, 0.16, 0.42, stone), 0, 1.62, 1.66));
    g.add(p(h.gableRoof(2.14, 0.52, 0.52, stone, { flatShading: true }), 0, 1.7, 1.66));
    addArchDoor(g, h, 0, 0.3, 1.62, 0.5, 0.72, 0x3b4859, 0xd4d0c8);
    // Rotunda gallery windows
    for (var wa = 0; wa < 6; wa++) {
      var ang = (wa / 6) * Math.PI * 2 + 0.5;
      h.addWindow(g, Math.sin(ang) * 1.48, 1.68, -0.22 + Math.cos(ang) * 1.48, ang, 0.26, 0.46, null, null);
    }

    if (lv === 2) {
      addScaffolding(g, h, 1.55, 1.55, 3.05);
      return g;
    }

    // Stage 3+: Slowly Rotating Ribbed Copper/Brass Observatory Dome + Telescope Slit!
    var domePivot = new THREE.Group();
    domePivot.position.set(0, 2.58, -0.22);
    // Main copper-patina hemisphere dome
    domePivot.add(p(h.sphere(1.42, 18, 12, domeHex, { metalness: 0.38, roughness: 0.38 }), 0, 0, 0));
    // Brass base ring, mid ring & crown ring (sleek ribbed dome silhouette)
    domePivot.add(p(h.cyl(1.45, 1.48, 0.14, 18, brass, { metalness: 0.65 }), 0, 0.06, 0));
    domePivot.add(p(h.cyl(1.31, 1.35, 0.06, 18, brass, { metalness: 0.65 }), 0, 0.52, 0));
    domePivot.add(p(h.cyl(0.95, 1.0, 0.06, 16, brass, { metalness: 0.65 }), 0, 1.02, 0));
    for (var r = 0; r < 6; r++) {
      var ra = (r / 6) * Math.PI * 2;
      domePivot.add(p(
        h.box(0.05, 0.92, 0.08, brass, { metalness: 0.65 }),
        Math.sin(ra) * 1.24, 0.54, Math.cos(ra) * 1.24,
        -Math.cos(ra) * 0.42, ra, Math.sin(ra) * 0.42
      ));
    }
    // Recessed dark telescope slit & gleaming protruding brass telescope tube!
    domePivot.add(p(h.box(0.46, 1.28, 0.38, 0x1b232e), 0, 0.72, 1.18, -0.35, 0, 0));
    domePivot.add(p(h.cyl(0.14, 0.18, 1.38, 10, brass, { metalness: 0.75, roughness: 0.22 }), 0, 0.88, 1.42, Math.PI * 0.32, 0, 0));
    domePivot.add(p(h.cyl(0.17, 0.16, 0.16, 10, 0x8ad4f5, { emissive: 0x3b8ab8, emissiveIntensity: 0.4 }), 0, 1.24, 2.02, Math.PI * 0.32, 0, 0));
    // Crown finial
    domePivot.add(p(h.sphere(0.14, 8, 6, brass, { metalness: 0.7 }), 0, 1.46, 0));
    g.add(domePivot);
    if (anim && anim.spinners) {
      anim.spinners.push({ mesh: domePivot, axis: 'y', speed: 0.22 });
    }

    addLantern(THREE, g, h, -1.35, 0.3, 1.78, 1.48, true);
    addLantern(THREE, g, h, 1.35, 0.3, 1.78, 1.48, true);
    return g;
  }

  global.V5_BUILDING_BUILDERS_B = {
    market: buildMarket,
    bakery: buildBakery,
    tavern: buildTavern,
    chapel: buildChapel,
    theater: buildTheater,
    abbey: buildAbbey,
    manor: buildManor,
    clock_tower: buildClockTower,
    observatory: buildObservatory
  };
})(typeof window !== 'undefined' ? window : globalThis);
