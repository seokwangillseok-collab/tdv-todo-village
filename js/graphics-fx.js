/**
 * Todo Village Graphics FX Engine (window.TDVGraphicsFX)
 * Self-contained, zero-CDN browser UMD module for Three.js r146.
 *
 * Subsystems:
 *  1. Deterministic Procedural Noise (CPU + GLSL ES 1.00)
 *  2. Procedural PBR Map Synthesizer (Surface Normal/Roughness/AO, Terrain Detail, Sky PMREM)
 *  3. Architectural / Foliage / Terrain MeshStandardMaterial Shader Enhancer
 *  4. Cinematic River Water System (Planar Reflection + Caustics + Schlick Fresnel + Fog)
 *  5. Volumetric Sunbeams / God-Rays + Night Plaza Lantern Halo
 *  6. Selective Emissive Bloom + ACES Filmic Tone Mapping Composer
 */
(function (global) {
  'use strict';

  // =========================================================================
  // Shared Numeric Helpers
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function isPowerOfTwo(n) {
    return n > 0 && (n & (n - 1)) === 0;
  }

  function setColorSafe(targetColor, val) {
    if (!targetColor || val === undefined || val === null) return;
    if (val && val.isColor) {
      targetColor.copy(val);
    } else if (typeof val === 'number' || typeof val === 'string') {
      targetColor.set(val);
    }
  }

  function setVec3Safe(targetVec, val) {
    if (!targetVec || val === undefined || val === null) return;
    if (val && typeof val.x === 'number' && typeof val.y === 'number' && typeof val.z === 'number') {
      targetVec.set(val.x, val.y, val.z);
    } else if (Array.isArray(val) && val.length >= 3) {
      targetVec.set(Number(val[0]) || 0, Number(val[1]) || 0, Number(val[2]) || 0);
    }
  }

  function createDummyTexture(THREE) {
    var data = new Uint8Array([128, 160, 200, 255]);
    var tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    if (THREE.LinearEncoding !== undefined) {
      tex.encoding = THREE.LinearEncoding;
    }
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================================================
  // 1. Procedural Noise (CPU Deterministic + GLSL ES 1.00)
  // =========================================================================
  function hash2D(ix, iy) {
    var x = Math.floor(ix) | 0;
    var y = Math.floor(iy) | 0;
    var h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) | 0;
    h = Math.imul ? Math.imul(h, 1274126177) : ((h * 1274126177) | 0);
    h = (h ^ (h >>> 16)) >>> 0;
    return h / 4294967296;
  }

  function hash2DPeriodic(ix, iy, px, py) {
    var wx = ((ix % px) + px) % px;
    var wy = ((iy % py) + py) % py;
    return hash2D(wx, wy);
  }

  function valueNoise2D(x, y) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uy = fy * fy * (3.0 - 2.0 * fy);
    var a = hash2D(ix, iy);
    var b = hash2D(ix + 1, iy);
    var c = hash2D(ix, iy + 1);
    var d = hash2D(ix + 1, iy + 1);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function valueNoise2DPeriodic(x, y, px, py) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uy = fy * fy * (3.0 - 2.0 * fy);
    var a = hash2DPeriodic(ix, iy, px, py);
    var b = hash2DPeriodic(ix + 1, iy, px, py);
    var c = hash2DPeriodic(ix, iy + 1, px, py);
    var d = hash2DPeriodic(ix + 1, iy + 1, px, py);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function fbm2D(x, y, octaves) {
    var oct = (typeof octaves === 'number' && octaves >= 1) ? Math.min(8, Math.floor(octaves)) : 4;
    var sum = 0.0;
    var amp = 0.5;
    var norm = 0.0;
    var px = x;
    var py = y;
    for (var i = 0; i < oct; i++) {
      sum += amp * valueNoise2D(px, py);
      norm += amp;
      var rx = px * 0.8 - py * 0.6;
      var ry = px * 0.6 + py * 0.8;
      px = rx * 2.02 + 17.13;
      py = ry * 2.02 + 31.71;
      amp *= 0.5;
    }
    return norm > 0 ? clamp(sum / norm, 0.0, 1.0) : 0.0;
  }

  function fbm2DPeriodic(u, v, basePeriod, octaves) {
    var oct = (typeof octaves === 'number' && octaves >= 1) ? Math.min(8, Math.floor(octaves)) : 4;
    var sum = 0.0;
    var amp = 0.5;
    var norm = 0.0;
    var period = Math.max(1, Math.floor(basePeriod));
    for (var i = 0; i < oct; i++) {
      sum += amp * valueNoise2DPeriodic(u * period, v * period, period, period);
      norm += amp;
      period *= 2;
      amp *= 0.5;
    }
    return norm > 0 ? clamp(sum / norm, 0.0, 1.0) : 0.0;
  }

  function voronoi2D(x, y) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;

    var minDistSq = 1e9;
    var mrX = 0.0;
    var mrY = 0.0;
    var bestDx = 0;
    var bestDy = 0;
    var rxArr = new Float32Array(9);
    var ryArr = new Float32Array(9);
    var idx = 0;

    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        var cx = ix + dx;
        var cy = iy + dy;
        var ox = 0.15 + 0.70 * hash2D(cx, cy);
        var oy = 0.15 + 0.70 * hash2D(cx + 127, cy + 311);
        var rx = dx + ox - fx;
        var ry = dy + oy - fy;
        rxArr[idx] = rx;
        ryArr[idx] = ry;
        var d2 = rx * rx + ry * ry;
        if (d2 < minDistSq) {
          minDistSq = d2;
          mrX = rx;
          mrY = ry;
          bestDx = dx;
          bestDy = dy;
        }
        idx++;
      }
    }

    var minEdge = 1e9;
    idx = 0;
    for (var dy2 = -1; dy2 <= 1; dy2++) {
      for (var dx2 = -1; dx2 <= 1; dx2++) {
        if (dx2 !== bestDx || dy2 !== bestDy) {
          var rx2 = rxArr[idx];
          var ry2 = ryArr[idx];
          var diffX = rx2 - mrX;
          var diffY = ry2 - mrY;
          var diffLen = Math.sqrt(diffX * diffX + diffY * diffY);
          if (diffLen > 1e-6) {
            var midX = 0.5 * (mrX + rx2);
            var midY = 0.5 * (mrY + ry2);
            var edgeDist = (midX * diffX + midY * diffY) / diffLen;
            if (edgeDist < minEdge) {
              minEdge = edgeDist;
            }
          }
        }
        idx++;
      }
    }

    return {
      dist: clamp(Math.sqrt(minDistSq), 0.0, 1.0),
      edge: clamp(minEdge < 1e8 ? Math.max(0.0, minEdge) : 0.0, 0.0, 1.0)
    };
  }

  function voronoi2DPeriodic(u, v, period) {
    var p = Math.max(1, Math.floor(period));
    var x = u * p;
    var y = v * p;
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;
    var minDistSq = 1e9;
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        var cx = ((ix + dx) % p + p) % p;
        var cy = ((iy + dy) % p + p) % p;
        var ox = 0.15 + 0.70 * hash2D(cx, cy);
        var oy = 0.15 + 0.70 * hash2D(cx + 127, cy + 311);
        var rx = dx + ox - fx;
        var ry = dy + oy - fy;
        var d2 = rx * rx + ry * ry;
        if (d2 < minDistSq) minDistSq = d2;
      }
    }
    return clamp(Math.sqrt(minDistSq), 0.0, 1.0);
  }

  var noiseApi = {
    hash2D: hash2D,
    valueNoise2D: valueNoise2D,
    fbm2D: fbm2D,
    voronoi2D: voronoi2D
  };

  // Valid GLSL ES 1.00 noise + caustics helper block (compatible with WebGL1 & WebGL2)
  var GLSL_NOISE_CORE = [
    'float tdvHash21( vec2 p ) {',
    '  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );',
    '  p3 += dot( p3, p3.yzx + 33.33 );',
    '  return fract( ( p3.x + p3.y ) * p3.z );',
    '}',
    'float tdvNoise( vec2 p ) {',
    '  vec2 i = floor( p );',
    '  vec2 f = fract( p );',
    '  vec2 u = f * f * ( 3.0 - 2.0 * f );',
    '  float a = tdvHash21( i );',
    '  float b = tdvHash21( i + vec2( 1.0, 0.0 ) );',
    '  float c = tdvHash21( i + vec2( 0.0, 1.0 ) );',
    '  float d = tdvHash21( i + vec2( 1.0, 1.0 ) );',
    '  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );',
    '}',
    'float tdvFbm( vec2 p ) {',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  mat2 rot = mat2( 0.80, 0.60, -0.60, 0.80 );',
    '  for ( int i = 0; i < 4; i++ ) {',
    '    v += a * tdvNoise( p );',
    '    p = rot * p * 2.02 + vec2( 17.1, 31.7 );',
    '    a *= 0.5;',
    '  }',
    '  return v / 0.9375;',
    '}'
  ].join('\n');

  var GLSL_NOISE = [
    GLSL_NOISE_CORE,
    'float tdvCaustics( vec2 uv, float t ) {',
    '  vec2 p1 = uv * 2.15 + vec2( t * 0.26, -t * 0.42 );',
    '  vec2 p2 = mat2( 0.76, -0.65, 0.65, 0.76 ) * ( uv * 2.48 ) + vec2( -t * 0.22, t * 0.34 );',
    '  float w1 = tdvNoise( p1 * 0.85 + vec2( 0.0, t * 0.18 ) );',
    '  float w2 = tdvNoise( p2 * 0.85 - vec2( t * 0.16, 0.0 ) );',
    '  vec2 q1 = p1 + vec2( w1 - 0.5, w2 - 0.5 ) * 1.48;',
    '  vec2 q2 = p2 + vec2( w2 - 0.5, w1 - 0.5 ) * 1.48;',
    '  float r1 = abs( tdvNoise( q1 ) - 0.5 ) * 2.0;',
    '  float r2 = abs( tdvNoise( q2 ) - 0.5 ) * 2.0;',
    '  float f1 = pow( clamp( 1.0 - r1, 0.0, 1.0 ), 4.4 );',
    '  float f2 = pow( clamp( 1.0 - r2, 0.0, 1.0 ), 4.4 );',
    '  float crossBoost = f1 * f2 * 1.35;',
    '  return clamp( max( f1, f2 ) * 0.72 + crossBoost, 0.0, 1.0 );',
    '}'
  ].join('\n');

  // Lightweight 3-octave fBm for per-fragment standard material weathering
  var GLSL_NOISE_FAST = [
    'float tdvHash21( vec2 p ) {',
    '  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );',
    '  p3 += dot( p3, p3.yzx + 33.33 );',
    '  return fract( ( p3.x + p3.y ) * p3.z );',
    '}',
    'float tdvNoise( vec2 p ) {',
    '  vec2 i = floor( p );',
    '  vec2 f = fract( p );',
    '  vec2 u = f * f * ( 3.0 - 2.0 * f );',
    '  float a = tdvHash21( i );',
    '  float b = tdvHash21( i + vec2( 1.0, 0.0 ) );',
    '  float c = tdvHash21( i + vec2( 0.0, 1.0 ) );',
    '  float d = tdvHash21( i + vec2( 1.0, 1.0 ) );',
    '  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );',
    '}',
    'float tdvFbm( vec2 p ) {',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  mat2 rot = mat2( 0.80, 0.60, -0.60, 0.80 );',
    '  for ( int i = 0; i < 3; i++ ) {',
    '    v += a * tdvNoise( p );',
    '    p = rot * p * 2.02 + vec2( 17.1, 31.7 );',
    '    a *= 0.5;',
    '  }',
    '  return v / 0.875;',
    '}'
  ].join('\n');

  // =========================================================================
  // 2. Procedural PBR Map Synthesizer
  // =========================================================================
  var SURFACE_ROLE_TUNING = {
    roof_terracotta:  { normalStrength: 2.4, roughMin: 0.42, roughMax: 0.92, aoStrength: 2.1, grain: 0.055 },
    roof_mansard:     { normalStrength: 2.0, roughMin: 0.38, roughMax: 0.89, aoStrength: 1.9, grain: 0.045 },
    wall_brick:       { normalStrength: 2.3, roughMin: 0.56, roughMax: 0.96, aoStrength: 2.3, grain: 0.065 },
    wall_medieval:    { normalStrength: 1.7, roughMin: 0.62, roughMax: 0.96, aoStrength: 2.0, grain: 0.075 },
    wall_renaissance: { normalStrength: 1.9, roughMin: 0.50, roughMax: 0.91, aoStrength: 1.85, grain: 0.050 },
    wall_haussmann:   { normalStrength: 1.8, roughMin: 0.46, roughMax: 0.90, aoStrength: 1.8, grain: 0.045 }
  };

  function configureDataTexture(THREE, tex, rx, ry, anisotropy, pot) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = pot ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    tex.generateMipmaps = !!pot;
    if (THREE.LinearEncoding !== undefined) {
      tex.encoding = THREE.LinearEncoding;
    }
    tex.repeat.set(rx, ry);
    if (typeof anisotropy === 'number' && anisotropy > 0) {
      tex.anisotropy = anisotropy;
    }
    tex.needsUpdate = true;
    return tex;
  }

  function generateSurfaceMaps(THREE, sourceImage, role, opts) {
    if (!THREE || !sourceImage) return null;
    var o = opts || {};
    var size = Math.max(16, Math.min(1024, Math.floor(o.size || 256)));
    var rx = (typeof o.repeatX === 'number' && o.repeatX > 0) ? o.repeatX : 1;
    var ry = (typeof o.repeatY === 'number' && o.repeatY > 0) ? o.repeatY : 1;
    var anisotropy = (typeof o.anisotropy === 'number') ? o.anisotropy : 2;
    var cfg = SURFACE_ROLE_TUNING[role] || {
      normalStrength: 1.8,
      roughMin: 0.48,
      roughMax: 0.92,
      aoStrength: 1.9,
      grain: 0.055
    };

    var canvas = null;
    var pixels = null;
    try {
      if (typeof o.createCanvas === 'function') {
        canvas = o.createCanvas(size, size);
      } else if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') {
        canvas = document.createElement('canvas');
      }
      if (!canvas || typeof canvas.getContext !== 'function') {
        return null;
      }
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d');
      if (!ctx || typeof ctx.drawImage !== 'function' || typeof ctx.getImageData !== 'function') {
        canvas.width = 0;
        canvas.height = 0;
        return null;
      }
      ctx.drawImage(sourceImage, 0, 0, size, size);
      var imgData = ctx.getImageData(0, 0, size, size);
      pixels = imgData && imgData.data ? imgData.data : null;
    } catch (e) {
      if (canvas) {
        try { canvas.width = 0; canvas.height = 0; } catch (_) {}
      }
      return null;
    }

    // Release temporary canvas backing store immediately for fast GC
    if (canvas) {
      try { canvas.width = 0; canvas.height = 0; } catch (_) {}
    }
    if (!pixels || pixels.length < size * size * 4) {
      return null;
    }

    var count = size * size;
    var lum = new Float32Array(count);
    var height = new Float32Array(count);

    // Flip Y into OpenGL UV row order (row 0 = bottom of image = v=0)
    // so DataTexture (flipY=false) aligns pixel-for-pixel with TextureLoader diffuse map (flipY=true).
    var x, y, srcIdx, dstIdx, lVal, micro;
    for (y = 0; y < size; y++) {
      var srcY = size - 1 - y;
      var srcRow = srcY * size;
      var dstRow = y * size;
      for (x = 0; x < size; x++) {
        srcIdx = (srcRow + x) * 4;
        dstIdx = dstRow + x;
        lVal = (0.299 * pixels[srcIdx] + 0.587 * pixels[srcIdx + 1] + 0.114 * pixels[srcIdx + 2]) / 255.0;
        lum[dstIdx] = lVal;
        micro = (valueNoise2D(x * 0.25, y * 0.25) - 0.5) * cfg.grain;
        height[dstIdx] = clamp(lVal + micro, 0.0, 1.0);
      }
    }

    // Separable 5x5 periodic box blur of luminance for cavity AO
    var blurH = new Float32Array(count);
    var blurV = new Float32Array(count);
    var rowOff;
    for (y = 0; y < size; y++) {
      rowOff = y * size;
      for (x = 0; x < size; x++) {
        var xm2 = (x - 2 + size) % size;
        var xm1 = (x - 1 + size) % size;
        var xp1 = (x + 1) % size;
        var xp2 = (x + 2) % size;
        blurH[rowOff + x] = (
          lum[rowOff + xm2] +
          lum[rowOff + xm1] +
          lum[rowOff + x] +
          lum[rowOff + xp1] +
          lum[rowOff + xp2]
        ) * 0.2;
      }
    }
    for (y = 0; y < size; y++) {
      var ym2 = ((y - 2 + size) % size) * size;
      var ym1 = ((y - 1 + size) % size) * size;
      var y0 = y * size;
      var yp1 = ((y + 1) % size) * size;
      var yp2 = ((y + 2) % size) * size;
      for (x = 0; x < size; x++) {
        blurV[y0 + x] = (
          blurH[ym2 + x] +
          blurH[ym1 + x] +
          blurH[y0 + x] +
          blurH[yp1 + x] +
          blurH[yp2 + x]
        ) * 0.2;
      }
    }

    var normalBytes = new Uint8Array(count * 4);
    var roughBytes = new Uint8Array(count * 4);
    var aoBytes = new Uint8Array(count * 4);
    var strength = cfg.normalStrength;
    var roughSpan = cfg.roughMax - cfg.roughMin;

    for (y = 0; y < size; y++) {
      var ym = ((y - 1 + size) % size) * size;
      var yc = y * size;
      var yp = ((y + 1) % size) * size;
      for (x = 0; x < size; x++) {
        var xm = (x - 1 + size) % size;
        var xp = (x + 1) % size;

        // 3x3 Sobel gradient in UV space (+x = +U, +y = +V)
        var tl = height[yp + xm];
        var tc = height[yp + x];
        var tr = height[yp + xp];
        var ml = height[yc + xm];
        var mr = height[yc + xp];
        var bl = height[ym + xm];
        var bc = height[ym + x];
        var br = height[ym + xp];

        var gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        var gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);

        var nx = -gx * strength;
        var ny = -gy * strength;
        var nz = 1.0;
        var invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        var p4 = (yc + x) * 4;
        normalBytes[p4]     = clamp(Math.round((nx * 0.5 + 0.5) * 255.0), 0, 255);
        normalBytes[p4 + 1] = clamp(Math.round((ny * 0.5 + 0.5) * 255.0), 0, 255);
        normalBytes[p4 + 2] = clamp(Math.round((nz * 0.5 + 0.5) * 255.0), 129, 255);
        normalBytes[p4 + 3] = 255;

        // Physical roughness: dark mortar/crevices rough, raised crowns smoother
        var lv = lum[yc + x];
        var roughBase = cfg.roughMax - lv * roughSpan;
        var fbmMod = (fbm2D(x * 0.0625, y * 0.0625, 3) - 0.5) * 0.14;
        var roughVal = clamp(roughBase + fbmMod, 0.34, 0.97);
        var rb = clamp(Math.round(roughVal * 255.0), 80, 250);
        roughBytes[p4]     = rb;
        roughBytes[p4 + 1] = rb;
        roughBytes[p4 + 2] = rb;
        roughBytes[p4 + 3] = 255;

        // Cavity Ambient Occlusion
        var cavity = Math.max(0.0, blurV[yc + x] - lv);
        var aoVal = clamp(1.0 - cavity * cfg.aoStrength, 0.45, 1.0);
        aoVal = clamp(aoVal * (0.90 + 0.10 * lv), 0.45, 1.0);
        var ab = clamp(Math.round(aoVal * 255.0), 114, 255);
        aoBytes[p4]     = ab;
        aoBytes[p4 + 1] = ab;
        aoBytes[p4 + 2] = ab;
        aoBytes[p4 + 3] = 255;
      }
    }

    var pot = isPowerOfTwo(size);
    var normalMap = configureDataTexture(
      THREE,
      new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat, THREE.UnsignedByteType),
      rx, ry, anisotropy, pot
    );
    var roughnessMap = configureDataTexture(
      THREE,
      new THREE.DataTexture(roughBytes, size, size, THREE.RGBAFormat, THREE.UnsignedByteType),
      rx, ry, anisotropy, pot
    );
    var aoMap = configureDataTexture(
      THREE,
      new THREE.DataTexture(aoBytes, size, size, THREE.RGBAFormat, THREE.UnsignedByteType),
      rx, ry, anisotropy, pot
    );

    return {
      normalMap: normalMap,
      roughnessMap: roughnessMap,
      aoMap: aoMap,
      role: role || 'default',
      size: size,
      dispose: function () {
        if (normalMap) { normalMap.dispose(); normalMap = null; }
        if (roughnessMap) { roughnessMap.dispose(); roughnessMap = null; }
        if (aoMap) { aoMap.dispose(); aoMap = null; }
      }
    };
  }

  function generateTerrainDetailMaps(THREE, opts) {
    if (!THREE) return null;
    var o = opts || {};
    var size = Math.max(16, Math.min(1024, Math.floor(o.size || 256)));
    var rx = (typeof o.repeatX === 'number' && o.repeatX > 0) ? o.repeatX : 22;
    var ry = (typeof o.repeatY === 'number' && o.repeatY > 0) ? o.repeatY : 22;
    var anisotropy = (typeof o.anisotropy === 'number') ? o.anisotropy : 4;
    var strength = (typeof o.strength === 'number' && o.strength > 0) ? o.strength : 1.55;

    var count = size * size;
    var height = new Float32Array(count);
    var invSize = 1.0 / size;
    var x, y;

    // Seamless periodic multi-scale fBm + fine pebble/grass grain
    for (y = 0; y < size; y++) {
      var v = y * invSize;
      var row = y * size;
      for (x = 0; x < size; x++) {
        var u = x * invSize;
        var turf = fbm2DPeriodic(u, v, 4, 4);
        var fine = fbm2DPeriodic(u, v, 16, 3);
        var pebble = 1.0 - voronoi2DPeriodic(u, v, 8);
        var grain = valueNoise2DPeriodic(u * 48.0, v * 48.0, 48, 48);
        height[row + x] = clamp(turf * 0.50 + fine * 0.28 + pebble * 0.14 + grain * 0.08, 0.0, 1.0);
      }
    }

    var normalBytes = new Uint8Array(count * 4);
    var roughBytes = new Uint8Array(count * 4);

    for (y = 0; y < size; y++) {
      var ym = ((y - 1 + size) % size) * size;
      var yc = y * size;
      var yp = ((y + 1) % size) * size;
      for (x = 0; x < size; x++) {
        var xm = (x - 1 + size) % size;
        var xp = (x + 1) % size;

        var tl = height[yp + xm];
        var tc = height[yp + x];
        var tr = height[yp + xp];
        var ml = height[yc + xm];
        var mr = height[yc + xp];
        var bl = height[ym + xm];
        var bc = height[ym + x];
        var br = height[ym + xp];

        var gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        var gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);

        var nx = -gx * strength;
        var ny = -gy * strength;
        var nz = 1.0;
        var invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        var p4 = (yc + x) * 4;
        normalBytes[p4]     = clamp(Math.round((nx * 0.5 + 0.5) * 255.0), 0, 255);
        normalBytes[p4 + 1] = clamp(Math.round((ny * 0.5 + 0.5) * 255.0), 0, 255);
        normalBytes[p4 + 2] = clamp(Math.round((nz * 0.5 + 0.5) * 255.0), 129, 255);
        normalBytes[p4 + 3] = 255;

        // Higher pebble/cobble crowns slightly smoother; turf hollows rougher
        var hVal = height[yc + x];
        var roughVal = clamp(0.95 - hVal * 0.23, 0.68, 0.97);
        var rb = clamp(Math.round(roughVal * 255.0), 170, 248);
        roughBytes[p4]     = rb;
        roughBytes[p4 + 1] = rb;
        roughBytes[p4 + 2] = rb;
        roughBytes[p4 + 3] = 255;
      }
    }

    var pot = isPowerOfTwo(size);
    var normalMap = configureDataTexture(
      THREE,
      new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat, THREE.UnsignedByteType),
      rx, ry, anisotropy, pot
    );
    var roughnessMap = configureDataTexture(
      THREE,
      new THREE.DataTexture(roughBytes, size, size, THREE.RGBAFormat, THREE.UnsignedByteType),
      rx, ry, anisotropy, pot
    );

    return {
      normalMap: normalMap,
      roughnessMap: roughnessMap,
      size: size,
      dispose: function () {
        if (normalMap) { normalMap.dispose(); normalMap = null; }
        if (roughnessMap) { roughnessMap.dispose(); roughnessMap = null; }
      }
    };
  }

  function createSkyEnvironmentMap(THREE, renderer) {
    if (!THREE || !renderer || typeof THREE.PMREMGenerator !== 'function') {
      return null;
    }
    var pmrem = null;
    var domeGeo = null;
    var envRTs = {};
    try {
      pmrem = new THREE.PMREMGenerator(renderer);
      if (typeof pmrem.compileCubemapShader === 'function') {
        pmrem.compileCubemapShader();
      }
      domeGeo = new THREE.SphereGeometry(20, 24, 16);

      var skyPresets = {
        day:    { zenith: [0.16, 0.30, 0.52], horizon: [0.42, 0.39, 0.34], ground: [0.12, 0.16, 0.10], sun: [0.52, 0.44, 0.32], sunDir: [0.60, 0.55, 0.45] },
        sunset: { zenith: [0.16, 0.13, 0.24], horizon: [0.46, 0.24, 0.14], ground: [0.12, 0.08, 0.06], sun: [0.68, 0.32, 0.12], sunDir: [-0.72, 0.28, 0.45] },
        night:  { zenith: [0.02, 0.04, 0.09], horizon: [0.04, 0.07, 0.14], ground: [0.015, 0.02, 0.03], sun: [0.10, 0.14, 0.24], sunDir: [-0.52, 0.72, -0.40] }
      };
      var presetKeys = ['day', 'sunset', 'night'];
      for (var pi = 0; pi < presetKeys.length; pi++) {
        var pk = presetKeys[pi];
        var sp = skyPresets[pk];
        var envScene = new THREE.Scene();
        var domeMat = new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          toneMapped: false,
          uniforms: {
            uZenith:  { value: new THREE.Vector3(sp.zenith[0], sp.zenith[1], sp.zenith[2]) },
            uHorizon: { value: new THREE.Vector3(sp.horizon[0], sp.horizon[1], sp.horizon[2]) },
            uGround:  { value: new THREE.Vector3(sp.ground[0], sp.ground[1], sp.ground[2]) },
            uSun:     { value: new THREE.Vector3(sp.sun[0], sp.sun[1], sp.sun[2]) },
            uSunDir:  { value: new THREE.Vector3(sp.sunDir[0], sp.sunDir[1], sp.sunDir[2]).normalize() }
          },
          vertexShader: [
            'varying vec3 vDir;',
            'void main() {',
            '  vDir = normalize( position );',
            '  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );',
            '}'
          ].join('\n'),
          fragmentShader: [
            'uniform vec3 uZenith;',
            'uniform vec3 uHorizon;',
            'uniform vec3 uGround;',
            'uniform vec3 uSun;',
            'uniform vec3 uSunDir;',
            'varying vec3 vDir;',
            'void main() {',
            '  vec3 d = normalize( vDir );',
            '  vec3 col;',
            '  if ( d.y >= 0.0 ) {',
            '    float t = pow( clamp( d.y, 0.0, 1.0 ), 0.55 );',
            '    col = mix( uHorizon, uZenith, t );',
            '  } else {',
            '    float g = pow( clamp( -d.y, 0.0, 1.0 ), 0.60 );',
            '    col = mix( uHorizon * 0.78, uGround, g );',
            '  }',
            '  float sunGlow = pow( clamp( dot( d, uSunDir ), 0.0, 1.0 ), 7.0 );',
            '  col += uSun * sunGlow * 0.45;',
            '  gl_FragColor = vec4( col, 1.0 );',
            '}'
          ].join('\n')
        });
        envScene.add(new THREE.Mesh(domeGeo, domeMat));
        envRTs[pk] = pmrem.fromScene(envScene, 0.04);
        domeMat.dispose();
      }
      domeGeo.dispose(); domeGeo = null;
      pmrem.dispose(); pmrem = null;

      return {
        texture: envRTs.day.texture,
        renderTarget: envRTs.day,
        textures: {
          day: envRTs.day.texture,
          sunset: envRTs.sunset.texture,
          night: envRTs.night.texture
        },
        getTexture: function (themeName) {
          var rt = envRTs[themeName] || envRTs.day;
          return rt ? rt.texture : null;
        },
        dispose: function () {
          for (var k in envRTs) {
            if (envRTs[k]) {
              envRTs[k].dispose();
              envRTs[k] = null;
            }
          }
        }
      };
    } catch (e) {
      if (domeGeo) { try { domeGeo.dispose(); } catch (_) {} }
      if (pmrem) { try { pmrem.dispose(); } catch (_) {} }
      for (var ek in envRTs) {
        if (envRTs[ek]) { try { envRTs[ek].dispose(); } catch (_) {} }
      }
      return null;
    }
  }

  // =========================================================================
  // 3. Architectural / Foliage / Terrain Shader Enhancer
  // =========================================================================
  function createSharedUniforms(THREE) {
    return {
      uTdvTime:             { value: 0.0 },
      uTdvSunDir:           { value: new THREE.Vector3(0.6, 0.55, 0.45).normalize() },
      uTdvSunColor:         { value: new THREE.Color(0xffefd0) },
      uTdvRimColor:         { value: new THREE.Color(0xfff1d6) },
      uTdvRimStrength:      { value: 0.34 },
      uTdvSssColor:         { value: new THREE.Color(0x9be04a) },
      uTdvSssStrength:      { value: 0.42 },
      uTdvAoStrength:       { value: 0.42 },
      uTdvFogHeightDensity: { value: 0.22 },
      uTdvMieColor:         { value: new THREE.Color(0xffdca8) },
      uTdvMieStrength:      { value: 0.26 },
      uTdvNoiseStrength:    { value: 0.08 }
    };
  }

  var ENHANCE_UNIFORM_PARS = [
    'uniform float uTdvTime;',
    'uniform vec3 uTdvSunDir;',
    'uniform vec3 uTdvSunColor;',
    'uniform vec3 uTdvRimColor;',
    'uniform float uTdvRimStrength;',
    'uniform vec3 uTdvSssColor;',
    'uniform float uTdvSssStrength;',
    'uniform float uTdvAoStrength;',
    'uniform float uTdvFogHeightDensity;',
    'uniform vec3 uTdvMieColor;',
    'uniform float uTdvMieStrength;',
    'uniform float uTdvNoiseStrength;',
    'varying vec3 vTdvWorldPos;',
    'varying vec3 vTdvWorldNormal;'
  ].join('\n');

  var ENHANCE_VERT_POS = [
    '#include <project_vertex>',
    '{',
    '  vec4 tdvWp = vec4( transformed, 1.0 );',
    '  vec3 tdvOn = objectNormal;',
    '  #ifdef USE_INSTANCING',
    '    tdvWp = instanceMatrix * tdvWp;',
    '    mat3 tdvInstM = mat3( instanceMatrix );',
    '    tdvOn /= max( vec3( 0.0001 ), vec3( dot( tdvInstM[ 0 ], tdvInstM[ 0 ] ), dot( tdvInstM[ 1 ], tdvInstM[ 1 ] ), dot( tdvInstM[ 2 ], tdvInstM[ 2 ] ) ) );',
    '    tdvOn = tdvInstM * tdvOn;',
    '  #endif',
    '  tdvWp = modelMatrix * tdvWp;',
    '  vTdvWorldPos = tdvWp.xyz;',
    '  vec3 tdvWnRaw = mat3( modelMatrix ) * tdvOn;',
    '  float tdvWnLen = length( tdvWnRaw );',
    '  vTdvWorldNormal = tdvWnLen > 0.0001 ? ( tdvWnRaw / tdvWnLen ) : vec3( 0.0, 1.0, 0.0 );',
    '}'
  ].join('\n');

  var ENHANCE_FOG_FRAGMENT = [
    '#ifdef USE_FOG',
    '  #ifdef FOG_EXP2',
    '    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',
    '  #else',
    '    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );',
    '  #endif',
    '  float tdvDistMask = smoothstep( 24.0, 74.0, vFogDepth );',
    '  float tdvHeightFog = smoothstep( 2.2, -0.35, vTdvWorldPos.y ) * uTdvFogHeightDensity * tdvDistMask;',
    '  float tdvFog = clamp( fogFactor + tdvHeightFog * ( 1.0 - fogFactor ), 0.0, 0.92 );',
    '  vec3 tdvViewRayRaw = vTdvWorldPos - cameraPosition;',
    '  float tdvViewRayLen = length( tdvViewRayRaw );',
    '  vec3 tdvViewRay = tdvViewRayLen > 0.0001 ? ( tdvViewRayRaw / tdvViewRayLen ) : vec3( 0.0, 0.0, -1.0 );',
    '  float tdvSunAmt = pow( clamp( dot( tdvViewRay, normalize( uTdvSunDir ) ), 0.0, 1.0 ), 5.0 );',
    '  vec3 tdvFogCol = mix( fogColor, uTdvMieColor, tdvSunAmt * uTdvMieStrength );',
    '  gl_FragColor.rgb = mix( gl_FragColor.rgb, tdvFogCol, tdvFog );',
    '#endif'
  ].join('\n');

  function buildEnhanceColorSnippet(kind) {
    if (kind === 'building') {
      return [
        '#include <color_fragment>',
        '{',
        '  vec2 tdvPatUv = vTdvWorldPos.xz * 0.42 + vec2( vTdvWorldPos.y * 0.37, vTdvWorldPos.y * 0.21 );',
        '  float tdvPat = tdvFbm( tdvPatUv );',
        '  float tdvMic = tdvNoise( vTdvWorldPos.xz * 2.1 + vec2( vTdvWorldPos.y * 1.7, 0.0 ) );',
        '  float tdvVar = ( ( tdvPat * 0.72 + tdvMic * 0.28 ) - 0.5 ) * uTdvNoiseStrength;',
        '  diffuseColor.rgb *= clamp( vec3( 1.0 + tdvVar * 1.1, 1.0 + tdvVar * 0.95, 1.0 + tdvVar * 0.8 ), 0.75, 1.25 );',
        '}'
      ].join('\n');
    }
    if (kind === 'terrain') {
      return [
        '#include <color_fragment>',
        '{',
        '  float tdvN1 = tdvFbm( vTdvWorldPos.xz * 0.22 );',
        '  float tdvN2 = tdvNoise( vTdvWorldPos.xz * 1.35 );',
        '  float tdvTerrVar = ( ( tdvN1 * 0.65 + tdvN2 * 0.35 ) - 0.5 ) * ( uTdvNoiseStrength * 1.35 );',
        '  diffuseColor.rgb *= clamp( vec3( 1.0 + tdvTerrVar * 0.95, 1.0 + tdvTerrVar * 1.08, 1.0 + tdvTerrVar * 0.78 ), 0.78, 1.22 );',
        '  float tdvWetBank = 1.0 - smoothstep( -0.04, 0.28, vTdvWorldPos.y );',
        '  diffuseColor.rgb *= mix( 1.0, 0.82, tdvWetBank );',
        '}'
      ].join('\n');
    }
    return null;
  }

  function buildEnhanceRoughnessSnippet(kind) {
    if (kind !== 'terrain') return null;
    return [
      '#include <roughnessmap_fragment>',
      '{',
      '  float tdvWetR = 1.0 - smoothstep( -0.05, 0.30, vTdvWorldPos.y );',
      '  float tdvRoadLum = dot( diffuseColor.rgb, vec3( 0.333, 0.333, 0.334 ) );',
      '  float tdvRoadHint = smoothstep( 0.56, 0.72, tdvRoadLum ) * smoothstep( 0.15, 0.65, vTdvWorldPos.y );',
      '  float tdvRNoise = tdvNoise( vTdvWorldPos.xz * 0.95 ) - 0.5;',
      '  roughnessFactor = clamp( roughnessFactor + tdvRNoise * 0.08 - tdvWetR * 0.42 - tdvRoadHint * 0.14, 0.24, 0.98 );',
      '}'
    ].join('\n');
  }

  function buildEnhanceAoSnippet(kind) {
    if (kind === 'building') {
      return [
        '#include <aomap_fragment>',
        '{',
        '  float tdvGroundH = smoothstep( -0.1, 1.15, vTdvWorldPos.y );',
        '  float tdvGroundAo = mix( 1.0 - uTdvAoStrength * 0.65, 1.0, tdvGroundH );',
        '  float tdvEaveAo = mix( 0.76, 1.0, smoothstep( -0.6, 0.35, vTdvWorldNormal.y ) );',
        '  float tdvCrevice = mix( 1.0 - uTdvAoStrength * 0.22, 1.0, tdvNoise( vTdvWorldPos.xz * 1.85 + vec2( vTdvWorldPos.y * 1.4, 0.0 ) ) );',
        '  float tdvAo = clamp( tdvGroundAo * tdvEaveAo * tdvCrevice, 0.42, 1.0 );',
        '  reflectedLight.indirectDiffuse *= tdvAo;',
        '  reflectedLight.directDiffuse *= mix( 1.0, tdvAo, 0.32 );',
        '}'
      ].join('\n');
    }
    if (kind === 'foliage') {
      return [
        '#include <aomap_fragment>',
        '{',
        '  float tdvCanopyAo = mix( 0.68, 1.0, smoothstep( -0.5, 0.75, vTdvWorldNormal.y ) );',
        '  float tdvLeafCrevice = mix( 0.88, 1.0, tdvNoise( vTdvWorldPos.xz * 2.2 + vec2( 0.0, vTdvWorldPos.y * 2.2 ) ) );',
        '  float tdvFAo = clamp( tdvCanopyAo * tdvLeafCrevice, 0.52, 1.0 );',
        '  reflectedLight.indirectDiffuse *= tdvFAo;',
        '  reflectedLight.directDiffuse *= mix( 1.0, tdvFAo, 0.24 );',
        '}'
      ].join('\n');
    }
    return [
      '#include <aomap_fragment>',
      '{',
      '  float tdvSlopeAo = mix( 0.84, 1.0, smoothstep( 0.55, 0.96, vTdvWorldNormal.y ) );',
      '  float tdvValleyAo = mix( 1.0 - uTdvAoStrength * 0.28, 1.0, smoothstep( -0.45, 0.65, vTdvWorldPos.y ) );',
      '  float tdvTAo = clamp( tdvSlopeAo * tdvValleyAo, 0.65, 1.0 );',
      '  reflectedLight.indirectDiffuse *= tdvTAo;',
      '}'
    ].join('\n');
  }

  function buildEnhanceSssRimSnippet(kind) {
    var header = [
      '{',
      '  vec3 tdvV = normalize( vViewPosition );',
      '  vec3 tdvN = normalize( normal );',
      '  vec3 tdvWN = normalize( vTdvWorldNormal );',
      '  vec3 tdvWvRaw = cameraPosition - vTdvWorldPos;',
      '  float tdvWvLen = length( tdvWvRaw );',
      '  vec3 tdvWorldV = tdvWvLen > 0.0001 ? ( tdvWvRaw / tdvWvLen ) : vec3( 0.0, 1.0, 0.0 );',
      '  vec3 tdvSunN = normalize( uTdvSunDir );'
    ];
    if (kind === 'foliage') {
      header.push(
        '  vec3 tdvBackRaw = tdvSunN + tdvWN * 0.45;',
        '  float tdvBackLen = length( tdvBackRaw );',
        '  vec3 tdvBackDir = tdvBackLen > 0.0001 ? ( tdvBackRaw / tdvBackLen ) : tdvSunN;',
        '  float tdvBackDot = pow( clamp( dot( tdvWorldV, -tdvBackDir ), 0.0, 1.0 ), 2.6 );',
        '  float tdvWrap = clamp( ( dot( tdvWN, tdvSunN ) + 0.55 ) / 1.55, 0.0, 1.0 );',
        '  outgoingLight += diffuseColor.rgb * uTdvSssColor * uTdvSunColor * ( tdvBackDot * 0.95 + tdvWrap * 0.28 ) * uTdvSssStrength;',
        '  float tdvFresnel = pow( 1.0 - clamp( dot( tdvN, tdvV ), 0.0, 1.0 ), 3.0 );',
        '  float tdvRimSun = smoothstep( -0.35, 0.75, dot( tdvWN, tdvSunN ) * 0.65 + tdvWN.y * 0.55 );',
        '  outgoingLight += uTdvRimColor * tdvFresnel * tdvRimSun * uTdvRimStrength * 0.65;'
      );
    } else if (kind === 'building') {
      header.push(
        '  float tdvNdotL = dot( tdvWN, tdvSunN );',
        '  float tdvWrapB = clamp( ( tdvNdotL + 0.35 ) / 1.35, 0.0, 1.0 ) * ( 1.0 - clamp( tdvNdotL, 0.0, 1.0 ) );',
        '  outgoingLight += diffuseColor.rgb * uTdvSunColor * tdvWrapB * 0.14;',
        '  float tdvFresnel = pow( 1.0 - clamp( dot( tdvN, tdvV ), 0.0, 1.0 ), 3.0 );',
        '  float tdvRimSun = smoothstep( -0.35, 0.75, tdvNdotL * 0.65 + tdvWN.y * 0.55 );',
        '  outgoingLight += uTdvRimColor * tdvFresnel * tdvRimSun * uTdvRimStrength * 0.55;'
      );
    } else {
      header.push(
        '  float tdvFresnel = pow( 1.0 - clamp( dot( tdvN, tdvV ), 0.0, 1.0 ), 3.6 );',
        '  float tdvRimSun = smoothstep( -0.25, 0.75, dot( tdvWN, tdvSunN ) * 0.60 + tdvWN.y * 0.50 );',
        '  outgoingLight += uTdvRimColor * tdvFresnel * tdvRimSun * uTdvRimStrength * 0.18;'
      );
    }
    header.push('}', '#include <output_fragment>');
    return header.join('\n');
  }

  function enhanceStandardMaterial(THREE, mat, kind, sharedUniforms) {
    if (!THREE || !mat) return mat;
    if (!mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial) return mat;
    if (!mat.userData) mat.userData = {};
    if (mat.userData._tdvFxPatched) return mat;

    var fxKind = (kind === 'foliage' || kind === 'terrain') ? kind : 'building';
    var uniforms = sharedUniforms || createSharedUniforms(THREE);
    mat.userData._tdvFxPatched = fxKind;

    var prevOnBeforeCompile = mat.onBeforeCompile;
    var defaultCompile = THREE.Material && THREE.Material.prototype ? THREE.Material.prototype.onBeforeCompile : null;

    mat.customProgramCacheKey = function () {
      return 'tdv_fx_' + fxKind + '_v17';
    };

    var colorSnippet = buildEnhanceColorSnippet(fxKind);
    var roughSnippet = buildEnhanceRoughnessSnippet(fxKind);
    var aoSnippet = buildEnhanceAoSnippet(fxKind);
    var sssRimSnippet = buildEnhanceSssRimSnippet(fxKind);

    mat.onBeforeCompile = function (shader, renderer) {
      if (typeof prevOnBeforeCompile === 'function' && prevOnBeforeCompile !== defaultCompile) {
        prevOnBeforeCompile.call(this, shader, renderer);
      }

      var keys = Object.keys(uniforms);
      for (var i = 0; i < keys.length; i++) {
        shader.uniforms[keys[i]] = uniforms[keys[i]];
      }

      // Vertex shader injections
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vTdvWorldPos;\nvarying vec3 vTdvWorldNormal;'
        )
        .replace('#include <project_vertex>', ENHANCE_VERT_POS);

      // Fragment shader injections
      var frag = shader.fragmentShader.replace(
        '#include <common>',
        '#include <common>\n' + ENHANCE_UNIFORM_PARS + '\n' + GLSL_NOISE_FAST
      );

      if (colorSnippet) {
        frag = frag.replace('#include <color_fragment>', colorSnippet);
      }
      if (roughSnippet) {
        frag = frag.replace('#include <roughnessmap_fragment>', roughSnippet);
      }
      if (aoSnippet) {
        frag = frag.replace('#include <aomap_fragment>', aoSnippet);
      }
      frag = frag
        .replace('#include <output_fragment>', sssRimSnippet)
        .replace('#include <fog_fragment>', ENHANCE_FOG_FRAGMENT);

      shader.fragmentShader = frag;
    };

    mat.needsUpdate = true;
    return mat;
  }

  // =========================================================================
  // 4. Cinematic River Water System
  // =========================================================================
  var WATER_THEME_PRESETS = {
    day: {
      shallowColor: 0x2a9496,
      deepColor: 0x0a385a,
      skyColor: 0x5ea2de,
      horizonColor: 0xbcdbf2,
      causticColor: 0xffe69c,
      foamColor: 0xe6f4fa,
      causticStrength: 0.50,
      specStrength: 1.35
    },
    sunset: {
      shallowColor: 0x3b6878,
      deepColor: 0x112542,
      skyColor: 0xc96a42,
      horizonColor: 0xf4a668,
      causticColor: 0xffb258,
      foamColor: 0xffd2ae,
      causticStrength: 0.54,
      specStrength: 1.65
    },
    night: {
      shallowColor: 0x0f2d46,
      deepColor: 0x040f1e,
      skyColor: 0x0d1a33,
      horizonColor: 0x1a2c4d,
      causticColor: 0x6ea6e6,
      foamColor: 0x6c90b8,
      causticStrength: 0.30,
      specStrength: 1.05
    }
  };

  function createRiverWaterSystem(THREE, renderer, waterGeo, opts) {
    var o = opts || {};
    var waterY = (typeof o.waterY === 'number') ? o.waterY : -0.08;
    var isMobile = !!o.isMobile;
    var enablePlanar = !!o.enablePlanarReflection;
    var reflectionSize = Math.max(64, Math.floor(o.reflectionSize || (isMobile ? 256 : 512)));
    var sharedUniforms = o.sharedUniforms || null;
    var disposed = false;
    var ownsGeo = false;

    var geo = waterGeo;
    if (!geo) {
      geo = new THREE.PlaneGeometry(11.0, 112, 8, 48);
      geo.rotateX(-Math.PI / 2);
      ownsGeo = true;
    }

    var hasVertexColors = !!(geo.attributes && geo.attributes.color);
    var dummyTex = createDummyTexture(THREE);
    var reflectionRT = null;
    var reflFrameCounter = 0;

    var textureMatrix = new THREE.Matrix4();
    var virtualCamera = new THREE.PerspectiveCamera();
    var clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(waterY - 0.05));
    var tmpCamPos = new THREE.Vector3();
    var tmpReflPos = new THREE.Vector3();
    var tmpLookDir = new THREE.Vector3();
    var tmpTarget = new THREE.Vector3();
    var tmpReflTarget = new THREE.Vector3();
    var tmpUp = new THREE.Vector3();
    var tmpCamRot = new THREE.Matrix4();
    var tmpCol = new THREE.Color();

    var dayPreset = WATER_THEME_PRESETS.day;
    var uniforms = {
      uTime:             { value: 0.0 },
      uTextureMatrix:    { value: textureMatrix },
      tPlanarRefl:       { value: dummyTex },
      uHasPlanarRefl:    { value: 0.0 },
      uSunDir:           { value: new THREE.Vector3(0.6, 0.55, 0.45).normalize() },
      uSunColor:         { value: new THREE.Color(0xffefd0) },
      uShallowColor:     { value: new THREE.Color(dayPreset.shallowColor) },
      uDeepColor:        { value: new THREE.Color(dayPreset.deepColor) },
      uSkyColor:         { value: new THREE.Color(dayPreset.skyColor) },
      uHorizonColor:     { value: new THREE.Color(dayPreset.horizonColor) },
      uCausticColor:     { value: new THREE.Color(dayPreset.causticColor) },
      uFoamColor:        { value: new THREE.Color(dayPreset.foamColor) },
      uCausticStrength:  { value: dayPreset.causticStrength },
      uSpecStrength:     { value: dayPreset.specStrength },
      uFogColor:         { value: new THREE.Color(0xc2dcf0) },
      uFogDensity:       { value: 0.0056 },
      uFogHeightDensity: { value: sharedUniforms ? sharedUniforms.uTdvFogHeightDensity.value : 0.22 },
      uMieColor:         { value: new THREE.Color(0xffdca8) },
      uMieStrength:      { value: 0.26 }
    };

    function ensureReflectionRT() {
      if (reflectionRT || disposed) return;
      reflectionRT = new THREE.WebGLRenderTarget(reflectionSize, reflectionSize, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      });
      reflectionRT.texture.generateMipmaps = false;
      if (THREE.LinearEncoding !== undefined) {
        reflectionRT.texture.encoding = THREE.LinearEncoding;
      }
      uniforms.tPlanarRefl.value = reflectionRT.texture;
    }

    if (enablePlanar) {
      ensureReflectionRT();
      uniforms.uHasPlanarRefl.value = 1.0;
    }

    var waterVertexShader = [
      'uniform float uTime;',
      'uniform mat4 uTextureMatrix;',
      'varying vec3 vWorldPos;',
      'varying vec4 vReflCoord;',
      'varying float vFogDepth;',
      'varying float vBankFactor;',
      'varying vec3 vWaterColor;',
      'void main() {',
      '  vBankFactor = abs( uv.x - 0.5 ) * 2.0;',
      '  #if defined( USE_COLOR_ALPHA )',
      '    vWaterColor = color.rgb;',
      '  #elif defined( USE_COLOR )',
      '    vWaterColor = color;',
      '  #else',
      '    vWaterColor = vec3( 1.0 );',
      '  #endif',
      '  vec4 worldPos = modelMatrix * vec4( position, 1.0 );',
      '  float waveMask = 1.0 - clamp( vBankFactor * 0.78, 0.0, 1.0 );',
      '  float waveY = ( sin( worldPos.z * 0.65 + uTime * 1.45 ) * 0.016 + cos( worldPos.x * 1.12 - uTime * 1.18 ) * 0.011 ) * waveMask;',
      '  worldPos.y += waveY;',
      '  vWorldPos = worldPos.xyz;',
      '  vReflCoord = uTextureMatrix * worldPos;',
      '  vec4 mvPos = viewMatrix * worldPos;',
      '  vFogDepth = -mvPos.z;',
      '  gl_Position = projectionMatrix * mvPos;',
      '}'
    ].join('\n');

    var waterFragmentShader = [
      'uniform float uTime;',
      'uniform sampler2D tPlanarRefl;',
      'uniform float uHasPlanarRefl;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uSunColor;',
      'uniform vec3 uShallowColor;',
      'uniform vec3 uDeepColor;',
      'uniform vec3 uSkyColor;',
      'uniform vec3 uHorizonColor;',
      'uniform vec3 uCausticColor;',
      'uniform vec3 uFoamColor;',
      'uniform float uCausticStrength;',
      'uniform float uSpecStrength;',
      'uniform vec3 uFogColor;',
      'uniform float uFogDensity;',
      'uniform float uFogHeightDensity;',
      'uniform vec3 uMieColor;',
      'uniform float uMieStrength;',
      'varying vec3 vWorldPos;',
      'varying vec4 vReflCoord;',
      'varying float vFogDepth;',
      'varying float vBankFactor;',
      'varying vec3 vWaterColor;',
      GLSL_NOISE,
      'float tdvWaveHeight( vec2 p, float t ) {',
      '  vec2 flow1 = vec2( p.x * 0.42 + t * 0.06, p.y * 0.38 - t * 0.52 );',
      '  vec2 flow2 = vec2( p.x * 0.96 - t * 0.12, p.y * 0.92 - t * 0.88 );',
      '  float h1 = tdvFbm( flow1 );',
      '  float h2 = tdvNoise( flow2 ) * 0.45;',
      '  float ripple = sin( p.y * 2.4 - t * 2.6 + h1 * 3.5 ) * 0.09;',
      '  return h1 * 0.65 + h2 + ripple;',
      '}',
      'void main() {',
      '  float eps = 0.09;',
      '  vec2 wp = vWorldPos.xz;',
      '  float hL = tdvWaveHeight( wp - vec2( eps, 0.0 ), uTime );',
      '  float hR = tdvWaveHeight( wp + vec2( eps, 0.0 ), uTime );',
      '  float hD = tdvWaveHeight( wp - vec2( 0.0, eps ), uTime );',
      '  float hU = tdvWaveHeight( wp + vec2( 0.0, eps ), uTime );',
      '  float bank = clamp( vBankFactor, 0.0, 1.0 );',
      '  float waveAmp = mix( 0.48, 0.24, smoothstep( 0.55, 1.0, bank ) );',
      '  vec3 N = normalize( vec3( ( hL - hR ) * waveAmp / eps, 1.0, ( hD - hU ) * waveAmp / eps ) );',
      '  vec3 VRaw = cameraPosition - vWorldPos;',
      '  float VLen = length( VRaw );',
      '  vec3 V = VLen > 0.0001 ? ( VRaw / VLen ) : vec3( 0.0, 1.0, 0.0 );',
      '  vec3 L = normalize( uSunDir );',
      '',
      '  // Beer-Lambert depth absorption + underwater refraction tint',
      '  float depth = clamp( 1.0 - smoothstep( 0.16, 0.94, bank ), 0.0, 1.0 );',
      '  float absorb = 1.0 - exp( -depth * 2.6 );',
      '  vec3 waterBody = mix( uShallowColor, uDeepColor, absorb ) * clamp( vWaterColor, vec3( 0.5 ), vec3( 1.15 ) );',
      '',
      '  // Animated water caustics illuminating shallow banks & channel floor',
      '  float shallowMask = smoothstep( 0.20, 0.85, bank );',
      '  vec2 caustUv = wp * 0.62 + vec2( 0.0, -uTime * 0.34 ) + N.xz * 0.28;',
      '  float caust = tdvCaustics( caustUv, uTime * 0.85 );',
      '  float caustMask = mix( 0.18, 1.0, shallowMask );',
      '  waterBody += uCausticColor * caust * caustMask * uCausticStrength * ( 0.55 + 0.45 * clamp( L.y + 0.3, 0.0, 1.0 ) );',
      '',
      '  // Subtle shoreline foam along shallow banks',
      '  float foamNoise = tdvNoise( wp * 2.35 + vec2( 0.0, -uTime * 0.62 ) );',
      '  float foamMask = smoothstep( 0.78, 0.96, bank + ( foamNoise - 0.5 ) * 0.15 ) * smoothstep( 0.34, 0.78, foamNoise );',
      '  waterBody = mix( waterBody, mix( uFoamColor, uSunColor, 0.32 ), foamMask * 0.46 );',
      '',
      '  // Schlick Fresnel reflection (elevated diorama-tuned curve so mirrored bridge & facades read crisply)',
      '  float NdotV = clamp( dot( N, V ), 0.0, 1.0 );',
      '  float fresnel = clamp( 0.22 + 0.78 * pow( 1.0 - NdotV, 2.4 ), 0.22, 0.92 );',
      '',
      '  vec3 R = reflect( -V, N );',
      '  float rUp = clamp( R.y, 0.0, 1.0 );',
      '  vec3 analyticRefl = mix( uHorizonColor, uSkyColor, pow( rUp, 0.55 ) );',
      '  float bankBounce = smoothstep( 0.25, -0.10, R.y );',
      '  analyticRefl = mix( analyticRefl, uHorizonColor * vec3( 0.82, 0.86, 0.74 ), bankBounce * 0.35 );',
      '  float sunReflLobe = pow( clamp( dot( R, L ), 0.0, 1.0 ), 18.0 );',
      '  analyticRefl += uSunColor * sunReflLobe * 0.38;',
      '',
      '  vec3 reflCol = analyticRefl;',
      '  if ( uHasPlanarRefl > 0.5 ) {',
      '    float invW = 1.0 / max( 0.0001, vReflCoord.w );',
      '    vec2 reflUv = clamp( vReflCoord.xy * invW + N.xz * 0.020, vec2( 0.002 ), vec2( 0.998 ) );',
      '    vec3 planarCol = texture2D( tPlanarRefl, reflUv ).rgb;',
      '    reflCol = mix( planarCol, analyticRefl, 0.12 );',
      '  }',
      '',
      '  vec3 col = mix( waterBody, reflCol, fresnel * 0.90 );',
      '',
      '  // Crisp sun specular sparkle along water ripples (bright enough for selective HDR bloom)',
      '  vec3 H = normalize( L + V );',
      '  float NdotH = clamp( dot( N, H ), 0.0, 1.0 );',
      '  float specTight = pow( NdotH, 160.0 ) * 1.85;',
      '  float specBroad = pow( NdotH, 28.0 ) * 0.32;',
      '  col += uSunColor * ( specTight + specBroad ) * uSpecStrength * ( 1.0 - foamMask * 0.55 );',
      '',
      '  float alpha = clamp( mix( 0.96, 0.86, smoothstep( 0.35, 0.92, bank ) ) + foamMask * 0.06, 0.84, 0.98 );',
      '  gl_FragColor = vec4( col, alpha );',
      '  #include <tonemapping_fragment>',
      '  #include <encodings_fragment>',
      '',
      '  // Matching atmospheric height + Mie sun-inscatter fog (background valleys only)',
      '  float fogFactor = 1.0 - exp( - uFogDensity * uFogDensity * vFogDepth * vFogDepth );',
      '  float tdvDistMask = smoothstep( 24.0, 74.0, vFogDepth );',
      '  float tdvHeightFog = smoothstep( 2.2, -0.35, vWorldPos.y ) * uFogHeightDensity * tdvDistMask;',
      '  float tdvFog = clamp( fogFactor + tdvHeightFog * ( 1.0 - fogFactor ), 0.0, 0.92 );',
      '  vec3 tdvViewRay = -V;',
      '  float tdvSunAmt = pow( clamp( dot( tdvViewRay, L ), 0.0, 1.0 ), 5.0 );',
      '  vec3 tdvFogCol = mix( uFogColor, uMieColor, tdvSunAmt * uMieStrength );',
      '  gl_FragColor.rgb = mix( gl_FragColor.rgb, tdvFogCol, tdvFog );',
      '}'
    ].join('\n');

    var material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: waterVertexShader,
      fragmentShader: waterFragmentShader,
      transparent: true,
      fog: false,
      vertexColors: hasVertexColors,
      depthWrite: false
    });

    var mesh = new THREE.Mesh(geo, material);
    mesh.name = 'tdv_river_water';

    function updateTheme(themeParams, dt) {
      if (disposed || !themeParams) return;
      var k = (typeof dt === 'number' && dt > 0) ? Math.min(1.0, dt * 2.5) : 1.0;
      var themeKey = 'day';
      if (typeof themeParams === 'string') {
        themeKey = WATER_THEME_PRESETS[themeParams] ? themeParams : 'day';
      } else if (typeof themeParams === 'object') {
        if (themeParams.name && WATER_THEME_PRESETS[themeParams.name]) {
          themeKey = themeParams.name;
        } else if (themeParams.theme && WATER_THEME_PRESETS[themeParams.theme]) {
          themeKey = themeParams.theme;
        }
      }
      var preset = WATER_THEME_PRESETS[themeKey] || WATER_THEME_PRESETS.day;
      var isObj = typeof themeParams === 'object';

      var targetShallow = (isObj && themeParams.shallowColor !== undefined) ? themeParams.shallowColor : preset.shallowColor;
      var targetDeep = (isObj && themeParams.deepColor !== undefined) ? themeParams.deepColor : preset.deepColor;
      var targetSky = (isObj && themeParams.skyColor !== undefined) ? themeParams.skyColor :
        ((isObj && themeParams.sky !== undefined) ? themeParams.sky : preset.skyColor);
      var targetHorizon = (isObj && themeParams.horizonColor !== undefined) ? themeParams.horizonColor :
        ((isObj && themeParams.fog !== undefined) ? themeParams.fog : preset.horizonColor);
      var targetCaustic = (isObj && themeParams.causticColor !== undefined) ? themeParams.causticColor : preset.causticColor;
      var targetFoam = (isObj && themeParams.foamColor !== undefined) ? themeParams.foamColor : preset.foamColor;
      var targetCausticStr = (isObj && typeof themeParams.causticStrength === 'number') ? themeParams.causticStrength : preset.causticStrength;
      var targetSpecStr = (isObj && typeof themeParams.specStrength === 'number') ? themeParams.specStrength : preset.specStrength;

      setColorSafe(tmpCol, targetShallow);
      uniforms.uShallowColor.value.lerp(tmpCol, k);

      setColorSafe(tmpCol, targetDeep);
      uniforms.uDeepColor.value.lerp(tmpCol, k);

      setColorSafe(tmpCol, targetSky);
      uniforms.uSkyColor.value.lerp(tmpCol, k);

      setColorSafe(tmpCol, targetHorizon);
      uniforms.uHorizonColor.value.lerp(tmpCol, k);

      setColorSafe(tmpCol, targetCaustic);
      uniforms.uCausticColor.value.lerp(tmpCol, k);

      setColorSafe(tmpCol, targetFoam);
      uniforms.uFoamColor.value.lerp(tmpCol, k);

      uniforms.uCausticStrength.value = lerp(uniforms.uCausticStrength.value, targetCausticStr, k);
      uniforms.uSpecStrength.value = lerp(uniforms.uSpecStrength.value, targetSpecStr, k);

      if (isObj && themeParams.fog !== undefined) {
        setColorSafe(tmpCol, themeParams.fog);
        uniforms.uFogColor.value.lerp(tmpCol, k);
      }
      if (isObj && typeof themeParams.fogDensity === 'number') {
        uniforms.uFogDensity.value = lerp(uniforms.uFogDensity.value, themeParams.fogDensity, k);
      }
      if (isObj && themeParams.sunColor !== undefined) {
        setColorSafe(tmpCol, themeParams.sunColor);
        uniforms.uSunColor.value.lerp(tmpCol, k);
      }
    }

    function update(time, sunDir, sunColor, fogColor, fogDensity, mieColor, mieStrength) {
      if (disposed) return;
      if (typeof time === 'number') {
        uniforms.uTime.value = time;
      }
      if (sunDir !== undefined && sunDir !== null) {
        setVec3Safe(uniforms.uSunDir.value, sunDir);
        if (uniforms.uSunDir.value.lengthSq() > 0.0001) {
          uniforms.uSunDir.value.normalize();
        }
      }
      if (sunColor !== undefined && sunColor !== null) {
        setColorSafe(uniforms.uSunColor.value, sunColor);
      }
      if (fogColor !== undefined && fogColor !== null) {
        setColorSafe(uniforms.uFogColor.value, fogColor);
      }
      if (typeof fogDensity === 'number') {
        uniforms.uFogDensity.value = fogDensity;
      }
      if (mieColor !== undefined && mieColor !== null) {
        setColorSafe(uniforms.uMieColor.value, mieColor);
      }
      if (typeof mieStrength === 'number') {
        uniforms.uMieStrength.value = mieStrength;
      }
      if (sharedUniforms && sharedUniforms.uTdvFogHeightDensity) {
        uniforms.uFogHeightDensity.value = sharedUniforms.uTdvFogHeightDensity.value;
      }
    }

    function renderReflection(scene, mainCamera, arg3, arg4) {
      if (disposed || !enablePlanar || !renderer || !scene || !mainCamera) return;
      ensureReflectionRT();
      if (!reflectionRT) return;

      // Mobile throttle: render every 2nd frame (1st, 3rd, 5th...)
      if (isMobile) {
        reflFrameCounter++;
        if ((reflFrameCounter & 1) === 0) return;
      }

      var targetMesh = mesh;
      var hiddenList = null;
      if (Array.isArray(arg3)) {
        hiddenList = arg3;
      } else {
        if (arg3 && typeof arg3.visible === 'boolean') targetMesh = arg3;
        if (Array.isArray(arg4)) hiddenList = arg4;
      }

      mainCamera.updateMatrixWorld();
      tmpCamPos.setFromMatrixPosition(mainCamera.matrixWorld);
      if (tmpCamPos.y <= waterY + 0.02) return;

      // Exact Three.js Reflector horizontal plane mirror across y = waterY (normal = (0, 1, 0))
      tmpReflPos.set(tmpCamPos.x, 2.0 * waterY - tmpCamPos.y, tmpCamPos.z);

      tmpCamRot.extractRotation(mainCamera.matrixWorld);
      tmpLookDir.set(0, 0, -1).applyMatrix4(tmpCamRot);
      tmpTarget.copy(tmpCamPos).add(tmpLookDir);
      tmpReflTarget.set(tmpTarget.x, 2.0 * waterY - tmpTarget.y, tmpTarget.z);

      tmpUp.set(0, 1, 0).applyMatrix4(tmpCamRot);
      tmpUp.y = -tmpUp.y;

      virtualCamera.fov = mainCamera.fov || 45;
      virtualCamera.aspect = mainCamera.aspect || 1;
      virtualCamera.near = mainCamera.near || 0.1;
      virtualCamera.far = mainCamera.far || 500;
      virtualCamera.position.copy(tmpReflPos);
      virtualCamera.up.copy(tmpUp);
      virtualCamera.lookAt(tmpReflTarget);
      virtualCamera.updateMatrixWorld(true);
      virtualCamera.updateProjectionMatrix();

      textureMatrix.set(
        0.5, 0.0, 0.0, 0.5,
        0.0, 0.5, 0.0, 0.5,
        0.0, 0.0, 0.5, 0.5,
        0.0, 0.0, 0.0, 1.0
      );
      textureMatrix.multiply(virtualCamera.projectionMatrix);
      textureMatrix.multiply(virtualCamera.matrixWorldInverse);

      // Save renderer & object states
      var prevTarget = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null;
      var prevShadowEnabled = renderer.shadowMap ? renderer.shadowMap.enabled : false;
      var prevToneMapping = renderer.toneMapping;
      var prevClippingPlanes = renderer.clippingPlanes;
      var prevWaterVisible = targetMesh ? targetMesh.visible : true;
      var savedHidden = [];

      try {
        if (targetMesh) targetMesh.visible = false;
        if (hiddenList && hiddenList.length) {
          for (var i = 0; i < hiddenList.length; i++) {
            var item = hiddenList[i];
            if (item && typeof item.visible === 'boolean') {
              savedHidden.push(item, item.visible);
              item.visible = false;
            }
          }
        }

        if (renderer.shadowMap) renderer.shadowMap.enabled = false;
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.clippingPlanes = [clipPlane];

        renderer.setRenderTarget(reflectionRT);
        if (typeof renderer.clear === 'function') {
          renderer.clear(true, true, false);
        }
        renderer.render(scene, virtualCamera);
      } finally {
        if (typeof renderer.setRenderTarget === 'function') {
          renderer.setRenderTarget(prevTarget);
        }
        if (renderer.shadowMap) renderer.shadowMap.enabled = prevShadowEnabled;
        renderer.toneMapping = prevToneMapping;
        renderer.clippingPlanes = prevClippingPlanes;
        if (targetMesh) targetMesh.visible = prevWaterVisible;
        for (var j = 0; j < savedHidden.length; j += 2) {
          savedHidden[j].visible = savedHidden[j + 1];
        }
      }
    }

    function setPlanarEnabled(flag) {
      if (disposed) return;
      enablePlanar = !!flag;
      if (enablePlanar) {
        ensureReflectionRT();
        uniforms.uHasPlanarRefl.value = reflectionRT ? 1.0 : 0.0;
      } else {
        uniforms.uHasPlanarRefl.value = 0.0;
        uniforms.tPlanarRefl.value = dummyTex;
        if (reflectionRT) {
          reflectionRT.dispose();
          reflectionRT = null;
        }
      }
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (reflectionRT) {
        reflectionRT.dispose();
        reflectionRT = null;
      }
      if (dummyTex) {
        dummyTex.dispose();
        dummyTex = null;
      }
      if (material) {
        material.dispose();
      }
      if (ownsGeo && geo) {
        geo.dispose();
      }
    }

    return {
      mesh: mesh,
      material: material,
      updateTheme: updateTheme,
      update: update,
      renderReflection: renderReflection,
      setPlanarEnabled: setPlanarEnabled,
      dispose: dispose
    };
  }

  // =========================================================================
  // 5. Volumetric Sunbeams / God-Rays
  // =========================================================================
  var VOLUMETRIC_SHAFT_LAYOUTS = [
    { x: 1.5,   y: 1.8, z: -1.5,  w: 4.8, h: 24.0, phase: 0.15 }, // Central Plaza Skyline
    { x: 14.6,  y: 1.2, z: -2.0,  w: 4.6, h: 23.0, phase: 1.72 }, // River Bridge Valley
    { x: -12.0, y: 2.0, z: -7.5,  w: 5.2, h: 25.0, phase: 3.14 }, // Old Town West Skyline
    { x: 11.8,  y: 1.4, z: 9.5,   w: 4.4, h: 22.0, phase: 4.58 }, // Riverside South Promenade
    { x: -4.0,  y: 2.2, z: -14.0, w: 5.4, h: 26.0, phase: 5.82 }  // Northern Hill Skyline
  ];

  var VOLUMETRIC_THEME_PRESETS = {
    day:    { color: 0xffeec2, opacity: 0.055, lanternOpacity: 0.00 },
    sunset: { color: 0xffa44a, opacity: 0.135, lanternOpacity: 0.05 },
    night:  { color: 0x76a8f0, opacity: 0.060, lanternOpacity: 0.11 }
  };

  function buildCrossedShaftGeometry(THREE) {
    // Two orthogonal crossed quads (XY and YZ) anchored at bottom y=0 -> y=1, width -0.5..+0.5
    var positions = new Float32Array([
      // Quad A (XY plane, normal +Z)
      -0.5, 0.0, 0.0,   0.5, 0.0, 0.0,   0.5, 1.0, 0.0,
      -0.5, 0.0, 0.0,   0.5, 1.0, 0.0,  -0.5, 1.0, 0.0,
      // Quad B (YZ plane, normal +X)
       0.0, 0.0, -0.5,  0.0, 0.0, 0.5,   0.0, 1.0, 0.5,
       0.0, 0.0, -0.5,  0.0, 1.0, 0.5,   0.0, 1.0, -0.5
    ]);
    var normals = new Float32Array([
      0, 0, 1,  0, 0, 1,  0, 0, 1,
      0, 0, 1,  0, 0, 1,  0, 0, 1,
      1, 0, 0,  1, 0, 0,  1, 0, 0,
      1, 0, 0,  1, 0, 0,  1, 0, 0
    ]);
    var uvs = new Float32Array([
      0, 0,  1, 0,  1, 1,
      0, 0,  1, 1,  0, 1,
      0, 0,  1, 0,  1, 1,
      0, 0,  1, 1,  0, 1
    ]);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  function createVolumetricLightSystem(THREE, opts) {
    var o = opts || {};
    var rayCount;
    if (typeof o.rayCount === 'number') {
      rayCount = Math.max(0, Math.floor(o.rayCount));
    } else if (o.ultraLite) {
      rayCount = 0;
    } else if (o.isFastMode) {
      rayCount = 2;
    } else {
      rayCount = 5;
    }

    var group = new THREE.Group();
    group.name = 'tdv_volumetric_lights';
    var disposed = false;
    var shafts = [];
    var shaftMaterials = [];
    var shaftGeo = null;
    var lanternGeo = null;
    var lanternMat = null;
    var lanternMesh = null;

    var upAxis = new THREE.Vector3(0, 1, 0);
    var sunVec = new THREE.Vector3(0.6, 0.55, 0.45).normalize();
    var targetQuat = new THREE.Quaternion();
    var targetColor = new THREE.Color(VOLUMETRIC_THEME_PRESETS.day.color);
    var currentColor = new THREE.Color(VOLUMETRIC_THEME_PRESETS.day.color);
    var currentOpacity = VOLUMETRIC_THEME_PRESETS.day.opacity;
    var currentLanternOpacity = 0.0;
    var lastTime = null;

    if (rayCount > 0) {
      shaftGeo = buildCrossedShaftGeometry(THREE);

      var rayVert = [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4( position, 1.0 );',
        '  vWorldPos = wp.xyz;',
        '  vec3 nw = mat3( modelMatrix ) * normal;',
        '  float nl = length( nw );',
        '  vNormalW = nl > 0.0001 ? ( nw / nl ) : vec3( 0.0, 1.0, 0.0 );',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n');

      var rayFrag = [
        'uniform float uTime;',
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'uniform float uPhase;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        GLSL_NOISE_CORE,
        'void main() {',
        '  // Vertical soft bottom & top fade so shafts hover gracefully above rooftops with zero ground blotches',
        '  float vertFade = smoothstep( 0.10, 0.44, vUv.y ) * smoothstep( 1.0, 0.30, vUv.y );',
        '  // Tight Gaussian beam core + fine parallel cathedral light striations',
        '  float hx = ( vUv.x - 0.5 ) * 2.0;',
        '  float horiz = exp( -hx * hx * 6.4 );',
        '  float ribs = 0.72 + 0.28 * sin( vUv.x * 16.0 + uPhase * 2.0 );',
        '  // Camera view-angle Fresnel fade so crossed cards never look flat',
        '  vec3 vRaw = cameraPosition - vWorldPos;',
        '  float vLen = length( vRaw );',
        '  vec3 V = vLen > 0.0001 ? ( vRaw / vLen ) : vec3( 0.0, 1.0, 0.0 );',
        '  float viewFade = pow( clamp( abs( dot( normalize( vNormalW ), V ) ), 0.0, 1.0 ), 1.45 );',
        '  // Drifting fBm light streaks + soft dust motes',
        '  float streaks = 0.58 + 0.42 * tdvFbm( vec2( vUv.x * 4.2 + uPhase, vUv.y * 1.15 - uTime * 0.07 ) );',
        '  float dust = pow( tdvNoise( vWorldPos.xz * 0.72 + vec2( uTime * 0.14 + uPhase, vWorldPos.y * 0.52 - uTime * 0.09 ) ), 5.0 ) * 0.45;',
        '  float alpha = clamp( vertFade * horiz * ribs * viewFade * ( streaks + dust ) * uOpacity, 0.0, 0.65 );',
        '  gl_FragColor = vec4( uColor * 0.45, alpha );',
        '}'
      ].join('\n');

      for (var i = 0; i < rayCount; i++) {
        var layout = VOLUMETRIC_SHAFT_LAYOUTS[i] || {
          x: (hash2D(i * 13, 7) - 0.5) * 32.0,
          y: 0.6,
          z: (hash2D(i * 19, 29) - 0.5) * 32.0,
          w: 6.4,
          h: 23.0,
          phase: i * 1.37
        };
        var mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime:    { value: 0.0 },
            uColor:   { value: new THREE.Color(VOLUMETRIC_THEME_PRESETS.day.color) },
            uOpacity: { value: VOLUMETRIC_THEME_PRESETS.day.opacity },
            uPhase:   { value: layout.phase }
          },
          vertexShader: rayVert,
          fragmentShader: rayFrag,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          toneMapped: false
        });
        var mesh = new THREE.Mesh(shaftGeo, mat);
        mesh.position.set(layout.x, layout.y, layout.z);
        mesh.scale.set(layout.w, layout.h, layout.w);
        mesh.frustumCulled = false;
        mesh.renderOrder = 20;
        group.add(mesh);
        shafts.push(mesh);
        shaftMaterials.push(mat);
      }

      // Warm golden plaza lantern halo glow for night atmosphere
      lanternGeo = new THREE.SphereGeometry(5.8, 16, 12);
      lanternMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime:    { value: 0.0 },
          uColor:   { value: new THREE.Color(0xffb858) },
          uOpacity: { value: 0.0 }
        },
        vertexShader: [
          'varying vec3 vNormalW;',
          'varying vec3 vWorldPos;',
          'void main() {',
          '  vec4 wp = modelMatrix * vec4( position, 1.0 );',
          '  vWorldPos = wp.xyz;',
          '  vec3 nw = mat3( modelMatrix ) * normal;',
          '  float nl = length( nw );',
          '  vNormalW = nl > 0.0001 ? ( nw / nl ) : vec3( 0.0, 1.0, 0.0 );',
          '  gl_Position = projectionMatrix * viewMatrix * wp;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform float uTime;',
          'uniform vec3 uColor;',
          'uniform float uOpacity;',
          'varying vec3 vNormalW;',
          'varying vec3 vWorldPos;',
          'void main() {',
          '  vec3 vRaw = cameraPosition - vWorldPos;',
          '  float vLen = length( vRaw );',
          '  vec3 V = vLen > 0.0001 ? ( vRaw / vLen ) : vec3( 0.0, 1.0, 0.0 );',
          '  float ndv = clamp( abs( dot( normalize( vNormalW ), V ) ), 0.0, 1.0 );',
          '  float softCore = pow( ndv, 2.6 );',
          '  float pulse = 0.92 + 0.08 * sin( uTime * 1.35 );',
          '  float alpha = clamp( softCore * pulse * uOpacity, 0.0, 0.40 );',
          '  gl_FragColor = vec4( uColor * 0.45, alpha );',
          '}'
        ].join('\n'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        toneMapped: false
      });
      lanternMesh = new THREE.Mesh(lanternGeo, lanternMat);
      lanternMesh.position.set(0.0, 2.4, 0.0);
      lanternMesh.visible = false;
      lanternMesh.renderOrder = 21;
      group.add(lanternMesh);
    }

    function update(time, sunPos, themeName, focusActive) {
      if (disposed || rayCount === 0) return;
      var t = (typeof time === 'number') ? time : 0.0;
      var dt = (lastTime === null) ? 1.0 : clamp(t - lastTime, 0.0, 0.1);
      lastTime = t;
      var k = (dt >= 0.99) ? 1.0 : Math.min(1.0, dt * 2.8);

      var preset = VOLUMETRIC_THEME_PRESETS[themeName] || VOLUMETRIC_THEME_PRESETS.day;
      var focusBoost = focusActive ? 1.22 : 1.0;

      targetColor.setHex(preset.color);
      currentColor.lerp(targetColor, k);
      currentOpacity = lerp(currentOpacity, preset.opacity * focusBoost, k);
      currentLanternOpacity = lerp(currentLanternOpacity, preset.lanternOpacity * focusBoost, k);

      if (sunPos !== undefined && sunPos !== null) {
        setVec3Safe(sunVec, sunPos);
        if (sunVec.lengthSq() > 0.0001) {
          sunVec.normalize();
          if (sunVec.y < 0.28) {
            sunVec.y = 0.28;
            sunVec.normalize();
          }
          targetQuat.setFromUnitVectors(upAxis, sunVec);
        }
      }

      for (var i = 0; i < shafts.length; i++) {
        shafts[i].quaternion.slerp(targetQuat, k);
        var u = shaftMaterials[i].uniforms;
        u.uTime.value = t;
        u.uColor.value.copy(currentColor);
        u.uOpacity.value = currentOpacity;
      }

      if (lanternMesh && lanternMat) {
        lanternMesh.visible = currentLanternOpacity > 0.004;
        lanternMat.uniforms.uTime.value = t;
        lanternMat.uniforms.uOpacity.value = currentLanternOpacity;
      }
    }

    function setVisible(visible) {
      group.visible = !!visible;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      for (var i = 0; i < shaftMaterials.length; i++) {
        shaftMaterials[i].dispose();
      }
      shaftMaterials.length = 0;
      shafts.length = 0;
      if (shaftGeo) { shaftGeo.dispose(); shaftGeo = null; }
      if (lanternMat) { lanternMat.dispose(); lanternMat = null; }
      if (lanternGeo) { lanternGeo.dispose(); lanternGeo = null; }
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    }

    return {
      group: group,
      update: update,
      setVisible: setVisible,
      dispose: dispose
    };
  }

  // =========================================================================
  // 6. Selective Emissive Bloom + ACES Filmic Tone Mapping Composer
  // =========================================================================
  var BLOOM_THEME_PRESETS = {
    day:    { threshold: 1.14, bloomStrength: 0.20, exposure: 0.90 },
    sunset: { threshold: 0.90, bloomStrength: 0.44, exposure: 0.94 },
    night:  { threshold: 0.68, bloomStrength: 0.78, exposure: 0.96 }
  };

  function createBloomComposer(THREE, renderer, width, height, opts) {
    var o = opts || {};
    var isMobile = !!o.isMobile;
    var disposed = false;

    var curW = Math.max(1, Math.floor(width || 1));
    var curH = Math.max(1, Math.floor(height || 1));

    // Capability checks for HalfFloat & WebGL2 MSAA
    var isWebGL2 = false;
    var hasHalfFloat = false;
    var hasColorBufferFloat = false;
    var maxSamples = 4;

    if (renderer && renderer.capabilities) {
      isWebGL2 = !!renderer.capabilities.isWebGL2;
      if (typeof renderer.capabilities.maxSamples === 'number') {
        maxSamples = Math.min(4, Math.max(0, renderer.capabilities.maxSamples));
      }
    }
    if (renderer && renderer.extensions && typeof renderer.extensions.get === 'function') {
      try {
        var extFloat = renderer.extensions.get('EXT_color_buffer_float');
        var extHalf = renderer.extensions.get('EXT_color_buffer_half_float');
        hasColorBufferFloat = !!(extFloat || extHalf);
        if (isWebGL2) {
          hasHalfFloat = !!(extFloat || extHalf);
        } else {
          var extTexHalf = renderer.extensions.get('OES_texture_half_float');
          hasHalfFloat = !!(extHalf && extTexHalf);
        }
      } catch (_) {
        hasHalfFloat = false;
        hasColorBufferFloat = false;
      }
    }

    var useHalfFloat = !isMobile && hasHalfFloat && THREE.HalfFloatType !== undefined;
    var rtType = useHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    var msaaSamples = (isWebGL2 && !isMobile && hasColorBufferFloat) ? maxSamples : 0;

    function calcBloomDims(w, h) {
      var halfDiv = isMobile ? 4 : 2;
      var qtrDiv = isMobile ? 8 : 4;
      return {
        halfW: Math.max(1, Math.floor(w / halfDiv)),
        halfH: Math.max(1, Math.floor(h / halfDiv)),
        qtrW: Math.max(1, Math.floor(w / qtrDiv)),
        qtrH: Math.max(1, Math.floor(h / qtrDiv))
      };
    }

    function makeRT(w, h, withDepth, samples) {
      var rtOpts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: rtType,
        depthBuffer: !!withDepth,
        stencilBuffer: false
      };
      if (samples > 0) {
        rtOpts.samples = samples;
      }
      var rt = new THREE.WebGLRenderTarget(w, h, rtOpts);
      rt.texture.generateMipmaps = false;
      if (THREE.LinearEncoding !== undefined) {
        rt.texture.encoding = THREE.LinearEncoding;
      }
      return rt;
    }

    var dims = calcBloomDims(curW, curH);
    var sceneRT     = makeRT(curW, curH, true, msaaSamples);
    var prefilterRT = makeRT(dims.halfW, dims.halfH, false, 0);
    var blurRT1A    = makeRT(dims.halfW, dims.halfH, false, 0);
    var blurRT1B    = makeRT(dims.halfW, dims.halfH, false, 0);
    var blurRT2A    = makeRT(dims.qtrW, dims.qtrH, false, 0);
    var blurRT2B    = makeRT(dims.qtrW, dims.qtrH, false, 0);

    // Shared 3-vertex fullscreen triangle geometry + orthographic camera
    var fsGeo = new THREE.BufferGeometry();
    fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
      -1, -1, 0,
       3, -1, 0,
      -1,  3, 0
    ]), 3));
    fsGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([
      0, 0,
      2, 0,
      0, 2
    ]), 2));

    var fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var fsScene = new THREE.Scene();

    var fsVert = [
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  gl_Position = vec4( position.xy, 0.0, 1.0 );',
      '}'
    ].join('\n');

    var initialPreset = BLOOM_THEME_PRESETS.day;
    var initThreshold = useHalfFloat ? initialPreset.threshold : Math.min(initialPreset.threshold, 0.82);

    // Pass 1: Selective Emissive Prefilter (soft-knee + warm highlight boost)
    var prefilterMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse:   { value: sceneRT.texture },
        uTexelSize: { value: new THREE.Vector2(1.0 / curW, 1.0 / curH) },
        uThreshold: { value: initThreshold },
        uSoftKnee:  { value: 0.45 }
      },
      vertexShader: fsVert,
      fragmentShader: [
        'uniform sampler2D tDiffuse;',
        'uniform vec2 uTexelSize;',
        'uniform float uThreshold;',
        'uniform float uSoftKnee;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 h = uTexelSize * 0.5;',
        '  vec3 c0 = texture2D( tDiffuse, vUv + vec2( -h.x, -h.y ) ).rgb;',
        '  vec3 c1 = texture2D( tDiffuse, vUv + vec2(  h.x, -h.y ) ).rgb;',
        '  vec3 c2 = texture2D( tDiffuse, vUv + vec2( -h.x,  h.y ) ).rgb;',
        '  vec3 c3 = texture2D( tDiffuse, vUv + vec2(  h.x,  h.y ) ).rgb;',
        '  vec3 col = clamp( ( c0 + c1 + c2 + c3 ) * 0.25, vec3( 0.0 ), vec3( 12.0 ) );',
        '  float br = max( col.r, max( col.g, col.b ) );',
        '  float warmth = clamp( ( col.r - col.b ) * 0.65 + ( col.g - col.b ) * 0.35, 0.0, 1.0 );',
        '  float brEff = br + warmth * 0.06;',
        '  float knee = max( 0.0001, uThreshold * uSoftKnee );',
        '  float soft = clamp( brEff - uThreshold + knee, 0.0, 2.0 * knee );',
        '  soft = ( soft * soft ) / ( 4.0 * knee + 0.00001 );',
        '  float contrib = max( soft, brEff - uThreshold ) / max( brEff, 0.0001 );',
        '  vec3 outCol = col * clamp( contrib, 0.0, 4.0 ) * ( 1.0 + warmth * 0.14 );',
        '  gl_FragColor = vec4( outCol, 1.0 );',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });

    // Pass 2 & 3: 9-tap Separable Gaussian Blur (Horizontal & Vertical)
    var blurFrag = [
      'uniform sampler2D tDiffuse;',
      'uniform vec2 uDirection;',
      'uniform vec2 uTexelSize;',
      'varying vec2 vUv;',
      'void main() {',
      '  vec2 stepUv = uDirection * uTexelSize * 1.25;',
      '  vec3 acc = texture2D( tDiffuse, vUv ).rgb * 0.227027;',
      '  acc += texture2D( tDiffuse, vUv + stepUv * 1.0 ).rgb * 0.1945946;',
      '  acc += texture2D( tDiffuse, vUv - stepUv * 1.0 ).rgb * 0.1945946;',
      '  acc += texture2D( tDiffuse, vUv + stepUv * 2.0 ).rgb * 0.1216216;',
      '  acc += texture2D( tDiffuse, vUv - stepUv * 2.0 ).rgb * 0.1216216;',
      '  acc += texture2D( tDiffuse, vUv + stepUv * 3.0 ).rgb * 0.054054;',
      '  acc += texture2D( tDiffuse, vUv - stepUv * 3.0 ).rgb * 0.054054;',
      '  acc += texture2D( tDiffuse, vUv + stepUv * 4.0 ).rgb * 0.016216;',
      '  acc += texture2D( tDiffuse, vUv - stepUv * 4.0 ).rgb * 0.016216;',
      '  gl_FragColor = vec4( acc, 1.0 );',
      '}'
    ].join('\n');

    var blurHMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse:   { value: prefilterRT.texture },
        uDirection: { value: new THREE.Vector2(1.0, 0.0) },
        uTexelSize: { value: new THREE.Vector2(1.0 / dims.halfW, 1.0 / dims.halfH) }
      },
      vertexShader: fsVert,
      fragmentShader: blurFrag,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });

    var blurVMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse:   { value: blurRT1A.texture },
        uDirection: { value: new THREE.Vector2(0.0, 1.0) },
        uTexelSize: { value: new THREE.Vector2(1.0 / dims.halfW, 1.0 / dims.halfH) }
      },
      vertexShader: fsVert,
      fragmentShader: blurFrag,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });

    // Pass 4: Final Composite + Stephen Hill RRT+ODT ACES Filmic + Vignette + LinearToSRGB + Dither
    var compositeMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene:            { value: sceneRT.texture },
        tBloom1:           { value: blurRT1B.texture },
        tBloom2:           { value: blurRT2B.texture },
        uBloomStrength:    { value: initialPreset.bloomStrength },
        uExposure:         { value: initialPreset.exposure },
        uVignetteStrength: { value: 0.14 }
      },
      vertexShader: fsVert,
      fragmentShader: [
        'uniform sampler2D tScene;',
        'uniform sampler2D tBloom1;',
        'uniform sampler2D tBloom2;',
        'uniform float uBloomStrength;',
        'uniform float uExposure;',
        'uniform float uVignetteStrength;',
        'varying vec2 vUv;',
        'vec3 tdvRRTAndODTFit( vec3 v ) {',
        '  vec3 a = v * ( v + 0.0245786 ) - 0.000090537;',
        '  vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;',
        '  return a / b;',
        '}',
        'vec3 tdvACESFilmicToneMapping( vec3 color, float exposure ) {',
        '  mat3 ACESInputMat = mat3(',
        '    vec3( 0.59719, 0.07600, 0.02840 ),',
        '    vec3( 0.35458, 0.90834, 0.13383 ),',
        '    vec3( 0.04823, 0.01566, 0.83777 )',
        '  );',
        '  mat3 ACESOutputMat = mat3(',
        '    vec3(  1.60475, -0.10208, -0.00327 ),',
        '    vec3( -0.53108,  1.10813, -0.07276 ),',
        '    vec3( -0.07367, -0.00605,  1.07602 )',
        '  );',
        '  color *= exposure / 0.6;',
        '  color = ACESInputMat * color;',
        '  color = tdvRRTAndODTFit( color );',
        '  color = ACESOutputMat * color;',
        '  return clamp( color, 0.0, 1.0 );',
        '}',
        'vec3 tdvLinearToSRGB( vec3 c ) {',
        '  vec3 cl = max( c, vec3( 0.0 ) );',
        '  vec3 hi = 1.055 * pow( cl, vec3( 1.0 / 2.4 ) ) - vec3( 0.055 );',
        '  vec3 lo = 12.92 * cl;',
        '  return mix( lo, hi, step( vec3( 0.0031308 ), cl ) );',
        '}',
        'float tdvDitherHash( vec2 p ) {',
        '  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );',
        '  p3 += dot( p3, p3.yzx + 33.33 );',
        '  return fract( ( p3.x + p3.y ) * p3.z );',
        '}',
        'void main() {',
        '  vec3 sceneCol = max( texture2D( tScene, vUv ).rgb, vec3( 0.0 ) );',
        '  vec3 bloom1 = max( texture2D( tBloom1, vUv ).rgb, vec3( 0.0 ) );',
        '  vec3 bloom2 = max( texture2D( tBloom2, vUv ).rgb, vec3( 0.0 ) );',
        '  vec3 hdr = sceneCol + ( bloom1 * 0.65 + bloom2 * 0.55 ) * uBloomStrength;',
        '  vec3 ldr = tdvACESFilmicToneMapping( hdr, uExposure );',
        '  float vig = 1.0 - smoothstep( 0.55, 1.38, length( vUv - 0.5 ) * 1.45 ) * uVignetteStrength;',
        '  ldr *= vig;',
        '  vec3 srgb = tdvLinearToSRGB( ldr );',
        '  float r1 = tdvDitherHash( gl_FragCoord.xy );',
        '  float r2 = tdvDitherHash( gl_FragCoord.xy + vec2( 17.3, 41.9 ) );',
        '  float triDither = ( r1 + r2 - 1.0 ) / 255.0;',
        '  srgb = clamp( srgb + vec3( triDither ), 0.0, 1.0 );',
        '  gl_FragColor = vec4( srgb, 1.0 );',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });

    var fsMesh = new THREE.Mesh(fsGeo, prefilterMat);
    fsMesh.frustumCulled = false;
    fsScene.add(fsMesh);

    var info = {
      halfFloat: useHalfFloat,
      msaaSamples: msaaSamples,
      width: curW,
      height: curH
    };

    function resize(w, h) {
      if (disposed) return;
      var nw = Math.max(1, Math.floor(w || 1));
      var nh = Math.max(1, Math.floor(h || 1));
      if (nw === curW && nh === curH) return;
      curW = nw;
      curH = nh;
      dims = calcBloomDims(curW, curH);

      sceneRT.setSize(curW, curH);
      prefilterRT.setSize(dims.halfW, dims.halfH);
      blurRT1A.setSize(dims.halfW, dims.halfH);
      blurRT1B.setSize(dims.halfW, dims.halfH);
      blurRT2A.setSize(dims.qtrW, dims.qtrH);
      blurRT2B.setSize(dims.qtrW, dims.qtrH);

      prefilterMat.uniforms.uTexelSize.value.set(1.0 / curW, 1.0 / curH);
      info.width = curW;
      info.height = curH;
    }

    function setTheme(themeName, dt, focusActive) {
      if (disposed) return;
      var preset = BLOOM_THEME_PRESETS[themeName] || BLOOM_THEME_PRESETS.day;
      var k = (typeof dt === 'number' && dt > 0) ? Math.min(1.0, dt * 3.0) : 1.0;

      var targetThreshold = preset.threshold - (focusActive ? 0.03 : 0.0);
      if (!useHalfFloat) {
        targetThreshold = Math.min(targetThreshold, 0.82);
      }
      var targetStrength = preset.bloomStrength * (focusActive ? 1.12 : 1.0);
      var targetExposure = preset.exposure + (focusActive ? 0.02 : 0.0);

      prefilterMat.uniforms.uThreshold.value = lerp(prefilterMat.uniforms.uThreshold.value, targetThreshold, k);
      compositeMat.uniforms.uBloomStrength.value = lerp(compositeMat.uniforms.uBloomStrength.value, targetStrength, k);
      compositeMat.uniforms.uExposure.value = lerp(compositeMat.uniforms.uExposure.value, targetExposure, k);
    }

    function render(scene, camera) {
      if (disposed || !renderer || !scene || !camera) return;

      var prevTarget = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null;
      var prevToneMapping = renderer.toneMapping;
      var prevOutputEncoding = renderer.outputEncoding;
      var prevAutoClear = renderer.autoClear;

      try {
        // 1. Render linear HDR scene into sceneRT
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.setRenderTarget(sceneRT);
        if (typeof renderer.clear === 'function') {
          renderer.clear(true, true, false);
        }
        renderer.render(scene, camera);

        renderer.autoClear = false;

        // 2. Prefilter bright emissive highlights into half-res prefilterRT
        fsMesh.material = prefilterMat;
        prefilterMat.uniforms.tDiffuse.value = sceneRT.texture;
        renderer.setRenderTarget(prefilterRT);
        renderer.render(fsScene, fsCamera);

        // 3. Half-res 9-tap separable Gaussian blur (H -> V)
        fsMesh.material = blurHMat;
        blurHMat.uniforms.tDiffuse.value = prefilterRT.texture;
        blurHMat.uniforms.uTexelSize.value.set(1.0 / dims.halfW, 1.0 / dims.halfH);
        renderer.setRenderTarget(blurRT1A);
        renderer.render(fsScene, fsCamera);

        fsMesh.material = blurVMat;
        blurVMat.uniforms.tDiffuse.value = blurRT1A.texture;
        blurVMat.uniforms.uTexelSize.value.set(1.0 / dims.halfW, 1.0 / dims.halfH);
        renderer.setRenderTarget(blurRT1B);
        renderer.render(fsScene, fsCamera);

        // 4. Quarter-res downsampled 9-tap separable Gaussian blur (H -> V)
        fsMesh.material = blurHMat;
        blurHMat.uniforms.tDiffuse.value = blurRT1B.texture;
        blurHMat.uniforms.uTexelSize.value.set(1.0 / dims.halfW, 1.0 / dims.halfH);
        renderer.setRenderTarget(blurRT2A);
        renderer.render(fsScene, fsCamera);

        fsMesh.material = blurVMat;
        blurVMat.uniforms.tDiffuse.value = blurRT2A.texture;
        blurVMat.uniforms.uTexelSize.value.set(1.0 / dims.qtrW, 1.0 / dims.qtrH);
        renderer.setRenderTarget(blurRT2B);
        renderer.render(fsScene, fsCamera);

        // 5. Final Composite + ACES Filmic + LinearToSRGB + Dither directly to screen
        if (THREE.LinearEncoding !== undefined) {
          renderer.outputEncoding = THREE.LinearEncoding;
        }
        fsMesh.material = compositeMat;
        compositeMat.uniforms.tScene.value = sceneRT.texture;
        compositeMat.uniforms.tBloom1.value = blurRT1B.texture;
        compositeMat.uniforms.tBloom2.value = blurRT2B.texture;
        renderer.setRenderTarget(null);
        renderer.render(fsScene, fsCamera);
      } finally {
        if (typeof renderer.setRenderTarget === 'function') {
          renderer.setRenderTarget(prevTarget);
        }
        renderer.toneMapping = prevToneMapping;
        renderer.outputEncoding = prevOutputEncoding;
        renderer.autoClear = prevAutoClear;
      }
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (sceneRT)     { sceneRT.dispose();     sceneRT = null; }
      if (prefilterRT) { prefilterRT.dispose(); prefilterRT = null; }
      if (blurRT1A)    { blurRT1A.dispose();    blurRT1A = null; }
      if (blurRT1B)    { blurRT1B.dispose();    blurRT1B = null; }
      if (blurRT2A)    { blurRT2A.dispose();    blurRT2A = null; }
      if (blurRT2B)    { blurRT2B.dispose();    blurRT2B = null; }
      if (fsGeo)        { fsGeo.dispose();        fsGeo = null; }
      if (prefilterMat) { prefilterMat.dispose(); prefilterMat = null; }
      if (blurHMat)     { blurHMat.dispose();     blurHMat = null; }
      if (blurVMat)     { blurVMat.dispose();     blurVMat = null; }
      if (compositeMat) { compositeMat.dispose(); compositeMat = null; }
    }

    return {
      info: info,
      resize: resize,
      setTheme: setTheme,
      render: render,
      dispose: dispose
    };
  }

  // =========================================================================
  // Public UMD Export
  // =========================================================================
  global.TDVGraphicsFX = {
    version: '17.0.0',
    noise: noiseApi,
    GLSL_NOISE: GLSL_NOISE,
    generateSurfaceMaps: generateSurfaceMaps,
    generateTerrainDetailMaps: generateTerrainDetailMaps,
    createSkyEnvironmentMap: createSkyEnvironmentMap,
    createSharedUniforms: createSharedUniforms,
    enhanceStandardMaterial: enhanceStandardMaterial,
    createRiverWaterSystem: createRiverWaterSystem,
    createVolumetricLightSystem: createVolumetricLightSystem,
    createBloomComposer: createBloomComposer
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
