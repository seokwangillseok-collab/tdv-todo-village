/**
 * 투두 빌리지 v6 — Foundation-Inspired Stylized Low-Poly 3D Diorama Renderer
 * Pure browser UMD script (no ES module import/export).
 * Depends on: window.THREE (r146), window.terrainHeightV4, window.riverCenterXAtZ, window.isWaterAtV4,
 *             window.V5_BUILDING_BUILDERS_A, window.V5_BUILDING_BUILDERS_B,
 *             window.V6_BUILDING_BUILDERS_C, window.V6_BUILDING_BUILDERS_D.
 * Exposes: window.FoundationRendererV6
 */
(function (global) {
  'use strict';

  var WORLD_SIZE = 110;
  var WORLD_HALF = WORLD_SIZE / 2;
  var TERRAIN_SEGMENTS = 108;
  var PAN_CLAMP = 44;
  var RIVER_HALF_WIDTH = 3.4;

  var ROAD_STYLES = {
    dirt:      { w: 1.45, l: 2.0, border: 'rgba(140,126,90,0.45)', core: '#ccb48b', pad: 0.26, color: 0xccb48b },
    cobble:    { w: 1.65, l: 2.0, border: '#a89d88', core: '#ddd2be', pad: 0.22, color: 0xddd2be },
    brick:     { w: 1.60, l: 2.0, border: '#a68e78', core: '#c68067', pad: 0.22, color: 0xc68067 },
    marble:    { w: 1.95, l: 2.0, border: '#bfb8a8', core: '#ece6d8', pad: 0.22, color: 0xece6d8 },
    boulevard: { w: 2.25, l: 2.0, border: '#9a9ea4', core: '#b7bcc2', pad: 0.18, sidewalk: '#e4dfd3', swPad: 0.70, color: 0xb7bcc2 }
  };
  var ROAD_STYLE_ORDER = ['dirt', 'cobble', 'brick', 'marble', 'boulevard'];
  var RURAL_BUILDINGS = {
    farm: 1, dairy: 1, lumber: 1, windmill: 1, garden: 1, harbor: 1, shipyard: 1,
    paddy_field: 1, ranch: 1, hill_mine: 1, steam_factory: 1,
    apiary: 1, orchard: 1, herbalist: 1, charcoal_kiln: 1,
    botanical_courtyard: 1, terracotta_kiln: 1, iron_foundry: 1, locomotive_shed: 1
  };
  var PASTORAL_EXTRA_BUILDINGS = {
    orangery: 1, winery: 1, olive_press: 1
  };
  var URBAN_ROW_BUILDINGS = {
    cottage: 1, manor_house: 1, bakery: 1, tavern: 1, blacksmith: 1, weaver: 1, chapel: 1,
    printing_press: 1, apothecary: 1, guild_bank: 1, art_atelier: 1, bell_palazzo: 1,
    clockmaker: 1, cartographer: 1, glassworks: 1, loggia: 1, department_store: 1,
    grand_hotel: 1, post_office: 1, fire_station: 1, city_library: 1, theater: 1,
    stone_archway: 1, cobbler_row: 1, herb_cloister: 1, cheese_cellar: 1,
    florentine_loggia: 1, silversmith_palazzo: 1, trattoria_courtyard: 1, fresco_chapel: 1,
    haussmann_corner: 1, patisserie_arcade: 1, baroque_townhouse: 1, iron_conservatory: 1
  };
  var HIERARCHY_LANDMARK_IDS = {
    abbey: 1, manor: 1, clock_tower: 1, observatory: 1,
    stone_aqueduct: 1, tournament_arena: 1, duomo_cathedral: 1, royal_palace: 1,
    grand_colosseum: 1, iron_spire: 1, crystal_palace: 1, grand_opera: 1,
    fortress_citadel: 1, great_windmill_keep: 1, pilgrim_basilica: 1, round_table_hall: 1,
    venice_doge_palace: 1, renaissance_bridge_plaza: 1, medici_botanical_villa: 1, grand_bell_campanile: 1,
    grand_central_terminus: 1, national_pantheon: 1, royal_botanic_dome: 1, world_expo_palace: 1
  };
  var HIERARCHY_CIVIC_IDS = {
    town_hall: 1, chapel: 1, guild_hall: 1, market_hall: 1, university: 1,
    opera_house: 1, train_station: 1, department_store: 1, bell_palazzo: 1,
    grand_bazaar: 1, cathedral_school: 1, courthouse: 1, court_house: 1,
    parliament: 1, concert_hall: 1, music_hall: 1, museum: 1, steam_factory: 1,
    library: 1, city_library: 1, hospital: 1, theater: 1, ferris_park: 1,
    guild_bank: 1, grand_hotel: 1, art_atelier: 1, shipyard: 1, castle_keep: 1,
    city_gate: 1, gatehouse: 1, bank: 1, palace: 1,
    stock_exchange: 1, central_bank_annex: 1, merchant_palazzo: 1,
    academy_music: 1, triumph_arch: 1, tram_depot: 1,
    iron_foundry: 1, locomotive_shed: 1, brewery_hall: 1, public_bath: 1,
    customs_house: 1, steam_dock: 1,
    florentine_loggia: 1, silversmith_palazzo: 1, fresco_chapel: 1,
    haussmann_corner: 1, patisserie_arcade: 1, baroque_townhouse: 1, iron_conservatory: 1
  };
  var HIERARCHY_MEDIUM_IDS = {
    market: 1, tavern: 1, blacksmith: 1, lumber: 1, farm: 1, dairy: 1,
    ranch: 1, hill_mine: 1, quarry: 1, windmill: 1, watermill: 1, harbor: 1,
    winery: 1, brewery: 1, printing_press: 1, textile_mill: 1, paddy_field: 1,
    charcoal_kiln: 1, sawmill: 1, tannery: 1, glassworks: 1, foundry: 1,
    olive_press: 1, marble_yard: 1, gasworks: 1, granary: 1, stable: 1,
    terracotta_kiln: 1, venetian_pier: 1, bell_foundry: 1,
    stone_archway: 1, herb_cloister: 1, trattoria_courtyard: 1, cheese_cellar: 1
  };
  var HIERARCHY_TOWNHOUSE_IDS = {
    cobbler_row: 1
  };
  var HIERARCHY_COMPACT_IDS = {
    well: 1, shrine: 1, apiary: 1, herb_garden: 1, herbalist: 1,
    fountain: 1, statue: 1, watch_post: 1, gazebo: 1, bandstand: 1,
    post_office: 1, garden: 1, vineyard: 1, orchard: 1, flower_shop: 1,
    newsstand: 1, kiosk: 1, boulevard_kiosk: 1, pigeon_loft: 1,
    dovecote: 1, beehive: 1, lantern_maker: 1, botanical_courtyard: 1
  };

  var DEFAULT_BUILDING_RADII = {
    // Pack A & B (v5 core + monuments)
    cottage: 1.55,
    paddy_field: 2.05,
    ranch: 2.15,
    hill_mine: 1.95,
    steam_factory: 2.25,
    manor_house: 2.0,
    well: 1.35,
    garden: 1.85,
    lumber: 1.75,
    farm: 2.25,
    dairy: 2.05,
    blacksmith: 1.75,
    weaver: 1.7,
    windmill: 1.8,
    watermill: 1.95,
    market: 2.2,
    bakery: 1.75,
    tavern: 1.95,
    chapel: 1.95,
    theater: 2.35,
    abbey: 2.8,
    manor: 2.8,
    clock_tower: 2.15,
    observatory: 2.65,
    // Pack C (v6 harbor + Renaissance Era 2 + Modern Europe Era 3)
    harbor: 1.65,
    printing_press: 1.5,
    apothecary: 1.4,
    guild_bank: 1.75,
    art_atelier: 1.55,
    bell_palazzo: 1.75,
    train_station: 2.1,
    department_store: 1.85,
    bandstand: 1.45,
    post_office: 1.6,
    ferris_park: 1.95,
    // Pack D (20 additional European buildings)
    glassworks: 1.65,
    clockmaker: 1.45,
    olive_press: 1.6,
    orangery: 1.8,
    marble_yard: 1.85,
    cartographer: 1.5,
    university: 2.2,
    loggia: 1.75,
    winery: 1.75,
    gatehouse: 1.8,
    tram_depot: 1.95,
    gasworks: 1.8,
    textile_mill: 1.95,
    hospital: 2.05,
    stock_exchange: 2.15,
    grand_hotel: 2.1,
    city_library: 1.95,
    fire_station: 1.7,
    shipyard: 1.85,
    triumph_arch: 1.9,
    // Landmark Pack (8 new European landmarks)
    stone_aqueduct: 2.4,
    tournament_arena: 2.4,
    duomo_cathedral: 2.5,
    royal_palace: 2.6,
    grand_colosseum: 2.6,
    iron_spire: 2.4,
    crystal_palace: 2.7,
    grand_opera: 2.6,
    // Old-Town Pack (v15 — 12 dense European historic buildings)
    stone_archway: 1.35,
    cobbler_row: 1.25,
    herb_cloister: 1.45,
    cheese_cellar: 1.30,
    florentine_loggia: 1.55,
    silversmith_palazzo: 1.45,
    trattoria_courtyard: 1.40,
    fresco_chapel: 1.50,
    haussmann_corner: 1.55,
    patisserie_arcade: 1.55,
    baroque_townhouse: 1.50,
    iron_conservatory: 1.50
  };

  var ROLE_STYLES = {
    woodcutter: { tunic: 0x3b7a4a, hat: 0x5c432b, hatType: 'hood' },
    farmer:     { tunic: 0xc9963b, hat: 0xe3c878, hatType: 'straw' },
    baker:      { tunic: 0xe8dfd1, hat: 0xf7f4ee, hatType: 'beret' },
    blacksmith: { tunic: 0x4a4542, hat: 0x2e2a28, hatType: 'cap' },
    weaver:     { tunic: 0x8f4a7a, hat: 0xd9a848, hatType: 'beret' },
    merchant:   { tunic: 0x3a6ea5, hat: 0x8f2d38, hatType: 'beret' },
    builder:    { tunic: 0xb56b38, hat: 0xd9a13b, hatType: 'helmet' },
    miller:     { tunic: 0xd9ceb8, hat: 0x7d654b, hatType: 'cap' },
    monk:       { tunic: 0x6b5344, hat: 0x594235, hatType: 'hood' },
    scholar:    { tunic: 0x354d73, hat: 0x25354f, hatType: 'beret' },
    villager:   { tunic: 0x5d8259, hat: 0x7a593c, hatType: 'cap' }
  };

  var CARRY_COLORS = {
    wood:      0x7c5130,
    wheat:     0xe8c14a,
    food:      0xe8c14a,
    livestock: 0xf4eee2,
    ore:       0x6d757d,
    coal:      0x272a30,
    bread:     0xd98f3f,
    stone:     0x9aa3ab,
    gold:      0xf5c842,
    goods:     0xc94a4a,
    cloth:     0x8f4a7a,
    iron:      0x545d66,
    steel:     0x4b5c6e,
    milk:      0xf5f2eb,
    craft:     0xd97b48,
    wine:      0x8a2442,
    knowledge: 0x3b6cb5,
    steam:     0xb8c4cc,
    culture:   0xc94f7c
  };

  var THEMES = {
    day: {
      sky: 0x84bbe4,
      fog: 0xc2dcf0,
      fogDensity: 0.0056,
      sunColor: 0xffefd0,
      sunIntensity: 1.24,
      sunPos: [26, 22, 18],
      hemiSky: 0xd0e8ff,
      hemiGround: 0x5c7244,
      hemiIntensity: 0.60,
      ambientColor: 0xfff3de,
      ambientIntensity: 0.18,
      waterColor: 0x3b8ca8,
      waterEmissive: 0x0b2c3d,
      windowEmissive: 0.1,
      lanternIntensity: 0.0,
      villageLightIntensity: 0.0
    },
    sunset: {
      sky: 0xe08450,
      fog: 0xd98a58,
      fogDensity: 0.0064,
      sunColor: 0xff8e36,
      sunIntensity: 1.32,
      sunPos: [-28, 10, 16],
      hemiSky: 0xffa86a,
      hemiGround: 0x423228,
      hemiIntensity: 0.44,
      ambientColor: 0xffad6e,
      ambientIntensity: 0.12,
      waterColor: 0x4d7e99,
      waterEmissive: 0x3e2214,
      windowEmissive: 0.78,
      lanternIntensity: 0.60,
      villageLightIntensity: 0.62
    },
    night: {
      sky: 0x0b152b,
      fog: 0x101e3b,
      fogDensity: 0.0072,
      sunColor: 0x7ba4e8,
      sunIntensity: 0.36,
      sunPos: [-18, 24, -14],
      hemiSky: 0x263d6b,
      hemiGround: 0x101816,
      hemiIntensity: 0.28,
      ambientColor: 0x1b2b4a,
      ambientIntensity: 0.14,
      waterColor: 0x204869,
      waterEmissive: 0x0a1c30,
      windowEmissive: 1.5,
      lanternIntensity: 1.25,
      villageLightIntensity: 1.45
    }
  };

  var FX_THEME_PRESETS = {
    day: {
      rimColor: 0xfff1d6,
      rimStrength: 0.32,
      sssStrength: 0.48,
      aoStrength: 0.44,
      fogHeightDensity: 0.16,
      mieColor: 0xffdca8,
      mieStrength: 0.24
    },
    sunset: {
      rimColor: 0xffaa56,
      rimStrength: 0.56,
      sssStrength: 0.62,
      aoStrength: 0.48,
      fogHeightDensity: 0.24,
      mieColor: 0xff903c,
      mieStrength: 0.48
    },
    night: {
      rimColor: 0x74a4f2,
      rimStrength: 0.36,
      sssStrength: 0.10,
      aoStrength: 0.50,
      fogHeightDensity: 0.26,
      mieColor: 0x3b5c99,
      mieStrength: 0.20
    }
  };

  var FX_SEASON_SSS_COLORS = {
    spring: 0x9be04a,
    sakura: 0xffc4d8,
    autumn: 0xf29436,
    winter: 0xc8e4f6
  };

  var ERA_PATH_PALETTES = {
    1: { core: [206, 188, 156], edge: [182, 163, 130], speckle: [154, 136, 106], cobble: true },
    2: { core: [216, 199, 171], edge: [194, 176, 146], speckle: [168, 150, 124], cobble: true },
    3: { core: [210, 214, 220], edge: [184, 190, 198], speckle: [154, 161, 172], cobble: true }
  };

  var SEASON_FOLIAGE_PALETTES = {
    spring: [0x5fa858, 0x4d8f4a, 0x72b862],
    sakura: [0xf7b7cc, 0xf29eb8, 0xfce0ea, 0xf7b7cc, 0x78b86a],
    autumn: [0xd96b27, 0xe3a832, 0xb83b28, 0xc9822b],
    winter: [0xdce8f0, 0xeef5fa, 0x5a7870, 0xc7d8e4]
  };

  var SEASON_TERRAIN_TINTS = {
    spring: null,
    sakura: 'rgba(255, 226, 234, 0.13)',
    autumn: 'rgba(195, 145, 65, 0.22)',
    winter: 'rgba(235, 244, 252, 0.72)'
  };

  var SEASON_PARTICLE_COLORS = {
    sakura: [0xf7b7cc, 0xf29eb8, 0xfce0ea],
    autumn: [0xd96b27, 0xe3a832, 0xb83b28, 0xc9822b],
    winter: [0xffffff, 0xeef5fa, 0xdce8f0]
  };

  function getRiverCenter(z) {
    if (typeof global.riverCenterXAtZ === 'function') return global.riverCenterXAtZ(z);
    return 14.2 + Math.sin(z * 0.14) * 2.5 + Math.cos(z * 0.07) * 1.1;
  }

  function getTerrainHeight(x, z) {
    if (typeof global.terrainHeightV4 === 'function') return global.terrainHeightV4(x, z);
    var riverDist = Math.abs(x - getRiverCenter(z));
    var r = Math.sqrt(x * x + z * z);
    var base = 0.9 + Math.sin(x * 0.13) * 0.4 + Math.cos(z * 0.11) * 0.35;
    if (r < 8) base = 0.9 + (base - 0.9) * (r / 8) * 0.45;
    if (riverDist < 4.9) {
      var t = Math.max(0, 1 - riverDist / 4.9);
      base -= t * t * 1.6;
    }
    return base;
  }

  function isWaterAt(x, z) {
    if (typeof global.isWaterAtV4 === 'function') return global.isWaterAtV4(x, z);
    return Math.abs(x - getRiverCenter(z)) < RIVER_HALF_WIDTH;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function worldToPathUV(x, z) {
    return {
      u: (x + WORLD_HALF) / WORLD_SIZE,
      v: (z + WORLD_HALF) / WORLD_SIZE
    };
  }

  function normalizeBuildId(id) {
    if (!id) return null;
    var s = String(id);
    return s.indexOf('landmark:') === 0 ? s.slice(9) : s;
  }

  function isLandmarkId(id) {
    var cleanId = normalizeBuildId(id);
    if (!cleanId) return false;
    var gd = global.GAME_DATA_V6 || global.GAME_DATA_V5 || global.GAME_DATA_V4;
    if (gd && gd.LANDMARKS) {
      if (Array.isArray(gd.LANDMARKS)) {
        if (gd.LANDMARKS.some(function (b) { return b && b.id === cleanId; })) return true;
      } else if (gd.LANDMARKS[cleanId]) {
        return true;
      }
    }
    var packLM = global.V6_LANDMARK_BUILDERS || {};
    var packLM2 = global.V6_LANDMARK_BUILDERS_2 || {};
    return typeof packLM[cleanId] === 'function' || typeof packLM2[cleanId] === 'function';
  }

  function lookupBuildingDef(buildingId) {
    var cleanId = normalizeBuildId(buildingId);
    if (!cleanId) return null;
    var gd = global.GAME_DATA_V6 || global.GAME_DATA_V5 || global.GAME_DATA_V4;
    if (!gd) return null;
    var col = gd.BUILDINGS;
    if (col) {
      var def = Array.isArray(col)
        ? col.find(function (b) { return b.id === cleanId; })
        : col[cleanId];
      if (def) return def;
    }
    var lms = gd.LANDMARKS;
    if (lms) {
      var ldef = Array.isArray(lms)
        ? lms.find(function (b) { return b.id === cleanId; })
        : lms[cleanId];
      if (ldef) return ldef;
    }
    return null;
  }

  function lookupBuildingRadius(buildingId) {
    var cleanId = normalizeBuildId(buildingId);
    var def = lookupBuildingDef(cleanId);
    if (def && Number(def.radius) > 0) return Number(def.radius);
    return DEFAULT_BUILDING_RADII[cleanId] || 1.7;
  }

  function isRiversideBuilding(buildingId) {
    var cleanId = normalizeBuildId(buildingId);
    if (
      cleanId === 'harbor' ||
      cleanId === 'shipyard' ||
      cleanId === 'fisherman_hut' ||
      cleanId === 'customs_house' ||
      cleanId === 'venetian_pier' ||
      cleanId === 'steam_dock'
    ) return true;
    var def = lookupBuildingDef(cleanId);
    return !!(def && def.riversideOnly);
  }

  function roadCapsuleDistance(x, z, tile) {
    var dx = x - tile.x;
    var dz = z - tile.z;
    var ang = tile.angle || 0;
    var sn = Math.sin(ang);
    var cs = Math.cos(ang);
    var tw = tile.width || 1.65;
    var tl = tile.length !== undefined ? tile.length : (tile.len !== undefined ? tile.len : 2.8);
    var halfLen = Math.max(0.1, tl * 0.5 - tw * 0.5);
    var along = dx * sn + dz * cs;
    var perp = dx * cs - dz * sn;
    return Math.hypot(perp, Math.max(0, Math.abs(along) - halfLen)) - tw * 0.5;
  }

  function getBuildingHierarchyScale(type, isLandmark, era) {
    var cleanType = normalizeBuildId(type) || '';
    var packLM = global.V6_LANDMARK_BUILDERS || {};
    var packLM2 = global.V6_LANDMARK_BUILDERS_2 || {};
    var landmark = !!isLandmark ||
      (type && String(type).indexOf('landmark:') === 0) ||
      !!HIERARCHY_LANDMARK_IDS[cleanType] ||
      typeof packLM[cleanType] === 'function' ||
      typeof packLM2[cleanType] === 'function' ||
      isLandmarkId(cleanType);
    var baseScale;
    if (landmark) {
      baseScale = 1.52;
    } else if (HIERARCHY_CIVIC_IDS[cleanType]) {
      baseScale = 1.34;
    } else if (HIERARCHY_MEDIUM_IDS[cleanType]) {
      baseScale = 1.08;
    } else if (HIERARCHY_TOWNHOUSE_IDS[cleanType]) {
      baseScale = 0.98;
    } else if (HIERARCHY_COMPACT_IDS[cleanType]) {
      baseScale = 0.68;
    } else {
      baseScale = 0.94;
    }
    var e = era || 1;
    var eraMult = e >= 3 ? 1.12 : (e === 2 ? 1.05 : 1.00);
    return baseScale * eraMult;
  }

  // =========================================================================
  // Geometry & Material Cache (with Nano Banana PBR Texture Atlas & Bump Relief)
  // =========================================================================
  var PBR_TEXTURE_SPECS = {
    wall_medieval:    { file: 'wall_medieval.jpg',    url: 'assets/textures/wall_medieval.jpg',    rx: 1.4, ry: 1.4 },
    wall_renaissance: { file: 'wall_renaissance.jpg', url: 'assets/textures/wall_renaissance.jpg', rx: 1.8, ry: 1.8 },
    wall_haussmann:   { file: 'wall_haussmann.jpg',   url: 'assets/textures/wall_haussmann.jpg',   rx: 1.8, ry: 1.8 },
    wall_brick:       { file: 'wall_brick.jpg',       url: 'assets/textures/wall_brick.jpg',       rx: 1.6, ry: 1.6 },
    roof_terracotta:  { file: 'roof_terracotta.jpg',  url: 'assets/textures/roof_terracotta.jpg',  rx: 2.0, ry: 2.0 },
    roof_mansard:     { file: 'roof_mansard.jpg',     url: 'assets/textures/roof_mansard.jpg',     rx: 2.0, ry: 2.0 }
  };

  var PBR_ROLE_CONFIG = {
    roof_terracotta:  { bumpScale: 0.085, whiteBlend: 0.45, normalScale: 0.85 },
    roof_mansard:     { bumpScale: 0.075, whiteBlend: 0.42, normalScale: 0.72 },
    wall_brick:       { bumpScale: 0.065, whiteBlend: 0.48, normalScale: 0.82 },
    wall_medieval:    { bumpScale: 0.055, whiteBlend: 0.35, normalScale: 0.62 },
    wall_renaissance: { bumpScale: 0.068, whiteBlend: 0.36, normalScale: 0.68 },
    wall_haussmann:   { bumpScale: 0.065, whiteBlend: 0.34, normalScale: 0.65 }
  };

  function hexToHsl(hex) {
    var r = ((hex >> 16) & 255) / 255;
    var g = ((hex >> 8) & 255) / 255;
    var b = (hex & 255) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) * 0.5;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return { h: h, s: s, l: l };
  }

  function isSlateRoofHex(hex) {
    if (typeof hex !== 'number') return false;
    var hsl = hexToHsl(hex);
    if (hsl.h >= 190 && hsl.h <= 240 && hsl.s >= 0.08 && hsl.s <= 0.48 && hsl.l >= 0.16 && hsl.l <= 0.48) return true;
    if (hsl.s <= 0.14 && hsl.l >= 0.16 && hsl.l <= 0.40) return true;
    return false;
  }

  function applyBoxRoofUVs(THREE, geo, width, height, depth, isGable) {
    var pos = geo.attributes.position;
    var norm = geo.attributes.normal;
    if (!pos || !norm) return;
    var uvs = new Float32Array(pos.count * 2);
    var w = Math.max(0.001, width);
    var h = Math.max(0.001, height);
    var d = Math.max(0.001, depth);
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var nx = Math.abs(norm.getX(i)), ny = Math.abs(norm.getY(i)), nz = Math.abs(norm.getZ(i));
      var u, v;
      if (isGable) {
        if (nz > 0.72) {
          u = (x / w) + 0.5;
          v = y / h;
        } else if (ny > 0.85 && y < 0.02) {
          u = (x / w) + 0.5;
          v = (z / d) + 0.5;
        } else {
          u = (z / d) + 0.5;
          v = y / h;
        }
      } else {
        if (ny > 0.85) {
          u = (x / w) + 0.5;
          v = (z / d) + 0.5;
        } else if (nx >= nz) {
          u = (z / d) + 0.5;
          v = y / h;
        } else {
          u = (x / w) + 0.5;
          v = y / h;
        }
      }
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  function qGeo(v) {
    return Math.round((Number(v) || 0) * 50) / 50;
  }

  function AssetCache(THREE, opts) {
    this.THREE = THREE;
    this.fastMode = !!(opts && opts.fastMode);
    this.ultraLite = !!(opts && opts.ultraLite);
    this.isMobile = !!(opts && opts.isMobile);
    this.fxUniforms = (opts && opts.fxUniforms) || null;
    this._disposed = false;
    this.geometries = {};
    this._cachedGeoSet = typeof Set === 'function' ? new Set() : null;
    this.materials = {};
    this.textures = {};
    this.surfaceMaps = {};
    this.currentEra = 1;
    this._unitUpdateFn = createUnitUpdateMatrix(THREE);

    this._loadPbrTextures();

    if (this.fastMode) {
      this.windowGlowMat = new THREE.MeshLambertMaterial({
        color: 0xffe4a1,
        emissive: 0xffb84d,
        emissiveIntensity: 0.1
      });

      this.lanternGlowMat = new THREE.MeshLambertMaterial({
        color: 0xfff0be,
        emissive: 0xffaa33,
        emissiveIntensity: 0.25
      });
    } else {
      this.windowGlowMat = new THREE.MeshStandardMaterial({
        color: 0xffe4a1,
        emissive: 0xffb84d,
        emissiveIntensity: 0.1,
        roughness: 0.35,
        metalness: 0.05
      });

      this.lanternGlowMat = new THREE.MeshStandardMaterial({
        color: 0xfff0be,
        emissive: 0xffaa33,
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.0
      });
    }
  }

  AssetCache.prototype._loadPbrTextures = function () {
    if (this.ultraLite) return;
    var THREE = this.THREE;
    if (!THREE || typeof THREE.TextureLoader !== 'function') return;
    var self = this;
    var loader = new THREE.TextureLoader();
    var baseDir = this.fastMode ? 'assets/textures/mobile/' : 'assets/textures/';
    var keys = Object.keys(PBR_TEXTURE_SPECS);
    for (var i = 0; i < keys.length; i++) {
      (function (role) {
        var spec = PBR_TEXTURE_SPECS[role];
        var texUrl = baseDir + spec.file;
        try {
          var tex = loader.load(
            texUrl,
            function (loaded) {
              if (self._disposed) return;
              loaded.needsUpdate = true;
              if (!self.fastMode && !self.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.generateSurfaceMaps === 'function' && loaded && loaded.image) {
                var maps = global.TDVGraphicsFX.generateSurfaceMaps(THREE, loaded.image, role, {
                  size: self.isMobile ? 128 : 256,
                  repeatX: spec.rx,
                  repeatY: spec.ry,
                  anisotropy: self.isMobile ? 2 : 4
                });
                if (maps) {
                  if (self.surfaceMaps[role] && typeof self.surfaceMaps[role].dispose === 'function') {
                    self.surfaceMaps[role].dispose();
                  }
                  self.surfaceMaps[role] = maps;
                  var rCfg = PBR_ROLE_CONFIG[role];
                  var nScale = (rCfg && rCfg.normalScale !== undefined) ? rCfg.normalScale : 0.65;
                  for (var mk in self.materials) {
                    var m = self.materials[mk];
                    if (m && m.map === loaded && m.isMeshStandardMaterial) {
                      m.normalMap = maps.normalMap;
                      m.normalScale = new THREE.Vector2(nScale, nScale);
                      m.roughnessMap = maps.roughnessMap;
                      m.roughness = 1.0;
                      m.aoMap = maps.aoMap;
                      m.aoMapIntensity = 0.62;
                      m.bumpMap = null;
                      m.needsUpdate = true;
                    }
                  }
                }
              }
            },
            undefined,
            function () {
              // Graceful fallback if a texture file is missing
              if (self.textures[role] === tex) {
                delete self.textures[role];
                for (var mk in self.materials) {
                  var m = self.materials[mk];
                  if (m && m.map === tex) {
                    m.map = null;
                    if ('bumpMap' in m) m.bumpMap = null;
                    m.needsUpdate = true;
                  }
                }
              }
            }
          );
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(spec.rx, spec.ry);
          if (THREE.sRGBEncoding !== undefined) {
            tex.encoding = THREE.sRGBEncoding;
          }
          tex.anisotropy = self.fastMode ? 1 : 4;
          self.textures[role] = tex;
        } catch (e) {
          // Ignore loader errors in headless/restricted environments
        }
      })(keys[i]);
    }
  };

  AssetCache.prototype._getEraWallRole = function () {
    if (this.currentEra >= 3) return 'wall_haussmann';
    if (this.currentEra === 2) return 'wall_renaissance';
    return 'wall_medieval';
  };

  AssetCache.prototype._classifyTexRole = function (hex, opts) {
    if (opts.noTex) return null;
    if (opts.transparent || (opts.opacity !== undefined && opts.opacity < 0.99)) return null;
    if (opts.texRole) {
      if (opts.texRole === 'wall') return this._getEraWallRole();
      return PBR_ROLE_CONFIG[opts.texRole] ? opts.texRole : null;
    }
    if (opts.metalness !== undefined && opts.metalness >= 0.25) return null;
    if (opts.emissive !== undefined && opts.emissive !== -1) return null;
    if (typeof hex !== 'number') return null;

    var hsl = hexToHsl(hex);
    var h = hsl.h, s = hsl.s, l = hsl.l;

    // Skip foliage greens, water/sky blues, vivid props/banners/gold, and very dark timber/iron
    if (h >= 68 && h <= 168 && s > 0.14) return null;
    if (h >= 170 && h <= 212 && s > 0.28 && l > 0.36) return null;
    if (s > 0.65 && l > 0.42) return null;
    if (l < 0.16) return null;

    // 1. Terracotta / red-orange roof tones
    if (h >= 8 && h <= 25 && s >= 0.40 && s <= 0.72 && l >= 0.42 && l <= 0.59) {
      return 'roof_terracotta';
    }
    // 2. Aged brick tones
    if (((h >= 0 && h <= 18) || h >= 350) && s >= 0.26 && s <= 0.62 && l >= 0.24 && l < 0.42) {
      return 'wall_brick';
    }
    // 3. Slate blue-grey / charcoal mansard roof tones
    if ((h >= 195 && h <= 238 && s >= 0.10 && s <= 0.46 && l >= 0.19 && l <= 0.44) ||
        (s <= 0.12 && l >= 0.19 && l <= 0.35)) {
      return 'roof_mansard';
    }
    // 4. Warm cream / ochre plaster architectural walls vs neutral grey-beige stonework/plinths
    if (h >= 24 && h <= 56 && s >= 0.14 && s <= 0.52 && l >= 0.64 && l <= 0.96) {
      return this._getEraWallRole();
    }
    if ((h >= 24 && h <= 58 && s >= 0.05 && s < 0.14 && l >= 0.50 && l <= 0.92) ||
        (s <= 0.16 && l >= 0.44 && l <= 0.88)) {
      // Neutral stone plinths, foundations, plaza discs & columns always get weathered stone masonry (never half-timber beams!)
      return this.currentEra >= 3 ? 'wall_haussmann' : 'wall_renaissance';
    }
    return null;
  };

  AssetCache.prototype.mat = function (hex, opts) {
    if (hex && typeof hex === 'object' && hex.isMaterial) return hex;
    opts = opts || {};
    var THREE = this.THREE;
    var transp = opts.transparent ? 1 : 0;
    var op = opts.opacity !== undefined ? opts.opacity : 1;
    var em = opts.emissive !== undefined ? opts.emissive : -1;
    var emI = opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : (em !== -1 ? 1.0 : 0);
    var side = opts.side !== undefined ? opts.side : (opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide);
    var fxKind = opts.fxKind || 'building';
    var texRole = this._classifyTexRole(hex, opts);
    var tex = texRole ? this.textures[texRole] : null;
    var roleTag = tex ? texRole : '';

    if (this.fastMode) {
      var fastKey = 'fast_' + hex + '_' + transp + '_' + op + '_' + em + '_' + emI + '_' + side + '_' + roleTag + '_' + fxKind;
      if (!this.materials[fastKey]) {
        var fColor = hex !== undefined ? hex : 0xffffff;
        if (tex && typeof hex === 'number') {
          var fCfg = PBR_ROLE_CONFIG[texRole];
          var fc = new THREE.Color(hex);
          fc.lerp(new THREE.Color(0xffffff), fCfg ? fCfg.whiteBlend : 0.58);
          fColor = fc;
        }
        var fParams = {
          color: fColor,
          transparent: !!opts.transparent,
          opacity: op,
          side: side
        };
        if (tex) {
          fParams.map = tex;
        }
        if (em !== -1) {
          fParams.emissive = em;
          fParams.emissiveIntensity = emI;
        }
        var fastMat = new THREE.MeshLambertMaterial(fParams);
        if (!fastMat.userData) fastMat.userData = {};
        fastMat.userData.tdvFxKind = fxKind;
        this.materials[fastKey] = fastMat;
      }
      return this.materials[fastKey];
    }

    var rough = opts.roughness !== undefined ? opts.roughness : 0.84;
    var metal = opts.metalness !== undefined ? opts.metalness : 0.04;
    var flat = opts.flatShading ? 1 : 0;
    var key = hex + '_' + rough + '_' + metal + '_' + flat + '_' + transp + '_' + op + '_' + em + '_' + emI + '_' + side + '_' + roleTag + '_' + fxKind;
    if (!this.materials[key]) {
      var matColor = hex !== undefined ? hex : 0xffffff;
      if (tex && typeof hex === 'number') {
        var rCfg = PBR_ROLE_CONFIG[texRole];
        var c = new THREE.Color(hex);
        c.lerp(new THREE.Color(0xffffff), rCfg ? rCfg.whiteBlend : 0.58);
        matColor = c;
      }
      var params = {
        color: matColor,
        roughness: rough,
        metalness: metal,
        envMapIntensity: 0.42,
        flatShading: !!opts.flatShading,
        transparent: !!opts.transparent,
        opacity: op,
        side: side
      };
      if (tex) {
        var cfg = PBR_ROLE_CONFIG[texRole];
        var sMaps = this.surfaceMaps ? this.surfaceMaps[texRole] : null;
        params.map = tex;
        if (sMaps) {
          var nScale = (cfg && cfg.normalScale !== undefined) ? cfg.normalScale : 0.65;
          params.normalMap = sMaps.normalMap;
          params.normalScale = new THREE.Vector2(nScale, nScale);
          params.roughnessMap = sMaps.roughnessMap;
          params.roughness = 1.0;
          params.aoMap = sMaps.aoMap;
          params.aoMapIntensity = 0.62;
        } else {
          params.bumpMap = tex;
          params.bumpScale = cfg ? cfg.bumpScale : 0.035;
        }
      }
      if (em !== -1) {
        params.emissive = em;
        params.emissiveIntensity = emI;
      }
      var stdMat = new THREE.MeshStandardMaterial(params);
      if (!stdMat.userData) stdMat.userData = {};
      stdMat.userData.tdvFxKind = fxKind;
      if (!opts.transparent && (opts.opacity === undefined || opts.opacity >= 0.99) && this.fxUniforms && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.enhanceStandardMaterial === 'function') {
        global.TDVGraphicsFX.enhanceStandardMaterial(THREE, stdMat, fxKind, this.fxUniforms);
      }
      this.materials[key] = stdMat;
    }
    return this.materials[key];
  };

  AssetCache.prototype.getBatchMaterial = function (origMat) {
    if (!origMat || (!origMat.isMeshStandardMaterial && !origMat.isMeshLambertMaterial)) return null;
    if (origMat === this.windowGlowMat || origMat === this.lanternGlowMat) return null;
    if (origMat.vertexColors) return null;

    var transp = origMat.transparent ? 1 : 0;
    var op = origMat.opacity !== undefined ? Math.round(origMat.opacity * 20) / 20 : 1;
    var side = origMat.side !== undefined ? origMat.side : this.THREE.FrontSide;
    var dw = origMat.depthWrite === false ? 0 : 1;
    var mapId = origMat.map ? origMat.map.uuid : '';
    var hasEm = !!(origMat.emissive && origMat.emissive.getHex() !== 0 && (origMat.emissiveIntensity || 0) > 0);
    var emHex = hasEm ? origMat.emissive.getHex() : -1;
    var emI = hasEm ? Math.round((origMat.emissiveIntensity || 0) * 20) / 20 : 0;

    if (this.fastMode) {
      var fOp = transp ? (op < 0.62 ? 0.45 : 0.78) : 1;
      var fSide = transp ? this.THREE.DoubleSide : side;
      var fEmHex = (!transp && hasEm) ? 0x38322a : -1;
      var fEmI = (!transp && hasEm) ? 0.45 : 0;
      var fMapId = transp ? '' : mapId;
      var fastKey = 'vc_fast_' + transp + '_' + fOp + '_' + fSide + '_' + dw + '_' + fMapId + '_' + fEmHex + '_' + fEmI;
      if (!this.materials[fastKey]) {
        var fParams = {
          color: 0xffffff,
          vertexColors: true,
          transparent: !!transp,
          opacity: fOp,
          side: fSide,
          depthWrite: !!dw
        };
        if (!transp && origMat.map) fParams.map = origMat.map;
        if (fEmHex !== -1) {
          fParams.emissive = fEmHex;
          fParams.emissiveIntensity = fEmI;
        }
        this.materials[fastKey] = new this.THREE.MeshLambertMaterial(fParams);
      }
      return this.materials[fastKey];
    }

    var fxKind = (origMat.userData && origMat.userData.tdvFxKind) || 'building';
    var rough = origMat.roughness !== undefined ? origMat.roughness : 0.84;
    var metal = origMat.metalness !== undefined ? origMat.metalness : 0.04;
    var rQ = Math.round(rough * 4) / 4;
    var mQ = Math.round(metal * 4) / 4;
    var flat = origMat.flatShading ? 1 : 0;
    var bumpId = origMat.bumpMap ? origMat.bumpMap.uuid : '';
    var bumpS = origMat.bumpMap ? Math.round((origMat.bumpScale || 0) * 1000) / 1000 : 0;
    var normId = origMat.normalMap ? origMat.normalMap.uuid : '';
    var normSx = (origMat.normalMap && origMat.normalScale) ? Math.round(origMat.normalScale.x * 100) / 100 : 0;
    var normSy = (origMat.normalMap && origMat.normalScale) ? Math.round(origMat.normalScale.y * 100) / 100 : 0;
    var roughId = origMat.roughnessMap ? origMat.roughnessMap.uuid : '';
    var aoId = origMat.aoMap ? origMat.aoMap.uuid : '';
    var aoI = origMat.aoMap ? Math.round((origMat.aoMapIntensity !== undefined ? origMat.aoMapIntensity : 1) * 100) / 100 : 0;

    var key = 'vc_' + rQ + '_' + mQ + '_' + flat + '_' + transp + '_' + op + '_' + side + '_' + dw + '_' + mapId + '_' + bumpId + '_' + bumpS + '_' + normId + '_' + normSx + '_' + normSy + '_' + roughId + '_' + aoId + '_' + aoI + '_' + emHex + '_' + emI + '_' + fxKind;
    if (!this.materials[key]) {
      var params = {
        color: 0xffffff,
        vertexColors: true,
        roughness: origMat.roughnessMap ? 1.0 : rQ,
        metalness: mQ,
        envMapIntensity: 0.42,
        flatShading: !!flat,
        transparent: !!transp,
        opacity: op,
        side: side,
        depthWrite: !!dw
      };
      if (origMat.map) params.map = origMat.map;
      if (origMat.normalMap) {
        params.normalMap = origMat.normalMap;
        params.normalScale = origMat.normalScale ? origMat.normalScale.clone() : new this.THREE.Vector2(0.65, 0.65);
      } else if (origMat.bumpMap) {
        params.bumpMap = origMat.bumpMap;
        params.bumpScale = origMat.bumpScale || 0.035;
      }
      if (origMat.roughnessMap) params.roughnessMap = origMat.roughnessMap;
      if (origMat.aoMap) {
        params.aoMap = origMat.aoMap;
        params.aoMapIntensity = origMat.aoMapIntensity !== undefined ? origMat.aoMapIntensity : 0.62;
      }
      if (hasEm) {
        params.emissive = emHex;
        params.emissiveIntensity = emI;
      }
      var batchMat = new this.THREE.MeshStandardMaterial(params);
      if (!batchMat.userData) batchMat.userData = {};
      batchMat.userData.tdvFxKind = fxKind;
      if (!transp && op >= 0.99 && !this.fastMode && this.fxUniforms && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.enhanceStandardMaterial === 'function') {
        global.TDVGraphicsFX.enhanceStandardMaterial(this.THREE, batchMat, fxKind, this.fxUniforms);
      }
      this.materials[key] = batchMat;
    }
    return this.materials[key];
  };

  AssetCache.prototype._storeGeo = function (key, geo) {
    if (geo && geo.attributes && geo.attributes.uv && !geo.attributes.uv2) {
      geo.setAttribute('uv2', geo.attributes.uv);
    }
    this.geometries[key] = geo;
    if (this._cachedGeoSet) this._cachedGeoSet.add(geo);
    return geo;
  };

  AssetCache.prototype.ownsGeometry = function (geo) {
    if (!geo) return false;
    if (this._cachedGeoSet) return this._cachedGeoSet.has(geo);
    for (var k in this.geometries) {
      if (this.geometries[k] === geo) return true;
    }
    return false;
  };

  AssetCache.prototype.box = function (w, h, d) {
    var qw = Math.max(0.02, qGeo(w));
    var qh = Math.max(0.02, qGeo(h));
    var qd = Math.max(0.02, qGeo(d));
    var key = 'box_' + qw + '_' + qh + '_' + qd;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.BoxGeometry(qw, qh, qd));
    return this.geometries[key];
  };

  AssetCache.prototype.cyl = function (rt, rb, h, seg) {
    seg = seg || 8;
    if (this.fastMode && seg > 10) seg = Math.max(8, Math.ceil(seg * 0.55));
    var qrt = (Number(rt) || 0) <= 0 ? 0 : Math.max(0.02, qGeo(rt));
    var qrb = (Number(rb) || 0) <= 0 ? 0 : Math.max(0.02, qGeo(rb));
    if (qrt === 0 && qrb === 0) qrb = 0.02;
    var qh = Math.max(0.02, qGeo(h));
    var key = 'cyl_' + qrt + '_' + qrb + '_' + qh + '_' + seg;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.CylinderGeometry(qrt, qrb, qh, seg));
    return this.geometries[key];
  };

  AssetCache.prototype.cone = function (r, h, seg) {
    seg = seg || 6;
    if (this.fastMode && seg > 10) seg = Math.max(8, Math.ceil(seg * 0.55));
    var qr = Math.max(0.02, qGeo(r));
    var qh = Math.max(0.02, qGeo(h));
    var key = 'cone_' + qr + '_' + qh + '_' + seg;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.ConeGeometry(qr, qh, seg));
    return this.geometries[key];
  };

  AssetCache.prototype.sphere = function (r, ws, hs) {
    ws = ws || 8;
    hs = hs || 6;
    if (this.fastMode) {
      if (ws > 10) ws = 10;
      if (hs > 7) hs = 7;
    }
    var qr = Math.max(0.02, qGeo(r));
    var key = 'sph_' + qr + '_' + ws + '_' + hs;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.SphereGeometry(qr, ws, hs));
    return this.geometries[key];
  };

  AssetCache.prototype.ico = function (r, detail) {
    detail = detail || 0;
    var qr = Math.max(0.02, qGeo(r));
    var key = 'ico_' + qr + '_' + detail;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.IcosahedronGeometry(qr, detail));
    return this.geometries[key];
  };

  AssetCache.prototype.dodeca = function (r, detail) {
    detail = detail || 0;
    var qr = Math.max(0.02, qGeo(r));
    var key = 'dod_' + qr + '_' + detail;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.DodecahedronGeometry(qr, detail));
    return this.geometries[key];
  };

  AssetCache.prototype.ring = function (innerR, outerR, seg) {
    seg = seg || 20;
    var qi = Math.max(0.02, qGeo(innerR));
    var qo = Math.max(qi + 0.02, Math.max(0.02, qGeo(outerR)));
    var key = 'ring_' + qi + '_' + qo + '_' + seg;
    if (!this.geometries[key]) this._storeGeo(key, new this.THREE.RingGeometry(qi, qo, seg));
    return this.geometries[key];
  };

  // Triangular prism pitched roof (base at y=0, peak at y=height, ridge along Z axis)
  AssetCache.prototype.gableRoof = function (width, height, depth) {
    var qw = Math.max(0.02, qGeo(width));
    var qh = Math.max(0.02, qGeo(height));
    var qd = Math.max(0.02, qGeo(depth));
    var key = 'gable_' + qw + '_' + qh + '_' + qd;
    if (!this.geometries[key]) {
      var THREE = this.THREE;
      var shape = new THREE.Shape();
      shape.moveTo(-qw * 0.5, 0);
      shape.lineTo(qw * 0.5, 0);
      shape.lineTo(0, qh);
      shape.closePath();
      var geo = new THREE.ExtrudeGeometry(shape, { depth: qd, bevelEnabled: false });
      geo.translate(0, 0, -qd * 0.5);
      geo.computeVertexNormals();
      applyBoxRoofUVs(THREE, geo, qw, qh, qd, true);
      this._storeGeo(key, geo);
    }
    return this.geometries[key];
  };

  // 19th-century European 4-sided double-sloped Mansard roof (base at y=0, crown at y=h)
  AssetCache.prototype.mansardRoof = function (w, h, d) {
    var qw = Math.max(0.02, qGeo(w));
    var qh = Math.max(0.02, qGeo(h));
    var qd = Math.max(0.02, qGeo(d));
    var key = 'mansard_' + qw + '_' + qh + '_' + qd;
    if (!this.geometries[key]) {
      var THREE = this.THREE;
      var geo = new THREE.CylinderGeometry(0.68, 1.0, 1.0, 4, 1);
      geo.rotateY(Math.PI / 4);
      geo.scale(qw * 0.7071, qh, qd * 0.7071);
      geo.translate(0, qh * 0.5, 0);
      geo.computeVertexNormals();
      applyBoxRoofUVs(THREE, geo, qw, qh, qd, false);
      this._storeGeo(key, geo);
    }
    return this.geometries[key];
  };

  AssetCache.prototype.dispose = function () {
    this._disposed = true;
    var k;
    for (k in this.geometries) {
      if (this.geometries[k]) this.geometries[k].dispose();
    }
    for (k in this.materials) {
      if (this.materials[k]) this.materials[k].dispose();
    }
    for (k in this.textures) {
      if (this.textures[k]) this.textures[k].dispose();
    }
    for (k in this.surfaceMaps) {
      if (this.surfaceMaps[k] && typeof this.surfaceMaps[k].dispose === 'function') {
        this.surfaceMaps[k].dispose();
      }
    }
    this.windowGlowMat.dispose();
    this.lanternGlowMat.dispose();
    this.geometries = {};
    if (this._cachedGeoSet) this._cachedGeoSet.clear();
    this.materials = {};
    this.textures = {};
    this.surfaceMaps = {};
  };

  // =========================================================================
  // Shared Architectural Helpers Object (for Pack A, Pack B, and Pack C)
  // =========================================================================
  function makeMesh(THREE, geo, mat, x, y, z, rx, ry, rz, castShadow) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = castShadow !== false;
    m.receiveShadow = true;
    return m;
  }

  function createUnitUpdateMatrix(THREE) {
    var tmpScale = new THREE.Vector3();
    return function unitUpdateMatrix() {
      tmpScale.set(
        this.scale.x * this._bsx,
        this.scale.y * this._bsy,
        this.scale.z * this._bsz
      );
      this.matrix.compose(this.position, this.quaternion, tmpScale);
      this.matrixWorldNeedsUpdate = true;
    };
  }

  function makeUnitMesh(THREE, unitUpdateFn, unitGeo, mat, sx, sy, sz, x, y, z, rx, ry, rz, castShadow) {
    var m = new THREE.Mesh(unitGeo, mat);
    m._bsx = Math.max(0.004, Math.abs(Number(sx) || 0.004));
    m._bsy = Math.max(0.004, Math.abs(Number(sy) || 0.004));
    m._bsz = Math.max(0.004, Math.abs(Number(sz) || 0.004));
    m.updateMatrix = unitUpdateFn;
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = castShadow !== false;
    m.receiveShadow = true;
    return m;
  }

  function createBuildingHelpers(THREE, cache) {
    var unitUpdateFn = cache._unitUpdateFn || createUnitUpdateMatrix(THREE);
    var unitBoxGeo = cache.box(1, 1, 1);
    var unitGableGeo = cache.gableRoof(1, 1, 1);
    var unitMansardGeo = cache.mansardRoof(1, 1, 1);

    function shadowMesh(geo, hex, opts) {
      var m = new THREE.Mesh(geo, cache.mat(hex, opts));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    function uMesh(unitGeo, sx, sy, sz, hex, opts) {
      return makeUnitMesh(THREE, unitUpdateFn, unitGeo, cache.mat(hex, opts), sx, sy, sz, 0, 0, 0, 0, 0, 0, true);
    }

    function uBox(w, hh, d, mat, x, y, z, rx, ry, rz, castShadow) {
      return makeUnitMesh(THREE, unitUpdateFn, unitBoxGeo, mat, w, hh, d, x, y, z, rx, ry, rz, castShadow);
    }

    var h = {
      mat: function (hex, opts) {
        return cache.mat(hex, opts);
      },
      winMat: function () {
        return cache.windowGlowMat;
      },
      box: function (w, hh, d, hex, opts) {
        if (opts && opts.transparent) {
          return shadowMesh(cache.box(w, hh, d), hex, opts);
        }
        return uMesh(unitBoxGeo, w, hh, d, hex, opts);
      },
      cyl: function (rt, rb, hh, segs, hex, opts) {
        var co = (hh < 0.28 && Math.max(rt, rb) > 0.55 && (!opts || !opts.texRole))
          ? Object.assign({ texRole: 'wall_renaissance' }, opts || {})
          : opts;
        if (co && co.transparent) {
          return shadowMesh(cache.cyl(rt, rb, hh, segs || 8), hex, co);
        }
        var rTop = Math.max(0, Number(rt) || 0);
        var rBot = Math.max(0, Number(rb) || 0);
        var rMax = Math.max(rTop, rBot, 0.01);
        var nrt = rTop <= 0 ? 0 : Math.max(0.02, Math.round((rTop / rMax) * 20) / 20);
        var nrb = rBot <= 0 ? 0 : Math.max(0.02, Math.round((rBot / rMax) * 20) / 20);
        return uMesh(cache.cyl(nrt, nrb, 1, segs || 8), rMax, hh, rMax, hex, co);
      },
      cone: function (r, hh, segs, hex, opts) {
        if (opts && opts.transparent) {
          return shadowMesh(cache.cone(r, hh, segs || 6), hex, opts);
        }
        return uMesh(cache.cone(1, 1, segs || 6), r, hh, r, hex, opts);
      },
      sphere: function (r, wSeg, hSeg, hex, opts) {
        if (opts && opts.transparent) {
          return shadowMesh(cache.sphere(r, wSeg || 8, hSeg || 6), hex, opts);
        }
        return uMesh(cache.sphere(1, wSeg || 8, hSeg || 6), r, r, r, hex, opts);
      },
      gableRoof: function (w, hh, d, hex, opts) {
        var defaultRole = isSlateRoofHex(hex) ? 'roof_mansard' : 'roof_terracotta';
        var ro = opts ? Object.assign({ flatShading: true, texRole: defaultRole }, opts) : { flatShading: true, texRole: defaultRole };
        if (ro && ro.transparent) {
          return shadowMesh(cache.gableRoof(w, hh, d), hex, ro);
        }
        return uMesh(unitGableGeo, w, hh, d, hex, ro);
      },
      mansardRoof: function (w, hh, d, hex, opts) {
        var ro = opts ? Object.assign({ flatShading: true, texRole: 'roof_mansard' }, opts) : { flatShading: true, texRole: 'roof_mansard' };
        if (ro && ro.transparent) {
          return shadowMesh(cache.mansardRoof(w, hh, d), hex, ro);
        }
        return uMesh(unitMansardGeo, w, hh, d, hex, ro);
      },
      addHalfTimber: function (group, w, hh, d, yBase, timberHex) {
        var tMat = cache.mat(timberHex !== undefined ? timberHex : 0x523622);
        var t = 0.068;
        var cy = yBase + hh * 0.5;
        var corners = [
          [-w * 0.5, -d * 0.5], [w * 0.5, -d * 0.5],
          [-w * 0.5, d * 0.5], [w * 0.5, d * 0.5]
        ];
        for (var i = 0; i < corners.length; i++) {
          group.add(uBox(t, hh + 0.02, t, tMat, corners[i][0], cy, corners[i][1], 0, 0, 0, false));
        }
        group.add(uBox(w + 0.05, t, d + 0.05, tMat, 0, yBase + hh - t * 0.45, 0, 0, 0, 0, false));
        group.add(uBox(w + 0.04, t * 0.85, d + 0.04, tMat, 0, yBase + t * 0.4, 0, 0, 0, 0, false));
        if (hh >= 0.72) {
          group.add(uBox(w + 0.04, t * 0.78, d + 0.04, tMat, 0, yBase + hh * 0.48, 0, 0, 0, 0, false));
        }
        var diagLen = Math.min(w * 0.42, hh * 0.78);
        var fz = d * 0.5 + 0.012;
        var sides = [fz, -fz];
        for (var s = 0; s < 2; s++) {
          var zs = sides[s];
          group.add(uBox(t * 0.8, hh, t * 0.6, tMat, 0, cy, zs, 0, 0, 0, false));
          group.add(uBox(diagLen, t * 0.65, t * 0.55, tMat, -w * 0.27, cy, zs, 0, 0, 0.72, false));
          group.add(uBox(diagLen, t * 0.65, t * 0.55, tMat, w * 0.27, cy, zs, 0, 0, -0.72, false));
        }
      },
      addWindow: function (group, x, y, z, rotY, w, hh, shutterHex, flowerHex) {
        var ww = w || 0.26;
        var wh = hh || 0.32;
        var wg = new THREE.Group();
        wg.position.set(x, y, z);
        if (rotY) wg.rotation.y = rotY;
        var frameMat = cache.mat(0x4f3825);
        wg.add(uBox(ww + 0.07, wh + 0.07, 0.045, frameMat, 0, 0, 0, 0, 0, 0, false));
        wg.add(uBox(ww, wh, 0.055, cache.windowGlowMat, 0, 0, 0.008, 0, 0, 0, false));
        wg.add(uBox(0.024, wh, 0.02, frameMat, 0, 0, 0.036, 0, 0, 0, false));
        wg.add(uBox(ww, 0.024, 0.02, frameMat, 0, 0, 0.036, 0, 0, 0, false));
        wg.add(uBox(ww + 0.1, 0.042, 0.085, cache.mat(0x968e82), 0, -wh * 0.5 - 0.022, 0.025, 0, 0, 0, false));
        if (shutterHex) {
          var sMat = cache.mat(shutterHex);
          var sw = ww * 0.42;
          var sx = ww * 0.5 + sw * 0.5 + 0.02;
          wg.add(uBox(sw, wh + 0.02, 0.03, sMat, -sx, 0, 0.022, 0, 0.16, 0, false));
          wg.add(uBox(sw, wh + 0.02, 0.03, sMat, sx, 0, 0.022, 0, -0.16, 0, false));
        }
        if (flowerHex) {
          wg.add(uBox(ww + 0.04, 0.085, 0.1, cache.mat(0x6e4a2e), 0, -wh * 0.5 - 0.068, 0.06, 0, 0, 0, false));
          wg.add(uBox(ww, 0.055, 0.08, cache.mat(0x4a8742, { fxKind: 'foliage' }), 0, -wh * 0.5 - 0.022, 0.06, 0, 0, 0, false));
          var fMat = cache.mat(flowerHex);
          for (var fi = -1; fi <= 1; fi++) {
            wg.add(makeMesh(THREE, cache.sphere(0.035, 5, 4), fMat, fi * ww * 0.3, -wh * 0.5 + 0.01, 0.07, 0, 0, 0, false));
          }
        }
        group.add(wg);
      },
      addDormer: function (group, x, y, z, rotY, wallHex, roofHex) {
        var dg = new THREE.Group();
        dg.position.set(x, y, z);
        if (rotY) dg.rotation.y = rotY;
        dg.add(uBox(0.36, 0.36, 0.42, cache.mat(wallHex || 0xf2e8d5), 0, 0, 0));
        dg.add(makeUnitMesh(THREE, unitUpdateFn, unitGableGeo, cache.mat(roofHex || 0x35485e, { flatShading: true }), 0.46, 0.24, 0.5, 0, 0.18, 0));
        dg.add(uBox(0.24, 0.26, 0.04, cache.mat(0x4f3825), 0, -0.01, 0.2, 0, 0, 0, false));
        dg.add(uBox(0.19, 0.21, 0.045, cache.windowGlowMat, 0, -0.01, 0.205, 0, 0, 0, false));
        group.add(dg);
      },
      addChimney: function (group, x, y, z, hh, brickHex, anim) {
        var ch = hh || 0.9;
        var bMat = cache.mat(brickHex || 0xa65842);
        group.add(uBox(0.26, ch, 0.26, bMat, x, y + ch * 0.5, z));
        group.add(uBox(0.34, 0.07, 0.34, cache.mat(0x9c9487), x, y + ch, z));
        group.add(makeMesh(THREE, cache.cyl(0.06, 0.07, 0.12, 6), cache.mat(0x824432), x, y + ch + 0.08, z));
        if (anim && anim.chimneys) {
          anim.chimneys.push({ x: x, y: y + ch + 0.15, z: z });
        }
      }
    };
    return h;
  }

  function addConstructionScaffolding(THREE, cache, parent, radius) {
    var r = Math.max(0.95, radius * 0.72);
    var wood = cache.mat(0x9a6d42);
    var plank = cache.mat(0xb88c5a);
    var hh = 1.65;
    var uFn = cache._unitUpdateFn || createUnitUpdateMatrix(THREE);
    var uBoxG = cache.box(1, 1, 1);
    var posts = [[-r, -r], [r, -r], [-r, r], [r, r]];
    for (var i = 0; i < posts.length; i++) {
      parent.add(makeMesh(THREE, cache.cyl(0.04, 0.045, hh, 6), wood, posts[i][0], hh * 0.5, posts[i][1]));
    }
    parent.add(makeUnitMesh(THREE, uFn, uBoxG, plank, r * 2.1, 0.06, 0.14, 0, 0.82, r));
    parent.add(makeUnitMesh(THREE, uFn, uBoxG, plank, r * 2.1, 0.06, 0.14, 0, 0.82, -r));
    parent.add(makeUnitMesh(THREE, uFn, uBoxG, plank, 0.14, 0.06, r * 2.1, r, 1.32, 0));
    parent.add(makeUnitMesh(THREE, uFn, uBoxG, plank, 0.14, 0.06, r * 2.1, -r, 1.32, 0));
  }

  function buildFallbackBuilding(THREE, h, era) {
    var g = new THREE.Group();
    var p = h.box(1.8, 0.4, 1.5, 0x8f887d);
    p.position.y = -0.05;
    g.add(p);
    var body = h.box(1.6, 1.1, 1.3, era === 3 ? 0xf2e8da : 0xefe1c6);
    body.position.y = 0.7;
    g.add(body);
    var roof = era === 3
      ? h.mansardRoof(1.78, 0.65, 1.48, 0x35485e)
      : h.gableRoof(1.9, 0.9, 1.54, era === 2 ? 0xc45c3e : 0x7c4c2b);
    roof.position.y = 1.25;
    g.add(roof);
    h.addWindow(g, -0.42, 0.75, 0.66, 0, 0.24, 0.28, 0x5c3c22, 0xd95848);
    h.addWindow(g, 0.42, 0.75, 0.66, 0, 0.24, 0.28, 0x5c3c22, null);
    return g;
  }

  function addBuildingLevelTier(THREE, cache, root, radius, era, level, anim) {
    var r = Math.max(0.95, radius || 1.5);
    var tierGroup = new THREE.Group();
    var stoneMat = cache.mat(0xd4cab8, { roughness: 0.85 });
    var woodMat = cache.mat(0x6e4a2e, { roughness: 0.82 });
    var leafMat = cache.mat(0x4e8c45, { flatShading: true, fxKind: 'foliage' });
    var ironMat = cache.mat(0x2d3238, { metalness: 0.48, roughness: 0.45 });
    var flowerColors = [0xe05868, 0xf2c94c, 0xe87ea1];

    var uFn = cache._unitUpdateFn || createUnitUpdateMatrix(THREE);
    var uBoxG = cache.box(1, 1, 1);

    // Lv.2+: Warm stone front entry step / terrace edging
    tierGroup.add(makeUnitMesh(THREE, uFn, uBoxG, stoneMat, r * 0.74, 0.09, 0.34, 0, 0.045, r * 0.70, 0, 0, 0, false));
    tierGroup.add(makeUnitMesh(THREE, uFn, uBoxG, stoneMat, r * 0.56, 0.05, 0.22, 0, 0.025, r * 0.84, 0, 0, 0, false));

    // Lv.2+: Cute wooden flower planter boxes with colorful blooms along facade corners
    var planterXs = [-r * 0.52, r * 0.52];
    for (var pi = 0; pi < planterXs.length; pi++) {
      var px = planterXs[pi];
      var pz = r * 0.66;
      tierGroup.add(makeMesh(THREE, cache.box(0.34, 0.14, 0.16), woodMat, px, 0.08, pz));
      tierGroup.add(makeMesh(THREE, cache.box(0.30, 0.08, 0.13), leafMat, px, 0.17, pz, 0, 0, 0, false));
      for (var fi = -1; fi <= 1; fi++) {
        var fMat = cache.mat(flowerColors[(fi + 1 + pi) % flowerColors.length]);
        tierGroup.add(makeMesh(THREE, cache.sphere(0.038, 5, 4), fMat, px + fi * 0.09, 0.22, pz + 0.01, 0, 0, 0, false));
      }
    }

    // Lv.2+: Warm glowing wrought-iron entrance wall lantern
    if (level === 2) {
      var lx = r * 0.36;
      var lz = r * 0.70;
      tierGroup.add(makeMesh(THREE, cache.box(0.04, 0.22, 0.04), ironMat, lx, 0.84, lz, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.box(0.04, 0.04, 0.18), ironMat, lx, 0.93, lz + 0.08, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.box(0.11, 0.15, 0.11), cache.lanternGlowMat, lx, 0.82, lz + 0.14, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.cone(0.095, 0.07, 4), ironMat, lx, 0.92, lz + 0.14, 0, Math.PI / 4, 0, false));
    }

    // Lv.3 (Masterpiece Prestige): Limestone plinth, twin brass globe streetlamps, corner urns & golden rooftop finial + pennant
    if (level >= 3) {
      var limestoneMat = cache.mat(0xded7c8, { roughness: 0.78 });
      var brassMat = cache.mat(0xd9a838, { metalness: 0.58, roughness: 0.30 });
      var goldMat = cache.mat(0xe6b83a, { metalness: 0.65, roughness: 0.26 });
      var urnMat = cache.mat(era >= 2 ? 0xe5dfd2 : 0xb86646, { roughness: 0.72 });
      var cypressMat = cache.mat(0x3e7d44, { flatShading: true, fxKind: 'foliage' });
      var roseMat = cache.mat(0xd94b6b);

      // Carved limestone prestige plinth trim
      tierGroup.add(makeUnitMesh(THREE, uFn, cache.cyl(0.94, 1.0, 1, 10), limestoneMat, r * 0.96, 0.11, r * 0.96, 0, 0.055, 0, 0, 0, 0, false));

      // Twin warm glowing brass portico globe streetlamps flanking front entrance
      var lampXs = [-r * 0.48, r * 0.48];
      for (var li = 0; li < lampXs.length; li++) {
        var slx = lampXs[li];
        var slz = r * 0.86;
        tierGroup.add(makeMesh(THREE, cache.cyl(0.028, 0.044, 0.95, 6), ironMat, slx, 0.475, slz));
        tierGroup.add(makeMesh(THREE, cache.cyl(0.06, 0.05, 0.06, 6), brassMat, slx, 0.95, slz, 0, 0, 0, false));
        tierGroup.add(makeMesh(THREE, cache.sphere(0.095, 7, 6), cache.lanternGlowMat, slx, 1.05, slz, 0, 0, 0, false));
        tierGroup.add(makeMesh(THREE, cache.cone(0.08, 0.07, 6), brassMat, slx, 1.15, slz, 0, 0, 0, false));
      }

      // Twin sculpted terracotta/marble corner urns with lush little cypress/rose shrubs
      var urnXs = [-r * 0.76, r * 0.76];
      for (var ui = 0; ui < urnXs.length; ui++) {
        var ux = urnXs[ui];
        var uz = r * 0.52;
        tierGroup.add(makeMesh(THREE, cache.cyl(0.10, 0.12, 0.16, 7), urnMat, ux, 0.12, uz));
        tierGroup.add(makeMesh(THREE, cache.cyl(0.14, 0.08, 0.16, 7), urnMat, ux, 0.28, uz));
        tierGroup.add(makeMesh(THREE, cache.cone(0.13, 0.44, 6), cypressMat, ux, 0.54, uz));
        tierGroup.add(makeMesh(THREE, cache.sphere(0.036, 5, 4), roseMat, ux + 0.06, 0.42, uz + 0.08, 0, 0, 0, false));
        tierGroup.add(makeMesh(THREE, cache.sphere(0.036, 5, 4), roseMat, ux - 0.05, 0.48, uz + 0.07, 0, 0, 0, false));
      }

      // Gleaming golden rooftop finial / weathervane needle + fluttering gilded crest pennant
      var roofTopY = Math.max(2.35, r * 1.48);
      tierGroup.add(makeMesh(THREE, cache.sphere(0.075, 7, 6), goldMat, 0, roofTopY, 0, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.cyl(0.014, 0.024, 0.62, 6), goldMat, 0, roofTopY + 0.31, 0, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.box(0.24, 0.02, 0.02), goldMat, 0, roofTopY + 0.46, 0, 0, 0, 0, false));
      tierGroup.add(makeMesh(THREE, cache.box(0.02, 0.02, 0.24), goldMat, 0, roofTopY + 0.46, 0, 0, 0, 0, false));
      var pennant = makeMesh(THREE, cache.box(0.28, 0.11, 0.018), cache.mat(0xd94848, { roughness: 0.6 }), 0.15, roofTopY + 0.54, 0, 0, 0, 0, false);
      tierGroup.add(pennant);
      if (anim && anim.banners) anim.banners.push(pennant);
    }

    root.add(tierGroup);
    return tierGroup;
  }

  function buildBuildingModel(THREE, cache, helpers, type, era, level, buildProgress) {
    var root = new THREE.Group();
    var anim = {
      spinners: [],
      waterwheels: [],
      glowEmbers: [],
      banners: [],
      chimneys: [],
      clockHands: [],
      sparkles: []
    };

    var cleanType = normalizeBuildId(type) || type;
    var lvl = clamp(level !== undefined ? level : 1, 1, 3);
    var e = era || 1;
    var packA = global.V5_BUILDING_BUILDERS_A || {};
    var packB = global.V5_BUILDING_BUILDERS_B || {};
    var packC = global.V6_BUILDING_BUILDERS_C || {};
    var packD = global.V6_BUILDING_BUILDERS_D || {};
    var packLM = global.V6_LANDMARK_BUILDERS || {};
    var packRural = global.V6_RURAL_INDUSTRY_BUILDERS || {};
    var packE1 = global.V6_BUILDERS_E1 || {};
    var packE2 = global.V6_BUILDERS_E2 || {};
    var packE3 = global.V6_BUILDERS_E3 || {};
    var packOldTown = global.V6_BUILDERS_OLDTOWN || {};
    var packLM2 = global.V6_LANDMARK_BUILDERS_2 || {};
    var builder = packA[cleanType] || packB[cleanType] || packC[cleanType] || packD[cleanType] || packLM[cleanType] || packRural[cleanType] || packE1[cleanType] || packE2[cleanType] || packE3[cleanType] || packOldTown[cleanType] || packLM2[cleanType];
    var model = typeof builder === 'function'
      ? builder(THREE, helpers, e, lvl, anim)
      : buildFallbackBuilding(THREE, helpers, e);

    var prog = buildProgress !== undefined ? clamp(buildProgress, 0, 1) : 1;
    var yProg = prog < 0.995 ? (0.28 + prog * 0.72) : 1.0;
    var r = lookupBuildingRadius(cleanType);
    var gd = global.GAME_DATA_V6 || {};
    var isLM = (type && String(type).indexOf('landmark:') === 0) || isLandmarkId(cleanType) || !!(gd.LANDMARKS && gd.LANDMARKS[cleanType]);
    var hScale = getBuildingHierarchyScale(cleanType, isLM, e);
    var scaledRoot = new THREE.Group();
    scaledRoot.name = 'hierarchyScaleRoot';
    scaledRoot.scale.setScalar(hScale);
    var tierGroup = null;

    if (!isLM && lvl === 2) {
      model.scale.set(1.02, 1.07 * yProg, 1.02);
      tierGroup = addBuildingLevelTier(THREE, cache, scaledRoot, r, e, 2, anim);
    } else if (!isLM && lvl >= 3) {
      model.scale.set(1.06, 1.15 * yProg, 1.06);
      tierGroup = addBuildingLevelTier(THREE, cache, scaledRoot, r, e, 3, anim);
    } else if (prog < 0.995) {
      model.scale.set(1, yProg, 1);
    }

    if (prog < 0.995) {
      if (tierGroup) tierGroup.scale.set(1, yProg, 1);
      addConstructionScaffolding(THREE, cache, scaledRoot, r);
    }

    scaledRoot.add(model);
    root.add(scaledRoot);

    if (anim.chimneys && anim.chimneys.length > 0) {
      var mx = model.scale.x * hScale;
      var my = model.scale.y * hScale;
      var mz = model.scale.z * hScale;
      for (var ci = 0; ci < anim.chimneys.length; ci++) {
        var cp = anim.chimneys[ci];
        if (cp && typeof cp.x === 'number') {
          anim.chimneys[ci] = { x: cp.x * mx, y: cp.y * my, z: cp.z * mz };
        }
      }
    }
    if (anim.smokePoints && anim.smokePoints.length > 0) {
      var sx = model.scale.x * hScale;
      var sy = model.scale.y * hScale;
      var sz = model.scale.z * hScale;
      for (var si = 0; si < anim.smokePoints.length; si++) {
        var sp = anim.smokePoints[si];
        if (sp && typeof sp.x === 'number') {
          anim.smokePoints[si] = { x: sp.x * sx, y: sp.y * sy, z: sp.z * sz };
        }
      }
    }

    root.userData.anim = anim;
    root.userData.hierarchyScale = hScale;
    return root;
  }

  function addBridgeLantern(THREE, cache, parent, x, z, height, isModern) {
    var hh = height || 1.15;
    var poleMat = cache.mat(isModern ? 0x2c343d : 0x5c3e26, { metalness: isModern ? 0.5 : 0.05 });
    parent.add(makeMesh(THREE, cache.cyl(0.035, 0.05, hh, 6), poleMat, x, hh * 0.5, z));
    if (isModern) {
      parent.add(makeMesh(THREE, cache.sphere(0.11, 7, 6), cache.lanternGlowMat, x, hh + 0.08, z, 0, 0, 0, false));
      parent.add(makeMesh(THREE, cache.cone(0.13, 0.09, 6), poleMat, x, hh + 0.18, z, 0, 0, 0, false));
    } else {
      parent.add(makeMesh(THREE, cache.box(0.28, 0.04, 0.04), poleMat, x + 0.12, hh - 0.06, z));
      parent.add(makeMesh(THREE, cache.box(0.12, 0.16, 0.12), cache.lanternGlowMat, x + 0.22, hh - 0.17, z, 0, 0, 0, false));
    }
  }

  // =========================================================================
  // 3D Era-Evolving River Trading Ship Builders (Local +Z = Bow / Forward)
  // =========================================================================
  function buildShipModel(THREE, cache, era) {
    var g = new THREE.Group();
    var paddlewheels = [];
    var banners = [];
    var smokePoints = [];

    if (era === 3) {
      // Era 3: 19th-Century European River Paddle Steamer
      var hullMat = cache.mat(0x283240, { roughness: 0.65, metalness: 0.18 });
      var redTrimMat = cache.mat(0x9e2f2f, { roughness: 0.68 });
      var deckMat = cache.mat(0xb88b58);
      var cabinMat = cache.mat(0xf5efe2);
      var roofMat = cache.mat(0x4a5564);
      var ironMat = cache.mat(0x25282d, { metalness: 0.45, roughness: 0.55 });
      var brassMat = cache.mat(0xd4a437, { metalness: 0.55, roughness: 0.35 });

      // Sleek hull + crimson waterline + pointed bow
      g.add(makeMesh(THREE, cache.box(0.68, 0.24, 1.55), hullMat, 0, 0.11, 0));
      g.add(makeMesh(THREE, cache.box(0.7, 0.06, 1.58), redTrimMat, 0, 0.02, 0, 0, 0, 0, false));
      var bow = makeMesh(THREE, cache.cone(0.37, 0.52, 4), hullMat, 0, 0.11, 0.96, Math.PI / 2, Math.PI / 4, 0);
      bow.scale.set(0.95, 1.0, 0.48);
      g.add(bow);
      g.add(makeMesh(THREE, cache.box(0.62, 0.05, 1.44), deckMat, 0, 0.24, -0.02, 0, 0, 0, false));

      // Two-tier cream passenger cabin + glowing portholes
      g.add(makeMesh(THREE, cache.box(0.5, 0.28, 0.98), cabinMat, 0, 0.39, -0.08));
      g.add(makeMesh(THREE, cache.box(0.56, 0.05, 1.06), roofMat, 0, 0.55, -0.08));
      // Glowing portholes along both sides
      for (var pz = -0.38; pz <= 0.26; pz += 0.21) {
        g.add(makeMesh(THREE, cache.box(0.03, 0.1, 0.1), cache.windowGlowMat, 0.255, 0.4, pz, 0, 0, 0, false));
        g.add(makeMesh(THREE, cache.box(0.03, 0.1, 0.1), cache.windowGlowMat, -0.255, 0.4, pz, 0, 0, 0, false));
      }

      // Upper pilot house
      g.add(makeMesh(THREE, cache.box(0.32, 0.22, 0.34), cabinMat, 0, 0.67, 0.18));
      g.add(makeMesh(THREE, cache.box(0.36, 0.04, 0.38), roofMat, 0, 0.79, 0.18));
      g.add(makeMesh(THREE, cache.box(0.24, 0.09, 0.03), cache.windowGlowMat, 0, 0.69, 0.355, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.045, 6, 5), brassMat, 0, 0.32, 0.72, 0, 0, 0, false));

      // Tall black-and-red steam funnel puffing white steam
      g.add(makeMesh(THREE, cache.cyl(0.085, 0.095, 0.62, 8), ironMat, 0, 0.86, -0.22));
      g.add(makeMesh(THREE, cache.cyl(0.092, 0.092, 0.14, 8), redTrimMat, 0, 0.96, -0.22, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.105, 0.09, 0.06, 8), ironMat, 0, 1.18, -0.22, 0, 0, 0, false));
      smokePoints.push({ x: 0, y: 1.24, z: -0.22 });

      // Twin spinning red side paddlewheels
      var sides = [-0.39, 0.39];
      for (var si = 0; si < 2; si++) {
        var sx = sides[si];
        // Decorative upper paddlebox hood
        g.add(makeMesh(THREE, cache.box(0.14, 0.24, 0.46), cabinMat, sx * 0.94, 0.28, -0.06));
        g.add(makeMesh(THREE, cache.box(0.15, 0.05, 0.48), redTrimMat, sx * 0.94, 0.41, -0.06, 0, 0, 0, false));

        var wheel = new THREE.Group();
        wheel.position.set(sx, 0.13, -0.06);
        wheel.add(makeMesh(THREE, cache.cyl(0.045, 0.045, 0.14, 6), ironMat, 0, 0, 0, 0, 0, Math.PI / 2, false));
        for (var sp = 0; sp < 6; sp++) {
          var ang = (sp / 6) * Math.PI * 2;
          var blade = makeMesh(THREE, cache.box(0.1, 0.045, 0.38), redTrimMat, 0, 0, 0, ang, 0, 0, false);
          wheel.add(blade);
        }
        g.add(wheel);
        paddlewheels.push(wheel);
      }

      // Stern flag
      g.add(makeMesh(THREE, cache.cyl(0.015, 0.018, 0.4, 5), brassMat, 0, 0.72, -0.68, -0.22, 0, 0, false));
      var flag3 = makeMesh(THREE, cache.box(0.02, 0.11, 0.22), redTrimMat, 0, 0.84, -0.82, 0, 0, 0, false);
      g.add(flag3);
      banners.push(flag3);
    } else if (era === 2) {
      // Era 2: Renaissance Caravel Trading Ship
      var mahogMat = cache.mat(0x6b3222, { roughness: 0.76 });
      var trimGold = cache.mat(0xd4a438, { roughness: 0.45, metalness: 0.35 });
      var deckMat2 = cache.mat(0xa87a4c);
      var mastMat2 = cache.mat(0x523420);
      var sailCream = cache.mat(0xf7efe0, { doubleSide: true, roughness: 0.9 });
      var sailCrimson = cache.mat(0xb83630, { doubleSide: true, roughness: 0.85 });

      // Rich mahogany hull + bowsprit
      g.add(makeMesh(THREE, cache.box(0.66, 0.26, 1.38), mahogMat, 0, 0.11, 0));
      g.add(makeMesh(THREE, cache.box(0.69, 0.045, 1.42), trimGold, 0, 0.22, 0, 0, 0, 0, false));
      var bow2 = makeMesh(THREE, cache.cone(0.36, 0.5, 4), mahogMat, 0, 0.13, 0.86, Math.PI / 2, Math.PI / 4, 0);
      bow2.scale.set(0.92, 1.0, 0.52);
      g.add(bow2);
      g.add(makeMesh(THREE, cache.cyl(0.018, 0.028, 0.55, 5), mastMat2, 0, 0.3, 1.1, 1.18, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.58, 0.05, 1.26), deckMat2, 0, 0.24, 0, 0, 0, 0, false));

      // Raised Renaissance stern castle with glowing stern lantern
      g.add(makeMesh(THREE, cache.box(0.6, 0.32, 0.46), mahogMat, 0, 0.4, -0.48));
      g.add(makeMesh(THREE, cache.box(0.64, 0.05, 0.5), trimGold, 0, 0.56, -0.48, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.24, 0.11, 0.03), cache.windowGlowMat, 0, 0.42, -0.715, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.11, 0.14, 0.11), cache.lanternGlowMat, 0, 0.65, -0.68, 0, 0, 0, false));

      // Main mast + cream-and-crimson striped square sail
      g.add(makeMesh(THREE, cache.cyl(0.025, 0.035, 1.08, 6), mastMat2, 0, 0.78, 0.04));
      g.add(makeMesh(THREE, cache.cyl(0.018, 0.018, 0.86, 5), mastMat2, 0, 1.08, 0.08, 0, 0, Math.PI / 2));
      g.add(makeMesh(THREE, cache.box(0.76, 0.48, 0.04), sailCream, 0, 0.84, 0.11, 0.16, 0, 0));
      g.add(makeMesh(THREE, cache.box(0.18, 0.49, 0.048), sailCrimson, 0, 0.84, 0.115, 0.16, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.77, 0.11, 0.048), sailCrimson, 0, 0.84, 0.115, 0.16, 0, 0, false));

      // Foremast + angled lateen/square jib sail
      g.add(makeMesh(THREE, cache.cyl(0.02, 0.028, 0.78, 6), mastMat2, 0, 0.62, 0.54));
      g.add(makeMesh(THREE, cache.cyl(0.015, 0.015, 0.56, 5), mastMat2, 0, 0.84, 0.57, 0, 0, Math.PI / 2));
      g.add(makeMesh(THREE, cache.box(0.5, 0.34, 0.035), sailCream, 0, 0.68, 0.59, 0.18, 0, 0));
      g.add(makeMesh(THREE, cache.box(0.12, 0.35, 0.042), sailCrimson, 0, 0.68, 0.595, 0.18, 0, 0, false));

      // Fluttering crimson pennant at main masthead
      var pen2 = makeMesh(THREE, cache.box(0.02, 0.09, 0.28), sailCrimson, 0, 1.32, -0.1, 0, 0, 0, false);
      g.add(pen2);
      banners.push(pen2);
    } else {
      // Era 1: Medieval Wooden Sailing Cog / Cargo Barge
      var oakMat = cache.mat(0x7c4e2a, { roughness: 0.86 });
      var darkOak = cache.mat(0x56351c, { roughness: 0.88 });
      var deckMat1 = cache.mat(0xa87c4f);
      var sailMat1 = cache.mat(0xf2e6cc, { doubleSide: true, roughness: 0.92 });
      var barrelMat = cache.mat(0x8c5930);
      var penMat1 = cache.mat(0xc23e36, { doubleSide: true });

      // Curved timber hull + gunwales + tapered bow & stern
      g.add(makeMesh(THREE, cache.box(0.62, 0.25, 1.18), oakMat, 0, 0.1, 0));
      var bow1 = makeMesh(THREE, cache.cone(0.34, 0.44, 4), oakMat, 0, 0.12, 0.74, Math.PI / 2, Math.PI / 4, 0);
      bow1.scale.set(0.92, 1.0, 0.52);
      g.add(bow1);
      var stern1 = makeMesh(THREE, cache.cone(0.32, 0.32, 4), oakMat, 0, 0.12, -0.68, -Math.PI / 2, Math.PI / 4, 0);
      stern1.scale.set(0.92, 1.0, 0.52);
      g.add(stern1);
      g.add(makeMesh(THREE, cache.box(0.54, 0.05, 1.08), deckMat1, 0, 0.22, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.06, 0.08, 1.16), darkOak, -0.3, 0.26, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.06, 0.08, 1.16), darkOak, 0.3, 0.26, 0, 0, 0, 0, false));

      // Cargo barrels & wooden crate on deck
      g.add(makeMesh(THREE, cache.cyl(0.09, 0.09, 0.18, 7), barrelMat, -0.14, 0.32, -0.26));
      g.add(makeMesh(THREE, cache.cyl(0.09, 0.09, 0.18, 7), barrelMat, 0.12, 0.32, -0.32));
      g.add(makeMesh(THREE, cache.box(0.18, 0.15, 0.18), cache.mat(0xba8f5c), 0.12, 0.31, -0.08));

      // Central wooden mast + billowing cream square sail + pennant
      g.add(makeMesh(THREE, cache.cyl(0.025, 0.036, 1.02, 6), darkOak, 0, 0.72, 0.1));
      g.add(makeMesh(THREE, cache.cyl(0.018, 0.018, 0.78, 5), darkOak, 0, 0.98, 0.14, 0, 0, Math.PI / 2));
      g.add(makeMesh(THREE, cache.box(0.7, 0.44, 0.04), sailMat1, 0, 0.76, 0.17, 0.18, 0, 0));

      var pen1 = makeMesh(THREE, cache.box(0.02, 0.08, 0.24), penMat1, 0, 1.22, -0.02, 0, 0, 0, false);
      g.add(pen1);
      banners.push(pen1);
    }

    var sBatchGeos = [];
    var sSkip = typeof Set === 'function' ? new Set() : null;
    for (var pi = 0; pi < paddlewheels.length; pi++) {
      var pwObj = paddlewheels[pi];
      if (sSkip) sSkip.add(pwObj);
      if (pwObj && pwObj.isGroup) compactRigidGroupMeshes(THREE, cache, pwObj, null, false, sBatchGeos);
    }
    for (var bi = 0; bi < banners.length; bi++) {
      if (sSkip && banners[bi]) sSkip.add(banners[bi]);
    }
    compactRigidGroupMeshes(THREE, cache, g, sSkip, false, sBatchGeos);

    g.userData._batchGeos = sBatchGeos;
    g.userData.shipAnim = {
      paddlewheels: paddlewheels,
      banners: banners,
      smokePoints: smokePoints
    };
    return g;
  }

  // =========================================================================
  // Per-Material Static Geometry Batching & Animated Subtree Collector
  // =========================================================================
  var MAX_BATCH_VERTS = 60000;

  function buildMergedBatches(THREE, items, options) {
    var resultMeshes = [];
    var resultGeos = [];
    if (!items || items.length === 0) {
      return { meshes: resultMeshes, geometries: resultGeos };
    }

    var defaultReceive = (options && options.receiveShadow !== undefined) ? !!options.receiveShadow : true;
    var maxVerts = (options && options.maxVerts > 0) ? Math.min(options.maxVerts, 65535) : MAX_BATCH_VERTS;
    var cache = (options && options.cache) ? options.cache : null;

    // Group valid items by resolved material.uuid + castShadow flag
    var buckets = Object.create(null);
    var bucketKeys = [];

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || !it.geometry || !it.material || Array.isArray(it.material)) continue;
      var geo = it.geometry;
      var posAttr = geo.attributes && geo.attributes.position;
      if (!posAttr || posAttr.count < 3) continue;
      var matWorld = it.matrixWorld;
      if (!matWorld || !matWorld.elements) continue;

      var det = matWorld.determinant();
      if (!isFinite(det) || Math.abs(det) < 1e-10) continue;

      var gVertCount = posAttr.count;
      var gIdxCount = geo.index ? (Math.floor(geo.index.count / 3) * 3) : (Math.floor(gVertCount / 3) * 3);
      if (gIdxCount < 3) continue;

      if (!geo.attributes.normal && typeof geo.computeVertexNormals === 'function') {
        geo.computeVertexNormals();
      }

      var origMat = it.material;
      var vcMat = (cache && typeof cache.getBatchMaterial === 'function') ? cache.getBatchMaterial(origMat) : null;
      var useVertexColor = !!vcMat;
      var finalMat = useVertexColor ? vcMat : origMat;
      var cr = 1, cg = 1, cb = 1;
      if (useVertexColor && origMat.color) {
        cr = isFinite(origMat.color.r) ? origMat.color.r : 1;
        cg = isFinite(origMat.color.g) ? origMat.color.g : 1;
        cb = isFinite(origMat.color.b) ? origMat.color.b : 1;
        // In fastMode, bake any folded static emissive tint into vertex color so glowing stained glass/lamps preserve vivid hue in 1 draw call
        if (cache && cache.fastMode && origMat.emissive && origMat.emissive.getHex() !== 0 && (origMat.emissiveIntensity || 0) > 0) {
          var emBoost = Math.min(0.65, (origMat.emissiveIntensity || 0) * 0.45);
          cr = Math.min(1, cr + origMat.emissive.r * emBoost);
          cg = Math.min(1, cg + origMat.emissive.g * emBoost);
          cb = Math.min(1, cb + origMat.emissive.b * emBoost);
        }
      }

      var castShadow = (cache && cache.fastMode) ? false : !!it.castShadow;
      var bKey = finalMat.uuid + '|' + (castShadow ? 1 : 0);
      var bucket = buckets[bKey];
      if (!bucket) {
        bucket = { material: finalMat, castShadow: castShadow, useVertexColor: useVertexColor, items: [] };
        buckets[bKey] = bucket;
        bucketKeys.push(bKey);
      }
      bucket.items.push({
        geo: geo,
        matrixWorld: matWorld,
        flipWinding: det < 0,
        vertCount: gVertCount,
        idxCount: gIdxCount,
        cr: cr,
        cg: cg,
        cb: cb
      });
    }

    var normalMat = new THREE.Matrix3();

    function flushChunk(chunkItems, totalVerts, totalIdx, material, castShadow, useVertexColor) {
      var outPos = new Float32Array(totalVerts * 3);
      var outNorm = new Float32Array(totalVerts * 3);
      var outUv = new Float32Array(totalVerts * 2);
      var outCol = useVertexColor ? new Float32Array(totalVerts * 3) : null;
      var outIdx = totalVerts <= 65535 ? new Uint16Array(totalIdx) : new Uint32Array(totalIdx);

      var vCursor = 0;
      var iCursor = 0;

      for (var ci = 0; ci < chunkItems.length; ci++) {
        var entry = chunkItems[ci];
        var geo = entry.geo;
        var posAttr = geo.attributes.position;
        var normAttr = geo.attributes.normal;
        var uvAttr = geo.attributes.uv;
        var gVerts = entry.vertCount;
        var flip = entry.flipWinding;
        var ecr = entry.cr, ecg = entry.cg, ecb = entry.cb;

        var m = entry.matrixWorld.elements;
        var m0 = m[0], m1 = m[1], m2 = m[2];
        var m4 = m[4], m5 = m[5], m6 = m[6];
        var m8 = m[8], m9 = m[9], m10 = m[10];
        var m12 = m[12], m13 = m[13], m14 = m[14];

        normalMat.getNormalMatrix(entry.matrixWorld);
        var nm = normalMat.elements;
        var n0 = nm[0], n1 = nm[1], n2 = nm[2];
        var n3 = nm[3], n4 = nm[4], n5 = nm[5];
        var n6 = nm[6], n7 = nm[7], n8 = nm[8];

        var baseVert = vCursor;
        var fastPos = (!posAttr.isInterleavedBufferAttribute && posAttr.array) ? posAttr.array : null;
        var fastNorm = (normAttr && !normAttr.isInterleavedBufferAttribute && normAttr.array) ? normAttr.array : null;
        var fastUv = (uvAttr && !uvAttr.isInterleavedBufferAttribute && uvAttr.array) ? uvAttr.array : null;

        for (var v = 0; v < gVerts; v++) {
          var v3 = v * 3;
          var px, py, pz;
          if (fastPos) {
            px = fastPos[v3];
            py = fastPos[v3 + 1];
            pz = fastPos[v3 + 2];
          } else {
            px = posAttr.getX(v);
            py = posAttr.getY(v);
            pz = posAttr.getZ(v);
          }

          var o3 = (baseVert + v) * 3;
          outPos[o3]     = m0 * px + m4 * py + m8 * pz + m12;
          outPos[o3 + 1] = m1 * px + m5 * py + m9 * pz + m13;
          outPos[o3 + 2] = m2 * px + m6 * py + m10 * pz + m14;

          var nx, ny, nz;
          if (fastNorm) {
            nx = fastNorm[v3];
            ny = fastNorm[v3 + 1];
            nz = fastNorm[v3 + 2];
          } else if (normAttr) {
            nx = normAttr.getX(v);
            ny = normAttr.getY(v);
            nz = normAttr.getZ(v);
          } else {
            nx = 0; ny = 1; nz = 0;
          }

          var tnx = n0 * nx + n3 * ny + n6 * nz;
          var tny = n1 * nx + n4 * ny + n7 * nz;
          var tnz = n2 * nx + n5 * ny + n8 * nz;
          var nLen = Math.sqrt(tnx * tnx + tny * tny + tnz * tnz);
          if (nLen > 1e-8) {
            var invL = 1 / nLen;
            outNorm[o3]     = tnx * invL;
            outNorm[o3 + 1] = tny * invL;
            outNorm[o3 + 2] = tnz * invL;
          } else {
            outNorm[o3]     = 0;
            outNorm[o3 + 1] = 1;
            outNorm[o3 + 2] = 0;
          }

          if (outCol) {
            outCol[o3]     = ecr;
            outCol[o3 + 1] = ecg;
            outCol[o3 + 2] = ecb;
          }

          if (fastUv) {
            var v2 = v * 2;
            var o2 = (baseVert + v) * 2;
            outUv[o2]     = fastUv[v2];
            outUv[o2 + 1] = fastUv[v2 + 1];
          } else if (uvAttr) {
            var o2b = (baseVert + v) * 2;
            outUv[o2b]     = uvAttr.getX(v);
            outUv[o2b + 1] = uvAttr.getY(v);
          }
        }

        var idxAttr = geo.index;
        var triCount = entry.idxCount / 3;
        if (idxAttr) {
          var fastIdx = (!idxAttr.isInterleavedBufferAttribute && idxAttr.array) ? idxAttr.array : null;
          if (flip) {
            for (var ti = 0; ti < triCount; ti++) {
              var k3 = ti * 3;
              var ia = fastIdx ? fastIdx[k3] : idxAttr.getX(k3);
              var ib = fastIdx ? fastIdx[k3 + 1] : idxAttr.getX(k3 + 1);
              var ic = fastIdx ? fastIdx[k3 + 2] : idxAttr.getX(k3 + 2);
              outIdx[iCursor++] = baseVert + ia;
              outIdx[iCursor++] = baseVert + ic;
              outIdx[iCursor++] = baseVert + ib;
            }
          } else {
            for (var tj = 0; tj < triCount; tj++) {
              var l3 = tj * 3;
              var ja = fastIdx ? fastIdx[l3] : idxAttr.getX(l3);
              var jb = fastIdx ? fastIdx[l3 + 1] : idxAttr.getX(l3 + 1);
              var jc = fastIdx ? fastIdx[l3 + 2] : idxAttr.getX(l3 + 2);
              outIdx[iCursor++] = baseVert + ja;
              outIdx[iCursor++] = baseVert + jb;
              outIdx[iCursor++] = baseVert + jc;
            }
          }
        } else {
          if (flip) {
            for (var ni = 0; ni < triCount; ni++) {
              var na = baseVert + ni * 3;
              outIdx[iCursor++] = na;
              outIdx[iCursor++] = na + 2;
              outIdx[iCursor++] = na + 1;
            }
          } else {
            for (var nj = 0; nj < triCount; nj++) {
              var nb = baseVert + nj * 3;
              outIdx[iCursor++] = nb;
              outIdx[iCursor++] = nb + 1;
              outIdx[iCursor++] = nb + 2;
            }
          }
        }

        vCursor += gVerts;
      }

      var mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
      mergedGeo.setAttribute('normal', new THREE.BufferAttribute(outNorm, 3));
      mergedGeo.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
      mergedGeo.setAttribute('uv2', mergedGeo.attributes.uv);
      if (outCol) {
        mergedGeo.setAttribute('color', new THREE.BufferAttribute(outCol, 3));
      }
      mergedGeo.setIndex(new THREE.BufferAttribute(outIdx, 1));
      mergedGeo.computeBoundingSphere();

      var mesh = new THREE.Mesh(mergedGeo, material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = (cache && cache.fastMode) ? false : defaultReceive;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();

      resultMeshes.push(mesh);
      resultGeos.push(mergedGeo);
    }

    for (var bi = 0; bi < bucketKeys.length; bi++) {
      var b = buckets[bucketKeys[bi]];
      var bItems = b.items;
      var chunkItems = [];
      var chunkVerts = 0;
      var chunkIdx = 0;

      for (var ii = 0; ii < bItems.length; ii++) {
        var itm = bItems[ii];
        if (chunkItems.length > 0 && chunkVerts + itm.vertCount > maxVerts) {
          flushChunk(chunkItems, chunkVerts, chunkIdx, b.material, b.castShadow, b.useVertexColor);
          chunkItems = [];
          chunkVerts = 0;
          chunkIdx = 0;
        }
        chunkItems.push(itm);
        chunkVerts += itm.vertCount;
        chunkIdx += itm.idxCount;
      }
      if (chunkItems.length > 0) {
        flushChunk(chunkItems, chunkVerts, chunkIdx, b.material, b.castShadow, b.useVertexColor);
      }
    }

    return { meshes: resultMeshes, geometries: resultGeos };
  }

  function disposeBatch(group, geoList) {
    if (group) {
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    }
    if (geoList) {
      for (var i = 0; i < geoList.length; i++) {
        if (geoList[i] && typeof geoList[i].dispose === 'function') {
          geoList[i].dispose();
        }
      }
      geoList.length = 0;
    }
  }

  function collectAnimatedObjects(group, anim) {
    var animSet = new Set();
    function markSubtree(obj) {
      if (!obj || typeof obj.traverse !== 'function') return;
      obj.traverse(function (node) {
        animSet.add(node);
      });
    }
    function markList(list, keys) {
      if (!list || !list.length) return;
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        if (!item) continue;
        if (item.isObject3D) {
          markSubtree(item);
        } else if (keys) {
          for (var k = 0; k < keys.length; k++) {
            var sub = item[keys[k]];
            if (sub && sub.isObject3D) markSubtree(sub);
          }
        }
      }
    }

    if (anim) {
      markList(anim.spinners, ['mesh', 'obj']);
      markList(anim.waterwheels, ['mesh', 'obj']);
      markList(anim.glowEmbers, ['mesh', 'obj']);
      markList(anim.banners, ['mesh', 'obj']);
      markList(anim.clockHands, ['minute', 'hour', 'mesh', 'obj']);
      markList(anim.sparkles, ['mesh', 'obj']);
    }

    if (group && typeof group.traverse === 'function') {
      group.traverse(function (obj) {
        if (Object.prototype.hasOwnProperty.call(obj, 'updateMatrixWorld')) {
          markSubtree(obj);
        }
      });
    }

    return animSet;
  }

  function hasAnimatedDescendant(node, animSet) {
    if (!node || !node.children || node.children.length === 0) return false;
    var ch = node.children;
    for (var i = 0; i < ch.length; i++) {
      if (animSet.has(ch[i]) || hasAnimatedDescendant(ch[i], animSet)) return true;
    }
    return false;
  }

  function extractStaticMeshes(root, animSet, outParts, outRemove, cloneMatrix) {
    function walk(node, ancestorVisible) {
      if (!node) return;
      if (animSet && animSet.has(node)) return;
      var vis = ancestorVisible && node.visible !== false;

      if (node.isMesh) {
        if (node.children && node.children.length > 0 && animSet && hasAnimatedDescendant(node, animSet)) {
          // Keep static parent mesh intact if it has an animated child attached directly to it
          return;
        }
        if (!vis) {
          outRemove.push(node);
          return;
        }
        if (!Array.isArray(node.material) && node.geometry && node.material) {
          outParts.push({
            geometry: node.geometry,
            material: node.material,
            matrixWorld: cloneMatrix ? node.matrixWorld.clone() : node.matrixWorld,
            castShadow: !!node.castShadow,
            receiveShadow: node.receiveShadow !== false
          });
          outRemove.push(node);
          // Also inspect any non-animated children attached directly to this static mesh
          if (node.children && node.children.length > 0) {
            for (var c = 0; c < node.children.length; c++) {
              walk(node.children[c], vis);
            }
          }
          return;
        }
        // Multi-material mesh stays standalone inside group
        return;
      }

      var ch = node.children;
      for (var i = 0; i < ch.length; i++) {
        walk(ch[i], vis);
      }
    }
    walk(root, true);
  }

  function pruneEmptyGroups(node, animSet, isRoot) {
    if (!node) return false;
    for (var i = node.children.length - 1; i >= 0; i--) {
      var child = node.children[i];
      if (pruneEmptyGroups(child, animSet, false)) {
        node.remove(child);
      }
    }
    if (isRoot) return false;
    if (animSet && animSet.has(node)) return false;
    if (node.isMesh || node.isLine || node.isPoints || node.isSprite) return false;
    return node.children.length === 0;
  }

  function hasRenderableMesh(root) {
    var found = false;
    function walk(node) {
      if (found || !node || node.visible === false) return;
      if (node.isMesh || node.isLine || node.isPoints || node.isSprite) {
        found = true;
        return;
      }
      var ch = node.children;
      for (var i = 0; i < ch.length; i++) walk(ch[i]);
    }
    walk(root);
    return found;
  }

  function collectMeshItemsFromGroup(root, outItems) {
    if (!root) return;
    root.updateMatrixWorld(true);
    function walk(node) {
      if (!node || node.visible === false) return;
      if (node.isMesh && node.geometry && node.material && !Array.isArray(node.material)) {
        outItems.push({
          geometry: node.geometry,
          material: node.material,
          matrixWorld: node.matrixWorld,
          castShadow: !!node.castShadow,
          receiveShadow: node.receiveShadow !== false
        });
      }
      var ch = node.children;
      for (var i = 0; i < ch.length; i++) walk(ch[i]);
    }
    walk(root);
  }

  function compactRigidGroupMeshes(THREE, cache, targetGrp, skipSet, directOnly, outGeos) {
    if (!targetGrp || !targetGrp.isGroup) return;
    targetGrp.updateMatrixWorld(true);
    var det = targetGrp.matrixWorld.determinant();
    if (!isFinite(det) || Math.abs(det) < 1e-10) return;

    var invRoot = new THREE.Matrix4().copy(targetGrp.matrixWorld).invert();
    var items = [];
    var toRemove = [];

    function walk(node, isDirect) {
      if (!node || node.visible === false) return;
      if (skipSet && skipSet.has(node)) return;
      if (node.isMesh && node.geometry && node.material && !Array.isArray(node.material)) {
        if (node.children && node.children.length > 0) return;
        var relMat = new THREE.Matrix4().multiplyMatrices(invRoot, node.matrixWorld);
        items.push({
          geometry: node.geometry,
          material: node.material,
          matrixWorld: relMat,
          castShadow: !!node.castShadow,
          receiveShadow: node.receiveShadow !== false
        });
        toRemove.push(node);
        return;
      }
      if (directOnly && !isDirect) return;
      for (var c = 0; c < node.children.length; c++) {
        var ch = node.children[c];
        if (directOnly && !ch.isMesh) continue;
        walk(ch, false);
      }
    }

    for (var i = 0; i < targetGrp.children.length; i++) {
      var child = targetGrp.children[i];
      if (skipSet && skipSet.has(child)) continue;
      if (directOnly && !child.isMesh) continue;
      walk(child, true);
    }

    if (items.length < 2) return;
    var batch = buildMergedBatches(THREE, items, { cache: cache });
    if (batch.meshes.length >= items.length) {
      disposeBatch(null, batch.geometries);
      return;
    }

    var disposed = typeof Set === 'function' ? new Set() : null;
    for (var r = 0; r < toRemove.length; r++) {
      var rm = toRemove[r];
      if (rm.parent) rm.parent.remove(rm);
      if (rm.geometry && !cache.ownsGeometry(rm.geometry) && typeof rm.geometry.dispose === 'function') {
        if (!disposed || !disposed.has(rm.geometry)) {
          if (disposed) disposed.add(rm.geometry);
          rm.geometry.dispose();
        }
      }
    }

    if (!directOnly) {
      pruneEmptyGroups(targetGrp, skipSet, true);
    }

    for (var m = 0; m < batch.meshes.length; m++) {
      targetGrp.add(batch.meshes[m]);
    }
    for (var g = 0; g < batch.geometries.length; g++) {
      outGeos.push(batch.geometries[g]);
    }
  }

  function compactAnimatedParts(THREE, cache, anim, outGeos) {
    if (!anim) return;
    var skipRoots = new Set();
    function addRefs(list, keys) {
      if (!list || !list.length) return;
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (!it) continue;
        if (it.isObject3D) skipRoots.add(it);
        else if (keys) {
          for (var k = 0; k < keys.length; k++) {
            if (it[keys[k]] && it[keys[k]].isObject3D) skipRoots.add(it[keys[k]]);
          }
        }
      }
    }
    addRefs(anim.spinners, ['mesh', 'obj']);
    addRefs(anim.waterwheels, ['mesh', 'obj']);
    addRefs(anim.glowEmbers, ['mesh', 'obj']);
    addRefs(anim.banners, ['mesh', 'obj']);
    addRefs(anim.clockHands, ['minute', 'hour', 'mesh', 'obj']);
    addRefs(anim.sparkles, ['mesh', 'obj']);

    function hasCustomUpd(node) {
      if (Object.prototype.hasOwnProperty.call(node, 'updateMatrixWorld')) return true;
      for (var i = 0; i < node.children.length; i++) {
        if (hasCustomUpd(node.children[i])) return true;
      }
      return false;
    }

    function compactTarget(obj) {
      if (!obj || !obj.isGroup) return;
      // Exclude self from skipRoots while compacting children, keep other animated refs untouched
      var hadSelf = skipRoots.has(obj);
      if (hadSelf) skipRoots.delete(obj);
      if (!hasCustomUpd(obj)) {
        compactRigidGroupMeshes(THREE, cache, obj, skipRoots, false, outGeos);
      } else {
        // E.g. Ferris Wheel with custom cabin counter-rotation: compact direct wheel meshes & each cabin Group independently
        compactRigidGroupMeshes(THREE, cache, obj, skipRoots, true, outGeos);
        for (var ci = 0; ci < obj.children.length; ci++) {
          var sub = obj.children[ci];
          if (sub.isGroup && !skipRoots.has(sub) && !hasCustomUpd(sub)) {
            compactRigidGroupMeshes(THREE, cache, sub, skipRoots, false, outGeos);
          }
        }
      }
      if (hadSelf) skipRoots.add(obj);
    }

    var lists = [anim.spinners, anim.waterwheels];
    for (var li = 0; li < lists.length; li++) {
      var arr = lists[li];
      if (!arr) continue;
      for (var ai = 0; ai < arr.length; ai++) {
        var item = arr[ai];
        var obj = item && (item.isObject3D ? item : (item.mesh || item.obj));
        if (obj && obj.isGroup) compactTarget(obj);
      }
    }
  }

  // =========================================================================
  // Main Renderer Class: window.FoundationRendererV6
  // =========================================================================
  function FoundationRendererV6(containerEl, callbacks) {
    var THREE = global.THREE;
    if (!THREE) {
      throw new Error('FoundationRendererV6 requires window.THREE (r146) to be loaded first.');
    }

    this.THREE = THREE;
    this.container = containerEl;
    this.callbacks = callbacks || {};
    this.onGhostValidate = typeof this.callbacks.onGhostValidate === 'function' ? this.callbacks.onGhostValidate : null;
    this._lastPointerClientX = 0;
    this._lastPointerClientY = 0;
    this._lastGhostVisible = null;
    this._lastGhostSig = '';
    this.destroyed = false;

    if (getComputedStyle(containerEl).position === 'static') {
      containerEl.style.position = 'relative';
    }

    var width = containerEl.clientWidth || 720;
    var height = containerEl.clientHeight || 480;

    // 1. Quality Mode ('fast' on mobile by default, 'high' on desktop) & Crash-Safe WebGLRenderer
    var isMobile = !!((global.matchMedia && global.matchMedia('(pointer: coarse)').matches) || global.innerWidth <= 768);
    this.isMobile = isMobile;
    this.ultraLite = !!this.callbacks.ultraLite;
    var savedQuality = null;
    try {
      var rawQuality = global.localStorage && global.localStorage.getItem('tdv_gfx_quality_v1');
      if (rawQuality === 'fast' || rawQuality === 'high') savedQuality = rawQuality;
    } catch (e) {}
    var forcedQuality = (this.callbacks.forceQualityMode === 'fast' || this.callbacks.forceQualityMode === 'high')
      ? this.callbacks.forceQualityMode
      : null;
    if (this.ultraLite) {
      this.qualityMode = 'fast';
    } else {
      this.qualityMode = forcedQuality || savedQuality || (this.isMobile ? 'fast' : 'high');
    }
    this.isFastMode = this.qualityMode === 'fast';
    this.pathTexSize = this.ultraLite ? 256 : ((this.isFastMode || this.isMobile) ? 512 : 1024);
    this._contextLost = false;
    this._renderedFrameCount = 0;
    this._firstFramesNotified = false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isFastMode && !this.isMobile,
      stencil: false,
      powerPreference: (this.isFastMode || this.isMobile) ? 'default' : 'high-performance',
      preserveDrawingBuffer: false
    });
    this._maxPixelRatio = this.isFastMode ? (this.ultraLite ? 0.85 : 1.0) : (this.isMobile ? 1.15 : 2);
    this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, this._maxPixelRatio));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isFastMode;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    if (this.isFastMode) {
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.needsUpdate = false;
    } else if (this.isMobile) {
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.needsUpdate = true;
    } else {
      this.renderer.shadowMap.autoUpdate = true;
    }
    this._frameCounter = 0;
    this._shadowDirty = !this.isFastMode;
    this._overlayWasDrawn = false;
    if (THREE.sRGBEncoding !== undefined) {
      this.renderer.outputEncoding = THREE.sRGBEncoding;
    }
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.isFastMode ? 1.03 : 1.04;

    this.canvas = this.renderer.domElement;
    this.canvas.style.display = 'block';
    this.canvas.style.touchAction = 'none';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.cursor = 'grab';
    containerEl.appendChild(this.canvas);

    // 2. Transparent 2D Overlay Canvas (user-action floating texts ONLY — zero economy popups!)
    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.style.position = 'absolute';
    this.overlayCanvas.style.left = '0';
    this.overlayCanvas.style.top = '0';
    this.overlayCanvas.style.width = '100%';
    this.overlayCanvas.style.height = '100%';
    this.overlayCanvas.style.pointerEvents = 'none';
    this.overlayCanvas.style.zIndex = '4';
    containerEl.appendChild(this.overlayCanvas);
    this.overlayCtx = this.overlayCanvas.getContext('2d');
    this._syncOverlaySize(width, height);

    // 3. Scene, Atmospheric Fog, PMREM Sky Env & Orbit Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(THEMES.day.sky);
    this.scene.fog = new THREE.FogExp2(THEMES.day.fog, THEMES.day.fogDensity);
    this._skyEnv = (!this.isFastMode && !this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.createSkyEnvironmentMap === 'function')
      ? global.TDVGraphicsFX.createSkyEnvironmentMap(THREE, this.renderer)
      : null;
    if (this._skyEnv && this._skyEnv.texture) {
      this.scene.environment = this._skyEnv.texture;
    }
    this._fxSharedUniforms = (!this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.createSharedUniforms === 'function')
      ? global.TDVGraphicsFX.createSharedUniforms(THREE)
      : null;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 260);
    this.camTarget = new THREE.Vector3(0, 0.9, 0);
    this.cameraMode = 'orbit';
    this.panX = 0;
    this.panZ = 0;
    this.targetPanX = 0;
    this.targetPanZ = 0;
    this._keysHeld = {};
    this.camSpherical = {
      theta: 0.62,
      phi: 0.86,
      radius: 21.5,
      targetTheta: 0.62,
      targetPhi: 0.86,
      targetRadius: 21.5
    };
    this._updateCameraPosition(1);

    // 4. Shared Asset Cache & Architectural Helpers
    this.cache = new AssetCache(THREE, {
      fastMode: this.isFastMode,
      ultraLite: this.ultraLite,
      isMobile: this.isMobile,
      fxUniforms: this._fxSharedUniforms
    });
    this.helpers = createBuildingHelpers(THREE, this.cache);

    // 5. State tracking
    this.currentEra = 1;
    this.cache.currentEra = 1;
    this._nanoRoadPatterns = {};
    this._grassPatternCanvas = null;
    this.currentTerritoryStage = 1;
    this.territoryRadius = 10;
    this.visualTerritoryRadius = 10;
    this.currentTheme = 'day';
    this.currentSeason = 'spring';
    this.festivalActive = false;
    this._festivalSparkleTimer = 0;
    this._seasonParticles = [];
    this._seasonParticleSeason = 'spring';
    this.focusActive = false;
    this.initialPathsApplied = false;
    this._hasInitialState = false;
    this.buildMode = null;
    this._roadStyleMode = null;
    this._roadEraseMode = false;
    this.selectedBuildingUid = null;
    this.lastStateBuildings = [];
    this._bldgPathSig = '';
    this._portCount = -1;
    this.roadTiles = [];
    this._roadSig = '';
    this._roadPatterns = null;
    this._tmpColor = new THREE.Color();
    this._tmpVec3 = new THREE.Vector3();

    this.buildingEntries = {};
    this.villagerEntries = {};
    this.shipEntries = {};
    this.vehicleEntries = {};
    this.shipWakes = [];
    this.trees = [];
    this.particles = [];
    this.floatingTexts = [];
    this.smokeTimer = 0;
    this.elapsedTime = 0;
    this._lastFrameTime = performance.now();

    // 6. Build World
    this._cityStaticBatchGroup = new THREE.Group();
    this._cityStaticBatchGroup.matrixAutoUpdate = false;
    this._cityStaticBatchGroup.updateMatrix();
    this.scene.add(this._cityStaticBatchGroup);
    this._cityBatchGeos = [];
    this._cityBatchDirty = false;
    this._animatedBuildings = [];
    this._ghostBatchGeos = [];

    this._setupLights();
    this._volumetricSystem = (!this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.createVolumetricLightSystem === 'function')
      ? global.TDVGraphicsFX.createVolumetricLightSystem(THREE, {
          isFastMode: this.isFastMode,
          ultraLite: this.ultraLite
        })
      : null;
    if (this._volumetricSystem && this._volumetricSystem.group) {
      this.scene.add(this._volumetricSystem.group);
    }
    this._setupTerrainAndPathCanvas();
    this._setupRiverAndBridge();
    this._setupTerritoryRing();
    this._setupForestAndProps();
    this._setupPlacementGhostAndSelection();
    // Off-scene source groups folded into this._cityStaticBatchGroup
    this.streetlampGroup = new THREE.Group();
    this.urbanInfillGroup = new THREE.Group();
    this._seasonParticleGroup = new THREE.Group();
    this.scene.add(this._seasonParticleGroup);
    if (this._cityBatchDirty) {
      this._rebuildCityStaticBatch();
    }
    this._bloomComposer = (!this.isFastMode && !this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.createBloomComposer === 'function')
      ? global.TDVGraphicsFX.createBloomComposer(THREE, this.renderer, width, height, { isMobile: this.isMobile })
      : null;
    this._reflHiddenList = [];

    // 7. Interaction & Resize
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this._drag = { active: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0 };
    this._bindEvents();

    // 8. Start 60fps loop
    this._rafId = 0;
    this._animateBound = this._animate.bind(this);
    this._rafId = global.requestAnimationFrame(this._animateBound);
  }

  FoundationRendererV6.createHelpers = function (THREE) {
    var cache = new AssetCache(THREE);
    return createBuildingHelpers(THREE, cache);
  };
  FoundationRendererV6.AssetCache = AssetCache;
  FoundationRendererV6.getBuildingHierarchyScale = getBuildingHierarchyScale;
  FoundationRendererV6.buildBuildingModel = buildBuildingModel;
  FoundationRendererV6.buildMergedBatches = buildMergedBatches;
  FoundationRendererV6.collectAnimatedObjects = collectAnimatedObjects;

  FoundationRendererV6.prototype.getQualityMode = function () {
    return this.qualityMode;
  };

  FoundationRendererV6.prototype.setQualityMode = function (mode) {
    if (mode !== 'fast' && mode !== 'high') {
      return { ok: false, mode: this.qualityMode, requiresReload: false };
    }
    try {
      if (global.localStorage) {
        global.localStorage.setItem('tdv_gfx_quality_v1', mode);
      }
    } catch (e) {}

    this.qualityMode = mode;
    this.isFastMode = mode === 'fast';
    this._maxPixelRatio = this.isFastMode ? (this.ultraLite ? 0.85 : 1.0) : (this.isMobile ? 1.15 : 2);

    if (this.renderer) {
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, this._maxPixelRatio));
      this.renderer.shadowMap.enabled = !this.isFastMode;
      this.renderer.toneMapping = this.THREE.ACESFilmicToneMapping;
      if (this.isFastMode) {
        this.renderer.shadowMap.autoUpdate = false;
        this.renderer.shadowMap.needsUpdate = false;
        this.renderer.toneMappingExposure = 1.03;
      } else {
        this.renderer.shadowMap.type = this.THREE.PCFShadowMap;
        this.renderer.shadowMap.autoUpdate = !this.isMobile;
        this.renderer.shadowMap.needsUpdate = true;
        this.renderer.toneMappingExposure = 1.04;
        this._shadowDirty = true;
      }
    }
    if (this._waterSystem) {
      this._waterSystem.setPlanarEnabled(!this.isFastMode);
    }
    if (this.sunLight) {
      this.sunLight.castShadow = !this.isFastMode;
    }
    if (!this.destroyed && this.container) {
      this._syncOverlaySize(
        this.overlayWidth || this.container.clientWidth || 720,
        this.overlayHeight || this.container.clientHeight || 480
      );
    }
    return { ok: true, mode: mode, requiresReload: true };
  };

  // -------------------------------------------------------------------------
  // Lighting & Themes
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupLights = function () {
    var THREE = this.THREE;
    var t = THEMES.day;
    var hemiMul = this.isFastMode ? 1.08 : 1.0;
    var ambMul = this.isFastMode ? 1.12 : 1.0;
    var sunMul = this.isFastMode ? 1.06 : 1.0;

    this.hemiLight = new THREE.HemisphereLight(t.hemiSky, t.hemiGround, t.hemiIntensity * hemiMul);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight(t.ambientColor, t.ambientIntensity * ambMul);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(t.sunColor, t.sunIntensity * sunMul);
    this.sunLight.position.set(t.sunPos[0], t.sunPos[1], t.sunPos[2]);
    this.sunLight.castShadow = !this.isFastMode;
    this.sunLight.shadow.mapSize.width = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.mapSize.height = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.radius = this.isMobile ? 2.2 : 3.0;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 140;
    var d = 42;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00035;
    if (this.sunLight.shadow.normalBias !== undefined) {
      this.sunLight.shadow.normalBias = 0.026;
    }
    this.scene.add(this.sunLight);

    this.villageLight = new THREE.PointLight(0xffb55a, 0, 22, 1.6);
    this.villageLight.position.set(0, 4.5, 0);
    this.scene.add(this.villageLight);
  };

  FoundationRendererV6.prototype._applyThemeLerp = function (dt) {
    var target = THEMES[this.currentTheme] || THEMES.day;
    var k = Math.min(1, dt * 3.2);
    var tc = this._tmpColor;
    var tv = this._tmpVec3;
    var hemiMul = this.isFastMode ? 1.08 : 1.0;
    var ambMul = this.isFastMode ? 1.12 : 1.0;
    var sunMul = this.isFastMode ? 1.06 : 1.0;

    this.scene.background.lerp(tc.setHex(target.sky), k);
    this.scene.fog.color.lerp(tc.setHex(target.fog), k);
    this.scene.fog.density = lerp(this.scene.fog.density, target.fogDensity, k);
    if (this._skyEnv && typeof this._skyEnv.getTexture === 'function' && !this.isFastMode) {
      var envTex = this._skyEnv.getTexture(this.currentTheme);
      if (envTex && this.scene.environment !== envTex) {
        this.scene.environment = envTex;
      }
    }

    this.sunLight.color.lerp(tc.setHex(target.sunColor), k);
    this.sunLight.intensity = lerp(this.sunLight.intensity, (target.sunIntensity + (this.focusActive ? 0.12 : 0)) * sunMul, k);
    this.sunLight.position.lerp(tv.set(target.sunPos[0], target.sunPos[1], target.sunPos[2]), k);

    this.hemiLight.color.lerp(tc.setHex(target.hemiSky), k);
    this.hemiLight.groundColor.lerp(tc.setHex(target.hemiGround), k);
    this.hemiLight.intensity = lerp(this.hemiLight.intensity, target.hemiIntensity * hemiMul, k);

    this.ambientLight.color.lerp(tc.setHex(target.ambientColor), k);
    this.ambientLight.intensity = lerp(this.ambientLight.intensity, target.ambientIntensity * ambMul, k);

    var winTarget;
    var lanTarget;
    if (this._bloomComposer && !this.isFastMode) {
      if (this.currentTheme === 'night') {
        winTarget = 2.25;
        lanTarget = 2.45;
      } else if (this.currentTheme === 'sunset') {
        winTarget = 1.38;
        lanTarget = 1.65;
      } else {
        winTarget = 0.24;
        lanTarget = 0.32;
      }
      winTarget += this.focusActive ? 0.25 : 0;
    } else {
      winTarget = target.windowEmissive + (this.focusActive ? 0.25 : 0);
      lanTarget = target.lanternIntensity + 0.2;
    }
    this.cache.windowGlowMat.emissiveIntensity = lerp(
      this.cache.windowGlowMat.emissiveIntensity,
      winTarget,
      k
    );
    this.cache.lanternGlowMat.emissiveIntensity = lerp(
      this.cache.lanternGlowMat.emissiveIntensity,
      lanTarget,
      k
    );
    this.villageLight.intensity = lerp(
      this.villageLight.intensity,
      target.villageLightIntensity + (this.focusActive ? 0.35 : 0),
      k
    );

    if (this.waterMat && this.waterMat.color && this.waterMat.emissive) {
      this.waterMat.color.lerp(tc.setHex(target.waterColor), k);
      this.waterMat.emissive.lerp(tc.setHex(target.waterEmissive), k);
    }
    if (this._waterSystem) {
      this._waterSystem.updateTheme(this.currentTheme, dt);
    }

    if (this._fxSharedUniforms) {
      var fxU = this._fxSharedUniforms;
      var fxT = FX_THEME_PRESETS[this.currentTheme] || FX_THEME_PRESETS.day;
      var sssHex = FX_SEASON_SSS_COLORS[this.currentSeason] || FX_SEASON_SSS_COLORS.spring;

      fxU.uTdvTime.value = this.elapsedTime;
      tv.copy(this.sunLight.position);
      if (tv.lengthSq() > 0.0001) {
        tv.normalize();
        fxU.uTdvSunDir.value.copy(tv);
      }
      fxU.uTdvSunColor.value.copy(this.sunLight.color);
      fxU.uTdvRimColor.value.lerp(tc.setHex(fxT.rimColor), k);
      fxU.uTdvRimStrength.value = lerp(fxU.uTdvRimStrength.value, fxT.rimStrength + (this.focusActive ? 0.05 : 0), k);
      fxU.uTdvSssColor.value.lerp(tc.setHex(sssHex), k);
      fxU.uTdvSssStrength.value = lerp(fxU.uTdvSssStrength.value, fxT.sssStrength, k);
      if (fxU.uTdvAoStrength) {
        fxU.uTdvAoStrength.value = lerp(fxU.uTdvAoStrength.value, fxT.aoStrength, k);
      }
      fxU.uTdvFogHeightDensity.value = lerp(fxU.uTdvFogHeightDensity.value, fxT.fogHeightDensity, k);
      fxU.uTdvMieColor.value.lerp(tc.setHex(fxT.mieColor), k);
      fxU.uTdvMieStrength.value = lerp(fxU.uTdvMieStrength.value, fxT.mieStrength + (this.focusActive ? 0.04 : 0), k);
    }
  };

  // -------------------------------------------------------------------------
  // Continuous Sculpted Rolling Terrain + Dynamic Path Canvas (512 fast / 1024 high)
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupTerrainAndPathCanvas = function () {
    var THREE = this.THREE;
    var size = this.pathTexSize;

    this._baseTerrainFullPainted = false;
    this._terrainRecompositeTimer = null;
    this._terrainNeedsRepaintBase = false;
    this._terrainFallbackTimer = null;

    this.terrainBaseCanvas = document.createElement('canvas');
    this.terrainBaseCanvas.width = size;
    this.terrainBaseCanvas.height = size;
    this._paintFastInitialTerrainCanvas();

    this.pathMaskCanvas = document.createElement('canvas');
    this.pathMaskCanvas.width = 1;
    this.pathMaskCanvas.height = 1;
    this.pathMaskCtx = this.pathMaskCanvas.getContext('2d');

    this.terrainFinalCanvas = document.createElement('canvas');
    this.terrainFinalCanvas.width = size;
    this.terrainFinalCanvas.height = size;
    this.terrainFinalCtx = this.terrainFinalCanvas.getContext('2d');
    this.terrainFinalCtx.drawImage(this.terrainBaseCanvas, 0, 0);

    this.terrainTexture = new THREE.CanvasTexture(this.terrainFinalCanvas);
    if (THREE.sRGBEncoding !== undefined) {
      this.terrainTexture.encoding = THREE.sRGBEncoding;
    }
    if (this.isFastMode) {
      this.terrainTexture.generateMipmaps = false;
      this.terrainTexture.minFilter = THREE.LinearFilter;
      this.terrainTexture.magFilter = THREE.LinearFilter;
    }
    this.terrainTexture.anisotropy = this.isFastMode ? 1 : 4;

    var segs = this.ultraLite ? 32 : (this.isFastMode ? 44 : TERRAIN_SEGMENTS);
    var geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segs, segs);
    geo.rotateX(-Math.PI / 2);

    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var col = new THREE.Color();

    for (var i = 0; i < pos.count; i++) {
      var vx = pos.getX(i);
      var vz = pos.getZ(i);
      var vy = getTerrainHeight(vx, vz);
      pos.setY(i, vy);

      var shade = clamp(0.92 + vy * 0.045, 0.84, 1.06);
      col.setRGB(shade, shade * 1.01, shade * 0.98);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    if (geo.attributes && geo.attributes.uv && !geo.attributes.uv2) {
      geo.setAttribute('uv2', geo.attributes.uv);
    }

    this._terrainDetailMaps = null;
    if (this.isFastMode) {
      this.terrainMat = new THREE.MeshLambertMaterial({
        map: this.terrainTexture,
        vertexColors: true
      });
    } else {
      var terrainMatParams = {
        map: this.terrainTexture,
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.22
      };
      if (!this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.generateTerrainDetailMaps === 'function') {
        this._terrainDetailMaps = global.TDVGraphicsFX.generateTerrainDetailMaps(THREE, {
          size: this.isMobile ? 128 : 256,
          repeatX: 22,
          repeatY: 22,
          anisotropy: this.isMobile ? 2 : 4
        });
        if (this._terrainDetailMaps) {
          terrainMatParams.normalMap = this._terrainDetailMaps.normalMap;
          terrainMatParams.normalScale = new THREE.Vector2(0.55, 0.55);
          terrainMatParams.roughnessMap = this._terrainDetailMaps.roughnessMap;
          terrainMatParams.roughness = 0.96;
        }
      }
      this.terrainMat = new THREE.MeshStandardMaterial(terrainMatParams);
      if (!this.ultraLite && this._fxSharedUniforms && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.enhanceStandardMaterial === 'function') {
        global.TDVGraphicsFX.enhanceStandardMaterial(THREE, this.terrainMat, 'terrain', this._fxSharedUniforms);
      }
    }

    this.terrainMesh = new THREE.Mesh(geo, this.terrainMat);
    this.terrainMesh.receiveShadow = !this.isFastMode;
    this.terrainMesh.matrixAutoUpdate = false;
    this.terrainMesh.updateMatrix();
    this.scene.add(this.terrainMesh);

    this._loadTerrainSurfaceImages();
  };

  FoundationRendererV6.prototype._paintFastInitialTerrainCanvas = function () {
    var ctx = this.terrainBaseCanvas.getContext('2d');
    var size = this.pathTexSize;
    var pxU = size / WORLD_SIZE;

    // Fast 2D sunlit European olive-sage meadow base gradient (~1-2ms instead of synchronous 1M-pixel loop)
    if (typeof ctx.createLinearGradient === 'function') {
      var grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#7d9a59');
      grad.addColorStop(0.48, '#8da664');
      grad.addColorStop(1, '#668248');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#7d9a59';
    }
    ctx.fillRect(0, 0, size, size);

    // Subtle sunlit warm village center clearing
    if (typeof ctx.createRadialGradient === 'function') {
      var cGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, 0, size * 0.5, size * 0.5, size * 0.16);
      cGrad.addColorStop(0, 'rgba(206, 200, 154, 0.24)');
      cGrad.addColorStop(1, 'rgba(206, 200, 154, 0)');
      ctx.fillStyle = cGrad;
      ctx.fillRect(0, 0, size, size);
    }

    // Winding river sandbank + riverbed polyline
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    var steps = 56;
    for (var i = 0; i <= steps; i++) {
      var z = (i / steps) * WORLD_SIZE - WORLD_HALF;
      var rx = getRiverCenter(z);
      var uv = worldToPathUV(rx, z);
      var px = uv.u * size;
      var py = uv.v * size;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#c6b385';
    ctx.lineWidth = 8.9 * pxU;
    ctx.stroke();

    ctx.strokeStyle = '#486c6d';
    ctx.lineWidth = 6.1 * pxU;
    ctx.stroke();
    ctx.restore();
  };

  FoundationRendererV6.prototype._scheduleTerrainRecomposite = function (needsRepaintBase) {
    if (this.destroyed) return;
    if (needsRepaintBase) this._terrainNeedsRepaintBase = true;
    if (this._terrainRecompositeTimer) {
      global.clearTimeout(this._terrainRecompositeTimer);
    }
    var self = this;
    this._terrainRecompositeTimer = global.setTimeout(function () {
      self._terrainRecompositeTimer = null;
      if (self.destroyed) return;
      if (self._terrainNeedsRepaintBase) {
        self._terrainNeedsRepaintBase = false;
        self._baseTerrainFullPainted = true;
        self._paintBaseTerrainCanvas();
      }
      self._recompositePathTexture();
    }, 50);
  };

  FoundationRendererV6.prototype._buildTintedPatternCanvas = function (img, size, tintRgba) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    if (g.imageSmoothingEnabled !== undefined) g.imageSmoothingEnabled = true;
    if (g.imageSmoothingQuality !== undefined) g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, size, size);
    if (tintRgba) {
      g.fillStyle = tintRgba;
      g.fillRect(0, 0, size, size);
    }
    return c;
  };

  FoundationRendererV6.prototype._loadTerrainSurfaceImages = function () {
    if (typeof Image === 'undefined') return;
    var self = this;
    var texScale = this.pathTexSize / 1024;
    var grassSize = Math.max(64, Math.round(144 * texScale));
    var roadPatSize = Math.max(32, Math.round(64 * texScale));

    // Offline / stalled image fallback: ensure single full blended pass runs if grass_meadow.jpg doesn't arrive
    this._terrainFallbackTimer = global.setTimeout(function () {
      self._terrainFallbackTimer = null;
      if (self.destroyed || self._baseTerrainFullPainted) return;
      self._scheduleTerrainRecomposite(true);
    }, 300);

    var baseDir = this.isFastMode ? 'assets/textures/mobile/' : 'assets/textures/';
    var specs = this.ultraLite
      ? [
          { key: 'grass',  url: baseDir + 'grass_meadow.jpg' },
          { key: 'cobble', url: baseDir + 'road_cobble.jpg' }
        ]
      : [
          { key: 'grass',  url: baseDir + 'grass_meadow.jpg' },
          { key: 'cobble', url: baseDir + 'road_cobble.jpg' },
          { key: 'brick',  url: baseDir + 'road_brick.jpg' },
          { key: 'marble', url: baseDir + 'road_marble.jpg' }
        ];
    for (var i = 0; i < specs.length; i++) {
      (function (sp) {
        var img = new Image();
        img.onload = function () {
          img.onload = img.onerror = null;
          if (self.destroyed) return;
          if (sp.key === 'grass') {
            if (self._terrainFallbackTimer) {
              global.clearTimeout(self._terrainFallbackTimer);
              self._terrainFallbackTimer = null;
            }
            self._grassPatternCanvas = self._buildTintedPatternCanvas(img, grassSize, null);
            self._scheduleTerrainRecomposite(true);
            return;
          } else if (sp.key === 'cobble') {
            var cobbleC = self._buildTintedPatternCanvas(img, roadPatSize, null);
            var dirtC = self._buildTintedPatternCanvas(img, roadPatSize, 'rgba(208, 174, 122, 0.56)');
            var blvdC = self._buildTintedPatternCanvas(img, roadPatSize, 'rgba(136, 148, 162, 0.44)');
            self._nanoRoadPatterns.cobble = self.terrainFinalCtx.createPattern(cobbleC, 'repeat');
            self._nanoRoadPatterns.dirt = self.terrainFinalCtx.createPattern(dirtC, 'repeat');
            self._nanoRoadPatterns.boulevard = self.terrainFinalCtx.createPattern(blvdC, 'repeat');
          } else if (sp.key === 'brick') {
            var brickC = self._buildTintedPatternCanvas(img, roadPatSize, null);
            self._nanoRoadPatterns.brick = self.terrainFinalCtx.createPattern(brickC, 'repeat');
          } else if (sp.key === 'marble') {
            var marbleC = self._buildTintedPatternCanvas(img, roadPatSize, null);
            self._nanoRoadPatterns.marble = self.terrainFinalCtx.createPattern(marbleC, 'repeat');
          }
          self._scheduleTerrainRecomposite(false);
        };
        img.onerror = function () {
          img.onload = img.onerror = null;
          if (self.destroyed) return;
          if (sp.key === 'grass') {
            if (self._terrainFallbackTimer) {
              global.clearTimeout(self._terrainFallbackTimer);
              self._terrainFallbackTimer = null;
            }
            if (!self._baseTerrainFullPainted) {
              self._scheduleTerrainRecomposite(true);
            }
          }
        };
        img.src = sp.url;
      })(specs[i]);
    }
  };

  FoundationRendererV6.prototype._paintBaseTerrainCanvas = function () {
    var ctx = this.terrainBaseCanvas.getContext('2d');
    var size = this.pathTexSize;
    var hasGrassTex = !!this._grassPatternCanvas;
    var img;
    if (hasGrassTex) {
      var pat = ctx.createPattern(this._grassPatternCanvas, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, size, size);
      img = ctx.getImageData(0, 0, size, size);
    } else {
      img = ctx.createImageData(size, size);
    }
    var data = img.data;
    var stepW = WORLD_SIZE / Math.max(1, size - 1);
    var prevRowH = new Float32Array(size);
    var fxNoise = (!this.ultraLite && global.TDVGraphicsFX && global.TDVGraphicsFX.noise) ? global.TDVGraphicsFX.noise : null;

    for (var py = 0; py < size; py++) {
      var z = (py / (size - 1)) * WORLD_SIZE - WORLD_HALF;
      var riverX = getRiverCenter(z);
      var prevH = 0;

      for (var px = 0; px < size; px++) {
        var x = (px / (size - 1)) * WORLD_SIZE - WORLD_HALF;
        var h = getTerrainHeight(x, z);
        var rDist = Math.abs(x - riverX);

        // Directional sunlit slope vs shadowed hillside from cached neighbor heights (0 extra height calls)
        var dHx = px > 0 ? (prevH - h) / stepW : 0;
        var dHz = py > 0 ? (prevRowH[px] - h) / stepW : 0;
        prevH = h;
        prevRowH[px] = h;
        var slopeSun = clamp(dHx * 0.95 + dHz * 0.65, -1, 1);

        var wave1 = Math.sin(x * 0.31 + z * 0.23) * 0.5 + 0.5;
        var wave2 = Math.cos(x * 0.17 - z * 0.29) * 0.5 + 0.5;
        var grain = ((Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1 + 1) % 1;

        // Authentic sunlit European olive-sage meadow: #7d9a59 valleys -> #8da664 sunlit slopes -> #668248 shadowed hillsides
        var mottle;
        var rockNoise = wave1 * 0.65 + (1 - wave2) * 0.35;
        if (fxNoise) {
          var fbmMacro = fxNoise.fbm2D(x * 0.14, z * 0.14, 3);
          var fbmMicro = fxNoise.fbm2D(x * 0.45 + 17.3, z * 0.45 - 9.1, 2);
          mottle = (fbmMacro * 0.52 + fbmMicro * 0.26 + (wave1 * 0.6 + wave2 * 0.4) * 0.22 - 0.5) * 18;
          rockNoise = fbmMacro * 0.55 + fbmMicro * 0.30 + rockNoise * 0.15;
        } else {
          mottle = (wave1 * 0.6 + wave2 * 0.4 - 0.5) * 14;
        }
        var pr, pg, pb;
        if (slopeSun >= 0) {
          pr = lerp(125, 141, slopeSun) + mottle * 0.72 + (h - 0.95) * 5;
          pg = lerp(154, 166, slopeSun) + mottle * 0.85 + (h - 0.95) * 3;
          pb = lerp(89, 100, slopeSun) + mottle * 0.55;
        } else {
          var shT = -slopeSun;
          pr = lerp(125, 102, shT) + mottle * 0.65 + (h - 0.95) * 4;
          pg = lerp(154, 130, shT) + mottle * 0.75 + (h - 0.95) * 2;
          pb = lerp(89, 72, shT) + mottle * 0.5;
        }

        // Subtle warm earthy limestone rock accents on higher outer ridges
        if (h > 1.72 && rDist > 5.0) {
          var ridgeT = clamp((h - 1.72) / 0.95, 0, 1);
          var rockMask = ridgeT * clamp(0.32 + rockNoise * 0.65 + Math.abs(dHx) * 0.45, 0, 1);
          pr = lerp(pr, 176, rockMask * 0.36);
          pg = lerp(pg, 165, rockMask * 0.36);
          pb = lerp(pb, 138, rockMask * 0.36);
        }

        var idx = (py * size + px) * 4;
        var r, g, b;
        if (hasGrassTex) {
          var mottleShade = fxNoise ? (mottle / 16) * 0.14 : (wave1 * 0.55 + wave2 * 0.45 - 0.5) * 0.12;
          var topoShade = clamp(0.92 + slopeSun * 0.14 + mottleShade + (h - 0.9) * 0.03, 0.76, 1.12);
          r = lerp(pr, data[idx] * topoShade * 0.97, 0.58);
          g = lerp(pg, data[idx + 1] * topoShade * 0.92, 0.58);
          b = lerp(pb, data[idx + 2] * topoShade * 0.88, 0.58);
        } else {
          r = pr;
          g = pg;
          b = pb;
        }

        var distCenter = Math.sqrt(x * x + z * z);
        if (distCenter < 9.5) {
          var cT = 1 - distCenter / 9.5;
          r += cT * 10;
          g += cT * 7;
          b += cT * 3;
        }

        if (rDist < 4.65) {
          var sandT = clamp(1 - (rDist - 3.1) / 1.55, 0, 1);
          r = lerp(r, 204, sandT * 0.84);
          g = lerp(g, 184, sandT * 0.84);
          b = lerp(b, 138, sandT * 0.84);
        }
        if (rDist < 3.35) {
          var bedT = clamp(1 - rDist / 3.35, 0, 1);
          r = lerp(r, 64, bedT * 0.80);
          g = lerp(g, 102, bedT * 0.74);
          b = lerp(b, 106, bedT * 0.68);
        }

        var gOff = hasGrassTex ? (grain - 0.5) * 3 : (grain - 0.5) * 8;
        data[idx]     = clamp(r + gOff, 0, 255);
        data[idx + 1] = clamp(g + gOff, 0, 255);
        data[idx + 2] = clamp(b + gOff * 0.7, 0, 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  FoundationRendererV6.prototype._getRoadPattern = function (style) {
    if (!this._roadPatterns) this._roadPatterns = {};
    if (this._roadPatterns[style]) return this._roadPatterns[style];
    var c = document.createElement('canvas');
    var s = style === 'marble' ? 24 : 20;
    c.width = s;
    c.height = s;
    var g = c.getContext('2d');
    if (style === 'dirt') {
      g.fillStyle = 'rgba(132,108,74,0.18)';
      g.fillRect(3, 4, 2, 2); g.fillRect(12, 8, 2, 2); g.fillRect(7, 15, 2, 2);
      g.fillStyle = 'rgba(244,228,196,0.22)';
      g.fillRect(15, 3, 2, 2); g.fillRect(5, 11, 2, 2); g.fillRect(16, 16, 2, 2);
    } else if (style === 'cobble') {
      g.strokeStyle = 'rgba(128,116,96,0.20)';
      g.lineWidth = 1;
      g.strokeRect(0.5, 0.5, 9, 9);
      g.strokeRect(10.5, 0.5, 9, 9);
      g.strokeRect(5.5, 10.5, 9, 9);
      g.strokeRect(-4.5, 10.5, 9, 9);
      g.strokeRect(15.5, 10.5, 9, 9);
      g.fillStyle = 'rgba(252,246,232,0.18)';
      g.fillRect(2, 2, 4, 4); g.fillRect(12, 12, 4, 4);
    } else if (style === 'brick') {
      g.strokeStyle = 'rgba(240,226,208,0.28)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 5.5); g.lineTo(s, 5.5);
      g.moveTo(0, 10.5); g.lineTo(s, 10.5);
      g.moveTo(0, 15.5); g.lineTo(s, 15.5);
      g.moveTo(0, 0.5); g.lineTo(s, 0.5);
      g.moveTo(10.5, 0); g.lineTo(10.5, 5);
      g.moveTo(5.5, 5); g.lineTo(5.5, 10); g.moveTo(15.5, 5); g.lineTo(15.5, 10);
      g.moveTo(10.5, 10); g.lineTo(10.5, 15);
      g.moveTo(5.5, 15); g.lineTo(5.5, 20); g.moveTo(15.5, 15); g.lineTo(15.5, 20);
      g.stroke();
    } else if (style === 'marble') {
      g.strokeStyle = 'rgba(160,152,136,0.22)';
      g.lineWidth = 1;
      g.strokeRect(0.5, 0.5, 11, 11);
      g.strokeRect(12.5, 0.5, 11, 11);
      g.strokeRect(0.5, 12.5, 11, 11);
      g.strokeRect(12.5, 12.5, 11, 11);
      g.fillStyle = 'rgba(255,253,248,0.20)';
      g.fillRect(2, 2, 7, 7); g.fillRect(14, 14, 7, 7);
    } else {
      g.fillStyle = 'rgba(84,90,98,0.12)';
      g.fillRect(2, 3, 4, 2); g.fillRect(12, 11, 4, 2);
      g.fillStyle = 'rgba(238,240,244,0.15)';
      g.fillRect(8, 6, 3, 2); g.fillRect(4, 15, 3, 2);
    }
    this._roadPatterns[style] = this.terrainFinalCtx.createPattern(c, 'repeat');
    return this._roadPatterns[style];
  };

  FoundationRendererV6.prototype._resolveRoadStyle = function (tile) {
    if (!tile) return 'cobble';
    if (!tile.autoStyled) return ROAD_STYLES[tile.style] ? tile.style : 'cobble';
    var era = this.currentEra || 1;
    var kind = tile.kind || 'street';
    if (kind === 'alley') return 'cobble';
    if (era === 1) {
      return (kind === 'plaza' || kind === 'avenue') ? 'cobble' : 'dirt';
    }
    if (era === 2) {
      if (kind === 'plaza') return 'marble';
      if (kind === 'street') return 'brick';
      return 'cobble';
    }
    if (kind === 'plaza') return 'marble';
    if (kind === 'avenue') return 'boulevard';
    return 'cobble';
  };

  function drawRoadCapsule(ctx, px, py, angle, wPx, lPx) {
    var halfW = Math.max(1, wPx * 0.5);
    var halfBody = Math.max(0.5, (lPx - wPx) * 0.5);
    ctx.save();
    ctx.translate(px, py);
    // Align local +Y (0, 1) with world direction (sin(angle), cos(angle))
    ctx.rotate(-angle);
    ctx.beginPath();
    ctx.arc(0, -halfBody, halfW, Math.PI, 0, false);
    ctx.arc(0, halfBody, halfW, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  FoundationRendererV6.prototype._recompositePathTexture = function () {
    var ctx = this.terrainFinalCtx, size = this.pathTexSize, pxU = size / WORLD_SIZE;
    var blurScale = size / 1024;
    var pal = ERA_PATH_PALETTES[this.currentEra] || ERA_PATH_PALETTES[1];
    var nano = this._nanoRoadPatterns || {};

    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.terrainBaseCanvas, 0, 0);

    var seasonTint = SEASON_TERRAIN_TINTS[this.currentSeason];
    if (seasonTint) {
      ctx.fillStyle = seasonTint;
      ctx.fillRect(0, 0, size, size);
    }

    if (!this._pathScratchCanvas || this._pathScratchCanvas.width !== size) {
      this._pathScratchCanvas = document.createElement('canvas');
      this._pathScratchCanvas.width = size;
      this._pathScratchCanvas.height = size;
      this._pathScratchCtx = this._pathScratchCanvas.getContext('2d');
    }
    var sctx = this._pathScratchCtx;

    // 1. Legacy villager footstep dirt smudges removed — clean green meadows & paved road tiles only!

    // 2. Continuous warm European flagstone courtyard aprons beneath EVERY non-rural urban building (ALL 3 eras)
    var bldgs = this.lastStateBuildings;
    if (bldgs && bldgs.length > 0) {
      sctx.clearRect(0, 0, size, size);
      var urbanAprons = [];
      for (var bi = 0; bi < bldgs.length; bi++) {
        var b = bldgs[bi];
        if (!b || typeof b.x !== 'number' || typeof b.z !== 'number') continue;
        var bType = normalizeBuildId(b.type || b.buildingId || b.id || '');
        if (RURAL_BUILDINGS[bType]) continue;
        var uvU = worldToPathUV(b.x, b.z);
        urbanAprons.push({
          cx: uvU.u * size,
          cy: uvU.v * size,
          rPx: (b.radius || lookupBuildingRadius(bType)) * 1.48 * pxU,
          seed: b.x * 1.3 + b.z * 2.1
        });
      }
      if (urbanAprons.length > 0) {
        var traceAprons = function (scaleMul) {
          for (var ui = 0; ui < urbanAprons.length; ui++) {
            var ap = urbanAprons[ui], radP = ap.rPx * scaleMul;
            sctx.beginPath();
            for (var a = 0; a < 12; a++) {
              var th = a * 0.5236, wob = 1 + Math.sin(th * 3 + ap.seed) * 0.045 + Math.cos(th * 2 - ap.seed) * 0.035;
              var px = ap.cx + Math.cos(th) * radP * wob, py = ap.cy + Math.sin(th) * radP * wob;
              if (a === 0) sctx.moveTo(px, py); else sctx.lineTo(px, py);
            }
            sctx.closePath(); sctx.fill();
          }
        };
        // Feathered outer courtyard skirt + solid fused inner block core (zero grass leaking between townhouses)
        sctx.save();
        sctx.globalCompositeOperation = 'source-over';
        sctx.filter = 'blur(' + (4.5 * blurScale).toFixed(1) + 'px)';
        sctx.fillStyle = 'rgba(255,255,255,0.92)';
        traceAprons(1.0);
        sctx.restore();

        sctx.filter = 'none';
        sctx.fillStyle = '#ffffff';
        traceAprons(0.84);

        sctx.globalCompositeOperation = 'source-in';
        var apronKey = this.currentEra >= 3 ? 'marble' : (this.currentEra === 2 ? 'brick' : 'cobble');
        var apronPat = nano[apronKey] || nano.cobble;
        if (apronPat) {
          sctx.fillStyle = apronPat;
          sctx.fillRect(0, 0, size, size);
          // Subtle warm sunlit stone wash so Era 2 brick & Era 3 marble courtyards harmonize effortlessly with alleys
          if (this.currentEra >= 2) {
            sctx.globalCompositeOperation = 'source-atop';
            sctx.fillStyle = this.currentEra >= 3 ? 'rgba(222, 215, 200, 0.22)' : 'rgba(220, 198, 166, 0.28)';
            sctx.fillRect(0, 0, size, size);
          }
        } else {
          sctx.fillStyle = this.currentEra >= 3 ? '#dcd7cc' : (this.currentEra === 2 ? '#d2bca0' : '#cfc2aa');
          sctx.fillRect(0, 0, size, size);
          sctx.globalCompositeOperation = 'source-atop';
          sctx.globalAlpha = 0.55;
          sctx.fillStyle = this._getRoadPattern(apronKey);
          sctx.fillRect(0, 0, size, size);
          sctx.globalAlpha = 1;
        }
        sctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = 0.92; ctx.drawImage(this._pathScratchCanvas, 0, 0); ctx.restore();
      }
    }

    // 3. Soft-Feathered Multi-Material Road Blending (Zero Harsh Cutoff Seams)
    var tiles = this.roadTiles;
    var alleyTiles = [];
    if (tiles && tiles.length > 0) {
      var groups = { dirt: [], cobble: [], brick: [], marble: [], boulevard: [] };
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        if (!t || typeof t.x !== 'number' || typeof t.z !== 'number') continue;
        if (t.kind === 'alley') alleyTiles.push(t);
        var isPl = t.kind === 'plaza';
        if (!isPl) {
          for (var n = 0, nb = 0; n < tiles.length; n++) {
            if (n === i || !tiles[n]) continue;
            var ndx = t.x - tiles[n].x, ndz = t.z - tiles[n].z;
            if (ndx * ndx + ndz * ndz < 7.0 && ++nb >= 3) { isPl = true; break; }
          }
        }
        groups[this._resolveRoadStyle(t)].push({ t: t, plaza: isPl });
      }
      var drawPass = function (tgt, list, cfg, pad) {
        for (var j = 0; j < list.length; j++) {
          var tt = list[j].t, uv = worldToPathUV(tt.x, tt.z), w = tt.width || cfg.w, l = tt.length || cfg.l;
          drawRoadCapsule(tgt, uv.u * size, uv.v * size, tt.angle || 0, (w + pad) * pxU, (l + pad) * pxU);
          if (list[j].plaza) {
            tgt.beginPath();
            tgt.arc(uv.u * size, uv.v * size, (Math.max(w, l) * 0.64 + pad * 0.5) * pxU, 0, Math.PI * 2);
            tgt.fill();
          }
        }
      };
      for (var si = 0; si < ROAD_STYLE_ORDER.length; si++) {
        var styleKey = ROAD_STYLE_ORDER[si], list = groups[styleKey];
        if (!list || list.length === 0) continue;
        var cfg = ROAD_STYLES[styleKey];

        // Subtle feathered sidewalk skirt for Paris boulevards
        if (cfg.sidewalk) {
          sctx.clearRect(0, 0, size, size);
          sctx.globalCompositeOperation = 'source-over';
          sctx.save();
          sctx.filter = 'blur(' + (3.5 * blurScale).toFixed(1) + 'px)';
          sctx.fillStyle = 'rgba(255,255,255,0.88)';
          drawPass(sctx, list, cfg, cfg.swPad);
          sctx.restore();
          sctx.globalCompositeOperation = 'source-in';
          sctx.fillStyle = nano.marble || cfg.sidewalk;
          sctx.fillRect(0, 0, size, size);
          sctx.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.globalAlpha = 0.78; ctx.drawImage(this._pathScratchCanvas, 0, 0); ctx.restore();
        }

        // Dedicated feathered alpha mask: soft blur transition skirt + crisp interior core
        sctx.clearRect(0, 0, size, size);
        sctx.globalCompositeOperation = 'source-over';
        sctx.save();
        sctx.filter = 'blur(' + (4 * blurScale).toFixed(1) + 'px)';
        sctx.fillStyle = 'rgba(255,255,255,0.92)';
        drawPass(sctx, list, cfg, cfg.pad * 1.15);
        sctx.restore();

        sctx.filter = 'none';
        sctx.fillStyle = '#ffffff';
        drawPass(sctx, list, cfg, -0.05);

        // Fill mask with real Nano Banana photographic paving pattern via source-in
        sctx.globalCompositeOperation = 'source-in';
        if (nano[styleKey]) {
          sctx.fillStyle = nano[styleKey];
          sctx.fillRect(0, 0, size, size);
        } else {
          sctx.fillStyle = cfg.core;
          sctx.fillRect(0, 0, size, size);
          sctx.globalCompositeOperation = 'source-atop';
          sctx.fillStyle = this._getRoadPattern(styleKey);
          sctx.fillRect(0, 0, size, size);
        }
        sctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(this._pathScratchCanvas, 0, 0);
      }

      // 3b. Crisp darker warm-stone edge curb borders along both flanks of narrow winding alleys
      if (alleyTiles.length > 0) {
        sctx.clearRect(0, 0, size, size);
        sctx.globalCompositeOperation = 'source-over';
        sctx.filter = 'none';
        sctx.fillStyle = '#ffffff';
        for (var ai = 0; ai < alleyTiles.length; ai++) {
          var at = alleyTiles[ai], auv = worldToPathUV(at.x, at.z);
          var aw = at.width || 1.05, al = at.length || 2.0;
          drawRoadCapsule(sctx, auv.u * size, auv.v * size, at.angle || 0, (aw + 0.36) * pxU, (al + 0.12) * pxU);
        }
        // Punch out alley centers & adjoining street/plaza junctions so only seamless outer stone curbs remain
        sctx.globalCompositeOperation = 'destination-out';
        for (var ci = 0; ci < tiles.length; ci++) {
          var ct = tiles[ci];
          if (!ct || typeof ct.x !== 'number' || typeof ct.z !== 'number') continue;
          var cuv = worldToPathUV(ct.x, ct.z);
          var cCfg = ROAD_STYLES[this._resolveRoadStyle(ct)] || ROAD_STYLES.cobble;
          var cw = ct.width || cCfg.w, cl = ct.length || cCfg.l;
          if (ct.kind === 'alley') {
            drawRoadCapsule(sctx, cuv.u * size, cuv.v * size, ct.angle || 0, Math.max(0.2, cw - 0.04) * pxU, (cl + 0.24) * pxU);
          } else {
            drawRoadCapsule(sctx, cuv.u * size, cuv.v * size, ct.angle || 0, (cw + 0.08) * pxU, (cl + 0.08) * pxU);
            if (ct.kind === 'plaza') {
              sctx.beginPath();
              sctx.arc(cuv.u * size, cuv.v * size, (Math.max(cw, cl) * 0.68) * pxU, 0, Math.PI * 2);
              sctx.fill();
            }
          }
        }
        sctx.globalCompositeOperation = 'source-in';
        sctx.fillStyle = 'rgba(72, 58, 42, 0.28)';
        sctx.fillRect(0, 0, size, size);
        sctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(this._pathScratchCanvas, 0, 0);
      }
    }

    // 4. Baked Soft Building Contact AO (fast: shadow+AO substitute, high: subtle grounding contact AO)
    if (bldgs && bldgs.length > 0 && typeof ctx.createRadialGradient === 'function') {
      var aoRgb = this.isFastMode ? '36, 46, 28' : '30, 26, 18';
      var aoCore = this.isFastMode ? 0.24 : 0.18;
      var aoMid = this.isFastMode ? 0.13 : 0.09;
      ctx.save();
      for (var csi = 0; csi < bldgs.length; csi++) {
        var csb = bldgs[csi];
        if (!csb || typeof csb.x !== 'number' || typeof csb.z !== 'number') continue;
        if (csb.buildProgress !== undefined && csb.buildProgress < 0.99) continue;
        var csType = normalizeBuildId(csb.type || csb.buildingId || csb.id || '');
        var csRad = csb.radius || lookupBuildingRadius(csType);
        var csUv = this.isFastMode
          ? worldToPathUV(csb.x - 0.36, csb.z - 0.26)
          : worldToPathUV(csb.x, csb.z);
        var csx = csUv.u * size;
        var csy = csUv.v * size;
        var rxPx = Math.max(4, csRad * (this.isFastMode ? 1.12 : 1.06) * pxU);
        var ryPx = Math.max(4, csRad * (this.isFastMode ? 0.96 : 1.02) * pxU);
        ctx.save();
        ctx.translate(csx, csy);
        ctx.scale(1, ryPx / rxPx);
        var csGrad = ctx.createRadialGradient(0, 0, rxPx * 0.12, 0, 0, rxPx);
        csGrad.addColorStop(0, 'rgba(' + aoRgb + ', ' + aoCore + ')');
        csGrad.addColorStop(0.58, 'rgba(' + aoRgb + ', ' + aoMid + ')');
        csGrad.addColorStop(1, 'rgba(' + aoRgb + ', 0)');
        ctx.fillStyle = csGrad;
        ctx.beginPath();
        ctx.arc(0, 0, rxPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    this.terrainTexture.needsUpdate = true;
  };

  FoundationRendererV6.prototype._syncStreetlamps = function () {
    var THREE = this.THREE;
    var cache = this.cache;
    if (!this.streetlampGroup) return;
    while (this.streetlampGroup.children.length > 0) {
      this.streetlampGroup.remove(this.streetlampGroup.children[0]);
    }
    this._cityBatchDirty = true;
    if (this.currentEra !== 3 || !this.roadTiles || this.roadTiles.length === 0) return;

    var placed = [];
    var ironMat = cache.mat(0x262d36, { metalness: 0.55, roughness: 0.45 });
    var buildings = this.lastStateBuildings || [];

    for (var i = 0; i < this.roadTiles.length && placed.length < 18; i++) {
      var t = this.roadTiles[i];
      if (!t) continue;
      var st = this._resolveRoadStyle(t);
      if (t.kind !== 'avenue' && t.kind !== 'plaza' && st !== 'boulevard') continue;

      var ang = t.angle || 0;
      var side = (i % 2 === 0) ? 1 : -1;
      var off = ((t.width || 1.9) * 0.5 + 0.36) * side;
      // Perpendicular to (sin(ang), cos(ang)) is (cos(ang), -sin(ang))
      var lx = t.x + Math.cos(ang) * off;
      var lz = t.z - Math.sin(ang) * off;
      if (isWaterAt(lx, lz) || Math.hypot(lx, lz) > this.territoryRadius - 0.8) continue;

      var ok = true;
      for (var p = 0; p < placed.length; p++) {
        if (Math.hypot(placed[p].x - lx, placed[p].z - lz) < 6.4) { ok = false; break; }
      }
      if (!ok) continue;
      for (var b = 0; b < buildings.length; b++) {
        var bObj = buildings[b];
        var bRad = (bObj.radius || lookupBuildingRadius(bObj.type || bObj.buildingId || bObj.id)) + 0.45;
        if (Math.hypot(bObj.x - lx, bObj.z - lz) < bRad) { ok = false; break; }
      }
      if (!ok) continue;

      placed.push({ x: lx, z: lz });
      var ly = getTerrainHeight(lx, lz);
      var lg = new THREE.Group();
      lg.position.set(lx, ly, lz);
      lg.add(makeMesh(THREE, cache.cyl(0.06, 0.09, 0.24, 6), ironMat, 0, 0.12, 0));
      lg.add(makeMesh(THREE, cache.cyl(0.028, 0.042, 1.32, 6), ironMat, 0, 0.78, 0));
      lg.add(makeMesh(THREE, cache.sphere(0.105, 7, 6), cache.lanternGlowMat, 0, 1.5, 0, 0, 0, 0, false));
      lg.add(makeMesh(THREE, cache.cone(0.12, 0.08, 6), ironMat, 0, 1.6, 0, 0, 0, 0, false));
      this.streetlampGroup.add(lg);
    }
  };

  FoundationRendererV6.prototype.stampPath = function () {
    // Footstep dirt paths disabled — clean green meadows & unit paved road tiles only
  };

  // -------------------------------------------------------------------------
  // Winding Shimmering River & High-Clearance Era-Evolving Arch Bridge
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupRiverAndBridge = function () {
    var THREE = this.THREE;
    var waterSegX = this.isFastMode ? 6 : 12;
    var waterSegZ = this.ultraLite ? 32 : (this.isFastMode ? 48 : 96);
    var riverPlaneW = 11.0;
    var geo = new THREE.PlaneGeometry(riverPlaneW, 112, waterSegX, waterSegZ);
    geo.rotateX(-Math.PI / 2);

    var pos = geo.attributes.position;
    var uvAttr = geo.attributes.uv;
    var waterColors = new Float32Array(pos.count * 3);
    this._waterBaseY = new Float32Array(pos.count);
    for (var i = 0; i < pos.count; i++) {
      var localX = pos.getX(i);
      var z = pos.getZ(i);
      pos.setX(i, getRiverCenter(z) + localX);
      pos.setY(i, -0.08);
      this._waterBaseY[i] = -0.08;

      var u = uvAttr ? uvAttr.getX(i) : clamp((localX / riverPlaneW) + 0.5, 0, 1);
      var edge = Math.abs(u - 0.5) * 2;
      var cr, cg, cb;
      if (edge <= 0.25) {
        // Deep center channel: rich deep cobalt-blue
        cr = 0.54;
        cg = 0.76;
        cb = 0.88;
      } else if (edge <= 0.45) {
        // Deep-to-mid channel transition into clear Mediterranean river teal
        var t1 = (edge - 0.25) / 0.20;
        cr = lerp(0.54, 0.72, t1);
        cg = lerp(0.76, 0.90, t1);
        cb = lerp(0.88, 0.96, t1);
      } else if (edge <= 0.65) {
        // Mid-channel teal rising into warm sunlit shallow bank turquoise-emerald
        var t2 = (edge - 0.45) / 0.20;
        cr = lerp(0.72, 0.88, t2);
        cg = lerp(0.90, 1.05, t2);
        cb = lerp(0.96, 1.02, t2);
      } else {
        // Shallow bank edges: warm sunlit turquoise-emerald
        cr = 0.88;
        cg = 1.05;
        cb = 1.02;
      }
      waterColors[i * 3] = cr;
      waterColors[i * 3 + 1] = cg;
      waterColors[i * 3 + 2] = cb;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(waterColors, 3));
    geo.computeVertexNormals();

    this._waterSystem = null;
    if (!this.ultraLite && global.TDVGraphicsFX && typeof global.TDVGraphicsFX.createRiverWaterSystem === 'function') {
      this._waterSystem = global.TDVGraphicsFX.createRiverWaterSystem(THREE, this.renderer, geo, {
        waterY: -0.08,
        enablePlanarReflection: !this.isFastMode,
        reflectionSize: this.isMobile ? 256 : 512,
        isMobile: this.isMobile,
        sharedUniforms: this._fxSharedUniforms
      });
      this.waterMesh = this._waterSystem.mesh;
      this.waterMat = this._waterSystem.material;
      this.waterMesh.matrixAutoUpdate = false;
      this.waterMesh.updateMatrix();
      this.scene.add(this.waterMesh);
    } else {
      this.waterMat = this.isFastMode
        ? new THREE.MeshLambertMaterial({
            color: THEMES.day.waterColor,
            emissive: THEMES.day.waterEmissive,
            emissiveIntensity: 0.9,
            vertexColors: true,
            transparent: true,
            opacity: 0.86
          })
        : new THREE.MeshStandardMaterial({
            color: THEMES.day.waterColor,
            emissive: THEMES.day.waterEmissive,
            emissiveIntensity: 0.45,
            roughness: 0.22,
            metalness: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.86,
            flatShading: true
          });

      this.waterMesh = new THREE.Mesh(geo, this.waterMat);
      this.waterMesh.receiveShadow = !this.isFastMode;
      this.waterMesh.matrixAutoUpdate = false;
      this.waterMesh.updateMatrix();
      this.scene.add(this.waterMesh);
    }

    // Off-scene source groups folded into this._cityStaticBatchGroup
    this.bridgeGroup = new THREE.Group();
    var bx = getRiverCenter(0);
    var riverAngle = Math.atan2(getRiverCenter(1) - getRiverCenter(-1), 2);
    this.bridgeGroup.position.set(bx, 0.02, 0);
    this.bridgeGroup.rotation.y = -riverAngle;
    this.embankmentGroup = new THREE.Group();
    this._rebuildBridge(1);
    this._rebuildRiverEmbankments(1);
  };

  FoundationRendererV6.prototype._rebuildRiverEmbankments = function (era, buildings) {
    var THREE = this.THREE, c = this.cache, g = this.embankmentGroup;
    if (!g) return;
    while (g.children.length > 0) g.remove(g.children[0]);
    this._cityBatchDirty = true;
    if (era < 2) return;
    var list = Array.isArray(buildings) ? buildings : (this.lastStateBuildings || []);
    var ports = [];
    for (var pi = 0; pi < list.length; pi++) {
      var pb = list[pi];
      if (!pb) continue;
      var pType = pb.type || pb.id;
      if (isRiversideBuilding(pType)) {
        var pSide = (pb.x - getRiverCenter(pb.z)) >= 0 ? 1 : -1;
        var pClear = (pb.radius || 1.7) + 1.45;
        ports.push({ x: pb.x, z: pb.z, radius: pb.radius || 1.7, side: pSide, clearZ: pClear });
      }
    }
    var wM = c.mat(era === 3 ? 0xbeb7aa : 0xc8beab, { roughness: 0.88, texRole: 'wall' });
    var cM = c.mat(era === 3 ? 0xe5dfd2 : 0xddd4c3, { roughness: 0.82, texRole: 'wall' });
    var iM = c.mat(0x28303a, { metalness: 0.5, roughness: 0.45 });
    var wG = c.box(0.44, 1.2, 3.16), cG = c.box(0.54, 0.12, 3.18), rG = c.box(0.14, 0.24, 3.18), pG = c.box(0.22, 0.34, 0.22);
    for (var z = -24; z <= 24; z += 3.0) {
      if (Math.abs(z) < 1.8) continue;
      var rx = getRiverCenter(z), ang = Math.atan2(getRiverCenter(z + 1.5) - getRiverCenter(z - 1.5), 3.0);
      var lamp = era === 3 && (Math.abs(Math.round(z)) % 9 === 0);
      for (var s = -1; s <= 1; s += 2) {
        var overlapsPort = false;
        for (var k = 0; k < ports.length; k++) {
          if (ports[k].side === s && Math.abs(z - ports[k].z) < ports[k].clearZ) {
            overlapsPort = true;
            break;
          }
        }
        if (overlapsPort) continue;
        var seg = new THREE.Group(), lx = -s * 0.14;
        seg.position.set(rx + s * 3.45, 0, z); seg.rotation.y = ang;
        seg.add(makeMesh(THREE, wG, wM, 0, 0.25, 0));
        seg.add(makeMesh(THREE, cG, cM, 0, 0.91, 0, 0, 0, 0, false));
        seg.add(makeMesh(THREE, rG, cM, lx, 1.09, 0, 0, 0, 0, false));
        seg.add(makeMesh(THREE, pG, cM, lx, 1.14, -1.5, 0, 0, 0, false));
        if (lamp) {
          seg.add(makeMesh(THREE, c.cyl(0.03, 0.045, 1.15, 6), iM, lx, 1.55, 0));
          seg.add(makeMesh(THREE, c.sphere(0.1, 6, 5), c.lanternGlowMat, lx, 2.18, 0, 0, 0, 0, false));
          seg.add(makeMesh(THREE, c.cone(0.12, 0.08, 6), iM, lx, 2.27, 0, 0, 0, 0, false));
        }
        g.add(seg);
      }
    }
    // Twin carved stone quay entrance bollards/pillars cleanly flanking each open harbor gap
    if (ports.length > 0) {
      var qBaseG = c.box(0.60, 1.32, 0.60);
      var qCapG = c.box(0.70, 0.14, 0.70);
      var qColG = c.cyl(0.15, 0.21, 0.36, 8);
      var qRingG = c.cyl(0.19, 0.16, 0.08, 8);
      for (var qi = 0; qi < ports.length; qi++) {
        var pt = ports[qi];
        var edgeZs = [pt.z - pt.clearZ, pt.z + pt.clearZ];
        for (var ei = 0; ei < 2; ei++) {
          var ez = edgeZs[ei];
          if (ez < -25.2 || ez > 25.2 || Math.abs(ez) < 1.95) continue;
          var insideOther = false;
          for (var oj = 0; oj < ports.length; oj++) {
            if (oj === qi) continue;
            if (ports[oj].side === pt.side && Math.abs(ez - ports[oj].z) < ports[oj].clearZ - 0.15) {
              insideOther = true;
              break;
            }
          }
          if (insideOther) continue;
          var erx = getRiverCenter(ez);
          var eAng = Math.atan2(getRiverCenter(ez + 1.5) - getRiverCenter(ez - 1.5), 3.0);
          var pillar = new THREE.Group();
          pillar.position.set(erx + pt.side * 3.45, 0, ez);
          pillar.rotation.y = eAng;
          pillar.add(makeMesh(THREE, qBaseG, wM, 0, 0.32, 0));
          pillar.add(makeMesh(THREE, qCapG, cM, 0, 1.05, 0, 0, 0, 0, false));
          pillar.add(makeMesh(THREE, qColG, cM, 0, 1.29, 0));
          pillar.add(makeMesh(THREE, qRingG, iM, 0, 1.50, 0, 0, 0, 0, false));
          g.add(pillar);
        }
      }
    }
  };

  FoundationRendererV6.prototype._rebuildBridge = function (era) {
    var THREE = this.THREE, c = this.cache, bg = this.bridgeGroup;
    while (bg.children.length > 0) bg.remove(bg.children[0]);
    this._cityBatchDirty = true;
    var addB = function (geo, mat, x, y, z, ry, rz, sh) { bg.add(makeMesh(THREE, geo, mat, x, y, z, 0, ry || 0, rz || 0, sh)); };

    if (era < 2) {
      var sp = 9.2, st = 15, dM = c.mat(0x7c5433), rM = c.mat(0x5c3c22);
      for (var i = 0; i < st; i++) {
        var tw = i / (st - 1), lx = (tw - 0.5) * sp, ay = Math.sin(tw * Math.PI) * 1.55 + 0.16;
        var tz = Math.atan(Math.cos(tw * Math.PI) * 1.55 * (Math.PI / sp)), sw = sp / st + 0.1;
        addB(c.box(sw, 0.16, 1.65), dM, lx, ay, 0, 0, tz);
        for (var rs = -1; rs <= 1; rs += 2) {
          addB(c.box(sw, 0.065, 0.07), rM, lx, ay + 0.44, rs * 0.74, 0, tz);
          if (i % 2 === 0) addB(c.cyl(0.045, 0.055, 0.48, 6), rM, lx, ay + 0.22, rs * 0.74);
        }
      }
      for (var bi = -1; bi <= 1; bi += 2) {
        addB(c.cyl(0.09, 0.11, 1.35, 6), rM, bi * 3.55, 0.22, 0.68);
        addB(c.cyl(0.09, 0.11, 1.35, 6), rM, bi * 3.55, 0.22, -0.68);
      }
      addBridgeLantern(THREE, c, bg, -4.2, 0.82, 1.22, false);
      addBridgeLantern(THREE, c, bg, 4.2, -0.82, 1.22, false);
      return;
    }

    // Era 2 & 3: Dresden-inspired 3-arch masonry stone bridge (span 9.4, high ship clearance)
    var span = 9.4, steps = 16, deckY = function (x) { return Math.sin(((x / span) + 0.5) * Math.PI) * 1.12 + 0.72; };
    var dkM = c.mat(0xd8d0c2, { texRole: 'wall' }), stM = c.mat(era === 3 ? 0xc0b7a6 : 0xc9bfa9, { texRole: 'wall' }), trM = c.mat(0xe6dfd2, { texRole: 'wall' }), arM = c.mat(0xa89f8e, { texRole: 'wall' });
    for (var s = 0; s < steps; s++) {
      var t = s / (steps - 1), x = (t - 0.5) * span, dy = deckY(x);
      var tilt = Math.atan(Math.cos(t * Math.PI) * 1.12 * (Math.PI / span)), segW = span / steps + 0.12;
      addB(c.box(segW, 0.22, 1.82), dkM, x, dy, 0, 0, tilt);
      for (var pz = -1; pz <= 1; pz += 2) {
        addB(c.box(segW, 0.36, 0.16), stM, x, dy + 0.27, pz * 0.84, 0, tilt);
        addB(c.box(segW, 0.08, 0.22), trM, x, dy + 0.47, pz * 0.84, 0, tilt, false);
      }
    }
    var arches = [[-4.55, -2.3, 0.58], [-2.3, 2.3, 1.05], [2.3, 4.55, 0.58]];
    for (var ai = 0; ai < 3; ai++) {
      var x0 = arches[ai][0], x1 = arches[ai][1], ah = arches[ai][2], aS = x1 - x0;
      for (var k = 1; k <= 7; k++) {
        var u = k / 8, ax = x0 + u * aS, ay = 0.42 + Math.sin(u * Math.PI) * ah;
        addB(c.box(aS / 7 + 0.08, 0.2, 1.72), arM, ax, ay, 0, 0, Math.atan(Math.cos(u * Math.PI) * ah * (Math.PI / aS)));
      }
    }
    var putLamp = function (lx, ly, lz, h) {
      var lg = new THREE.Group(); lg.position.set(lx, ly, lz);
      addBridgeLantern(THREE, c, lg, 0, 0, h, era === 3); bg.add(lg);
    };
    for (var pi = -1; pi <= 1; pi += 2) {
      var px = pi * 2.3, pT = deckY(px);
      addB(c.box(0.74, pT + 0.35, 1.98), stM, px, (pT - 0.35) * 0.5, 0);
      addB(c.cyl(0.34, 0.48, pT + 0.1, 4), stM, px, (pT - 0.45) * 0.5, 1.02, Math.PI / 4);
      addB(c.cyl(0.34, 0.48, pT + 0.1, 4), stM, px, (pT - 0.45) * 0.5, -1.02, Math.PI / 4);
      addB(c.box(0.86, 1.55, 2.02), stM, pi * 4.55, 0.25, 0);
      for (var lz = -1; lz <= 1; lz += 2) {
        addB(c.box(0.36, 0.62, 0.32), trM, px, pT + 0.34, lz * 0.86);
        putLamp(px, pT + 0.55, lz * 0.86, 0.92);
      }
      putLamp(pi * 4.4, deckY(4.4) + 0.38, -pi * 0.86, 0.96);
    }
  };

  FoundationRendererV6.prototype._syncUrbanBlockInfill = function (buildings) {
    var THREE = this.THREE, c = this.cache, grp = this.urbanInfillGroup;
    if (!grp) return;
    while (grp.children.length > 0) grp.remove(grp.children[0]);
    this._cityBatchDirty = true;
    if (!buildings || buildings.length < 2) return;

    var q2 = function (val) { return Math.round(val * 100) / 100; };
    var urban = [], roads = this.roadTiles || [], pairs = [];
    for (var i = 0; i < buildings.length; i++) {
      var b = buildings[i];
      if (!b || typeof b.x !== 'number' || typeof b.z !== 'number' || (b.buildProgress !== undefined && b.buildProgress < 0.99)) continue;
      var bt = normalizeBuildId(b.type || b.buildingId || b.id || '');
      if (!RURAL_BUILDINGS[bt]) urban.push({ b: b, r: b.radius || lookupBuildingRadius(bt) });
    }
    if (urban.length < 2) return;

    for (var a = 0; a < urban.length; a++) {
      for (var k = a + 1; k < urban.length; k++) {
        var ba = urban[a].b, bk = urban[k].b, dx = bk.x - ba.x, dz = bk.z - ba.z, dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 1.35 || dist > 4.85) continue;
        var mx = (ba.x + bk.x) * 0.5, mz = (ba.z + bk.z) * 0.5;
        if (isWaterAt(mx, mz)) continue;
        var onRd = false;
        for (var r = 0; r < roads.length; r++) {
          var rt = roads[r];
          if (!rt || typeof rt.x !== 'number' || typeof rt.z !== 'number') continue;
          var rPad = (rt.kind === 'plaza') ? 0.55 : ((rt.kind === 'alley' || rt.kind === 'spur') ? 0.06 : 0.32);
          if (roadCapsuleDistance(mx, mz, rt) < rPad) { onRd = true; break; }
        }
        if (onRd) continue;
        var hitsOther = false;
        for (var oc = 0; oc < urban.length; oc++) {
          if (oc === a || oc === k) continue;
          var ob = urban[oc].b, odx = mx - ob.x, odz = mz - ob.z, orad = urban[oc].r * 0.72;
          if (odx * odx + odz * odz < orad * orad) { hitsOther = true; break; }
        }
        if (!hitsOther) pairs.push({ a: a, k: k, dist: dist, dx: dx, dz: dz, mx: mx, mz: mz });
      }
    }
    pairs.sort(function (p, q) { return p.dist - q.dist; });

    var deg = [], cnt = 0, era = this.currentEra || 1;
    var maxInfill = this.ultraLite ? 14 : (this.isFastMode ? 32 : 85);
    var uFn = c._unitUpdateFn || createUnitUpdateMatrix(THREE);
    var uBoxG = c.box(1, 1, 1);
    var uGableG = c.gableRoof(1, 1, 1);
    var uMansardG = c.mansardRoof(1, 1, 1);
    var addBox = function (w, bw, bh, bd, mat, x, y, z, sh) {
      w.add(makeUnitMesh(THREE, uFn, uBoxG, mat, bw, bh, bd, x, y, z, 0, 0, 0, sh));
    };
    var addGable = function (w, gw, gh, gd, mat, x, y, z, ry, sh) {
      w.add(makeUnitMesh(THREE, uFn, uGableG, mat, gw, gh, gd, x, y, z, 0, ry || 0, 0, sh));
    };
    var addMansard = function (w, mw, mh, md, mat, x, y, z, sh) {
      w.add(makeUnitMesh(THREE, uFn, uMansardG, mat, mw, mh, md, x, y, z, 0, 0, 0, sh));
    };
    var mW = [0xdcc9a8, 0xd4be9a, 0xe2d2b5], mR = [0xb55a38, 0xa14d30, 0xc26942];
    var fW = [0xdcb886, 0xd2a673, 0xe3c79b, 0xc99a67], fR = [0xc45534, 0xb2472a, 0xce623e];
    var pW = [0xdcd4c4, 0xd4cbb8, 0xe2dbd0, 0xd9c7aa];

    var timberM = c.mat(0x4c311e, { noTex: true });
    var sillWoodM = c.mat(0x6e4a2e, { noTex: true });
    var trunkM = c.mat(0x69472c, { noTex: true });
    var shM = c.mat(0x4f3824, { noTex: true });
    var shOliveM = c.mat(0x465c3b, { noTex: true });
    var shTerraM = c.mat(0x8c4632, { noTex: true });
    var brickM = c.mat(0x9e5339, { texRole: 'wall_brick' });
    var terraPotM = c.mat(0xb85232, { noTex: true });
    var ridgeTileM = c.mat(0x8d3e24, { noTex: true });
    var stoneWallM = c.mat(0xbeb29c, { texRole: 'wall_renaissance' });
    var stoneCapM = c.mat(0xcfc4b0, { texRole: 'wall_renaissance' });
    var plinthM1 = c.mat(0x9e9482, { texRole: 'wall_renaissance' });
    var plinthM2 = c.mat(0xa89d8a, { texRole: 'wall_renaissance' });
    var plinthM3 = c.mat(0xb8b0a0, { texRole: 'wall_haussmann' });
    var lgM = c.mat(0xc8bfb0, { texRole: 'wall_haussmann' });
    var ironM = c.mat(0x262d36, { metalness: 0.45, roughness: 0.45 });
    var zincM = c.mat(0x6d7b89, { metalness: 0.35, roughness: 0.45 });
    var mnM = c.mat(0x344354, { flatShading: true, texRole: 'roof_mansard' });
    var cyM1 = c.mat(0x284724, { flatShading: true, noTex: true, fxKind: 'foliage' });
    var cyM2 = c.mat(0x32582c, { flatShading: true, noTex: true, fxKind: 'foliage' });
    var cyM3 = c.mat(0x3d6834, { flatShading: true, noTex: true, fxKind: 'foliage' });
    var terraCapM = c.mat(0xc45534, { flatShading: true, texRole: 'roof_terracotta' });

    var buildCourtyardWall = function (w, sp, isRen, v) {
      var gateW = 0.64;
      var wingL = q2(Math.max(0.28, (sp - gateW) * 0.5));
      var wingZ = q2((gateW + wingL) * 0.5);
      var wallH = isRen ? 1.02 : 0.92;
      addBox(w, 0.30, wallH, wingL, stoneWallM, 0, wallH * 0.5, -wingZ);
      addBox(w, 0.30, wallH, wingL, stoneWallM, 0, wallH * 0.5, wingZ);
      addBox(w, 0.38, wallH + 0.24, 0.22, stoneCapM, 0, (wallH + 0.24) * 0.5, -0.36);
      addBox(w, 0.38, wallH + 0.24, 0.22, stoneCapM, 0, (wallH + 0.24) * 0.5, 0.36);
      addBox(w, 0.36, 0.20, q2(sp + 0.08), stoneCapM, 0, wallH + 0.08, 0);
      if (isRen) {
        addBox(w, 0.42, 0.10, q2(sp + 0.14), terraCapM, 0, wallH + 0.22, 0, false);
      } else {
        addBox(w, 0.42, 0.14, 0.92, stoneCapM, 0, wallH + 0.24, 0, false);
      }
      // Recessed oak gate & wrought-iron brace
      addBox(w, 0.12, wallH - 0.04, 0.58, timberM, 0, (wallH - 0.04) * 0.5, 0, false);
      addBox(w, 0.16, 0.06, 0.54, ironM, 0, wallH * 0.52, 0, false);
      // 1 sculpted 3-tier Mediterranean cypress tucked beside the courtyard wall
      var sideSign = v > 0.5 ? 1 : -1;
      var cx = sideSign * 0.44, cz = sideSign * Math.min(0.48, sp * 0.28);
      w.add(makeMesh(THREE, c.cyl(0.05, 0.08, 0.44, 6), trunkM, cx, 0.22, cz));
      w.add(makeMesh(THREE, c.cone(0.30, 1.10, 6), cyM1, cx, 0.88, cz));
      w.add(makeMesh(THREE, c.cone(0.22, 0.96, 6), cyM2, cx, 1.48, cz, 0, 0.5, 0));
      w.add(makeMesh(THREE, c.cone(0.14, 0.78, 6), cyM3, cx, 1.98, cz, 0, 1.0, 0));
    };

    for (var pi = 0; pi < pairs.length && cnt < maxInfill; pi++) {
      var p = pairs[pi];
      if ((deg[p.a] || 0) >= 3 || (deg[p.k] || 0) >= 3) continue;
      deg[p.a] = (deg[p.a] || 0) + 1; deg[p.k] = (deg[p.k] || 0) + 1; cnt++;
      var sp = clamp(Math.round((p.dist - (urban[p.a].r + urban[p.k].r) * 0.45) * 5) / 5, 0.8, 3.2);
      var v = Math.abs(Math.sin(p.mx * 1.7 + p.mz * 2.3));
      var w = new THREE.Group();
      w.position.set(p.mx, getTerrainHeight(p.mx, p.mz), p.mz);
      w.rotation.y = Math.atan2(p.dx, p.dz);

      if (era === 1) {
        if (p.dist <= 3.6) {
          // Era 1: Handcrafted 4-sided Medieval Provençal half-timbered infill cottage
          var mw = 1.06, mh = Math.round((1.16 + v * 0.34) * 10) / 10;
          var roofW1 = q2(mw + 0.28), roofH1 = 0.56, roofD1 = q2(sp + 0.26);
          var nW1 = sp >= 1.5 ? 2 : 1;
          var shutM1 = v > 0.5 ? shOliveM : shM;
          // Stone foundation plinth + plaster body
          addBox(w, q2(mw + 0.10), 0.30, q2(sp + 0.08), plinthM1, 0, 0.07, 0);
          addBox(w, mw, mh, sp, c.mat(mW[Math.floor(v * 3) % 3], { texRole: 'wall_medieval' }), 0, mh * 0.5, 0);
          // 4 dark oak corner timber posts + mid vertical posts + horizontal sill/belt/eave beams
          for (var c1x = -1; c1x <= 1; c1x += 2) {
            for (var c1z = -1; c1z <= 1; c1z += 2) {
              addBox(w, 0.08, q2(mh + 0.04), 0.08, timberM, c1x * mw * 0.5, mh * 0.5, c1z * sp * 0.5, false);
            }
            addBox(w, 0.06, mh, 0.07, timberM, c1x * mw * 0.5, mh * 0.5, 0, false);
          }
          addBox(w, q2(mw + 0.06), 0.06, q2(sp + 0.06), timberM, 0, 0.22, 0, false);
          addBox(w, q2(mw + 0.06), 0.06, q2(sp + 0.06), timberM, 0, mh * 0.52, 0, false);
          addBox(w, q2(mw + 0.08), 0.06, q2(sp + 0.08), timberM, 0, mh - 0.04, 0, false);
          // Overhanging eaves gable roof + eave fascia beams + roof ridge cap beam
          addGable(w, roofW1, roofH1, roofD1, c.mat(mR[Math.floor(v * 3) % 3], { flatShading: true, texRole: 'roof_terracotta' }), 0, mh, 0);
          addBox(w, 0.06, 0.06, roofD1, timberM, -(mw * 0.5 + 0.11), mh + 0.01, 0, false);
          addBox(w, 0.06, 0.06, roofD1, timberM, (mw * 0.5 + 0.11), mh + 0.01, 0, false);
          addBox(w, 0.10, 0.08, q2(roofD1 + 0.02), ridgeTileM, 0, mh + roofH1, 0, false);
          // Gable-end attic dormer/vent windows + collar beam on ±Z ends
          for (var gz1 = -1; gz1 <= 1; gz1 += 2) {
            var gFaceZ1 = gz1 * (roofD1 * 0.5 + 0.01);
            addBox(w, 0.76, 0.05, 0.04, timberM, 0, mh + 0.06, gFaceZ1, false);
            addBox(w, 0.24, 0.24, 0.04, timberM, 0, mh + 0.22, gFaceZ1, false);
            addBox(w, 0.16, 0.16, 0.05, c.windowGlowMat, 0, mh + 0.22, gFaceZ1 + gz1 * 0.008, false);
            addBox(w, 0.28, 0.04, 0.06, sillWoodM, 0, mh + 0.09, gFaceZ1 + gz1 * 0.015, false);
            // End-wall ground/upper window so all 4 sides stay detailed
            var endZ1 = gz1 * (sp * 0.5 + 0.012);
            addBox(w, 0.24, 0.26, 0.04, timberM, 0, mh * 0.68, endZ1, false);
            addBox(w, 0.16, 0.18, 0.05, c.windowGlowMat, 0, mh * 0.68, endZ1 + gz1 * 0.008, false);
            addBox(w, 0.28, 0.04, 0.06, sillWoodM, 0, mh * 0.68 - 0.14, endZ1 + gz1 * 0.018, false);
          }
          // Brick chimney with stone cap + terracotta pot
          addBox(w, 0.18, 0.42, 0.18, brickM, 0.20, mh + 0.42, sp * 0.18, false);
          addBox(w, 0.24, 0.06, 0.24, stoneCapM, 0.20, mh + 0.64, sp * 0.18, false);
          w.add(makeMesh(THREE, c.cyl(0.05, 0.06, 0.12, 6), terraPotM, 0.20, mh + 0.72, sp * 0.18, 0, 0, 0, false));
          // ±X facade windows with wooden shutters & projecting sills
          for (var wi1 = 0; wi1 < nW1; wi1++) {
            var wz1 = ((wi1 + 0.5) / nW1 - 0.5) * sp * 0.62;
            var wy1 = mh * 0.72;
            for (var fs1 = -1; fs1 <= 1; fs1 += 2) {
              addBox(w, 0.04, 0.28, 0.24, timberM, fs1 * 0.54, wy1, wz1, false);
              addBox(w, 0.04, 0.20, 0.16, c.windowGlowMat, fs1 * 0.548, wy1, wz1, false);
              addBox(w, 0.04, 0.26, 0.08, shutM1, fs1 * 0.552, wy1, wz1 - 0.14, false);
              addBox(w, 0.04, 0.26, 0.08, shutM1, fs1 * 0.552, wy1, wz1 + 0.14, false);
              addBox(w, 0.08, 0.04, 0.28, sillWoodM, fs1 * 0.56, wy1 - 0.15, wz1, false);
            }
          }
        } else {
          // Era 1 wider gap: Rustic Provençal dressed-stone courtyard wall + wooden gate + slender cypress
          buildCourtyardWall(w, sp, false, v);
        }
      } else if (era === 2) {
        if ((p.dist > 3.55 && v > 0.72) || (p.dist > 4.15 && v > 0.40)) {
          // Era 2 occasional Florentine stone courtyard arch wall + dark green Mediterranean cypress
          buildCourtyardWall(w, sp, true, v);
        } else {
          // Era 2: Handcrafted 4-sided 2–3 story Florentine Renaissance terracotta-roofed rowhouse
          var fw = 1.16, fh = Math.round((1.56 + v * 0.68) * 10) / 10;
          var roofW2 = q2(fw + 0.30), roofH2 = 0.56, roofD2 = q2(sp + 0.28);
          var nW2 = (sp >= 1.7 && !this.isFastMode) ? 3 : 2;
          var shutM2 = v > 0.62 ? shOliveM : (v > 0.30 ? shTerraM : shM);
          var wallMat2 = c.mat(fW[Math.floor(v * 4) % 4], { texRole: 'wall_renaissance' });
          var roofMat2 = c.mat(fR[Math.floor(v * 3) % 3], { flatShading: true, texRole: 'roof_terracotta' });
          // Stone plinth + ochre/sienna stucco body
          addBox(w, q2(fw + 0.10), 0.34, q2(sp + 0.08), plinthM2, 0, 0.06, 0);
          addBox(w, fw, fh, sp, wallMat2, 0, fh * 0.5, 0);
          // Corner stone quoins / vertical pilasters + corner cornice capitals
          for (var c2x = -1; c2x <= 1; c2x += 2) {
            for (var c2z = -1; c2z <= 1; c2z += 2) {
              addBox(w, 0.10, q2(fh + 0.02), 0.10, stoneCapM, c2x * fw * 0.5, fh * 0.5, c2z * sp * 0.5, false);
              addBox(w, 0.14, 0.10, 0.14, stoneCapM, c2x * fw * 0.5, fh - 0.06, c2z * sp * 0.5, false);
            }
          }
          // Stringcourse belt molding + classical cornice frieze under projecting eaves
          addBox(w, q2(fw + 0.10), 0.07, q2(sp + 0.08), stoneCapM, 0, fh * 0.50, 0, false);
          addBox(w, q2(fw + 0.14), 0.08, q2(sp + 0.12), stoneCapM, 0, fh - 0.04, 0, false);
          // Projecting terracotta roof eaves + timber rafter shadow line + ridge cap tile
          addGable(w, roofW2, roofH2, roofD2, roofMat2, 0, fh, 0);
          addBox(w, 0.08, 0.05, roofD2, timberM, -(fw * 0.5 + 0.11), fh - 0.01, 0, false);
          addBox(w, 0.08, 0.05, roofD2, timberM, (fw * 0.5 + 0.11), fh - 0.01, 0, false);
          addBox(w, 0.12, 0.08, q2(roofD2 + 0.02), terraCapM, 0, fh + roofH2, 0, false);
          // Warm attic pediment/gable detail + end facade windows on ±Z ends
          for (var gz2 = -1; gz2 <= 1; gz2 += 2) {
            var gFaceZ2 = gz2 * (roofD2 * 0.5 + 0.01);
            addBox(w, q2(fw + 0.16), 0.06, 0.06, stoneCapM, 0, fh + 0.02, gFaceZ2, false);
            addBox(w, 0.26, 0.22, 0.04, stoneCapM, 0, fh + 0.22, gFaceZ2, false);
            addBox(w, 0.16, 0.14, 0.05, c.windowGlowMat, 0, fh + 0.22, gFaceZ2 + gz2 * 0.008, false);
            var endZ2 = gz2 * (sp * 0.5 + 0.012);
            addBox(w, 0.32, 0.30, 0.04, shutM2, 0, fh * 0.68, endZ2, false);
            addBox(w, 0.18, 0.24, 0.05, c.windowGlowMat, 0, fh * 0.68, endZ2 + gz2 * 0.008, false);
            addBox(w, 0.32, 0.05, 0.08, stoneCapM, 0, fh * 0.68 - 0.16, endZ2 + gz2 * 0.018, false);
          }
          // Pitched roof dormer on taller Florentine townhouses
          if (fh >= 1.85) {
            for (var df2 = -1; df2 <= 1; df2 += 2) {
              addBox(w, 0.32, 0.28, 0.30, wallMat2, df2 * 0.28, fh + 0.22, 0, false);
              addGable(w, 0.36, 0.18, 0.38, roofMat2, df2 * 0.28, fh + 0.36, 0, Math.PI * 0.5, false);
              addBox(w, 0.04, 0.18, 0.16, c.windowGlowMat, df2 * 0.44, fh + 0.21, 0, false);
            }
          }
          // Brick chimney with terracotta pot
          addBox(w, 0.18, 0.38, 0.18, brickM, 0.20, fh + 0.44, -sp * 0.18, false);
          addBox(w, 0.24, 0.06, 0.24, stoneCapM, 0.20, fh + 0.64, -sp * 0.18, false);
          w.add(makeMesh(THREE, c.cyl(0.05, 0.06, 0.12, 6), terraPotM, 0.20, fh + 0.72, -sp * 0.18, 0, 0, 0, false));
          // ±X facade windows with olive/terracotta shutters, stone lintels & projecting sills
          for (var wi2 = 0; wi2 < nW2; wi2++) {
            var wz2 = ((wi2 + 0.5) / nW2 - 0.5) * sp * 0.70;
            var wy2 = fh * 0.68;
            for (var fs2 = -1; fs2 <= 1; fs2 += 2) {
              addBox(w, 0.04, 0.32, 0.09, shutM2, fs2 * 0.592, wy2, wz2 - 0.14, false);
              addBox(w, 0.04, 0.32, 0.09, shutM2, fs2 * 0.592, wy2, wz2 + 0.14, false);
              addBox(w, 0.04, 0.28, 0.16, c.windowGlowMat, fs2 * 0.596, wy2, wz2, false);
              addBox(w, 0.07, 0.05, 0.28, stoneCapM, fs2 * 0.60, wy2 + 0.17, wz2, false);
              addBox(w, 0.09, 0.05, 0.28, stoneCapM, fs2 * 0.605, wy2 - 0.16, wz2, false);
              if (fh >= 1.95) {
                var ly2 = fh * 0.34;
                addBox(w, 0.04, 0.28, 0.08, shutM2, fs2 * 0.592, ly2, wz2 - 0.13, false);
                addBox(w, 0.04, 0.28, 0.08, shutM2, fs2 * 0.592, ly2, wz2 + 0.13, false);
                addBox(w, 0.04, 0.24, 0.15, c.windowGlowMat, fs2 * 0.596, ly2, wz2, false);
                addBox(w, 0.08, 0.04, 0.26, stoneCapM, fs2 * 0.605, ly2 - 0.14, wz2, false);
              }
            }
          }
        }
      } else {
        // Era 3: Handcrafted 4-sided 3–4 story Paris Haussmann / Dresden limestone mansard block
        var pw = 1.28, ph = Math.round((2.36 + v * 0.60) * 10) / 10;
        var mansardH = 0.66;
        var nW3 = (sp >= 1.7 && !this.isFastMode) ? 3 : 2;
        var nD3 = sp >= 1.85 ? 2 : 1;
        // Stone plinth + cream-limestone main block
        addBox(w, q2(pw + 0.10), 0.40, q2(sp + 0.08), plinthM3, 0, 0.06, 0);
        addBox(w, pw, ph, sp, c.mat(pW[Math.floor(v * 4) % 4], { texRole: 'wall_haussmann' }), 0, ph * 0.5, 0);
        // Dressed stone corner pilasters
        for (var c3x = -1; c3x <= 1; c3x += 2) {
          for (var c3z = -1; c3z <= 1; c3z += 2) {
            addBox(w, 0.12, q2(ph + 0.02), 0.12, lgM, c3x * pw * 0.5, ph * 0.5, c3z * sp * 0.5, false);
          }
        }
        // Horizontal floor stringcourses + projecting top cornice
        addBox(w, q2(pw + 0.10), 0.06, q2(sp + 0.08), lgM, 0, ph * 0.33, 0, false);
        addBox(w, q2(pw + 0.10), 0.06, q2(sp + 0.08), lgM, 0, ph * 0.66, 0, false);
        addBox(w, q2(pw + 0.16), 0.08, q2(sp + 0.14), lgM, 0, ph - 0.03, 0, false);
        // Double-sloped slate mansard roof + zinc roof ridge trim
        addMansard(w, q2(pw + 0.16), mansardH, q2(sp + 0.16), mnM, 0, ph, 0);
        addBox(w, q2(pw * 0.68), 0.06, q2(sp * 0.68), zincM, 0, ph + mansardH + 0.01, 0, false);
        addBox(w, 0.06, 0.08, q2(sp * 0.66), zincM, 0, ph + mansardH + 0.06, 0, false);
        // Parisian twin terracotta chimney pots atop limestone stack
        addBox(w, 0.20, 0.36, 0.30, lgM, 0.22, ph + mansardH + 0.06, sp * 0.14, false);
        addBox(w, 0.24, 0.05, 0.34, lgM, 0.22, ph + mansardH + 0.26, sp * 0.14, false);
        w.add(makeMesh(THREE, c.cyl(0.04, 0.05, 0.14, 6), terraPotM, 0.22, ph + mansardH + 0.34, sp * 0.14 - 0.07, 0, 0, 0, false));
        w.add(makeMesh(THREE, c.cyl(0.04, 0.05, 0.14, 6), terraPotM, 0.22, ph + mansardH + 0.34, sp * 0.14 + 0.07, 0, 0, 0, false));
        // ±X facades: wrought-iron balconies, French windows with upper fanlight trim, and pitched mansard dormers
        for (var ps = -1; ps <= 1; ps += 2) {
          // Stone balcony ledges + wrought-iron railings on 2nd & 3rd floors
          addBox(w, 0.14, 0.05, q2(sp * 0.92), lgM, ps * 0.67, ph * 0.35, 0, false);
          addBox(w, 0.04, 0.14, q2(sp * 0.90), ironM, ps * 0.72, ph * 0.41, 0, false);
          addBox(w, 0.14, 0.05, q2(sp * 0.92), lgM, ps * 0.67, ph * 0.68, 0, false);
          addBox(w, 0.04, 0.14, q2(sp * 0.90), ironM, ps * 0.72, ph * 0.74, 0, false);
          for (var pj = 0; pj < nW3; pj++) {
            var pz = ((pj + 0.5) / nW3 - 0.5) * sp * 0.72;
            // 2nd floor French window + upper fanlight transom & lintel trim
            addBox(w, 0.04, 0.38, 0.18, c.windowGlowMat, ps * 0.655, ph * 0.49, pz, false);
            addBox(w, 0.05, 0.06, 0.18, ironM, ps * 0.66, ph * 0.49 + 0.21, pz, false);
            addBox(w, 0.07, 0.06, 0.26, lgM, ps * 0.665, ph * 0.49 + 0.26, pz, false);
            // 3rd floor French window + upper fanlight transom & lintel trim
            addBox(w, 0.04, 0.38, 0.18, c.windowGlowMat, ps * 0.655, ph * 0.81, pz, false);
            addBox(w, 0.05, 0.06, 0.18, ironM, ps * 0.66, ph * 0.81 + 0.21, pz, false);
            addBox(w, 0.07, 0.06, 0.26, lgM, ps * 0.665, ph * 0.81 + 0.26, pz, false);
          }
          // Pitched mansard dormer windows on both ±X slopes
          for (var di3 = 0; di3 < nD3; di3++) {
            var dz3 = nD3 === 1 ? 0 : (((di3 + 0.5) / nD3 - 0.5) * sp * 0.58);
            addBox(w, 0.24, 0.32, 0.28, lgM, ps * 0.58, ph + 0.25, dz3, false);
            addGable(w, 0.32, 0.16, 0.30, mnM, ps * 0.58, ph + 0.41, dz3, Math.PI * 0.5, false);
            addBox(w, 0.04, 0.20, 0.16, c.windowGlowMat, ps * 0.70, ph + 0.24, dz3, false);
          }
        }
        // ±Z end facades: French windows + lintel trim + Juliet iron rail so all 4 sides shine
        for (var gz3 = -1; gz3 <= 1; gz3 += 2) {
          var endZ3 = gz3 * (sp * 0.5 + 0.015);
          addBox(w, 0.18, 0.36, 0.04, c.windowGlowMat, 0, ph * 0.50, endZ3, false);
          addBox(w, 0.26, 0.06, 0.06, lgM, 0, ph * 0.50 + 0.22, endZ3 + gz3 * 0.01, false);
          addBox(w, 0.30, 0.12, 0.04, ironM, 0, ph * 0.41, endZ3 + gz3 * 0.03, false);
          addBox(w, 0.18, 0.36, 0.04, c.windowGlowMat, 0, ph * 0.81, endZ3, false);
          addBox(w, 0.26, 0.06, 0.06, lgM, 0, ph * 0.81 + 0.22, endZ3 + gz3 * 0.01, false);
          addBox(w, 0.30, 0.12, 0.04, ironM, 0, ph * 0.73, endZ3 + gz3 * 0.03, false);
        }
      }
      grp.add(w);
    }
  };

  // -------------------------------------------------------------------------
  // Organic Territory Boundary Ring
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupTerritoryRing = function () {
    var THREE = this.THREE;
    var segs = 96;
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((segs + 1) * 3), 3));
    var mat = new THREE.LineDashedMaterial({
      color: 0xfef3c7,
      dashSize: 0.75,
      gapSize: 0.48,
      transparent: true,
      opacity: 0.42
    });
    this.territoryLine = new THREE.Line(geo, mat);
    this.scene.add(this.territoryLine);

    // Subtle sunlit gold ribbon band shown only during build mode for clear daylight contrast
    var bandVerts = new Float32Array((segs + 1) * 2 * 3);
    var bandIdx = new Uint16Array(segs * 6);
    for (var i = 0; i < segs; i++) {
      var a = i * 2;
      var b = a + 1;
      var c = a + 2;
      var d = a + 3;
      var o = i * 6;
      bandIdx[o] = a;
      bandIdx[o + 1] = b;
      bandIdx[o + 2] = c;
      bandIdx[o + 3] = b;
      bandIdx[o + 4] = d;
      bandIdx[o + 5] = c;
    }
    var bandGeo = new THREE.BufferGeometry();
    bandGeo.setAttribute('position', new THREE.BufferAttribute(bandVerts, 3));
    bandGeo.setIndex(new THREE.BufferAttribute(bandIdx, 1));
    var bandMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.territoryBandMesh = new THREE.Mesh(bandGeo, bandMat);
    this.territoryBandMesh.castShadow = false;
    this.territoryBandMesh.receiveShadow = false;
    this.territoryBandMesh.visible = false;
    this.scene.add(this.territoryBandMesh);

    this._updateTerritoryRing(this.territoryRadius);
    this._updateTerritoryRingHighlight();
  };

  FoundationRendererV6.prototype._updateTerritoryRing = function (radius) {
    var pos = this.territoryLine.geometry.attributes.position;
    var segs = pos.count - 1;
    var bandPos = this.territoryBandMesh ? this.territoryBandMesh.geometry.attributes.position : null;
    var innerR = Math.max(0.5, radius - 0.14);
    var outerR = radius + 0.14;
    for (var i = 0; i <= segs; i++) {
      var a = (i / segs) * Math.PI * 2;
      var cs = Math.cos(a);
      var sn = Math.sin(a);
      var x = cs * radius;
      var z = sn * radius;
      var baseY = Math.max(getTerrainHeight(x, z), -0.05) + 0.12;
      pos.setXYZ(i, x, baseY, z);
      if (bandPos) {
        var ix = cs * innerR, iz = sn * innerR;
        var ox = cs * outerR, oz = sn * outerR;
        var iy = Math.max(getTerrainHeight(ix, iz), -0.05) + 0.18;
        var oy = Math.max(getTerrainHeight(ox, oz), -0.05) + 0.18;
        bandPos.setXYZ(i * 2, ix, iy, iz);
        bandPos.setXYZ(i * 2 + 1, ox, oy, oz);
      }
    }
    pos.needsUpdate = true;
    this.territoryLine.computeLineDistances();
    if (bandPos) {
      bandPos.needsUpdate = true;
      this.territoryBandMesh.geometry.computeBoundingSphere();
    }
  };

  FoundationRendererV6.prototype._updateTerritoryRingHighlight = function () {
    if (!this.territoryLine || !this.territoryLine.material) return;
    var inBuild = !!this.buildMode;
    this.territoryLine.material.color.setHex(inBuild ? 0xfacc15 : 0xfef3c7);
    this.territoryLine.material.opacity = inBuild ? 0.94 : 0.42;
    this.territoryLine.material.needsUpdate = true;
    this.territoryLine.position.y = inBuild ? 0.08 : 0.0;
    if (this.territoryBandMesh) {
      this.territoryBandMesh.visible = inBuild;
    }
  };

  // -------------------------------------------------------------------------
  // Stylized Foundation Forest (~300 trees across 110x110 rolling hills) & Nature Props
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupForestAndProps = function () {
    var THREE = this.THREE;
    var cache = this.cache;
    var rand = mulberry32(42074);

    // Off-scene container reference (individual trees are kept off-scene and baked into _forestBatchGroup)
    this.forestGroup = new THREE.Group();
    this._forestBatchGroup = new THREE.Group();
    this._forestBatchGroup.matrixAutoUpdate = false;
    this._forestBatchGroup.updateMatrix();
    this.scene.add(this._forestBatchGroup);
    this._forestBatchGeos = [];

    this._regrowTreeGroup = new THREE.Group();
    this.scene.add(this._regrowTreeGroup);
    this._regrowingTrees = [];

    this._propsBatchGroup = new THREE.Group();
    this._propsBatchGroup.matrixAutoUpdate = false;
    this._propsBatchGroup.updateMatrix();
    this.scene.add(this._propsBatchGroup);
    this._propsBatchGeos = [];

    var trunkMat = cache.mat(0x69472c, { flatShading: true, noTex: true });
    var pineTierMats = [
      cache.mat(0x2b522e, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x3a693b, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x4d7e4a, { flatShading: true, noTex: true, fxKind: 'foliage' })
    ];
    var oakTierMats = [
      cache.mat(0x46763f, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x568a4b, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x679c56, { flatShading: true, noTex: true, fxKind: 'foliage' })
    ];
    var cypressTierMats = [
      cache.mat(0x284724, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x32582c, { flatShading: true, noTex: true, fxKind: 'foliage' }),
      cache.mat(0x3d6834, { flatShading: true, noTex: true, fxKind: 'foliage' })
    ];
    var cypressSpecs = [
      { r1: 0.36, h1: 1.18, y1: 0.90, r2: 0.27, h2: 1.06, y2: 1.56, r3: 0.16, h3: 0.86, y3: 2.10 },
      { r1: 0.40, h1: 1.36, y1: 1.02, r2: 0.30, h2: 1.22, y2: 1.76, r3: 0.18, h3: 0.98, y3: 2.38 },
      { r1: 0.43, h1: 1.54, y1: 1.12, r2: 0.32, h2: 1.38, y2: 1.98, r3: 0.20, h3: 1.10, y3: 2.68 }
    ];
    var maxTrees = this.ultraLite ? 64 : (this.isFastMode ? 110 : 300);
    var maxRocks = this.ultraLite ? 18 : (this.isFastMode ? 36 : 80);
    var maxBushes = this.ultraLite ? 14 : (this.isFastMode ? 24 : 64);
    var oakDetail = this.isFastMode ? 0 : 1;
    var pineSegs = this.isFastMode ? 6 : 7;

    var attempts = 0;
    while (this.trees.length < maxTrees && attempts < 3600) {
      attempts++;
      var x = (rand() - 0.5) * 102;
      var z = (rand() - 0.5) * 102;
      var r = Math.sqrt(x * x + z * z);
      if (r < 7.6 || r > 51.5) continue;
      if (Math.abs(x - getRiverCenter(z)) < 4.5) continue;

      var tooClose = false;
      for (var k = 0; k < this.trees.length; k++) {
        var dx = this.trees[k].x - x;
        var dz = this.trees[k].z - z;
        if (dx * dx + dz * dz < 3.6) { tooClose = true; break; }
      }
      if (tooClose) continue;

      var y = getTerrainHeight(x, z);
      var scale = 0.78 + rand() * 0.65;
      var kind = rand();
      var tg = new THREE.Group();
      tg.position.set(x, y - 0.06, z);
      tg.rotation.y = rand() * Math.PI * 2;

      var foliageMeshes = [];
      var treeType = 'oak';
      var colorSeed = rand();

      if (kind < 0.30) {
        // Sculpted Mediterranean / Alpine Pine: tapered bark trunk + 3 flared overlapping foliage tiers
        treeType = 'pine';
        tg.add(makeMesh(THREE, cache.cyl(0.09, 0.18, 0.80, 6), trunkMat, 0, 0.38, 0));
        tg.add(makeMesh(THREE, cache.cyl(0.15, 0.24, 0.18, 6), trunkMat, 0, 0.09, 0));
        var c1 = makeMesh(THREE, cache.cone(0.84, 1.06, pineSegs), pineTierMats[0], 0, 0.98, 0);
        var c2 = makeMesh(THREE, cache.cone(0.64, 0.96, pineSegs), pineTierMats[1], 0, 1.56, 0, 0, 0.45, 0);
        var c3 = makeMesh(THREE, cache.cone(0.42, 0.78, pineSegs), pineTierMats[2], 0, 2.12, 0, 0, 0.9, 0);
        tg.add(c1); tg.add(c2); tg.add(c3);
        foliageMeshes.push(c1, c2, c3);
      } else if (kind < 0.74) {
        // Sculpted European Oak / Plane Tree: tapered trunk + root flare + 3-cluster organic canopy
        treeType = 'oak';
        tg.add(makeMesh(THREE, cache.cyl(0.11, 0.20, 0.96, 6), trunkMat, 0, 0.48, 0));
        tg.add(makeMesh(THREE, cache.cyl(0.18, 0.30, 0.24, 6), trunkMat, 0, 0.12, 0));
        var o1 = makeMesh(THREE, cache.ico(0.72, 0), oakTierMats[0], 0, 1.24, 0);
        o1.scale.set(1.20, 0.72, 1.14);
        var o2 = makeMesh(THREE, cache.ico(0.68, oakDetail), oakTierMats[1], -0.14, 1.64, -0.08);
        o2.scale.set(1.04, 0.94, 1.00);
        var o3 = makeMesh(THREE, cache.ico(0.50, 0), oakTierMats[2], 0.44, 1.52, 0.24);
        o3.scale.set(1.06, 0.88, 1.02);
        tg.add(o1); tg.add(o2); tg.add(o3);
        foliageMeshes.push(o1, o2, o3);
      } else {
        // Sculpted Slender Mediterranean Cypress: layered 3-tier dark-olive spire tapering to a fine tip
        treeType = 'cypress';
        scale = 0.96 + rand() * 0.10;
        var cs = cypressSpecs[Math.floor(rand() * cypressSpecs.length)];
        tg.add(makeMesh(THREE, cache.cyl(0.06, 0.11, 0.54, 6), trunkMat, 0, 0.26, 0));
        var cy1 = makeMesh(THREE, cache.cone(cs.r1, cs.h1, pineSegs), cypressTierMats[0], 0, cs.y1, 0);
        var cy2 = makeMesh(THREE, cache.cone(cs.r2, cs.h2, pineSegs), cypressTierMats[1], 0, cs.y2, 0, 0, 0.5, 0);
        var cy3 = makeMesh(THREE, cache.cone(cs.r3, cs.h3, pineSegs), cypressTierMats[2], 0, cs.y3, 0, 0, 1.0, 0);
        tg.add(cy1); tg.add(cy2); tg.add(cy3);
        foliageMeshes.push(cy1, cy2, cy3);
      }
      tg.scale.setScalar(scale);

      this.trees.push({
        group: tg,
        foliageMeshes: foliageMeshes,
        treeType: treeType,
        colorSeed: colorSeed,
        baseScale: scale,
        regrowProg: 1,
        x: x,
        z: z,
        r: r,
        cleared: false,
        inRegrowScene: false,
        thinSeed: rand(),
        swayPhase: rand() * Math.PI * 2
      });
    }

    var rockMat = cache.mat(0x969285, { flatShading: true });
    var bushMat = cache.mat(0x497d3b, { flatShading: true, fxKind: 'foliage' });
    var berryMat = cache.mat(0xd44646);

    var propsTempGroup = new THREE.Group();
    for (var b = 0; b < maxRocks; b++) {
      var rx = (rand() - 0.5) * 96;
      var rz = (rand() - 0.5) * 96;
      if (Math.sqrt(rx * rx + rz * rz) < 6.5 || Math.abs(rx - getRiverCenter(rz)) < 3.8) continue;
      var rock = makeMesh(THREE, cache.dodeca(0.32 + rand() * 0.36, 0), rockMat, rx, getTerrainHeight(rx, rz) + 0.05, rz, rand(), rand(), rand());
      rock.scale.set(1.15, 0.62, 0.95);
      propsTempGroup.add(rock);
    }

    for (var f = 0; f < maxBushes; f++) {
      var bx = (rand() - 0.5) * 90;
      var bz = (rand() - 0.5) * 90;
      if (Math.sqrt(bx * bx + bz * bz) < 5.5 || Math.abs(bx - getRiverCenter(bz)) < 4.1) continue;
      var bg = new THREE.Group();
      bg.position.set(bx, getTerrainHeight(bx, bz) + 0.12, bz);
      bg.add(makeMesh(THREE, cache.ico(0.28 + rand() * 0.15, 0), bushMat, 0, 0, 0, 0, 0, 0, false));
      if (rand() > 0.4) {
        bg.add(makeMesh(THREE, cache.sphere(0.06, 5, 4), berryMat, 0.16, 0.14, 0.14, 0, 0, 0, false));
        bg.add(makeMesh(THREE, cache.sphere(0.06, 5, 4), berryMat, -0.14, 0.12, 0.15, 0, 0, 0, false));
      }
      propsTempGroup.add(bg);
    }

    var propItems = [];
    collectMeshItemsFromGroup(propsTempGroup, propItems);
    var propsBatch = buildMergedBatches(THREE, propItems, { cache: cache });
    for (var pmIdx = 0; pmIdx < propsBatch.meshes.length; pmIdx++) {
      this._propsBatchGroup.add(propsBatch.meshes[pmIdx]);
    }
    this._propsBatchGeos = propsBatch.geometries;

    this._rebuildForestBatch();
  };

  FoundationRendererV6.prototype._rebuildForestBatch = function () {
    disposeBatch(this._forestBatchGroup, this._forestBatchGeos);
    var items = [];
    for (var i = 0; i < this.trees.length; i++) {
      var tree = this.trees[i];
      if (!tree || tree.cleared || tree.regrowProg < 1) continue;
      tree.group.visible = true;
      tree.group.scale.setScalar(tree.baseScale || 1);
      tree.group.rotation.z = 0;
      collectMeshItemsFromGroup(tree.group, items);
    }
    var batch = buildMergedBatches(this.THREE, items, { cache: this.cache });
    for (var m = 0; m < batch.meshes.length; m++) {
      this._forestBatchGroup.add(batch.meshes[m]);
    }
    this._forestBatchGeos = batch.geometries;
    this._shadowDirty = true;
  };

  FoundationRendererV6.prototype._syncForestClearing = function (buildings, animate) {
    var rad = this.territoryRadius, roads = this.roadTiles, plazaTrees = 0;
    var changedAny = false;
    var forestDirty = false;
    for (var i = 0; i < this.trees.length; i++) {
      var tree = this.trees[i];
      var shouldClear = tree.r < rad - 1.1 && tree.thinSeed < 0.58;
      var blockHit = false, minBD2 = 999, onRoad = false, nearPlaza = false;
      if (buildings) {
        for (var j = 0; j < buildings.length; j++) {
          var b = buildings[j], bRad = b.radius || lookupBuildingRadius(b.type || b.buildingId || b.id);
          var dx = tree.x - b.x, dz = tree.z - b.z, d2 = dx * dx + dz * dz;
          if (d2 < minBD2) minBD2 = d2;
          if (d2 < (bRad + 1.35) * (bRad + 1.35)) shouldClear = true;
          if (d2 < (bRad + 0.65) * (bRad + 0.65)) { blockHit = true; break; }
        }
      }
      if (!blockHit && roads && roads.length > 0) {
        for (var ri = 0; ri < roads.length; ri++) {
          var rt = roads[ri], rClear = (rt.width || 1.65) * 0.5 + 0.95;
          var rdx = tree.x - rt.x, rdz = tree.z - rt.z, rd2 = rdx * rdx + rdz * rdz;
          if (rd2 < rClear * rClear) { onRoad = true; shouldClear = true; break; }
          if ((rt.kind === 'plaza' || (rt.width || 0) >= 1.9) && rd2 < (rClear + 2.1) * (rClear + 2.1)) nearPlaza = true;
        }
      }
      if (!blockHit && !onRoad && nearPlaza && minBD2 > 4.84 && plazaTrees < 5) { shouldClear = false; plazaTrees++; }
      if (shouldClear && !tree.cleared) {
        var wasInBatch = tree.regrowProg >= 1;
        tree.cleared = true;
        tree.regrowProg = 0;
        tree.group.visible = false;
        if (tree.inRegrowScene) {
          this._regrowTreeGroup.remove(tree.group);
          tree.inRegrowScene = false;
          var rIdx = this._regrowingTrees.indexOf(tree);
          if (rIdx !== -1) this._regrowingTrees.splice(rIdx, 1);
        }
        if (animate) this.spawnBurst(tree.x, tree.z, '#6bc44e');
        if (wasInBatch) forestDirty = true;
        changedAny = true;
      } else if (!shouldClear && tree.cleared) {
        tree.cleared = false;
        tree.group.visible = true;
        var baseSc = tree.baseScale || 1;
        if (animate) {
          tree.regrowProg = 0.08;
          tree.group.scale.setScalar(baseSc * 0.08);
          if (!tree.inRegrowScene) {
            this._regrowTreeGroup.add(tree.group);
            tree.inRegrowScene = true;
            this._regrowingTrees.push(tree);
          }
        } else {
          tree.regrowProg = 1;
          tree.group.scale.setScalar(baseSc);
          if (tree.inRegrowScene) {
            this._regrowTreeGroup.remove(tree.group);
            tree.inRegrowScene = false;
            var rIdx2 = this._regrowingTrees.indexOf(tree);
            if (rIdx2 !== -1) this._regrowingTrees.splice(rIdx2, 1);
          }
          forestDirty = true;
        }
        changedAny = true;
      }
    }
    if (forestDirty) {
      this._rebuildForestBatch();
    } else if (changedAny) {
      this._shadowDirty = true;
    }
  };

  // -------------------------------------------------------------------------
  // Placement Ring + Ghost Preview & Selection Halo
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._setupPlacementGhostAndSelection = function () {
    var THREE = this.THREE;

    this.ghostGroup = new THREE.Group();
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);

    this.ghostRingMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.ghostRing = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.65, 32), this.ghostRingMat);
    this.ghostRing.rotation.x = -Math.PI / 2;
    this.ghostRing.position.y = 0.1;
    this.ghostGroup.add(this.ghostRing);

    this.ghostModelContainer = new THREE.Group();
    this.ghostGroup.add(this.ghostModelContainer);

    this.selectionHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.selectionHalo = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.88, 36), this.selectionHaloMat);
    this.selectionHalo.rotation.x = -Math.PI / 2;
    this.selectionHalo.visible = false;
    this.scene.add(this.selectionHalo);
  };

  FoundationRendererV6.prototype._rebuildGhostModel = function (buildingId, isLandmark) {
    var THREE = this.THREE;
    disposeBatch(this.ghostModelContainer, this._ghostBatchGeos);
    if (this._ghostPreviewMat) {
      this._ghostPreviewMat.dispose();
      this._ghostPreviewMat = null;
    }

    if (this._roadEraseMode) {
      this.ghostRing.geometry.dispose();
      this.ghostRing.geometry = new THREE.RingGeometry(1.15, 1.48, 32);
      this.ghostRingMat.color.setHex(0xd9483b);
      this.ghostRingMat.opacity = 0.62;

      var eraserMat = new THREE.MeshBasicMaterial({
        color: 0xd9483b,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      var eg = new THREE.Group();
      var disc = makeMesh(THREE, this.cache.cyl(1.15, 1.15, 0.05, 28), eraserMat, 0, 0.08, 0, 0, 0, 0, false);
      disc.receiveShadow = false;
      eg.add(disc);
      var crossA = makeMesh(THREE, this.cache.box(1.1, 0.035, 0.14), this.ghostRingMat, 0, 0.115, 0, 0, Math.PI / 4, 0, false);
      crossA.receiveShadow = false;
      eg.add(crossA);
      var crossB = makeMesh(THREE, this.cache.box(1.1, 0.035, 0.14), this.ghostRingMat, 0, 0.115, 0, 0, -Math.PI / 4, 0, false);
      crossB.receiveShadow = false;
      eg.add(crossB);
      this._ghostPreviewMat = eraserMat;
      this.ghostModelContainer.add(eg);
      return;
    }

    if (this._roadStyleMode) {
      var cfg = ROAD_STYLES[this._roadStyleMode] || ROAD_STYLES.cobble;
      var rw = cfg.w;
      var rl = cfg.l;
      var halfBody = Math.max(0.1, (rl - rw) * 0.5);
      var rRad = rw * 0.5;
      this.ghostRing.geometry.dispose();
      this.ghostRing.geometry = new THREE.RingGeometry(rRad * 0.92, rRad * 1.16, 28);
      this.ghostRingMat.opacity = 0.62;

      var roadGhostMat = new THREE.MeshLambertMaterial({
        color: 0x4ade80,
        emissive: 0x16a34a,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.68,
        depthWrite: false
      });
      roadGhostMat.vertexColors = false;
      var rg = new THREE.Group();
      rg.add(makeMesh(THREE, this.cache.box(rw, 0.08, halfBody * 2), roadGhostMat, 0, 0.08, 0, 0, 0, 0, false));
      rg.add(makeMesh(THREE, this.cache.cyl(rRad, rRad, 0.08, 16), roadGhostMat, 0, 0.08, -halfBody, 0, 0, 0, false));
      rg.add(makeMesh(THREE, this.cache.cyl(rRad, rRad, 0.08, 16), roadGhostMat, 0, 0.08, halfBody, 0, 0, 0, false));
      this._ghostPreviewMat = roadGhostMat;
      this.ghostModelContainer.add(rg);
      return;
    }

    var cleanId = normalizeBuildId(buildingId);
    if (!cleanId) return;

    var rad = lookupBuildingRadius(cleanId);
    this.ghostRing.geometry.dispose();
    this.ghostRing.geometry = new THREE.RingGeometry(rad * 0.85, rad * 1.06, 32);
    this.ghostRingMat.opacity = 0.72;

    var ghostLevel = (isLandmark || (buildingId && String(buildingId).indexOf('landmark:') === 0) || isLandmarkId(cleanId)) ? 3 : 1;
    var preview = buildBuildingModel(THREE, this.cache, this.helpers, cleanId, this.currentEra, ghostLevel, 1);
    var ghostMat = new THREE.MeshLambertMaterial({
      color: 0x4ade80,
      emissive: 0x16a34a,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.56,
      depthWrite: false
    });
    ghostMat.vertexColors = false;
    preview.updateMatrixWorld(true);
    var ghostItems = [];
    var uncachedGhostGeos = [];
    var seenUncached = typeof Set === 'function' ? new Set() : null;
    var selfCache = this.cache;
    preview.traverse(function (child) {
      if (child.isMesh && child.geometry) {
        if (child.visible !== false) {
          ghostItems.push({
            geometry: child.geometry,
            material: ghostMat,
            matrixWorld: child.matrixWorld,
            castShadow: false,
            receiveShadow: false
          });
        }
        if (!selfCache.ownsGeometry(child.geometry)) {
          if (!seenUncached || !seenUncached.has(child.geometry)) {
            if (seenUncached) seenUncached.add(child.geometry);
            uncachedGhostGeos.push(child.geometry);
          }
        }
      }
    });
    var ghostBatch = buildMergedBatches(THREE, ghostItems, { receiveShadow: false });
    for (var gi = 0; gi < uncachedGhostGeos.length; gi++) {
      if (typeof uncachedGhostGeos[gi].dispose === 'function') uncachedGhostGeos[gi].dispose();
    }
    var disposedMats = typeof Set === 'function' ? new Set() : null;
    for (var gm = 0; gm < ghostBatch.meshes.length; gm++) {
      var gMesh = ghostBatch.meshes[gm];
      if (gMesh.geometry && gMesh.geometry.attributes && gMesh.geometry.attributes.color) {
        gMesh.geometry.deleteAttribute('color');
      }
      if (gMesh.material && gMesh.material !== ghostMat) {
        if (!disposedMats || !disposedMats.has(gMesh.material)) {
          if (disposedMats) disposedMats.add(gMesh.material);
          if (typeof gMesh.material.dispose === 'function') gMesh.material.dispose();
        }
      }
      gMesh.material = ghostMat;
      gMesh.castShadow = false;
      gMesh.receiveShadow = false;
      this.ghostModelContainer.add(gMesh);
    }
    this._ghostBatchGeos = ghostBatch.geometries;
    this._ghostPreviewMat = ghostMat;
  };

  FoundationRendererV6.prototype._emitGhostValidate = function (visible, valid, reason, force) {
    var cb = typeof this.onGhostValidate === 'function'
      ? this.onGhostValidate
      : (this.callbacks && typeof this.callbacks.onGhostValidate === 'function' ? this.callbacks.onGhostValidate : null);
    if (!cb) return;
    if (!visible) {
      if (!force && this._lastGhostVisible === false) return;
      this._lastGhostVisible = false;
      this._lastGhostSig = '';
      cb({ visible: false, valid: true, reason: null });
      return;
    }
    var cx = this._lastPointerClientX || 0;
    var cy = this._lastPointerClientY || 0;
    var isErase = !!this._roadEraseMode;
    var isPaint = !!this._roadStyleMode;
    var sig = (valid ? '1' : '0') + '|' + (reason || '') + '|' + Math.round(cx) + '|' + Math.round(cy) + '|' + (isErase ? 1 : 0) + '|' + (isPaint ? 1 : 0);
    if (!force && this._lastGhostVisible === true && this._lastGhostSig === sig) return;
    this._lastGhostVisible = true;
    this._lastGhostSig = sig;
    cb({
      visible: true,
      valid: !!valid,
      reason: reason || null,
      clientX: cx,
      clientY: cy,
      isRoadErase: isErase,
      isRoadPaint: isPaint
    });
  };

  FoundationRendererV6.prototype._validatePlacement = function (x, z, buildingId) {
    if (!isFinite(x) || !isFinite(z)) {
      return { valid: false, reason: '건설할 수 없는 위치예요' };
    }
    if (this._roadEraseMode) {
      var overWater = isWaterAt(x, z);
      var nearRemovable = false;
      var nearBridge = false;
      for (var ei = 0; ei < this.roadTiles.length; ei++) {
        var ert = this.roadTiles[ei];
        if (!ert) continue;
        var eHitR = Math.max(1.65, (ert.width || 1.65) * 0.85);
        if (Math.hypot(x - ert.x, z - ert.z) <= eHitR) {
          if (ert.bridge || isWaterAt(ert.x, ert.z)) {
            nearBridge = true;
          } else {
            nearRemovable = true;
            break;
          }
        }
      }
      if (overWater || (nearBridge && !nearRemovable)) {
        return { valid: false, reason: '강·다리는 지울 수 없어요' };
      }
      if (nearRemovable) {
        return { valid: true, reason: null };
      }
      return { valid: false, reason: '지울 수 있는 일반 도로 위를 클릭해 주세요' };
    }

    if (this._roadStyleMode) {
      if (Math.hypot(x, z) > this.territoryRadius) {
        return { valid: false, reason: '영토 경계 안쪽에만 도로를 놓을 수 있어요' };
      }
      if (isWaterAt(x, z)) {
        return { valid: false, reason: '강 위에는 도로를 놓을 수 없어요' };
      }
      var rCfg = ROAD_STYLES[this._roadStyleMode] || ROAD_STYLES.cobble;
      var bestDist = 3.5;
      var bestAng = 0;
      for (var nri = 0; nri < this.roadTiles.length; nri++) {
        var nrt = this.roadTiles[nri];
        if (!nrt) continue;
        var nd = Math.hypot(x - nrt.x, z - nrt.z);
        if (nd < bestDist) {
          bestDist = nd;
          bestAng = nd < 0.3 ? (nrt.angle || 0) : Math.atan2(x - nrt.x, z - nrt.z);
        }
      }
      var candTile = { x: x, z: z, angle: bestAng, width: rCfg.w, length: rCfg.l };
      for (var ri = 0; ri < this.lastStateBuildings.length; ri++) {
        var rb = this.lastStateBuildings[ri];
        if (!rb) continue;
        var rbId = normalizeBuildId(rb.type || rb.buildingId || rb.id);
        var rbRad = rb.radius || lookupBuildingRadius(rbId);
        var rbFront = URBAN_ROW_BUILDINGS[rbId] ? (rbRad * 0.78 + 0.15) : rbRad;
        if (roadCapsuleDistance(rb.x, rb.z, candTile) < rbFront) {
          return { valid: false, reason: '건물 위에는 도로를 놓을 수 없어요' };
        }
      }
      return { valid: true, reason: null };
    }

    var cleanId = normalizeBuildId(buildingId);
    var newRad = lookupBuildingRadius(cleanId);
    var riverside = isRiversideBuilding(cleanId);
    var checkX = x;
    var checkZ = z;

    if (riverside) {
      var rx = getRiverCenter(z);
      if (Math.abs(x - rx) > 5.8) {
        return { valid: false, reason: '강변 가까이(강둑)에 배치해 주세요' };
      }
      var side = x < rx ? -1 : 1;
      checkX = rx + side * 3.6;
      if (Math.hypot(checkX, checkZ) > this.territoryRadius + 1.2) {
        return { valid: false, reason: '영토 경계 안쪽에만 건설할 수 있어요' };
      }
    } else {
      if (Math.hypot(x, z) + newRad * 0.85 > this.territoryRadius) {
        return { valid: false, reason: '영토 경계 안쪽에만 건설할 수 있어요' };
      }
      if (isWaterAt(x, z) || Math.abs(x - getRiverCenter(z)) < RIVER_HALF_WIDTH + newRad * 1.08) {
        return { valid: false, reason: '강물 위에는 건설할 수 없어요' };
      }
    }

    var isRow = !!URBAN_ROW_BUILDINGS[cleanId];
    var isPastoral = !!(RURAL_BUILDINGS[cleanId] || PASTORAL_EXTRA_BUILDINGS[cleanId]);
    for (var i = 0; i < this.lastStateBuildings.length; i++) {
      var b = this.lastStateBuildings[i];
      if (!b) continue;
      var bId = normalizeBuildId(b.type || b.buildingId || b.id);
      var bRad = b.radius || lookupBuildingRadius(bId);
      var sum = bRad + newRad;
      var clearance = (isPastoral || RURAL_BUILDINGS[bId] || PASTORAL_EXTRA_BUILDINGS[bId]) ? 0.55 : 0.35;
      var minDist = (isRow && URBAN_ROW_BUILDINGS[bId]) ? (sum * 0.78) : (sum + clearance);
      var dx = b.x - checkX;
      var dz = b.z - checkZ;
      if (dx * dx + dz * dz < minDist * minDist) {
        return { valid: false, reason: '다른 건물과 너무 가까워요' };
      }
    }

    if (!riverside && this.roadTiles && this.roadTiles.length > 0) {
      var reqRoadClear = isRow ? Math.max(newRad * 0.85, newRad * 0.78 + 0.15) : newRad;
      for (var ti = 0; ti < this.roadTiles.length; ti++) {
        var tile = this.roadTiles[ti];
        if (!tile || typeof tile.x !== 'number' || typeof tile.z !== 'number') continue;
        if (roadCapsuleDistance(checkX, checkZ, tile) < reqRoadClear) {
          return { valid: false, reason: '도로를 가리는 위치에는 건설할 수 없어요' };
        }
      }
    }

    return { valid: true, reason: null };
  };

  FoundationRendererV6.prototype._isPlacementValid = function (x, z, buildingId) {
    return this._validatePlacement(x, z, buildingId).valid;
  };

  // -------------------------------------------------------------------------
  // Public API: State Diffing (Buildings + Villagers + Ships + Era + Territory)
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype.setState = function (state) {
    if (this.destroyed || !state) return;

    var prevRadius = this.territoryRadius;
    var eraChanged = !!(state.era && state.era !== this.currentEra);

    if (eraChanged) {
      this.currentEra = state.era;
      this.cache.currentEra = this.currentEra;
      this._rebuildBridge(this.currentEra);
      if (this.buildMode) this._rebuildGhostModel(this.buildMode, this._buildModeIsLandmark);
    }

    var nextSeason = state.activeSeason || 'spring';
    if (!SEASON_FOLIAGE_PALETTES[nextSeason]) nextSeason = 'spring';
    var seasonChanged = nextSeason !== this.currentSeason;
    if (seasonChanged) {
      this._applySeasonVisuals(nextSeason);
    }
    this.festivalActive = !!state.festivalActive;

    if (state.territoryStage !== undefined) {
      this.currentTerritoryStage = state.territoryStage;
    }

    if (typeof state.territoryRadius === 'number' && state.territoryRadius !== this.territoryRadius) {
      this.territoryRadius = state.territoryRadius;
      if (this.territoryRadius > prevRadius) {
        var idealDist = 14 + this.territoryRadius * 0.92;
        if (this.camSpherical.targetRadius < idealDist) {
          this.camSpherical.targetRadius = clamp(idealDist, 10, 78);
        }
      }
    }

    if (!this.initialPathsApplied && Array.isArray(state.initialPaths) && state.initialPaths.length > 0) {
      this.initialPathsApplied = true;
      for (var p = 0; p < state.initialPaths.length; p++) {
        var ps = state.initialPaths[p];
        this.stampPath(ps.x, ps.z, ps.strength !== undefined ? ps.strength : 0.7);
      }
    }

    var buildings = Array.isArray(state.buildings) ? state.buildings : this.lastStateBuildings;
    var bLen = buildings.length, doneCnt = 0, levelSum = 0, portCount = 0, bHash = 2166136261;
    for (var bi = 0; bi < bLen; bi++) {
      var bItem = buildings[bi];
      if (!bItem) continue;
      if (bItem.buildProgress === undefined || bItem.buildProgress >= 0.99) doneCnt++;
      var bLvl = bItem.level !== undefined ? bItem.level : 1;
      levelSum += bLvl;
      var bType = bItem.type || bItem.buildingId || bItem.id || '';
      if (isRiversideBuilding(bType)) portCount++;
      var bUidVal = bItem.uid !== undefined ? bItem.uid : (bItem.id !== undefined ? bItem.id : bi);
      if (typeof bUidVal === 'number') {
        bHash = Math.imul(bHash ^ bUidVal, 16777619);
      } else {
        var bUidStr = String(bUidVal);
        for (var ci = 0; ci < bUidStr.length; ci++) {
          bHash = Math.imul(bHash ^ bUidStr.charCodeAt(ci), 16777619);
        }
      }
      for (var ti = 0; ti < bType.length; ti++) {
        bHash = Math.imul(bHash ^ bType.charCodeAt(ti), 16777619);
      }
      bHash = Math.imul(bHash ^ bLvl, 16777619);
      bHash = Math.imul(bHash ^ (Math.round((bItem.x || 0) * 10) + 10000), 16777619);
      bHash = Math.imul(bHash ^ (Math.round((bItem.z || 0) * 10) + 10000), 16777619);
    }
    var firstB = bLen > 0 ? buildings[0] : null;
    var lastB = bLen > 0 ? buildings[bLen - 1] : null;
    var firstUid = firstB ? (firstB.uid !== undefined ? firstB.uid : (firstB.id || '')) : '';
    var lastUid = lastB ? (lastB.uid !== undefined ? lastB.uid : (lastB.id || '')) : '';
    var bVer = state.buildingVersion !== undefined ? ('v' + state.buildingVersion + ':') : '';
    var bSig = bVer + bLen + ':' + doneCnt + ':' + levelSum + ':' + firstUid + ':' + lastUid + ':' + (bHash >>> 0);
    var buildingsChanged = bSig !== this._bldgPathSig;
    if (buildingsChanged) this._bldgPathSig = bSig;
    this.lastStateBuildings = buildings;

    var portsChanged = portCount !== this._portCount;
    if (portsChanged) this._portCount = portCount;
    if (eraChanged || portsChanged) {
      this._rebuildRiverEmbankments(this.currentEra, buildings);
    }

    var roadChanged = false;
    if (Array.isArray(state.roadTiles) || state.roadVersion !== undefined) {
      var roadList = Array.isArray(state.roadTiles) ? state.roadTiles : this.roadTiles;
      var rtLen = roadList.length;
      var firstRt = rtLen > 0 ? roadList[0] : null;
      var lastRt = rtLen > 0 ? roadList[rtLen - 1] : null;
      var firstId = firstRt ? (firstRt.id !== undefined ? firstRt.id : '') : '';
      var lastId = lastRt ? (lastRt.id !== undefined ? lastRt.id : '') : '';
      var lastStyle = lastRt ? (lastRt.style || '') : '';
      var rHash = 2166136261;
      for (var ri = 0; ri < rtLen; ri++) {
        var rtItem = roadList[ri];
        if (!rtItem) continue;
        var rid = rtItem.id;
        if (typeof rid === 'number') {
          rHash = Math.imul(rHash ^ rid, 16777619);
        } else if (rid !== undefined && rid !== null) {
          var ridS = String(rid);
          for (var rci = 0; rci < ridS.length; rci++) {
            rHash = Math.imul(rHash ^ ridS.charCodeAt(rci), 16777619);
          }
        }
        var rSt = rtItem.style || '';
        for (var rsi = 0; rsi < rSt.length; rsi++) {
          rHash = Math.imul(rHash ^ rSt.charCodeAt(rsi), 16777619);
        }
      }
      var rVer = state.roadVersion !== undefined ? ('v' + state.roadVersion + ':') : '';
      var rSig = rVer + rtLen + ':' + firstId + ':' + lastId + ':' + lastStyle + ':' + (rHash >>> 0) + ':' + this.currentEra;
      if (rSig !== this._roadSig) {
        this._roadSig = rSig;
        if (Array.isArray(state.roadTiles)) this.roadTiles = state.roadTiles;
        roadChanged = true;
      }
    }

    var radiusChanged = this.territoryRadius !== prevRadius;
    if (eraChanged || roadChanged || buildingsChanged) {
      this._recompositePathTexture();
      if (eraChanged || roadChanged) this._syncStreetlamps();
      this._syncUrbanBlockInfill(buildings);
      this._shadowDirty = true;
    }

    this._syncBuildings(buildings);
    if (this._cityBatchDirty) {
      this._rebuildCityStaticBatch();
    }
    if (eraChanged || roadChanged || buildingsChanged || radiusChanged || !this._hasInitialState) {
      this._syncForestClearing(buildings, this._hasInitialState);
      if (radiusChanged) this._shadowDirty = true;
    }
    this._hasInitialState = true;

    if (Array.isArray(state.villagers)) {
      this._syncVillagers(state.villagers);
    }
    if (Array.isArray(state.ships)) {
      this._syncShips(state.ships);
    }
    if (Array.isArray(state.vehicles)) {
      this._syncVehicles(state.vehicles);
    }
    this._updateSelectionHalo();
  };

  FoundationRendererV6.prototype.syncState = FoundationRendererV6.prototype.setState;

  FoundationRendererV6.prototype._disposeUncachedGeos = function (entry) {
    if (!entry) return;
    var cache = this.cache;
    var seen = typeof Set === 'function' ? new Set() : null;
    function maybeDispose(geo) {
      if (!geo || cache.ownsGeometry(geo)) return;
      if (seen) {
        if (seen.has(geo)) return;
        seen.add(geo);
      }
      if (typeof geo.dispose === 'function') geo.dispose();
    }
    if (entry.localBatchGeos && entry.localBatchGeos.length > 0) {
      for (var li = 0; li < entry.localBatchGeos.length; li++) {
        maybeDispose(entry.localBatchGeos[li]);
      }
      entry.localBatchGeos.length = 0;
    }
    if (entry.staticParts) {
      for (var i = 0; i < entry.staticParts.length; i++) {
        maybeDispose(entry.staticParts[i].geometry);
      }
      entry.staticParts = null;
    }
    if (entry.group && typeof entry.group.traverse === 'function') {
      entry.group.traverse(function (node) {
        if (node.isMesh && node.geometry) {
          maybeDispose(node.geometry);
        }
      });
    }
  };

  FoundationRendererV6.prototype._removeBuildingEntry = function (entry) {
    if (!entry) return;
    if (entry.inScene && entry.group) {
      this.scene.remove(entry.group);
      entry.inScene = false;
    }
    this._disposeUncachedGeos(entry);
    if (entry.isBatched) {
      this._cityBatchDirty = true;
    }
  };

  FoundationRendererV6.prototype._rebuildCityStaticBatch = function () {
    disposeBatch(this._cityStaticBatchGroup, this._cityBatchGeos);
    var allItems = [];
    for (var uid in this.buildingEntries) {
      var entry = this.buildingEntries[uid];
      if (entry && entry.isBatched && entry.staticParts && entry.staticParts.length > 0) {
        var sp = entry.staticParts;
        for (var i = 0; i < sp.length; i++) {
          allItems.push(sp[i]);
        }
      }
    }
    collectMeshItemsFromGroup(this.urbanInfillGroup, allItems);
    collectMeshItemsFromGroup(this.streetlampGroup, allItems);
    collectMeshItemsFromGroup(this.embankmentGroup, allItems);
    collectMeshItemsFromGroup(this.bridgeGroup, allItems);

    var batch = buildMergedBatches(this.THREE, allItems, { cache: this.cache });
    for (var m = 0; m < batch.meshes.length; m++) {
      this._cityStaticBatchGroup.add(batch.meshes[m]);
    }
    this._cityBatchGeos = batch.geometries;
    this._cityBatchDirty = false;
    this._shadowDirty = true;
  };

  FoundationRendererV6.prototype._syncBuildings = function (buildings) {
    var THREE = this.THREE;
    var seen = {};

    for (var i = 0; i < buildings.length; i++) {
      var b = buildings[i];
      var uid = String(b.uid !== undefined ? b.uid : (b.id + '_' + i));
      var type = b.type || b.buildingId || b.id || 'cottage';
      var level = b.level !== undefined ? b.level : 1;
      var prog = b.buildProgress !== undefined ? b.buildProgress : 1;
      var qProg = prog >= 0.995 ? 2 : (prog >= 0.40 ? 1 : 0);
      var key = type + '|' + this.currentEra + '|' + level + '|' + qProg;
      var targetScaleY = prog >= 0.995 ? 1.0 : clamp(0.38 + prog * 0.62, 0.38, 1.0);
      var rotY = b.rotY !== undefined ? b.rotY : (b.rotation || 0);
      var by = getTerrainHeight(b.x, b.z);
      seen[uid] = true;

      var entry = this.buildingEntries[uid];
      var movedWhileBatched = !!(entry && entry.isBatched && (
        Math.abs(entry.posX - b.x) > 1e-4 ||
        Math.abs(entry.posZ - b.z) > 1e-4 ||
        Math.abs(entry.rotY - rotY) > 1e-4
      ));

      if (!entry || entry.key !== key || movedWhileBatched) {
        if (entry) {
          this._removeBuildingEntry(entry);
        }

        // Off-scene raycast hitMesh (0 wasted transparent draw calls!)
        var hitRad = b.radius || lookupBuildingRadius(type);
        var hitMesh = new THREE.Mesh(
          this.cache.cyl(hitRad * 0.9, hitRad * 0.95, 3.0, 8),
          this.cache.mat(0xffffff, { transparent: true, opacity: 0.0 })
        );
        hitMesh.position.set(b.x, by - 0.02 + 1.5, b.z);
        hitMesh.castShadow = false;
        hitMesh.receiveShadow = false;
        hitMesh.material.depthWrite = false;
        hitMesh.userData.buildingUid = b.uid !== undefined ? b.uid : b.id;
        hitMesh.updateMatrixWorld(true);

        if (qProg === 2) {
          // COMPLETED BUILDING: extract static meshes into world-level city batch
          var group = buildBuildingModel(THREE, this.cache, this.helpers, type, this.currentEra, level, 1.0);
          group.position.set(b.x, by - 0.02, b.z);
          group.rotation.y = rotY;
          group.scale.y = 1.0;
          group.updateMatrixWorld(true);

          var animSet = collectAnimatedObjects(group, group.userData.anim);
          var staticParts = [];
          var toRemove = [];
          extractStaticMeshes(group, animSet, staticParts, toRemove, true);
          for (var ri = 0; ri < toRemove.length; ri++) {
            var rmNode = toRemove[ri];
            if (rmNode.parent) rmNode.parent.remove(rmNode);
            // If invisible mesh was removed without entering staticParts, dispose uncached geo if any
            if (rmNode.visible === false && rmNode.geometry && !this.cache.ownsGeometry(rmNode.geometry) && typeof rmNode.geometry.dispose === 'function') {
              rmNode.geometry.dispose();
            }
          }
          pruneEmptyGroups(group, animSet, true);

          var animBatchGeos = [];
          compactAnimatedParts(THREE, this.cache, group.userData.anim, animBatchGeos);

          var hasVisibleAnimMesh = hasRenderableMesh(group);
          if (hasVisibleAnimMesh) {
            this.scene.add(group);
          }

          this.buildingEntries[uid] = {
            group: group,
            key: key,
            data: b,
            hitMesh: hitMesh,
            staticParts: staticParts,
            isBatched: true,
            inScene: hasVisibleAnimMesh,
            localBatchGeos: animBatchGeos,
            posX: b.x,
            posZ: b.z,
            rotY: rotY
          };
          this._cityBatchDirty = true;
          this._shadowDirty = true;
        } else {
          // UNDER CONSTRUCTION: merge static meshes into compact per-building batch inside group
          var stageProg = qProg === 1 ? 0.92 : 0.65;
          var cGroup = buildBuildingModel(THREE, this.cache, this.helpers, type, this.currentEra, level, stageProg);
          cGroup.updateMatrixWorld(true);

          var cAnimSet = collectAnimatedObjects(cGroup, cGroup.userData.anim);
          var localParts = [];
          var cToRemove = [];
          extractStaticMeshes(cGroup, cAnimSet, localParts, cToRemove, false);
          var localBatch = buildMergedBatches(THREE, localParts, { cache: this.cache });
          var disposedLocalSet = typeof Set === 'function' ? new Set() : null;
          for (var cri = 0; cri < cToRemove.length; cri++) {
            var crm = cToRemove[cri];
            if (crm.parent) crm.parent.remove(crm);
            if (crm.geometry && !this.cache.ownsGeometry(crm.geometry) && typeof crm.geometry.dispose === 'function') {
              if (!disposedLocalSet || !disposedLocalSet.has(crm.geometry)) {
                if (disposedLocalSet) disposedLocalSet.add(crm.geometry);
                crm.geometry.dispose();
              }
            }
          }
          pruneEmptyGroups(cGroup, cAnimSet, true);
          for (var lm = 0; lm < localBatch.meshes.length; lm++) {
            cGroup.add(localBatch.meshes[lm]);
          }

          cGroup.position.set(b.x, by - 0.02, b.z);
          cGroup.rotation.y = rotY;
          cGroup.scale.y = targetScaleY;
          cGroup.updateMatrixWorld(true);
          this.scene.add(cGroup);

          this.buildingEntries[uid] = {
            group: cGroup,
            key: key,
            data: b,
            hitMesh: hitMesh,
            staticParts: null,
            isBatched: false,
            inScene: true,
            localBatchGeos: localBatch.geometries,
            posX: b.x,
            posZ: b.z,
            rotY: rotY
          };
          this._shadowDirty = true;
        }
      } else {
        entry.data = b;
        if (!entry.isBatched) {
          entry.group.position.set(b.x, by - 0.02, b.z);
          entry.group.rotation.y = rotY;
          entry.group.scale.y = targetScaleY;
          entry.posX = b.x;
          entry.posZ = b.z;
          entry.rotY = rotY;
          if (entry.hitMesh) {
            entry.hitMesh.position.set(b.x, by - 0.02 + 1.5, b.z);
            entry.hitMesh.updateMatrixWorld(true);
          }
        }
      }
    }

    for (var existingUid in this.buildingEntries) {
      if (!seen[existingUid]) {
        this._removeBuildingEntry(this.buildingEntries[existingUid]);
        delete this.buildingEntries[existingUid];
        this._shadowDirty = true;
      }
    }

    // Rebuild compact list of animated/smoking buildings for O(animBuildings) _animate loop
    this._animatedBuildings.length = 0;
    for (var aUid in this.buildingEntries) {
      var aEntry = this.buildingEntries[aUid];
      var aAnim = aEntry.group && aEntry.group.userData && aEntry.group.userData.anim;
      if (!aAnim) continue;
      if (
        (aAnim.spinners && aAnim.spinners.length > 0) ||
        (aAnim.waterwheels && aAnim.waterwheels.length > 0) ||
        (aAnim.glowEmbers && aAnim.glowEmbers.length > 0) ||
        (aAnim.banners && aAnim.banners.length > 0) ||
        (aAnim.clockHands && aAnim.clockHands.length > 0) ||
        (aAnim.sparkles && aAnim.sparkles.length > 0) ||
        (aAnim.chimneys && aAnim.chimneys.length > 0) ||
        (aAnim.smokePoints && aAnim.smokePoints.length > 0)
      ) {
        this._animatedBuildings.push(aEntry);
      }
    }
  };

  // -------------------------------------------------------------------------
  // 3D River Trading Ships Sync & Water Wake Rings
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._syncShips = function (ships) {
    var seen = {};
    var maxS = this.ultraLite ? Math.min(1, ships.length) : (this.isFastMode ? Math.min(2, ships.length) : ships.length);
    for (var i = 0; i < maxS; i++) {
      var s = ships[i];
      var sid = String(s.id !== undefined ? s.id : ('ship_' + i));
      seen[sid] = true;

      var dir = s.dir >= 0 ? 1 : -1;
      var tanDx = getRiverCenter(s.z + dir * 0.5) - getRiverCenter(s.z - dir * 0.5);
      var desiredRotY = Math.atan2(tanDx, dir);

      var entry = this.shipEntries[sid];
      if (!entry || entry.era !== this.currentEra) {
        if (entry) {
          this.scene.remove(entry.group);
          if (entry.group.userData._batchGeos) disposeBatch(null, entry.group.userData._batchGeos);
        }
        var sg = buildShipModel(this.THREE, this.cache, this.currentEra);
        sg.position.set(s.x, -0.02, s.z);
        sg.rotation.y = desiredRotY;
        this.scene.add(sg);
        entry = {
          group: sg,
          era: this.currentEra,
          data: s,
          curX: s.x,
          curZ: s.z,
          targetX: s.x,
          targetZ: s.z,
          rotY: desiredRotY,
          wakeTimer: 0,
          phase: s.wakePhase !== undefined ? s.wakePhase : (i * 2.1)
        };
        this.shipEntries[sid] = entry;
      } else {
        // Snap if ship wrapped around river ends (z jump > 8)
        if (Math.abs(s.z - entry.curZ) > 8) {
          entry.curX = s.x;
          entry.curZ = s.z;
          entry.rotY = desiredRotY;
        }
        entry.data = s;
        entry.targetX = s.x;
        entry.targetZ = s.z;
      }
    }

    for (var oldSid in this.shipEntries) {
      if (!seen[oldSid]) {
        var oldShip = this.shipEntries[oldSid];
        this.scene.remove(oldShip.group);
        if (oldShip.group && oldShip.group.userData._batchGeos) disposeBatch(null, oldShip.group.userData._batchGeos);
        delete this.shipEntries[oldSid];
      }
    }
  };

  FoundationRendererV6.prototype._spawnShipWake = function (x, z, rotY) {
    if (this.shipWakes.length > 36) return;
    var THREE = this.THREE;
    var mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var mesh = new THREE.Mesh(this.cache.ring(0.14, 0.24, 18), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -rotY;
    mesh.position.set(x - Math.sin(rotY) * 0.72, -0.035, z - Math.cos(rotY) * 0.72);
    mesh.scale.set(0.7, 1.0, 1);
    this.scene.add(mesh);
    this.shipWakes.push({
      mesh: mesh,
      mat: mat,
      age: 0,
      life: 1.55
    });
  };

  // -------------------------------------------------------------------------
  // Detailed Era-Evolving Low-Poly Animated Villagers (Articulated Limbs!)
  // -------------------------------------------------------------------------
  var ERA_PALETTES = {
    1: {
      woodcutter: { body: 0x3b6e45, trim: 0x573b22, sleeve: 0xd9cbb4, hat: 0x4b3826, hatStyle: 'hood', apron: 0x5c3e24 },
      farmer:     { body: 0xba8b3c, trim: 0x5a3e24, sleeve: 0xe6dac5, hat: 0xe4c978, hatStyle: 'straw' },
      baker:      { body: 0x8f6b4b, trim: 0xf2ede4, sleeve: 0xf5f0e6, hat: 0xf8f5ef, hatStyle: 'toque', apron: 0xf7f3eb },
      blacksmith: { body: 0x4b4642, trim: 0x2c2521, sleeve: 0x736960, hat: 0x302b28, hatStyle: 'cap', apron: 0x2e221b },
      weaver:     { body: 0x8a486e, trim: 0xd4a448, sleeve: 0xe8d9c5, hat: 0xf0e8d8, hatStyle: 'coif', dress: true },
      merchant:   { body: 0x335d8f, trim: 0xc99a3b, sleeve: 0x4973a6, hat: 0x8a2c38, hatStyle: 'chaperon', cape: 0x7a2430 },
      builder:    { body: 0xa66235, trim: 0x4e3520, sleeve: 0xd9cbb6, hat: 0xc99438, hatStyle: 'cap', apron: 0x6b4728 },
      villager:   { body: 0x5b7c54, trim: 0x5c422a, sleeve: 0xe0d3bd, hat: 0x75543a, hatStyle: 'hood' }
    },
    2: {
      woodcutter: { body: 0x2e6f56, trim: 0xd9a848, sleeve: 0xe8dec8, hat: 0x244f3e, hatStyle: 'beret', feather: 0xf5e8c4, ruff: true },
      farmer:     { body: 0xc77d36, trim: 0x7a3b22, sleeve: 0xf2e6cf, hat: 0xe8ca74, hatStyle: 'straw', ruff: true },
      baker:      { body: 0xb85842, trim: 0xf7f2e8, sleeve: 0xfaf5ec, hat: 0xfaf7f0, hatStyle: 'toque', apron: 0xfaf6ee, ruff: true },
      blacksmith: { body: 0x44424c, trim: 0xc48b38, sleeve: 0x6b6773, hat: 0x2d2b33, hatStyle: 'beret', apron: 0x382820 },
      weaver:     { body: 0x993459, trim: 0xe5b94c, sleeve: 0xf2dfe6, hat: 0x7a2243, hatStyle: 'beret', feather: 0xfaf4e6, dress: true, ruff: true },
      merchant:   { body: 0x8f2438, trim: 0xe6b847, sleeve: 0xb53c52, hat: 0x243b6b, hatStyle: 'beret', feather: 0xf7e39c, cape: 0x223866, ruff: true },
      builder:    { body: 0x3b638c, trim: 0xd4a042, sleeve: 0xe8dec8, hat: 0x593424, hatStyle: 'beret', apron: 0x6e4a2b, ruff: true },
      villager:   { body: 0x2d6878, trim: 0xe0b24a, sleeve: 0xeadfc9, hat: 0x7d2e3d, hatStyle: 'beret', feather: 0xf5efe2, dress: true, ruff: true }
    },
    3: {
      woodcutter: { body: 0x3b4956, trim: 0x7c5a38, sleeve: 0x4c5d6e, hat: 0x3a322c, hatStyle: 'flatcap', vest: 0x8c7355 },
      farmer:     { body: 0x5d6e53, trim: 0x7a5634, sleeve: 0xebe3d3, hat: 0x544434, hatStyle: 'flatcap', vest: 0x7a6246 },
      baker:      { body: 0x2f3b4c, trim: 0xfaf8f2, sleeve: 0xfaf8f2, hat: 0xffffff, hatStyle: 'toque', apron: 0xfaf8f2 },
      blacksmith: { body: 0x363940, trim: 0x8c6239, sleeve: 0x555963, hat: 0x26282e, hatStyle: 'flatcap', apron: 0x2e2621 },
      weaver:     { body: 0xc98a9e, trim: 0x7d364d, sleeve: 0xe8c5d0, hat: 0xf2e4cc, hatStyle: 'sunhat', dress: true, parasol: 0xe8b5c5 },
      merchant:   { body: 0x222733, trim: 0xd9b24c, sleeve: 0x222733, hat: 0x181a20, hatStyle: 'tophat', vest: 0x7a2434, coatTail: true },
      builder:    { body: 0x3a4654, trim: 0xb8863c, sleeve: 0x3a4654, hat: 0x262321, hatStyle: 'bowler', vest: 0x9e825a, coatTail: true },
      villager:   { body: 0x7aa3bd, trim: 0x365b75, sleeve: 0xc8deeb, hat: 0xf0e4ce, hatStyle: 'sunhat', dress: true, parasol: 0xf2df9b }
    }
  };

  var VILLAGER_FABRIC_PALETTES = {
    1: [0x466d48, 0x7d353b, 0xb58638, 0x455f7a, 0x6c8060, 0x6b4668, 0xd4c3a1, 0xa8605e],
    2: [0x8f2d38, 0x2c5678, 0x3b6e52, 0xb87d2e, 0x6a3d6e, 0x4b7075, 0xc76b56, 0x7d654b],
    3: [0x273447, 0x4a323b, 0x365249, 0x5c4b3c, 0x7aa3bd, 0xc98ca0, 0x8ea88b, 0x8a7299]
  };
  var VILLAGER_SCARF_COLORS = [0xc93b4b, 0xd9a238, 0x3c7699, 0x4f8c5c, 0xa34e8c, 0xd47144];
  var VILLAGER_VELVET_CAPES = [0x6e1f2d, 0x1e3554, 0x264d3b, 0x4a254f];
  var VILLAGER_PASTEL_DRESS = [0x9ec0d9, 0xe3b1c2, 0xb8d4b4, 0xd9c8e6, 0xf0d9a8, 0xc4d8d6];

  FoundationRendererV6.prototype._createVillagerMesh = function (role, era, seed, homeLv) {
    var THREE = this.THREE;
    var cache = this.cache;
    var e = clamp(era || 1, 1, 3);
    var s = Math.abs(Math.floor(seed !== undefined ? seed : 0));
    var hLv = clamp(homeLv !== undefined ? homeLv : 1, 1, 3);
    var eraMap = ERA_PALETTES[e] || ERA_PALETTES[1];
    var cfg = eraMap[role] || eraMap.villager;
    var isDress = !!cfg.dress || (role === 'villager' && (s % 2 === 1));
    var skinTones = [0xf6d5b5, 0xedc49f, 0xe4b68c];
    var hairTones = [0x5c3721, 0x8c3f26, 0xd4a95a, 0x241a15, 0xa8adb5];
    var skinMat = cache.mat(skinTones[s % skinTones.length]);
    var hairMat = cache.mat(hairTones[(s * 3) % hairTones.length]);

    // Deterministic per-villager European fabric hue variation (avoiding clones)
    var fabPal = VILLAGER_FABRIC_PALETTES[e] || VILLAGER_FABRIC_PALETTES[1];
    var bodyHex = (e === 3 && isDress && hLv >= 3)
      ? VILLAGER_PASTEL_DRESS[s % VILLAGER_PASTEL_DRESS.length]
      : fabPal[(s * 7 + (role ? role.length : 0)) % fabPal.length];
    var bodyMat = cache.mat(bodyHex);
    var trimMat = cache.mat(cfg.trim);
    var sleeveMat = cache.mat((e === 3 && isDress && hLv >= 3) ? 0xf5efe6 : (cfg.sleeve && cfg.sleeve !== cfg.body ? cfg.sleeve : bodyHex));
    var bootMat = cache.mat(e === 3 ? 0x1e1d20 : 0x452f1e);
    var hatMat = cache.mat((e === 3 && !isDress && hLv >= 3) ? 0x16181f : cfg.hat);
    var goldMat = cache.mat(0xe6b83a, { metalness: 0.55, roughness: 0.30 });

    var g = new THREE.Group();
    // Subtle deterministic height/build variation (0.91..1.08)
    var bodyScale = 0.91 + ((s * 37) % 18) * 0.01;
    g.scale.setScalar(bodyScale);

    // Articulated Legs (pivoted at hip y = 0.27)
    var leftLeg = new THREE.Group();
    leftLeg.position.set(-0.075, 0.27, 0);
    var rightLeg = new THREE.Group();
    rightLeg.position.set(0.075, 0.27, 0);
    var trouserMat = cache.mat(e === 3 ? 0x2d323b : (e === 2 ? 0x523b2b : 0x5c4a38));
    leftLeg.add(makeMesh(THREE, cache.cyl(0.045, 0.04, 0.22, 6), trouserMat, 0, -0.11, 0, 0, 0, 0, false));
    leftLeg.add(makeMesh(THREE, cache.box(0.08, 0.06, 0.11), bootMat, 0, -0.23, 0.02, 0, 0, 0, false));
    rightLeg.add(makeMesh(THREE, cache.cyl(0.045, 0.04, 0.22, 6), trouserMat, 0, -0.11, 0, 0, 0, 0, false));
    rightLeg.add(makeMesh(THREE, cache.box(0.08, 0.06, 0.11), bootMat, 0, -0.23, 0.02, 0, 0, 0, false));
    g.add(leftLeg, rightLeg);

    // Torso / Tunic / Belle Époque Dress / Tailcoat (only torso casts shadow for ~85% fewer villager shadow draws)
    if (isDress) {
      g.add(makeMesh(THREE, cache.cyl(0.115, 0.245, 0.36, 9), bodyMat, 0, 0.24, 0));
      g.add(makeMesh(THREE, cache.cyl(0.105, 0.125, 0.24, 8), bodyMat, 0, 0.49, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.128, 0.132, 0.055, 8), hLv >= 2 ? goldMat : trimMat, 0, 0.40, 0, 0, 0, 0, false));
      if (e === 3) {
        g.add(makeMesh(THREE, cache.sphere(0.11, 7, 5), bodyMat, 0, 0.30, -0.12, 0, 0, 0, false));
        g.add(makeMesh(THREE, cache.cyl(0.235, 0.252, 0.04, 9), cache.mat(0xf7f2ea), 0, 0.08, 0, 0, 0, 0, false));
        if (hLv >= 3) {
          // Pastel ribbon sash bow at waist
          g.add(makeMesh(THREE, cache.box(0.16, 0.055, 0.06), cache.mat(0xf5e8f0), 0, 0.39, -0.13, 0, 0, 0, false));
        }
      }
    } else {
      g.add(makeMesh(THREE, cache.cyl(0.115, 0.155, 0.36, 8), bodyMat, 0, 0.43, 0));
      if (cfg.vest) {
        g.add(makeMesh(THREE, cache.box(0.13, 0.24, 0.05), cache.mat(cfg.vest), 0, 0.45, 0.11, 0, 0, 0, false));
        g.add(makeMesh(THREE, cache.box(0.07, 0.07, 0.04), cache.mat(0xfaf8f2), 0, 0.56, 0.115, 0, 0, 0, false));
      }
      g.add(makeMesh(THREE, cache.cyl(0.148, 0.152, 0.05, 8), trimMat, 0, 0.33, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.06, 0.05, 0.04), hLv >= 2 ? goldMat : cache.mat(0xe0b646), 0, 0.33, 0.145, 0, 0, 0, false));
      if (cfg.coatTail || (e === 3 && hLv >= 3)) {
        g.add(makeMesh(THREE, cache.box(0.20, 0.22, 0.06), bodyMat, 0, 0.22, -0.11, 0.14, 0, 0, false));
      }
    }

    // Apron (bakers, blacksmiths, craftspeople)
    if (cfg.apron) {
      g.add(makeMesh(THREE, cache.box(0.18, 0.29, 0.04), cache.mat(cfg.apron), 0, 0.31, 0.135, 0, 0, 0, false));
    }

    // Home Level >= 2: Draped neck scarf / silk cravat + golden clasp
    if (hLv >= 2) {
      var scarfMat = cache.mat(VILLAGER_SCARF_COLORS[(s * 5) % VILLAGER_SCARF_COLORS.length]);
      g.add(makeMesh(THREE, cache.cyl(0.126, 0.136, 0.052, 8), scarfMat, 0, 0.59, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.062, 0.14, 0.035), scarfMat, 0.03, 0.51, 0.125, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.026, 5, 4), goldMat, 0.03, 0.56, 0.145, 0, 0, 0, false));
    }

    // Cloak / Cape (role cape OR Home Level 3 Era 1/2 noble velvet shoulder cape + gold trim sash)
    if (hLv >= 3 && e <= 2) {
      var velvetMat = cache.mat(VILLAGER_VELVET_CAPES[s % VILLAGER_VELVET_CAPES.length], { roughness: 0.72 });
      g.add(makeMesh(THREE, cache.cyl(0.13, 0.23, 0.42, 8), velvetMat, 0, 0.39, -0.075, 0.13, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.032, 5, 4), goldMat, -0.11, 0.57, 0.04, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.032, 5, 4), goldMat, 0.11, 0.57, 0.04, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.24, 0.042, 0.042), goldMat, 0, 0.45, 0.12, 0, 0, 0.68, false));
    } else if (cfg.cape) {
      g.add(makeMesh(THREE, cache.cyl(0.12, 0.21, 0.38, 7), cache.mat(cfg.cape), 0, 0.40, -0.07, 0.12, 0, 0, false));
    }

    // Renaissance white pleated neck ruff OR 19th-century crisp white collar
    if (cfg.ruff) {
      g.add(makeMesh(THREE, cache.cyl(0.155, 0.145, 0.045, 10), cache.mat(0xfaf7f0), 0, 0.60, 0, 0, 0, 0, false));
    } else if (e === 3 && !isDress) {
      g.add(makeMesh(THREE, cache.cyl(0.115, 0.12, 0.04, 8), cache.mat(0xfaf8f2), 0, 0.60, 0, 0, 0, 0, false));
    }

    // Articulated Arms (pivoted at shoulder y = 0.55)
    var leftArm = new THREE.Group();
    leftArm.position.set(-0.155, 0.55, 0);
    var rightArm = new THREE.Group();
    rightArm.position.set(0.155, 0.55, 0);
    if (e === 2 || (e === 3 && isDress)) {
      leftArm.add(makeMesh(THREE, cache.sphere(0.075, 6, 5), sleeveMat, 0, -0.02, 0, 0, 0, 0, false));
      rightArm.add(makeMesh(THREE, cache.sphere(0.075, 6, 5), sleeveMat, 0, -0.02, 0, 0, 0, 0, false));
    }
    leftArm.add(makeMesh(THREE, cache.cyl(0.042, 0.036, 0.24, 6), sleeveMat, 0, -0.13, 0, 0, 0, 0, false));
    leftArm.add(makeMesh(THREE, cache.sphere(0.042, 6, 5), skinMat, 0, -0.26, 0, 0, 0, 0, false));
    rightArm.add(makeMesh(THREE, cache.cyl(0.042, 0.036, 0.24, 6), sleeveMat, 0, -0.13, 0, 0, 0, 0, false));
    rightArm.add(makeMesh(THREE, cache.sphere(0.042, 6, 5), skinMat, 0, -0.26, 0, 0, 0, 0, false));

    // Era 3 accessories: Ladies get lace parasol (Lv.3 or villager cfg); Gentlemen Lv.3 get wood-and-gold walking cane
    var hasParasol = !!(e === 3 && isDress && (cfg.parasol || hLv >= 3));
    if (hasParasol) {
      var pCol = cfg.parasol || VILLAGER_PASTEL_DRESS[(s + 2) % VILLAGER_PASTEL_DRESS.length];
      var pMat = cache.mat(pCol);
      rightArm.add(makeMesh(THREE, cache.cyl(0.012, 0.012, 0.58, 5), cache.mat(0x5a3e28), 0.02, 0.05, 0.08, 0.25, 0, -0.15, false));
      rightArm.add(makeMesh(THREE, cache.cone(0.28, 0.12, 9), pMat, 0.06, 0.34, 0.16, 0.25, 0, -0.15, false));
      if (hLv >= 3) {
        rightArm.add(makeMesh(THREE, cache.cyl(0.275, 0.29, 0.025, 9), cache.mat(0xfaf6ee), 0.05, 0.29, 0.15, 0.25, 0, -0.15, false));
      }
    } else if (e === 3 && !isDress && hLv >= 3) {
      // Sleek dark wood-and-gold walking cane in right hand
      rightArm.add(makeMesh(THREE, cache.cyl(0.012, 0.010, 0.46, 5), cache.mat(0x2b1d14), 0.02, -0.34, 0.08, 0.22, 0, 0, false));
      rightArm.add(makeMesh(THREE, cache.sphere(0.024, 6, 5), goldMat, 0.02, -0.12, 0.03, 0, 0, 0, false));
    }
    g.add(leftArm, rightArm);

    // Head + Varied Hair Style (short back hair, low bun, or twin braids/long hair)
    g.add(makeMesh(THREE, cache.sphere(0.135, 9, 7), skinMat, 0, 0.72, 0, 0, 0, 0, false));
    g.add(makeMesh(THREE, cache.sphere(0.125, 7, 5), hairMat, 0, 0.73, -0.04, 0, 0, 0, false));
    var hairStyle = (s * 13) % 3;
    if (hairStyle === 1) {
      // Low bun
      g.add(makeMesh(THREE, cache.sphere(0.068, 6, 5), hairMat, 0, 0.68, -0.145, 0, 0, 0, false));
    } else if (hairStyle === 2) {
      // Twin braids / long hair
      g.add(makeMesh(THREE, cache.cyl(0.032, 0.024, 0.22, 5), hairMat, -0.095, 0.62, -0.05, 0, 0, 0.12, false));
      g.add(makeMesh(THREE, cache.cyl(0.032, 0.024, 0.22, 5), hairMat, 0.095, 0.62, -0.05, 0, 0, -0.12, false));
    }

    // Era-, Role-, and Prosperity-Specific Headgear
    var hs = (e === 3 && !isDress && hLv >= 3) ? 'tophat' : (cfg.hatStyle || 'cap');
    if (hs === 'straw') {
      g.add(makeMesh(THREE, cache.cyl(0.26, 0.28, 0.032, 10), hatMat, 0, 0.81, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.115, 0.14, 0.11, 8), hatMat, 0, 0.87, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.142, 0.145, 0.025, 8), trimMat, 0, 0.83, 0, 0, 0, 0, false));
    } else if (hs === 'tophat') {
      g.add(makeMesh(THREE, cache.cyl(0.20, 0.20, 0.028, 10), hatMat, 0, 0.82, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.135, 0.122, 0.25, 10), hatMat, 0, 0.945, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.128, 0.128, 0.035, 10), hLv >= 3 ? goldMat : trimMat, 0, 0.85, 0, 0, 0, 0, false));
    } else if (hs === 'bowler') {
      g.add(makeMesh(THREE, cache.cyl(0.19, 0.20, 0.028, 10), hatMat, 0, 0.82, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.135, 8, 6), hatMat, 0, 0.86, 0, 0, 0, 0, false));
    } else if (hs === 'flatcap') {
      g.add(makeMesh(THREE, cache.cyl(0.155, 0.14, 0.06, 8), hatMat, 0, 0.83, -0.01, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.14, 0.02, 0.11), hatMat, 0, 0.81, 0.11, 0.12, 0, 0, false));
    } else if (hs === 'sunhat') {
      g.add(makeMesh(THREE, cache.cyl(0.25, 0.27, 0.03, 10), hatMat, 0, 0.82, -0.01, -0.1, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.11, 0.135, 0.08, 8), hatMat, 0, 0.86, -0.01, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.138, 0.14, 0.028, 8), trimMat, 0, 0.84, -0.01, 0, 0, 0, false));
    } else if (hs === 'beret') {
      g.add(makeMesh(THREE, cache.cyl(0.185, 0.135, 0.085, 9), hatMat, 0.02, 0.84, 0, 0, 0, -0.16, false));
      if (cfg.feather) {
        g.add(makeMesh(THREE, cache.cone(0.03, 0.22, 5), cache.mat(cfg.feather), 0.15, 0.92, -0.03, -0.25, 0, -0.45, false));
      }
    } else if (hs === 'toque') {
      g.add(makeMesh(THREE, cache.cyl(0.135, 0.13, 0.09, 8), hatMat, 0, 0.84, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.145, 8, 6), hatMat, 0, 0.93, 0, 0, 0, 0, false));
    } else if (hs === 'coif') {
      g.add(makeMesh(THREE, cache.sphere(0.148, 8, 6), hatMat, 0, 0.76, -0.03, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.15, 0.16, 0.05, 8), hatMat, 0, 0.82, 0.02, 0.2, 0, 0, false));
    } else if (hs === 'chaperon') {
      g.add(makeMesh(THREE, cache.cyl(0.16, 0.14, 0.09, 8), hatMat, 0, 0.84, 0, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.08, 0.22, 0.05), hatMat, 0.13, 0.72, -0.03, 0, 0, -0.25, false));
    } else if (hs === 'hood') {
      g.add(makeMesh(THREE, cache.cone(0.165, 0.22, 7), hatMat, 0, 0.87, -0.03, -0.22, 0, 0, false));
    } else {
      g.add(makeMesh(THREE, cache.sphere(0.145, 8, 5), hatMat, 0, 0.79, -0.01, 0, 0, 0, false));
    }

    // Home Level >= 2: Decorative hat ribbon / flower accent
    if (hLv >= 2) {
      var accentMat = cache.mat(VILLAGER_SCARF_COLORS[(s + 2) % VILLAGER_SCARF_COLORS.length]);
      g.add(makeMesh(THREE, cache.sphere(0.036, 5, 4), accentMat, 0.13, 0.84, 0.05, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.024, 5, 4), goldMat, 0.15, 0.85, 0.07, 0, 0, 0, false));
    }

    // Home Level >= 3 (Era 1 & Era 2): Plumed feather on hat
    if (hLv >= 3 && e <= 2) {
      var plumeMat = cache.mat((s % 2 === 0) ? 0xfaf5e8 : 0xd94854);
      g.add(makeMesh(THREE, cache.cone(0.032, 0.24, 5), plumeMat, 0.14, 0.94, -0.02, -0.22, 0, -0.42, false));
    }

    var carryMesh = makeMesh(THREE, cache.dodeca(0.105, 0), cache.mat(0xd99b3b), 0, 0.42, 0.23, 0, 0, 0, false);
    carryMesh.visible = false;
    g.add(carryMesh);

    // Compact rigid meshes per villager part (~25 draw calls -> ~6 draw calls, 1 shadow caster)
    var vBatchGeos = [];
    compactRigidGroupMeshes(THREE, cache, leftLeg, null, false, vBatchGeos);
    compactRigidGroupMeshes(THREE, cache, rightLeg, null, false, vBatchGeos);
    compactRigidGroupMeshes(THREE, cache, leftArm, null, false, vBatchGeos);
    compactRigidGroupMeshes(THREE, cache, rightArm, null, false, vBatchGeos);
    var vSkip = new Set([leftLeg, rightLeg, leftArm, rightArm, carryMesh]);
    compactRigidGroupMeshes(THREE, cache, g, vSkip, true, vBatchGeos);

    g.userData._batchGeos = vBatchGeos;
    g.userData.carryMesh = carryMesh;
    g.userData.limbs = { leftLeg: leftLeg, rightLeg: rightLeg, leftArm: leftArm, rightArm: rightArm };
    g.userData.hasParasol = hasParasol;
    return g;
  };

  FoundationRendererV6.prototype._syncVillagers = function (villagers) {
    var seen = {};
    var maxV = this.ultraLite ? Math.min(8, villagers.length) : (this.isFastMode ? Math.min(14, villagers.length) : villagers.length);
    for (var i = 0; i < maxV; i++) {
      var v = villagers[i];
      var vid = String(v.id !== undefined ? v.id : (v.uid !== undefined ? v.uid : i));
      var role = v.role || 'villager';
      var homeLv = clamp(v.homeLevel || 1, 1, 3);
      var seed = v.appearanceSeed !== undefined ? v.appearanceSeed : i;
      seen[vid] = true;

      var entry = this.villagerEntries[vid];
      if (!entry || entry.role !== role || entry.era !== this.currentEra || entry.homeLevel !== homeLv) {
        var prevX = entry ? entry.curX : v.x;
        var prevZ = entry ? entry.curZ : v.z;
        var prevFacing = entry ? entry.facing : (v.rotY || v.angle || 0);
        var prevPhase = entry ? entry.walkPhase : (Math.random() * Math.PI * 2);
        var prevBlend = entry ? (entry.moveBlend || 0) : 0;
        if (entry) {
          this.scene.remove(entry.group);
          if (entry.group.userData._batchGeos) disposeBatch(null, entry.group.userData._batchGeos);
        }
        var vg = this._createVillagerMesh(role, this.currentEra, seed, homeLv);
        vg.position.set(prevX, getTerrainHeight(prevX, prevZ), prevZ);
        vg.rotation.y = prevFacing;
        this.scene.add(vg);
        entry = {
          group: vg,
          role: role,
          era: this.currentEra,
          homeLevel: homeLv,
          data: v,
          curX: prevX,
          curZ: prevZ,
          targetX: v.x,
          targetZ: v.z,
          facing: prevFacing,
          walkPhase: prevPhase,
          moveBlend: prevBlend
        };
        this.villagerEntries[vid] = entry;
      } else {
        entry.data = v;
        entry.targetX = v.x;
        entry.targetZ = v.z;
      }

      var carryKey = v.carrying || v.carry || null;
      var cm = entry.group.userData.carryMesh;
      if (carryKey && CARRY_COLORS[carryKey]) {
        cm.visible = true;
        cm.material = this.cache.mat(CARRY_COLORS[carryKey]);
      } else if (carryKey) {
        cm.visible = true;
      } else {
        cm.visible = false;
      }
    }

    for (var oldId in this.villagerEntries) {
      if (!seen[oldId]) {
        var oldV = this.villagerEntries[oldId];
        this.scene.remove(oldV.group);
        if (oldV.group.userData._batchGeos) disposeBatch(null, oldV.group.userData._batchGeos);
        delete this.villagerEntries[oldId];
      }
    }
  };

  // -------------------------------------------------------------------------
  // Era-Evolving 3D Road Vehicles (Horse Rider, Wood Cart, Carriage, Vintage Car)
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._createVehicleMesh = function (kind, era, colorIdx) {
    var THREE = this.THREE;
    var cache = this.cache;
    var cIdx = Math.abs(colorIdx || 0);
    var e = clamp(era || 1, 1, 3);
    var g = new THREE.Group();
    var legs = [];
    var wheels = [];
    var exhaustPoint = null;

    var coats = [0x7a4626, 0x4f301b, 0xd8cfc2, 0x8f552e];
    var manes = [0x2b1b10, 0x1e1510, 0xa89f92, 0x3b2414];
    var coatMat = cache.mat(coats[cIdx % coats.length]);
    var maneMat = cache.mat(manes[cIdx % manes.length]);
    var darkWood = cache.mat(0x5c3c22);
    var lightWood = cache.mat(0x9a6d42);
    var brassMat = cache.mat(0xd9a836, { metalness: 0.55, roughness: 0.32 });
    var ironMat = cache.mat(0x282c34, { metalness: 0.45, roughness: 0.5 });

    function addWheel(x, y, z, r, rimHex, spokeHex) {
      var wg = new THREE.Group();
      wg.position.set(x, y, z);
      var rm = cache.mat(rimHex);
      var sm = cache.mat(spokeHex);
      wg.add(makeMesh(THREE, cache.cyl(r, r, 0.055, 10), rm, 0, 0, 0, 0, 0, Math.PI / 2));
      wg.add(makeMesh(THREE, cache.cyl(r * 0.28, r * 0.28, 0.075, 6), sm, 0, 0, 0, 0, 0, Math.PI / 2, false));
      wg.add(makeMesh(THREE, cache.box(0.065, r * 1.85, 0.032), sm, 0, 0, 0, 0, 0, 0, false));
      wg.add(makeMesh(THREE, cache.box(0.065, 0.032, r * 1.85), sm, 0, 0, 0, 0, 0, 0, false));
      g.add(wg);
      wheels.push(wg);
    }

    function addHorse(zOff) {
      // Body, chest, neck, head, ears, tail
      g.add(makeMesh(THREE, cache.box(0.32, 0.28, 0.68), coatMat, 0, 0.52, zOff));
      g.add(makeMesh(THREE, cache.box(0.16, 0.28, 0.18), coatMat, 0, 0.72, zOff + 0.30, 0.42, 0, 0));
      g.add(makeMesh(THREE, cache.box(0.14, 0.14, 0.26), coatMat, 0, 0.85, zOff + 0.42, 0.28, 0, 0));
      g.add(makeMesh(THREE, cache.box(0.06, 0.22, 0.08), maneMat, 0, 0.74, zOff + 0.24, 0.42, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.035, 0.05, 0.30, 5), maneMat, 0, 0.44, zOff - 0.38, -0.35, 0, 0, false));
      var legPos = [[-0.10, zOff + 0.24], [0.10, zOff + 0.24], [-0.10, zOff - 0.24], [0.10, zOff - 0.24]];
      for (var li = 0; li < 4; li++) {
        var lg = new THREE.Group();
        lg.position.set(legPos[li][0], 0.38, legPos[li][1]);
        lg.add(makeMesh(THREE, cache.cyl(0.038, 0.032, 0.36, 5), coatMat, 0, -0.18, 0));
        lg.add(makeMesh(THREE, cache.box(0.055, 0.05, 0.06), ironMat, 0, -0.36, 0.01, 0, 0, 0, false));
        g.add(lg);
        legs.push(lg);
      }
    }

    if (kind === 'horse_rider') {
      addHorse(0);
      var tunicHex = e === 1 ? [0x8f2d38, 0x335d8f, 0x3b6e45][cIdx % 3] : [0x993459, 0x223866, 0xb85842][cIdx % 3];
      var hatHex = e === 1 ? 0x4b3826 : (e === 2 ? 0x243b6b : 0x1e2026);
      g.add(makeMesh(THREE, cache.box(0.35, 0.07, 0.26), darkWood, 0, 0.67, -0.02));
      g.add(makeMesh(THREE, cache.cyl(0.10, 0.13, 0.32, 7), cache.mat(tunicHex), 0, 0.86, -0.02));
      g.add(makeMesh(THREE, cache.sphere(0.11, 7, 6), cache.mat(0xf2cca8), 0, 1.09, -0.01));
      if (e === 1) {
        g.add(makeMesh(THREE, cache.cone(0.14, 0.20, 6), cache.mat(hatHex), 0, 1.22, -0.03, -0.2, 0, 0));
        g.add(makeMesh(THREE, cache.box(0.24, 0.32, 0.06), cache.mat(tunicHex), 0, 0.80, -0.16, 0.22, 0, 0));
      } else {
        g.add(makeMesh(THREE, cache.cyl(0.16, 0.11, 0.07, 8), cache.mat(hatHex), 0.01, 1.18, -0.01, 0, 0, -0.14));
        g.add(makeMesh(THREE, cache.cone(0.025, 0.18, 5), cache.mat(0xf7e39c), 0.12, 1.25, -0.03, -0.2, 0, -0.45, false));
      }
    } else if (kind === 'wood_cart') {
      addHorse(0.58);
      // Shafts
      g.add(makeMesh(THREE, cache.box(0.04, 0.04, 0.72), darkWood, -0.19, 0.44, 0.22, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.04, 0.04, 0.72), darkWood, 0.19, 0.44, 0.22, 0, 0, 0, false));
      // Cart bed & plank rails
      g.add(makeMesh(THREE, cache.box(0.62, 0.08, 0.84), lightWood, 0, 0.30, -0.46));
      g.add(makeMesh(THREE, cache.box(0.05, 0.24, 0.84), darkWood, -0.29, 0.44, -0.46));
      g.add(makeMesh(THREE, cache.box(0.05, 0.24, 0.84), darkWood, 0.29, 0.44, -0.46));
      g.add(makeMesh(THREE, cache.box(0.62, 0.24, 0.05), darkWood, 0, 0.44, -0.86));
      g.add(makeMesh(THREE, cache.box(0.62, 0.22, 0.05), darkWood, 0, 0.43, -0.06));
      // Cargo crates & barrel
      g.add(makeMesh(THREE, cache.box(0.24, 0.22, 0.24), cache.mat(0xc2955e), -0.11, 0.45, -0.58));
      g.add(makeMesh(THREE, cache.cyl(0.11, 0.11, 0.24, 7), cache.mat(0x8c5930), 0.13, 0.46, -0.40));
      g.add(makeMesh(THREE, cache.box(0.22, 0.18, 0.22), cache.mat(0xb8844c), -0.08, 0.43, -0.26));
      addWheel(-0.35, 0.24, -0.46, 0.24, 0x4d311a, 0x8f6338);
      addWheel(0.35, 0.24, -0.46, 0.24, 0x4d311a, 0x8f6338);
    } else if (kind === 'carriage') {
      addHorse(0.80);
      var coachColors = [0x8c2530, 0x22385c, 0x24262c];
      var coachMat = cache.mat(coachColors[cIdx % coachColors.length], { roughness: 0.55, metalness: 0.12 });
      // Shafts & chassis
      g.add(makeMesh(THREE, cache.box(0.035, 0.035, 0.72), darkWood, -0.19, 0.44, 0.42, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.035, 0.035, 0.72), darkWood, 0.19, 0.44, 0.42, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.56, 0.07, 1.06), ironMat, 0, 0.26, -0.34));
      // Ornate cabin + gold trim + arched roof + glowing windows & side lanterns
      g.add(makeMesh(THREE, cache.box(0.64, 0.54, 0.76), coachMat, 0, 0.58, -0.46));
      g.add(makeMesh(THREE, cache.box(0.67, 0.05, 0.79), brassMat, 0, 0.42, -0.46, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.66, 0.08, 0.80), ironMat, 0, 0.88, -0.46));
      g.add(makeMesh(THREE, cache.box(0.56, 0.06, 0.70), coachMat, 0, 0.94, -0.46));
      g.add(makeMesh(THREE, cache.box(0.03, 0.20, 0.34), cache.windowGlowMat, 0.325, 0.64, -0.46, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.03, 0.20, 0.34), cache.windowGlowMat, -0.325, 0.64, -0.46, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.08, 0.11, 0.08), cache.lanternGlowMat, 0.34, 0.72, -0.07, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.box(0.08, 0.11, 0.08), cache.lanternGlowMat, -0.34, 0.72, -0.07, 0, 0, 0, false));
      // Coachman on front seat
      g.add(makeMesh(THREE, cache.box(0.46, 0.22, 0.24), darkWood, 0, 0.44, 0.04));
      g.add(makeMesh(THREE, cache.cyl(0.08, 0.10, 0.24, 6), ironMat, 0, 0.66, 0.04));
      g.add(makeMesh(THREE, cache.sphere(0.085, 6, 5), cache.mat(0xf2cca8), 0, 0.84, 0.05));
      if (e === 3) {
        g.add(makeMesh(THREE, cache.cyl(0.09, 0.085, 0.15, 7), ironMat, 0, 0.96, 0.05));
        g.add(makeMesh(THREE, cache.cyl(0.13, 0.13, 0.025, 7), ironMat, 0, 0.89, 0.05, 0, 0, 0, false));
      } else {
        g.add(makeMesh(THREE, cache.cyl(0.13, 0.09, 0.06, 7), coachMat, 0, 0.92, 0.05));
      }
      addWheel(-0.34, 0.17, 0.04, 0.17, 0x2a2420, 0xc89a36);
      addWheel(0.34, 0.17, 0.04, 0.17, 0x2a2420, 0xc89a36);
      addWheel(-0.36, 0.24, -0.62, 0.24, 0x2a2420, 0xc89a36);
      addWheel(0.36, 0.24, -0.62, 0.24, 0x2a2420, 0xc89a36);
    } else {
      // vintage_car: Early-1900s European classic motorcar
      var carColors = [0x9e2a2b, 0x2b593f, 0x243b5e];
      var carMat = cache.mat(carColors[cIdx % carColors.length], { roughness: 0.42, metalness: 0.22 });
      var creamMat = cache.mat(0xf2ead6);
      // Chassis, fenders, hood, passenger body
      g.add(makeMesh(THREE, cache.box(0.68, 0.07, 1.32), ironMat, 0, 0.22, 0));
      g.add(makeMesh(THREE, cache.box(0.46, 0.30, 0.50), carMat, 0, 0.40, 0.38));
      g.add(makeMesh(THREE, cache.box(0.62, 0.32, 0.68), carMat, 0, 0.41, -0.22));
      // Gleaming brass radiator & glowing warm brass headlights
      g.add(makeMesh(THREE, cache.box(0.42, 0.28, 0.06), brassMat, 0, 0.40, 0.64));
      g.add(makeMesh(THREE, cache.cyl(0.065, 0.065, 0.08, 7), brassMat, -0.22, 0.39, 0.64, Math.PI / 2, 0, 0, false));
      g.add(makeMesh(THREE, cache.cyl(0.065, 0.065, 0.08, 7), brassMat, 0.22, 0.39, 0.64, Math.PI / 2, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.058, 6, 5), cache.lanternGlowMat, -0.22, 0.39, 0.69, 0, 0, 0, false));
      g.add(makeMesh(THREE, cache.sphere(0.058, 6, 5), cache.lanternGlowMat, 0.22, 0.39, 0.69, 0, 0, 0, false));
      // Windshield & optional cream canvas roof (tourer when cIdx % 3 === 1)
      g.add(makeMesh(THREE, cache.box(0.56, 0.22, 0.03), brassMat, 0, 0.67, 0.12, 0, 0, 0, false));
      if (cIdx % 3 !== 1) {
        g.add(makeMesh(THREE, cache.cyl(0.018, 0.018, 0.34, 5), brassMat, -0.27, 0.72, -0.50, 0, 0, 0, false));
        g.add(makeMesh(THREE, cache.cyl(0.018, 0.018, 0.34, 5), brassMat, 0.27, 0.72, -0.50, 0, 0, 0, false));
        g.add(makeMesh(THREE, cache.box(0.62, 0.06, 0.72), creamMat, 0, 0.90, -0.20));
      } else {
        g.add(makeMesh(THREE, cache.box(0.58, 0.10, 0.16), creamMat, 0, 0.62, -0.54));
      }
      // Tiny driver
      g.add(makeMesh(THREE, cache.cyl(0.08, 0.10, 0.22, 6), cache.mat(0x3a4654), 0.10, 0.62, -0.10));
      g.add(makeMesh(THREE, cache.sphere(0.08, 6, 5), cache.mat(0xf2cca8), 0.10, 0.78, -0.09));
      g.add(makeMesh(THREE, cache.cyl(0.095, 0.085, 0.045, 7), cache.mat(0x4a3828), 0.10, 0.85, -0.09));
      // 4 dark spoked wheels
      addWheel(-0.36, 0.19, 0.42, 0.19, 0x1c1e24, 0xd4a438);
      addWheel(0.36, 0.19, 0.42, 0.19, 0x1c1e24, 0xd4a438);
      addWheel(-0.36, 0.19, -0.40, 0.19, 0x1c1e24, 0xd4a438);
      addWheel(0.36, 0.19, -0.40, 0.19, 0x1c1e24, 0xd4a438);
      exhaustPoint = { x: 0.14, y: 0.16, z: -0.68 };
    }

    var vehBatchGeos = [];
    var vehSkip = typeof Set === 'function' ? new Set() : null;
    for (var wi = 0; wi < wheels.length; wi++) {
      var wObj = wheels[wi];
      if (vehSkip && wObj) vehSkip.add(wObj);
      if (wObj && wObj.isGroup) compactRigidGroupMeshes(THREE, cache, wObj, null, false, vehBatchGeos);
    }
    for (var li = 0; li < legs.length; li++) {
      var lObj = legs[li];
      if (vehSkip && lObj) vehSkip.add(lObj);
      if (lObj && lObj.isGroup) compactRigidGroupMeshes(THREE, cache, lObj, null, false, vehBatchGeos);
    }
    compactRigidGroupMeshes(THREE, cache, g, vehSkip, false, vehBatchGeos);

    g.userData._batchGeos = vehBatchGeos;
    g.userData.vehAnim = { legs: legs, wheels: wheels, exhaustPoint: exhaustPoint };
    return g;
  };

  FoundationRendererV6.prototype._syncVehicles = function (vehicles) {
    var seen = {};
    var maxVeh = this.ultraLite ? Math.min(2, vehicles.length) : (this.isFastMode ? Math.min(3, vehicles.length) : vehicles.length);
    for (var i = 0; i < maxVeh; i++) {
      var v = vehicles[i];
      var vid = String(v.id !== undefined ? v.id : ('veh_' + i));
      var kind = v.kind || 'horse_rider';
      var colorIdx = v.colorIdx || 0;
      seen[vid] = true;

      var entry = this.vehicleEntries[vid];
      if (!entry || entry.kind !== kind || entry.era !== this.currentEra || entry.colorIdx !== colorIdx) {
        var prevX = entry ? entry.curX : v.x;
        var prevZ = entry ? entry.curZ : v.z;
        var prevRot = entry ? entry.rotY : (v.rotY || 0);
        if (entry) {
          this.scene.remove(entry.group);
          if (entry.group.userData._batchGeos) disposeBatch(null, entry.group.userData._batchGeos);
        }
        var vg = this._createVehicleMesh(kind, this.currentEra, colorIdx);
        vg.position.set(prevX, getTerrainHeight(prevX, prevZ), prevZ);
        vg.rotation.y = prevRot;
        this.scene.add(vg);
        entry = {
          group: vg,
          kind: kind,
          era: this.currentEra,
          colorIdx: colorIdx,
          data: v,
          curX: prevX,
          curZ: prevZ,
          targetX: v.x,
          targetZ: v.z,
          rotY: prevRot,
          wheelPhase: v.wheelPhase || 0
        };
        this.vehicleEntries[vid] = entry;
      } else {
        if (Math.hypot(v.x - entry.curX, v.z - entry.curZ) > 10) {
          entry.curX = v.x;
          entry.curZ = v.z;
          entry.rotY = v.rotY || entry.rotY;
        }
        entry.data = v;
        entry.targetX = v.x;
        entry.targetZ = v.z;
      }
    }

    for (var oldVid in this.vehicleEntries) {
      if (!seen[oldVid]) {
        var oldVeh = this.vehicleEntries[oldVid];
        this.scene.remove(oldVeh.group);
        if (oldVeh.group && oldVeh.group.userData._batchGeos) disposeBatch(null, oldVeh.group.userData._batchGeos);
        delete this.vehicleEntries[oldVid];
      }
    }
  };

  // Fast 60fps mover sync (villagers + river ships + road vehicles, no building/terrain rebuilds)
  FoundationRendererV6.prototype.syncMovers = function (villagers, ships, vehicles) {
    if (Array.isArray(villagers)) this._syncVillagers(villagers);
    if (Array.isArray(ships)) this._syncShips(ships);
    if (Array.isArray(vehicles)) this._syncVehicles(vehicles);
  };

  // -------------------------------------------------------------------------
  // Public Control & FX Methods
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype.setBuildMode = function (buildingId) {
    var raw = buildingId ? String(buildingId) : '';
    var roadPrefix = raw.indexOf('road_tile:') === 0 ? 10 : (raw.indexOf('road:') === 0 ? 5 : 0);
    if (roadPrefix > 0) {
      var st = raw.slice(roadPrefix);
      if (st === 'erase') {
        this._roadEraseMode = true;
        this._roadStyleMode = null;
        this._buildModeIsLandmark = false;
        this.buildMode = raw;
        this._lastGhostVisible = null;
        this._lastGhostSig = '';
        this._rebuildGhostModel(raw, false);
        this._updateTerritoryRingHighlight();
        this.canvas.style.cursor = 'crosshair';
        return;
      }
      this._roadEraseMode = false;
      this._roadStyleMode = ROAD_STYLES[st] ? st : 'cobble';
      this._buildModeIsLandmark = false;
      this.buildMode = raw;
      this._lastGhostVisible = null;
      this._lastGhostSig = '';
      this._rebuildGhostModel(raw, false);
      this._updateTerritoryRingHighlight();
      this.canvas.style.cursor = 'crosshair';
      return;
    }
    this._roadEraseMode = false;
    this._roadStyleMode = null;
    this._buildModeIsLandmark = raw.indexOf('landmark:') === 0;
    this.buildMode = normalizeBuildId(buildingId);
    if (this.buildMode) {
      this._lastGhostVisible = null;
      this._lastGhostSig = '';
      this._rebuildGhostModel(this.buildMode, this._buildModeIsLandmark);
      this._updateTerritoryRingHighlight();
      this.canvas.style.cursor = 'crosshair';
    } else {
      this.ghostGroup.visible = false;
      this.ghostRingMat.opacity = 0.62;
      this._updateTerritoryRingHighlight();
      this._emitGhostValidate(false, true, null, true);
      this.canvas.style.cursor = this.cameraMode === 'pan' ? 'move' : 'grab';
    }
  };

  FoundationRendererV6.prototype.setCameraMode = function (mode) {
    this.cameraMode = mode === 'pan' ? 'pan' : 'orbit';
    if (!this.buildMode && this.canvas) {
      this.canvas.style.cursor = this.cameraMode === 'pan' ? 'move' : 'grab';
    }
  };

  FoundationRendererV6.prototype.setSelectedBuilding = function (uid) {
    this.selectedBuildingUid = uid !== undefined && uid !== null ? String(uid) : null;
    this._updateSelectionHalo();
  };

  FoundationRendererV6.prototype._updateSelectionHalo = function () {
    if (!this.selectedBuildingUid || !this.buildingEntries[this.selectedBuildingUid]) {
      this.selectionHalo.visible = false;
      return;
    }
    var entry = this.buildingEntries[this.selectedBuildingUid];
    var b = entry.data;
    var rad = b.radius || lookupBuildingRadius(b.type || b.buildingId || b.id);
    this.selectionHalo.position.set(b.x, getTerrainHeight(b.x, b.z) + 0.1, b.z);
    var s = rad / 1.55;
    this.selectionHalo.scale.set(s, s, 1);
    this.selectionHalo.visible = true;
  };

  FoundationRendererV6.prototype.setFocusActive = function (active) {
    this.focusActive = !!active;
  };

  FoundationRendererV6.prototype.setTheme = function (themeName) {
    if (THEMES[themeName]) {
      this.currentTheme = themeName;
      this._shadowDirty = true;
    }
  };

  FoundationRendererV6.prototype.adjustZoom = function (delta) {
    this.camSpherical.targetRadius = clamp(this.camSpherical.targetRadius + delta, 10, 82);
  };

  FoundationRendererV6.prototype.resetCamera = function () {
    this.targetPanX = 0;
    this.targetPanZ = 0;
    this.camSpherical.targetTheta = 0.62;
    this.camSpherical.targetPhi = 0.86;
    this.camSpherical.targetRadius = clamp(12 + this.territoryRadius * 0.92, 18, 60);
  };

  FoundationRendererV6.prototype.spawnFloatingText = function (x, z, text, color) {
    if (this.destroyed || !text) return;
    this.floatingTexts.push({
      x: x,
      y: getTerrainHeight(x, z) + 1.85,
      z: z,
      text: String(text),
      color: color || '#fff8dc',
      age: 0,
      life: 1.55
    });
  };

  FoundationRendererV6.prototype.spawnBurst = function (x, z, color) {
    if (this.destroyed) return;
    var THREE = this.THREE;
    var y = getTerrainHeight(x, z) + 0.7;
    var col = new THREE.Color(color || '#facc15');
    var mat = this.cache.mat(col.getHex(), { flatShading: true });
    var geo = this.cache.ico(0.11, 0);

    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      var spd = 1.4 + Math.random() * 2.2;
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 2.2 + Math.random() * 2.4,
        vz: Math.sin(a) * spd,
        gravity: 6.5,
        age: 0,
        life: 0.75 + Math.random() * 0.35,
        kind: 'burst'
      });
    }
  };

  FoundationRendererV6.prototype._spawnSmokePuff = function (x, y, z) {
    var maxSmoke = this.ultraLite ? 16 : (this.isFastMode ? 35 : 130);
    if (this.particles.length > maxSmoke) return;
    var mat = this.cache.mat(0xf5f2eb, { transparent: true, opacity: 0.52, roughness: 1.0 });
    var m = new this.THREE.Mesh(this.cache.ico(0.15, 0), mat);
    m.position.set(x, y, z);
    m.scale.setScalar(0.45);
    this.scene.add(m);
    this.particles.push({
      mesh: m,
      vx: 0.2 + (Math.random() - 0.5) * 0.14,
      vy: 0.72 + Math.random() * 0.25,
      vz: (Math.random() - 0.5) * 0.14,
      gravity: -0.05,
      age: 0,
      life: 1.9,
      kind: 'smoke'
    });
  };

  // -------------------------------------------------------------------------
  // 4-Season Visuals & Festival Sparkles (Zero Mesh Rebuilding!)
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._applySeasonVisuals = function (season) {
    if (!SEASON_FOLIAGE_PALETTES[season]) season = 'spring';
    this.currentSeason = season;

    var cache = this.cache;
    var fOpt = { flatShading: true, noTex: true, fxKind: 'foliage' };
    var pineSpring = [cache.mat(0x2b522e, fOpt), cache.mat(0x3a693b, fOpt), cache.mat(0x4d7e4a, fOpt)];
    var oakSpring = [cache.mat(0x46763f, fOpt), cache.mat(0x568a4b, fOpt), cache.mat(0x679c56, fOpt)];
    var cypressSpring = [cache.mat(0x284724, fOpt), cache.mat(0x32582c, fOpt), cache.mat(0x3d6834, fOpt)];

    var sakuraBlossom = [cache.mat(0xf29eb8, fOpt), cache.mat(0xf7b7cc, fOpt), cache.mat(0xfce0ea, fOpt)];
    var sakuraGreen = [cache.mat(0x538e4c, fOpt), cache.mat(0x66a35c, fOpt), cache.mat(0x7cb86e, fOpt)];
    var autumnCrimson = [cache.mat(0xb83b28, fOpt), cache.mat(0xd96b27, fOpt), cache.mat(0xe3a832, fOpt)];
    var autumnGold = [cache.mat(0xa85824, fOpt), cache.mat(0xc9822b, fOpt), cache.mat(0xe8b53a, fOpt)];
    var winterEvergreen = [cache.mat(0x44625b, fOpt), cache.mat(0xc7d8e4, fOpt), cache.mat(0xeef5fa, fOpt)];
    var winterOak = [cache.mat(0xc7d8e4, fOpt), cache.mat(0xdce8f0, fOpt), cache.mat(0xeef5fa, fOpt)];

    for (var i = 0; i < this.trees.length; i++) {
      var tree = this.trees[i];
      var meshes = tree.foliageMeshes;
      if (!meshes || !meshes.length) continue;
      var seed = tree.colorSeed || 0;
      var trio;

      if (season === 'spring') {
        trio = tree.treeType === 'pine' ? pineSpring : (tree.treeType === 'cypress' ? cypressSpring : oakSpring);
      } else if (season === 'sakura') {
        if (tree.treeType === 'cypress') trio = cypressSpring;
        else if (tree.treeType === 'pine') trio = pineSpring;
        else trio = seed > 0.8 ? sakuraGreen : sakuraBlossom;
      } else if (season === 'autumn') {
        if (tree.treeType === 'cypress') trio = cypressSpring;
        else if (tree.treeType === 'pine') trio = pineSpring;
        else trio = seed < 0.5 ? autumnCrimson : autumnGold;
      } else {
        trio = (tree.treeType === 'pine' || tree.treeType === 'cypress') ? winterEvergreen : winterOak;
      }

      for (var j = 0; j < meshes.length; j++) {
        meshes[j].material = trio[Math.min(j, trio.length - 1)];
      }
    }

    this._rebuildForestBatch();
    this._recompositePathTexture();
    this._initSeasonParticles(season);
    this._shadowDirty = true;
  };

  FoundationRendererV6.prototype.setSeason = FoundationRendererV6.prototype._applySeasonVisuals;

  FoundationRendererV6.prototype._clearSeasonParticles = function () {
    if (!this._seasonParticleGroup) return;
    while (this._seasonParticleGroup.children.length > 0) {
      this._seasonParticleGroup.remove(this._seasonParticleGroup.children[0]);
    }
    this._seasonParticles = [];
  };

  FoundationRendererV6.prototype._initSeasonParticles = function (season) {
    this._clearSeasonParticles();
    this._seasonParticleSeason = season;
    if (season === 'spring') return;

    var THREE = this.THREE;
    var cache = this.cache;
    var colors = SEASON_PARTICLE_COLORS[season];
    if (!colors || !colors.length) return;

    var geo;
    if (season === 'sakura') {
      geo = cache.box(0.14, 0.025, 0.10);
    } else if (season === 'autumn') {
      geo = cache.box(0.16, 0.03, 0.12);
    } else {
      geo = cache.ico(0.075, 0);
    }

    var mats = [];
    for (var c = 0; c < colors.length; c++) {
      mats.push(
        season === 'winter'
          ? cache.mat(colors[c], { flatShading: true, emissive: 0xdce8f0, emissiveIntensity: 0.22, roughness: 0.65 })
          : cache.mat(colors[c], { flatShading: true, roughness: 0.72 })
      );
    }

    var count = this.ultraLite ? 12 : (this.isFastMode ? 24 : 56);
    var cx = this.panX || 0;
    var cz = this.panZ || 0;
    for (var i = 0; i < count; i++) {
      var m = new THREE.Mesh(geo, mats[i % mats.length]);
      m.castShadow = false;
      m.receiveShadow = false;
      var rx = cx + (Math.random() - 0.5) * 44;
      var ry = 1.6 + Math.random() * 14.5;
      var rz = cz + (Math.random() - 0.5) * 44;
      m.position.set(rx, ry, rz);
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this._seasonParticleGroup.add(m);

      var fallSpeed = season === 'winter'
        ? (0.55 + Math.random() * 0.45)
        : (season === 'autumn' ? (0.95 + Math.random() * 0.55) : (0.72 + Math.random() * 0.45));
      this._seasonParticles.push({
        mesh: m,
        vx: season === 'sakura' ? (0.55 + Math.random() * 0.45) : (season === 'autumn' ? (0.35 + Math.random() * 0.45) : ((Math.random() - 0.5) * 0.35)),
        vy: -fallSpeed,
        vz: season === 'sakura' ? (0.25 + Math.random() * 0.35) : ((Math.random() - 0.5) * 0.35),
        phase: Math.random() * Math.PI * 2,
        swayAmp: season === 'winter' ? 0.35 : (season === 'sakura' ? 0.75 : 0.6),
        spinX: (Math.random() - 0.5) * (season === 'autumn' ? 3.4 : 2.2),
        spinY: (Math.random() - 0.5) * (season === 'autumn' ? 2.8 : 1.8)
      });
    }
  };

  FoundationRendererV6.prototype._syncSeasonalParticles = function (dt) {
    var list = this._seasonParticles;
    if (!list || !list.length || this.currentSeason === 'spring') return;

    var cx = this.panX || 0;
    var cz = this.panZ || 0;
    var tNow = this.elapsedTime;
    var halfSpan = 22;

    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var m = p.mesh;
      var sway = Math.sin(tNow * 1.6 + p.phase) * p.swayAmp;
      m.position.x += (p.vx + sway * 0.45) * dt;
      m.position.y += p.vy * dt;
      m.position.z += (p.vz + Math.cos(tNow * 1.2 + p.phase) * p.swayAmp * 0.3) * dt;

      if (this.currentSeason !== 'winter') {
        m.rotation.x += p.spinX * dt;
        m.rotation.y += p.spinY * dt;
      }

      if (m.position.y < 0.8) {
        m.position.y = 14.5 + Math.random() * 3.0;
        m.position.x = cx + (Math.random() - 0.5) * halfSpan * 2;
        m.position.z = cz + (Math.random() - 0.5) * halfSpan * 2;
      } else {
        if (m.position.x > cx + halfSpan) m.position.x -= halfSpan * 2;
        else if (m.position.x < cx - halfSpan) m.position.x += halfSpan * 2;
        if (m.position.z > cz + halfSpan) m.position.z -= halfSpan * 2;
        else if (m.position.z < cz - halfSpan) m.position.z += halfSpan * 2;
      }
    }
  };

  FoundationRendererV6.prototype._spawnFestivalSparkle = function (x, y, z) {
    var maxFest = this.isFastMode ? 45 : 150;
    if (this.destroyed || this.particles.length > maxFest) return;
    var THREE = this.THREE;
    var colors = [0xffd84d, 0xffbe2e, 0xff7aa8, 0xfff1a8];
    var geo = this.cache.ico(0.095, 0);

    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2 + Math.random() * 0.35;
      var elev = (Math.random() - 0.2) * 2.2;
      var spd = 1.2 + Math.random() * 1.8;
      var colHex = colors[i % colors.length];
      var mat = this.cache.mat(colHex, { flatShading: true, emissive: colHex, emissiveIntensity: 0.65, roughness: 0.4 });
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 1.4 + elev,
        vz: Math.sin(a) * spd,
        gravity: 2.6,
        age: 0,
        life: 0.95 + Math.random() * 0.4,
        kind: 'burst'
      });
    }
  };

  // -------------------------------------------------------------------------
  // Input Handling (360° Orbit Drag, Pan Drag, WASD/Arrows, Wheel Zoom, Click)
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._bindEvents = function () {
    var self = this;

    this._onContextMenu = function (e) {
      e.preventDefault();
    };

    // Multi-touch state: activePointers[pointerId] = { x, y, startX, startY }
    this._activePointers = {};
    this._touchG = { pinched: false, moved: false, t0: 0, lastX: 0, lastY: 0, prevDist: 0, prevMidX: 0, prevMidY: 0 };

    function touchIds() { return Object.keys(self._activePointers); }
    function worldPerPixel() {
      var fov = (self.camera && self.camera.fov ? self.camera.fov : 45) * Math.PI / 180;
      var h = self.canvas.clientHeight || 480;
      return 2 * self.camSpherical.radius * Math.tan(fov / 2) / h;
    }
    function panByPixels(dx, dy) {
      var theta = self.camSpherical.theta;
      var k = worldPerPixel();
      var rightX = Math.cos(theta), rightZ = -Math.sin(theta);
      var fwdX = -Math.sin(theta), fwdZ = -Math.cos(theta);
      self.targetPanX = clamp(self.targetPanX + (-rightX * dx + fwdX * dy) * k, -PAN_CLAMP, PAN_CLAMP);
      self.targetPanZ = clamp(self.targetPanZ + (-rightZ * dx + fwdZ * dy) * k, -PAN_CLAMP, PAN_CLAMP);
    }
    function pinchState() {
      var ids = touchIds();
      var a = self._activePointers[ids[0]], b = self._activePointers[ids[1]];
      return {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2
      };
    }
    function anchorPinch() {
      var ps = pinchState();
      self._touchG.prevDist = ps.dist;
      self._touchG.prevMidX = ps.midX;
      self._touchG.prevMidY = ps.midY;
    }

    function isRotated90() {
      return !!(self.container && self.container.closest && self.container.closest('.is-fs-css-landscape'));
    }
    function mapDelta(dx, dy) {
      return isRotated90() ? { x: dy, y: -dx } : { x: dx, y: dy };
    }
    function setPointerNdcFromClient(clientX, clientY) {
      var rect = self.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (isRotated90()) {
        var u = (clientY - rect.top) / rect.height;
        var v = 1 - (clientX - rect.left) / rect.width;
        self.pointerNDC.x = u * 2 - 1;
        self.pointerNDC.y = -(v * 2 - 1);
      } else {
        self.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        self.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      }
    }

    this._onTouchDown = function (e) {
      var G = self._touchG;
      self._activePointers[e.pointerId] = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
      var n = touchIds().length;
      if (n === 1) {
        G.pinched = false;
        G.moved = false;
        G.t0 = Date.now();
        G.lastX = e.clientX;
        G.lastY = e.clientY;
      } else {
        G.pinched = true;
        if (n === 2) anchorPinch();
      }
    };

    this._onTouchMove = function (e) {
      var P = self._activePointers[e.pointerId];
      if (!P) return;
      var G = self._touchG;
      P.x = e.clientX;
      P.y = e.clientY;
      var n = touchIds().length;
      if (n >= 2) {
        var ps = pinchState();
        if (G.prevDist > 1 && ps.dist > 1) {
          self.camSpherical.targetRadius = clamp(self.camSpherical.targetRadius * (G.prevDist / ps.dist), 10, 82);
        }
        var panD = mapDelta(ps.midX - G.prevMidX, ps.midY - G.prevMidY);
        panByPixels(panD.x, panD.y);
        G.prevDist = ps.dist;
        G.prevMidX = ps.midX;
        G.prevMidY = ps.midY;
      } else if (n === 1) {
        if (Math.hypot(e.clientX - P.startX, e.clientY - P.startY) >= 10) G.moved = true;
        var d1 = mapDelta(e.clientX - G.lastX, e.clientY - G.lastY);
        var dx = d1.x;
        var dy = d1.y;
        if (G.moved) {
          if (self.cameraMode === 'pan') {
            panByPixels(dx, dy);
          } else {
            self.camSpherical.targetTheta -= dx * 0.0075;
            self.camSpherical.targetPhi = clamp(self.camSpherical.targetPhi - dy * 0.0055, 0.34, 1.22);
          }
        }
        G.lastX = e.clientX;
        G.lastY = e.clientY;
      }
    };

    this._onTouchUp = function (e) {
      var P = self._activePointers[e.pointerId];
      if (!P) return;
      var G = self._touchG;
      delete self._activePointers[e.pointerId];
      var ids = touchIds();
      if (ids.length >= 2) {
        anchorPinch();
      } else if (ids.length === 1) {
        // 2 -> 1 finger: re-anchor so camera never jumps; this gesture can no longer be a tap
        var R = self._activePointers[ids[0]];
        G.pinched = true;
        G.lastX = R.x;
        G.lastY = R.y;
        R.startX = R.x;
        R.startY = R.y;
      } else if (e.type === 'pointerup' && !G.pinched && !G.moved && Date.now() - G.t0 < 320) {
        setPointerNdcFromClient(e.clientX, e.clientY);
        self._handleClick();
      }
    };

    this._onPointerDown = function (e) {
      if (e.pointerType === 'touch') { self._onTouchDown(e); return; }
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      if (e.button === 1) e.preventDefault();
      var isPanDrag = e.button === 2 || e.button === 1 || e.shiftKey || (e.button === 0 && self.cameraMode === 'pan');
      self._drag.active = true;
      self._drag.moved = false;
      self._drag.button = e.button;
      self._drag.mode = isPanDrag ? 'pan' : 'orbit';
      self._drag.startX = e.clientX;
      self._drag.startY = e.clientY;
      self._drag.lastX = e.clientX;
      self._drag.lastY = e.clientY;
      if (!self.buildMode) {
        self.canvas.style.cursor = isPanDrag ? 'move' : 'grabbing';
      }
    };

    this._onPointerMove = function (e) {
      self._lastPointerClientX = e.clientX;
      self._lastPointerClientY = e.clientY;
      if (e.pointerType === 'touch') {
        if (self._activePointers[e.pointerId]) {
          self._onTouchMove(e);
          if (self.buildMode && touchIds().length === 1) {
            setPointerNdcFromClient(e.clientX, e.clientY);
            self._updateGhostHover();
          }
        }
        return;
      }
      setPointerNdcFromClient(e.clientX, e.clientY);

      if (self._drag.active) {
        var md = mapDelta(e.clientX - self._drag.lastX, e.clientY - self._drag.lastY);
        var dx = md.x;
        var dy = md.y;
        if (Math.hypot(e.clientX - self._drag.startX, e.clientY - self._drag.startY) >= 6) {
          self._drag.moved = true;
        }
        if (self._drag.mode === 'pan') {
          var theta = self.camSpherical.theta;
          var panScale = self.camSpherical.radius * 0.0018;
          var rightX = Math.cos(theta);
          var rightZ = -Math.sin(theta);
          var fwdX = -Math.sin(theta);
          var fwdZ = -Math.cos(theta);
          self.targetPanX = clamp(self.targetPanX + (-rightX * dx + fwdX * dy) * panScale, -PAN_CLAMP, PAN_CLAMP);
          self.targetPanZ = clamp(self.targetPanZ + (-rightZ * dx + fwdZ * dy) * panScale, -PAN_CLAMP, PAN_CLAMP);
        } else {
          self.camSpherical.targetTheta -= dx * 0.0075;
          self.camSpherical.targetPhi = clamp(self.camSpherical.targetPhi - dy * 0.0055, 0.34, 1.22);
        }
        self._drag.lastX = e.clientX;
        self._drag.lastY = e.clientY;
      }

      if (self.buildMode) self._updateGhostHover();
    };

    this._onPointerUp = function (e) {
      if (e.pointerType === 'touch') { self._onTouchUp(e); return; }
      if (!self._drag.active) return;
      var wasLeft = self._drag.button === 0;
      self._drag.active = false;
      if (!self.buildMode) {
        self.canvas.style.cursor = self.cameraMode === 'pan' ? 'move' : 'grab';
      }

      if (wasLeft && !self._drag.moved && e.type !== 'pointercancel') {
        setPointerNdcFromClient(e.clientX, e.clientY);
        self._handleClick();
      }
    };

    this._onWheel = function (e) {
      e.preventDefault();
      var step = Math.max(1.85, self.camSpherical.radius * 0.085);
      self.adjustZoom(Math.sign(e.deltaY) * step);
    };

    this._onKeyDown = function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
        return;
      }
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[role="tablist"]')) {
        return;
      }
      var k = e.key ? e.key.toLowerCase() : '';
      if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
        self._keysHeld[k] = true;
      }
    };

    this._onKeyUp = function (e) {
      var k = e.key ? e.key.toLowerCase() : '';
      if (self._keysHeld[k]) delete self._keysHeld[k];
    };

    this._onBlur = function () {
      self._keysHeld = {};
    };

    this._onResize = function () { self.resize(); };

    this._onContextLost = function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      self._contextLost = true;
      if (typeof self.callbacks.onContextLost === 'function') {
        try { self.callbacks.onContextLost(e); } catch (cbErr) {}
      }
    };

    this._onContextRestored = function (e) {
      self._contextLost = false;
      self._cityBatchDirty = true;
      self._shadowDirty = true;
      if (self.terrainTexture) self.terrainTexture.needsUpdate = true;
      if (typeof self.callbacks.onContextRestored === 'function') {
        try { self.callbacks.onContextRestored(e); } catch (cbErr) {}
      }
    };

    this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    global.addEventListener('pointermove', this._onPointerMove);
    global.addEventListener('pointerup', this._onPointerUp);
    global.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    global.addEventListener('keydown', this._onKeyDown);
    global.addEventListener('keyup', this._onKeyUp);
    global.addEventListener('blur', this._onBlur);
    global.addEventListener('resize', this._onResize);

    if (typeof global.ResizeObserver === 'function') {
      this._resizeObserver = new global.ResizeObserver(function () { self.resize(); });
      this._resizeObserver.observe(this.container);
    }
  };

  FoundationRendererV6.prototype._updateGhostHover = function () {
    if (!this.buildMode) {
      this.ghostGroup.visible = false;
      this._emitGhostValidate(false, true, null);
      return;
    }
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    var hits = this.raycaster.intersectObject(this.terrainMesh, false);
    if (hits.length > 0) {
      var pt = hits[0].point;
      this.ghostGroup.visible = true;

      if (this._roadEraseMode) {
        this.ghostGroup.position.set(pt.x, pt.y, pt.z);
        this.ghostModelContainer.rotation.y = 0;
        var ev = this._validatePlacement(pt.x, pt.z, this.buildMode);
        if (ev.valid) {
          this.ghostRingMat.color.setHex(0x22c55e);
          this.ghostRingMat.opacity = 0.78;
          if (this._ghostPreviewMat) {
            this._ghostPreviewMat.color.setHex(0xf59e0b);
            this._ghostPreviewMat.opacity = 0.52;
          }
        } else if (ev.reason === '강·다리는 지울 수 없어요') {
          this.ghostRingMat.color.setHex(0xef4444);
          this.ghostRingMat.opacity = 0.28;
          if (this._ghostPreviewMat) {
            this._ghostPreviewMat.color.setHex(0xef4444);
            this._ghostPreviewMat.opacity = 0.20;
          }
        } else {
          this.ghostRingMat.color.setHex(0xef4444);
          this.ghostRingMat.opacity = 0.72;
          if (this._ghostPreviewMat) {
            this._ghostPreviewMat.color.setHex(0xef4444);
            this._ghostPreviewMat.opacity = 0.45;
          }
        }
        this._emitGhostValidate(true, ev.valid, ev.reason);
        return;
      }

      if (this._roadStyleMode) {
        this.ghostGroup.position.set(pt.x, pt.y, pt.z);
        var bestDist = 3.5;
        var bestAng = Math.atan2(-pt.x, -pt.z);
        for (var ri = 0; ri < this.roadTiles.length; ri++) {
          var rt = this.roadTiles[ri];
          var d = Math.hypot(pt.x - rt.x, pt.z - rt.z);
          if (d > 0.25 && d < bestDist) {
            bestDist = d;
            bestAng = Math.atan2(pt.x - rt.x, pt.z - rt.z);
          }
        }
        this.ghostModelContainer.rotation.y = bestAng;
      } else if (isRiversideBuilding(this.buildMode)) {
        var rx = getRiverCenter(pt.z);
        var side = pt.x < rx ? -1 : 1;
        var gx = Math.abs(pt.x - rx) <= 5.8 ? rx + side * 3.6 : pt.x;
        this.ghostGroup.position.set(gx, getTerrainHeight(gx, pt.z), pt.z);
        this.ghostModelContainer.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        this.ghostGroup.position.set(pt.x, pt.y, pt.z);
        this.ghostModelContainer.rotation.y = Math.atan2(-pt.x, -pt.z);
      }

      var v = this._validatePlacement(pt.x, pt.z, this.buildMode);
      var valid = v.valid;
      this.ghostRingMat.color.setHex(valid ? 0x22c55e : 0xef4444);
      this.ghostRingMat.opacity = valid ? 0.72 : 0.82;
      if (this._ghostPreviewMat) {
        this._ghostPreviewMat.color.setHex(valid ? 0x22c55e : 0xef4444);
        if (this._ghostPreviewMat.emissive) {
          this._ghostPreviewMat.emissive.setHex(valid ? 0x15803d : 0xb91c1c);
        }
      }
      this._emitGhostValidate(true, valid, v.reason);
    } else {
      this.ghostGroup.visible = false;
      this._emitGhostValidate(false, true, null);
    }
  };

  FoundationRendererV6.prototype._handleClick = function () {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.buildMode) {
      var gHits = this.raycaster.intersectObject(this.terrainMesh, false);
      if (gHits.length > 0 && typeof this.callbacks.onGroundClick === 'function') {
        this.callbacks.onGroundClick(gHits[0].point.x, gHits[0].point.z);
      }
      return;
    }

    var hitMeshes = [];
    for (var uid in this.buildingEntries) {
      if (this.buildingEntries[uid].hitMesh) hitMeshes.push(this.buildingEntries[uid].hitMesh);
    }
    var bHits = this.raycaster.intersectObjects(hitMeshes, false);
    if (bHits.length > 0) {
      if (typeof this.callbacks.onBuildingClick === 'function') {
        this.callbacks.onBuildingClick(bHits[0].object.userData.buildingUid);
      }
      return;
    }

    var tHits = this.raycaster.intersectObject(this.terrainMesh, false);
    if (tHits.length > 0 && typeof this.callbacks.onGroundClick === 'function') {
      this.callbacks.onGroundClick(tHits[0].point.x, tHits[0].point.z);
    }
  };

  // -------------------------------------------------------------------------
  // Animation Loop (60fps) + Serene 2D Projected Overlay
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._updateCameraPosition = function (lerpAlpha) {
    var s = this.camSpherical;
    s.theta = lerp(s.theta, s.targetTheta, lerpAlpha);
    s.phi = lerp(s.phi, s.targetPhi, lerpAlpha);
    s.radius = lerp(s.radius, s.targetRadius, lerpAlpha);

    this.panX = lerp(this.panX, this.targetPanX, lerpAlpha);
    this.panZ = lerp(this.panZ, this.targetPanZ, lerpAlpha);
    this.camTarget.set(this.panX, 0.9, this.panZ);

    var sinPhi = Math.sin(s.phi);
    this.camera.position.set(
      this.camTarget.x + s.radius * sinPhi * Math.sin(s.theta),
      this.camTarget.y + s.radius * Math.cos(s.phi),
      this.camTarget.z + s.radius * sinPhi * Math.cos(s.theta)
    );
    this.camera.lookAt(this.camTarget);
  };

  FoundationRendererV6.prototype._animate = function (now) {
    if (this.destroyed) return;
    this._rafId = global.requestAnimationFrame(this._animateBound);

    this._frameCounter++;
    var dt = Math.min(Math.max((now - this._lastFrameTime) / 1000, 0), 0.05);
    this._lastFrameTime = now;
    this.elapsedTime += dt;

    if (typeof this.callbacks.onTick === 'function') {
      this.callbacks.onTick(dt);
    }

    if (this.focusActive && !this._drag.active) {
      this.camSpherical.targetTheta += dt * 0.06;
    }

    // Smooth WASD / Arrow-key camera panning relative to camera yaw
    var kFwd = (this._keysHeld.w || this._keysHeld.arrowup ? 1 : 0) - (this._keysHeld.s || this._keysHeld.arrowdown ? 1 : 0);
    var kRight = (this._keysHeld.d || this._keysHeld.arrowright ? 1 : 0) - (this._keysHeld.a || this._keysHeld.arrowleft ? 1 : 0);
    if (kFwd !== 0 || kRight !== 0) {
      var kSpeed = Math.max(10, this.camSpherical.radius * 0.65) * dt;
      var th = this.camSpherical.theta;
      var rx = Math.cos(th);
      var rz = -Math.sin(th);
      var fx = -Math.sin(th);
      var fz = -Math.cos(th);
      this.targetPanX = clamp(this.targetPanX + (rx * kRight + fx * kFwd) * kSpeed, -PAN_CLAMP, PAN_CLAMP);
      this.targetPanZ = clamp(this.targetPanZ + (rz * kRight + fz * kFwd) * kSpeed, -PAN_CLAMP, PAN_CLAMP);
    }

    this._updateCameraPosition(Math.min(1, dt * 8.5));
    this._applyThemeLerp(dt);

    if (Math.abs(this.visualTerritoryRadius - this.territoryRadius) > 0.02) {
      this.visualTerritoryRadius = lerp(this.visualTerritoryRadius, this.territoryRadius, Math.min(1, dt * 3.5));
      this._updateTerritoryRing(this.visualTerritoryRadius);
    }

    // River water animation (GPU shader system or fallback CPU/Lambert path)
    if (this._waterSystem) {
      var wSunDir = this._fxSharedUniforms
        ? this._fxSharedUniforms.uTdvSunDir.value
        : this._tmpVec3.copy(this.sunLight.position).normalize();
      var wMieColor = this._fxSharedUniforms ? this._fxSharedUniforms.uTdvMieColor.value : 0xffdca8;
      var wMieStrength = this._fxSharedUniforms ? this._fxSharedUniforms.uTdvMieStrength.value : 0.26;
      this._waterSystem.update(
        this.elapsedTime,
        wSunDir,
        this.sunLight.color,
        this.scene.fog.color,
        this.scene.fog.density,
        wMieColor,
        wMieStrength
      );
    } else if (this.isFastMode) {
      if (this.waterMat && this.waterMat.emissiveIntensity !== undefined) {
        this.waterMat.emissiveIntensity = 0.85 + Math.sin(this.elapsedTime * 1.9) * 0.22;
        this.waterMat.opacity = 0.82 + Math.cos(this.elapsedTime * 1.3) * 0.03;
      }
    } else if (!this.isMobile || (this._frameCounter % 2 === 0)) {
      var wPos = this.waterMesh.geometry.attributes.position;
      for (var wi = 0; wi < wPos.count; wi++) {
        var ripple = Math.sin(wPos.getZ(wi) * 0.9 - this.elapsedTime * 2.4 + wPos.getX(wi) * 0.6) * 0.028;
        wPos.setY(wi, this._waterBaseY[wi] + ripple);
      }
      wPos.needsUpdate = true;
    }

    if (this._volumetricSystem) {
      this._volumetricSystem.update(this.elapsedTime, this.sunLight.position, this.currentTheme, this.focusActive);
    }

    // Building animations (spinners, waterwheels, glowEmbers, banners, chimneys, clockHands, sparkles)
    this.smokeTimer += dt;
    var smokeInterval = this.isFastMode ? 1.6 : 0.7;
    var emitSmoke = this.smokeTimer >= smokeInterval;
    if (emitSmoke) this.smokeTimer = 0;
    var tNow = this.elapsedTime;

    for (var ai = 0; ai < this._animatedBuildings.length; ai++) {
      var entry = this._animatedBuildings[ai];
      var anim = entry.group.userData.anim;
      if (!anim) continue;

      if (anim.spinners) {
        for (var sp = 0; sp < anim.spinners.length; sp++) {
          var sItem = anim.spinners[sp];
          var sMesh = sItem.mesh || sItem.obj;
          if (!sMesh) continue;
          var axis = sItem.axis || 'z';
          var spd = sItem.speed !== undefined ? sItem.speed : 1.0;
          if (axis === 'y') sMesh.rotation.y += dt * spd;
          else if (axis === 'x') sMesh.rotation.x += dt * spd;
          else sMesh.rotation.z -= dt * spd;
        }
      }

      if (anim.waterwheels) {
        for (var ww = 0; ww < anim.waterwheels.length; ww++) {
          var wItem = anim.waterwheels[ww];
          var wMesh = wItem.mesh || wItem;
          if (!wMesh || !wMesh.rotation) continue;
          var wSpd = wItem.speed !== undefined ? wItem.speed : 1.6;
          var wAxis = wItem.axis || 'x';
          if (wAxis === 'z') wMesh.rotation.z -= dt * wSpd;
          else if (wAxis === 'y') wMesh.rotation.y -= dt * wSpd;
          else wMesh.rotation.x -= dt * wSpd;
        }
      }

      if (anim.glowEmbers) {
        for (var ge = 0; ge < anim.glowEmbers.length; ge++) {
          var emMesh = anim.glowEmbers[ge].mesh || anim.glowEmbers[ge];
          if (emMesh && emMesh.material && emMesh.material.emissiveIntensity !== undefined) {
            emMesh.material.emissiveIntensity = 0.9 + Math.sin(tNow * 6.8 + ge * 1.7) * 0.45;
          }
        }
      }

      if (anim.banners) {
        for (var bn = 0; bn < anim.banners.length; bn++) {
          var bItem = anim.banners[bn];
          var bMesh = bItem.mesh || bItem;
          if (!bMesh || !bMesh.rotation) continue;
          if (bMesh.userData._baseRotY === undefined) bMesh.userData._baseRotY = bMesh.rotation.y;
          var phase = bItem.phase !== undefined ? bItem.phase : bn;
          bMesh.rotation.y = bMesh.userData._baseRotY + Math.sin(tNow * 3.4 + phase) * 0.2;
        }
      }

      if (anim.clockHands) {
        for (var ch = 0; ch < anim.clockHands.length; ch++) {
          var cItem = anim.clockHands[ch];
          var cSpd = cItem.speed !== undefined ? cItem.speed : 0.35;
          if (cItem.minute) cItem.minute.rotation.z -= dt * cSpd;
          if (cItem.hour) cItem.hour.rotation.z -= dt * (cSpd / 12);
          if (cItem.mesh) cItem.mesh.rotation.z -= dt * cSpd;
        }
      }

      if (anim.sparkles) {
        for (var sk = 0; sk < anim.sparkles.length; sk++) {
          var sObj = anim.sparkles[sk];
          var pulse = 0.85 + Math.sin(tNow * 5.2 + sk) * 0.22;
          sObj.scale.set(pulse, 0.9 + Math.cos(tNow * 6.0) * 0.25, pulse);
        }
      }

      var smokeList = anim.chimneys && anim.chimneys.length > 0 ? anim.chimneys : anim.smokePoints;
      if (emitSmoke && smokeList && smokeList.length > 0) {
        for (var sm = 0; sm < smokeList.length; sm++) {
          var wp = smokeList[sm];
          this._tmpVec3.set(wp.x, wp.y, wp.z);
          entry.group.localToWorld(this._tmpVec3);
          this._spawnSmokePuff(this._tmpVec3.x, this._tmpVec3.y, this._tmpVec3.z);
        }
      }
    }

    // 3D River Trading Ships: 60fps exponential smoothing, tangent alignment, wave bob, roll, wakes & steam
    for (var sid in this.shipEntries) {
      var se = this.shipEntries[sid];
      var sData = se.data;
      var shipAlpha = 1 - Math.exp(-14.0 * dt);
      var prevSX = se.curX;
      var prevSZ = se.curZ;
      se.curX = lerp(se.curX, se.targetX, shipAlpha);
      se.curZ = lerp(se.curZ, se.targetZ, shipAlpha);

      var moveSX = se.curX - prevSX;
      var moveSZ = se.curZ - prevSZ;
      var shipMoveSpeed = dt > 0.0001 ? Math.hypot(moveSX, moveSZ) / dt : 0;
      var isDocked = sData.state === 'docked';

      var sDir = sData.dir >= 0 ? 1 : -1;
      var tanDx = getRiverCenter(se.curZ + sDir * 0.65) - getRiverCenter(se.curZ - sDir * 0.65);
      var riverRot = Math.atan2(tanDx, sDir * 1.3);
      var desiredRot = (!isDocked && shipMoveSpeed > 0.35) ? Math.atan2(moveSX, moveSZ) : riverRot;
      var rotDiff = Math.atan2(Math.sin(desiredRot - se.rotY), Math.cos(desiredRot - se.rotY));
      se.rotY += rotDiff * (1 - Math.exp(-4.8 * dt));

      var speedNorm = clamp(shipMoveSpeed / 2.2, 0, 1);
      var bobAmp = 0.016 + speedNorm * 0.018;
      var rollAmp = 0.02 + speedNorm * 0.028;
      var waveBob = Math.sin(tNow * 2.3 + se.phase) * bobAmp;
      se.group.position.set(se.curX, -0.02 + waveBob, se.curZ);
      se.group.rotation.y = se.rotY;
      se.group.rotation.z = Math.sin(tNow * 1.85 + se.phase) * rollAmp - clamp(rotDiff, -0.4, 0.4) * 0.14;
      se.group.rotation.x = Math.cos(tNow * 2.0 + se.phase) * (bobAmp * 0.65);

      var sAnim = se.group.userData.shipAnim;
      if (sAnim) {
        if (sAnim.paddlewheels && sAnim.paddlewheels.length > 0) {
          var pwSpd = 0.35 + speedNorm * 5.2;
          for (var pw = 0; pw < sAnim.paddlewheels.length; pw++) {
            sAnim.paddlewheels[pw].rotation.x += dt * pwSpd;
          }
        }
        if (sAnim.banners && sAnim.banners.length > 0) {
          for (var sb = 0; sb < sAnim.banners.length; sb++) {
            sAnim.banners[sb].rotation.y = Math.sin(tNow * 4.2 + se.phase + sb) * 0.24;
          }
        }
        if (emitSmoke && sAnim.smokePoints && sAnim.smokePoints.length > 0) {
          for (var ssp = 0; ssp < sAnim.smokePoints.length; ssp++) {
            var spPt = sAnim.smokePoints[ssp];
            this._tmpVec3.set(spPt.x, spPt.y, spPt.z);
            se.group.localToWorld(this._tmpVec3);
            this._spawnSmokePuff(this._tmpVec3.x, this._tmpVec3.y, this._tmpVec3.z);
          }
        }
      }

      if (!isDocked && speedNorm > 0.2) {
        se.wakeTimer += dt * (0.45 + speedNorm * 0.85);
        if (se.wakeTimer >= 0.36) {
          se.wakeTimer = 0;
          this._spawnShipWake(se.curX, se.curZ, se.rotY);
        }
      }
    }

    // Animated trailing water-wake rings
    for (var wk = this.shipWakes.length - 1; wk >= 0; wk--) {
      var wake = this.shipWakes[wk];
      wake.age += dt;
      if (wake.age >= wake.life) {
        this.scene.remove(wake.mesh);
        wake.mat.dispose();
        this.shipWakes.splice(wk, 1);
        continue;
      }
      var wpProg = wake.age / wake.life;
      var sc = 0.7 + wpProg * 2.2;
      wake.mesh.scale.set(sc, sc * 1.15, 1);
      wake.mat.opacity = (1 - wpProg) * 0.4;
    }

    // Post-demolition tree regrowth (only actively regrowing trees, baked back into forest batch on completion)
    if (this._regrowingTrees && this._regrowingTrees.length > 0) {
      var finishedRegrow = false;
      for (var ti = this._regrowingTrees.length - 1; ti >= 0; ti--) {
        var tr = this._regrowingTrees[ti];
        if (!tr || tr.cleared) {
          this._regrowingTrees.splice(ti, 1);
          continue;
        }
        tr.regrowProg = Math.min(1, (tr.regrowProg || 0) + dt * 0.9);
        var regEase = 1 - Math.pow(1 - tr.regrowProg, 3);
        tr.group.scale.setScalar((tr.baseScale || 1) * (0.08 + 0.92 * regEase));
        if (tr.regrowProg >= 1) {
          tr.group.scale.setScalar(tr.baseScale || 1);
          if (tr.inRegrowScene && this._regrowTreeGroup) {
            this._regrowTreeGroup.remove(tr.group);
            tr.inRegrowScene = false;
          }
          this._regrowingTrees.splice(ti, 1);
          finishedRegrow = true;
        }
      }
      if (finishedRegrow) {
        this._rebuildForestBatch();
      }
    }

    if (this.selectionHalo.visible) {
      this.selectionHaloMat.opacity = 0.55 + Math.sin(tNow * 4.0) * 0.22;
    }

    // Villager walking & bobbing (60fps exponential damping + smooth start/stop stride easing)
    var vPosAlpha = 1 - Math.exp(-16.0 * dt);
    var vRotAlpha = 1 - Math.exp(-9.5 * dt);
    var vBlendAlpha = 1 - Math.exp(-8.5 * dt);
    for (var vid in this.villagerEntries) {
      var ve = this.villagerEntries[vid];
      var prevVX = ve.curX;
      var prevVZ = ve.curZ;
      ve.curX = lerp(ve.curX, ve.targetX, vPosAlpha);
      ve.curZ = lerp(ve.curZ, ve.targetZ, vPosAlpha);

      var stepDx = ve.curX - prevVX;
      var stepDz = ve.curZ - prevVZ;
      var curSpeed = dt > 0.0001 ? Math.hypot(stepDx, stepDz) / dt : 0;
      var targetMoveBlend = clamp(curSpeed / 1.15, 0, 1);
      ve.moveBlend = lerp(ve.moveBlend || 0, targetMoveBlend, vBlendAlpha);

      if (curSpeed > 0.08) {
        var desiredAngle = Math.atan2(stepDx, stepDz);
        var angleDiff = Math.atan2(Math.sin(desiredAngle - ve.facing), Math.cos(desiredAngle - ve.facing));
        ve.facing += angleDiff * vRotAlpha;
        ve.walkPhase += dt * (7.0 + ve.moveBlend * 5.2);
      }

      var vy = getTerrainHeight(ve.curX, ve.curZ);
      var bob = Math.abs(Math.sin(ve.walkPhase)) * 0.065 * ve.moveBlend;
      ve.group.position.set(ve.curX, vy + bob, ve.curZ);
      ve.group.rotation.y = ve.facing;
      ve.group.rotation.z = Math.sin(ve.walkPhase) * 0.045 * ve.moveBlend;

      // Articulated leg & arm stride animation
      var limbs = ve.group.userData.limbs;
      if (limbs) {
        var stride = Math.sin(ve.walkPhase) * 0.62 * ve.moveBlend;
        limbs.leftLeg.rotation.x = stride;
        limbs.rightLeg.rotation.x = -stride;
        var isCarrying = ve.group.userData.carryMesh && ve.group.userData.carryMesh.visible;
        if (isCarrying) {
          limbs.leftArm.rotation.x = -0.78 + stride * 0.14;
          limbs.rightArm.rotation.x = -0.78 - stride * 0.14;
        } else {
          limbs.leftArm.rotation.x = -stride * 0.72;
          limbs.rightArm.rotation.x = ve.group.userData.hasParasol ? (-0.28 + stride * 0.12) : (stride * 0.72);
        }
      }
    }

    // Road Vehicles: 60fps exponential damping, smooth heading, trotting legs & spinning wheels
    var vehAlpha = 1 - Math.exp(-15.0 * dt);
    var vehRotAlpha = 1 - Math.exp(-9.0 * dt);
    for (var vehId in this.vehicleEntries) {
      var vhe = this.vehicleEntries[vehId];
      var prevVhX = vhe.curX;
      var prevVhZ = vhe.curZ;
      vhe.curX = lerp(vhe.curX, vhe.targetX, vehAlpha);
      vhe.curZ = lerp(vhe.curZ, vhe.targetZ, vehAlpha);

      var vDx = vhe.curX - prevVhX;
      var vDz = vhe.curZ - prevVhZ;
      var vSpd = dt > 0.0001 ? Math.hypot(vDx, vDz) / dt : 0;
      var vNorm = clamp(vSpd / 2.2, 0, 1);

      var wantRot = vSpd > 0.12 ? Math.atan2(vDx, vDz) : (vhe.data.rotY !== undefined ? vhe.data.rotY : vhe.rotY);
      var vDiff = Math.atan2(Math.sin(wantRot - vhe.rotY), Math.cos(wantRot - vhe.rotY));
      vhe.rotY += vDiff * vehRotAlpha;
      vhe.wheelPhase += dt * (vSpd * 3.8);

      var vhY = getTerrainHeight(vhe.curX, vhe.curZ);
      var bounce = Math.abs(Math.sin(vhe.wheelPhase * 1.3)) * 0.018 * vNorm;
      vhe.group.position.set(vhe.curX, vhY + bounce, vhe.curZ);
      vhe.group.rotation.y = vhe.rotY;

      var vAnim = vhe.group.userData.vehAnim;
      if (vAnim) {
        if (vAnim.wheels.length > 0) {
          for (var wl = 0; wl < vAnim.wheels.length; wl++) {
            vAnim.wheels[wl].rotation.x += dt * vSpd * 3.8;
          }
        }
        if (vAnim.legs.length === 4) {
          var trot = Math.sin(vhe.wheelPhase * 1.45) * 0.55 * vNorm;
          vAnim.legs[0].rotation.x = trot;
          vAnim.legs[1].rotation.x = -trot;
          vAnim.legs[2].rotation.x = -trot;
          vAnim.legs[3].rotation.x = trot;
        }
        if (emitSmoke && vAnim.exhaustPoint && vSpd > 0.2 && Math.random() < 0.35) {
          var ep = vAnim.exhaustPoint;
          this._tmpVec3.set(ep.x, ep.y, ep.z);
          vhe.group.localToWorld(this._tmpVec3);
          this._spawnSmokePuff(this._tmpVec3.x, this._tmpVec3.y, this._tmpVec3.z);
        }
      }
    }

    this._syncSeasonalParticles(dt);

    // Festival celebratory golden/rose sparkle bursts above the central plaza
    if (this.festivalActive) {
      this._festivalSparkleTimer += dt;
      if (this._festivalSparkleTimer >= 1.4) {
        this._festivalSparkleTimer = 0;
        var fx = (Math.random() - 0.5) * 4.4;
        var fz = (Math.random() - 0.5) * 4.4;
        var fy = getTerrainHeight(fx, fz) + 5.6 + Math.random() * 2.4;
        this._spawnFestivalSparkle(fx, fy, fz);
      }
    } else {
      this._festivalSparkleTimer = 0;
    }

    // Particles
    for (var pi = this.particles.length - 1; pi >= 0; pi--) {
      var ptc = this.particles[pi];
      ptc.age += dt;
      if (ptc.age >= ptc.life) {
        this.scene.remove(ptc.mesh);
        this.particles.splice(pi, 1);
        continue;
      }
      var prog = ptc.age / ptc.life;
      ptc.vy -= ptc.gravity * dt;
      ptc.mesh.position.x += ptc.vx * dt;
      ptc.mesh.position.y += ptc.vy * dt;
      ptc.mesh.position.z += ptc.vz * dt;
      if (ptc.kind === 'smoke') {
        ptc.mesh.scale.setScalar(0.45 + prog * 1.45);
      } else {
        ptc.mesh.rotation.x += dt * 5;
        ptc.mesh.rotation.y += dt * 4;
        ptc.mesh.scale.setScalar(Math.max(0.01, 1 - prog));
      }
    }

    if (this.renderer.shadowMap.enabled) {
      if (this.isMobile) {
        if (this._shadowDirty || (this._frameCounter % 6 === 0)) {
          this.renderer.shadowMap.needsUpdate = true;
          this._shadowDirty = false;
        }
      } else if (this._shadowDirty) {
        this._shadowDirty = false;
      }
    } else {
      this._shadowDirty = false;
    }

    if (!this._contextLost) {
      if (this._cityBatchDirty) {
        this._rebuildCityStaticBatch();
      }
      if (this._waterSystem && !this.isFastMode) {
        var hiddenList = this._reflHiddenList || (this._reflHiddenList = []);
        hiddenList.length = 0;
        if (this._volumetricSystem && this._volumetricSystem.group) hiddenList.push(this._volumetricSystem.group);
        if (this.selectionHalo) hiddenList.push(this.selectionHalo);
        if (this.ghostGroup) hiddenList.push(this.ghostGroup);
        if (this.territoryLine) hiddenList.push(this.territoryLine);
        if (this.territoryBandMesh) hiddenList.push(this.territoryBandMesh);
        this._waterSystem.renderReflection(this.scene, this.camera, hiddenList);
      }
      if (this._bloomComposer && !this.isFastMode) {
        this._bloomComposer.setTheme(this.currentTheme, dt, this.focusActive);
        this._bloomComposer.render(this.scene, this.camera);
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      this._renderedFrameCount++;
      if (!this._firstFramesNotified && this._renderedFrameCount >= 2) {
        this._firstFramesNotified = true;
        if (typeof this.callbacks.onFirstFramesReady === 'function') {
          try {
            this.callbacks.onFirstFramesReady({
              qualityMode: this.qualityMode,
              ultraLite: this.ultraLite
            });
          } catch (cbErr) {}
        }
      }
    }
    this._renderOverlay2D(dt);
  };

  FoundationRendererV6.prototype._projectToScreen = function (x, y, z) {
    var v = this._tmpVec3.set(x, y, z);
    v.project(this.camera);
    if (v.z > 1) return null;
    return {
      x: (v.x * 0.5 + 0.5) * this.overlayWidth,
      y: (-v.y * 0.5 + 0.5) * this.overlayHeight
    };
  };

  FoundationRendererV6.prototype._renderOverlay2D = function (dt) {
    var ctx = this.overlayCtx;
    if (this.floatingTexts.length === 0) {
      if (this._overlayWasDrawn) {
        ctx.clearRect(0, 0, this.overlayWidth, this.overlayHeight);
        this._overlayWasDrawn = false;
      }
      return;
    }

    ctx.clearRect(0, 0, this.overlayWidth, this.overlayHeight);
    var drewAny = false;

    // Serene diorama view: ONLY user-action floating texts (villager speech/trade bubbles disabled)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13.5px Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif';

    for (var fi = this.floatingTexts.length - 1; fi >= 0; fi--) {
      var ft = this.floatingTexts[fi];
      ft.age += dt;
      if (ft.age >= ft.life) {
        this.floatingTexts.splice(fi, 1);
        continue;
      }
      var t = ft.age / ft.life;
      var easeOut = 1 - Math.pow(1 - t, 2);
      var fp = this._projectToScreen(ft.x, ft.y + easeOut * 1.85, ft.z);
      if (!fp) continue;

      var alpha = t < 0.15 ? t / 0.15 : t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(28, 22, 16, 0.75)';
      ctx.strokeText(ft.text, fp.x, fp.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fp.x, fp.y);
      ctx.restore();
      drewAny = true;
    }

    this._overlayWasDrawn = drewAny;
  };

  // -------------------------------------------------------------------------
  // Resize & Cleanup
  // -------------------------------------------------------------------------
  FoundationRendererV6.prototype._syncOverlaySize = function (w, h) {
    var dpr = this.isFastMode ? 1 : Math.min(global.devicePixelRatio || 1, this.isMobile ? 1.25 : 2);
    this.overlayWidth = w;
    this.overlayHeight = h;
    this.overlayCanvas.width = Math.max(1, Math.floor(w * dpr));
    this.overlayCanvas.height = Math.max(1, Math.floor(h * dpr));
    this.overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._overlayWasDrawn = false;
  };

  FoundationRendererV6.prototype.resize = function () {
    if (this.destroyed || !this.container) return;
    var w = this.container.clientWidth || 720;
    var h = this.container.clientHeight || 480;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this._bloomComposer) this._bloomComposer.resize(w, h);
    this._syncOverlaySize(w, h);
  };

  FoundationRendererV6.prototype.getPerfStats = function () {
    var info = this.renderer && this.renderer.info ? this.renderer.info : null;
    return {
      calls: info && info.render ? info.render.calls : 0,
      triangles: info && info.render ? info.render.triangles : 0,
      geometries: info && info.memory ? info.memory.geometries : 0,
      textures: info && info.memory ? (info.memory.textures || 0) : 0,
      programs: info && info.programs ? info.programs.length : 0,
      qualityMode: this.qualityMode,
      ultraLite: this.ultraLite,
      shadowsEnabled: !!(this.renderer && this.renderer.shadowMap && this.renderer.shadowMap.enabled),
      cityBatchMeshes: this._cityStaticBatchGroup ? this._cityStaticBatchGroup.children.length : 0,
      forestBatchMeshes: this._forestBatchGroup ? this._forestBatchGroup.children.length : 0,
      propsBatchMeshes: this._propsBatchGroup ? this._propsBatchGroup.children.length : 0,
      animBuildings: this._animatedBuildings ? this._animatedBuildings.length : 0,
      totalBuildings: Object.keys(this.buildingEntries).length,
      fx: {
        proceduralNoise: !this.ultraLite && !!(global.TDVGraphicsFX && global.TDVGraphicsFX.noise),
        normalMapping: !this.isFastMode && !this.ultraLite && !!(this._terrainDetailMaps || Object.keys((this.cache && this.cache.surfaceMaps) || {}).length > 0),
        roughnessMap: !this.isFastMode && !this.ultraLite && !!(this._terrainDetailMaps || Object.keys((this.cache && this.cache.surfaceMaps) || {}).length > 0),
        ambientOcclusion: !this.ultraLite,
        softShadows: !this.isFastMode && !!(this.sunLight && this.sunLight.castShadow),
        subsurfaceScattering: !this.isFastMode && !this.ultraLite && !!this._fxSharedUniforms,
        planarReflection: !this.isFastMode && !this.ultraLite && !!this._waterSystem,
        waterCaustics: !this.ultraLite && !!this._waterSystem,
        fresnelRim: !this.ultraLite && (!!this._fxSharedUniforms || !!this._waterSystem),
        volumetric: !this.ultraLite && !!this._volumetricSystem,
        atmosphericFog: !this.ultraLite && (!!this._fxSharedUniforms || !!this._waterSystem),
        emissiveBloom: !this.isFastMode && !this.ultraLite && !!this._bloomComposer,
        acesToneMapping: !!(this.renderer && this.renderer.toneMapping === this.THREE.ACESFilmicToneMapping) || !!this._bloomComposer,
        halfFloatBloom: !!(this._bloomComposer && this._bloomComposer.info && this._bloomComposer.info.halfFloat),
        msaaSamples: (this._bloomComposer && this._bloomComposer.info) ? this._bloomComposer.info.msaaSamples : 0,
        surfaceMapCount: Object.keys((this.cache && this.cache.surfaceMaps) || {}).length
      }
    };
  };

  FoundationRendererV6.prototype.destroy = function () {
    if (this.destroyed) return;
    this.destroyed = true;

    if (this._rafId) {
      global.cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
    if (this._terrainRecompositeTimer) {
      global.clearTimeout(this._terrainRecompositeTimer);
      this._terrainRecompositeTimer = null;
    }
    if (this._terrainFallbackTimer) {
      global.clearTimeout(this._terrainFallbackTimer);
      this._terrainFallbackTimer = null;
    }

    this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
    this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored, false);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    global.removeEventListener('pointermove', this._onPointerMove);
    global.removeEventListener('pointerup', this._onPointerUp);
    global.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    global.removeEventListener('keydown', this._onKeyDown);
    global.removeEventListener('keyup', this._onKeyUp);
    global.removeEventListener('blur', this._onBlur);
    global.removeEventListener('resize', this._onResize);
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }

    for (var wk = 0; wk < this.shipWakes.length; wk++) {
      this.scene.remove(this.shipWakes[wk].mesh);
      this.shipWakes[wk].mat.dispose();
    }
    this.shipWakes = [];

    if (this._seasonParticleGroup) {
      this._clearSeasonParticles();
    }

    // Dispose all static batches & per-building merged / uncached geometries
    disposeBatch(this._cityStaticBatchGroup, this._cityBatchGeos);
    disposeBatch(this._forestBatchGroup, this._forestBatchGeos);
    disposeBatch(this._propsBatchGroup, this._propsBatchGeos);
    disposeBatch(this.ghostModelContainer, this._ghostBatchGeos);
    for (var bUid in this.buildingEntries) {
      this._removeBuildingEntry(this.buildingEntries[bUid]);
    }
    this.buildingEntries = {};
    for (var vUid in this.villagerEntries) {
      var vEnt = this.villagerEntries[vUid];
      if (vEnt && vEnt.group && vEnt.group.userData._batchGeos) {
        disposeBatch(null, vEnt.group.userData._batchGeos);
      }
    }
    this.villagerEntries = {};
    for (var sUid in this.shipEntries) {
      var sEnt = this.shipEntries[sUid];
      if (sEnt && sEnt.group && sEnt.group.userData._batchGeos) {
        disposeBatch(null, sEnt.group.userData._batchGeos);
      }
    }
    this.shipEntries = {};
    for (var vhUid in this.vehicleEntries) {
      var vhEnt = this.vehicleEntries[vhUid];
      if (vhEnt && vhEnt.group && vhEnt.group.userData._batchGeos) {
        disposeBatch(null, vhEnt.group.userData._batchGeos);
      }
    }
    this.vehicleEntries = {};
    this._animatedBuildings = [];
    this._regrowingTrees = [];

    if (this.terrainMesh) { this.terrainMesh.geometry.dispose(); this.terrainMat.dispose(); }
    if (this.terrainTexture) this.terrainTexture.dispose();
    if (this._terrainDetailMaps) {
      this._terrainDetailMaps.dispose();
      this._terrainDetailMaps = null;
    }
    if (this.scene) this.scene.environment = null;
    if (this._skyEnv) {
      this._skyEnv.dispose();
      this._skyEnv = null;
    }
    if (this._waterSystem) {
      if (this.waterMesh) {
        if (this.scene) this.scene.remove(this.waterMesh);
        if (this.waterMesh.geometry) this.waterMesh.geometry.dispose();
      }
      this._waterSystem.dispose();
      this._waterSystem = null;
      this.waterMesh = null;
      this.waterMat = null;
    } else if (this.waterMesh) {
      if (this.waterMesh.geometry) this.waterMesh.geometry.dispose();
      if (this.waterMat) this.waterMat.dispose();
      this.waterMesh = null;
      this.waterMat = null;
    }
    if (this._volumetricSystem) {
      if (this._volumetricSystem.group && this.scene) {
        this.scene.remove(this._volumetricSystem.group);
      }
      this._volumetricSystem.dispose();
      this._volumetricSystem = null;
    }
    if (this._bloomComposer) {
      this._bloomComposer.dispose();
      this._bloomComposer = null;
    }
    this._fxSharedUniforms = null;
    this._reflHiddenList = null;
    if (this.territoryLine) { this.territoryLine.geometry.dispose(); this.territoryLine.material.dispose(); }
    if (this.territoryBandMesh) { this.territoryBandMesh.geometry.dispose(); this.territoryBandMesh.material.dispose(); }
    if (this.ghostRing) { this.ghostRing.geometry.dispose(); this.ghostRingMat.dispose(); }
    if (this.selectionHalo) { this.selectionHalo.geometry.dispose(); this.selectionHaloMat.dispose(); }
    if (this._ghostPreviewMat) this._ghostPreviewMat.dispose();

    this.cache.dispose();
    this.renderer.dispose();

    this._grassPatternCanvas = null;
    this._nanoRoadPatterns = {};
    this._roadPatterns = null;
    if (this._pathScratchCanvas) { this._pathScratchCanvas.width = 0; this._pathScratchCanvas.height = 0; this._pathScratchCanvas = null; this._pathScratchCtx = null; }
    if (this.terrainBaseCanvas) { this.terrainBaseCanvas.width = 0; this.terrainBaseCanvas.height = 0; this.terrainBaseCanvas = null; }
    if (this.terrainFinalCanvas) { this.terrainFinalCanvas.width = 0; this.terrainFinalCanvas.height = 0; this.terrainFinalCanvas = null; this.terrainFinalCtx = null; }
    if (this.pathMaskCanvas) { this.pathMaskCanvas.width = 0; this.pathMaskCanvas.height = 0; this.pathMaskCanvas = null; this.pathMaskCtx = null; }

    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
    if (this.overlayCanvas.parentNode) this.overlayCanvas.parentNode.removeChild(this.overlayCanvas);
  };

  global.FoundationRendererV6 = FoundationRendererV6;
})(typeof window !== 'undefined' ? window : globalThis);
