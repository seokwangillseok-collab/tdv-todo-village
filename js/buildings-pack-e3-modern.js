/* TDV modern Europe. Facades face +Z and dimensions are in tile units.
 * Geometry and materials come from the renderer's building helper cache. */
(function (root) {
  'use strict';

  const PI = Math.PI;
  const CREAM = 0xe5cda9, IVORY = 0xf5e4c4, STONE = 0xa89a85;
  const BRICK = 0x91493a, SLATE = 0x343f55, IRON = 0x263037;
  const GOLD = 0xd4a650, WINE = 0x822c43, COPPER = 0x578f7a;
  const GREEN = 0x244c3e, WOOD = 0x775039, DARK = 0x302624;
  const CAST = { metalness: 0.52, roughness: 0.42 };
  const GLASS = { transparent: true, opacity: 0.43, roughness: 0.21 };
  const LAMP = { emissive: 0xffb14e, emissiveIntensity: 0.78, roughness: 0.35 };
  const PAINT = { noTex: true };

  function repeat(n, fn) {
    for (let i = 0; i < n; i++) fn(i);
  }

  function makeBuilder(width, depth, design, baseZ = 0) {
    return function (THREE, h, era, level, anim) {
      const s = workshop(THREE, h, level, anim || {});
      const stone = [0xa09785, 0x9e9687, 0x929191][era - 1] || STONE;
      s.box(width, 0.25, depth, stone, 0, -0.25, baseZ);
      s.box(width + 0.045, 0.055, depth + 0.045, STONE, 0, 0, baseZ);
      design(s);
      return s.group;
    };
  }

  function workshop(THREE, h, level, anim) {
    const group = new THREE.Group();

    function place(mesh, x, y, z, parent = group) {
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    }
    function pivot(x, y, z, parent) {
      return place(new THREE.Group(), x, y, z, parent);
    }
    function box(w, height, d, color, x, y, z, opts, parent) {
      return place(h.box(w, height, d, color, opts), x, y + height / 2, z, parent);
    }
    function tube(rt, rb, height, color, x, y, z, sides = 16, opts, parent) {
      return place(h.cyl(rt, rb, height, sides, color, opts), x, y + height / 2, z, parent);
    }
    function cone(r, height, color, x, y, z, sides = 16, opts, parent) {
      return place(h.cone(r, height, sides, color, opts), x, y + height / 2, z, parent);
    }
    function ball(r, color, x, y, z, opts, parent) {
      return place(h.sphere(r, 12, 8, color, opts), x, y, z, parent);
    }
    function disc(r, depth, color, x, y, z, opts, parent) {
      const mesh = place(h.cyl(r, r, depth, 24, color, opts), x, y, z, parent);
      mesh.rotation.x = PI / 2;
      return mesh;
    }
    function beam(a, b, size, color, opts, parent, thickness = size) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const length = Math.hypot(dx, dy, dz);
      const mesh = h.box(size, thickness, length, color, opts);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = Math.atan2(dx, dz);
      mesh.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz));
      return place(mesh, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, parent);
    }
    function roof(kind, w, height, d, color, x, y, z) {
      return place(h[kind](w, height, d, color), x, y, z);
    }
    function window(x, y, z, w, height, rot = 0, flower) {
      h.addWindow(group, x, y, z, rot, w, height, undefined, flower);
    }
    function dormer(x, y, z, rot = 0) {
      h.addDormer(group, x, y, z, rot, IVORY, SLATE);
    }
    function track(key, item) {
      if (anim[key]) anim[key].push(item);
      return item;
    }
    function pane(w, tall, x, y, z, depth = 0.025, parent) {
      const mesh = box(w, tall, depth, 0xfed08e, x, y, z, PAINT, parent);
      mesh.material = h.winMat();
      mesh.castShadow = false;
      return mesh;
    }
    function glassPanel(a, b, width, color) {
      const mesh = beam(a, b, width, color, GLASS, group, 0.014);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      return mesh;
    }
    function arch(x, y, z, w, straight, trim = CREAM, color = 0xd9a060, rot = 0, opts = LAMP) {
      const p = pivot(x, y, z);
      p.rotation.y = rot;
      const r = w / 2;
      const rim = 0.045;
      box(w + rim * 2, straight, 0.052, trim, 0, 0, 0, PAINT, p);
      disc(r + rim, 0.052, trim, 0, straight, 0, PAINT, p);
      box(w, straight, 0.026, color, 0, 0, 0.027, opts, p);
      disc(r, 0.026, color, 0, straight, 0.027, opts, p);
      box(0.022, straight + r - 0.012, 0.022, IRON, 0, 0.008, 0.044, CAST, p);
      box(w, 0.022, 0.022, IRON, 0, straight - 0.013, 0.044, CAST, p);
      box(w + 0.13, 0.044, 0.1, trim, 0, -0.035, 0.016, PAINT, p);
      return p;
    }
    function cornice(w, d, x, y, z, color = CREAM) {
      box(w, 0.065, d, color, x, y, z);
      box(w + 0.08, 0.038, d + 0.08, IVORY, x, y + 0.065, z);
    }
    function rail(a, b, y, height, count, color = IRON) {
      beam([a[0], y + height, a[1]], [b[0], y + height, b[1]], 0.028, color, CAST);
      beam([a[0], y + 0.04, a[1]], [b[0], y + 0.04, b[1]], 0.021, color, CAST);
      repeat(count, i => {
        const f = i / (count - 1);
        const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
        tube(0.012, 0.015, height, color, x, y, z, 6, CAST);
        if (i % 2 === 0) ball(0.018, color, x, y + height, z, CAST);
      });
    }
    function balcony(x, y, z, width) {
      box(width, 0.055, 0.26, STONE, x, y, z + 0.11);
      const a = x - width / 2 + 0.02, b = x + width / 2 - 0.02;
      rail([a, z + 0.225], [b, z + 0.225], y + 0.055, 0.18, 8);
      rail([a, z + 0.225], [a, z + 0.015], y + 0.055, 0.18, 3);
      rail([b, z + 0.225], [b, z + 0.015], y + 0.055, 0.18, 3);
    }
    function lamp(x, y, z, height = 0.61, color = IRON) {
      tube(0.036, 0.053, 0.105, color, x, y, z, 8, CAST);
      tube(0.019, 0.03, height, color, x, y + 0.06, z, 8, CAST);
      const top = y + height + 0.055;
      tube(0.071, 0.043, 0.125, 0xffcf87, x, top, z, 4, LAMP).rotation.y = PI / 4;
      cone(0.087, 0.065, color, x, top + 0.125, z, 4, CAST).rotation.y = PI / 4;
      ball(0.019, GOLD, x, top + 0.19, z, CAST);
    }
    function flag(x, y, z, color, hanging = false) {
      tube(0.014, 0.014, 0.29, GOLD, x, y - 0.16, z, 8, CAST);
      ball(0.025, GOLD, x, y + 0.13, z, CAST);
      const p = pivot(x, y + 0.07, z);
      if (hanging) {
        box(0.27, 0.027, 0.032, GOLD, 0, 0, 0, CAST, p);
        box(0.225, 0.49, 0.022, color, 0, -0.49, 0, PAINT, p);
        box(0.226, 0.027, 0.025, GOLD, 0, -0.49, 0, CAST, p);
        disc(0.058, 0.022, GOLD, 0, -0.2, 0.014, CAST, p);
      } else {
        box(0.254, 0.14, 0.022, color, 0.127, -0.145, 0, PAINT, p);
        box(0.254, 0.028, 0.025, GOLD, 0.127, -0.145, 0, CAST, p);
      }
      track('banners', { mesh: p, phase: x * 2 });
    }
    function chimney(x, y, z, height, r) {
      tube(r * 0.78, r, height, BRICK, x, y, z, 14);
      tube(r * 1.17, r * 1.17, 0.09, BRICK, x, y + 0.04, z, 14);
      tube(r * 0.9, r * 0.9, 0.065, STONE, x, y + height - 0.1, z, 14);
      tube(r, r * 0.84, 0.065, IRON, x, y + height - 0.025, z, 14);
      tube(r * 0.66, r * 0.66, 0.012, DARK, x, y + height + 0.038, z, 14);
      track('chimneys', { x, y: y + height + 0.09, z });
    }
    function cupola(x, y, z, r, color, base = STONE) {
      tube(r, r, r * 0.27, base, x, y, z, 16);
      tube(r * 1.06, r * 1.06, r * 0.09, color, x, y + r * 0.23, z, 16, CAST);
      const dome = ball(r, color, x, y + r * 0.32, z, CAST);
      dome.scale.y = 0.72;
      tube(r * 0.13, r * 0.18, r * 0.36, color, x, y + r, z, 12, CAST);
      ball(r * 0.095, GOLD, x, y + r * 1.37, z, CAST);
      return dome;
    }
    function table(x, y, z, color = WOOD, barrel = false) {
      if (barrel) {
        tube(0.086, 0.068, 0.15, WOOD, x, y, z, 10);
        tube(0.068, 0.086, 0.15, WOOD, x, y + 0.15, z, 10);
        [0.05, 0.225].forEach(hh => tube(0.083, 0.083, 0.026, IRON, x, y + hh, z, 10, CAST));
      } else {
        tube(0.022, 0.055, 0.3, IRON, x, y, z, 8, CAST);
      }
      tube(0.132, 0.125, 0.028, color, x, y + 0.3, z, 14);
      tube(0.024, 0.016, 0.044, IVORY, x + 0.034, y + 0.328, z, 8, PAINT);
      [-1, 1].forEach(side => {
        const sx = x + side * 0.22;
        tube(0.024, 0.038, 0.15, IRON, sx, y, z, 6, CAST);
        tube(0.06, 0.06, 0.023, color, sx, y + 0.15, z, 10);
        if (!barrel) beam([sx + side * 0.04, y + 0.15, z], [sx + side * 0.075, y + 0.29, z], 0.028, IRON, CAST);
      });
    }
    function planter(x, y, z, r = 0.085) {
      tube(r, r * 0.68, r * 1.35, 0xb06145, x, y, z, 10);
      ball(r * 0.89, 0x517444, x, y + r * 1.7, z);
    }

    return { group, h, level, place, pivot, box, tube, cone, ball, disc, beam, roof, window,
      dormer, track, pane, glassPanel, arch, cornice, rail, balcony, lamp, flag, chimney, cupola, table, planter };
  }

  const patisserie = makeBuilder(2.15, 2.02, s => {
    const rose = 0xd99799, front = 0.52, center = -0.19;
    s.box(1.82, 0.86, 1.42, rose, 0, 0.055, center);
    s.box(1.82, 0.7, 1.42, IVORY, 0, 0.915, center);
    s.cornice(1.91, 1.51, 0, 0.865, center);
    s.cornice(1.94, 1.54, 0, 1.58, center);
    s.roof('mansardRoof', 1.94, 0.46, 1.54, SLATE, 0, 1.68, center);
    [-0.55, 0, 0.55].forEach(x => s.window(x, 1.27, front, 0.235, 0.335, 0, s.level >= 2 ? rose : undefined));
    s.window(0.916, 1.27, -0.28, 0.27, 0.335, PI / 2);
    [-0.47, 0.47].forEach(x => s.dormer(x, 1.87, 0.36));
    s.arch(0.57, 0.11, front + 0.035, 0.32, 0.42, GOLD, 0x8d5553);
    s.box(1.0, 0.54, 0.074, GOLD, -0.26, 0.17, front + 0.025, CAST);
    s.pane(0.925, 0.465, -0.26, 0.207, front + 0.065);
    [-0.56, -0.26, 0.04].forEach((x, i) => {
      s.box(0.018, 0.46, 0.034, GOLD, x + 0.14, 0.206, front + 0.083, CAST);
      s.tube(0.069, 0.075, 0.026, IVORY, x, 0.275, front + 0.083, 12, PAINT);
      s.ball(0.044, i % 2 ? 0xb45565 : 0xd39451, x, 0.33, front + 0.103);
    });
    s.arch(0.92, 0.2, -0.24, 0.61, 0.28, GOLD, 0xe7ae65, PI / 2);
    repeat(12, i => {
      const x = -0.8 + 0.128 * i, color = i % 2 ? IVORY : rose;
      s.beam([x, 0.82, front], [x, 0.69, front + 0.29], 0.13, color, PAINT, s.group, 0.025);
      s.box(0.13, 0.062, 0.025, color, x, 0.632, front + 0.29, PAINT);
    });
    [-0.89, 0.89].forEach(x => s.box(0.11, 0.78, 0.08, CREAM, x, 0.06, front + 0.014));
    s.table(-0.46, 0.055, 0.82, 0xf2d5a6);
    if (s.level >= 3) s.planter(0.86, 0.055, 0.79);
  });

  const tailor_salon = makeBuilder(2.14, 1.96, s => {
    const z = 0.59;
    s.box(1.91, 1.64, 1.44, CREAM, 0, 0.055, -0.13);
    s.cornice(1.99, 1.51, 0, 0.96, -0.13);
    s.cornice(2.03, 1.56, 0, 1.66, -0.13);
    s.roof('mansardRoof', 2.03, 0.51, 1.56, SLATE, 0, 1.76, -0.13);
    [-0.61, 0.61].forEach(x => {
      s.arch(x, 0.13, z + 0.018, 0.41, 0.49, IVORY);
      s.arch(x, 1.098, z + 0.018, 0.29, 0.28, IVORY, 0xdeb886);
      s.balcony(x, 1.025, z, 0.61);
      s.dormer(x, 1.98, 0.45);
      s.box(0.035, 0.32, 0.037, GOLD, x, 0.21, z + 0.09, CAST);
      s.cone(0.088, 0.18, x < 0 ? WINE : 0x528276, x, 0.22, z + 0.095, 10);
    });
    s.arch(0, 0.067, z + 0.027, 0.32, 0.56, IVORY, 0x643b41);
    s.flag(0, 1.67, 0.84, WINE, true);
    s.beam([0, 1.66, z], [0, 1.73, 0.85], 0.021, IRON, CAST);
    [-0.965, 0.965].forEach(x => {
      repeat(6, i => s.box(0.16, 0.114, 0.12, IVORY, x * 0.956, 0.08 + 0.14 * i, z));
      s.arch(x, 0.28, -0.12, 0.39, 0.35, IVORY, 0xcda577, Math.sign(x) * PI / 2);
    });
    if (s.level >= 2) [-1, 1].forEach(sign => s.planter(sign * 0.32, 0.055, 0.82));
  });

  const photo_studio = makeBuilder(2.12, 1.92, s => {
    const z0 = -0.74, z1 = 0.73, y0 = 1.88, y1 = 1.03, frame = 0x486469;
    s.box(1.83, 0.94, 1.47, CREAM, 0, 0.055, -0.005);
    s.cornice(1.91, 1.55, 0, 0.93, -0.005);
    s.box(1.82, 0.83, 0.065, CREAM, 0, 1.03, z0 + 0.03);
    [-0.9, 0.9].forEach(x => {
      s.beam([x, y0, z0], [x, y1, z1], 0.046, frame, CAST);
      s.beam([x, y1, z0], [x, y1, z1], 0.048, frame, CAST);
      s.box(0.06, 0.8, 0.06, frame, x, y1, z0);
      [0.33, 0.66].forEach(f => s.box(0.032, (y0 - y1) * (1 - f), 0.032, frame, x, y1, z0 + (z1 - z0) * f, CAST));
    });
    repeat(6, i => {
      const x = -0.75 + i * 0.3;
      s.glassPanel([x, y0, z0], [x, y1, z1], 0.296, 0x92d7d7);
      s.beam([x - 0.15, y0 + 0.006, z0], [x - 0.15, y1 + 0.006, z1], 0.028, frame, CAST);
    });
    [0, 0.33, 0.66, 1].forEach(f => {
      const y = y0 + (y1 - y0) * f, z = z0 + (z1 - z0) * f;
      s.box(1.85, 0.032, 0.04, frame, 0, y - 0.008, z, CAST);
    });
    s.arch(0.55, 0.09, 0.75, 0.31, 0.53, IVORY, 0x847460);
    s.arch(-0.31, 0.19, 0.75, 0.68, 0.36, IVORY);
    s.arch(0.93, 0.27, -0.18, 0.44, 0.33, IVORY, 0xd9a060, PI / 2);
    s.box(0.9, 0.158, 0.075, frame, -0.24, 0.77, 0.758, PAINT);
    [0.065, 0.034].forEach((r, i) => s.disc(r, 0.026, i ? IRON : GOLD, -0.24, 0.849, 0.811, CAST));
    // A plate camera and tripod visible through the front roof panes.
    s.box(0.21, 0.18, 0.18, WOOD, 0.24, 1.28, 0.2);
    s.disc(0.064, 0.12, DARK, 0.24, 1.37, 0.31, CAST);
    [[0.1, 0.29], [0.39, 0.29], [0.24, 0.03]].forEach(([x, z]) =>
      s.beam([x, 1.03, z], [0.24, 1.3, 0.2], 0.026, IRON, CAST));
    s.lamp(-0.83, 0.055, 0.87);
    if (s.level >= 3) s.planter(0.82, 0.055, 0.85);
  });

  function barrelRoof(s, half, rise, y, near, far, frame, glass, steps = 10) {
    const point = (i, z) => [-half * Math.cos(i * PI / steps), y + rise * Math.sin(i * PI / steps), z];
    // The roof panels span along Z. Their width and roll follow the chord of the arch.
    repeat(steps, i => {
      const a = point(i, near), b = point(i + 1, near);
      const x = (a[0] + b[0]) / 2, hh = (a[1] + b[1]) / 2;
      const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const pane = s.glassPanel([x, hh, far], [x, hh, near], width, glass);
      pane.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
      s.beam(point(i, far), a, 0.024, frame, CAST);
      repeat(4, rib => {
        const z = near + (far - near) * rib / 3;
        s.beam(point(i, z), point(i + 1, z), 0.032, frame, CAST);
      });
    });
    s.beam(point(steps, far), point(steps, near), 0.024, frame, CAST);
  }

  const bookshop_arcade = makeBuilder(2.76, 1.98, s => {
    const front = 0.78, back = -0.82;
    [-1, 1].forEach(sign => {
      const x = 1.0 * sign;
      s.box(0.68, 1.51, 1.6, CREAM, x, 0.055, -0.02);
      s.cornice(0.74, 1.65, x, 1.48, -0.02);
      s.roof('mansardRoof', 0.74, 0.34, 1.65, SLATE, x, 1.58, -0.02);
      s.arch(x, 0.12, front + 0.023, 0.38, 0.48, IVORY);
      s.window(x, 1.15, front + 0.013, 0.27, 0.31);
      [0.45, 0.0, -0.45].forEach(z => {
        s.arch(0.656 * sign, 0.13, z, 0.28, 0.41, STONE, 0xd9a060, -sign * PI / 2);
      });
      s.box(0.067, 1.49, 0.083, IVORY, 0.655 * sign, 0.055, front + 0.014);
      s.box(0.065, 0.11, 1.61, IRON, 0.66 * sign, 1.27, -0.02, CAST);
    });
    barrelRoof(s, 0.67, 0.51, 1.35, front + 0.034, back, IRON, 0x99d4d3);
    s.box(1.32, 0.05, 1.59, 0xbab1a1, 0, 0.055, -0.02);
    repeat(7, i => {
      const z = -0.68 + i * 0.22;
      [-1, 1].forEach(sign => s.box(0.15, 0.012, 0.155, 0x7f8383, 0.4 * sign, 0.102, z + sign * 0.05));
    });
    [0.53, -0.17].forEach(z => {
      s.box(0.024, 0.22, 0.024, IRON, 0, 1.61, z, CAST);
      s.ball(0.074, 0xffd492, 0, 1.56, z, LAMP);
    });
    s.box(0.57, 0.13, 0.064, GREEN, 0, 1.35, front + 0.06, PAINT);
    [-0.19, 0, 0.19].forEach(x => s.disc(0.027, 0.022, GOLD, x, 1.415, front + 0.1, CAST));
    if (s.level >= 2) [-1, 1].forEach(sign => s.planter(0.53 * sign, 0.06, 0.88));
  });


  const newspaper_hq = makeBuilder(2.46, 1.98, s => {
    const z = 0.65;
    s.box(2.18, 2.09, 1.52, BRICK, 0, 0.055, -0.11);
    [0.69, 1.36, 2.075].forEach(y => s.cornice(2.22, 1.56, 0, y, -0.11));
    s.roof('mansardRoof', 2.28, 0.47, 1.6, SLATE, 0, 2.17, -0.11);
    s.cupola(0, 2.54, -0.15, 0.48, SLATE);
    [-0.7, 0.7].forEach(x => {
      s.arch(x, 0.11, z + 0.02, 0.49, 0.31, IVORY, 0xffbf6c);
      s.arch(x, 0.88, z + 0.02, 0.33, 0.21, CREAM);
      s.window(x, 1.76, z + 0.02, 0.32, 0.35);
      s.dormer(x, 2.36, 0.48);
    });
    s.arch(0, 0.062, z + 0.024, 0.49, 0.34, IVORY, 0x5e4436);
    [1.08, 1.76].forEach(y => s.window(0, y, z + 0.028, 0.32, 0.34));
    [-1, 1].forEach(sign => {
      repeat(11, i => s.box(0.16 + (i % 2) * 0.065, 0.101, 0.11, CREAM, sign * 1.045, 0.1 + i * 0.171, z));
      s.window(sign * 1.095, 1.73, -0.09, 0.34, 0.32, sign * PI / 2);
    });
    s.box(0.74, 0.53, 0.21, CREAM, 0, 2.16, 0.57);
    s.roof('gableRoof', 0.84, 0.21, 0.25, IVORY, 0, 2.69, 0.57);
    s.disc(0.206, 0.05, IRON, 0, 2.457, 0.692, CAST);
    s.disc(0.177, 0.027, IVORY, 0, 2.457, 0.729, PAINT);
    repeat(12, i => {
      const a = i * PI / 6, x = Math.sin(a) * 0.151, y = Math.cos(a) * 0.151;
      const tick = s.box(0.012, 0.027, 0.012, IRON, x, 2.457 + y - 0.0135, 0.749);
      tick.rotation.z = -a;
    });
    const minute = s.pivot(0, 2.457, 0.765), hour = s.pivot(0, 2.457, 0.777);
    s.box(0.015, 0.134, 0.012, IRON, 0, 0, 0, CAST, minute);
    s.box(0.022, 0.092, 0.012, IRON, 0, 0, 0, CAST, hour);
    minute.rotation.z = -0.34;
    hour.rotation.z = 1.55;
    s.track('clockHands', { minute, hour, speed: 0.28 });
    if (s.level >= 2) s.lamp(0.97, 0.055, 0.85);
  });

  const telegraph_tower = makeBuilder(1.94, 1.84, s => {
    const z = 0.62, base = 1.49, center = -0.1;
    s.box(1.58, 1.17, 1.36, BRICK, 0, 0.055, -0.06);
    s.cornice(1.66, 1.44, 0, 1.19, -0.06);
    s.roof('mansardRoof', 1.68, 0.26, 1.46, SLATE, 0, 1.28, -0.06);
    s.arch(0, 0.062, z + 0.02, 0.34, 0.49, CREAM, 0x986445);
    [-0.52, 0.52].forEach(x => {
      s.arch(x, 0.28, z + 0.02, 0.27, 0.32, CREAM);
      s.box(0.1, 1.13, 0.07, CREAM, x * 1.43, 0.055, z + 0.005);
    });
    const tiers = 4, rise = 0.37;
    repeat(tiers, i => {
      const r = 0.33 - i * 0.064, next = r - 0.064, y = base + i * rise;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      corners.forEach(([x, z], side) => {
        const [xx, zz] = corners[(side + 1) % corners.length];
        const a = [r * x, y, center + r * z], b = [next * x, y + rise, center + next * z];
        const c = [r * xx, y, center + r * zz], d = [next * xx, y + rise, center + next * zz];
        s.beam(a, b, 0.044, IRON, CAST);
        s.beam(a, c, 0.042, IRON, CAST);
        s.beam(a, d, 0.022, IRON, CAST);
        s.beam(c, b, 0.022, IRON, CAST);
      });
    });
    const top = base + tiers * rise;
    s.box(0.32, 0.075, 0.32, IRON, 0, top - 0.025, center, CAST);
    s.tube(0.023, 0.034, 0.43, IRON, 0, top, center, 8, CAST);
    s.ball(0.073, 0xff5140, 0, top + 0.47, center,
      { emissive: 0xf84124, emissiveIntensity: 1.2 });
    s.cone(0.085, 0.065, IRON, 0, top + 0.51, center, 8, CAST);
    const signal = s.pivot(0, top + 0.2, center + 0.051);
    s.box(0.96, 0.08, 0.048, IRON, 0, -0.04, 0, CAST, signal);
    [-1, 1].forEach(sign => s.box(0.24, 0.145, 0.057, sign < 0 ? IVORY : 0xb14035, sign * 0.4, -0.0725, 0, PAINT, signal));
    s.track('spinners', { mesh: signal, axis: 'z', speed: 0.55 });
    if (s.level >= 3) s.lamp(-0.69, 0.055, 0.75);
  });

  const water_tower = makeBuilder(1.98, 1.86, s => {
    const radius = 0.66, tank = 0.77, center = -0.06;
    s.tube(0.72, 0.77, 0.16, STONE, 0, 0.055, center);
    s.tube(0.58, radius, 1.6, BRICK, 0, 0.215, center, 24);
    s.tube(radius, radius, 0.062, CREAM, 0, 0.32, center, 24);
    s.tube(0.7, 0.56, 0.2, BRICK, 0, 1.63, center, 24);
    s.tube(0.7, 0.7, 0.46, BRICK, 0, 1.83, center, 24);
    s.tube(0.73, 0.73, 0.062, CREAM, 0, 1.84, center, 24);
    repeat(12, i => {
      const a = i * PI / 6, x = Math.sin(a), z = Math.cos(a);
      s.arch(x * 0.703, 1.93, center + z * 0.703, 0.225, 0.18, CREAM, 0x9e744f, a);
      s.box(0.055, 0.16, 0.055, CREAM, x * 0.62, 1.67, center + z * 0.62).rotation.y = a;
    });
    s.arch(0, 0.218, center + radius + 0.016, 0.3, 0.39, CREAM, 0x604537);
    s.tube(0.81, 0.74, 0.105, CREAM, 0, 2.29, center, 24);
    s.tube(tank, tank, 0.43, 0x435052, 0, 2.39, center, 24, CAST);
    [2.41, 2.60, 2.78].forEach(y => s.tube(0.784, 0.784, 0.036, IRON, 0, y, center, 24, CAST));
    repeat(s.level >= 2 ? 24 : 16, i => {
      const a = i * 2 * PI / (s.level >= 2 ? 24 : 16);
      [2.48, 2.73].forEach(y => s.ball(0.019, STONE, 0.768 * Math.sin(a), y, center + 0.768 * Math.cos(a), CAST));
    });
    s.cone(0.835, 0.57, SLATE, 0, 2.81, center, 24);
    s.tube(0.026, 0.05, 0.19, IRON, 0, 3.33, center, 8, CAST);
    s.ball(0.042, GOLD, 0, 3.52, center, CAST);
  });

  const iron_foundry = makeBuilder(2.75, 2.03, s => {
    const z = 0.59;
    s.box(2.37, 1.22, 1.57, BRICK, 0, 0.055, -0.2);
    s.roof('gableRoof', 2.47, 0.58, 1.67, SLATE, 0, 1.275, -0.2);
    s.box(0.49, 0.18, 1.11, IRON, 0, 1.73, -0.19, CAST);
    s.roof('gableRoof', 0.58, 0.16, 1.22, SLATE, 0, 1.91, -0.19);
    [-0.88, 0.88].forEach(x => {
      s.chimney(x, 1.23, -0.67, x < 0 ? 1.48 : 1.68, 0.17);
      s.arch(x, 0.23, z + 0.024, 0.32, 0.45, STONE, 0xe6914d);
      s.box(0.11, 1.18, 0.09, 0x773f36, x * 1.28, 0.06, z + 0.021);
    });
    s.arch(0, 0.11, z + 0.065, 0.92, 0.58, 0xaaa08b, 0x3d302b, 0, CAST);
    // Independent emissive material keeps the furnace pulse local to this mesh.
    const hot = s.h.mat(0xff743a, { emissive: 0xff460e, emissiveIntensity: 1.1 });
    const fire = s.box(0.77, 0.37, 0.048, 0xff743a, 0, 0.134, z + 0.131, PAINT);
    fire.material = typeof hot.clone === 'function' ? hot.clone() : hot;
    s.track('glowEmbers', fire);
    repeat(5, i => s.box(0.033, 0.4, 0.033, IRON, -0.31 + i * 0.155, 0.12, z + 0.168, CAST));
    s.box(0.83, 0.047, 0.033, IRON, 0, 0.37, z + 0.17, CAST);
    s.box(0.89, 0.052, 0.23, IRON, 0, 0.055, 0.76, CAST);
    [-0.86, 0.86].forEach(x => {
      repeat(3, i => s.box(0.29 - i * 0.038, 0.062, 0.17, 0x50585a, x, 0.055 + i * 0.064, 0.86, CAST));
    });
    if (s.level >= 2) s.lamp(1.14, 0.055, 0.87, 0.48);
  });

  const locomotive_shed = makeBuilder(2.78, 2.27, s => {
    [-1, 0, 1].forEach(i => {
      const x = i * 0.84, z = -0.14 - Math.abs(i) * 0.15, face = z + 0.695;
      s.box(0.84, 1.09, 1.39, BRICK, x, 0.055, z);
      s.cornice(0.87, 1.43, x, 1.105, z, STONE);
      s.roof('gableRoof', 0.89, 0.3, 1.45, SLATE, x, 1.2, z);
      s.arch(x, 0.081, face + 0.019, 0.57, 0.58, CREAM, i ? 0xc16839 : 0x634a40);
      s.disc(0.067, 0.022, STONE, x, 1.34, face + 0.034, PAINT);
      repeat(5, j => s.box(0.56, 0.03, 0.064, DARK, x, 0.055, face + 0.073 + 0.102 * j));
      [-0.158, 0.158].forEach(dx => s.box(0.03, 0.031, 0.59, 0x929999, x + dx, 0.077, face + 0.26, CAST));
    });
    s.chimney(-1.04, 1.21, -0.72, 1.12, 0.135);
    s.box(0.39, 0.12, 0.62, IRON, 0, 0.18, 0.8, CAST);
    [-0.192, 0.192].forEach(x => {
      [0.66, 0.92].forEach(z => {
        const wheel = s.disc(0.103, 0.037, WINE, x, 0.19, z, CAST);
        wheel.rotation.set(0, 0, PI / 2);
      });
    });
    const boiler = s.tube(0.177, 0.177, 0.59, GREEN, 0, 0.132, 0.8, 20, CAST);
    boiler.rotation.x = PI / 2;
    s.disc(0.178, 0.052, IRON, 0, 0.427, 1.097, CAST);
    s.disc(0.126, 0.036, 0x535b59, 0, 0.427, 1.121, CAST);
    s.tube(0.049, 0.063, 0.21, IRON, 0, 0.56, 0.96, 10, CAST);
    s.tube(0.075, 0.06, 0.037, IRON, 0, 0.76, 0.96, 10, CAST);
    s.box(0.416, 0.08, 0.053, WINE, 0, 0.187, 1.089, CAST);
    s.ball(0.041, 0xffdb94, 0, 0.585, 1.07, LAMP);
    if (s.level >= 3) s.lamp(1.28, 0.055, 0.91, 0.53);
  });

  const brewery_hall = makeBuilder(2.68, 2.12, s => {
    const z = 0.5;
    s.box(2.05, 1.29, 1.49, BRICK, -0.18, 0.055, -0.245);
    s.cornice(2.11, 1.55, -0.18, 1.29, -0.245, STONE);
    s.roof('gableRoof', 2.16, 0.41, 1.6, SLATE, -0.18, 1.38, -0.245);
    [-0.86, -0.22, 0.42].forEach((x, i) => {
      s.arch(x, i === 1 ? 0.07 : 0.26, z + 0.023, 0.39, 0.5, CREAM);
      s.box(0.36, 0.083, 0.06, CREAM, x, 1.09, z + 0.025);
    });
    s.box(0.55, 0.89, 0.96, STONE, 0.96, 0.055, -0.35);
    s.roof('gableRoof', 0.63, 0.22, 1.04, 0x724332, 0.96, 0.94, -0.35);
    const kiln = s.pivot(0.96, 0, -0.35);
    s.h.addHalfTimber(kiln, 0.55, 0.44, 0.96, 0.51, 0x654132);
    s.arch(0.961, 0.075, 0.148, 0.27, 0.36, CREAM, 0xad6940);
    s.chimney(0.97, 1.08, -0.45, 0.88, 0.13);
    s.cupola(-0.2, 1.72, -0.27, 0.48, 0xb37147, 0x7a5340);
    s.tube(0.49, 0.49, 0.037, COPPER, -0.2, 1.855, -0.27, 16, CAST);
    s.table(-0.77, 0.055, 0.79, WOOD, true);
    s.table(0.44, 0.055, 0.8, WOOD, true);
    if (s.level >= 2) s.planter(1.17, 0.055, 0.77);
  });


  function palm(s, x, y, z) {
    s.tube(0.16, 0.11, 0.19, 0xb67e52, x, y, z, 12);
    s.tube(0.023, 0.033, 0.63, WOOD, x, y + 0.17, z, 8);
    repeat(7, i => {
      const a = i * 2 * PI / 7, dx = Math.cos(a), dz = Math.sin(a);
      const crown = [x + 0.16 * dx, y + 0.845, z + 0.16 * dz];
      s.beam([x, y + 0.79, z], crown, 0.07, 0x528652, PAINT, s.group, 0.018);
      s.beam(crown, [x + 0.29 * dx, y + 0.72, z + 0.29 * dz], 0.059, 0x356d4e, PAINT, s.group, 0.014);
    });
  }

  const conservatory_cafe = makeBuilder(2.55, 2.15, s => {
    const white = 0xf1efdf, aqua = 0x8edbd7, z0 = -0.88, z1 = 0.59;
    s.box(2.18, 0.11, 1.5, white, 0, 0.055, -0.145);
    [-1.07, 1.07].forEach(x => {
      repeat(5, i => {
        const z = z0 + (z1 - z0) * i / 4;
        s.box(0.05, 0.94, 0.052, white, x, 0.157, z, PAINT);
        if (i === 4) return;
        s.box(0.022, 0.89, 0.354, aqua, x, 0.18, z + 0.184, GLASS).castShadow = false;
        s.box(0.047, 0.035, 0.369, white, x, 0.64, z + 0.184, PAINT);
      });
      s.box(0.078, 0.057, 1.53, white, x, 1.08, -0.145, PAINT);
    });
    [z0, z1].forEach(z => {
      [-0.79, -0.38, 0.38, 0.79].forEach(x => {
        s.box(0.37, 0.89, 0.022, aqua, x, 0.17, z, GLASS).castShadow = false;
        s.box(0.39, 0.036, 0.04, white, x, 0.64, z, PAINT);
        s.box(0.044, 0.91, 0.047, white, x * 1.24, 0.17, z, PAINT);
      });
      s.box(2.19, 0.05, 0.065, white, 0, 1.081, z, PAINT);
      s.arch(0, 0.168, z, 0.41, 0.56, white, 0x9ed3cb, z < 0 ? PI : 0, GLASS);
      // Glazed fanlight above the entrance.
      const fan = s.disc(0.405, 0.019, aqua, 0, 1.132, z, GLASS);
      fan.scale.y = 0.025;
      fan.scale.z = 0.92;
      fan.castShadow = false;
      s.disc(0.057, 0.032, GOLD, 0, 1.105, z + 0.027, CAST);
    });
    barrelRoof(s, 1.08, 0.56, 1.122, z1, z0, white, aqua, 12);
    [-0.67, 0.67].forEach(x => {
      palm(s, x, 0.165, -0.22);
      s.box(0.025, 0.24, 0.025, white, x, 1.27, 0.25, PAINT);
      s.ball(0.066, 0xffd18f, x, 1.24, 0.25, LAMP);
    });
    [-0.68, 0.68].forEach(x => s.table(x, 0.055, 0.87, 0xe2e4cd));
    if (s.level >= 3) s.planter(0, 0.055, 0.95);
  });

  function stairs(s, w, y, z, steps) {
    repeat(steps, i => s.box(w - i * 0.045, 0.057, 0.15 + (steps - i) * 0.12,
      CREAM, 0, y + i * 0.057, z - i * 0.06));
  }

  function templeFront(s, w, y, z, height, columns) {
    repeat(columns, i => {
      const x = (w - 0.22) * (i / (columns - 1) - 0.5);
      s.box(0.19, 0.05, 0.19, STONE, x, y, z);
      s.tube(0.083, 0.096, 0.049, IVORY, x, y + 0.05, z, 12);
      s.tube(0.058, 0.074, height - 0.22, IVORY, x, y + 0.096, z, 12);
      s.tube(0.096, 0.059, 0.11, IVORY, x, y + height - 0.128, z, 10);
      repeat(6, j => {
        const a = j * PI / 3;
        s.ball(0.03, CREAM, x + 0.071 * Math.sin(a), y + height - 0.085, z + 0.071 * Math.cos(a));
      });
      s.box(0.19, 0.045, 0.19, IVORY, x, y + height - 0.04, z);
    });
    s.cornice(w + 0.13, 0.34, 0, y + height, z, CREAM);
    const foot = y + height + 0.103, face = z + 0.198;
    s.roof('gableRoof', w + 0.08, 0.31, 0.34, CREAM, 0, foot, z);
    [-1, 1].forEach(sign => s.beam([0, foot + 0.316, face], [sign * (w + 0.08) / 2, foot, face], 0.043, IVORY));
    s.box(w + 0.13, 0.052, 0.055, IVORY, 0, foot - 0.006, face);
  }

  const court_house = makeBuilder(2.92, 2.37, s => {
    s.box(2.58, 0.244, 1.91, STONE, 0, 0.055, -0.17);
    stairs(s, 2.03, 0.055, 0.824, 5);
    s.box(2.43, 1.25, 1.55, CREAM, 0, 0.286, -0.285);
    s.cornice(2.52, 1.63, 0, 1.51, -0.285);
    s.box(1.48, 0.126, 1.33, IVORY, 0, 1.61, -0.27);
    s.cupola(0, 1.735, -0.26, 0.64, COPPER, CREAM);
    s.arch(0, 0.31, 0.51, 0.49, 0.51, IVORY, 0x68524a);
    [-0.9, 0.9].forEach(x => {
      s.arch(x, 0.59, 0.51, 0.31, 0.4, IVORY);
      s.arch(Math.sign(x) * 1.23, 0.61, -0.28, 0.35, 0.46, IVORY, 0xcfaa77, Math.sign(x) * PI / 2);
    });
    templeFront(s, 1.77, 0.319, 0.686, 1.13, 6);
    s.disc(0.065, 0.034, GOLD, 0, 1.687, 0.913, CAST);
    s.beam([-0.21, 1.676, 0.924], [0.21, 1.676, 0.924], 0.021, GOLD, CAST);
    if (s.level >= 2) [-1.23, 1.23].forEach(x => s.lamp(x, 0.055, 0.92, 0.61));
  });

  const central_bank_annex = makeBuilder(2.66, 2.14, s => {
    const front = 0.57;
    stairs(s, 0.94, 0.055, 0.72, 3);
    s.box(2.32, 1.68, 1.57, STONE, 0, 0.055, -0.215);
    s.box(2.32, 0.81, 1.57, CREAM, 0, 0.93, -0.215);
    repeat(6, row => {
      const y = 0.063 + row * 0.126;
      repeat(7, i => {
        const x = -0.987 + i * 0.329;
        s.box(0.317, 0.103, 0.065, row % 2 ? 0xb0a48c : 0xbab097, x, y, front - 0.006);
      });
    });
    s.cornice(2.39, 1.63, 0, 0.824, -0.215);
    s.cornice(2.44, 1.66, 0, 1.68, -0.215);
    s.box(2.33, 0.19, 1.56, STONE, 0, 1.78, -0.215);
    s.box(2.38, 0.049, 1.61, IVORY, 0, 1.96, -0.215);
    [-0.82, 0, 0.82].forEach(x => {
      const entry = x === 0;
      s.arch(x, entry ? 0.19 : 0.18, front + 0.054, entry ? 0.45 : 0.36,
        0.35, IVORY, entry ? 0x64533a : 0xb59565);
      [-0.115, 0.115].forEach(dx => s.box(0.019, 0.43, 0.022, IRON, x + dx, 0.207, front + 0.105, CAST));
    });
    [-0.85, 0.85].forEach(x => s.window(x, 1.32, front + 0.01, 0.31, 0.37));
    templeFront(s, 1.19, 0.93, front + 0.12, 0.70, 4);
    const y = 1.815, z = front + 0.347;
    s.disc(0.087, 0.03, GOLD, 0, y, z, CAST);
    [-1, 1].forEach(sign => {
      repeat(3, i => s.beam([0.046 * sign, y - 0.048 + 0.029 * i, z],
        [(0.17 + 0.025 * i) * sign, y + 0.045 + 0.036 * i, z], 0.031, GOLD, CAST));
      s.rail([sign * 0.49, 0.91], [sign * 1.16, 0.91], 0.055, 0.25, 7);
    });
    if (s.level >= 3) s.h.addChimney(s.group, -0.92, 1.97, -0.62, 0.26, STONE);
  });

  const music_hall = makeBuilder(2.59, 2.14, s => {
    const front = 0.62, red = 0xa2394b;
    s.box(2.22, 1.67, 1.53, red, 0, 0.055, -0.145);
    s.cornice(2.28, 1.59, 0, 1.69, -0.145, GOLD);
    s.roof('mansardRoof', 2.32, 0.48, 1.62, SLATE, 0, 1.79, -0.145);
    s.box(0.81, 0.25, 0.7, red, 0, 2.205, -0.08);
    s.roof('mansardRoof', 0.91, 0.38, 0.79, WINE, 0, 2.455, -0.08);
    s.tube(0.031, 0.04, 0.16, GOLD, 0, 2.82, -0.08, 8, CAST);
    s.ball(0.043, GOLD, 0, 3.0, -0.08, CAST);
    [-0.78, 0, 0.78].forEach(x => {
      s.arch(x, 0.075, front + 0.021, 0.385, 0.52, GOLD, 0xba6948);
      s.arch(x, 1.08, front + 0.022, 0.33, 0.31, GOLD, 0xffbc70);
      s.dormer(x, 1.99, 0.41);
    });
    [-1.08, -0.41, 0.41, 1.08].forEach(x => {
      s.box(0.07, 1.51, 0.084, GOLD, x, 0.12, front + 0.025, CAST);
      s.disc(0.046, 0.035, IVORY, x, 1.53, front + 0.085, PAINT);
    });
    s.box(2.04, 0.1, 0.44, WINE, 0, 0.787, 0.812);
    s.box(2.063, 0.147, 0.07, GOLD, 0, 0.776, 1.009, CAST);
    s.pane(1.82, 0.085, 0, 0.807, 1.048);
    s.box(0.93, 0.121, 0.024, WINE, 0, 0.79, 1.066, PAINT);
    repeat(13, i => s.ball(0.022, 0xffd280, -0.95 + 0.158 * i, 0.788, 1.057, LAMP));
    [-0.91, 0.91].forEach(x => s.flag(x, 1.86, 0.79, x < 0 ? WINE : 0x536f87));
    s.flag(0, 2.83, -0.03, red);
    if (s.level >= 2) [-1.17, 1.17].forEach(x => s.lamp(x, 0.055, 0.83, 0.59));
  });

  const steam_dock = makeBuilder(2.89, 2.38, s => {
    // The lip of the quay is at +1.35 Z. Piles and coping remain visible from the water.
    s.box(2.86, 0.34, 0.10, STONE, 0, -0.29, 1.3);
    repeat(9, i => {
      const x = -1.27 + i * 0.3175;
      s.box(0.297, 0.115, 0.039, i % 2 ? 0x8b8e8b : 0xa4a49b, x, -0.253, 1.32);
      s.box(0.297, 0.105, 0.039, i % 2 ? 0xaaa69b : 0x91928b, x, -0.133, 1.32);
    });
    [-1.2, -0.6, 0, 0.6, 1.2].forEach(x => {
      s.tube(0.069, 0.081, 1.12, DARK, x, -1.1, 1.26, 10);
      s.tube(0.073, 0.073, 0.062, IRON, x, -0.36, 1.26, 10, CAST);
    });
    [-1.16, -0.4, 0.4, 1.16].forEach(x => s.tube(0.06, 0.047, 0.13, IRON, x, 0.055, 1.22, 10, CAST));
    s.box(2.13, 0.97, 1.01, BRICK, -0.28, 0.055, -0.42);
    s.roof('gableRoof', 1.12, 0.39, 2.24, SLATE, -0.28, 1.025, -0.42).rotation.y = PI / 2;
    [-1.0, -0.28, 0.44].forEach(x => s.arch(x, 0.079, 0.11, 0.41, 0.53, CREAM, 0xbb8454));
    [0.27, 0.92].forEach(z => {
      const zTop = z * 0.84;
      [-0.37, 1.2].forEach(x => {
        s.beam([x, 0.07, z], [x, 1.81, zTop], 0.069, IRON, CAST);
        s.box(0.151, 0.063, 0.13, STONE, x, 0.055, z);
      });
      s.beam([-0.54, 1.81, zTop], [1.35, 1.81, zTop], 0.082, IRON, CAST);
    });
    [-0.37, 1.2].forEach(x => {
      s.beam([x, 1.81, 0.227], [x, 1.81, 0.773], 0.058, IRON, CAST);
      s.beam([x, 0.12, 0.27], [x, 1.72, 0.775], 0.037, IRON, CAST);
      s.beam([x, 0.12, 0.92], [x, 1.72, 0.227], 0.037, IRON, CAST);
    });
    s.box(0.27, 0.13, 0.61, 0x9c6742, 0.59, 1.72, 0.5, CAST);
    s.beam([0.59, 1.72, 0.76], [0.59, 1.67, 1.25], 0.07, IRON, CAST);
    s.tube(0.012, 0.012, 0.69, DARK, 0.59, 0.95, 1.25, 6, CAST);
    s.beam([0.59, 0.96, 1.25], [0.69, 0.89, 1.25], 0.028, IRON, CAST);
    s.beam([0.69, 0.89, 1.25], [0.73, 0.98, 1.25], 0.028, IRON, CAST);
    [-1.09, -0.82, -0.56].forEach((x, i) => {
      s.box(0.23, 0.19 + 0.045 * i, 0.24, WOOD, x, 0.055, 0.52);
      s.beam([x - 0.09, 0.08, 0.648], [x + 0.09, 0.225 + 0.045 * i, 0.648], 0.023, STONE);
    });
    [-1.31, 1.32].forEach(x => s.lamp(x, 0.055, 1.03, 0.67));
  }, 0.1375);

  const boulevard_kiosk = makeBuilder(2.22, 1.79, s => {
    const x = -0.65, z = -0.275;
    s.tube(0.32, 0.34, 0.11, STONE, x, 0.055, z, 6);
    s.tube(0.247, 0.247, 0.96, GREEN, x, 0.16, z, 6, CAST);
    s.tube(0.274, 0.274, 0.055, GREEN, x, 0.185, z, 6, CAST);
    const posters = [0xc16b68, 0x5f9492, 0xd1ab53, 0x967ea1, 0xbb813d, 0x608191];
    repeat(6, i => {
      const a = PI / 6 + i * PI / 3;
      const p = s.pivot(x + 0.22 * Math.sin(a), 0.34, z + 0.22 * Math.cos(a));
      p.rotation.y = a;
      s.box(0.191, 0.65, 0.027, GOLD, 0, 0, 0, CAST, p);
      s.box(0.167, 0.618, 0.014, IVORY, 0, 0.016, 0.016, PAINT, p);
      s.box(0.137, 0.38, 0.01, posters[i], 0, 0.119, 0.028, PAINT, p);
      s.disc(0.05, 0.012, IVORY, -0.011, 0.352, 0.034, PAINT, p);
      s.box(0.116, 0.019, 0.013, DARK, 0, 0.537, 0.028, PAINT, p);
      s.box(0.096, 0.015, 0.013, DARK, 0, 0.065, 0.028, PAINT, p);
    });
    s.cupola(x, 1.1, z, 0.31, GREEN, GREEN);
    s.box(0.94, 0.73, 0.69, GREEN, 0.48, 0.055, -0.25);
    s.cornice(0.99, 0.75, 0.48, 0.735, -0.25, GOLD);
    s.roof('mansardRoof', 1.02, 0.32, 0.8, GREEN, 0.48, 0.835, -0.25);
    s.ball(0.038, GOLD, 0.48, 1.188, -0.25, CAST);
    s.pane(0.65, 0.295, 0.48, 0.303, 0.11);
    s.box(0.85, 0.055, 0.18, GOLD, 0.48, 0.256, 0.158, CAST);
    repeat(6, i => s.box(0.078, 0.09, 0.021, i % 2 ? IVORY : 0xe0c68e,
      0.207 + i * 0.109, 0.314, 0.154, PAINT));
    [-0.29, 0.31].forEach(x => {
      s.beam([x, 0.055, 0.64], [x, 0.365, 0.493], 0.036, IRON, CAST);
      s.beam([x, 0.055, 0.45], [x, 0.235, 0.59], 0.036, IRON, CAST);
      s.beam([x, 0.305, 0.48], [x, 0.305, 0.65], 0.024, IRON, CAST);
    });
    repeat(3, i => {
      s.box(0.73, 0.022, 0.046, WOOD, 0.01, 0.216, 0.48 + i * 0.051);
      s.box(0.73, 0.029, 0.025, GREEN, 0.01, 0.277 + i * 0.039, 0.483);
    });
    s.lamp(0.88, 0.055, 0.62, 0.82);
    if (s.level >= 2) s.planter(-0.72, 0.055, 0.64);
  });

  root.V6_BUILDERS_E3 = {
    patisserie, tailor_salon, photo_studio, bookshop_arcade, newspaper_hq, telegraph_tower,
    water_tower, iron_foundry, locomotive_shed, brewery_hall, conservatory_cafe, court_house,
    central_bank_annex, music_hall, steam_dock, boulevard_kiosk
  };
})(window);

