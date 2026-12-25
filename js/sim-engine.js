(function (global) {
  'use strict';

  // =========================================================================
  // 1. Shared Continuous Terrain Math (Gridless Organic World: [-52, 52])
  // =========================================================================

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  var RIVER_HALF_WIDTH = 3.4;

  function riverCenterXAtZ(z) {
    return 14.2 + Math.sin(z * 0.14) * 2.5 + Math.cos(z * 0.07) * 1.1;
  }

  function isWaterAtV4(x, z) {
    return Math.abs(x - riverCenterXAtZ(z)) < RIVER_HALF_WIDTH;
  }

  function terrainHeightV4(x, z) {
    var r = Math.hypot(x, z);

    // Smooth rolling meadow hills across the valley
    var hills =
      Math.sin(x * 0.11 + 0.4) * Math.cos(z * 0.1 - 0.2) * 0.72 +
      Math.sin(x * 0.055 - z * 0.065 + 1.1) * 0.55 +
      Math.cos(x * 0.18 + z * 0.15) * 0.16;

    // Gentle valley bowl lift toward the outer hills
    var outerLift = smoothstep(8.5, 25.0, r) * 0.92;
    var rawLand = 0.96 + hills * 0.62 + outerLift;

    // Central village clearing (r < 8) stays gently sloped in [0.75, 1.15]
    var clearingGentle = 0.88 + Math.sin(x * 0.16) * 0.06 + Math.cos(z * 0.16) * 0.06;
    var clearingBlend = smoothstep(6.2, 13.5, r);
    var landH = clearingGentle * (1 - clearingBlend) + rawLand * clearingBlend;
    landH = clamp(landH, 0.58, 2.78);

    // Smoothly carve the meandering river channel down to -0.45
    var distRiver = Math.abs(x - riverCenterXAtZ(z));
    var riverBlend = smoothstep(RIVER_HALF_WIDTH - 1.45, RIVER_HALF_WIDTH + 2.85, distRiver);
    return -0.45 + (landH + 0.45) * riverBlend;
  }

  // =========================================================================
  // 2. Static Game Data (window.GAME_DATA_V6)
  // =========================================================================

  var GAME_DATA_V6 = {
    WORLD_HALF_SIZE: 52,
    RIVER_HALF_WIDTH: RIVER_HALF_WIDTH,
    ROAD_STYLES: [
      { id: 'dirt', label: '흙 오솔길', icon: '🟫', width: 1.45 },
      { id: 'cobble', label: '자갈 돌길', icon: '🪨', width: 1.65 },
      { id: 'brick', label: '붉은 벽돌', icon: '🧱', width: 1.60 },
      { id: 'marble', label: '대리석 광장', icon: '⬜', width: 1.95 },
      { id: 'boulevard', label: '유럽 대로', icon: '🛣️', width: 2.25 }
    ],

    RESOURCES: [
      { id: 'gold', icon: '🪙', name: '골드', unlockEra: 1, core: true },
      { id: 'wood', icon: '🪵', name: '목재', unlockEra: 1, core: true },
      { id: 'stone', icon: '🪨', name: '석재', unlockEra: 1, core: true },
      { id: 'food', icon: '🌾', name: '식량', unlockEra: 1 },
      { id: 'livestock', icon: '🐮', name: '축산', unlockEra: 1 },
      { id: 'cloth', icon: '🧵', name: '직물', unlockEra: 1 },
      { id: 'ore', icon: '⛏️', name: '철광석', unlockEra: 1 },
      { id: 'craft', icon: '🏺', name: '공예', unlockEra: 2 },
      { id: 'wine', icon: '🍷', name: '와인', unlockEra: 2 },
      { id: 'knowledge', icon: '📜', name: '지식', unlockEra: 2 },
      { id: 'coal', icon: '⛽', name: '석탄', unlockEra: 3 },
      { id: 'steel', icon: '⚙️', name: '강철', unlockEra: 3 },
      { id: 'steam', icon: '🚂', name: '증기', unlockEra: 3 },
      { id: 'culture', icon: '🎭', name: '문화', unlockEra: 3 }
    ],

    RESOURCE_VALUES: { gold: 1, wood: 5, stone: 6, food: 5, livestock: 7, cloth: 8, ore: 9, craft: 18, wine: 16, knowledge: 20, coal: 16, steel: 26, steam: 28, culture: 30 },

    PRODUCTION_CHAINS: [
      { id: 'bakery_feast', era: 1, buildingIds: ['bakery', 'tavern'], input: { food: 0.4 }, output: { gold: 1.5 }, label: '🌾 식량 → 🪙 화덕·선술집 판매' },
      { id: 'market_tailor', era: 1, buildingIds: ['market', 'tailor_salon'], input: { cloth: 0.3 }, output: { gold: 1.5 }, label: '🧵 직물 → 🪙 시장 의류 거래' },
      { id: 'wool_to_cloth', era: 1, buildingIds: ['weaver', 'textile_mill'], input: { livestock: 1.5 }, output: { cloth: 2.2, gold: 2.0 }, label: '🐮 축산 → 🧵 직물 가공' },
      { id: 'farm_to_wine', era: 2, buildingIds: ['winery', 'tavern'], input: { food: 1.5, livestock: 0.5 }, output: { wine: 1.5, gold: 4.0 }, label: '🌾 식량·🐮 축산 → 🍷 와인·요리' },
      { id: 'ore_to_craft', era: 2, buildingIds: ['blacksmith', 'guild_hall', 'glassworks', 'clockmaker', 'art_atelier'], input: { ore: 1.0, wood: 1.0 }, output: { craft: 1.4, gold: 4.5 }, label: '⛏️ 철광석·🪵 목재 → 🏺 장인 공예' },
      { id: 'coal_ore_to_steel', era: 3, buildingIds: ['steam_factory', 'blacksmith', 'shipyard'], input: { ore: 1.25, coal: 1.25 }, output: { steel: 1.6, steam: 1.2, gold: 8.0 }, label: '⛏️ 철광석·⛽ 석탄 → ⚙️ 강철·🚂 증기' }
    ],

    ERAS: {
      1: {
        id: 1,
        key: 'medieval',
        name: '중세 목가 영지',
        icon: '🏰',
        desc: '초원 위 반목조 가옥과 시장 가판대, 자연 오솔길로 시작하는 영지',
        nextCost: { gold: 2200, wood: 320, stone: 280, food: 180, cloth: 110 },
        minLevel: 3
      },
      2: {
        id: 2,
        key: 'renaissance',
        name: '르네상스 석조 도시',
        icon: '🏛️',
        desc: '테라코타 지붕과 돌길, 대리석 분수대가 들어서는 번영의 도시',
        nextCost: { gold: 5200, wood: 780, stone: 720, craft: 160, wine: 140, knowledge: 180 },
        minLevel: 4
      },
      3: {
        id: 3,
        key: 'modern_europe',
        name: '19세기 근대 유럽',
        icon: '🎩',
        desc: '맨사드 슬레이트 지붕과 노천 카페, 가로등이 빛나는 근대 유럽 도시',
        nextCost: null,
        minLevel: 6
      }
    },

    TERRITORY_TIERS: [
      { stage: 1, name: '작은 개간지', radius: 13.5, cost: null },
      { stage: 2, name: '강변 영지', radius: 18, cost: { gold: 480, wood: 130, stone: 100, food: 75 } },
      { stage: 3, name: '언덕 장원', radius: 23.5, cost: { gold: 1050, wood: 260, stone: 230, cloth: 80 } },
      { stage: 4, name: '백작령 도시', radius: 29.5, cost: { gold: 2200, wood: 460, stone: 400, craft: 100, wine: 85 } },
      { stage: 5, name: '대공국 중심지', radius: 36.5, cost: { gold: 4200, wood: 740, stone: 650, knowledge: 150, steel: 110 } },
      { stage: 6, name: '대유럽 제국 수도', radius: 44, cost: { gold: 7600, wood: 1100, stone: 980, steam: 170, culture: 190 } }
    ],

    BUILDING_CATEGORIES: [
      { id: 'living', label: '주거·생활', icon: '🏡' },
      { id: 'craft', label: '생산·공방', icon: '⚒️' },
      { id: 'mill', label: '제분·수력', icon: '⚙️' },
      { id: 'culture', label: '상업·문화', icon: '🎭' }
    ],

    BUILDINGS: {
      market: {
        id: 'market',
        unlockEra: 1,
        category: 'culture',
        emoji: '🧺',
        radius: 1.55,
        eraNames: { 1: '시장 가판대', 2: '광장 상회', 3: '유럽 중앙 마켓홀' },
        eraDescs: {
          1: '주민들이 모여 물건을 교환하는 활기찬 천막 가판대',
          2: '석조 아치 아래 상인들이 모이는 번화한 광장 상회',
          3: '철제 유리 천장이 빛나는 19세기 유럽 중앙 마켓홀'
        },
        cost: { gold: 180, wood: 48, stone: 45, cloth: 20 },
        pop: 3,
        xp: 30,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 8
      },
      cottage: {
        id: 'cottage',
        unlockEra: 1,
        category: 'living',
        emoji: '🏡',
        radius: 1.35,
        eraNames: { 1: '반목조 농가', 2: '테라코타 주택', 3: '유럽풍 타운하우스' },
        eraDescs: {
          1: '초가와 나무 들보가 정겨운 따뜻한 반목조 농가',
          2: '햇살을 머금은 붉은 테라코타 지붕의 석조 주택',
          3: '슬레이트 맨사드 지붕과 발코니가 있는 근대 타운하우스'
        },
        cost: { gold: 130, wood: 42, stone: 30, food: 20 },
        pop: 4,
        xp: 20,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 5
      },
      bakery: {
        id: 'bakery',
        unlockEra: 1,
        category: 'culture',
        emoji: '🥖',
        radius: 1.4,
        eraNames: { 1: '화덕 빵집', 2: '광장 베이커리', 3: '파리풍 노천 카페' },
        eraDescs: {
          1: '구수한 밀빵 냄새가 퍼지는 마을의 돌화덕 빵집',
          2: '갓 구운 페이스트리와 향기가 흐르는 광장 베이커리',
          3: '테라스 파라솔과 커피 향이 어우러진 파리풍 노천 카페'
        },
        cost: { gold: 180, wood: 52, stone: 45, food: 35 },
        pop: 2,
        xp: 25,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 7
      },
      lumber: {
        id: 'lumber',
        unlockEra: 1,
        category: 'craft',
        emoji: '🪓',
        radius: 1.45,
        eraNames: { 1: '숲속 벌목장', 2: '길드 목공소', 3: '근대 제재소' },
        eraDescs: {
          1: '개간지 외곽에서 원목을 다듬는 아담한 숲속 벌목장',
          2: '정교한 건축 목재를 가공하는 장인의 목공소',
          3: '고효율 톱날로 도시 건설을 뒷받침하는 근대 제재소'
        },
        cost: { gold: 120, wood: 32, stone: 32, food: 15 },
        pop: 2,
        xp: 22,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 4,
        produces: { key: 'wood', ratePerMin: 10 }
      },
      farm: {
        id: 'farm',
        unlockEra: 1,
        category: 'craft',
        emoji: '🌾',
        radius: 1.75,
        eraNames: { 1: '황금 밀밭', 2: '지중해 포도원', 3: '근대 온실농원' },
        eraDescs: {
          1: '바람에 황금빛으로 일렁이는 완만한 언덕 밀밭',
          2: '따스한 햇빛 아래 풍성하게 영그는 지중해 포도원',
          3: '아름다운 유리 온실과 꽃이 만개한 근대 화훼농원'
        },
        cost: { gold: 160, wood: 42, stone: 45, cloth: 15 },
        pop: 2,
        xp: 24,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 5
      },
      well: {
        id: 'well',
        unlockEra: 1,
        category: 'living',
        emoji: '⛲',
        radius: 0.95,
        eraNames: { 1: '마을 돌우물', 2: '대리석 분수대', 3: '오페라 분수 광장' },
        eraDescs: {
          1: '주민들이 모여 담소를 나누는 시원한 돌우물',
          2: '맑은 물줄기가 반짝이는 조각 대리석 분수대',
          3: '가스등과 분수가 조화를 이루는 우아한 오페라 광장'
        },
        cost: { gold: 75, wood: 28, stone: 42, food: 10 },
        pop: 1,
        xp: 20,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 4
      },
      windmill: {
        id: 'windmill',
        unlockEra: 1,
        category: 'mill',
        emoji: '🌬️',
        radius: 1.55,
        eraNames: { 1: '목조 풍차', 2: '석조 풍차탑', 3: '증기 시계방앗간' },
        eraDescs: {
          1: '언덕 바람을 받아 천천히 돌아가는 목조 풍차',
          2: '견고한 석조 탑 위에 날개를 단 르네상스 풍차탑',
          3: '시계탑과 증기 기관이 어우러진 근대 시계방앗간'
        },
        cost: { gold: 260, wood: 100, stone: 80, food: 30 },
        pop: 3,
        xp: 35,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 9
      },
      manor_house: {
        id: 'manor_house',
        unlockEra: 1,
        category: 'living',
        emoji: '🏘️',
        radius: 1.65,
        eraNames: { 1: '영주 저택', 2: '귀족 빌라', 3: '부르주아 맨션' },
        eraDescs: {
          1: '넓은 안뜰과 높은 굴뚝을 갖춘 영주의 장원 저택',
          2: '회랑과 테라스에서 정원을 내려다보는 귀족 빌라',
          3: '철제 발코니와 맨사드 지붕을 갖춘 도시의 부르주아 저택'
        },
        cost: { gold: 460, wood: 140, stone: 130, cloth: 45 },
        pop: 6,
        xp: 40,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 10
      },
      garden: {
        id: 'garden',
        unlockEra: 1,
        category: 'living',
        emoji: '🌿',
        radius: 1.35,
        eraNames: { 1: '수도원 약초원', 2: '사이프러스 정원', 3: '유리온실 식물원' },
        eraDescs: {
          1: '낮은 돌담 안에서 약초와 꽃을 기르는 수도원 텃밭',
          2: '사이프러스 나무와 자갈길이 가지런한 이탈리아식 정원',
          3: '철과 유리로 지은 온실에서 낯선 식물을 만나는 식물원'
        },
        cost: { gold: 150, wood: 42, stone: 45, food: 20 },
        pop: 1,
        xp: 22,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 4
      },
      dairy: {
        id: 'dairy',
        unlockEra: 1,
        category: 'craft',
        emoji: '🐑',
        radius: 1.5,
        eraNames: { 1: '목초지 낙농장', 2: '치즈 숙성공방', 3: '유제품 농가' },
        eraDescs: {
          1: '울타리 너머 양이 풀을 뜯고 우유를 모으는 목초지 농가',
          2: '서늘한 석조 저장고에서 치즈를 천천히 숙성하는 공방',
          3: '병에 담은 우유와 갓 만든 버터를 시장에 내다 파는 농가'
        },
        cost: { gold: 190, wood: 48, stone: 50, food: 30 },
        pop: 2,
        xp: 26,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 5,
        produces: { key: 'livestock', ratePerMin: 8 },
        alsoProduces: { key: 'food', ratePerMin: 6 }
      },
      blacksmith: {
        id: 'blacksmith',
        unlockEra: 1,
        category: 'craft',
        emoji: '⚒️',
        radius: 1.25,
        eraNames: { 1: '마을 대장간', 2: '길드 금속공방', 3: '증기 철공소' },
        eraDescs: {
          1: '숯불 화덕과 모루에서 말편자와 농기구를 만드는 대장간',
          2: '길드 장인들이 장식 철물과 정교한 도구를 제작하는 공방',
          3: '증기 망치로 철제 부품을 다듬는 벽돌 철공소'
        },
        cost: { gold: 260, wood: 55, stone: 100, food: 25, ore: 12 },
        pop: 2,
        xp: 30,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 7
      },
      weaver: {
        id: 'weaver',
        unlockEra: 1,
        category: 'craft',
        emoji: '🧵',
        radius: 1.15,
        eraNames: { 1: '직조 오두막', 2: '비단 방직공방', 3: '방직 아틀리에' },
        eraDescs: {
          1: '나무 베틀로 양털 실을 짜고 천을 볕에 말리는 오두막',
          2: '염색한 실과 비단 무늬를 다루는 길드 방직공방',
          3: '넓은 창 아래 직물과 옷감을 설계하는 방직 작업실'
        },
        cost: { gold: 230, wood: 50, stone: 55, food: 30, livestock: 10 },
        pop: 2,
        xp: 26,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 6
      },
      watermill: {
        id: 'watermill',
        unlockEra: 1,
        category: 'mill',
        emoji: '💧',
        radius: 1.4,
        eraNames: { 1: '물레방앗간', 2: '수력 제분소', 3: '근대 수차 공방' },
        eraDescs: {
          1: '강의 물줄기로 수차와 맷돌을 돌려 밀을 빻는 방앗간',
          2: '수로와 곡물 창고를 갖춘 강가의 석조 제분소',
          3: '철제 수차의 동력으로 기계를 움직이는 벽돌 공방'
        },
        cost: { gold: 280, wood: 110, stone: 85, food: 30, cloth: 15 },
        pop: 3,
        xp: 35,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 9
      },
      tavern: {
        id: 'tavern',
        unlockEra: 1,
        category: 'culture',
        emoji: '🍺',
        radius: 1.3,
        eraNames: { 1: '중세 선술집', 2: '길드 양조장', 3: '벨에포크 브라세리' },
        eraDescs: {
          1: '여행자와 주민이 나무 탁자에 둘러앉아 쉬어 가는 선술집',
          2: '맥주통이 늘어선 양조장에서 길드의 맥주를 맛보는 곳',
          3: '차양 아래 작은 탁자와 황동 간판이 빛나는 브라세리'
        },
        cost: { gold: 280, wood: 95, stone: 80, food: 30, cloth: 20 },
        pop: 2,
        xp: 28,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 7
      },
      chapel: {
        id: 'chapel',
        unlockEra: 1,
        category: 'culture',
        emoji: '⛪',
        radius: 1.35,
        eraNames: { 1: '시골 석조 교회', 2: '로마네스크 성당', 3: '네오고딕 교회' },
        eraDescs: {
          1: '작은 종과 소박한 석벽을 갖춘 마을의 예배당',
          2: '두꺼운 석벽과 둥근 아치가 둘러싼 로마네스크 성당',
          3: '뾰족한 첨탑과 채색 유리창이 하늘을 향한 네오고딕 교회'
        },
        cost: { gold: 380, wood: 80, stone: 140, cloth: 35 },
        pop: 2,
        xp: 34,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 8
      },
      theater: {
        id: 'theater',
        unlockEra: 1,
        category: 'culture',
        emoji: '🎭',
        radius: 1.55,
        eraNames: { 1: '음유시인 극장', 2: '르네상스 음악당', 3: '벨에포크 오페라극장' },
        eraDescs: {
          1: '나무 무대에서 음유시인의 노래와 이야기를 듣는 극장',
          2: '석조 아치와 난간석을 갖춘 실내 공연장',
          3: '붉은 휘장과 발코니 객석을 갖춘 벨에포크 오페라극장'
        },
        cost: { gold: 420, wood: 130, stone: 120, cloth: 40 },
        pop: 3,
        xp: 42,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 10
      },
      harbor: {
        id: 'harbor',
        unlockEra: 1,
        category: 'mill',
        emoji: '⚓',
        radius: 1.65,
        eraNames: { 1: '강변 나루터', 2: '르네상스 무역항', 3: '근대 증기선 부두' },
        eraDescs: {
          1: '나무 잔교에 작은 배를 매고 곡식 자루와 장작을 내려 마을 장터로 나르는 나루터입니다.',
          2: '염료와 비단을 실은 상선이 닻을 내리고, 강변 창고에서 상인들이 새 거래를 맺습니다.',
          3: '증기선이 기적을 울리며 들어오고, 부두의 인부들이 밧줄과 도르래로 무거운 화물을 내립니다.'
        },
        cost: { gold: 260, wood: 75, stone: 60, cloth: 30 },
        pop: 4,
        xp: 35,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 10,
        riversideOnly: true
      },
      printing_press: {
        id: 'printing_press',
        unlockEra: 2,
        category: 'craft',
        emoji: '📜',
        radius: 1.5,
        eraNames: { 1: '인쇄소', 2: '르네상스 인쇄소', 3: '근대 신문·출판사' },
        eraDescs: {
          1: '장인이 나무판에 새긴 그림과 글씨에 먹을 입혀 기도문과 장터 안내문을 찍습니다.',
          2: '금속 활자를 조판하고 손으로 인쇄기를 눌러 책과 악보, 여행기를 여러 부씩 찍어 냅니다.',
          3: '회전 인쇄기가 새벽부터 돌아가고, 배달원들이 갓 인쇄한 신문을 묶어 거리로 나섭니다.'
        },
        cost: { gold: 650, wood: 150, stone: 140, cloth: 30, knowledge: 30 },
        pop: 4,
        xp: 34,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 14
      },
      apothecary: {
        id: 'apothecary',
        unlockEra: 2,
        category: 'living',
        emoji: '⚗️',
        radius: 1.4,
        eraNames: { 1: '약초 공방', 2: '연금·약초 공방', 3: '근대 약국·의원' },
        eraDescs: {
          1: '서까래마다 약초 다발을 매달아 말리고, 돌절구로 빻아 연고와 향낭을 만듭니다.',
          2: '유리 증류기에 꽃과 뿌리를 넣고 달여 향을 뽑습니다. 벽 선반에는 약재를 담은 도자기 단지가 줄지어 있습니다.',
          3: '약사는 정밀 저울로 처방에 맞춰 약을 조제하고, 뒤편 진찰실에는 환자들이 차례를 기다립니다.'
        },
        cost: { gold: 520, wood: 130, stone: 130, food: 30, knowledge: 25 },
        pop: 4,
        xp: 30,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 12
      },
      guild_bank: {
        id: 'guild_bank',
        unlockEra: 2,
        category: 'culture',
        emoji: '🏛️',
        radius: 1.75,
        eraNames: { 1: '길드 금고', 2: '메디치 길드 은행', 3: '중앙 증권은행' },
        eraDescs: {
          1: '길드 회원들이 철띠를 두른 나무 궤짝에 회비를 모아 두고 장부에 출납을 기록합니다.',
          2: '석조 회랑 아래에서 환전상들이 도시마다 다른 주화의 무게를 재고 먼 도시로 보낼 환어음을 씁니다.',
          3: '높은 천장의 영업실에서 은행원들이 예금을 받고, 게시판에는 철도 회사 주식의 시세가 붙습니다.'
        },
        cost: { gold: 1000, wood: 170, stone: 220, cloth: 40, craft: 45, knowledge: 40 },
        pop: 5,
        xp: 46,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 24
      },
      art_atelier: {
        id: 'art_atelier',
        unlockEra: 2,
        category: 'culture',
        emoji: '🎨',
        radius: 1.55,
        eraNames: { 1: '장인 공방', 2: '르네상스 화방', 3: '벨에포크 미술관' },
        eraDescs: {
          1: '장인이 광물 안료를 곱게 갈아 나무 제단화에 색을 올리고, 견습생은 붓을 손질합니다.',
          2: '북향 창에서 드는 고른 빛 아래 화가들이 초상화를 그리고, 견습생들이 벽화에 쓸 밑그림을 옮깁니다.',
          3: '유리 천장 아래 초상화와 풍경화가 걸리고, 시민들이 전시 목록을 들고 작품 사이를 거닙니다.'
        },
        cost: { gold: 800, wood: 160, stone: 150, cloth: 35, craft: 40, wine: 25 },
        pop: 4,
        xp: 38,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 16
      },
      bell_palazzo: {
        id: 'bell_palazzo',
        unlockEra: 2,
        category: 'living',
        emoji: '🔔',
        radius: 1.75,
        eraNames: { 1: '마을 회관', 2: '시뇨리아 종루·시청', 3: '근대 시의회 의사당' },
        eraDescs: {
          1: '목조 회관에 주민들이 모여 공동 우물과 장날을 의논합니다. 종이 울리면 광장에 회의가 열립니다.',
          2: '돌로 쌓은 높은 종루가 광장 너머까지 시간을 알리고, 시청 회랑에서는 의원들이 교역과 공사를 논의합니다.',
          3: '가스등이 밝혀진 회의장에서 의원들이 새 전차 노선과 공원 조성안을 토론하고, 시민들은 방청석에서 지켜봅니다.'
        },
        cost: { gold: 950, wood: 170, stone: 210, cloth: 40, craft: 25, knowledge: 45 },
        pop: 7,
        xp: 44,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 18
      },
      glassworks: {
        id: 'glassworks',
        unlockEra: 2,
        category: 'craft',
        emoji: '🏺',
        radius: 1.5,
        eraNames: { 1: '유리공방', 2: '베네치아 유리공방', 3: '크리스탈 유리공방' },
        eraDescs: {
          1: '장인이 화덕에서 녹인 유리를 불어 작은 병과 등잔을 만듭니다.',
          2: '베네치아에서 배운 유리 세공 기술로 여러 빛깔의 잔과 장식품을 빚습니다.',
          3: '장인이 투명한 크리스탈 잔에 무늬를 깎고 표면을 윤이 나도록 닦습니다.'
        },
        cost: { gold: 760, wood: 150, stone: 150, food: 30, craft: 40 },
        pop: 4,
        xp: 36,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 16
      },
      clockmaker: {
        id: 'clockmaker',
        unlockEra: 2,
        category: 'craft',
        emoji: '⏱️',
        radius: 1.45,
        eraNames: { 1: '시계공방', 2: '정밀 시계공방', 3: '시계탑 아틀리에' },
        eraDescs: {
          1: '장인이 톱니바퀴를 줄로 다듬어 마을 종탑의 시계를 고칩니다.',
          2: '정밀하게 맞물리는 톱니와 용수철로 탁상시계와 휴대용 시계를 만듭니다.',
          3: '기술자들이 새 시계탑에 올릴 대형 시계의 기어와 진자를 조립합니다.'
        },
        cost: { gold: 820, wood: 150, stone: 160, cloth: 30, craft: 45 },
        pop: 4,
        xp: 38,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 17
      },
      olive_press: {
        id: 'olive_press',
        unlockEra: 2,
        category: 'mill',
        emoji: '🫒',
        radius: 1.5,
        eraNames: { 1: '기름방앗간', 2: '올리브 압착소', 3: '근대 정유 공방' },
        eraDescs: {
          1: '돌확에 올리브를 으깨고 나무 압착기로 기름을 짭니다.',
          2: '커다란 맷돌이 올리브를 갈고, 짜낸 기름은 항아리에 담아 시장으로 보냅니다.',
          3: '기계식 압착기로 짠 기름을 여과한 뒤 유리병에 나누어 담습니다.'
        },
        cost: { gold: 560, wood: 150, stone: 120, food: 40, wine: 30 },
        pop: 4,
        xp: 32,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 14
      },
      orangery: {
        id: 'orangery',
        unlockEra: 2,
        category: 'living',
        emoji: '🍊',
        radius: 1.75,
        eraNames: { 1: '온실 정원', 2: '귀족 오랑주리', 3: '왕립 식물회랑' },
        eraDescs: {
          1: '정원사가 어린 과일나무를 돌보고 추운 밤에는 화분을 실내로 옮깁니다.',
          2: '넓은 남향 창이 햇빛을 받아 귀족의 오렌지나무와 레몬나무를 겨울 추위에서 지켜 줍니다.',
          3: '유리 지붕 아래 여러 나라에서 들여온 식물을 기르고 시민에게 공개합니다.'
        },
        cost: { gold: 780, wood: 160, stone: 140, food: 35, wine: 40 },
        pop: 5,
        xp: 40,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 15
      },
      marble_yard: {
        id: 'marble_yard',
        unlockEra: 2,
        category: 'craft',
        emoji: '🪨',
        radius: 1.65,
        eraNames: { 1: '채석장', 2: '대리석 조각장', 3: '근대 석재 공방' },
        eraDescs: {
          1: '석공이 바위 틈에 쐐기를 박아 성벽에 쓸 돌을 떼어 냅니다.',
          2: '조각가가 마당에 놓인 대리석 덩어리를 깎아 분수 조각과 기둥을 만듭니다.',
          3: '동력 톱으로 석판을 자르고 연마해 역과 시청의 바닥에 깔 돌을 준비합니다.'
        },
        cost: { gold: 700, wood: 140, stone: 200, cloth: 25, craft: 35 },
        pop: 4,
        xp: 34,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 14,
        produces: { key: 'stone', ratePerMin: 8 },
        alsoProduces: { key: 'ore', ratePerMin: 5 },
        eraBonusProduces: { key: 'craft', ratePerMin: 5, minEra: 2 }
      },
      cartographer: {
        id: 'cartographer',
        unlockEra: 2,
        category: 'culture',
        emoji: '🧭',
        radius: 1.45,
        eraNames: { 1: '지도방', 2: '항해 지도제작소', 3: '왕립 지리학회' },
        eraDescs: {
          1: '서기가 나루와 고갯길의 위치를 묻고 양피지에 마을 주변 지도를 그립니다.',
          2: '지도 제작자들이 선장의 항해 일지를 모아 항구와 암초를 해도에 표시합니다.',
          3: '측량가와 탐험가들이 관측 기록을 대조하며 새 지도책을 편찬합니다.'
        },
        cost: { gold: 720, wood: 150, stone: 140, cloth: 35, knowledge: 35 },
        pop: 4,
        xp: 38,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 17
      },
      university: {
        id: 'university',
        unlockEra: 2,
        category: 'culture',
        emoji: '🎓',
        radius: 2.0,
        eraNames: { 1: '학당', 2: '르네상스 대학', 3: '왕립 종합대학' },
        eraDescs: {
          1: '학생들이 학당에 모여 글을 익히고 오래된 필사본을 함께 읽습니다.',
          2: '회랑을 둘러싼 강의실에서 학생들이 고전 문헌을 읽고 천체의 움직임을 토론합니다.',
          3: '강의동과 실험실, 도서관을 오가며 학생들이 여러 학문을 공부합니다.'
        },
        cost: { gold: 1100, wood: 180, stone: 240, cloth: 45, craft: 30, knowledge: 55 },
        pop: 8,
        xp: 52,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 22
      },
      loggia: {
        id: 'loggia',
        unlockEra: 2,
        category: 'living',
        emoji: '🏛️',
        radius: 1.65,
        eraNames: { 1: '석조 회랑', 2: '로지아 아케이드', 3: '파리풍 갤러리 회랑' },
        eraDescs: {
          1: '석조 기둥이 받친 지붕 아래 주민들이 비를 피하고 장날을 기다립니다.',
          2: '광장으로 열린 아치 아래 상인들이 물건을 펼치고 시민들이 쉬어 갑니다.',
          3: '유리 지붕을 얹은 회랑에 상점과 카페가 늘어서고 저녁이면 가스등이 켜집니다.'
        },
        cost: { gold: 840, wood: 150, stone: 190, cloth: 40, craft: 25, wine: 30 },
        pop: 5,
        xp: 36,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 16
      },
      winery: {
        id: 'winery',
        unlockEra: 2,
        category: 'craft',
        emoji: '🍷',
        radius: 1.7,
        eraNames: { 1: '포도 양조장', 2: '포도주 와이너리', 3: '샴페인 양조장' },
        eraDescs: {
          1: '수확한 포도를 으깨어 항아리에 담고 지하 저장고에서 발효시킵니다.',
          2: '양조가가 잘 익은 포도를 골라 압착하고 오크통에 담아 천천히 숙성시킵니다.',
          3: '서늘한 지하 저장고에서 병에 담은 포도주를 다시 발효시켜 기포를 냅니다.'
        },
        cost: { gold: 650, wood: 170, stone: 130, food: 45, wine: 35 },
        pop: 4,
        xp: 35,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 16
      },
      gatehouse: {
        id: 'gatehouse',
        unlockEra: 2,
        category: 'living',
        emoji: '🏯',
        radius: 1.75,
        eraNames: { 1: '성문 망루', 2: '석조 성문·망루', 3: '근대 석조 관문' },
        eraDescs: {
          1: '경비병이 망루에서 길을 살피고 해가 지면 마을 성문을 닫습니다.',
          2: '석조 아치 위 망루에 경비가 서고, 성문을 지나는 수레의 짐을 확인합니다.',
          3: '도시 입구의 오래된 성문이 석조 관문으로 남아 새 대로를 굽어봅니다.'
        },
        cost: { gold: 450, wood: 120, stone: 200, food: 30, craft: 20 },
        pop: 6,
        xp: 42,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 14
      },
      train_station: {
        id: 'train_station',
        unlockEra: 3,
        category: 'mill',
        emoji: '🚂',
        radius: 2.1,
        eraNames: { 1: '역마차 정류소', 2: '마차 터미널', 3: '근대 중앙 기차역' },
        eraDescs: {
          1: '여행객이 길가의 마구간에서 말을 갈아타고, 짐꾼들은 자루를 마차에 다시 싣습니다.',
          2: '아치형 통로마다 도시 이름이 적힌 표지판이 걸려 있습니다. 마부들은 정해진 시각에 맞춰 마차를 출발시킵니다.',
          3: '철골과 유리 지붕 아래 증기기관차가 천천히 멈춰 서고, 승강장에서는 차장이 출발 신호를 보냅니다.'
        },
        cost: { gold: 2000, wood: 300, stone: 340, craft: 40, steel: 55, steam: 30, coal: 20 },
        pop: 8,
        xp: 58,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 30
      },
      department_store: {
        id: 'department_store',
        unlockEra: 3,
        category: 'culture',
        emoji: '🏬',
        radius: 1.85,
        eraNames: { 1: '대형 상점', 2: '대형 상회', 3: '파리풍 백화점' },
        eraDescs: {
          1: '시장에서 가장 큰 가게에 천과 도자기, 철제 생활용품이 진열되어 주민들이 한곳에서 장을 봅니다.',
          2: '아치 아래 길게 이어진 매대에서 상인들이 수입 비단과 향신료를 펼치고 값을 흥정합니다.',
          3: '커다란 쇼윈도에 모자와 옷이 계절마다 새로 걸리고, 손님들은 중앙 계단을 오르며 층마다 다른 매장을 둘러봅니다.'
        },
        cost: { gold: 1900, wood: 280, stone: 300, knowledge: 40, steel: 25, culture: 55 },
        pop: 7,
        xp: 54,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 28
      },
      bandstand: {
        id: 'bandstand',
        unlockEra: 3,
        category: 'living',
        emoji: '🎺',
        radius: 1.45,
        eraNames: { 1: '야외 무대', 2: '정원 음악당', 3: '벨에포크 음악당' },
        eraDescs: {
          1: '장날이면 악사들이 나무 단에 올라 피리를 불고, 아이들이 무대 앞에 모여 춤을 춥니다.',
          2: '정원 생울타리 사이로 펼쳐진 무대에서 류트와 현악기가 울립니다. 손님들은 자갈길을 따라 산책하며 음악을 듣습니다.',
          3: '철제 난간과 팔각 지붕이 둘러싼 무대에서 관악대가 저녁 연주를 시작합니다. 산책객들은 벤치에 앉아 행진곡을 즐깁니다.'
        },
        cost: { gold: 950, wood: 200, stone: 190, craft: 30, culture: 30 },
        pop: 5,
        xp: 36,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 15
      },
      post_office: {
        id: 'post_office',
        unlockEra: 3,
        category: 'living',
        emoji: '📮',
        radius: 1.6,
        eraNames: { 1: '전령소', 2: '우편국', 3: '왕립 중앙 우체국' },
        eraDescs: {
          1: '전령이 밀랍으로 봉한 편지를 받아 가죽 가방에 넣고 이웃 마을로 떠납니다.',
          2: '우편 관리인이 편지를 도시별로 묶어 봉인하고, 마차가 떠나기 전에 수신인과 운송료를 장부에 적습니다.',
          3: '창구 직원이 우표에 소인을 찍으면, 분류실에서는 편지와 소포를 철도 노선별 자루에 나누어 담습니다.'
        },
        cost: { gold: 1100, wood: 220, stone: 240, knowledge: 30, steam: 35 },
        pop: 5,
        xp: 42,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 19
      },
      ferris_park: {
        id: 'ferris_park',
        unlockEra: 3,
        category: 'culture',
        emoji: '🎡',
        radius: 1.95,
        eraNames: { 1: '축제 광장', 2: '박람회 광장', 3: '만국박람회 관람차' },
        eraDescs: {
          1: '수확제가 열리면 사람들이 광장에 모여 줄다리기를 하고, 노점에서는 꿀과 과일을 팝니다.',
          2: '도시마다 온 장인들이 광장에 천막을 펴고 망원경과 직물, 정교한 시계를 전시합니다.',
          3: '철골 관람차가 박람회장 위로 천천히 오릅니다. 꼭대기 객차에 오르면 강과 기차역, 저녁 불빛이 켜지는 거리가 한눈에 들어옵니다.'
        },
        cost: { gold: 2100, wood: 300, stone: 300, craft: 40, steel: 50, culture: 60 },
        pop: 9,
        xp: 62,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 32
      },
      tram_depot: {
        id: 'tram_depot',
        unlockEra: 3,
        category: 'mill',
        emoji: '🚋',
        radius: 1.85,
        eraNames: { 1: '마차고', 2: '마차 차고', 3: '유럽 트램 차고지' },
        eraDescs: {
          1: '마부들이 장터를 오가는 마차를 들여놓고 바퀴와 굴대를 손질합니다.',
          2: '정기 노선을 달리는 승합마차가 저녁이면 차고로 돌아옵니다.',
          3: '운행을 마친 트램이 선로를 따라 차고에 들어오면 정비공이 제동 장치와 바퀴를 점검합니다.'
        },
        cost: { gold: 1800, wood: 260, stone: 300, craft: 35, steel: 45, steam: 45 },
        pop: 6,
        xp: 50,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 26
      },
      gasworks: {
        id: 'gasworks',
        unlockEra: 3,
        category: 'mill',
        emoji: '💡',
        radius: 1.85,
        eraNames: { 1: '등불 공방', 2: '가로등 공방', 3: '가스등 가스홀더' },
        eraDescs: {
          1: '장인이 기름을 담는 등잔을 만들고 천으로 만든 심지를 끼웁니다.',
          2: '철제 틀에 유리를 끼워 바람이 불어도 불꽃이 꺼지기 어려운 가로등을 만듭니다.',
          3: '커다란 원통형 가스홀더가 가스를 저장하고 배관을 통해 거리의 가스등에 공급합니다.'
        },
        cost: { gold: 1500, wood: 250, stone: 300, knowledge: 25, steel: 50, steam: 35, coal: 25 },
        pop: 5,
        xp: 48,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 24
      },
      textile_mill: {
        id: 'textile_mill',
        unlockEra: 3,
        category: 'craft',
        emoji: '🏭',
        radius: 1.95,
        eraNames: { 1: '방직소', 2: '직물 공장', 3: '증기 방직공장' },
        eraDescs: {
          1: '물레로 실을 잣고 나무 베틀로 마을에서 쓸 천을 짭니다.',
          2: '작업장에 여러 대의 베틀을 놓고 염색한 실로 무늬 있는 직물을 짭니다.',
          3: '증기기관이 줄지어 선 방적기와 직기를 돌리고 완성된 천은 두루마리로 출하됩니다.'
        },
        cost: { gold: 1400, wood: 300, stone: 260, craft: 35, steel: 45, livestock: 20 },
        pop: 6,
        xp: 54,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 29
      },
      hospital: {
        id: 'hospital',
        unlockEra: 3,
        category: 'living',
        emoji: '🏥',
        radius: 2.0,
        eraNames: { 1: '구호소', 2: '시립 의원', 3: '왕립 병원·요양원' },
        eraDescs: {
          1: '마을 구호소에서 다친 나그네와 아픈 주민이 쉴 자리를 마련합니다.',
          2: '시에서 운영하는 의원에 진찰실과 회복실을 두고 주민을 돌봅니다.',
          3: '볕이 드는 병동과 산책로를 갖추어 입원 환자의 치료와 요양을 돕습니다.'
        },
        cost: { gold: 1700, wood: 260, stone: 320, knowledge: 45, steel: 25, culture: 40 },
        pop: 9,
        xp: 56,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 18
      },
      stock_exchange: {
        id: 'stock_exchange',
        unlockEra: 3,
        category: 'culture',
        emoji: '📈',
        radius: 2.05,
        eraNames: { 1: '상인 회관', 2: '교역소', 3: '근대 증권거래소' },
        eraDescs: {
          1: '상인들이 회관에 모여 장날에 내놓을 물품의 가격과 거래 조건을 정합니다.',
          2: '도시마다 온 중개인들이 교역소에서 곡물과 직물의 매매 계약을 맺습니다.',
          3: '큰 거래장에 철도와 운하 회사의 주식 시세가 붙고 중개인들이 주문을 주고받습니다.'
        },
        cost: { gold: 2400, wood: 300, stone: 360, knowledge: 60, steel: 40, culture: 60 },
        pop: 7,
        xp: 64,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 38
      },
      grand_hotel: {
        id: 'grand_hotel',
        unlockEra: 3,
        category: 'living',
        emoji: '🏨',
        radius: 1.95,
        eraNames: { 1: '큰 여관', 2: '귀빈 여관', 3: '유럽 그랜드 호텔' },
        eraDescs: {
          1: '먼 길을 온 나그네가 여관에서 따뜻한 식사를 하고 하룻밤을 묵습니다.',
          2: '도시를 방문한 손님이 넓은 객실에 머물고 안뜰에 마차를 둡니다.',
          3: '현관의 짐꾼이 여행 가방을 받아 들면 손님은 높은 천장의 로비를 지나 객실로 향합니다.'
        },
        cost: { gold: 2200, wood: 320, stone: 330, craft: 40, knowledge: 30, culture: 65 },
        pop: 10,
        xp: 58,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 30
      },
      city_library: {
        id: 'city_library',
        unlockEra: 3,
        category: 'culture',
        emoji: '📚',
        radius: 1.95,
        eraNames: { 1: '서고', 2: '시립 서재', 3: '시립 중앙 도서관' },
        eraDescs: {
          1: '서고지기가 손으로 베낀 책과 마을 기록을 나무 선반에 보관합니다.',
          2: '도시가 인쇄본과 지도를 모아 서재를 열고 시민들이 열람할 수 있게 합니다.',
          3: '시민들이 목록에서 책을 찾고 채광창이 있는 열람실에서 신문과 책을 읽습니다.'
        },
        cost: { gold: 1600, wood: 240, stone: 300, knowledge: 60, culture: 35 },
        pop: 6,
        xp: 52,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 20
      },
      fire_station: {
        id: 'fire_station',
        unlockEra: 3,
        category: 'living',
        emoji: '🚒',
        radius: 1.65,
        eraNames: { 1: '화재 망루', 2: '소방 경비소', 3: '근대 소방서·망루' },
        eraDescs: {
          1: '경비병이 지붕 사이로 연기가 오르면 망루의 종을 울려 이웃을 부릅니다.',
          2: '소방 경비소에 물통과 갈고리를 갖추고 순찰조가 밤마다 골목을 돕니다.',
          3: '망루에서 화재를 발견하면 소방대가 차고의 증기 펌프차를 끌고 출동합니다.'
        },
        cost: { gold: 1200, wood: 220, stone: 260, craft: 30, steel: 45 },
        pop: 5,
        xp: 44,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 16
      },
      shipyard: {
        id: 'shipyard',
        unlockEra: 3,
        category: 'mill',
        emoji: '⛵',
        radius: 1.9,
        eraNames: { 1: '나룻배 공방', 2: '범선 조선소', 3: '강변 조선소 도크' },
        eraDescs: {
          1: '배 목수가 강가에서 나무 널을 이어 사람과 짐을 실을 나룻배를 만듭니다.',
          2: '강변 경사대에서 범선의 돛대와 선체를 손질하고 물이 불면 배를 띄웁니다.',
          3: '강변 도크의 크레인이 철제 부품을 들어 올리고 작업자들이 증기선의 선체를 수리합니다.'
        },
        cost: { gold: 1900, wood: 360, stone: 250, craft: 30, steel: 55, steam: 40, ore: 25, coal: 15 },
        pop: 6,
        xp: 54,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 27,
        riversideOnly: true
      },
      triumph_arch: {
        id: 'triumph_arch',
        unlockEra: 3,
        category: 'culture',
        emoji: '🏛️',
        radius: 1.85,
        eraNames: { 1: '승전비', 2: '기념 아치', 3: '개선문 기념광장' },
        eraDescs: {
          1: '주민들이 광장에 돌비를 세워 전투에서 돌아온 이들의 이름을 새깁니다.',
          2: '기념 아치의 벽면에 도시의 역사와 축제 행렬을 조각합니다.',
          3: '넓은 대로가 개선문 앞 기념광장으로 모이고 기념일이면 행진이 아치 아래를 지납니다.'
        },
        cost: { gold: 2300, wood: 260, stone: 360, knowledge: 30, steel: 35, culture: 75 },
        pop: 8,
        xp: 62,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 26
      },
      paddy_field: {
        id: 'paddy_field',
        unlockEra: 1,
        category: 'craft',
        emoji: '🌾',
        radius: 2.05,
        eraNames: { 1: '계단식 논밭', 2: '관개 농경지', 3: '근대 대농장' },
        eraDescs: {
          1: '언덕 비탈을 따라 흙두둑을 쌓고 물을 댄 계단식 논에서 주민들이 모를 심습니다.',
          2: '돌 관개벽과 나무 수문이 생겨 물길이 풍성해지고 곡식이 알알이 익어 갑니다.',
          3: '넓은 관개 농지에 황금빛 곡식이 물결치고 수확철이면 온 마을이 들판에 모입니다.'
        },
        cost: { gold: 180, wood: 70, stone: 45 },
        pop: 3,
        xp: 30,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 10,
        produces: { key: 'food', ratePerMin: 12 }
      },
      ranch: {
        id: 'ranch',
        unlockEra: 1,
        category: 'craft',
        emoji: '🐄',
        radius: 2.15,
        eraNames: { 1: '초원 대목장', 2: '귀족 방목장', 3: '근대 축산 목장' },
        eraDescs: {
          1: '나무 울타리 안에서 젖소와 양이 풀을 뜯고 붉은 헛간에는 건초가 가득 쌓입니다.',
          2: '넓어진 방목장에서 가축이 늘고 양털과 우유가 마을 시장으로 실려 갑니다.',
          3: '체계적으로 관리되는 근대 목장에서 우유와 양모가 꾸준히 생산됩니다.'
        },
        cost: { gold: 240, wood: 50, stone: 55, food: 30 },
        pop: 4,
        xp: 36,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 13,
        produces: { key: 'livestock', ratePerMin: 8 },
        alsoProduces: { key: 'food', ratePerMin: 8 }
      },
      hill_mine: {
        id: 'hill_mine',
        unlockEra: 1,
        category: 'mill',
        emoji: '⛏️',
        radius: 1.95,
        eraNames: { 1: '언덕 채석광산', 2: '철광 갱도', 3: '증기 탄광·철광산' },
        eraDescs: {
          1: '바위 언덕을 파 들어간 갱도에서 광부들이 돌을 캐 수레에 실어 냅니다.',
          2: '목재로 보강한 철광 갱도에서 광차가 레일을 따라 광석을 실어 나릅니다.',
          3: '증기 권양기가 광석을 끌어올리고 벽돌 기관실 굴뚝에서 연기가 피어오릅니다.'
        },
        cost: { gold: 280, wood: 48, stone: 60, food: 35 },
        pop: 4,
        xp: 40,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 13,
        produces: { key: 'stone', ratePerMin: 8 },
        alsoProduces: { key: 'ore', ratePerMin: 6, minEra: 1 },
        eraBonusProduces: { key: 'coal', ratePerMin: 8, minEra: 3 }
      },
      steam_factory: {
        id: 'steam_factory',
        unlockEra: 3,
        category: 'mill',
        emoji: '🏭',
        radius: 2.25,
        eraNames: { 1: '대장 공방', 2: '길드 제조소', 3: '19세기 증기 공장' },
        eraDescs: {
          1: '대장장이들이 모여 쇠를 두드리는 커다란 공방입니다.',
          2: '길드 장인들이 분업으로 물건을 만드는 제조소입니다.',
          3: '톱니지붕 채광창과 쌍둥이 굴뚝이 솟은 붉은 벽돌 증기 공장에서 기계가 쉴 새 없이 돌아갑니다.'
        },
        cost: { gold: 1450, wood: 240, stone: 280, craft: 35, steel: 30, ore: 30, coal: 20 },
        pop: 7,
        xp: 75,
        maxLevel: 3,
        upgradeCostMult: 2.0,
        incomeGold: 36,
        produces: { key: 'steel', ratePerMin: 12 },
        alsoProduces: { key: 'steam', ratePerMin: 10 }
      }
    },

    // Pure real-life productivity milestones: era gate + stats thresholds (see LANDMARK_METRICS).
    LANDMARKS: [
      {
        id: 'abbey', name: '대성당 수도원', emoji: '⛪', era: 1, radius: 2.3, bonusPop: 14, xp: 65, incomeGold: 22,
        desc: '회랑과 종탑을 갖춘 석조 수도원',
        cost: { gold: 1500, wood: 300, stone: 400, cloth: 100, food: 90 },
        conditionText: '누적 집중 60분 달성 + 플레이 3일 출석', condition: { type: 'milestone', minEra: 1, stats: { focusTotalMinutes: 60, activeDays: 3 } }
      },
      {
        id: 'manor', name: '영주의 석조 성채', emoji: '🏰', era: 1, radius: 2.3, bonusPop: 15, xp: 65, incomeGold: 25,
        desc: '언덕 위 성벽과 망루',
        cost: { gold: 1900, wood: 380, stone: 480, ore: 120, livestock: 90 },
        conditionText: '장기 프로젝트 1개 완수 + 할 일 15회 완료', condition: { type: 'milestone', minEra: 1, stats: { longProjectsCompleted: 1, todosCompleted: 15 } }
      },
      {
        id: 'stone_aqueduct', name: '고대 석조 수로교', emoji: '🌉', era: 1, radius: 2.4, bonusPop: 12, xp: 55, incomeGold: 18,
        desc: '돌 아치 위로 물이 흐르는 수로교',
        cost: { gold: 1200, wood: 280, stone: 540, ore: 90 },
        conditionText: '습관 3일 연속 달성 + 할 일 5회 완료', condition: { type: 'milestone', minEra: 1, stats: { maxHabitStreak: 3, todosCompleted: 5 } }
      },
      {
        id: 'tournament_arena', name: '기사단 마상경기장', emoji: '⚔️', era: 1, radius: 2.4, bonusPop: 14, xp: 60, incomeGold: 20,
        desc: '목조 관람석이 있는 마상경기장',
        cost: { gold: 1700, wood: 420, stone: 360, livestock: 110, cloth: 80 },
        conditionText: '기한 내 할 일 5회 완료 + 집중 타이머 3회 완주', condition: { type: 'milestone', minEra: 1, stats: { onTimeTodosCompleted: 5, focusCount: 3 } }
      },
      {
        id: 'clock_tower', name: '대광장 시계탑', emoji: '🕰️', era: 2, radius: 2.1, bonusPop: 16, xp: 75, incomeGold: 28,
        desc: '광장에 시간을 알리는 시계탑',
        cost: { gold: 3600, wood: 500, stone: 640, craft: 180, knowledge: 150 },
        conditionText: '2시대 + 습관 7일 연속 + 플레이 7일 출석', condition: { type: 'milestone', minEra: 2, stats: { maxHabitStreak: 7, activeDays: 7 } }
      },
      {
        id: 'duomo_cathedral', name: '피렌체 붉은 돔 대성당', emoji: '🕌', era: 2, radius: 2.5, bonusPop: 22, xp: 90, incomeGold: 36,
        desc: '붉은 벽돌 돔과 대리석 외벽',
        cost: { gold: 5200, wood: 640, stone: 880, craft: 240, wine: 180 },
        conditionText: '2시대 + 1시간 이상 깊은 할 일 10회 + 누적 집중 180분', condition: { type: 'milestone', minEra: 2, stats: { deepTodosCompleted: 10, focusTotalMinutes: 180 } },
        produces: { key: 'culture', ratePerMin: 4 }
      },
      {
        id: 'royal_palace', name: '르네상스 왕궁·정원', emoji: '👑', era: 2, radius: 2.6, bonusPop: 24, xp: 95, incomeGold: 40,
        desc: '화단과 분수를 품은 왕궁',
        cost: { gold: 6200, wood: 740, stone: 940, craft: 260, knowledge: 240 },
        conditionText: '2시대 + 장기 프로젝트 3개 완수 + 기한 내 완료 15회', condition: { type: 'milestone', minEra: 2, stats: { longProjectsCompleted: 3, onTimeTodosCompleted: 15 } },
        produces: { key: 'craft', ratePerMin: 5 }
      },
      {
        id: 'grand_colosseum', name: '고전 대원형극장', emoji: '🏛️', era: 2, radius: 2.6, bonusPop: 20, xp: 85, incomeGold: 34,
        desc: '석조 아치가 둘러싼 원형극장',
        cost: { gold: 4600, wood: 720, stone: 860, wine: 200, ore: 170 },
        conditionText: '2시대 + 할 일 30회 완료 + 일정·이벤트 5회 완료', condition: { type: 'milestone', minEra: 2, stats: { todosCompleted: 30, eventsCompleted: 5 } },
        produces: { key: 'wine', ratePerMin: 5 }
      },
      {
        id: 'observatory', name: '왕립 천문·박물관', emoji: '🔭', era: 3, radius: 2.3, bonusPop: 22, xp: 100, incomeGold: 38,
        desc: '관측 돔과 표본 전시실',
        cost: { gold: 9500, wood: 860, stone: 1000, steel: 260, culture: 220 },
        conditionText: '3시대 + 집중 15회 완주 + 누적 집중 450분', condition: { type: 'milestone', minEra: 3, stats: { focusCount: 15, focusTotalMinutes: 450 } },
        produces: { key: 'knowledge', ratePerMin: 6 }
      },
      {
        id: 'crystal_palace', name: '대수정궁 박람회장', emoji: '💎', era: 3, radius: 2.7, bonusPop: 26, xp: 110, incomeGold: 46,
        desc: '유리와 철골로 지은 전시장',
        cost: { gold: 13500, wood: 900, stone: 1200, steam: 360, culture: 300, coal: 240 },
        conditionText: '3시대 + 습관 14일 연속 + 출석 14일 + 할 일 50회', condition: { type: 'milestone', minEra: 3, stats: { maxHabitStreak: 14, activeDays: 14, todosCompleted: 50 } },
        produces: { key: 'steam', ratePerMin: 6 }
      },
      {
        id: 'iron_spire', name: '만국박람회 철탑', emoji: '🗼', era: 3, radius: 2.4, bonusPop: 28, xp: 115, incomeGold: 50,
        desc: '철골 격자가 드러난 전망탑',
        cost: { gold: 12000, wood: 1000, stone: 1350, steel: 400, coal: 300, steam: 220 },
        conditionText: '3시대 + 장기 프로젝트 5개 완수 + 깊은 할 일 25회', condition: { type: 'milestone', minEra: 3, stats: { longProjectsCompleted: 5, deepTodosCompleted: 25 } },
        produces: { key: 'steel', ratePerMin: 6 }
      },
      {
        id: 'grand_opera', name: '파리 그랑 오페라 궁전', emoji: '🎻', era: 3, radius: 2.6, bonusPop: 30, xp: 125, incomeGold: 55,
        desc: '대계단과 조각이 있는 오페라 극장',
        cost: { gold: 15000, wood: 1100, stone: 1300, culture: 420, steel: 280 },
        conditionText: '3시대 + 출석 30일 + 할 일 100회 + 습관 21일 연속', condition: { type: 'milestone', minEra: 3, stats: { activeDays: 30, todosCompleted: 100, maxHabitStreak: 21 } },
        produces: { key: 'culture', ratePerMin: 8 }
      },
      {
        id: 'fortress_citadel', name: '왕국 성채 요새', emoji: '🛡️', era: 1, radius: 2.6, bonusPop: 18, xp: 70, incomeGold: 30,
        desc: '두꺼운 성벽과 네 개의 탑이 지켜 선 왕국의 요새',
        cost: { gold: 2400, wood: 480, stone: 560, ore: 180, food: 120 },
        conditionText: '짧은 할 일(30분 이하) 10회 + 습관 체크 10회', condition: { type: 'milestone', minEra: 1, stats: { quickTodosCompleted: 10, habitChecks: 10 } }
      },
      {
        id: 'great_windmill_keep', name: '대풍차 곡창 요새', emoji: '🌾', era: 1, radius: 2.5, bonusPop: 16, xp: 65, incomeGold: 26,
        desc: '거대한 풍차와 곡창을 품은 방어 탑',
        cost: { gold: 1400, wood: 360, stone: 340, food: 150, livestock: 80 },
        conditionText: '할 일 12회 완료 + 플레이 4일 출석', condition: { type: 'milestone', minEra: 1, stats: { todosCompleted: 12, activeDays: 4 } }
      },
      {
        id: 'pilgrim_basilica', name: '순례자 대성당', emoji: '🕊️', era: 1, radius: 2.6, bonusPop: 19, xp: 70, incomeGold: 32,
        desc: '순례자들이 모여드는 로마네스크 대성당',
        cost: { gold: 2000, wood: 340, stone: 480, cloth: 130, food: 100 },
        conditionText: '집중 타이머 5회 완주 + 누적 집중 100분', condition: { type: 'milestone', minEra: 1, stats: { focusCount: 5, focusTotalMinutes: 100 } }
      },
      {
        id: 'round_table_hall', name: '원탁 기사 대연회장', emoji: '⚔️', era: 1, radius: 2.5, bonusPop: 18, xp: 68, incomeGold: 28,
        desc: '기사들이 둘러앉는 거대한 원탁 연회장',
        cost: { gold: 1800, wood: 440, stone: 400, livestock: 120, cloth: 90 },
        conditionText: '일정·이벤트 3회 완료 + 기한 내 할 일 8회', condition: { type: 'milestone', minEra: 1, stats: { eventsCompleted: 3, onTimeTodosCompleted: 8 } }
      },
      {
        id: 'venice_doge_palace', name: '베네치아 두칼레 궁전', emoji: '🦁', era: 2, radius: 2.7, bonusPop: 25, xp: 100, incomeGold: 44,
        desc: '분홍 대리석 아케이드가 물가를 따라 이어진 총독 궁전',
        cost: { gold: 5800, wood: 700, stone: 900, knowledge: 260, wine: 200 },
        conditionText: '2시대 + 할 일 40회 + 기한 내 완료 20회', condition: { type: 'milestone', minEra: 2, stats: { todosCompleted: 40, onTimeTodosCompleted: 20 } },
        produces: { key: 'culture', ratePerMin: 5 }
      },
      {
        id: 'renaissance_bridge_plaza', name: '폰테 베키오 상점교', emoji: '🌉', era: 2, radius: 2.6, bonusPop: 22, xp: 92, incomeGold: 42,
        desc: '다리 위에 금은방과 상점이 늘어선 아치 다리',
        cost: { gold: 4200, wood: 560, stone: 780, craft: 220, ore: 180 },
        conditionText: '2시대 + 습관 체크 25회 + 습관 10일 연속', condition: { type: 'milestone', minEra: 2, stats: { habitChecks: 25, maxHabitStreak: 10 } },
        produces: { key: 'craft', ratePerMin: 6 }
      },
      {
        id: 'medici_botanical_villa', name: '메디치 대정원 별궁', emoji: '🌿', era: 2, radius: 2.7, bonusPop: 24, xp: 96, incomeGold: 40,
        desc: '정형 화단과 분수가 펼쳐진 메디치가의 별궁',
        cost: { gold: 4800, wood: 520, stone: 640, wine: 240, knowledge: 160 },
        conditionText: '2시대 + 출석 10일 + 장기 프로젝트 2개 완수', condition: { type: 'milestone', minEra: 2, stats: { activeDays: 10, longProjectsCompleted: 2 } },
        produces: { key: 'wine', ratePerMin: 6 }
      },
      {
        id: 'grand_bell_campanile', name: '산마르코 대종탑', emoji: '🔔', era: 2, radius: 2.2, bonusPop: 23, xp: 94, incomeGold: 40,
        desc: '광장을 굽어보는 붉은 벽돌 종탑',
        cost: { gold: 3400, wood: 480, stone: 620, ore: 160, knowledge: 200 },
        conditionText: '2시대 + 집중 10회 완주 + 누적 집중 240분(4시간)', condition: { type: 'milestone', minEra: 2, stats: { focusCount: 10, focusTotalMinutes: 240 } },
        produces: { key: 'knowledge', ratePerMin: 6 }
      },
      {
        id: 'grand_central_terminus', name: '유럽 대중앙역', emoji: '🚂', era: 3, radius: 2.8, bonusPop: 32, xp: 130, incomeGold: 60,
        desc: '철골 유리 지붕 아래 대륙 열차가 모이는 종착역',
        cost: { gold: 14000, wood: 1150, stone: 1450, steel: 380, steam: 360, coal: 300 },
        conditionText: '3시대 + 할 일 75회 + 일정·이벤트 12회', condition: { type: 'milestone', minEra: 3, stats: { todosCompleted: 75, eventsCompleted: 12 } },
        produces: { key: 'steam', ratePerMin: 9 }
      },
      {
        id: 'national_pantheon', name: '대판테온 영묘', emoji: '🏛️', era: 3, radius: 2.8, bonusPop: 30, xp: 125, incomeGold: 56,
        desc: '거대한 돔과 기둥이 위인들을 모신 신전',
        cost: { gold: 11000, wood: 1050, stone: 1400, culture: 340, steel: 260 },
        conditionText: '3시대 + 깊은 할 일(1시간+) 35회 + 누적 집중 600분(10시간)', condition: { type: 'milestone', minEra: 3, stats: { deepTodosCompleted: 35, focusTotalMinutes: 600 } },
        produces: { key: 'knowledge', ratePerMin: 9 }
      },
      {
        id: 'royal_botanic_dome', name: '왕립 대식물원 돔', emoji: '🌺', era: 3, radius: 2.7, bonusPop: 28, xp: 115, incomeGold: 52,
        desc: '열대 식물이 가득한 철골 유리 돔 식물원',
        cost: { gold: 8500, wood: 800, stone: 900, culture: 300, steam: 240, coal: 200 },
        conditionText: '3시대 + 습관 체크 60회 + 출석 21일', condition: { type: 'milestone', minEra: 3, stats: { habitChecks: 60, activeDays: 21 } },
        produces: { key: 'culture', ratePerMin: 8 }
      },
      {
        id: 'world_expo_palace', name: '만국박람회 그랑팔레', emoji: '🌐', era: 3, radius: 2.9, bonusPop: 36, xp: 140, incomeGold: 70,
        desc: '세계의 발명품이 전시되는 거대한 유리 박람회 궁전',
        cost: { gold: 15000, wood: 1150, stone: 1450, culture: 420, steel: 320, steam: 300 },
        conditionText: '3시대 + 장기 프로젝트 8개 + 기한 내 완료 40회 + 출석 45일', condition: { type: 'milestone', minEra: 3, stats: { longProjectsCompleted: 8, onTimeTodosCompleted: 40, activeDays: 45 } },
        produces: { key: 'culture', ratePerMin: 10 }
      }
    ],

    DIFFICULTY_REWARDS: {
      easy: { id: 'easy', label: '단기·가벼움', gold: 45, wood: 14, stone: 9, xp: 12 },
      medium: { id: 'medium', label: '단기·보통', gold: 90, wood: 28, stone: 18, xp: 24 },
      hard: { id: 'hard', label: '단기·묵직함', gold: 170, wood: 52, stone: 36, xp: 44 }
    },

    FOCUS_PRESETS: {
      demo: { id: 'demo', label: '10초 체험 (보상·통계 미포함)', seconds: 10, minutes: 0, isDemo: true, gold: 0, wood: 0, stone: 0, xp: 0, reward: { gold: 0, wood: 0, stone: 0, xp: 0 } },
      quick15: { id: 'quick15', label: '15분 짧은 집중', seconds: 900, minutes: 15, isDemo: false, gold: 95, wood: 45, stone: 32, xp: 75, reward: { gold: 95, wood: 45, stone: 32, xp: 75 } },
      pomodoro: { id: 'pomodoro', label: '25분 뽀모도로', seconds: 1500, minutes: 25, isDemo: false, gold: 180, wood: 60, stone: 48, xp: 55, reward: { gold: 180, wood: 60, stone: 48, xp: 55 } },
      deep: { id: 'deep', label: '50분 딥워크', seconds: 3000, minutes: 50, isDemo: false, gold: 380, wood: 120, stone: 96, xp: 110, reward: { gold: 380, wood: 120, stone: 96, xp: 110 } }
    },

    // Gold sinks & productivity boosters
    BOOSTERS: {
      festival: { id: 'festival', name: '30분 영지 대축제', icon: '🎆', costGold: 650, durationSec: 1800, desc: '30분 동안 마을에 축제가 열려 할 일·습관·집중·일정의 골드·자원·XP 보상이 모두 2배가 됩니다! (건물 방치 수익 제외)' },
      focus_contract: { id: 'focus_contract', name: '황금 집중 계약', icon: '⏳', costGold: 320, desc: '다음 집중 타이머를 완주하면 보상 2.5배! (미루기 방지 약속 장치)' },
      streak_shield: { id: 'streak_shield', name: '습관 스트릭 방패', icon: '🛡️', costGold: 450, maxOwned: 5, desc: '바쁜 날 하루 습관을 놓쳐도 연속 기록을 1회 자동으로 지켜줍니다.' }
    },

    TRADE_OFFERS: [
      { key: 'wood', amount: 50, costGold: 250, unlockEra: 1 },
      { key: 'stone', amount: 50, costGold: 320, unlockEra: 1 },
      { key: 'food', amount: 40, costGold: 220, unlockEra: 1 },
      { key: 'livestock', amount: 30, costGold: 230, unlockEra: 1 },
      { key: 'cloth', amount: 30, costGold: 260, unlockEra: 1 },
      { key: 'ore', amount: 30, costGold: 290, unlockEra: 1 },
      { key: 'coal', amount: 30, costGold: 520, unlockEra: 3 },
      { key: 'craft', amount: 25, costGold: 480, unlockEra: 2 },
      { key: 'wine', amount: 25, costGold: 450, unlockEra: 2 },
      { key: 'knowledge', amount: 25, costGold: 520, unlockEra: 2 },
      { key: 'steel', amount: 25, costGold: 680, unlockEra: 3 },
      { key: 'steam', amount: 25, costGold: 720, unlockEra: 3 },
      { key: 'culture', amount: 25, costGold: 750, unlockEra: 3 }
    ],

    UPGRADES: {
      focus_academy: { id: 'focus_academy', icon: '📚', name: '집중 학술원', desc: '집중 타이머 보상 영구 +25%/레벨', baseCost: 900, costMult: 2.1, maxLevel: 5 },
      guild_charter: { id: 'guild_charter', icon: '🏆', name: '길드 대헌장', desc: '장기 프로젝트 완료 대보상 영구 +25%/레벨', baseCost: 1400, costMult: 2.2, maxLevel: 5 },
      vitality_guild: { id: 'vitality_guild', icon: '🔥', name: '활기 장인길드', desc: '단기 할 일·습관 XP 영구 +20%/레벨', baseCost: 1100, costMult: 2.1, maxLevel: 5 },
      trade_fleet: { id: 'trade_fleet', icon: '⛵', name: '대양 무역선단', desc: '강 위 3D 무역선 +1척 증편 & 항구 무역 수익 +30%', baseCost: 1800, costMult: 2.4, maxLevel: 3 },
      royal_builders: { id: 'royal_builders', icon: '🏗️', name: '왕립 건축국', desc: '건물 착공 속도 +40% & 자율 발전 주기 단축', baseCost: 1500, costMult: 2.2, maxLevel: 3 }
    },

    SEASONS: [
      { id: 'spring', name: '봄·여름 초원', icon: '🌿', costGold: 0, desc: '싱그러운 햇살 초원과 푸른 숲의 기본 유럽 풍경' },
      { id: 'sakura', name: '벚꽃 피는 봄', icon: '🌸', costGold: 4000, desc: '연분홍 벚꽃 나무와 흩날리는 꽃잎이 어우러진 화사한 봄 영지' },
      { id: 'autumn', name: '황금빛 가을 단풍', icon: '🍂', costGold: 6500, desc: '붉고 노란 유럽 단풍과 낙엽이 흩날리는 낭만적인 가을 영지' },
      { id: 'winter', name: '눈 내리는 유럽 겨울', icon: '❄️', costGold: 10000, desc: '하얀 눈꽃이 내리고 지붕과 숲에 설경이 내려앉은 겨울 동화 영지' }
    ],

    OFFLINE_CONFIG: {
      EFFICIENCY: 0.70,
      TAPER_AFTER_SECONDS: 2 * 3600,
      TAPER_RATE: 0.22,
      MAX_SECONDS: 72 * 3600,
      MIN_REPORT_SECONDS: 120,
      CHUNK_SECONDS: 180,
      BUILD_INTERVAL_SEC: 4200,
      MAX_BUILT_PER_SESSION: 6,
      MAX_UPGRADED_PER_SESSION: 6
    },

    EVENT_REWARDS: {
      event: {
        label: '이벤트',
        specialLabel: '🎊 미니 축제 10분',
        gold: 140, wood: 35, stone: 25, food: 0, xp: 55,
        festivalMinutes: 10, specialtyQty: 0, specialtyBundle: 0,
        grantFocusBoost: false, grantShield: 0
      },
      deadline: {
        label: '마감·약속',
        specialLabel: '📜 특산자원 + 집중 2.5배권',
        gold: 180, wood: 40, stone: 45, food: 0, xp: 75,
        festivalMinutes: 0, specialtyQty: 14, specialtyBundle: 0,
        grantFocusBoost: true, grantShield: 0
      },
      life: {
        label: '건강·생활',
        specialLabel: '🛡️ 습관 방패 +1',
        gold: 120, wood: 25, stone: 20, food: 35, xp: 50,
        festivalMinutes: 0, specialtyQty: 0, specialtyBundle: 0,
        grantFocusBoost: false, grantShield: 1
      },
      anniversary: {
        label: '기념일',
        specialLabel: '🎊 축제 20분 + 희귀 특산 선물',
        gold: 260, wood: 55, stone: 50, food: 0, xp: 110,
        festivalMinutes: 20, specialtyQty: 0, specialtyBundle: 12,
        grantFocusBoost: false, grantShield: 0
      }
    }
  };

  // =========================================================================
  // 3. Helper Utilities
  // =========================================================================

  // ---- Expansion pack: 49 additional regular buildings (data-driven; 100 total) ----
  (function registerExpansionBuildings() {
    var COST_KEYS = { g: 'gold', w: 'wood', s: 'stone', fo: 'food', lv: 'livestock', cl: 'cloth', or: 'ore', cr: 'craft',
      wi: 'wine', kn: 'knowledge', co: 'coal', st: 'steel', sm: 'steam', cu: 'culture' };
    function parseCost(text) {
      var out = {};
      text.split(' ').forEach(function (token) {
        var m = /^([a-z]+)(\d+)$/.exec(token);
        out[COST_KEYS[m[1]]] = Number(m[2]);
      });
      return out;
    }
    // [id, era, category, emoji, radius, eraNames, eraDescs, cost, pop, xp, incomeGold, produces, flags]
    // produces: [primaryKey, rate] or [primaryKey, rate, secondaryKey, rate]; flags: 'r' = riversideOnly
    var SPECS = [
      ['cooper', 1, 'craft', '🪣', 1.2, ['술통 공방', '길드 통장이 공방', '근대 제통 공장'],
        ['통장이가 나무판을 휘어 맥주통과 물통을 짜 맞춥니다.', '길드 장인들이 오크통에 쇠테를 둘러 포도주 저장용 통을 만듭니다.', '증기 톱과 압착기로 균일한 통을 대량으로 만들어 출하합니다.'],
        'g170 w85 s30 fo15', 2, 24, 5, null, ''],
      ['tannery', 1, 'craft', '🥾', 1.3, ['무두질 공방', '길드 가죽 공방', '근대 제혁소'],
        ['가죽을 잿물에 담가 무두질해 장화와 허리띠를 만듭니다.', '염색한 고급 가죽으로 안장과 책 표지를 만듭니다.', '약품 통에서 가죽을 무두질해 공장에 공급합니다.'],
        'g200 w70 s55 lv14', 2, 26, 6, null, ''],
      ['pottery', 1, 'craft', '🏺', 1.2, ['토기 가마', '유약 도자 공방', '근대 도자 공장'],
        ['물레를 돌려 빚은 항아리와 그릇을 가마에서 굽습니다.', '유약을 입힌 도자기에 푸른 무늬를 그려 넣습니다.', '틀과 가스 가마로 식기 세트를 대량 생산합니다.'],
        'g160 w65 s50 cl12', 2, 24, 5, null, ''],
      ['apiary', 1, 'craft', '🐝', 1.3, ['양봉장', '수도원 꿀벌 농원', '근대 양봉 농원'],
        ['나무 벌통에서 꿀벌이 꿀을 모으고 아이들이 벌집을 살핍니다.', '수도원 정원에서 꿀과 밀랍을 거두어 초와 과자를 만듭니다.', '이동식 벌통 상자로 꿀을 체계적으로 수확합니다.'],
        'g140 w60 s25 fo25', 2, 22, 4, ['food', 4], ''],
      ['orchard', 1, 'craft', '🍎', 1.7, ['과수원', '돌담 과수원', '근대 과수 농원'],
        ['사과와 배나무가 줄지어 선 언덕 과수원입니다.', '돌담으로 둘러싼 과수원에서 과일과 사과술을 빚습니다.', '품종을 나누어 가꾸고 나무 상자에 담아 도시로 보냅니다.'],
        'g190 w75 s35 fo20', 2, 24, 5, ['food', 5], ''],
      ['butcher', 1, 'craft', '🥩', 1.2, ['푸줏간', '길드 정육점', '근대 정육 시장'],
        ['도마 위에서 고기를 다듬어 갈고리에 매달아 팝니다.', '길드 정육점이 소금에 절인 햄과 소시지를 내놓습니다.', '유리 진열장에 정리된 고기가 시장 손님을 맞이합니다.'],
        'g210 w70 s55 lv20 fo15', 2, 26, 6, null, ''],
      ['chandler', 1, 'craft', '🕯️', 1.1, ['양초 공방', '밀랍 양초 공방', '가스등 양초 상점'],
        ['동물 기름과 심지를 녹여 양초를 굳힙니다.', '밀랍 양초를 향초와 성당용 큰 초로 만듭니다.', '가스등 시대에도 선물용 양초를 찾는 손님이 이어집니다.'],
        'g170 w55 s40 lv15 cl10', 2, 22, 5, null, ''],
      ['herbalist', 1, 'living', '🌿', 1.3, ['약초꾼 오두막', '수도원 약초 정원사', '근대 약용 식물원'],
        ['초가 처마에 약초 다발이 걸린 숲속 오두막입니다.', '수도원 정원사가 약초를 구분해 환자에게 나누어 줍니다.', '유리 온실에서 약용 식물을 기르고 이름표를 붙입니다.'],
        'g150 w60 s35 fo20', 2, 22, 4, null, ''],
      ['fletcher', 1, 'craft', '🏹', 1.2, ['활 공방', '길드 궁수 공방', '근대 사냥 용품점'],
        ['주목 나무를 깎아 활을 만들고 깃털을 붙여 화살을 만듭니다.', '길드 장인이 정확한 활과 화살통을 만들어 기사단에 납품합니다.', '사냥 클럽 신사들이 정교한 활과 장비를 둘러봅니다.'],
        'g200 w95 s45 or10', 2, 25, 5, null, ''],
      ['charcoal_kiln', 1, 'mill', '🔥', 1.4, ['숯가마', '목탄 가마', '근대 코크스 가마'],
        ['흙으로 덮은 장작더미에서 연기가 피어올라 숯이 구워집니다.', '벽돌 가마가 대장간과 유리 공방에 쓸 숯을 꾸준히 공급합니다.', '밀폐 가마에서 석탄을 구워 강한 코크스를 만듭니다.'],
        'g240 w110 s55 or15', 2, 28, 7, ['wood', 8, 'coal', 6], ''],
      ['fisherman_hut', 1, 'craft', '🎣', 1.1, ['어부의 오두막', '강변 어시장', '근대 수산 시장'],
        ['강가 말뚝 위 오두막에서 그물을 말리고 물고기를 손질합니다.', '아침마다 어부들이 잡은 생선을 늘어놓고 흥정합니다.', '얼음을 채운 상자에 담긴 생선이 기차 시간에 맞춰 출하됩니다.'],
        'g180 w80 s30 cl15', 2, 24, 6, ['food', 7], 'r'],
      ['granary', 1, 'mill', '🌾', 1.5, ['곡식 창고', '석조 곡창', '근대 곡물 저장소'],
        ['높은 마루 위에 곡식 자루를 쌓아 쥐와 습기를 피합니다.', '두꺼운 석벽 곡창이 흉년에 대비해 곡식을 보관합니다.', '철제 저장고와 도르래로 곡물을 옮기고 무게를 답니다.'],
        'g230 w100 s70 fo30', 3, 30, 7, ['food', 8], ''],
      ['watchtower', 1, 'living', '🗼', 1.25, ['감시 망루', '석조 감시탑', '근대 전망 망루'],
        ['파수꾼이 나무 망루에서 길과 강을 살피며 종을 칩니다.', '석조 탑 꼭대기에서 횃불 신호로 소식을 전합니다.', '전망대가 된 옛 탑에서 시민들이 마을 전경을 내려다봅니다.'],
        'g260 w90 s110 or12', 2, 26, 6, null, ''],
      ['guild_hall', 1, 'culture', '🏛️', 1.7, ['길드 회관', '상인 길드 회관', '근대 상공회의소'],
        ['장인과 상인이 모여 가격과 규칙을 정하는 목조 회관입니다.', '문장이 걸린 회관에서 길드 대표들이 계약과 분쟁을 조정합니다.', '상공인들이 시장 소식과 교역 정책을 논의하는 회의소입니다.'],
        'g340 w120 s110 cl25 fo20', 4, 32, 9, null, ''],
      ['stone_mason', 1, 'craft', '🧱', 1.4, ['석공 작업장', '석공 길드 공방', '근대 석재 가공소'],
        ['석공이 망치와 정으로 돌을 네모나게 다듬습니다.', '길드 석공들이 성당 기둥과 아치용 돌을 조각합니다.', '동력 톱과 크레인으로 석재를 규격대로 가공합니다.'],
        'g270 w80 s90 or20', 3, 28, 7, ['stone', 7, 'ore', 4], ''],
      ['stable', 1, 'living', '🐴', 1.6, ['마구간', '귀족 마구간', '근대 승마 마방'],
        ['말에게 건초를 먹이고 편자를 갈아 주는 마구간입니다.', '귀족의 명마를 기르고 안장과 마구를 잘 갖추어 둡니다.', '승마 클럽 손님이 말을 빌리고 마부가 마차를 준비합니다.'],
        'g240 w115 s60 fo30', 3, 26, 7, ['livestock', 7], ''],

      ['perfumer', 2, 'craft', '🌸', 1.25, ['향초 공방', '르네상스 향수 공방', '근대 향수 조향소'],
        ['꽃잎과 허브를 말려 향주머니와 향초를 만듭니다.', '증류기로 꽃에서 향을 뽑아 귀족 부인에게 팔 향수를 만듭니다.', '조향사가 향료를 섞어 유리병에 담고 상표를 붙입니다.'],
        'g620 w110 s100 wi25 cr25', 3, 34, 13, ['craft', 6], ''],
      ['jeweler', 2, 'culture', '💍', 1.25, ['금은 세공소', '르네상스 보석 공방', '근대 보석 상점'],
        ['금속을 두드려 반지와 장신구를 만드는 작은 세공소입니다.', '보석 세공사가 귀족 의뢰로 목걸이와 문장 반지를 만듭니다.', '유리장 속 보석을 점원이 천 위에 꺼내 보여 줍니다.'],
        'g880 w100 s120 cr40 kn20', 3, 38, 20, ['craft', 6], ''],
      ['luthier', 2, 'culture', '🎻', 1.3, ['악기 공방', '현악기 제작 공방', '근대 악기 제조소'],
        ['장인이 나무를 깎아 류트와 피리를 만들고 줄을 맵니다.', '바이올린 몸통에 니스를 바르고 소리를 확인합니다.', '작업대마다 건반과 관악기 부품이 놓인 제조소입니다.'],
        'g760 w140 s100 cr35 kn20', 3, 36, 17, ['craft', 5, 'culture', 4], ''],
      ['silk_dyer', 2, 'craft', '🧶', 1.35, ['염색 공방', '비단 염색 공방', '근대 염료 공장'],
        ['큰 통에서 식물 염료로 천을 물들여 볕에 널어 말립니다.', '선명한 붉은색과 푸른색으로 비단을 염색합니다.', '화학 염료를 연구해 색이 쉽게 바래지 않는 천을 만듭니다.'],
        'g680 w120 s110 cl40 wi20', 3, 34, 15, ['cloth', 8], ''],
      ['bookbinder', 2, 'craft', '📖', 1.2, ['제본 공방', '르네상스 제본소', '근대 제본·출판소'],
        ['낱장을 모아 실로 꿰매고 가죽 표지를 붙입니다.', '금박 문양을 찍어 장정본을 만들고 학자에게 납품합니다.', '기계 제본기가 책을 빠르게 묶어 서점으로 보냅니다.'],
        'g640 w110 s100 cr25 kn30', 3, 34, 14, ['knowledge', 5], ''],
      ['spice_house', 2, 'culture', '🧂', 1.4, ['향신료 창고', '동방 향신료 상회', '근대 식민지 상점'],
        ['후추와 계피 자루가 향긋하게 쌓여 있는 창고입니다.', '동방에서 온 향신료를 저울에 달아 요리사와 약제사에게 팝니다.', '향신료와 차, 커피를 이국적인 포장으로 판매합니다.'],
        'g820 w100 s120 fo30 wi30', 4, 36, 18, ['wine', 5], ''],
      ['botanical_courtyard', 2, 'living', '🌳', 1.7, ['약초 안뜰', '식물 정원 중정', '근대 식물 수집원'],
        ['담장 안뜰에 약초와 향기로운 꽃을 구획 지어 심었습니다.', '회랑으로 둘러싼 중정에 희귀한 식물이 자랍니다.', '탐험가들이 가져온 식물에 이름표를 달아 전시합니다.'],
        'g700 w140 s110 fo40 wi20', 4, 32, 13, null, ''],
      ['fencing_school', 2, 'culture', '🤺', 1.4, ['검술 도장', '르네상스 검술 학교', '근대 펜싱 클럽'],
        ['목검을 든 견습생들이 기본 자세를 반복해 익힙니다.', '검술 사범이 가는 검 다루는 법과 예절을 가르칩니다.', '흰 복장의 회원들이 대결하며 승부를 겨룹니다.'],
        'g720 w130 s110 cr30 or20', 4, 34, 15, null, ''],
      ['academy_music', 2, 'culture', '🎼', 1.6, ['성가 학당', '음악 아카데미', '근대 음악원'],
        ['성가대 소년들이 악보를 보며 성가를 연습합니다.', '화성과 작곡을 가르치는 음악 아카데미입니다.', '연습실마다 피아노와 현악기 소리가 흘러나옵니다.'],
        'g940 w120 s140 cr30 kn45', 5, 40, 20, ['knowledge', 6], ''],
      ['terracotta_kiln', 2, 'mill', '🧱', 1.6, ['기와 가마', '테라코타 가마', '근대 벽돌 가마'],
        ['흙을 틀에 찍어 말린 뒤 가마에서 기와를 굽습니다.', '붉은 테라코타 기와와 화분이 가마에서 나옵니다.', '대형 가마가 벽돌과 타일을 쉬지 않고 구워 냅니다.'],
        'g650 w150 s130 or35 cr20', 4, 32, 14, ['stone', 7, 'craft', 5], ''],
      ['mosaic_studio', 2, 'craft', '🎨', 1.3, ['모자이크 공방', '모자이크 스튜디오', '근대 타일 공방'],
        ['색 돌을 잘게 깨어 바닥 무늬를 맞추어 봅니다.', '작은 유리 조각으로 성당 벽화를 붙이는 장인들이 일합니다.', '타일로 카페와 역사를 장식할 패턴을 설계합니다.'],
        'g760 w100 s150 cr40 wi15', 3, 36, 16, ['craft', 6], ''],
      ['observing_tower', 2, 'culture', '🔭', 1.3, ['관측 망루', '천문 관측탑', '근대 관측소'],
        ['밤하늘의 별 위치를 기록하는 낮은 관측 망루입니다.', '황동 천문기구로 행성과 달을 관측하는 학자들이 모입니다.', '회전 돔의 망원경으로 시민들에게 별을 보여 줍니다.'],
        'g980 w120 s190 cr30 kn45', 4, 40, 20, ['knowledge', 6], ''],
      ['merchant_palazzo', 2, 'living', '🏠', 1.8, ['상인 저택', '상인 팔라초', '근대 상업 저택'],
        ['아래층은 가게, 위층은 가족이 사는 상인의 석조 저택입니다.', '안뜰과 회랑을 갖춘 부유한 상인의 팔라초입니다.', '상회 사무실과 응접실이 한 건물에 어우러졌습니다.'],
        'g1000 w150 s190 cl40 cr30 wi30', 7, 42, 22, null, ''],
      ['public_bath', 2, 'living', '🛁', 1.6, ['공중 목욕탕', '대리석 공중욕장', '근대 온천 욕장'],
        ['물을 데워 주민이 함께 씻고 쉬는 공중 목욕탕입니다.', '대리석 욕조와 증기실에서 시민들이 피로를 풉니다.', '타일 욕장에서 요양객이 온천수에 몸을 담급니다.'],
        'g680 w100 s170 wi20 kn15', 5, 34, 14, null, ''],
      ['customs_house', 2, 'culture', '🛃', 1.5, ['세관 검문소', '강변 세관', '근대 항만 세관'],
        ['강가에서 배의 짐을 확인하고 통행세를 걷습니다.', '관리들이 화물 장부를 대조해 관세를 매깁니다.', '인장이 찍힌 서류가 오가는 항만 세관입니다.'],
        'g900 w150 s150 cr30 kn30', 4, 36, 21, null, 'r'],
      ['venetian_pier', 2, 'mill', '🚤', 1.5, ['곤돌라 선착장', '베네치아 부두', '근대 수상 정거장'],
        ['길쭉한 곤돌라가 말뚝에 묶여 손님을 기다립니다.', '색칠한 말뚝과 아치 부두에 상인들의 작은 배가 오갑니다.', '수상 버스가 정해진 시각에 승객을 싣고 떠납니다.'],
        'g860 w170 s130 cl30 cr25', 4, 34, 22, null, 'r'],
      ['bell_foundry', 2, 'mill', '🔔', 1.5, ['종 주조소', '교회 종 주조소', '근대 청동 주조소'],
        ['큰 거푸집에 청동을 부어 종을 만듭니다.', '교회와 시청에 설치할 종을 식혀 소리를 점검합니다.', '정밀한 주형으로 종과 청동 장식을 주조합니다.'],
        'g780 w130 s140 or45 cr25', 4, 36, 17, ['ore', 7, 'craft', 4], ''],

      ['patisserie', 3, 'culture', '🥐', 1.3, ['제과 점포', '궁정 제과점', '파리 파티스리'],
        ['오븐에서 갓 나온 빵과 과자가 줄지어 놓입니다.', '귀족 식탁에 오를 정교한 설탕 과자를 만듭니다.', '유리 진열장 속 케이크와 마카롱이 줄지어 반짝입니다.'],
        'g1250 w180 s190 fo50 st15 cu25', 4, 42, 22, ['food', 6, 'culture', 4], ''],
      ['tailor_salon', 3, 'culture', '🧥', 1.35, ['재단사 점포', '귀족 양복점', '파리 맞춤 살롱'],
        ['재단사가 치수를 재어 옷감을 자르고 바느질합니다.', '귀족을 위해 모직과 비단으로 복장을 맞춥니다.', '유행 잡지에서 고른 드레스를 살롱에서 맞춰 줍니다.'],
        'g1400 w170 s180 cl60 st15 cu30', 4, 44, 24, ['cloth', 7, 'culture', 4], ''],
      ['photo_studio', 3, 'culture', '📷', 1.25, ['초상 화실', '초상화 공방', '사진관'],
        ['화가가 손님의 초상을 연필로 스케치합니다.', '초상화가가 가족의 모습을 유화로 그립니다.', '삼각대 위 카메라 앞에서 시민이 처음 사진을 찍습니다.'],
        'g1500 w140 s170 st25 sm20 cu35', 3, 44, 24, ['culture', 5], ''],
      ['bookshop_arcade', 3, 'culture', '📚', 1.6, ['책방', '회랑 서점', '유리 아케이드 서점가'],
        ['작은 책방에서 손으로 베낀 책을 빌려 줍니다.', '인쇄본이 선반에 가득한 회랑 서점입니다.', '유리 지붕 아래 헌책방과 서점이 줄지어 서 있습니다.'],
        'g1350 w170 s200 kn35 cu35', 5, 42, 22, ['knowledge', 6], ''],
      ['newspaper_hq', 3, 'culture', '📰', 1.7, ['소식 게시판', '신문 인쇄소', '일간지 신문사'],
        ['광장 게시판에 소식과 공고가 붙습니다.', '인쇄소에서 주간 신문이 찍혀 시장에 배달됩니다.', '기자와 인쇄공이 아침 신문 마감에 맞춰 바쁩니다.'],
        'g1700 w190 s210 kn45 st30 sm25', 6, 48, 28, ['knowledge', 7], ''],
      ['telegraph_tower', 3, 'mill', '📡', 1.2, ['봉화대', '신호탑', '전신탑'],
        ['언덕 위 봉화로 먼 마을에 소식을 알립니다.', '깃발과 거울로 신호를 주고받는 탑입니다.', '전선을 타고 온 전신이 도시와 도시를 이어 줍니다.'],
        'g1600 w150 s220 st45 sm35 co15', 3, 46, 26, ['steam', 6], ''],
      ['water_tower', 3, 'mill', '💧', 1.3, ['물탱크 망루', '석조 급수탑', '철제 급수탑'],
        ['높은 나무 통에 물을 모아 마을에 흘려 보냅니다.', '석조 급수탑이 수로 물을 저장해 분수에 공급합니다.', '철제 물탱크가 기차와 공장에 물을 대 줍니다.'],
        'g1250 w160 s240 st35 sm25', 3, 38, 20, ['steam', 5], ''],
      ['iron_foundry', 3, 'mill', '🏭', 2.0, ['제철 화덕', '제철 공방', '근대 제철소'],
        ['돌 화덕에서 철광석을 녹여 쇳덩이를 만듭니다.', '풀무와 주형으로 쇳물을 부어 철물을 만듭니다.', '용광로 불빛이 밤하늘을 붉히고 강철 빔이 출하됩니다.'],
        'g1800 w220 s240 or45 co35 st30', 6, 52, 30, ['steel', 8], ''],
      ['locomotive_shed', 3, 'mill', '🚉', 2.1, ['마차 정비고', '기관차 차고', '증기기관차 격납고'],
        ['마차 바퀴와 수레 축을 점검하고 기름칠하는 정비고입니다.', '선로 끝 차고에서 기관차를 정비합니다.', '둥근 지붕 아래 증기기관차가 나란히 대기합니다.'],
        'g1900 w200 s250 st50 sm40 co25', 5, 50, 30, ['steam', 8], ''],
      ['brewery_hall', 3, 'craft', '🍺', 1.7, ['양조장', '수도원 맥주 양조장', '근대 맥주 공장'],
        ['큰 솥에서 맥아를 끓여 맥주를 빚습니다.', '수도원 지하 저장고에서 맥주가 숙성됩니다.', '구리 솥과 병입 라인이 맥주를 쉴 새 없이 만듭니다.'],
        'g1450 w230 s180 fo60 wi35 st15', 5, 44, 24, ['wine', 7], ''],
      ['conservatory_cafe', 3, 'living', '🌴', 1.5, ['온실 찻집', '유리 온실 카페', '근대 온실 카페'],
        ['작은 온실 안에서 차와 과자를 대접합니다.', '귀부인들이 오렌지나무 사이에서 차를 즐깁니다.', '철제 유리 온실에서 손님이 식물을 구경하며 커피를 마십니다.'],
        'g1350 w190 s160 fo40 cu30 st15', 4, 42, 22, ['culture', 5], ''],
      ['court_house', 3, 'living', '🏛️', 1.9, ['재판소', '시립 재판정', '근대 법원'],
        ['마을 원로가 광장에서 분쟁을 듣고 판결합니다.', '시립 재판정에서 서기가 공판 기록을 남깁니다.', '법복 입은 판사와 변호사가 법정에서 변론합니다.'],
        'g1750 w210 s290 kn45 st25 cu35', 6, 50, 26, ['knowledge', 6], ''],
      ['central_bank_annex', 3, 'culture', '🏦', 1.8, ['금고 별관', '은행 별관', '중앙은행 별관'],
        ['튼튼한 철문 뒤에 금화 궤짝을 보관합니다.', '환어음과 예금 장부를 다루는 은행 별관입니다.', '두꺼운 금고와 대리석 영업장이 있는 중앙은행 별관입니다.'],
        'g2200 w180 s300 kn40 st45 cu50', 5, 52, 36, null, ''],
      ['music_hall', 3, 'culture', '🎶', 1.9, ['악단 무대', '음악당 홀', '근대 콘서트홀'],
        ['장터 무대에서 악사들이 흥겹게 연주합니다.', '귀족과 시민이 함께 듣는 실내 연주 홀입니다.', '샹들리에 아래 오케스트라가 교향곡을 연주합니다.'],
        'g1850 w210 s220 cu45 kn30 st20', 6, 50, 28, ['culture', 7], ''],
      ['steam_dock', 3, 'mill', '🚢', 1.9, ['나루 부두', '증기선 선착장', '증기 도크'],
        ['나무 잔교에 작은 배들이 짐을 부립니다.', '석조 선착장에서 범선과 증기선이 짐을 싣습니다.', '증기 크레인이 철제 화물을 선박에 실어 올립니다.'],
        'g1900 w260 s230 st45 sm40 co20', 5, 50, 32, ['steam', 8], 'r'],
      ['boulevard_kiosk', 3, 'living', '🏪', 1.1, ['노점 가판', '광장 가판대', '대로 키오스크'],
        ['작은 노점에서 간식과 신문을 팝니다.', '광장 가판대에서 꽃과 소식을 팝니다.', '대로변 철제 키오스크에 광고 포스터가 붙습니다.'],
        'g1100 w130 s130 cl30 cu25 st10', 3, 40, 18, ['culture', 4], '']
    ];
    SPECS.forEach(function (row) {
      var prod = row[11];
      var def = {
        id: row[0], unlockEra: row[1], category: row[2], emoji: row[3], radius: row[4],
        eraNames: { 1: row[5][0], 2: row[5][1], 3: row[5][2] },
        eraDescs: { 1: row[6][0], 2: row[6][1], 3: row[6][2] },
        cost: parseCost(row[7]), pop: row[8], xp: row[9], maxLevel: 3, upgradeCostMult: 2.0, incomeGold: row[10]
      };
      if (prod) {
        def.produces = { key: prod[0], ratePerMin: prod[1] };
        if (prod.length > 2) def.alsoProduces = { key: prod[2], ratePerMin: prod[3] };
      }
      if (row[12] === 'r') def.riversideOnly = true;
      GAME_DATA_V6.BUILDINGS[def.id] = def;
    });
  })();

  // ---- TDV v15: 12 European Old-Town Buildings (100 -> 112 regular buildings) ----
  (function registerOldTownBuildings() {
    var OLD_TOWN = [
      {
        id: 'stone_archway', unlockEra: 1, category: 'culture', emoji: '🚪', radius: 1.35,
        eraNames: { 1: '아치형 골목 문루', 2: '석조 회랑 아치문', 3: '구시가지 석조 개선문' },
        eraDescs: {
          1: '구시가지 골목 초입을 잇는 아치형 석조 문루와 작은 창방입니다.',
          2: '조각된 아치 아래로 상인과 주민이 오가는 석조 회랑 아치문입니다.',
          3: '고풍스러운 구시가지의 관문이자 만남의 장소가 된 석조 개선문입니다.'
        },
        cost: { gold: 165, wood: 36, stone: 58, cloth: 15 },
        pop: 2, xp: 26, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 6,
        produces: { key: 'cloth', ratePerMin: 4 }
      },
      {
        id: 'cobbler_row', unlockEra: 1, category: 'living', emoji: '👞', radius: 1.25,
        eraNames: { 1: '구두장이 연립가옥', 2: '장인 연립 상가', 3: '구시가지 연립 맨션' },
        eraDescs: {
          1: '1층에는 구두장이의 작업대가, 위층에는 다락방이 이어진 연립가옥입니다.',
          2: '골목을 따라 어깨를 맞대고 늘어선 장인들의 연립 상가입니다.',
          3: '철제 발코니와 높은 창이 돋보이는 구시가지 연립 맨션입니다.'
        },
        cost: { gold: 155, wood: 40, stone: 36, food: 18 },
        pop: 5, xp: 24, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 6,
        produces: { key: 'cloth', ratePerMin: 5 }
      },
      {
        id: 'herb_cloister', unlockEra: 1, category: 'living', emoji: '🌿', radius: 1.45,
        eraNames: { 1: '수도원 회랑 정원', 2: '약초 중정 회랑', 3: '도심 석조 중정원' },
        eraDescs: {
          1: '돌 회랑이 아늑한 안뜰을 감싸고 약초와 꽃이 자라는 정원입니다.',
          2: '아치 기둥 사이로 햇살이 스며드는 향긋한 약초 중정 회랑입니다.',
          3: '분주한 구시가지 한가운데 숨 쉴 틈을 주는 도심 석조 중정원입니다.'
        },
        cost: { gold: 190, wood: 34, stone: 62, food: 20 },
        pop: 3, xp: 28, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 7,
        produces: { key: 'food', ratePerMin: 6 }
      },
      {
        id: 'cheese_cellar', unlockEra: 1, category: 'craft', emoji: '🧀', radius: 1.30,
        eraNames: { 1: '석조 치즈 저장고', 2: '프로방스 숙성 창고', 3: '전통 유제품 공방' },
        eraDescs: {
          1: '서늘한 돌벽 지하실 선반에서 둥근 치즈가 천천히 숙성되는 저장고입니다.',
          2: '프로방스풍 석조 아치 아래 향긋한 숙성 치즈와 버터를 빚는 창고입니다.',
          3: '대대로 이어온 숙성 비법으로 도시 전역에 치즈를 공급하는 유제품 공방입니다.'
        },
        cost: { gold: 195, wood: 38, stone: 56, livestock: 12 },
        pop: 3, xp: 28, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 8,
        produces: { key: 'food', ratePerMin: 7 }
      },
      {
        id: 'florentine_loggia', unlockEra: 2, category: 'culture', emoji: '🏛️', radius: 1.55,
        eraNames: { 1: '석조 아치 회랑', 2: '피렌체 석조 로지아', 3: '고전 조각 회랑' },
        eraDescs: {
          1: '석조 기둥과 둥근 아치가 광장을 향해 열린 만남의 회랑입니다.',
          2: '피렌체 광장처럼 조각상과 우아한 아치가 조화를 이루는 석조 로지아입니다.',
          3: '예술가와 시민이 조각 작품을 감상하며 쉬어 가는 고전 조각 회랑입니다.'
        },
        cost: { gold: 480, wood: 75, stone: 135, craft: 18 },
        pop: 4, xp: 36, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 18,
        produces: { key: 'craft', ratePerMin: 6 }
      },
      {
        id: 'silversmith_palazzo', unlockEra: 2, category: 'craft', emoji: '🥈', radius: 1.45,
        eraNames: { 1: '은세공 저택', 2: '은세공 팔라초', 3: '귀금속 장인 저택' },
        eraDescs: {
          1: '은을 두드려 잔과 장신구를 세공하는 장인의 석조 저택입니다.',
          2: '아치형 진열창 아래 정교한 은식기와 문양 공예품이 빛나는 팔라초입니다.',
          3: '섬세한 세공 전통을 이어가는 구시가지 명품 귀금속 장인 저택입니다.'
        },
        cost: { gold: 520, wood: 80, stone: 125, ore: 22 },
        pop: 5, xp: 38, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 20,
        produces: { key: 'craft', ratePerMin: 8 }
      },
      {
        id: 'trattoria_courtyard', unlockEra: 2, category: 'living', emoji: '🍝', radius: 1.40,
        eraNames: { 1: '골목 선술집 중정', 2: '골목 트라토리아', 3: '테라스 비스트로' },
        eraDescs: {
          1: '덩굴 아래 나무 탁자가 놓인 따뜻한 골목 선술집 안뜰입니다.',
          2: '와인과 파스타 향기가 좁은 돌길로 퍼져 나가는 활기찬 골목 트라토리아입니다.',
          3: '저녁 등불 아래 시민들이 와인과 요리를 즐기는 낭만적인 테라스 비스트로입니다.'
        },
        cost: { gold: 440, wood: 72, stone: 95, wine: 14, food: 30 },
        pop: 5, xp: 34, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 17,
        produces: { key: 'wine', ratePerMin: 7 }
      },
      {
        id: 'fresco_chapel', unlockEra: 2, category: 'culture', emoji: '⛪', radius: 1.50,
        eraNames: { 1: '벽화 소성당', 2: '프레스코 팔각 성당', 3: '르네상스 기념 성당' },
        eraDescs: {
          1: '둥근 돔 천장 아래 소박한 성화가 그려진 아담한 벽화 소성당입니다.',
          2: '팔각 돔과 화려한 프레스코 벽화가 빛나는 르네상스 소성당입니다.',
          3: '역사적 벽화를 보존하며 순례자와 여행객을 맞이하는 기념 성당입니다.'
        },
        cost: { gold: 560, wood: 78, stone: 145, craft: 20 },
        pop: 4, xp: 40, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 20,
        produces: { key: 'knowledge', ratePerMin: 7 }
      },
      {
        id: 'haussmann_corner', unlockEra: 3, category: 'living', emoji: '🏢', radius: 1.55,
        eraNames: { 1: '석조 코너 저택', 2: '팔라초 코너 관저', 3: '오스만 코너 맨션' },
        eraDescs: {
          1: '길모퉁이를 단단하게 감싸는 크림색 석조 코너 저택입니다.',
          2: '우아한 창틀과 모퉁이 탑을 갖춘 르네상스 코너 관저입니다.',
          3: '슬레이트 맨사드 지붕과 연철 발코니가 길모퉁이를 장식하는 파리식 오스만 맨션입니다.'
        },
        cost: { gold: 1050, wood: 140, stone: 240, steel: 24 },
        pop: 11, xp: 48, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 36,
        produces: { key: 'culture', ratePerMin: 7 }
      },
      {
        id: 'patisserie_arcade', unlockEra: 3, category: 'culture', emoji: '🥐', radius: 1.55,
        eraNames: { 1: '아케이드 제과점', 2: '회랑 제과 상점가', 3: '파리 파사주 제과점' },
        eraDescs: {
          1: '지붕 덮인 통로 아래 달콤한 과자와 빵을 파는 제과점입니다.',
          2: '석조 회랑을 따라 디저트와 차 향기가 흐르는 제과 상점가입니다.',
          3: '유리 아치 천장의 파사주 회랑 아래 쇼윈도가 빛나는 파리식 제과점입니다.'
        },
        cost: { gold: 1120, wood: 135, stone: 220, steel: 20, culture: 18 },
        pop: 7, xp: 50, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 38,
        produces: { key: 'culture', ratePerMin: 9 }
      },
      {
        id: 'baroque_townhouse', unlockEra: 3, category: 'living', emoji: '🏰', radius: 1.50,
        eraNames: { 1: '귀족 석조 저택', 2: '바로크 대저택', 3: '드레스덴 바로크 저택' },
        eraDescs: {
          1: '조각된 박공과 높은 창문을 갖춘 품격 있는 귀족 석조 저택입니다.',
          2: '곡선 장식과 황금빛 문장이 어우러진 화려한 바로크 대저택입니다.',
          3: '구시가지 광장을 우아하게 채우는 드레스덴 양식의 바로크 타운하우스입니다.'
        },
        cost: { gold: 1080, wood: 130, stone: 250, craft: 28, steel: 18 },
        pop: 9, xp: 48, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 36,
        produces: { key: 'culture', ratePerMin: 8 }
      },
      {
        id: 'iron_conservatory', unlockEra: 3, category: 'culture', emoji: '🌺', radius: 1.50,
        eraNames: { 1: '유리 정원관', 2: '식물 유리 회랑', 3: '아르누보 유리온실' },
        eraDescs: {
          1: '볕이 잘 드는 창 아래 이국적인 화초를 가꾸는 정원관입니다.',
          2: '섬세한 철틀과 유리창 너머로 상록 식물이 자라는 식물 회랑입니다.',
          3: '곡선 주철 아치와 투명 유리 돔이 어우러진 아르누보 양식의 유리온실입니다.'
        },
        cost: { gold: 1180, wood: 120, stone: 195, steel: 32, steam: 18 },
        pop: 6, xp: 52, maxLevel: 3, upgradeCostMult: 2.0, incomeGold: 38,
        produces: { key: 'knowledge', ratePerMin: 9 },
        alsoProduces: { key: 'culture', ratePerMin: 6, minEra: 3 }
      }
    ];
    OLD_TOWN.forEach(function (def) { GAME_DATA_V6.BUILDINGS[def.id] = def; });
  })();

  GAME_DATA_V6.BUILDING_LIST = Object.values(GAME_DATA_V6.BUILDINGS);

  var LANDMARK_LIST = GAME_DATA_V6.LANDMARKS;
  GAME_DATA_V6.LANDMARKS = Object.fromEntries(LANDMARK_LIST.map(function (def) { return [def.id, def]; }));
  var RESOURCE_ERAS = {};
  GAME_DATA_V6.RESOURCES.forEach(function (r) { RESOURCE_ERAS[r.id] = r.unlockEra; });

  // Primary production appears first. Dual-use buildings keep both outputs as new eras unlock.
  [
    ['stone', 3, 'gatehouse'],
    ['food', 4, 'farm bakery dairy windmill watermill garden well'],
    ['cloth', 3, 'weaver market cottage'],
    ['craft', 5, 'glassworks art_atelier clockmaker marble_yard blacksmith'],
    ['wine', 5, 'winery olive_press tavern orangery'],
    ['knowledge', 5, 'printing_press university cartographer apothecary chapel city_library bell_palazzo guild_bank'],
    ['steel', 6, 'textile_mill gasworks shipyard blacksmith fire_station marble_yard'],
    ['steam', 6, 'train_station tram_depot post_office harbor watermill windmill'],
    ['culture', 6, 'theater department_store bandstand grand_hotel ferris_park triumph_arch stock_exchange hospital loggia manor_house']
  ].forEach(function (group) {
    group[2].split(' ').forEach(function (id) {
      var def = GAME_DATA_V6.BUILDINGS[id];
      if (def.produces && def.alsoProduces) return; // explicit raw-resource production stays untouched
      if (def.produces && def.produces.key === group[0]) return;
      var output = { key: group[0], ratePerMin: group[1] };
      if (def.produces) def.alsoProduces = output;
      else def.produces = output;
    });
  });

  var LEGACY_OPTIONAL_RESOURCES = ['livestock', 'ore', 'coal'];
  var STARTER_GIFTS = { coal: 25, craft: 20, wine: 20, knowledge: 25, steel: 25, steam: 20, culture: 25 };
  var SHIP_CARGO = [null, ['food', 'cloth'], ['wine', 'craft', 'knowledge'], ['steel', 'steam', 'culture']];
  var TODO_BONUSES = [null, ['food', 'cloth'], ['craft', 'knowledge'], ['steel', 'culture']];
  var HABIT_BONUSES = [null, 'food', 'wine', 'culture'];

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function workplaceOutput(def, era) {
    var secondary = def.alsoProduces;
    return secondary && RESOURCE_ERAS[secondary.key] <= era && era >= (secondary.minEra || 1) ? secondary : def.produces;
  }

  function countBuildingsOfEra(era) {
    return GAME_DATA_V6.BUILDING_LIST.filter(function (def) { return def.unlockEra === era; }).length;
  }
  var ERA_UNLOCK_TOASTS = {
    2: '🏛️ 르네상스 시대 도달! 신규 르네상스 건축물 ' + countBuildingsOfEra(2) + '종 해금!',
    3: '🎩 19세기 근대 유럽 도달! 신규 근대 유럽 건축물 ' + countBuildingsOfEra(3) + '종 해금!'
  };

  var AUTO_BUILD_INTERVAL = 60.0;
  var PASSIVE_PACE = 0.25; // gentle idle background ambience; real-life tasks drive 70%+ of growth
  GAME_DATA_V6.AUTO_BUILD_INTERVAL = AUTO_BUILD_INTERVAL;
  GAME_DATA_V6.PASSIVE_PACE = PASSIVE_PACE;
  var HARBOR_BANK_OFFSET = 3.6;
  var SHIP_RIVER_END = 48;
  var SHIP_DOCK_RANGE = 0.6;
  var SHIP_DOCK_SECONDS = 3.5;
  var SHIP_LANE_OFFSET = 1.15;

  var VILLAGER_NAMES = [
    '민수', '서연', '도윤', '하은', '지호', '수빈', '태현', '예린',
    '현우', '지민', '준서', '채원', '시우', '윤서', '건우', '다은'
  ];

  var VILLAGER_ROLES = ['woodcutter', 'farmer', 'baker', 'blacksmith', 'merchant', 'builder'];

  var ROAD_LENGTH = 2;
  var MAX_DYNAMIC_ROAD_TILES = 650;
  var URBAN_CORE_RADIUS = 9.2;
  var PASTORAL_TYPES = new Set(('farm dairy lumber windmill garden orangery winery olive_press paddy_field ranch hill_mine steam_factory ' +
    'apiary orchard herbalist charcoal_kiln botanical_courtyard terracotta_kiln iron_foundry locomotive_shed').split(' '));
  var URBAN_ROW_TYPES = new Set(GAME_DATA_V6.BUILDING_LIST
    .filter(function (def) { return !PASTORAL_TYPES.has(def.id) && !def.riversideOnly; })
    .map(function (def) { return def.id; }));
  var HILL_TYPES = new Set(['hill_mine']);
  var OUTER_INDUSTRY_TYPES = new Set(['steam_factory']);

  var ROAD_DEFAULTS = {
    plaza: ['cobble', 'marble', 'marble'],
    avenue: ['cobble', 'cobble', 'boulevard'],
    street: ['cobble', 'brick', 'brick'],
    alley: ['dirt', 'cobble', 'cobble'],
    spur: ['dirt', 'cobble', 'cobble']
  };

  function roadAngle(dx, dz) { return Math.atan2(dx, dz); }

  function xpRequiredForLevel(level) {
    return Math.round(70 + (level - 1) * 55 + Math.pow(level - 1, 1.35) * 20);
  }

  var SAVE_KEY = 'todo_village_euro_save_v1';
  var PASSIVE_SAVE_INTERVAL = 15000;
  var EVENT_CATEGORIES = ['event', 'deadline', 'life', 'anniversary'];
  var TODO_REPEAT_TYPES = ['once', 'daily', 'weekly'];
  GAME_DATA_V6.TODO_REPEAT_TYPES = TODO_REPEAT_TYPES;
  var DEFAULT_PROJECT_STEPS = ['목표와 계획 정하기', '계획대로 진행하고 중간 점검하기', '결과 정리하고 목표 달성 확인하기'];

  function isTodoScheduledForDate(todo, dateObj) {
    var rt = (todo && todo.repeatType) || 'once';
    if (rt === 'once' || rt === 'daily') return true;
    if (rt === 'weekly') {
      var d = dateObj instanceof Date ? dateObj : new Date();
      return Array.isArray(todo.repeatDays) && todo.repeatDays.includes(d.getDay());
    }
    return true;
  }
  GAME_DATA_V6.isTodoScheduledForDate = isTodoScheduledForDate;

  function localDateStr(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')].join('-');
  }

  function todayStr() {
    return localDateStr(new Date());
  }

  function localDateAfter(date, days) {
    var target = new Date(date.getTime());
    target.setDate(target.getDate() + days);
    return localDateStr(target);
  }

  function validCalendarDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    var parsed = new Date(date + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  }

  // ---- Duration & target-date based todo rewards ----
  GAME_DATA_V6.TODO_DURATION_PRESETS = [
    { minutes: 15, label: '15분', tag: '짧음', gold: 28, wood: 12, stone: 8, xp: 22, specialty: 0 },
    { minutes: 30, label: '30분', tag: '가벼움', gold: 55, wood: 24, stone: 16, xp: 42, specialty: 3 },
    { minutes: 60, label: '1시간', tag: '보통', gold: 110, wood: 48, stone: 34, xp: 85, specialty: 7 },
    { minutes: 120, label: '2시간', tag: '집중', gold: 215, wood: 92, stone: 66, xp: 165, specialty: 14 },
    { minutes: 180, label: '3시간+', tag: '대작업', gold: 330, wood: 140, stone: 100, xp: 250, specialty: 22 }
  ];

  var LEGACY_DIFFICULTY_MINUTES = { easy: 15, medium: 60, hard: 120 };
  var REWARD_KEYS = ['gold', 'wood', 'stone', 'xp', 'specialty'];

  function difficultyForMinutes(minutes) {
    return minutes <= 30 ? 'easy' : minutes <= 90 ? 'medium' : 'hard';
  }

  function todoMinutes(todo) {
    var m = Number(todo.durationMinutes);
    if (Number.isFinite(m) && m > 0) return clamp(m, 5, 480);
    return LEGACY_DIFFICULTY_MINUTES[todo.difficulty] || LEGACY_DIFFICULTY_MINUTES.medium;
  }

  function daysBetween(fromStr, toStr) {
    return Math.round((Date.parse(toStr + 'T00:00:00Z') - Date.parse(fromStr + 'T00:00:00Z')) / 86400000);
  }

  // Piecewise-linear curve through the presets; proportional below 15m, last-segment slope above 180m.
  function baseRewardForMinutes(minutes) {
    var presets = GAME_DATA_V6.TODO_DURATION_PRESETS;
    var out = {};
    REWARD_KEYS.forEach(function (key) {
      var value;
      if (minutes <= presets[0].minutes) {
        value = presets[0][key] * minutes / presets[0].minutes;
      } else {
        var i = 1;
        while (i < presets.length - 1 && minutes > presets[i].minutes) i++;
        var a = presets[i - 1];
        var b = presets[i];
        value = a[key] + (b[key] - a[key]) * (minutes - a.minutes) / (b.minutes - a.minutes);
      }
      out[key] = Math.max(0, Math.round(value));
    });
    return out;
  }

  GAME_DATA_V6.computeTodoReward = function (durationMinutes, dueDate, createdAt) {
    var minutes = Number(durationMinutes);
    minutes = Math.round(clamp(Number.isFinite(minutes) && minutes > 0 ? minutes : 60, 5, 480));
    var base = baseRewardForMinutes(minutes);
    var today = todayStr();
    var due = typeof dueDate === 'string' && validCalendarDate(dueDate) ? dueDate : '';
    var dateMult = 1;
    var bonusLabel = '';
    var isOnTime = true;
    if (due) {
      var created = typeof createdAt === 'string' ? createdAt.slice(0, 10) : '';
      if (!validCalendarDate(created)) created = today;
      var horizonDays = daysBetween(created, due);
      isOnTime = today <= due;
      if (isOnTime) {
        if (horizonDays >= 7) { dateMult = 1.4; bonusLabel = '장기 기한 달성 +40%'; }
        else if (horizonDays >= 2) { dateMult = 1.25; bonusLabel = '기한 준수 +25%'; }
        else { dateMult = 1.15; bonusLabel = '당일 마감 +15%'; }
      }
    }
    return {
      gold: Math.round(base.gold * dateMult),
      wood: Math.round(base.wood * dateMult),
      stone: Math.round(base.stone * dateMult),
      xp: Math.round(base.xp * dateMult),
      specialty: Math.round(base.specialty * dateMult),
      durationMinutes: minutes,
      dueDate: due,
      dateMult: dateMult,
      bonusLabel: bonusLabel,
      isOnTime: isOnTime
    };
  };

  GAME_DATA_V6.computeEventReward = function (category, dateStr, era) {
    var cat = Object.hasOwn(GAME_DATA_V6.EVENT_REWARDS, category) ? category : 'event';
    var base = GAME_DATA_V6.EVENT_REWARDS[cat];
    var diffDays = validCalendarDate(dateStr) ? daysBetween(todayStr(), dateStr) : null;
    var isOnTime = diffDays !== null && diffDays >= 0 && diffDays <= 7;
    var onTimeMult = isOnTime ? 1.30 : 1.0;
    var onTimeLabel = isOnTime ? (diffDays === 0 ? 'D-Day +30%' : '적시 완료 +30%') : '';
    return {
      category: cat,
      gold: Math.round(base.gold * onTimeMult),
      wood: Math.round(base.wood * onTimeMult),
      stone: Math.round(base.stone * onTimeMult),
      food: Math.round(base.food * onTimeMult),
      xp: Math.round(base.xp * onTimeMult),
      festivalMinutes: base.festivalMinutes,
      specialtyQty: Math.round(base.specialtyQty * onTimeMult),
      specialtyBundle: Math.round(base.specialtyBundle * onTimeMult),
      grantFocusBoost: base.grantFocusBoost,
      grantShield: base.grantShield,
      specialLabel: base.specialLabel,
      isOnTime: isOnTime,
      onTimeMult: onTimeMult,
      onTimeLabel: onTimeLabel
    };
  };

  function validEventTime(time) {
    return time === '' || (typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time));
  }

  function cleanProductivityText(text) {
    return typeof text === 'string' ? text.trim() : '';
  }

  function cleanVillageName(name) {
    var trimmed = typeof name === 'string' ? name.trim() : '';
    return trimmed && Array.from(trimmed).length <= 24 ? trimmed : null;
  }

  function FoundationSimV6(options) {
    options = options || {};
    this._persist = options.persist !== false;
    var authUser = null;
    try {
      authUser = typeof window !== 'undefined' && window.TDVAuth && window.TDVAuth.getCurrentUser();
    } catch (_) { authUser = null; }
    if (options.storageKey) this.storageKey = options.storageKey;
    else if (authUser && authUser.storageKey) this.storageKey = authUser.storageKey;
    else if (options.waitForAuth) this.storageKey = null;
    else this.storageKey = SAVE_KEY;
    this._booting = true;
    this._bootToasts = [];
    this._initFreshVillage();
    if (this._persist && this.storageKey) this.loadFromStorage();

    this._onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
    this._onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;
    this._booting = false;
    if (this._onEvent) this._bootToasts.forEach(evt => this._onEvent(evt));
    this._bootToasts = [];

    if (this._persist && global.document && typeof global.addEventListener === 'function') {
      var flush = () => { this.saveToStorage(); };
      global.addEventListener('pagehide', flush);
      global.document.addEventListener('visibilitychange', () => {
        if (global.document.visibilityState === 'hidden') {
          this._hiddenAt = Date.now();
          this.saveToStorage();
        } else if (global.document.visibilityState === 'visible' && this._hiddenAt > 0) {
          var awaySec = Math.floor((Date.now() - this._hiddenAt) / 1000);
          this._hiddenAt = 0;
          if (awaySec >= 20) {
            this._rolloverHabits();
            this.simulateOfflineProgress(awaySec);
            this._notify();
            this.saveToStorage();
          }
        }
      });
    }
  }

  FoundationSimV6.prototype._resetSimulation = function () {
    this._uidCounter = 1;
    this._simTime = 0;
    this._autoBuildTimer = 0;
    this._landmarkQueueTimer = 0;
    this._autoExpandTimer = 0;
    this._merchantTimer = 0;
    this._chainTimer = 0;
    this._eraReadyNotifiedFor = 0;
    this._passiveIncomeTimer = 0;
    this._notifyThrottle = 0;
    this._pendingOfflineReport = null;
    this._suppressEmits = false;
    this._hiddenAt = 0;
    this.focusActive = false;
    this.villagers = [];
    this.ships = [];
    this.vehicles = [];
    this.initialPaths = [];
    this.economyLog = [];
    this.lastSavedAt = null;
    this._lastSaveAttemptAt = -Infinity;
    this._saveDirty = false;
    this._idleSavePending = false;
    this._roadVersion = 1;
    this._buildingVersion = 1;
    this._structDirty = false;
    this._resDirty = false;
    this._roadGraphVersion = 0;
    this._roadGraph = null;
    this._vehicleRoadVersion = 0;
    this._lastAutoBuild = null;
    this.focusHistory = [];
    this.tutorialStep = 0;
  };

  FoundationSimV6.prototype._resetBoostState = function () {
    this.festivalEndsAt = 0;
    this.focusBoostReady = false;
    this.streakShields = 0;
    this.upgrades = { focus_academy: 0, guild_charter: 0, vitality_guild: 0, trade_fleet: 0, royal_builders: 0 };
    this.unlockedSeasons = ['spring'];
    this.activeSeason = 'spring';
    this.territoryExpandQueued = false;
  };

  FoundationSimV6.prototype._loadBoostState = function (save) {
    var upgradeDefs = GAME_DATA_V6.UPGRADES;
    var seasonDefs = GAME_DATA_V6.SEASONS;
    this._resetBoostState();
    var ends = Number(save.festivalEndsAt);
    this.festivalEndsAt = Number.isFinite(ends) && ends > 0 ? ends : 0;
    this.focusBoostReady = save.focusBoostReady === true;
    var shields = Math.floor(Number(save.streakShields));
    this.streakShields = Number.isFinite(shields) ? clamp(shields, 0, GAME_DATA_V6.BOOSTERS.streak_shield.maxOwned) : 0;
    var saved = save.upgrades && typeof save.upgrades === 'object' ? save.upgrades : {};
    for (var id in upgradeDefs) {
      var lv = Math.floor(Number(saved[id]));
      this.upgrades[id] = Number.isFinite(lv) ? clamp(lv, 0, upgradeDefs[id].maxLevel) : 0;
    }
    if (Array.isArray(save.unlockedSeasons)) {
      seasonDefs.forEach(function (s) {
        if (s.id !== 'spring' && save.unlockedSeasons.indexOf(s.id) >= 0) this.unlockedSeasons.push(s.id);
      }, this);
    }
    this.activeSeason = this.unlockedSeasons.indexOf(save.activeSeason) >= 0 ? save.activeSeason : 'spring';
    this.territoryExpandQueued = save.territoryExpandQueued === true &&
      this.territoryStage < GAME_DATA_V6.TERRITORY_TIERS.length;
  };

  FoundationSimV6.prototype._festivalRemainingSec = function () {
    return Math.max(0, Math.ceil((this.festivalEndsAt - Date.now()) / 1000));
  };

  FoundationSimV6.prototype._festivalMult = function () {
    return this._festivalRemainingSec() > 0 ? 2 : 1;
  };

  FoundationSimV6.prototype._initFreshVillage = function () {
    this._resetSimulation();
    this.lastActiveDate = todayStr();

    this.villageName = '초원의 투두 영지';
    this.onboardingCompleted = false;
    this.era = 1;
    this.territoryStage = 1;
    this.territoryRadius = GAME_DATA_V6.TERRITORY_TIERS[0].radius;
    this.territoryName = GAME_DATA_V6.TERRITORY_TIERS[0].name;

    this.level = 1;
    this.xp = 0;
    this.xpToNext = xpRequiredForLevel(1);
    this.resources = {
      gold: 220, wood: 110, stone: 85, food: 45, livestock: 20, cloth: 20, ore: 10, coal: 0,
      craft: 0, wine: 0, knowledge: 0, steel: 0, steam: 0, culture: 0
    };
    this.streakBonus = 1.0;
    this.autoBuild = true;
    this.reserveProtection = false;
    this.tutorialStep = 0;
    this.focusHistory = [];
    this._lastAutoBuild = null;
    this._resetBoostState();

    this.buildings = [];
    this.completedTaskCount = 0;
    this.autoBuildQueue = [];
    this._unlockedLandmarks = new Set();
    this.roadTiles = [];

    this._initStarterWorld();
    this.customProjects = [];
    this.events = [];
    this.stats = this._freshStats();
    this._recordActiveToday();
    this._syncVehicles();
    this._syncTradingShips();
    this._refreshLandmarkUnlocks(true);
  };

  function validSaveRows(rows, idKey, validateRow) {
    if (!Array.isArray(rows)) return false;
    var ids = new Set();
    for (var row of rows) {
      var id = row && row[idKey];
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,96}$/.test(id) || ids.has(id) || !validateRow(row)) {
        return false;
      }
      ids.add(id);
    }
    return true;
  }

  function validSavePosition(item) {
    var limit = GAME_DATA_V6.WORLD_HALF_SIZE;
    return Number.isFinite(item.x) && Math.abs(item.x) <= limit &&
      Number.isFinite(item.z) && Math.abs(item.z) <= limit;
  }

  function validSavedBuilding(building) {
    if (typeof building.id !== 'string' || typeof building.isLandmark !== 'boolean') return false;
    var catalog = building.isLandmark ? GAME_DATA_V6.LANDMARKS : GAME_DATA_V6.BUILDINGS;
    if (!Object.hasOwn(catalog, building.id)) return false;
    var maxLevel = building.isLandmark ? 3 : catalog[building.id].maxLevel;
    return validSavePosition(building) && Number.isFinite(building.y) && building.y >= -0.45 && building.y <= 2.78 &&
      Number.isFinite(building.rotY) &&
      building.radius === catalog[building.id].radius && Number.isInteger(building.level) &&
      building.level >= 1 && building.level <= maxLevel && Number.isFinite(building.buildProgress) &&
      building.buildProgress >= 0 && building.buildProgress <= 1 &&
      Number.isInteger(building.builtEra) && Object.hasOwn(GAME_DATA_V6.ERAS, building.builtEra) &&
      (building._quietConstruction === undefined || typeof building._quietConstruction === 'boolean');
  }

  function validSavedRoad(tile) {
    return validSavePosition(tile) && Number.isFinite(tile.angle) &&
      Number.isFinite(tile.width) && tile.width > 0 && tile.width <= 52 &&
      Number.isFinite(tile.length) && tile.length > 0 && tile.length <= 52 &&
      typeof tile.kind === 'string' && Object.hasOwn(ROAD_DEFAULTS, tile.kind) &&
      GAME_DATA_V6.ROAD_STYLES.some(style => style.id === tile.style) &&
      typeof tile.autoStyled === 'boolean' && (tile.bridge === undefined || typeof tile.bridge === 'boolean') &&
      (tile.name === undefined || typeof tile.name === 'string');
  }

  function validSavedTask(task) {
    return typeof task.title === 'string' && !!task.title.trim() && typeof task.done === 'boolean';
  }

  function validSavedCustomProject(project) {
    return !!cleanProductivityText(project.title) &&
      (project.dueDate === '' || validCalendarDate(project.dueDate)) &&
      typeof project.createdAt === 'string' && Number.isFinite(Date.parse(project.createdAt)) &&
      (project.rewardClaimed === undefined || typeof project.rewardClaimed === 'boolean') &&
      validSaveRows(project.steps, 'id', step => validSavedTask(step) &&
        (step.rewardClaimed === undefined || typeof step.rewardClaimed === 'boolean')) &&
      project.steps.length > 0 && project.completed === project.steps.every(step => step.done);
  }

  function validSavedEvent(event) {
    return validSavedTask(event) && validCalendarDate(event.date) && validEventTime(event.time) &&
      EVENT_CATEGORIES.includes(event.category) && typeof event.memo === 'string' && typeof event.rewardClaimed === 'boolean';
  }

  function validateSave(save) {
    if (!save || save.version !== 1) return '지원하지 않는 저장 데이터 형식입니다.';
    if (!cleanVillageName(save.villageName) || typeof save.savedAt !== 'string' || !Number.isFinite(Date.parse(save.savedAt)) ||
        typeof save.lastActiveDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(save.lastActiveDate) ||
        !Number.isFinite(save.era) || !Number.isFinite(save.territoryStage) ||
        !Number.isFinite(save.territoryRadius) || save.territoryRadius <= 0 ||
        save.territoryRadius > GAME_DATA_V6.WORLD_HALF_SIZE ||
        !Number.isSafeInteger(save.level) || save.level < 1 || !Number.isSafeInteger(save.xpToNext) ||
        !Number.isSafeInteger(save.xp) || save.xp < 0 || save.xp >= save.xpToNext ||
        !Number.isFinite(save.streakBonus) || save.streakBonus < 1 || typeof save.autoBuild !== 'boolean' ||
        (save.reserveProtection !== undefined && typeof save.reserveProtection !== 'boolean') ||
        !Number.isSafeInteger(save.completedTaskCount) || save.completedTaskCount < 0) {
      return '영지 정보가 올바르지 않습니다.';
    }
    if (!save.resources || !GAME_DATA_V6.RESOURCES.every(r =>
      (save.resources[r.id] === undefined && LEGACY_OPTIONAL_RESOURCES.indexOf(r.id) >= 0) ||
      (Number.isFinite(save.resources[r.id]) && save.resources[r.id] >= 0))) return '자원 정보가 올바르지 않습니다.';
    if (!validSaveRows(save.buildings, 'uid', validSavedBuilding) ||
        !validSaveRows(save.roadTiles, 'id', validSavedRoad) || !save.roadTiles.length) {
      return '건물 또는 도로 정보가 올바르지 않습니다.';
    }
    if (!validSaveRows(save.todos, 'id', todo =>
      validSavedTask(todo) && typeof todo.difficulty === 'string' &&
        Object.hasOwn(GAME_DATA_V6.DIFFICULTY_REWARDS, todo.difficulty) &&
        (todo.durationMinutes === undefined || (Number.isFinite(todo.durationMinutes) && todo.durationMinutes > 0)) &&
        (todo.dueDate === undefined || todo.dueDate === '' || validCalendarDate(todo.dueDate)) &&
        (todo.createdDate === undefined || todo.createdDate === '' || validCalendarDate(todo.createdDate)) &&
        (todo.rewardClaimed === undefined || typeof todo.rewardClaimed === 'boolean') &&
        (todo.repeatType === undefined || TODO_REPEAT_TYPES.includes(todo.repeatType)) &&
        (todo.repeatDays === undefined || (Array.isArray(todo.repeatDays) &&
          todo.repeatDays.every(d => Number.isInteger(d) && d >= 0 && d <= 6))) &&
        (todo.completedDate === undefined || todo.completedDate === '' || validCalendarDate(todo.completedDate)) &&
        (todo.repeatCount === undefined || (Number.isSafeInteger(todo.repeatCount) && todo.repeatCount >= 0))) ||
        !validSaveRows(save.habits, 'id', habit => typeof habit.title === 'string' && !!habit.title.trim() &&
          typeof habit.icon === 'string' && Number.isSafeInteger(habit.streak) && habit.streak >= 0 &&
          typeof habit.doneToday === 'boolean') ||
        !validSaveRows(save.projects, 'id', project => typeof project.title === 'string' && !!project.title.trim() &&
          typeof project.emoji === 'string' && typeof project.landmarkId === 'string' &&
          Object.hasOwn(GAME_DATA_V6.LANDMARKS, project.landmarkId) &&
          validSaveRows(project.steps, 'id', validSavedTask))) {
      return '할 일, 습관 또는 프로젝트 정보가 올바르지 않습니다.';
    }
    if ((save.customProjects !== undefined && !validSaveRows(save.customProjects, 'id', validSavedCustomProject)) ||
        (save.events !== undefined && !validSaveRows(save.events, 'id', validSavedEvent))) {
      return '장기 프로젝트 또는 일정 정보가 올바르지 않습니다.';
    }
    if (!Array.isArray(save.unlockedLandmarks) || !save.unlockedLandmarks.every(id =>
      typeof id === 'string' && Object.hasOwn(GAME_DATA_V6.LANDMARKS, id)) ||
        new Set(save.unlockedLandmarks).size !== save.unlockedLandmarks.length ||
        !validSaveRows(save.autoBuildQueue, 'id', item => item.kind === 'landmark' &&
          save.unlockedLandmarks.includes(item.id) && !save.buildings.some(b => b.id === item.id))) {
      return '랜드마크 정보가 올바르지 않습니다.';
    }
    return null;
  }

  var STAT_COUNT_KEYS = ['todosCompleted', 'quickTodosCompleted', 'deepTodosCompleted', 'onTimeTodosCompleted',
    'longProjectsCompleted', 'eventsCompleted', 'habitChecks', 'maxHabitStreak', 'focusCount', 'focusTotalMinutes'];

  FoundationSimV6.prototype._freshStats = function () {
    var stats = { activeDates: [] };
    STAT_COUNT_KEYS.forEach(function (key) { stats[key] = 0; });
    return stats;
  };

  FoundationSimV6.prototype._recordActiveToday = function () {
    if (!this.stats) this.stats = this._freshStats();
    var today = todayStr();
    if (this.stats.activeDates.indexOf(today) < 0) this.stats.activeDates.push(today);
  };

  FoundationSimV6.prototype._loadStats = function (save) {
    var raw = save.stats && typeof save.stats === 'object' ? save.stats : {};
    var stats = this._freshStats();
    STAT_COUNT_KEYS.forEach(function (key) {
      var n = Math.floor(Number(raw[key]));
      stats[key] = Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0;
    });
    var seen = new Set();
    (Array.isArray(raw.activeDates) ? raw.activeDates : []).forEach(function (d) {
      if (validCalendarDate(d)) seen.add(d);
    });
    stats.activeDates = Array.from(seen).sort().slice(-3660);
    // Backfill legacy saves (and never let derived data fall below what the village already shows).
    var todos = this.todos;
    var doneTodos = todos.filter(function (t) { return t.done; });
    stats.todosCompleted = Math.max(stats.todosCompleted, doneTodos.length);
    stats.quickTodosCompleted = Math.max(stats.quickTodosCompleted, doneTodos.filter(function (t) { return todoMinutes(t) <= 30; }).length);
    stats.deepTodosCompleted = Math.max(stats.deepTodosCompleted, doneTodos.filter(function (t) { return todoMinutes(t) >= 60; }).length);
    stats.eventsCompleted = Math.max(stats.eventsCompleted, this.events.filter(function (e) { return e.done; }).length);
    stats.longProjectsCompleted = Math.max(stats.longProjectsCompleted,
      this.customProjects.filter(function (p) { return p.completed; }).length);
    this.habits.forEach(function (h) { stats.maxHabitStreak = Math.max(stats.maxHabitStreak, h.streak); });
    this.stats = stats;
    this._recordActiveToday();
  };

  FoundationSimV6.prototype._buildSaveObject = function () {
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      lastActiveDate: this.lastActiveDate,
      villageName: this.villageName,
      onboardingCompleted: this.onboardingCompleted,
      era: this.era,
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      territoryStage: this.territoryStage,
      territoryRadius: this.territoryRadius,
      resources: this.resources,
      streakBonus: this.streakBonus,
      autoBuild: this.autoBuild,
      reserveProtection: !!this.reserveProtection,
      completedTaskCount: this.completedTaskCount,
      buildings: this.buildings,
      roadTiles: this.roadTiles,
      todos: this.todos,
      habits: this.habits,
      projects: this.projects,
      customProjects: this.customProjects,
      events: this.events,
      autoBuildQueue: this.autoBuildQueue,
      unlockedLandmarks: Array.from(this._unlockedLandmarks),
      stats: this.stats,
      festivalEndsAt: this.festivalEndsAt,
      focusBoostReady: this.focusBoostReady,
      streakShields: this.streakShields,
      upgrades: this.upgrades,
      unlockedSeasons: this.unlockedSeasons,
      activeSeason: this.activeSeason,
      territoryExpandQueued: this.territoryExpandQueued,
      focusHistory: this.focusHistory,
      tutorialStep: this.tutorialStep
    };
  };

  FoundationSimV6.prototype.exportSave = function () {
    return JSON.parse(JSON.stringify(this._buildSaveObject()));
  };

  FoundationSimV6.prototype._rolloverHabits = function () {
    var today = todayStr();
    if (this.lastActiveDate === today) return false;
    var gapDays = Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(this.lastActiveDate + 'T00:00:00Z')) / 86400000);
    var missed = gapDays > 1 || this.habits.some(habit => habit.streak > 0 && !habit.doneToday);
    this.lastActiveDate = today;
    this.habits.forEach(habit => { habit.doneToday = false; });
    if (missed && gapDays >= 1) {
      var hasStreak = this.habits.some(habit => habit.streak > 0);
      if (this.streakShields > 0 && hasStreak) {
        this.streakShields -= 1;
        this._emit({ type: 'toast', text: '🛡️ 습관 스트릭 방패가 연속 기록을 지켜냈어요! (남은 방패 ' + this.streakShields + '개)', tone: 'success' });
        this._emit({ type: 'log', icon: '🛡️', text: '스트릭 방패 1개를 사용해 습관 연속 기록을 보호했습니다.' });
      } else if (gapDays > 1 && hasStreak) {
        this._emit({ type: 'toast', text: '🌙 며칠 쉬었네요. 연속 기록이 잠시 멈췄을 뿐이니 오늘부터 다시 시작해요!', tone: 'info' });
      }
    }
    var resetRecurringCount = 0;
    var clearedOnceCount = 0;
    if (Array.isArray(this.todos)) {
      var nextTodos = [];
      for (var i = 0; i < this.todos.length; i++) {
        var t = this.todos[i];
        var rt = t.repeatType || 'once';
        if (rt === 'daily' || rt === 'weekly') {
          if (t.done || t.rewardClaimed) resetRecurringCount += 1;
          t.done = false;
          t.rewardClaimed = false;
          nextTodos.push(t);
        } else if (t.done === true) {
          clearedOnceCount += 1;
        } else {
          nextTodos.push(t);
        }
      }
      this.todos = nextTodos;
    }
    if (resetRecurringCount > 0 || clearedOnceCount > 0) {
      this._emit({ type: 'log', icon: '🌅', text: '새 하루가 시작되어 반복 할 일이 초기화되었습니다.' });
    }
    this._recalcStreakBonus();
    return true;
  };

  FoundationSimV6.prototype._restoreSave = function (save, fromStorage) {
    var error = validateSave(save);
    if (error) return { ok: false, error: error };

    this._resetSimulation();
    this.lastActiveDate = save.lastActiveDate;
    this.villageName = cleanVillageName(save.villageName);
    this.era = clamp(Math.floor(save.era), 1, 3);
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    this.territoryStage = clamp(Math.floor(save.territoryStage), 1, tiers.length);
    var tier = tiers[this.territoryStage - 1];
    this.territoryRadius = tier.radius;
    this.territoryName = tier.name;
    this.level = save.level;
    this.xp = save.xp;
    this.xpToNext = save.xpToNext;
    this.resources = Object.fromEntries(GAME_DATA_V6.RESOURCES.map(r => [r.id, save.resources[r.id] === undefined ? 0 : save.resources[r.id]]));
    this.streakBonus = save.streakBonus;
    this.autoBuild = save.autoBuild;
    this.reserveProtection = save.reserveProtection === true;
    this.completedTaskCount = save.completedTaskCount;
    this.buildings = save.buildings;
    this.roadTiles = save.roadTiles;
    this._buildingVersion += 1;
    this._roadVersion += 1;
    this.todos = save.todos;
    this.habits = save.habits;
    this.projects = save.projects;
    this.customProjects = save.customProjects || [];
    this.events = save.events || [];
    this.autoBuildQueue = save.autoBuildQueue;
    this._unlockedLandmarks = new Set(save.unlockedLandmarks);
    this._loadBoostState(save);
    this._loadStats(save);

    // Resume the shared ID sequence before spawning movers or accepting new work.
    var focusHistoryIds = Array.isArray(save.focusHistory)
      ? save.focusHistory.map(function (row) { return row && typeof row.id === 'string' ? row.id : ''; }).filter(Boolean)
      : [];
    var ids = this.buildings.map(b => b.uid).concat(
      this.roadTiles.map(tile => tile.id), this.todos.map(todo => todo.id), this.habits.map(habit => habit.id),
      this.projects.concat(this.customProjects).flatMap(project => [project.id, ...project.steps.map(step => step.id)]),
      this.events.map(event => event.id),
      focusHistoryIds
    );
    for (var id of ids) {
      var suffix = /_(\d{1,12})$/.exec(id);
      if (suffix) this._uidCounter = Math.max(this._uidCounter, Number(suffix[1]));
    }

    // Restore focusHistory gently (legacy saves default to []).
    this.focusHistory = [];
    if (Array.isArray(save.focusHistory)) {
      for (var fh = 0; fh < save.focusHistory.length && this.focusHistory.length < 20; fh++) {
        var fhRow = save.focusHistory[fh];
        if (!fhRow || typeof fhRow !== 'object') continue;
        this.focusHistory.push({
          id: typeof fhRow.id === 'string' && fhRow.id ? fhRow.id : this._nextUid('focus'),
          presetId: typeof fhRow.presetId === 'string' ? fhRow.presetId : 'pomodoro',
          label: typeof fhRow.label === 'string' ? fhRow.label : '',
          minutes: Number.isFinite(Number(fhRow.minutes)) ? Math.max(0, Math.round(Number(fhRow.minutes))) : 0,
          isDemo: !!fhRow.isDemo,
          gold: Number.isFinite(Number(fhRow.gold)) ? Math.max(0, Math.round(Number(fhRow.gold))) : 0,
          wood: Number.isFinite(Number(fhRow.wood)) ? Math.max(0, Math.round(Number(fhRow.wood))) : 0,
          stone: Number.isFinite(Number(fhRow.stone)) ? Math.max(0, Math.round(Number(fhRow.stone))) : 0,
          xp: Number.isFinite(Number(fhRow.xp)) ? Math.max(0, Math.round(Number(fhRow.xp))) : 0,
          completedAt: typeof fhRow.completedAt === 'string' ? fhRow.completedAt : ''
        });
      }
    }

    // Restore tutorialStep (legacy saves without tutorialStep default to 3 = completed).
    if (save.tutorialStep === undefined || save.tutorialStep === null) {
      this.tutorialStep = 3;
    } else {
      var parsedStep = Math.floor(Number(save.tutorialStep));
      this.tutorialStep = Number.isFinite(parsedStep) ? clamp(parsedStep, 0, 3) : 3;
    }

    // Existing saved villages skip onboarding unless the save explicitly says it is unfinished.
    this.onboardingCompleted = save.onboardingCompleted !== false;

    var rolledOver = this._rolloverHabits();
    this._syncVillagerPopulation();
    this._syncTradingShips();
    this._syncVehicles(true);
    this._sanitizeLandmarkUnlocks();
    this._refreshLandmarkUnlocks(true);
    var offlineSimulated = false;
    if (fromStorage) {
      this.lastSavedAt = save.savedAt;
      this._lastSaveAttemptAt = Date.now();
      var savedMs = Date.parse(save.savedAt);
      if (Number.isFinite(savedMs)) {
        var elapsed = Math.floor((Date.now() - savedMs) / 1000);
        if (elapsed >= 20) {
          this.simulateOfflineProgress(elapsed);
          offlineSimulated = true;
        }
      }
    }
    if (offlineSimulated) {
      if (!this.saveToStorage()) this.lastSavedAt = new Date().toISOString();
      this._notify('skip');
    } else {
      this._notify(fromStorage && !rolledOver ? 'skip' : undefined);
    }
    return { ok: true };
  };

  FoundationSimV6.prototype.importSave = function (payload) {
    var save;
    try {
      save = typeof payload === 'string' ? JSON.parse(payload) : JSON.parse(JSON.stringify(payload));
    } catch (_) {
      return { ok: false, error: '저장 데이터를 읽을 수 없습니다.' };
    }
    return this._restoreSave(save, false);
  };

  FoundationSimV6.prototype.saveToStorage = function () {
    if (!this._persist || !this.storageKey) return false;
    this._idleSavePending = false;
    this._lastSaveAttemptAt = Date.now();
    try {
      if (typeof localStorage === 'undefined') return false;
      var save = this._buildSaveObject();
      localStorage.setItem(this.storageKey, JSON.stringify(save));
      this.lastSavedAt = save.savedAt;
      this._saveDirty = false;
      return true;
    } catch (_) {
      return false;
    }
  };

  FoundationSimV6.prototype.loadFromStorage = function () {
    if (!this._persist || !this.storageKey) return { ok: false };
    var save;
    try {
      if (typeof localStorage === 'undefined') return { ok: false };
      var raw = localStorage.getItem(this.storageKey);
      if (raw === null) return { ok: false };
      save = JSON.parse(raw);
    } catch (_) {
      return { ok: false, error: '저장 데이터를 읽을 수 없습니다.' };
    }
    return this._restoreSave(save, true);
  };

  FoundationSimV6.prototype.resetVillage = function () {
    try {
      if (this._persist && this.storageKey && typeof localStorage !== 'undefined') localStorage.removeItem(this.storageKey);
    } catch (_) {
      // A blocked storage backend still allows the current village to reset.
    }
    this._initFreshVillage();
    this._notify('skip');
    this._emit({ type: 'toast', text: '🌱 새로운 영지를 시작했습니다!', tone: 'success' });
    return { ok: true };
  };

  FoundationSimV6.prototype.switchAccountStorage = function (storageKey) {
    // Flush any pending changes to the previous account before leaving it.
    if (this._saveDirty && this.storageKey) this.saveToStorage();
    this.storageKey = storageKey || null;
    this._initFreshVillage();
    this._resetBoostState();
    this._saveDirty = false;
    if (this._persist && this.storageKey) {
      var has = false;
      try { has = typeof localStorage !== 'undefined' && localStorage.getItem(this.storageKey) !== null; } catch (_) { has = false; }
      if (has) this.loadFromStorage();
    }
    this._recordActiveToday();
    this._notify('skip');
    return this.getState();
  };

  FoundationSimV6.prototype.setVillageName = function (name) {
    var cleanName = cleanVillageName(name);
    if (!cleanName) return { ok: false, error: '영지 이름은 1자 이상 24자 이하여야 합니다.' };
    this.villageName = cleanName;
    this._notify();
    return { ok: true, villageName: this.villageName };
  };

  FoundationSimV6.prototype._nextUid = function (prefix) {
    this._uidCounter += 1;
    return prefix + '_' + this._uidCounter;
  };

  FoundationSimV6.prototype._emit = function (evt) {
    if (this._suppressEmits) return;
    if (evt.type === 'log') {
      this.economyLog.unshift({
        id: this._nextUid('log'),
        icon: evt.icon || '✨',
        text: evt.text,
        time: Math.floor(this._simTime)
      });
      if (this.economyLog.length > 18) {
        this.economyLog.length = 18;
      }
    }
    if (this._onEvent) {
      this._onEvent(evt);
    } else if (this._booting && evt.type === 'toast') {
      this._bootToasts.push(evt);
    }
  };

  FoundationSimV6.prototype._notify = function (saveMode) {
    if (this._suppressEmits) return;
    if (saveMode !== 'skip') this._rolloverHabits();
    this._checkQueuedExpansion();
    this._refreshLandmarkUnlocks();
    if (this._persist && saveMode !== 'skip') {
      this._saveDirty = true;
      if (saveMode !== 'background') {
        this.saveToStorage();
      } else if (Date.now() - this._lastSaveAttemptAt >= PASSIVE_SAVE_INTERVAL) {
        if (typeof global.document !== 'undefined') {
          if (!this._idleSavePending) {
            this._idleSavePending = true;
            var self = this;
            var runIdleSave = function () {
              if (!self._idleSavePending) return;
              self._idleSavePending = false;
              self.saveToStorage();
            };
            if (typeof global.requestIdleCallback === 'function') {
              global.requestIdleCallback(runIdleSave, { timeout: 1000 });
            } else {
              setTimeout(runIdleSave, 0);
            }
          }
        } else {
          this.saveToStorage();
        }
      }
    }
    if (this._onStateChange) {
      this._onStateChange(this.getState());
    }
  };

  FoundationSimV6.prototype._nearestRoad = function (x, z, limit = Infinity) {
    var nearest = null;
    for (var tile of this.roadTiles) {
      var dist = Math.hypot(x - tile.x, z - tile.z);
      if (dist < limit) {
        nearest = tile;
        limit = dist;
      }
    }
    return nearest;
  };

  function roadDistance(x, z, tile) {
    var dx = x - tile.x;
    var dz = z - tile.z;
    var sn = Math.sin(tile.angle);
    var cs = Math.cos(tile.angle);
    var spine = Math.max(0, (tile.length - tile.width) / 2);
    return Math.hypot(dx * cs - dz * sn, Math.max(0, Math.abs(dx * sn + dz * cs) - spine)) - tile.width / 2;
  }

  FoundationSimV6.prototype._addRoadChain = function (points, kind, width, name, bridge = false, step = 0.96, maxTiles = Infinity) {
    if (!Array.isArray(points) || points.length < 2) return false;
    var style = ROAD_DEFAULTS[kind][this.era - 1];
    if (points.length > 2 && name !== 'Vieille Ville') {
      var bends = points.slice(1).flatMap(([x, z], i) => {
        var [px, pz] = points[i];
        return [[px * 0.78 + x * 0.22, pz * 0.78 + z * 0.22], [px * 0.22 + x * 0.78, pz * 0.22 + z * 0.78]];
      });
      points = [points[0], ...bends, points.at(-1)];
    }
    var spacing = step > 0 ? step : 0.96;
    var tileLen = Math.max(ROAD_LENGTH, Number((spacing * (kind === 'alley' ? 1.35 : 1.40)).toFixed(2)));
    var offset = 0;
    var added = false;
    for (var i = 1; i < points.length; i++) {
      if (this.roadTiles.length >= maxTiles) break;
      var [x, z] = points[i - 1];
      var dx = points[i][0] - x;
      var dz = points[i][1] - z;
      var length = Math.hypot(dx, dz);
      if (!length) continue;
      for (; offset <= length; offset += spacing) {
        if (this.roadTiles.length >= maxTiles) break;
        var nx = x + offset * dx / length;
        var nz = z + offset * dz / length;
        if ((!bridge && isWaterAtV4(nx, nz)) || this._nearestRoad(nx, nz, 0.56)) continue;
        var tile = { x: nx, z: nz, angle: roadAngle(dx, dz), width: width,
          length: tileLen, kind: kind, style: style, autoStyled: true, name: name, bridge: bridge };
        if (this._roadBlocked(tile)) continue;
        tile.id = this._nextUid('road');
        this.roadTiles.push(tile);
        added = true;
      }
      offset -= length;
    }
    if (added) this._roadVersion += 1;
    return added;
  };

  FoundationSimV6.prototype._roadBlocked = function (tile) {
    var halfSpan = Math.max(tile.length || ROAD_LENGTH, tile.width || 1.5) * 0.5;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      var req = frontageRadius(b.id, b.radius);
      var reach = req + halfSpan;
      if (Math.abs(b.x - tile.x) >= reach || Math.abs(b.z - tile.z) >= reach) continue;
      if (roadDistance(b.x, b.z, tile) < req) return true;
    }
    return false;
  };

  FoundationSimV6.prototype._addPocket = function (name, points) {
    var added = false;
    for (var [x, z, angle] of points) {
      if (isWaterAtV4(x, z)) continue;
      var tile = { x: x, z: z, angle: angle, width: 1.65, length: 1.85, kind: 'plaza',
        style: ROAD_DEFAULTS.plaza[this.era - 1], autoStyled: true, name: name };
      if (this._roadBlocked(tile)) continue;
      tile.id = this._nextUid('road');
      this.roadTiles.push(tile);
      added = true;
    }
    if (added) this._roadVersion += 1;
  };

  function oldTownRing(a) {
    var z = 0.2 + Math.max(-6.3, 6.8 * Math.sin(a) + Math.cos(a * 3 - 0.6) * 0.65);
    z -= Math.max(0, Math.sin(a)) * 0.52 + 0.7 * Math.exp(-((a - 2.38) ** 2) / 0.38);
    var x = -0.8 + 8.2 * Math.cos(a) + Math.sin(a * 2 + 0.4) * 0.85;
    x += 0.9 * Math.exp(-((a - 2.38) ** 2) / 0.26);
    return [Math.min(x, riverCenterXAtZ(z) - 4.25), z];
  }

  function outerRingPoint(radius, angle, maxR, bankSide) {
    var wobble = Math.sin(angle * 2 + 0.4) * 0.48 + Math.cos(angle * 3 - 0.5) * 0.32;
    var r = Math.min(radius + wobble, maxR);
    var x = Math.cos(angle) * r;
    var z = Math.sin(angle) * r;
    var riverX = riverCenterXAtZ(z);
    if (bankSide < 0) x = Math.min(x, riverX - 4.35);
    else if (bankSide > 0) x = Math.max(x, riverX + 4.35);
    var curR = Math.hypot(x, z);
    if (curR > maxR && curR > 1e-6) {
      if (bankSide > 0) {
        // Preserve river margin on East Bank by trimming |z| to fit inside maxR
        var maxZ = Math.sqrt(Math.max(0, maxR * maxR - x * x));
        z = clamp(z, -maxZ, maxZ);
      } else {
        var scale = maxR / curR;
        x *= scale;
        z *= scale;
      }
    }
    return [Number(x.toFixed(2)), Number(z.toFixed(2))];
  }

  function sampleRingArc(radius, aStart, aEnd, steps, maxR, bankSide) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var a = aStart + (aEnd - aStart) * (i / steps);
      var pt = outerRingPoint(radius, a, maxR, bankSide);
      var riverX = riverCenterXAtZ(pt[1]);
      if (bankSide < 0 && pt[0] > riverX - 4.15) continue;
      if (bankSide > 0 && pt[0] < riverX + 4.15) continue;
      if (Math.hypot(pt[0], pt[1]) <= maxR + 0.05) pts.push(pt);
    }
    return pts;
  }

  function sampleBankQuay(zStart, zEnd, steps, maxR, bankSide) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var z = zStart + (zEnd - zStart) * (i / steps);
      var x = riverCenterXAtZ(z) + bankSide * 4.35;
      if (Math.hypot(x, z) <= maxR) pts.push([Number(x.toFixed(2)), Number(z.toFixed(2))]);
    }
    return pts;
  }

  function bendLink(p1, p2, bendAmount) {
    var mx = (p1[0] + p2[0]) * 0.5;
    var mz = (p1[1] + p2[1]) * 0.5;
    var dx = p2[0] - p1[0];
    var dz = p2[1] - p1[1];
    var len = Math.hypot(dx, dz) || 1;
    var wx = mx - (dz / len) * bendAmount;
    var wz = mz + (dx / len) * bendAmount;
    return [p1, [Number(wx.toFixed(2)), Number(wz.toFixed(2))], p2];
  }

  FoundationSimV6.prototype._initRoadNetwork = function () {
    this._addPocket('Place Centrale', [[-1.2, -0.7, 0.38], [-0.3, -1, 0.04], [0.07, -0.08, 0.8], [-0.94, 0.42, -0.32]]);
    this._addPocket('Place du Peyra', [[-7.35, 0.35, 0.8], [-6.4, 0.47, 1.2], [-6.9, 1.24, 0.3]]);
    this._addPocket('Place Surian', [[3.73, 3.65, 0.6], [4.66, 4.02, 1.2], [4, 4.49, -0.2]]);
    this._addRoadChain(Array.from({ length: 49 }, (_, i) => oldTownRing(i * Math.PI / 24)),
      'avenue', 1.83, 'Vieille Ville');
    this._addRoadChain([oldTownRing(4.1), [-4.1, -3.7], [-2.5, -2.9], [-0.65, -0.68],
      [1.82, 0.32], [3.68, 1.85], [4.2, 4], oldTownRing(0.55)], 'street', 1.45, 'Rue de la Coste');
    this._addRoadChain([oldTownRing(3.05), [-6.8, 0.8], [-5.6, 1.83], [-3.86, 1.78],
      [-2.4, 0.82], [-0.6, -0.4], [1.1, -2.02], [3.58, -2.75], oldTownRing(5.74)],
      'street', 1.42, 'Rue du Marché');
    this._addRoadChain([oldTownRing(2.62), [-7, 2.6], [-6.8, 0.8]], 'street', 1.38, 'Rue du Peyra');
    this._addRoadChain([[4.2, 4], [2.85, 5.05], oldTownRing(1.18)], 'street', 1.5, "Rue de l’Évêché");
    this._addRoadChain([oldTownRing(6.08), [9.25, -0.55], [11.05, -1.5],
      [10.75, 0.55], [10.65, 2.3], [10.35, 4.4]], 'street', 1.5, 'Quai du Port');
    // 2 narrow winding inner alleys carving authentic European old-town shortcuts (clear of all 8 starters)
    this._addRoadChain([oldTownRing(4.85), [0.35, -4.35], [1.1, -2.02]], 'alley', 0.92, 'Ruelle des Arcades');
    this._addRoadChain([[-3.86, 1.78], [-4.35, 3.65], [-3.55, 5.2], oldTownRing(1.94)], 'alley', 0.92, 'Ruelle de la Fontaine');
  };

  // Multi-ring + cross-street + winding alley European Old-Town block network for Stages 2-6
  FoundationSimV6.prototype._expandRoadNetworkForStage = function () {
    var stage = this.territoryStage;
    var maxR = this.territoryRadius - 1.5;
    var bridgeX = riverCenterXAtZ(0);

    if (stage === 2) {
      // Stage 2 (r=18.0): West-North-South 2nd concentric ring arc + 3 cross-streets + 2 alleys + 2 pocket plazas
      var r2Arc = sampleRingArc(14.5, 0.86, 5.36, 14, maxR, -1);
      this._addRoadChain(r2Arc, 'street', 1.58, 'Boulevard des Remparts', false, 1.58);
      // Tie river-side arc ends back into Stage 1 to close the 4 European blocks cleanly
      this._addRoadChain([r2Arc[0], [10.1, 7.6], [10.35, 4.4]], 'street', 1.48, 'Quai Sud', false, 1.52);
      this._addRoadChain([r2Arc[r2Arc.length - 1], [6.8, -8.1], [6.0, -5.4], oldTownRing(5.74)], 'street', 1.48, 'Rue du Coteau', false, 1.52);

      // 3 radial cross-streets connecting Vieille Ville to Boulevard des Remparts (avoiding starter buildings)
      var pNord = outerRingPoint(14.5, 4.56, maxR, -1);
      var pOuest = outerRingPoint(14.5, 3.14, maxR, -1);
      var pSud = outerRingPoint(14.5, 1.70, maxR, -1);
      this._addRoadChain([oldTownRing(4.58), [-1.9, -9.8], pNord], 'street', 1.5, 'Rue du Nord', false, 1.52);
      this._addRoadChain([oldTownRing(3.14), [-11.5, 0.05], pOuest], 'street', 1.5, "Rue de l'Ouest", false, 1.52);
      this._addRoadChain([oldTownRing(1.68), [-2.0, 10.2], pSud], 'street', 1.5, 'Rue du Sud', false, 1.52);

      // 2 narrow winding alleys dividing the NW & SW blocks
      this._addRoadChain(bendLink(oldTownRing(3.78), outerRingPoint(14.5, 3.84, maxR, -1), 0.75), 'alley', 0.95, 'Ruelle du Nord-Ouest', false, 1.42);
      this._addRoadChain(bendLink(oldTownRing(2.26), outerRingPoint(14.5, 2.34, maxR, -1), -0.75), 'alley', 0.95, 'Ruelle du Sud-Ouest', false, 1.42);

      // 2 neighborhood pocket plazas
      this._addPocket('Place du Nord', [[pNord[0], pNord[1], 0.25], [pNord[0] + 0.85, pNord[1] + 0.35, 1.15], [pNord[0] - 0.45, pNord[1] + 0.8, -0.5]]);
      this._addPocket('Place du Sud', [[pSud[0], pSud[1], -0.2], [pSud[0] + 0.85, pSud[1] - 0.35, 0.9], [pSud[0] - 0.45, pSud[1] - 0.75, -0.7]]);
      return;
    }

    if (stage === 3) {
      // Stage 3 (r=23.5): Pont du Port bridge + East-Bank Old-Town Quarter + West-side outer cross-loop
      this._addRoadChain([[11.05, -1.5], [bridgeX + 4.8, 1.69]], 'street', 1.55, 'Pont du Port', true, 1.12);

      // East-Bank Riverside Quay + Mini East-Bank Loop + 2 Alleys + Place de la Rive Est
      var eastQuay3 = sampleBankQuay(3.0, -11.2, 8, maxR, 1);
      this._addRoadChain(eastQuay3, 'street', 1.48, 'Quai de la Rive Est', false, 1.82);
      var eastLoop3 = [[bridgeX + 4.8, 1.69], [21.55, -0.4], [21.35, -3.7], [20.5, -7.0], [19.0, -9.9], eastQuay3[eastQuay3.length - 1]];
      this._addRoadChain(eastLoop3, 'street', 1.45, 'Rue de la Rive Est', false, 1.82);
      this._addPocket('Place de la Rive Est', [[19.9, -1.2, 0.35], [20.55, -1.85, 1.15], [19.55, -2.25, -0.4]]);
      this._addRoadChain([[riverCenterXAtZ(-3.6) + 4.35, -3.6], [19.9, -3.9], [21.35, -3.7]], 'alley', 0.95, "Ruelle de l'Est", false, 1.48);
      this._addRoadChain([[riverCenterXAtZ(-7.2) + 4.35, -7.2], [19.0, -7.5], [20.45, -7.1]], 'alley', 0.95, 'Ruelle du Bac', false, 1.48);

      // West-side outer cross-loop connecting North-West and South-West blocks
      var r3West = sampleRingArc(20.1, 1.04, 5.20, 14, maxR, -1);
      this._addRoadChain(r3West, 'avenue', 1.68, "Boulevard de l'Ouest", false, 1.92);
      // Tie ends to Stage 2 ring + 3 cross-streets + 2 winding alleys
      var r2MaxR = 16.5;
      this._addRoadChain(bendLink(outerRingPoint(14.5, 0.86, r2MaxR, -1), r3West[0], 0.5), 'street', 1.5, 'Rue du Quai Sud', false, 1.82);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 5.36, r2MaxR, -1), r3West[r3West.length - 1], -0.5), 'street', 1.5, 'Rue du Quai Nord', false, 1.82);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 4.92, r2MaxR, -1), outerRingPoint(20.1, 4.92, maxR, -1), 0.55), 'street', 1.52, 'Rue du Coteau Nord', false, 1.82);
      var pOuest3 = outerRingPoint(20.1, 3.55, maxR, -1);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 3.55, r2MaxR, -1), pOuest3, -0.5), 'street', 1.52, 'Rue de la Colline Ouest', false, 1.82);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 2.12, r2MaxR, -1), outerRingPoint(20.1, 2.12, maxR, -1), 0.55), 'street', 1.52, 'Rue du Verger Sud', false, 1.82);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 4.12, r2MaxR, -1), outerRingPoint(20.1, 4.12, maxR, -1), 0.65), 'alley', 0.95, 'Ruelle des Tisserands', false, 1.58);
      this._addRoadChain(bendLink(outerRingPoint(14.5, 2.74, r2MaxR, -1), outerRingPoint(20.1, 2.74, maxR, -1), -0.65), 'alley', 0.95, 'Ruelle du Moulin', false, 1.58);
      this._addPocket("Place de l'Ouest", [[pOuest3[0], pOuest3[1], 0.45], [pOuest3[0] + 0.8, pOuest3[1] + 0.55, 1.25]]);
      return;
    }

    if (stage === 4) {
      // Stage 4 (r=29.5): West & East outer boulevard arcs + cross-streets + alleys + plazas
      var r3MaxR = 22.0;
      var r4West = sampleRingArc(26.1, 1.16, 5.12, 14, maxR, -1);
      this._addRoadChain(r4West, 'avenue', 1.75, 'Boulevard du Belvédère', false, 2.18);
      this._addRoadChain(bendLink(outerRingPoint(20.1, 4.58, r3MaxR, -1), outerRingPoint(26.1, 4.58, maxR, -1), 0.6), 'street', 1.55, 'Avenue du Nord', false, 2.08);
      var pBelv = outerRingPoint(26.1, 3.18, maxR, -1);
      this._addRoadChain(bendLink(outerRingPoint(20.1, 3.18, r3MaxR, -1), pBelv, -0.55), 'street', 1.55, 'Avenue du Couchant', false, 2.08);
      this._addRoadChain(bendLink(outerRingPoint(20.1, 1.72, r3MaxR, -1), outerRingPoint(26.1, 1.72, maxR, -1), 0.6), 'street', 1.55, 'Avenue du Midi', false, 2.08);
      this._addRoadChain(bendLink(outerRingPoint(20.1, 3.86, r3MaxR, -1), outerRingPoint(26.1, 3.86, maxR, -1), 0.7), 'alley', 0.98, 'Ruelle des Remparts', false, 1.72);
      this._addRoadChain(bendLink(outerRingPoint(20.1, 2.46, r3MaxR, -1), outerRingPoint(26.1, 2.46, maxR, -1), -0.7), 'alley', 0.98, 'Ruelle des Vignerons', false, 1.72);
      this._addPocket('Place du Belvédère', [[pBelv[0], pBelv[1], 0.3], [pBelv[0] + 0.85, pBelv[1] - 0.5, 1.1]]);

      // East Bank Stage 4 expansion
      var eqNorth4 = sampleBankQuay(-11.2, -20.5, 6, maxR, 1);
      var eqSouth4 = sampleBankQuay(3.0, 18.2, 8, maxR, 1);
      this._addRoadChain(eqNorth4, 'street', 1.5, 'Quai Est Nord', false, 2.08);
      this._addRoadChain(eqSouth4, 'street', 1.5, 'Quai Est Sud', false, 2.08);
      var r4East = [
        eqNorth4[eqNorth4.length - 1], [22.8, -14.8], [25.6, -7.8], [26.7, 0.2], [25.2, 8.8], [22.5, 14.8], eqSouth4[eqSouth4.length - 1]
      ];
      this._addRoadChain(r4East, 'avenue', 1.72, "Boulevard de l'Est", false, 2.18);
      this._addRoadChain(bendLink([21.1, -5.2], [25.9, -5.4], 0.5), 'street', 1.5, "Rue de l'Orient", false, 2.02);
      this._addRoadChain(bendLink([riverCenterXAtZ(8.0) + 4.35, 8.0], [25.3, 8.4], -0.45), 'street', 1.5, 'Rue des Jardins Est', false, 2.02);
      this._addRoadChain(bendLink([riverCenterXAtZ(-14.2) + 4.35, -14.2], [22.9, -14.2], 0.5), 'alley', 0.98, 'Ruelle du Levant', false, 1.72);
      this._addRoadChain(bendLink([riverCenterXAtZ(13.5) + 4.35, 13.5], [23.0, 13.8], -0.5), 'alley', 0.98, 'Ruelle du Port Est', false, 1.72);
      this._addPocket("Place de l'Est", [[26.2, 1.2, 0.4], [25.5, 1.9, 1.2]]);
      return;
    }

    if (stage === 5) {
      // Stage 5 (r=36.5): Grand Ducal outer boulevards on BOTH West & East Banks
      var r4MaxR = 28.0;
      var r5West = sampleRingArc(32.8, 1.26, 5.02, 14, maxR, -1);
      this._addRoadChain(r5West, 'avenue', 1.8, 'Grand Boulevard Ouest', false, 2.38);
      var pRoyale = outerRingPoint(32.8, 3.30, maxR, -1);
      this._addRoadChain(bendLink(outerRingPoint(26.1, 4.45, r4MaxR, -1), outerRingPoint(32.8, 4.45, maxR, -1), 0.7), 'street', 1.58, 'Avenue Royale Nord', false, 2.25);
      this._addRoadChain(bendLink(outerRingPoint(26.1, 3.30, r4MaxR, -1), pRoyale, -0.6), 'street', 1.58, 'Avenue Royale Ouest', false, 2.25);
      this._addRoadChain(bendLink(outerRingPoint(26.1, 2.02, r4MaxR, -1), outerRingPoint(32.8, 2.02, maxR, -1), 0.7), 'street', 1.58, 'Avenue Royale Sud', false, 2.25);
      this._addRoadChain(bendLink(outerRingPoint(26.1, 3.88, r4MaxR, -1), outerRingPoint(32.8, 3.88, maxR, -1), 0.75), 'alley', 1.0, 'Passage du Duc', false, 1.88);
      this._addRoadChain(bendLink(outerRingPoint(26.1, 2.66, r4MaxR, -1), outerRingPoint(32.8, 2.66, maxR, -1), -0.75), 'alley', 1.0, 'Passage des Arts', false, 1.88);
      this._addPocket('Place Royale Ouest', [[pRoyale[0], pRoyale[1], 0.35], [pRoyale[0] + 0.9, pRoyale[1] + 0.45, 1.2]]);

      // East Bank Stage 5
      var eqNorth5 = sampleBankQuay(-20.5, -28.0, 5, maxR, 1);
      var eqSouth5 = sampleBankQuay(18.2, 26.8, 6, maxR, 1);
      this._addRoadChain(eqNorth5, 'street', 1.55, 'Quai Royal Nord', false, 2.25);
      this._addRoadChain(eqSouth5, 'street', 1.55, 'Quai Royal Sud', false, 2.25);
      var r5East = [
        eqNorth5[eqNorth5.length - 1], [26.8, -19.5], [31.6, -9.8], [33.2, 0.0], [31.4, 10.6], [26.6, 20.2], eqSouth5[eqSouth5.length - 1]
      ];
      this._addRoadChain(r5East, 'avenue', 1.8, 'Grand Boulevard Est', false, 2.38);
      this._addRoadChain(bendLink([22.8, -14.8], [28.0, -16.8], 0.6), 'street', 1.55, 'Rue du Levant Nord', false, 2.25);
      this._addRoadChain(bendLink([26.7, 0.2], [33.2, 0.0], -0.45), 'street', 1.55, 'Avenue du Levant', false, 2.25);
      this._addRoadChain(bendLink([22.5, 14.8], [28.2, 16.5], 0.6), 'street', 1.55, 'Rue du Levant Sud', false, 2.25);
      this._addRoadChain(bendLink([25.6, -7.8], [31.8, -8.5], 0.55), 'alley', 1.0, 'Ruelle du Soleil', false, 1.88);
      this._addRoadChain(bendLink([25.2, 8.8], [31.6, 9.5], -0.55), 'alley', 1.0, 'Ruelle de la Rive', false, 1.88);
      this._addPocket('Place du Levant', [[32.6, 0.5, 0.2], [32.0, -0.4, 1.05]]);
      return;
    }

    if (stage >= 6) {
      // Stage 6 (r=44.0): Imperial Capital outer boulevards on BOTH West & East Banks
      var r5MaxR = 35.0;
      var r6West = sampleRingArc(39.8, 1.34, 4.94, 16, maxR, -1);
      this._addRoadChain(r6West, 'avenue', 1.85, 'Boulevard Impérial Ouest', false, 2.55);
      var pEmpW = outerRingPoint(39.8, 3.15, maxR, -1);
      this._addRoadChain(bendLink(outerRingPoint(32.8, 4.32, r5MaxR, -1), outerRingPoint(39.8, 4.32, maxR, -1), 0.8), 'street', 1.6, 'Avenue Impériale Nord', false, 2.42);
      this._addRoadChain(bendLink(outerRingPoint(32.8, 3.15, r5MaxR, -1), pEmpW, -0.7), 'street', 1.6, 'Avenue Impériale Ouest', false, 2.42);
      this._addRoadChain(bendLink(outerRingPoint(32.8, 1.94, r5MaxR, -1), outerRingPoint(39.8, 1.94, maxR, -1), 0.8), 'street', 1.6, 'Avenue Impériale Sud', false, 2.42);
      this._addRoadChain(bendLink(outerRingPoint(32.8, 3.74, r5MaxR, -1), outerRingPoint(39.8, 3.74, maxR, -1), 0.8), 'alley', 1.05, 'Passage Impérial Nord', false, 2.02);
      this._addRoadChain(bendLink(outerRingPoint(32.8, 2.54, r5MaxR, -1), outerRingPoint(39.8, 2.54, maxR, -1), -0.8), 'alley', 1.05, 'Passage Impérial Sud', false, 2.02);
      this._addPocket("Place de l'Empire Ouest", [[pEmpW[0], pEmpW[1], 0.3], [pEmpW[0] + 0.9, pEmpW[1] + 0.5, 1.15]]);

      // East Bank Stage 6
      var eqNorth6 = sampleBankQuay(-28.0, -36.5, 6, maxR, 1);
      var eqSouth6 = sampleBankQuay(26.8, 35.8, 6, maxR, 1);
      this._addRoadChain(eqNorth6, 'street', 1.58, 'Quai Impérial Nord', false, 2.42);
      this._addRoadChain(eqSouth6, 'street', 1.58, 'Quai Impérial Sud', false, 2.42);
      var r6East = [
        eqNorth6[eqNorth6.length - 1], [31.8, -24.5], [38.0, -12.0], [40.0, 0.0], [38.0, 12.2], [31.5, 24.8], eqSouth6[eqSouth6.length - 1]
      ];
      this._addRoadChain(r6East, 'avenue', 1.85, 'Boulevard Impérial Est', false, 2.55);
      this._addRoadChain(bendLink([26.8, -19.5], [33.0, -22.2], 0.7), 'street', 1.58, 'Avenue Est Nord', false, 2.42);
      this._addRoadChain(bendLink([33.2, 0.0], [40.0, 0.0], -0.5), 'street', 1.58, "Avenue de l'Empire Est", false, 2.42);
      this._addRoadChain(bendLink([26.6, 20.2], [32.8, 22.5], 0.7), 'street', 1.58, 'Avenue Est Sud', false, 2.42);
      this._addRoadChain(bendLink([31.6, -9.8], [38.2, -10.8], 0.6), 'alley', 1.05, 'Ruelle Impériale Nord', false, 2.02);
      this._addRoadChain(bendLink([31.4, 10.6], [38.2, 11.2], -0.6), 'alley', 1.05, 'Ruelle Impériale Sud', false, 2.02);
      this._addPocket("Place de l'Empire Est", [[39.4, 0.6, 0.25], [38.8, -0.4, 1.1]]);
    }
  };

  FoundationSimV6.prototype._maybeCarveAlley = function (building) {
    if (!building || this.roadTiles.length >= MAX_DYNAMIC_ROAD_TILES) return false;
    var nearbyUrban = 0;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.uid === building.uid) continue;
      if (!URBAN_ROW_TYPES.has(b.id) && !b.isLandmark) continue;
      if (Math.hypot(b.x - building.x, b.z - building.z) <= 5.5) {
        nearbyUrban += 1;
        if (nearbyUrban >= 2) break;
      }
    }
    if (nearbyUrban < 2) return false;

    var roadA = this._nearestRoad(building.x, building.z, 5.2);
    if (!roadA || roadA.bridge) return false;
    var ax = roadA.x - building.x;
    var az = roadA.z - building.z;
    var aLen = Math.hypot(ax, az) || 1;
    ax /= aLen;
    az /= aLen;

    var roadASide = roadA.x < riverCenterXAtZ(roadA.z);
    var roadB = null;
    var bestDist = Infinity;
    for (var j = 0; j < this.roadTiles.length; j++) {
      var cand = this.roadTiles[j];
      if (cand === roadA || cand.bridge) continue;
      var dFromBld = Math.hypot(cand.x - building.x, cand.z - building.z);
      if (dFromBld < 2.4 || dFromBld > 5.8) continue;
      if ((cand.x < riverCenterXAtZ(cand.z)) !== roadASide) continue;
      var bx = (cand.x - building.x) / dFromBld;
      var bz = (cand.z - building.z) / dFromBld;
      if (ax * bx + az * bz > -0.20) continue;
      var spanAB = Math.hypot(cand.x - roadA.x, cand.z - roadA.z);
      if (spanAB < 3.0 || spanAB > 8.4) continue;
      if (dFromBld < bestDist) {
        bestDist = dFromBld;
        roadB = cand;
      }
    }
    if (!roadB) return false;

    var midX = (roadA.x + roadB.x) * 0.5;
    var midZ = (roadA.z + roadB.z) * 0.5;
    if (this._nearestRoad(midX, midZ, 1.55)) return false;

    var dirX = roadB.x - roadA.x;
    var dirZ = roadB.z - roadA.z;
    var dirLen = Math.hypot(dirX, dirZ) || 1;
    var perpX = -dirZ / dirLen;
    var perpZ = dirX / dirLen;
    var flankDist = frontageRadius(building.id, building.radius) + 0.62;

    var bestPath = null;
    var bestScore = -1;
    for (var sign of [-1, 1]) {
      var wx = building.x + perpX * sign * flankDist;
      var wz = building.z + perpZ * sign * flankDist;
      if (isWaterAtV4(wx, wz) || Math.hypot(wx, wz) > this.territoryRadius - 1.0) continue;
      var probeTile = { x: wx, z: wz, angle: roadAngle(dirX, dirZ), width: 0.90, length: ROAD_LENGTH, kind: 'alley' };
      if (this._roadBlocked(probeTile)) continue;
      var flankScore = this._nearestRoad(wx, wz, 1.2) ? 1 : 2;
      if (flankScore > bestScore) {
        bestScore = flankScore;
        bestPath = [[roadA.x, roadA.z], [wx, wz], [roadB.x, roadB.z]];
      }
    }
    if (!bestPath) return false;
    return this._addRoadChain(bestPath, 'alley', 0.90, undefined, false, 0.96, MAX_DYNAMIC_ROAD_TILES);
  };

  FoundationSimV6.prototype._connectToRoadNetwork = function (x, z, rotY) {
    var building = this.buildings.find(b => b.x === x && b.z === z);
    if (!building) return;
    var isRiverside = !!GAME_DATA_V6.BUILDINGS[building.id]?.riversideOnly;
    if (isRiverside) rotY += Math.PI;
    var reach = frontageRadius(building.id, building.radius) + 0.45;
    var fx = x + Math.sin(rotY) * reach;
    var fz = z + Math.cos(rotY) * reach;
    var nearest = this._nearestRoad(fx, fz);
    if (this.roadTiles.length < MAX_DYNAMIC_ROAD_TILES && nearest) {
      var distToRoad = Math.hypot(nearest.x - fx, nearest.z - fz);
      if (distToRoad > 0.75 && distToRoad <= 8.5) {
        this._addRoadChain([[fx, fz], [nearest.x, nearest.z]], 'alley', 0.92, undefined, false, 0.96, MAX_DYNAMIC_ROAD_TILES);
      }
    }
    if (!PASTORAL_TYPES.has(building.id) && !isRiverside) {
      this._maybeCarveAlley(building);
    }
  };

  FoundationSimV6.prototype.placeRoadTile = function (x, z, style = 'cobble') {
    var design = GAME_DATA_V6.ROAD_STYLES.find(item => item.id === style);
    if (!design || !Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) > this.territoryRadius ||
        isWaterAtV4(x, z)) {
      return { ok: false, reason: '이 위치에 도로를 놓을 수 없습니다.' };
    }
    var nearest = this._nearestRoad(x, z, 3.5);
    var tile = {
      id: this._nextUid('road'), x: x, z: z,
      angle: !nearest ? 0 : Math.hypot(x - nearest.x, z - nearest.z) < 0.3
        ? nearest.angle : roadAngle(x - nearest.x, z - nearest.z),
      width: design.width, length: ROAD_LENGTH, kind: nearest ? nearest.kind : 'street',
      style: style, autoStyled: false
    };
    if (this._roadBlocked(tile)) return { ok: false, reason: '건물을 가리는 위치에는 도로를 놓을 수 없습니다.' };
    this.roadTiles.push(tile);
    this._roadVersion += 1;
    this._structDirty = true;
    this._notify();
    return { ok: true, tile: tile };
  };

  FoundationSimV6.prototype.removeRoadTileAt = function (x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      return { ok: false, reason: '지울 도로 타일이 근처에 없습니다.' };
    }
    var bestIdx = -1;
    var bestDist = Infinity;
    for (var i = 0; i < this.roadTiles.length; i++) {
      var d = Math.hypot(this.roadTiles[i].x - x, this.roadTiles[i].z - z);
      if (d <= 1.65 && d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) {
      return { ok: false, reason: '지울 도로 타일이 근처에 없습니다.' };
    }
    var tile = this.roadTiles[bestIdx];
    if (tile.bridge) {
      return { ok: false, reason: '강을 건너는 다리는 철거할 수 없습니다.' };
    }
    if (this.roadTiles.length <= 8) {
      return { ok: false, reason: '마을 중심의 최소 길은 남겨두어야 합니다.' };
    }
    this.roadTiles.splice(bestIdx, 1);
    this._roadVersion += 1;
    this._structDirty = true;
    this._rerouteVillagers(null);
    this._syncVehicles(true);
    this._emit({ type: 'burst', x: tile.x, z: tile.z, color: '#c8ba9a' });
    this._emit({ type: 'log', icon: '🧹', text: '도로 타일을 철거하고 길을 정비했습니다.' });
    this._notify();
    return { ok: true, removed: tile };
  };

  FoundationSimV6.prototype.eraseRoadTileAt = FoundationSimV6.prototype.removeRoadTileAt;

  FoundationSimV6.prototype._pruneOrphanRoads = function (nearX, nearZ) {
    var hasFocus = Number.isFinite(nearX) && Number.isFinite(nearZ);
    var totalRemoved = 0;
    var changed = true;

    while (changed && this.roadTiles.length > 12) {
      changed = false;
      var candidates = [];
      for (var i = 0; i < this.roadTiles.length; i++) {
        var tile = this.roadTiles[i];
        if (tile.kind !== 'spur' && tile.kind !== 'alley') continue;
        if (tile.bridge || tile.name || tile.kind === 'plaza' || tile.autoStyled === false) continue;

        // Check if any remaining building still uses this spur
        var nearBuilding = false;
        for (var bi = 0; bi < this.buildings.length; bi++) {
          var b = this.buildings[bi];
          if (Math.hypot(tile.x - b.x, tile.z - b.z) < frontageRadius(b.id, b.radius) + 2.4) {
            nearBuilding = true;
            break;
          }
        }
        if (nearBuilding) continue;

        // Compute immediate road-topology degree (avoids jumping 2 hops along a 0.96-spaced spur)
        var neighbors = [];
        for (var j = 0; j < this.roadTiles.length; j++) {
          if (j === i) continue;
          var other = this.roadTiles[j];
          var linkDist = Math.max(tile.length || 1.9, other.length || 1.9) * 0.78;
          if (Math.hypot(tile.x - other.x, tile.z - other.z) <= linkDist) {
            neighbors.push(other);
          }
        }
        var isLeaf = neighbors.length <= 1;
        if (!isLeaf && neighbors.length === 2) {
          // A spur base touching two adjacent tiles of the same street is still a dead-end nub
          if (Math.hypot(neighbors[0].x - neighbors[1].x, neighbors[0].z - neighbors[1].z) <= 1.56) {
            isLeaf = true;
          }
        }
        if (!isLeaf) continue;

        var focusDist = hasFocus ? Math.hypot(tile.x - nearX, tile.z - nearZ) : 0;
        candidates.push({ idx: i, inFocus: hasFocus && focusDist <= 7.5, focusDist: focusDist });
      }

      if (!candidates.length) break;
      if (hasFocus) {
        candidates.sort(function (a, b) {
          if (a.inFocus !== b.inFocus) return a.inFocus ? -1 : 1;
          return a.focusDist - b.focusDist;
        });
      }
      this.roadTiles.splice(candidates[0].idx, 1);
      totalRemoved += 1;
      changed = true;
    }

    if (totalRemoved > 0) {
      this._roadVersion += 1;
    }
    return totalRemoved;
  };

  function segmentPointDistSq(ax, az, bx, bz, px, pz) {
    var dx = bx - ax;
    var dz = bz - az;
    var l2 = dx * dx + dz * dz;
    if (l2 <= 1e-8) {
      var ex = px - ax;
      var ez = pz - az;
      return ex * ex + ez * ez;
    }
    var t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
    var cx = ax + t * dx - px;
    var cz = az + t * dz - pz;
    return cx * cx + cz * cz;
  }

  function heapPush(heap, node) {
    heap.push(node);
    var i = heap.length - 1;
    while (i > 0) {
      var parent = (i - 1) >> 1;
      if (heap[parent].f <= heap[i].f) break;
      var tmp = heap[parent];
      heap[parent] = heap[i];
      heap[i] = tmp;
      i = parent;
    }
  }

  function heapPop(heap) {
    var top = heap[0];
    var last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      var i = 0;
      var len = heap.length;
      while (true) {
        var left = (i << 1) + 1;
        var right = left + 1;
        var smallest = i;
        if (left < len && heap[left].f < heap[smallest].f) smallest = left;
        if (right < len && heap[right].f < heap[smallest].f) smallest = right;
        if (smallest === i) break;
        var tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }

  FoundationSimV6.prototype._pointHitsAnyBuilding = function (x, z, pad, excludeUid) {
    var margin = pad !== undefined ? pad : 0.30;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (excludeUid && b.uid === excludeUid) continue;
      var clear = b.radius + margin;
      var dx = x - b.x;
      var dz = z - b.z;
      if (dx * dx + dz * dz < clear * clear) return true;
    }
    return false;
  };

  FoundationSimV6.prototype._segmentHitsBuilding = function (ax, az, bx, bz, pad) {
    var margin = pad !== undefined ? pad : 0.28;
    var minX = Math.min(ax, bx) - 3.6;
    var maxX = Math.max(ax, bx) + 3.6;
    var minZ = Math.min(az, bz) - 3.6;
    var maxZ = Math.max(az, bz) + 3.6;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.x < minX || b.x > maxX || b.z < minZ || b.z > maxZ) continue;
      var clear = b.radius + margin;
      if (segmentPointDistSq(ax, az, bx, bz, b.x, b.z) < clear * clear) return true;
    }
    return false;
  };

  FoundationSimV6.prototype._nearestBridgeTile = function (x, z, limit) {
    var best = null;
    var bestDist = limit !== undefined ? limit : Infinity;
    for (var i = 0; i < this.roadTiles.length; i++) {
      var tile = this.roadTiles[i];
      if (!tile.bridge) continue;
      var d = Math.hypot(x - tile.x, z - tile.z);
      if (d < bestDist) {
        bestDist = d;
        best = tile;
      }
    }
    return best;
  };

  FoundationSimV6.prototype._findSafeRoadSpot = function (x, z) {
    var best = null;
    var bestDist = Infinity;
    var fallback = null;
    var fallbackDist = Infinity;
    for (var i = 0; i < this.roadTiles.length; i++) {
      var tile = this.roadTiles[i];
      var d = Math.hypot(x - tile.x, z - tile.z);
      if (!tile.bridge && !isWaterAtV4(tile.x, tile.z) && !this._pointHitsAnyBuilding(tile.x, tile.z, 0.32)) {
        if (d < bestDist) {
          bestDist = d;
          best = tile;
        }
      } else if (!this._pointHitsAnyBuilding(tile.x, tile.z, 0.30) && d < fallbackDist) {
        fallbackDist = d;
        fallback = tile;
      }
    }
    return best || fallback || this._nearestRoad(x, z);
  };

  FoundationSimV6.prototype._ensureRoadGraph = function () {
    if (this._roadGraph && this._roadGraphVersion === this._roadVersion) {
      return this._roadGraph;
    }
    var tiles = this.roadTiles;
    var n = tiles.length;
    var adj = new Array(n);
    for (var i = 0; i < n; i++) adj[i] = [];

    for (var i = 0; i < n; i++) {
      var ti = tiles[i];
      var lenI = ti.length || 1.9;
      for (var j = i + 1; j < n; j++) {
        var tj = tiles[j];
        var thresh = Math.max(lenI, tj.length || 1.9) * 1.25 + 0.75;
        var dx = ti.x - tj.x;
        var dz = ti.z - tj.z;
        if (Math.abs(dx) > thresh || Math.abs(dz) > thresh) continue;
        var d = Math.hypot(dx, dz);
        if (d > thresh) continue;
        if (!ti.bridge && !tj.bridge && isWaterAtV4((ti.x + tj.x) * 0.5, (ti.z + tj.z) * 0.5)) continue;
        if (d > 1.6 && this._segmentHitsBuilding(ti.x, ti.z, tj.x, tj.z, 0.28)) continue;
        adj[i].push({ to: j, cost: d });
        adj[j].push({ to: i, cost: d });
      }
    }

    // Ensure isolated tiles (0 neighbors) connect to their closest tile within 5.5 units
    for (var k = 0; k < n; k++) {
      if (adj[k].length > 0) continue;
      var tk = tiles[k];
      var bestClean = -1;
      var bestCleanD = 5.5;
      var bestAny = -1;
      var bestAnyD = 5.5;
      for (var m = 0; m < n; m++) {
        if (m === k) continue;
        var tm = tiles[m];
        var dm = Math.hypot(tk.x - tm.x, tk.z - tm.z);
        if (dm > 5.5) continue;
        var crossesWater = !tk.bridge && !tm.bridge && isWaterAtV4((tk.x + tm.x) * 0.5, (tk.z + tm.z) * 0.5);
        if (!crossesWater && dm < bestAnyD) {
          bestAnyD = dm;
          bestAny = m;
        }
        if (!crossesWater && dm < bestCleanD && !this._segmentHitsBuilding(tk.x, tk.z, tm.x, tm.z, 0.28)) {
          bestCleanD = dm;
          bestClean = m;
        }
      }
      var chosen = bestClean >= 0 ? bestClean : bestAny;
      var chosenD = bestClean >= 0 ? bestCleanD : bestAnyD;
      if (chosen >= 0) {
        adj[k].push({ to: chosen, cost: chosenD });
        adj[chosen].push({ to: k, cost: chosenD });
      }
    }

    this._roadGraph = { adj: adj, version: this._roadVersion };
    this._roadGraphVersion = this._roadVersion;
    return this._roadGraph;
  };

  FoundationSimV6.prototype._findNearestRoadIdx = function (x, z) {
    var tiles = this.roadTiles;
    var bestSame = -1;
    var bestSameDist = Infinity;
    var bestAny = -1;
    var bestAnyDist = Infinity;
    var side = x < riverCenterXAtZ(z) ? -1 : 1;
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      var d = Math.hypot(x - t.x, z - t.z);
      if (d < bestAnyDist) {
        bestAnyDist = d;
        bestAny = i;
      }
      var tileSide = t.x < riverCenterXAtZ(t.z) ? -1 : 1;
      if ((t.bridge || tileSide === side) && d < bestSameDist) {
        bestSameDist = d;
        bestSame = i;
      }
    }
    return bestSame >= 0 ? bestSame : bestAny;
  };

  FoundationSimV6.prototype._findRoadPath = function (sx, sz, gx, gz) {
    var graph = this._ensureRoadGraph();
    var tiles = this.roadTiles;
    var n = tiles.length;
    if (!graph || !n) return [];

    var startIdx = this._findNearestRoadIdx(sx, sz);
    var goalIdx = this._findNearestRoadIdx(gx, gz);
    if (startIdx < 0 || goalIdx < 0) return [];

    if (startIdx === goalIdx) {
      var single = tiles[startIdx];
      return [{
        x: single.x, z: single.z, width: single.width || 1.5,
        angle: single.angle || 0, bridge: !!single.bridge, isRoad: true
      }];
    }

    var adj = graph.adj;
    var goalTile = tiles[goalIdx];
    var gScore = new Float64Array(n);
    var cameFrom = new Int32Array(n);
    var closed = new Uint8Array(n);
    for (var i = 0; i < n; i++) {
      gScore[i] = Infinity;
      cameFrom[i] = -1;
    }

    var startH = Math.hypot(tiles[startIdx].x - goalTile.x, tiles[startIdx].z - goalTile.z);
    gScore[startIdx] = 0;
    var open = [{ idx: startIdx, f: startH }];
    var bestFallbackIdx = startIdx;
    var bestFallbackH = startH;
    var expansions = 0;
    var found = false;

    while (open.length > 0 && expansions < 600) {
      var node = heapPop(open);
      var curr = node.idx;
      if (closed[curr]) continue;
      closed[curr] = 1;
      expansions += 1;

      if (curr === goalIdx) {
        found = true;
        break;
      }

      var curTile = tiles[curr];
      var curH = Math.hypot(curTile.x - goalTile.x, curTile.z - goalTile.z);
      if (curH < bestFallbackH) {
        bestFallbackH = curH;
        bestFallbackIdx = curr;
      }

      var edges = adj[curr];
      for (var e = 0; e < edges.length; e++) {
        var edge = edges[e];
        var next = edge.to;
        if (closed[next]) continue;
        var nextTile = tiles[next];
        if (edge.cost > 1.6 && this._segmentHitsBuilding(curTile.x, curTile.z, nextTile.x, nextTile.z, 0.28)) {
          continue;
        }
        var tentativeG = gScore[curr] + edge.cost;
        if (tentativeG < gScore[next]) {
          cameFrom[next] = curr;
          gScore[next] = tentativeG;
          var h = Math.hypot(nextTile.x - goalTile.x, nextTile.z - goalTile.z);
          heapPush(open, { idx: next, f: tentativeG + h });
        }
      }
    }

    var endIdx = found ? goalIdx : bestFallbackIdx;
    var raw = [];
    var trace = endIdx;
    var guard = 0;
    while (trace >= 0 && guard <= n) {
      raw.push(tiles[trace]);
      if (trace === startIdx) break;
      trace = cameFrom[trace];
      guard += 1;
    }
    raw.reverse();
    if (!raw.length) return [];

    // Simplify strictly collinear consecutive waypoints while keeping turns, bridges, start, and goal
    var simplified = [raw[0]];
    for (var k = 1; k < raw.length - 1; k++) {
      var prev = simplified[simplified.length - 1];
      var mid = raw[k];
      var nxt = raw[k + 1];
      if (mid.bridge || prev.bridge || nxt.bridge) {
        simplified.push(mid);
        continue;
      }
      var a1 = Math.atan2(mid.z - prev.z, mid.x - prev.x);
      var a2 = Math.atan2(nxt.z - mid.z, nxt.x - mid.x);
      var angleDiff = Math.abs(turnAngle(a2, a1));
      var spanDist = Math.hypot(nxt.x - prev.x, nxt.z - prev.z);
      var devSq = segmentPointDistSq(prev.x, prev.z, nxt.x, nxt.z, mid.x, mid.z);
      var canSkip = angleDiff < 0.08 && spanDist < 4.5 && devSq < 0.0225 &&
        !isWaterAtV4((prev.x + nxt.x) * 0.5, (prev.z + nxt.z) * 0.5) &&
        !this._segmentHitsBuilding(prev.x, prev.z, nxt.x, nxt.z, 0.30);
      if (!canSkip) {
        simplified.push(mid);
      }
    }
    if (raw.length > 1) {
      simplified.push(raw[raw.length - 1]);
    }

    return simplified.map(function (tile) {
      return {
        x: tile.x,
        z: tile.z,
        width: tile.width || 1.5,
        angle: tile.angle || 0,
        bridge: !!tile.bridge,
        isRoad: true
      };
    });
  };

  FoundationSimV6.prototype._buildingDoorPoint = function (building) {
    var nearestRoad = this._nearestRoad(building.x, building.z);
    var baseAngle;
    if (nearestRoad) {
      var rdx = nearestRoad.x - building.x;
      var rdz = nearestRoad.z - building.z;
      baseAngle = Math.hypot(rdx, rdz) > 1e-4 ? Math.atan2(rdx, rdz) : (Number.isFinite(building.rotY) ? building.rotY : 0);
    } else {
      baseAngle = Number.isFinite(building.rotY) ? building.rotY : 0;
      if (GAME_DATA_V6.BUILDINGS[building.id] && GAME_DATA_V6.BUILDINGS[building.id].riversideOnly) {
        baseAngle += Math.PI;
      }
    }

    var offset = building.radius + 0.38;
    var sim = this;
    function isDoorBlocked(px, pz) {
      if (isWaterAtV4(px, pz)) return true;
      return sim._pointHitsAnyBuilding(px, pz, 0.34, building.uid);
    }

    var dx0 = building.x + Math.sin(baseAngle) * offset;
    var dz0 = building.z + Math.cos(baseAngle) * offset;
    if (!isDoorBlocked(dx0, dz0)) {
      return { x: dx0, z: dz0 };
    }

    // Sample 8 angles around the building favoring road-facing angles
    var best = null;
    var bestScore = -Infinity;
    for (var s = 0; s < 8; s++) {
      var delta = (s * Math.PI) / 4;
      var ang = baseAngle + delta;
      var cx = building.x + Math.sin(ang) * offset;
      var cz = building.z + Math.cos(ang) * offset;
      if (isDoorBlocked(cx, cz)) continue;
      var roadDist = nearestRoad ? Math.hypot(cx - nearestRoad.x, cz - nearestRoad.z) : 0;
      var score = Math.cos(delta) * 4.0 - roadDist * 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = { x: cx, z: cz };
      }
    }
    if (best) return best;

    // Tight-block fallback: try slightly wider perimeter (16 angles) or nearest safe road tile
    var wideOffset = building.radius + 0.54;
    for (var w = 0; w < 16; w++) {
      var wDelta = (w * Math.PI) / 8;
      var wAng = baseAngle + wDelta;
      var wx = building.x + Math.sin(wAng) * wideOffset;
      var wz = building.z + Math.cos(wAng) * wideOffset;
      if (isDoorBlocked(wx, wz)) continue;
      var wRoadDist = nearestRoad ? Math.hypot(wx - nearestRoad.x, wz - nearestRoad.z) : 0;
      var wScore = Math.cos(wDelta) * 4.0 - wRoadDist * 0.5;
      if (wScore > bestScore) {
        bestScore = wScore;
        best = { x: wx, z: wz };
      }
    }
    if (best) return best;

    var safeRoad = this._findSafeRoadSpot(building.x, building.z);
    if (safeRoad) return { x: safeRoad.x, z: safeRoad.z };
    return { x: dx0, z: dz0 };
  };

  var VEHICLE_FLEETS = [
    ['horse_rider', 'wood_cart', 'horse_rider'],
    ['carriage', 'horse_rider', 'carriage'],
    ['carriage', 'vintage_car', 'carriage', 'vintage_car', 'vintage_car']
  ];
  var VEHICLE_SPEEDS = { horse_rider: 2.05, wood_cart: 1.45, carriage: 2.35, vintage_car: 3.1 };

  function turnAngle(target, current) {
    return Math.atan2(Math.sin(target - current), Math.cos(target - current));
  }

  FoundationSimV6.prototype._syncVehicles = function (preserveRoadStyles) {
    var styleChanged = false;
    for (var tile of this.roadTiles) {
      if (preserveRoadStyles || !tile.autoStyled) continue;
      var nextStyle = ROAD_DEFAULTS[tile.kind] ? ROAD_DEFAULTS[tile.kind][this.era - 1] : tile.style;
      if (tile.style !== nextStyle) {
        tile.style = nextStyle;
        styleChanged = true;
      }
    }
    if (styleChanged) this._roadVersion += 1;
    var plazas = this.roadTiles.filter(tile => tile.kind === 'plaza');
    if (!plazas.length) plazas = this.roadTiles.filter(tile => !tile.bridge && tile.kind !== 'alley' && tile.kind !== 'spur');
    if (!plazas.length) {
      this.vehicles = [];
      this._vehicleRoadVersion = this._roadVersion;
      return;
    }
    var tileSet = new Set(this.roadTiles);
    this.vehicles = VEHICLE_FLEETS[this.era - 1].map((kind, i, fleet) => {
      var tile = plazas[Math.floor(i * plazas.length / fleet.length)];
      var previous = this.vehicles[i];
      if (previous && tileSet.has(previous._tile)) {
        Object.assign(previous, { kind: kind, speed: VEHICLE_SPEEDS[kind], era: this.era });
        if (previous._next && !tileSet.has(previous._next)) {
          previous._next = null;
          previous._progress = 0;
          previous.x = previous._tile.x;
          previous.z = previous._tile.z;
          previous._startX = previous._tile.x;
          previous._startZ = previous._tile.z;
        }
        return previous;
      }
      return {
        id: 'vehicle_' + i, kind: kind, x: tile.x, z: tile.z, rotY: tile.angle,
        speed: VEHICLE_SPEEDS[kind], curSpeed: 0, wheelPhase: 0, colorIdx: i, era: this.era,
        _tile: tile, _next: null, _progress: 0
      };
    }, this);
    this._vehicleRoadVersion = this._roadVersion;
  };

  FoundationSimV6.prototype._chooseVehicleTurn = function (tile, heading, previous) {
    var best = null;
    var bestScore = -Infinity;
    for (var next of this.roadTiles) {
      if (next.kind === 'alley' || next.kind === 'spur' || next.bridge) continue;
      var dx = next.x - tile.x;
      var dz = next.z - tile.z;
      var d = Math.hypot(dx, dz);
      var maxTurnDist = Math.max(1.92, Math.max(tile.length || ROAD_LENGTH, next.length || ROAD_LENGTH) * 0.95);
      if (d < 0.69 || d > maxTurnDist || isWaterAtV4(tile.x + dx / 2, tile.z + dz / 2)) continue;
      var turn = turnAngle(roadAngle(dx, dz), heading);
      if (d > 1.32 && d <= 1.92 && Math.abs(dx * Math.cos(tile.angle) - dz * Math.sin(tile.angle)) > 0.62) continue;
      var score = Math.cos(turn) * 2 - d + Math.random() * (tile.name === next.name ? 0.55 : 1.55) - (next === previous ? 4 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = next;
      }
    }
    return best;
  };

  FoundationSimV6.prototype._stepVehicles = function (dt) {
    if (this._vehicleRoadVersion !== this._roadVersion) {
      this._syncVehicles(true);
    }
    for (var v of this.vehicles) {
      if (!v._tile) continue;
      if (!v._next) {
        v._next = this._chooseVehicleTurn(v._tile, v.rotY);
        if (!v._next) continue;
        v._startX = v.x;
        v._startZ = v.z;
      }
      var tile = v._tile;
      var next = v._next;
      var dx = next.x - tile.x;
      var dz = next.z - tile.z;
      var endX = tile.x + dx / 2;
      var endZ = tile.z + dz / 2;
      var target = roadAngle(dx, dz);
      var speed = v.speed * (1 - 0.45 * Math.abs(turnAngle(target, v.rotY)) / Math.PI);
      v.curSpeed += (speed - v.curSpeed) * (1 - Math.exp(-5 * dt));
      var length = Math.hypot(tile.x - v._startX, tile.z - v._startZ) + Math.hypot(dx, dz) / 2;
      var t = Math.min(1, v._progress + v.curSpeed * dt / length);
      var u = 1 - t;
      v.x = u * u * v._startX + 2 * u * t * tile.x + t * t * endX;
      v.z = u * u * v._startZ + 2 * u * t * tile.z + t * t * endZ;
      var tangentX = u * (tile.x - v._startX) + t * dx / 2;
      var tangentZ = u * (tile.z - v._startZ) + t * dz / 2;
      if (Math.hypot(tangentX, tangentZ) > 0.02) {
        var turn = turnAngle(roadAngle(tangentX, tangentZ), v.rotY) * (1 - Math.exp(-9 * dt));
        v.rotY += clamp(turn, -7 * dt, 7 * dt);
      }
      v.wheelPhase += v.curSpeed * dt * 4.5;
      v._progress = t;
      if (t === 1) {
        v._tile = next;
        v._next = this._chooseVehicleTurn(next, target, tile);
        v._startX = endX;
        v._startZ = endZ;
        v._progress = 0;
      }
    }
  };

  FoundationSimV6.prototype._initStarterWorld = function () {
    this._initRoadNetwork();
    var starters = [
      // Cozy 8-building Lv.1 hamlet inside Stage-1 radius (13.5) with wood, stone, ore, food & cloth active.
      ['market', -3.9, -0.9], ['well', -1.2, 2.4], ['bakery', 1.5, 2.7],
      ['cottage', -4.5, -7.8], ['hill_mine', 1.5, -9.5],
      ['farm', -10.2, -3.75], ['lumber', -10.05, 3.75], ['harbor', 0, -4.0]
    ];
    for (var [id, x, z] of starters) {
      var road = this._nearestRoad(x, z);
      var def = GAME_DATA_V6.BUILDINGS[id];
      var bank = def.riversideOnly ? harborSpot(z, -1) : null;
      if (bank) x = bank.x;
      this.buildings.push({
        uid: this._nextUid('b_' + id), id: id, isLandmark: false, x: x, z: z,
        y: terrainHeightV4(x, z), rotY: bank ? bank.rotY : facingRoad(x, z, road) + Math.sin(x + z) * 0.035,
        radius: def.radius, level: 1, buildProgress: 1, builtEra: 1
      });
    }
    this._buildingVersion += 1;

    // Starter productivity data
    // Fresh villages start with NO user-facing tasks/habits; the player adds their own.
    this.todos = [];
    this.habits = [];

    this.projects = [
      {
        id: 'proj_abbey',
        title: '대성당 수도원',
        landmarkId: 'abbey',
        emoji: '⛪',
        steps: [
          { id: 'p1_s1', title: '주간 핵심 목표 3가지 선정', done: true },
          { id: 'p1_s2', title: '집중 타이머 2회 완주하기', done: false },
          { id: 'p1_s3', title: '최종 결과물 정리 및 공유', done: false }
        ]
      },
      {
        id: 'proj_clock',
        title: '대광장 시계탑',
        landmarkId: 'clock_tower',
        emoji: '🕰️',
        steps: [
          { id: 'p3_s1', title: '반복 업무와 중요한 마감일 목록 작성', done: false },
          { id: 'p3_s2', title: '캘린더에 집중 시간과 점검 알림 등록', done: false },
          { id: 'p3_s3', title: '일주일간 사용한 뒤 실제 일정에 맞게 조정', done: false }
        ]
      },
      {
        id: 'proj_observatory',
        title: '왕립 천문·박물관',
        landmarkId: 'observatory',
        emoji: '🔭',
        steps: [
          { id: 'p4_s1', title: '조사 질문 정하기', done: false },
          { id: 'p4_s2', title: '믿을 만한 자료 3개를 찾고 핵심 내용 정리', done: false },
          { id: 'p4_s3', title: '발표 자료를 완성하고 5분 발표 연습', done: false }
        ]
      },
      {
        id: 'proj_opera',
        title: '파리 그랑 오페라',
        landmarkId: 'grand_opera',
        emoji: '🎻',
        steps: [
          { id: 'p5_s1', title: '창작 활동의 주제 정하기', done: false },
          { id: 'p5_s2', title: '연습을 마치고 완성한 작업 발표하기', done: false }
        ]
      }
    ];

    this._recalcStreakBonus();

    // Spawn 6 lively starter villagers with distinct roles
    for (var v = 0; v < VILLAGER_ROLES.length; v++) {
      this._spawnVillager(VILLAGER_ROLES[v], v);
    }

    this.economyLog.push({
      id: 'log_init',
      icon: '🌿',
      text: '초원의 투두 영지가 개간되었습니다. 주민들이 오솔길을 내며 일을 시작합니다.',
      time: 0
    });
  };

  FoundationSimV6.prototype._spawnVillager = function (role, indexHint) {
    var idx = typeof indexHint === 'number' ? indexHint : this.villagers.length;
    var angle = (idx * 1.15) % (Math.PI * 2);
    var sx = 0;
    var sz = 0;

    // Spawn strictly on a clean road tile or valid building doorstep (never inside any building or water)
    var safeRoads = [];
    for (var i = 0; i < this.roadTiles.length; i++) {
      var rt = this.roadTiles[i];
      if (!rt.bridge && !isWaterAtV4(rt.x, rt.z) && !this._pointHitsAnyBuilding(rt.x, rt.z, 0.34)) {
        safeRoads.push(rt);
      }
    }
    if (safeRoads.length > 0) {
      var chosenRoad = safeRoads[(idx * 7) % safeRoads.length];
      sx = chosenRoad.x;
      sz = chosenRoad.z;
      angle = Number.isFinite(chosenRoad.angle) ? chosenRoad.angle : angle;
    } else if (this.buildings.length > 0) {
      var door = this._buildingDoorPoint(this.buildings[idx % this.buildings.length]);
      sx = door.x;
      sz = door.z;
    } else {
      var dist = 1.4 + (idx % 3) * 1.1;
      sx = Math.cos(angle) * dist;
      sz = Math.sin(angle) * dist;
      if (isWaterAtV4(sx, sz)) { sx = 0; sz = 0; }
    }

    var id = this._nextUid('v');
    var seed = hashString(id);
    var laneOffset = (((seed % 100) / 99) - 0.5) * 0.44;

    var villager = {
      id: id,
      name: VILLAGER_NAMES[idx % VILLAGER_NAMES.length],
      role: role || VILLAGER_ROLES[idx % VILLAGER_ROLES.length],
      x: sx,
      z: sz,
      y: terrainHeightV4(sx, sz),
      rotY: angle,
      speed: 1.45 + (idx % 4) * 0.14,
      walkPhase: idx * 0.9,
      carrying: null,
      appearanceSeed: seed,
      homeUid: null,
      homeLevel: 1,
      // internal navigation state
      _phase: 'toWork',
      _tx: sx,
      _tz: sz,
      _targetUid: null,
      _waypoints: [],
      _laneOffset: laneOffset,
      _stuckTimer: 0,
      _curveSign: idx % 2 === 0 ? 1 : -1,
      _curveAmp: 0.22 + (idx % 3) * 0.08,
      _pauseTimer: 0.2 + (idx % 3) * 0.35,
      _stampTimer: (idx % 4) * 0.09
    };

    this._assignHome(villager);
    this._assignNextTarget(villager);
    this.villagers.push(villager);
    return villager;
  };

  var HOME_TYPES = ['cottage', 'manor_house', 'grand_hotel', 'cobbler_row', 'haussmann_corner', 'baroque_townhouse'];

  function hashString(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  FoundationSimV6.prototype._assignHome = function (v) {
    var homes = this.buildings.filter(function (b) { return !b.isLandmark && HOME_TYPES.indexOf(b.id) >= 0; });
    var home = null;
    if (homes.length) {
      home = homes[v.appearanceSeed % homes.length];
    } else {
      var best = Infinity;
      this.buildings.forEach(function (b) {
        var d = Math.hypot(b.x - v.x, b.z - v.z);
        if (d < best) { best = d; home = b; }
      });
    }
    v.homeUid = home ? home.uid : null;
    v.homeLevel = home ? clamp(home.level || 1, 1, 3) : 1;
  };

  FoundationSimV6.prototype._refreshVillagerHomes = function () {
    var byUid = {};
    var hasResidence = false;
    this.buildings.forEach(function (b) {
      byUid[b.uid] = b;
      if (!b.isLandmark && HOME_TYPES.indexOf(b.id) >= 0) hasResidence = true;
    });
    this.villagers.forEach(function (v) {
      var home = v.homeUid && byUid[v.homeUid];
      var residential = home && !home.isLandmark && HOME_TYPES.indexOf(home.id) >= 0;
      if (!home || (!residential && hasResidence)) this._assignHome(v);
      else v.homeLevel = clamp(home.level || 1, 1, 3);
    }, this);
  };

  FoundationSimV6.prototype._findBuildingByType = function (typeId, preferCompleted) {
    var list = [];
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.id === typeId && (!preferCompleted || b.buildProgress >= 1)) {
        list.push(b);
      }
    }
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  };

  FoundationSimV6.prototype._findConstructingBuilding = function () {
    for (var i = 0; i < this.buildings.length; i++) {
      if (this.buildings[i].buildProgress < 1) {
        return this.buildings[i];
      }
    }
    return null;
  };

  FoundationSimV6.prototype._pushRoadWaypoints = function (v, roadPts) {
    if (typeof v._laneOffset !== 'number') {
      var seed = v.appearanceSeed || hashString(v.id || 'v');
      v._laneOffset = (((seed % 100) / 99) - 0.5) * 0.44;
    }
    for (var i = 0; i < roadPts.length; i++) {
      var pt = roadPts[i];
      var fwdX, fwdZ;
      if (i < roadPts.length - 1) {
        fwdX = roadPts[i + 1].x - pt.x;
        fwdZ = roadPts[i + 1].z - pt.z;
      } else if (i > 0) {
        fwdX = pt.x - roadPts[i - 1].x;
        fwdZ = pt.z - roadPts[i - 1].z;
      } else {
        fwdX = Math.sin(pt.angle || 0);
        fwdZ = Math.cos(pt.angle || 0);
      }
      var len = Math.hypot(fwdX, fwdZ);
      var perpX = len > 1e-4 ? -fwdZ / len : 1;
      var perpZ = len > 1e-4 ? fwdX / len : 0;
      var maxLane = (pt.width || 1.5) * 0.24;
      var lane = clamp(v._laneOffset, -maxLane, maxLane);
      var wx = pt.x + perpX * lane;
      var wz = pt.z + perpZ * lane;
      if ((!pt.bridge && isWaterAtV4(wx, wz)) || this._pointHitsAnyBuilding(wx, wz, 0.34)) {
        wx = pt.x - perpX * lane;
        wz = pt.z - perpZ * lane;
        if ((!pt.bridge && isWaterAtV4(wx, wz)) || this._pointHitsAnyBuilding(wx, wz, 0.34)) {
          wx = pt.x;
          wz = pt.z;
        }
      }
      v._waypoints.push({ x: wx, z: wz, width: pt.width || 1.5, bridge: !!pt.bridge, isRoad: true });
    }
  };

  FoundationSimV6.prototype._setVillagerTargetBuilding = function (v, building) {
    v._waypoints = [];
    v._stuckTimer = 0;
    if (typeof v._laneOffset !== 'number') {
      var seed = v.appearanceSeed || hashString(v.id || 'v');
      v._laneOffset = (((seed % 100) / 99) - 0.5) * 0.44;
    }
    if (!building) {
      var strollTiles = this.roadTiles.filter(function (t) { return !t.bridge && !isWaterAtV4(t.x, t.z); });
      if (strollTiles.length > 0) {
        var destTile = strollTiles[Math.floor(Math.random() * strollTiles.length)];
        var strollPts = this._findRoadPath(v.x, v.z, destTile.x, destTile.z);
        this._pushRoadWaypoints(v, strollPts);
        v._tx = destTile.x;
        v._tz = destTile.z;
      } else {
        v._tx = 0;
        v._tz = 0;
      }
      v._targetUid = null;
      return;
    }

    var door = this._buildingDoorPoint(building);
    var roadPts = this._findRoadPath(v.x, v.z, door.x, door.z);
    this._pushRoadWaypoints(v, roadPts);
    v._tx = door.x;
    v._tz = door.z;
    v._targetUid = building.uid;
  };

  FoundationSimV6.prototype._rerouteVillagers = function (removedBuildingUid) {
    this._refreshVillagerHomes();
    for (var i = 0; i < this.villagers.length; i++) {
      var v = this.villagers[i];
      if (this._pointHitsAnyBuilding(v.x, v.z, 0.30)) {
        var safe = this._findSafeRoadSpot(v.x, v.z);
        if (safe) {
          v.x = safe.x;
          v.z = safe.z;
          v.y = terrainHeightV4(v.x, v.z);
        }
      }
      v._stuckTimer = 0;
      if (removedBuildingUid && v._targetUid === removedBuildingUid) {
        v._waypoints = [];
        v._targetUid = null;
        if (v._phase === 'building') {
          v._phase = 'toWork';
          v.carrying = null;
        }
        this._assignNextTarget(v);
      } else if (v._targetUid) {
        var targetBuilding = this.buildings.find(function (b) { return b.uid === v._targetUid; });
        if (targetBuilding) {
          this._setVillagerTargetBuilding(v, targetBuilding);
        } else {
          v._targetUid = null;
          this._assignNextTarget(v);
        }
      } else {
        this._assignNextTarget(v);
      }
    }
  };

  FoundationSimV6.prototype._ensureVillagersClearOf = function (building) {
    if (!building) return;
    var minClear = building.radius + 0.34;
    for (var i = 0; i < this.villagers.length; i++) {
      var v = this.villagers[i];
      if (Math.hypot(v.x - building.x, v.z - building.z) < minClear) {
        var safe = this._findSafeRoadSpot(v.x, v.z);
        if (safe) {
          v.x = safe.x;
          v.z = safe.z;
          v.y = terrainHeightV4(v.x, v.z);
          if (v._targetUid) {
            var tb = this.buildings.find(function (b) { return b.uid === v._targetUid; });
            if (tb) this._setVillagerTargetBuilding(v, tb);
            else this._assignNextTarget(v);
          }
        }
      }
    }
  };

  FoundationSimV6.prototype._assignNextTarget = function (v) {
    var constructing = this._findConstructingBuilding();
    if (v.role === 'builder' && constructing) {
      v._phase = 'building';
      v.carrying = 'wood';
      this._setVillagerTargetBuilding(v, constructing);
      return;
    }

    var market = this._findBuildingByType('market', true) || this.buildings[0];
    var well = this._findBuildingByType('well', true) || market;

    if (v.role === 'woodcutter') {
      if (v._phase === 'toWork') {
        var lumber = this._findBuildingByType('lumber', true) || market;
        this._setVillagerTargetBuilding(v, lumber);
      } else {
        this._setVillagerTargetBuilding(v, market);
      }
    } else if (v.role === 'farmer') {
      if (v._phase === 'toWork') {
        var farm = this._findBuildingByType('farm', true) || market;
        this._setVillagerTargetBuilding(v, farm);
      } else {
        var mill = this._findBuildingByType('windmill', true) || this._findBuildingByType('watermill', true)
          || this._findBuildingByType('bakery', true) || market;
        this._setVillagerTargetBuilding(v, mill);
      }
    } else if (v.role === 'baker') {
      if (v._phase === 'toWork') {
        var bakery = this._findBuildingByType('bakery', true) || market;
        this._setVillagerTargetBuilding(v, bakery);
      } else {
        this._setVillagerTargetBuilding(v, market);
      }
    } else if (v.role === 'blacksmith') {
      var smithy = this._findBuildingByType('blacksmith', true) || market;
      this._setVillagerTargetBuilding(v, v._phase === 'toWork' ? smithy : market);
    } else if (v.role === 'merchant') {
      if (v._phase === 'toWork') {
        var workplace = market;
        if (this.era >= 2 && Math.random() < 0.3) {
          var era = this.era;
          var suppliers = this.buildings.filter(function (b) {
            var def = GAME_DATA_V6.BUILDINGS[b.id];
            var output = def && workplaceOutput(def, era);
            return b.buildProgress >= 1 && output && RESOURCE_ERAS[output.key] === era;
          });
          if (suppliers.length) workplace = randomItem(suppliers);
        }
        this._setVillagerTargetBuilding(v, workplace);
      } else {
        var port = Math.random() < 0.35 && this.buildings.find(function (b) {
          return b.id === 'harbor' && b.buildProgress >= 1 && b.x < riverCenterXAtZ(b.z);
        });
        var cottage = this._findBuildingByType('cottage', true) || well;
        this._setVillagerTargetBuilding(v, port || cottage);
      }
    } else if (v.role === 'builder') {
      var landmark = this._findBuildingByType('abbey', false) || this._findBuildingByType('manor', false) || well;
      this._setVillagerTargetBuilding(v, v._phase === 'toWork' ? landmark : well);
    }
  };

  FoundationSimV6.prototype._completeVillagerArrival = function (v) {
    if (v._phase === 'building') {
      v.carrying = null;
      v._pauseTimer = 1.6;
      v._phase = 'toWork';
    } else if (v._phase === 'toWork') {
      v.carrying = {
        woodcutter: 'wood', farmer: 'wheat', baker: 'bread',
        blacksmith: 'tools', merchant: 'gold', builder: 'stone'
      }[v.role];
      var workplace = this.buildings.find(function (b) { return b.uid === v._targetUid; });
      if (workplace && workplace.buildProgress >= 1 && workplace.level > 0) {
        var def = GAME_DATA_V6.BUILDINGS[workplace.id] || GAME_DATA_V6.LANDMARKS[workplace.id];
        var output = workplaceOutput(def, this.era);
        if (output && RESOURCE_ERAS[output.key] <= this.era && output.key !== 'wood' && output.key !== 'stone') {
          v.carrying = output.key === 'food' && v.role === 'farmer' ? 'wheat' : output.key;
        }
      }
      v._phase = 'toMarket';
      v._pauseTimer = v.role === 'merchant' ? 1.0 : 1.1;
      if (v.role === 'farmer' || v.role === 'builder') v._pauseTimer = 1.2;
    } else {
      v.carrying = null;
      v._phase = 'toWork';
      v._pauseTimer = v.role === 'merchant' || v.role === 'builder' ? 1.0 : 0.9;
    }

    this._assignNextTarget(v);
  };

  FoundationSimV6.prototype._computePopulation = function () {
    var pop = 2;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.buildProgress < 1) continue;
      if (b.isLandmark) {
        var lm = GAME_DATA_V6.LANDMARKS[b.id];
        pop += Math.round((lm.bonusPop / 3) * b.level);
      } else {
        var def = GAME_DATA_V6.BUILDINGS[b.id];
        pop += def.pop * b.level;
      }
    }
    return pop;
  };

  FoundationSimV6.prototype._computeResourceRates = function () {
    var rates = {};
    GAME_DATA_V6.RESOURCES.forEach(function (r) { rates[r.id] = 0; });
    var eraMult = 1 + (this.era - 1) * 0.35;
    var fleetBonus = 1 + 0.30 * ((this.upgrades && this.upgrades.trade_fleet) || 0);
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.buildProgress < 1 || b.level <= 0) continue;
      var def = GAME_DATA_V6.BUILDINGS[b.id] || GAME_DATA_V6.LANDMARKS[b.id];
      var levelMult = b.isLandmark ? 1 : 1 + (b.level - 1) * 0.65;
      var fleetMult = (!b.isLandmark && (b.id === 'harbor' || b.id === 'shipyard')) ? fleetBonus : 1;
      rates.gold += def.incomeGold * levelMult * fleetMult;
      var primary = def.produces;
      var secondary = def.alsoProduces;
      if (primary && (b.isLandmark || RESOURCE_ERAS[primary.key] <= this.era)) rates[primary.key] += primary.ratePerMin * levelMult;
      if (secondary && RESOURCE_ERAS[secondary.key] <= this.era && this.era >= (secondary.minEra || 1)) rates[secondary.key] += secondary.ratePerMin * levelMult;
      var bonus = def.eraBonusProduces;
      if (bonus && RESOURCE_ERAS[bonus.key] <= this.era && this.era >= (bonus.minEra || 1)) rates[bonus.key] += bonus.ratePerMin * levelMult;
    }
    rates.gold *= eraMult;
    for (var key in rates) rates[key] = Number((rates[key] * this.streakBonus).toFixed(4));
    return rates;
  };

  FoundationSimV6.prototype.getResourceFlow = function () {
    var flow = {};
    var producerGroups = {};
    GAME_DATA_V6.RESOURCES.forEach(function (r) {
      flow[r.id] = {
        id: r.id,
        name: r.name,
        icon: r.icon,
        grossPerMin: 0,
        consumePerMin: 0,
        netPerMin: 0,
        producers: [],
        consumers: []
      };
      producerGroups[r.id] = {};
    });

    var era = this.era;
    var eraMult = 1 + (era - 1) * 0.35;
    var paceStreak = PASSIVE_PACE * this.streakBonus;
    var fleetBonus = 1 + 0.30 * ((this.upgrades && this.upgrades.trade_fleet) || 0);

    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.buildProgress < 1 || b.level <= 0) continue;
      var def = GAME_DATA_V6.BUILDINGS[b.id] || GAME_DATA_V6.LANDMARKS[b.id];
      if (!def) continue;
      var levelMult = b.isLandmark ? 1 : 1 + (b.level - 1) * 0.65;
      var fleetMult = (!b.isLandmark && (b.id === 'harbor' || b.id === 'shipyard')) ? fleetBonus : 1;
      var bName = b.isLandmark ? def.name : ((def.eraNames && def.eraNames[era]) || def.name || b.id);
      var bIcon = def.emoji || '🏗️';

      var contrib = {};
      if (def.incomeGold > 0) {
        contrib.gold = (contrib.gold || 0) + def.incomeGold * levelMult * fleetMult * eraMult * paceStreak;
      }
      var primary = def.produces;
      if (primary && (b.isLandmark || RESOURCE_ERAS[primary.key] <= era) && primary.ratePerMin > 0) {
        contrib[primary.key] = (contrib[primary.key] || 0) + primary.ratePerMin * levelMult * paceStreak;
      }
      var secondary = def.alsoProduces;
      if (secondary && RESOURCE_ERAS[secondary.key] <= era && era >= (secondary.minEra || 1) && secondary.ratePerMin > 0) {
        contrib[secondary.key] = (contrib[secondary.key] || 0) + secondary.ratePerMin * levelMult * paceStreak;
      }
      var bonus = def.eraBonusProduces;
      if (bonus && RESOURCE_ERAS[bonus.key] <= era && era >= (bonus.minEra || 1) && bonus.ratePerMin > 0) {
        contrib[bonus.key] = (contrib[bonus.key] || 0) + bonus.ratePerMin * levelMult * paceStreak;
      }

      for (var rk in contrib) {
        if (!flow[rk]) continue;
        var amt = contrib[rk];
        flow[rk].grossPerMin += amt;
        if (!producerGroups[rk][b.id]) {
          producerGroups[rk][b.id] = { id: b.id, name: bName, icon: bIcon, count: 0, perMin: 0 };
        }
        producerGroups[rk][b.id].count += 1;
        producerGroups[rk][b.id].perMin += amt;
      }
    }

    for (var resKey in producerGroups) {
      var groups = producerGroups[resKey];
      for (var bid in groups) {
        var entry = groups[bid];
        entry.perMin = Number(entry.perMin.toFixed(2));
        flow[resKey].producers.push(entry);
      }
    }

    var runsPerMin = 60 / CHAIN_INTERVAL;
    for (var ci = 0; ci < GAME_DATA_V6.PRODUCTION_CHAINS.length; ci++) {
      var chain = GAME_DATA_V6.PRODUCTION_CHAINS[ci];
      if (era < chain.era) continue;
      var count = 0;
      var bNameSet = new Set();
      for (var bi = 0; bi < this.buildings.length; bi++) {
        var cb = this.buildings[bi];
        if (cb.buildProgress >= 1 && cb.level > 0 && !cb.isLandmark && chain.buildingIds.indexOf(cb.id) >= 0) {
          count += 1;
          var cDef = GAME_DATA_V6.BUILDINGS[cb.id];
          if (cDef) bNameSet.add((cDef.eraNames && cDef.eraNames[era]) || cDef.name || cb.id);
        }
      }
      if (count < 1) continue;
      var scale = Math.min(3, count);
      var buildingNames = Array.from(bNameSet);
      var chainActive = this._canAfford(chain.input);

      for (var inKey in chain.input) {
        if (!flow[inKey]) continue;
        var inPerMin = chain.input[inKey] * scale * runsPerMin;
        flow[inKey].consumePerMin += inPerMin;
        flow[inKey].consumers.push({
          chainId: chain.id,
          label: chain.label,
          buildingNames: buildingNames,
          perMin: Number(inPerMin.toFixed(2))
        });
      }

      for (var outKey in chain.output) {
        if (!flow[outKey]) continue;
        var outPerMin = chain.output[outKey] * scale * runsPerMin;
        flow[outKey].producers.push({
          id: 'chain_' + chain.id,
          name: chain.label + ' (가공)',
          icon: '⚙️',
          count: count,
          perMin: Number(outPerMin.toFixed(2)),
          isChain: true,
          active: chainActive
        });
        if (chainActive) {
          flow[outKey].grossPerMin += outPerMin;
        }
      }
    }

    for (var fk in flow) {
      var f = flow[fk];
      f.grossPerMin = Number(f.grossPerMin.toFixed(2));
      f.consumePerMin = Number(f.consumePerMin.toFixed(2));
      f.netPerMin = Number((f.grossPerMin - f.consumePerMin).toFixed(2));
    }
    return flow;
  };

  FoundationSimV6.prototype._recalcStreakBonus = function () {
    var doneCount = 0;
    var streakSum = 0;
    for (var i = 0; i < this.habits.length; i++) {
      if (this.habits[i].doneToday) doneCount += 1;
      streakSum += this.habits[i].streak;
    }
    this.streakBonus = Number((1 + doneCount * 0.1 + Math.min(0.4, streakSum * 0.015)).toFixed(2));
  };

  FoundationSimV6.prototype._grantXp = function (amount, quiet) {
    this.xp += Math.round(amount);
    var leveledUp = false;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = xpRequiredForLevel(this.level);
      leveledUp = true;
      if (!quiet) {
        this._emit({ type: 'burst', x: 0, z: 0, color: '#fbbf24' });
        this._emit({ type: 'float', x: 0, z: 0, text: 'Lv.' + this.level + ' 영지 성장!', color: '#f59e0b' });
        this._emit({ type: 'toast', text: '🎉 영지가 레벨 ' + this.level + '로 성장했습니다!', tone: 'success' });
      }
      this._emit({ type: 'log', icon: '⭐', text: '영지 레벨이 Lv.' + this.level + '에 도달했습니다.' });
    }
    this._syncVillagerPopulation();
    return leveledUp;
  };

  FoundationSimV6.prototype._syncVillagerPopulation = function () {
    var pop = this._computePopulation();
    var desired = clamp(Math.floor(4 + pop * 0.28), 6, 14);
    while (this.villagers.length < desired) {
      var nextRole = VILLAGER_ROLES[this.villagers.length % VILLAGER_ROLES.length];
      this._spawnVillager(nextRole, this.villagers.length);
    }
    this._refreshVillagerHomes();
  };

  FoundationSimV6.prototype._canAfford = function (cost) {
    var resources = this.resources;
    return Object.keys(cost || {}).every(function (key) { return (resources[key] || 0) >= cost[key]; });
  };

  FoundationSimV6.prototype._getProtectedReserve = function () {
    if (!this.reserveProtection) return {};
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    if (this.territoryStage < tiers.length) {
      var nextTier = tiers[this.territoryStage];
      return nextTier && nextTier.cost ? Object.assign({}, nextTier.cost) : {};
    }
    if (this.era < 3) {
      var curEra = GAME_DATA_V6.ERAS[this.era];
      return curEra && curEra.nextCost ? Object.assign({}, curEra.nextCost) : {};
    }
    return {};
  };

  FoundationSimV6.prototype._canAffordWithReserve = function (cost) {
    if (!this._canAfford(cost)) return false;
    if (!this.reserveProtection) return true;
    var reserve = this._getProtectedReserve();
    var resources = this.resources;
    var c = cost || {};
    return Object.keys(reserve).every(function (k) {
      return (resources[k] || 0) - (c[k] || 0) >= reserve[k];
    });
  };

  FoundationSimV6.prototype.toggleReserveProtection = function () {
    this.reserveProtection = !this.reserveProtection;
    this._emit({
      type: 'toast',
      text: this.reserveProtection
        ? '🛡️ 확장·진화 자원 보호 켜짐: 다음 영토 확장·시대 진화 비용은 자율 발전이 쓰지 않습니다.'
        : '🛡️ 자원 보호 꺼짐: 자율 발전이 모든 자원을 자유롭게 사용합니다.',
      tone: 'info'
    });
    this.saveToStorage();
    this._notify();
    return { ok: true, enabled: this.reserveProtection };
  };

  FoundationSimV6.prototype._spendResources = function (cost) { return this._spend(cost); };

  FoundationSimV6.prototype._spend = function (cost) {
    var resources = this.resources;
    Object.keys(cost || {}).forEach(function (key) {
      resources[key] = Math.max(0, Number(((resources[key] || 0) - cost[key]).toFixed(3)));
    });
  };

  function frontageRadius(id, radius) {
    return URBAN_ROW_TYPES.has(id) ? radius * 0.72 + 0.12 : radius;
  }

  FoundationSimV6.prototype._isValidPlacement = function (x, z, radius, maxR, id) {
    if (Math.hypot(x, z) + radius * 0.85 > maxR) {
      return { ok: false, reason: '영토 경계 안쪽에만 건설할 수 있습니다.' };
    }
    var riverside = GAME_DATA_V6.BUILDINGS[id]?.riversideOnly;
    if (!riverside && Math.abs(x - riverCenterXAtZ(z)) < RIVER_HALF_WIDTH + radius * 1.08) {
      return { ok: false, reason: '강물 위에는 건설할 수 없습니다.' };
    }

    var row = URBAN_ROW_TYPES.has(id);
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      var clearance = PASTORAL_TYPES.has(id) || PASTORAL_TYPES.has(b.id) ? 0.55 : 0.24;
      var sum = b.radius + radius;
      var minDist = row && URBAN_ROW_TYPES.has(b.id) ? sum * 0.72 : sum + clearance;
      if (Math.abs(x - b.x) >= minDist || Math.abs(z - b.z) >= minDist) continue;
      if (Math.hypot(x - b.x, z - b.z) < minDist) {
        return { ok: false, reason: '다른 건물과 너무 가깝습니다.' };
      }
    }

    var reqFront = frontageRadius(id, radius);
    for (var j = 0; j < this.roadTiles.length; j++) {
      var tile = this.roadTiles[j];
      var reach = reqFront + Math.max(tile.length || ROAD_LENGTH, tile.width || 1.5) * 0.5;
      if (Math.abs(x - tile.x) >= reach || Math.abs(z - tile.z) >= reach) continue;
      if (roadDistance(x, z, tile) < reqFront) {
        return { ok: false, reason: '도로를 가리는 위치에는 건설할 수 없습니다.' };
      }
    }
    return { ok: true };
  };

  function facingRoad(x, z, tile) {
    var side = (x - tile.x) * Math.cos(tile.angle) - (z - tile.z) * Math.sin(tile.angle);
    return tile.angle + (side > 0 ? -1 : 1) * Math.PI / 2;
  }

  FoundationSimV6.prototype._autoBuildingCandidates = function () {
    var counts = {};
    this.buildings.forEach(function (b) {
      if (!b.isLandmark) counts[b.id] = (counts[b.id] || 0) + 1;
    });

    var era = this.era;
    var flow = this.getResourceFlow();
    var deficitKeys = {};
    var bottleneckKeys = {};
    GAME_DATA_V6.RESOURCES.forEach(function (r) {
      if (r.id === 'gold' || r.unlockEra > era) return;
      var f = flow[r.id];
      if (!f) return;
      if (f.netPerMin < 0) deficitKeys[r.id] = Math.abs(f.netPerMin);
    });
    if (flow.wood && flow.wood.netPerMin < 3.0) bottleneckKeys.wood = 3.0 - flow.wood.netPerMin;
    if (flow.stone && flow.stone.netPerMin < 2.0) bottleneckKeys.stone = 2.0 - flow.stone.netPerMin;

    function producesNeed(def, needMap) {
      var score = 0;
      var outputs = [def.produces, def.alsoProduces, def.eraBonusProduces];
      for (var i = 0; i < outputs.length; i++) {
        var o = outputs[i];
        if (!o || !o.key || o.ratePerMin <= 0) continue;
        if (RESOURCE_ERAS[o.key] > era || era < (o.minEra || 1)) continue;
        if (needMap[o.key]) {
          score += o.ratePerMin * (1 + needMap[o.key]);
        }
      }
      return score;
    }

    // Prioritize early Era-1 circular chain, core classics & signature European Old-Town buildings.
    var preferred = [
      'ranch', 'weaver', 'dairy', 'lumber', 'hill_mine',
      'cobbler_row', 'cheese_cellar', 'stone_archway', 'herb_cloister',
      'trattoria_courtyard', 'florentine_loggia', 'silversmith_palazzo', 'fresco_chapel',
      'haussmann_corner', 'patisserie_arcade', 'baroque_townhouse', 'iron_conservatory',
      'watermill', 'windmill', 'garden', 'manor_house', 'theater', 'cottage'
    ];
    var catalog = GAME_DATA_V6.BUILDING_LIST.map(function (def) { return def.id; });
    var order = Array.from(new Set(preferred.concat(catalog))).filter(function (id) {
      return (GAME_DATA_V6.BUILDINGS[id].unlockEra || 1) <= era;
    });
    var ruralGoals = era >= 3 ? { ranch: 1, paddy_field: 1, hill_mine: 1, steam_factory: 2 } : { ranch: 1, paddy_field: 1, hill_mine: 1 };
    var ruralNeed = Object.keys(ruralGoals).filter(function (id) {
      return (counts[id] || 0) < ruralGoals[id] && GAME_DATA_V6.BUILDINGS[id] && (GAME_DATA_V6.BUILDINGS[id].unlockEra || 1) <= era;
    });

    return order.map(function (id, rank) {
      var def = GAME_DATA_V6.BUILDINGS[id];
      var count = counts[id] || 0;
      var deficitScore = producesNeed(def, deficitKeys);
      var bottleneckScore = producesNeed(def, bottleneckKeys);
      var newToEra = era > 1 && def.unlockEra === era && count === 0;
      return {
        id: id,
        rank: rank,
        count: count,
        deficitScore: deficitScore,
        bottleneckScore: bottleneckScore,
        newToEra: newToEra,
        rural: ruralNeed.indexOf(id) >= 0
      };
    }).sort(function (a, b) {
      if ((a.deficitScore > 0) !== (b.deficitScore > 0)) return a.deficitScore > 0 ? -1 : 1;
      if (a.deficitScore > 0 && b.deficitScore > 0 && a.deficitScore !== b.deficitScore) {
        return b.deficitScore - a.deficitScore;
      }
      if ((a.bottleneckScore > 0) !== (b.bottleneckScore > 0)) return a.bottleneckScore > 0 ? -1 : 1;
      if (a.bottleneckScore > 0 && b.bottleneckScore > 0) {
        if (a.count !== b.count) return a.count - b.count;
        if (a.bottleneckScore !== b.bottleneckScore) return b.bottleneckScore - a.bottleneckScore;
      }
      if (a.rural !== b.rural) return a.rural ? -1 : 1;
      if (a.newToEra !== b.newToEra) return a.newToEra ? -1 : 1;
      if (!a.count || !b.count) return a.count - b.count || a.rank - b.rank;
      var aCount = a.id === 'cottage' ? a.count - 2 : a.count;
      var bCount = b.id === 'cottage' ? b.count - 2 : b.count;
      return aCount - bCount || a.rank - b.rank;
    }).map(function (entry) {
      return entry.id;
    });
  };

  FoundationSimV6.prototype._findOrganicSpot = function (buildingId) {
    var landmark = GAME_DATA_V6.LANDMARKS[buildingId];
    var def = landmark || GAME_DATA_V6.BUILDINGS[buildingId];
    var maxR = this.territoryRadius;
    if (def.riversideOnly) {
      var limit = Math.min(maxR, SHIP_RIVER_END);
      for (var z = -limit; z <= limit; z += 0.25) {
        for (var side = -1; side <= 1; side += 2) {
          var bank = harborSpot(z, side);
          if (this._isValidPlacement(bank.x, z, def.radius, maxR, buildingId).ok) return bank;
        }
      }
      return null;
    }
    var pastoral = PASTORAL_TYPES.has(buildingId);
    var outerIndustry = OUTER_INDUSTRY_TYPES.has(buildingId);
    var isRural = pastoral || outerIndustry || HILL_TYPES.has(buildingId);
    var row = URBAN_ROW_TYPES.has(buildingId);
    var large = landmark && def.radius >= 2.1;
    var countrysideMinR = Math.min(maxR - 2.5, 10 + (this.territoryStage - 1) * 3.5);
    var alongSlots = [-1.4, -1.0, -0.5, 0, 0.5, 1.0, 1.4];
    var best = null;
    var bestScore = -Infinity;

    for (var tIdx = 0; tIdx < this.roadTiles.length; tIdx++) {
      var tile = this.roadTiles[tIdx];
      if (tile.bridge) continue;
      var offset = tile.width / 2 + frontageRadius(buildingId, def.radius) + 0.06;
      var sn = Math.sin(tile.angle);
      var cs = Math.cos(tile.angle);
      for (var sSide = -1; sSide <= 1; sSide += 2) {
        var dx = cs * sSide;
        var dz = -sn * sSide;
        var facing = roadAngle(-dx, -dz);
        for (var aIdx = 0; aIdx < alongSlots.length; aIdx++) {
          var along = alongSlots[aIdx];
          var x = tile.x + dx * offset + sn * along;
          var z = tile.z + dz * offset + cs * along;
          if (!this._isValidPlacement(x, z, def.radius, maxR, buildingId).ok) continue;

          var r = Math.hypot(x, z);
          var score = Math.random() * 0.25;
          if (isRural) {
            var ruralNeighbors = 0;
            for (var nb = 0; nb < this.buildings.length; nb++) {
              var b0 = this.buildings[nb];
              if (Math.hypot(b0.x - x, b0.z - z) < b0.radius + def.radius + 2.0) ruralNeighbors += 1;
            }
            score += Math.min(ruralNeighbors, 2) * 0.5;
            score += r * 0.35 - Math.max(0, countrysideMinR - r) * 2.8;
            if (HILL_TYPES.has(buildingId)) score += clamp(terrainHeightV4(x, z), 0, 4) * 1.4;
            if (outerIndustry) score += r * 0.15;
          } else {
            // Inward-first dense European block packing
            score -= r * 0.48;
            var urbanNeighbors = 0;
            for (var ub = 0; ub < this.buildings.length; ub++) {
              var b = this.buildings[ub];
              var distB = Math.hypot(b.x - x, b.z - z);
              var isUrbanB = URBAN_ROW_TYPES.has(b.id);
              if (isUrbanB && distB < b.radius + def.radius + 2.4) {
                urbanNeighbors += 1;
              }
              if (row && isUrbanB && Math.cos(b.rotY - facing) >= 0.65) {
                var gap = distB / (b.radius + def.radius);
                if (gap >= 0.72 && gap <= 1.25 && Math.abs((b.x - x) * dx + (b.z - z) * dz) <= 1.2) {
                  score += 4.8 - Math.abs(gap - 0.86) * 5.0;
                }
              }
            }
            score += urbanNeighbors * 1.4;
          }
          if (large && (tile.kind === 'avenue' || tile.kind === 'plaza')) score += 3;
          if (buildingId === 'watermill') score -= Math.abs(x - riverCenterXAtZ(z)) * 0.25;
          if (score > bestScore) {
            bestScore = score;
            best = { x: x, z: z, rotY: facing + (Math.random() - 0.5) * 0.08 };
          }
        }
      }
    }

    // Inward block-interior fallback for urban buildings so dense inner blocks fill completely (no hollow green holes)
    var innerCap = Math.min(maxR - def.radius * 0.85, URBAN_CORE_RADIUS + this.territoryStage * 3.8);
    if (!isRural && (!best || Math.hypot(best.x, best.z) > innerCap * 0.72)) {
      var samples = 360;
      for (var gi = 0; gi < samples; gi++) {
        var gAngle = gi * 2.3999632297;
        var gRadius = innerCap * Math.sqrt((gi + 0.5) / samples);
        var gx = Math.cos(gAngle) * gRadius;
        var gz = Math.sin(gAngle) * gRadius;
        if (!this._isValidPlacement(gx, gz, def.radius, maxR, buildingId).ok) continue;
        var nearRoad = this._nearestRoad(gx, gz, 5.5);
        if (!nearRoad) continue;
        var nearDist = Math.hypot(nearRoad.x - gx, nearRoad.z - gz);
        var gNeighbors = 0;
        for (var gb = 0; gb < this.buildings.length; gb++) {
          var ob = this.buildings[gb];
          if (URBAN_ROW_TYPES.has(ob.id) && Math.hypot(ob.x - gx, ob.z - gz) < ob.radius + def.radius + 2.6) {
            gNeighbors += 1;
          }
        }
        if (best && gNeighbors < 2) continue;
        var gScore = -gRadius * 0.48 + gNeighbors * 1.4 - nearDist * 0.35 - 1.2 + Math.random() * 0.2;
        if (gScore > bestScore) {
          bestScore = gScore;
          best = { x: gx, z: gz, rotY: roadAngle(nearRoad.x - gx, nearRoad.z - gz) };
        }
      }
    }

    if (!best && (large || isRural)) {
      // Full-territory golden-spiral fallback for large landmarks or countryside belt when road edges are full
      for (var i = 0; i < 600; i++) {
        var angle = i * 2.3999632297;
        var radius = (maxR - def.radius * 0.85) * Math.sqrt((i + 0.5) / 600);
        var fx = Math.cos(angle) * radius;
        var fz = Math.sin(angle) * radius;
        if (!this._isValidPlacement(fx, fz, def.radius, maxR, buildingId).ok) continue;
        var nearest = this._nearestRoad(fx, fz);
        var fScore = isRural
          ? radius * 0.35 - Math.max(0, countrysideMinR - radius) * 2.8 - (nearest ? Math.hypot(nearest.x - fx, nearest.z - fz) * 0.15 : 0)
          : -(nearest ? Math.hypot(nearest.x - fx, nearest.z - fz) : radius);
        if (fScore <= bestScore) continue;
        bestScore = fScore;
        best = { x: fx, z: fz, rotY: nearest ? roadAngle(nearest.x - fx, nearest.z - fz) : 0 };
      }
    }
    return best;
  };

  function harborSpot(z, side) {
    return { x: riverCenterXAtZ(z) + side * HARBOR_BANK_OFFSET, z: z, rotY: -side * Math.PI / 2 };
  }

  FoundationSimV6.prototype._syncTradingShips = function () {
    var harborCount = this.buildings.filter(function (b) { return b.id === 'harbor'; }).length;
    var fleetLv = (this.upgrades && this.upgrades.trade_fleet) || 0;
    var desired = (this.era >= 2 || harborCount >= 2 ? 3 : 2) + fleetLv;
    if (this.ships.length > desired) this.ships.length = desired;

    var startingZ = [-6.75, 15, -22, 31, -36, 6];
    while (this.ships.length < desired) {
      var i = this.ships.length;
      var z = startingZ[i];
      var dir = i % 2 === 1 ? -1 : 1;
      this.ships.push({
        id: this._nextUid('ship'),
        x: riverCenterXAtZ(z) + dir * SHIP_LANE_OFFSET,
        z: z,
        dir: dir,
        speed: 2.1,
        state: 'sailing',
        dockTimer: 0,
        targetHarborUid: null,
        wakePhase: i * 0.9
      });
    }
  };

  FoundationSimV6.prototype._stepTradingShips = function (dt) {
    var harbors = this.buildings.filter(function (b) {
      return b.id === 'harbor' && b.buildProgress >= 1;
    });
    var ships = this.ships;
    var traded = false;
    var lateralBlend = 1 - Math.exp(-5 * dt);

    for (var i = 0; i < ships.length; i++) {
      var ship = ships[i];
      var oldRiverX = riverCenterXAtZ(ship.z);
      var harbor = null;

      if (ship.curSpeed === undefined) ship.curSpeed = ship.speed;
      if (ship.state === 'docked') {
        harbor = harbors.find(function (b) { return b.uid === ship.targetHarborUid; });
        ship.curSpeed += (0 - ship.curSpeed) * (1 - Math.exp(-5.0 * dt));
        ship.dockTimer = Math.max(0, ship.dockTimer - dt);
        if (ship.dockTimer === 0) {
          ship.state = 'sailing';
          ship.targetHarborUid = null;
          harbor = null;
        }
      } else {
        // Ease speed down smoothly near an open harbor or river turnaround, ramp up cleanly on departure
        var desiredSpeed = ship.speed;
        var nearTurn = SHIP_RIVER_END - Math.abs(ship.z);
        if (nearTurn < 4.0) desiredSpeed = Math.max(0.65, ship.speed * (0.3 + 0.7 * (nearTurn / 4.0)));
        for (var ah = 0; ah < harbors.length; ah++) {
          var aport = harbors[ah];
          var aDist = (aport.z - ship.z) * ship.dir;
          if (aDist > 0 && aDist < 4.5 && !ships.some(function (other) { return other.targetHarborUid === aport.uid; })) {
            desiredSpeed = Math.min(desiredSpeed, Math.max(0.55, ship.speed * (aDist / 4.5)));
          }
        }
        ship.curSpeed += (desiredSpeed - ship.curSpeed) * (1 - Math.exp(-3.2 * dt));
        var nextZ = clamp(ship.z + ship.dir * ship.curSpeed * dt, -SHIP_RIVER_END, SHIP_RIVER_END);
        var nearest = Infinity;
        for (var h = 0; h < harbors.length; h++) {
          var port = harbors[h];
          var ahead = (port.z - ship.z) * ship.dir;
          // Cross the approach window once per pass, even if the dock is busy.
          if (ahead < SHIP_DOCK_RANGE || (port.z - nextZ) * ship.dir >= SHIP_DOCK_RANGE || ahead > nearest) continue;
          if (ahead === nearest && (port.x - riverCenterXAtZ(port.z)) * ship.dir < 0) continue;
          if (ships.some(function (other) { return other.targetHarborUid === port.uid; })) continue;
          harbor = port;
          nearest = ahead;
        }

        ship.z = nextZ;
        ship.wakePhase += dt * ship.curSpeed;
        if (harbor) {
          ship.state = 'docked';
          ship.dockTimer = SHIP_DOCK_SECONDS;
          ship.targetHarborUid = harbor.uid;
        } else if (ship.z === SHIP_RIVER_END || ship.z === -SHIP_RIVER_END) {
          ship.dir *= -1;
          ship.curSpeed = Math.min(ship.curSpeed, 0.7);
        }
      }

      var lane = ship.dir * SHIP_LANE_OFFSET;
      var offset = harbor ? Math.sign(harbor.x - riverCenterXAtZ(harbor.z)) * (HARBOR_BANK_OFFSET - 1) : lane;
      var previousOffset = ship.x - oldRiverX;
      ship.x = riverCenterXAtZ(ship.z) + previousOffset + (offset - previousOffset) * lateralBlend;
    }

    return traded;
  };

  // =========================================================================
  // 5. Public Simulation Step & API Methods
  // =========================================================================

  FoundationSimV6.prototype.step = function (dt) {
    var totalDt = clamp(typeof dt === 'number' && !isNaN(dt) ? dt : 0, 0, 1.0);
    if (totalDt <= 0) return;
    while (totalDt > 1e-9) {
      var slice = totalDt > 0.25 ? 0.25 : totalDt;
      totalDt -= slice;
      this._stepSlice(slice);
    }
  };

  FoundationSimV6.prototype._stepSlice = function (safeDt) {
    if (safeDt <= 0) return;

    this._simTime += safeDt;
    var stateDirty = this._rolloverHabits();

    // 1. Advance construction progress on any building under construction
    var builderLv = this.upgrades.royal_builders || 0;
    var builderMult = 1 + 0.4 * builderLv;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.buildProgress < 1) {
        var speed = 0.17 * (this.focusActive ? 1.5 : 1.0) * builderMult;
        // Check if a builder is nearby to speed up construction
        for (var j = 0; j < this.villagers.length; j++) {
          var vb = this.villagers[j];
          if (vb.role === 'builder' && Math.hypot(vb.x - b.x, vb.z - b.z) < b.radius + 2.2) {
            speed += 0.14;
            break;
          }
        }
        b.buildProgress = Math.min(1, b.buildProgress + speed * safeDt);
        if (this._persist) this._saveDirty = true;
        this._resDirty = true;
        if (b.buildProgress >= 1) {
          b.buildProgress = 1;
          this._buildingVersion += 1;
          this._structDirty = true;
          var def = b.isLandmark ? GAME_DATA_V6.LANDMARKS[b.id] : GAME_DATA_V6.BUILDINGS[b.id];
          var bName = b.isLandmark ? def.name : def.eraNames[this.era];
          if (!b._quietConstruction) {
            this._emit({ type: 'burst', x: b.x, z: b.z, color: '#fbbf24' });
            this._emit({ type: 'float', x: b.x, z: b.z, text: bName + ' 완공! ✨', color: '#f59e0b' });
          }
          this._emit({ type: 'log', icon: def.emoji, text: bName + ' 건설이 완공되었습니다!' });
          this._syncVillagerPopulation();
          stateDirty = true;
        }
      }
    }

    // 2. Strict road-network villager movement + zero-clipping building collision guard
    var worldLimit = GAME_DATA_V6.WORLD_HALF_SIZE - 1;
    var allBuildings = this.buildings;
    for (var vIdx = 0; vIdx < this.villagers.length; vIdx++) {
      var v = this.villagers[vIdx];

      if (v._pauseTimer > 0) {
        v._pauseTimer -= safeDt;
        v._speedBlend = 0;
        v._stuckTimer = 0;
        continue;
      }

      if (!Array.isArray(v._waypoints)) v._waypoints = [];
      var waypoint = v._waypoints[0];
      var goalX = waypoint ? waypoint.x : v._tx;
      var goalZ = waypoint ? waypoint.z : v._tz;
      var dx = goalX - v.x;
      var dz = goalZ - v.z;
      var dist = Math.hypot(dx, dz);

      var arriveDist = waypoint ? 0.42 : 0.35;
      if (dist < arriveDist) {
        if (waypoint) {
          v._waypoints.shift();
          v._stuckTimer = 0;
          continue;
        }
        this._completeVillagerArrival(v);
        v._speedBlend = 0;
        v._stuckTimer = 0;
        continue;
      }

      // Smooth acceleration on departure and gentle deceleration approaching final doorstep
      var targetBlend = (!waypoint && dist < 1.2) ? clamp(0.35 + (dist / 1.2) * 0.65, 0.35, 1) : 1;
      v._speedBlend = (v._speedBlend || 0) + (targetBlend - (v._speedBlend || 0)) * (1 - Math.exp(-6.0 * safeDt));

      // Strict road following & clean straight doorstep entry: curveWeight = 0
      var dirX = dx / dist;
      var dirZ = dz / dist;
      var curveWeight = 0;
      var steerX = dirX - dirZ * curveWeight;
      var steerZ = dirZ + dirX * curveWeight;
      var steerLen = Math.hypot(steerX, steerZ) || 1;
      steerX /= steerLen;
      steerZ /= steerLen;

      var moveDist = v.speed * v._speedBlend * (this.focusActive ? 1.25 : 1.0) * safeDt;
      if (moveDist > dist) moveDist = dist;
      var nextX = clamp(v.x + steerX * moveDist, -worldLimit, worldLimit);
      var nextZ = clamp(v.z + steerZ * moveDist, -worldLimit, worldLimit);

      // Avoid stepping into water unless on/near a bridge tile or central arch bridge
      var onBridge = !!(waypoint && waypoint.bridge) || !!this._nearestBridgeTile(nextX, nextZ, 1.8);
      if (!onBridge && isWaterAtV4(nextX, nextZ) && Math.abs(nextZ) > 1.15) {
        var riverX = riverCenterXAtZ(nextZ);
        nextX = v.x < riverX ? riverX - HARBOR_BANK_OFFSET : riverX + HARBOR_BANK_OFFSET;
      }

      // Hard Zero-Clipping Building Collision Guard (radial push + tangential slide, up to 3 passes)
      for (var pass = 0; pass < 3; pass++) {
        var collided = false;
        for (var bi = 0; bi < allBuildings.length; bi++) {
          var bld = allBuildings[bi];
          var minClear = bld.radius + 0.30;
          var bx = nextX - bld.x;
          var bz = nextZ - bld.z;
          var bDist = Math.hypot(bx, bz);
          if (bDist < minClear) {
            collided = true;
            var nx, nz;
            if (bDist > 1e-5) {
              nx = bx / bDist;
              nz = bz / bDist;
            } else {
              var gbx = goalX - bld.x;
              var gbz = goalZ - bld.z;
              var gbl = Math.hypot(gbx, gbz) || 1;
              nx = gbx / gbl;
              nz = gbz / gbl;
            }
            nextX = bld.x + nx * (minClear + 0.005);
            nextZ = bld.z + nz * (minClear + 0.005);
            if (pass === 0) {
              var tx1 = -nz;
              var tz1 = nx;
              var dot = tx1 * dirX + tz1 * dirZ;
              var slideSign = dot >= 0 ? 1 : -1;
              var slideStep = moveDist * 0.65;
              var candX = nextX + tx1 * slideSign * slideStep;
              var candZ = nextZ + tz1 * slideSign * slideStep;
              var cbx = candX - bld.x;
              var cbz = candZ - bld.z;
              var cbDist = Math.hypot(cbx, cbz) || 1;
              nextX = bld.x + (cbx / cbDist) * (minClear + 0.005);
              nextZ = bld.z + (cbz / cbDist) * (minClear + 0.005);
            }
          }
        }
        if (!collided) break;
      }

      // Final multi-building squeeze safety net: never end a frame inside any building clearance
      if (this._pointHitsAnyBuilding(nextX, nextZ, 0.28)) {
        if (!this._pointHitsAnyBuilding(v.x, v.z, 0.28)) {
          nextX = v.x;
          nextZ = v.z;
        } else {
          var safeRoad = this._findSafeRoadSpot(v.x, v.z);
          if (safeRoad) {
            nextX = safeRoad.x;
            nextZ = safeRoad.z;
          }
        }
      }

      nextX = clamp(nextX, -worldLimit, worldLimit);
      nextZ = clamp(nextZ, -worldLimit, worldLimit);

      // Anti-stuck safeguard
      var newDist = Math.hypot(goalX - nextX, goalZ - nextZ);
      var progress = dist - newDist;
      if (progress < 0.04 * safeDt) {
        v._stuckTimer = (v._stuckTimer || 0) + safeDt;
      } else {
        v._stuckTimer = Math.max(0, (v._stuckTimer || 0) - safeDt * 0.5);
      }

      var actualDx = nextX - v.x;
      var actualDz = nextZ - v.z;
      v.x = nextX;
      v.z = nextZ;
      v.y = terrainHeightV4(v.x, v.z);
      if (Math.hypot(actualDx, actualDz) > 0.0005) {
        v.rotY = Math.atan2(actualDx, actualDz);
      }
      v.walkPhase += safeDt * 9.5;

      if (v._stuckTimer > 2.4) {
        var snapTile = this._findSafeRoadSpot(v.x, v.z);
        if (snapTile) {
          v.x = snapTile.x;
          v.z = snapTile.z;
          v.y = terrainHeightV4(v.x, v.z);
        }
        v._stuckTimer = 0;
        this._assignNextTarget(v);
      }
    }

    this._stepVehicles(safeDt);
    this._stepTradingShips(safeDt);

    // 3. Passive village income drip (single source of truth: 6 ticks/min)
    this._passiveIncomeTimer += safeDt;
    if (this._passiveIncomeTimer >= 10.0 - 1e-9) {
      this._passiveIncomeTimer = Math.max(0, this._passiveIncomeTimer - 10.0);
      var rates = this._computeResourceRates();
      for (var key in rates) {
        if (rates[key] > 0) this.resources[key] = Number((this.resources[key] + rates[key] * PASSIVE_PACE / 6).toFixed(3));
      }
      this._resDirty = true;
    }

    // 3b. Silent organic production chains (raw -> processed goods, 4 ticks/min)
    this._chainTimer = (this._chainTimer || 0) + safeDt;
    if (this._chainTimer >= CHAIN_INTERVAL - 1e-9) {
      this._chainTimer = Math.max(0, this._chainTimer - CHAIN_INTERVAL);
      if (this._stepProductionChains()) this._resDirty = true;
    }

    // 4a. Autopilot: territory growth, merchant balancing, era-ready notice (all off when autoBuild is OFF)
    if (this.autoBuild) {
      this._autoExpandTimer += safeDt;
      if (this._autoExpandTimer >= 2) {
        this._autoExpandTimer = 0;
        if (this._autoExpandTerritory()) {
          this._structDirty = true;
          stateDirty = true;
        }
        this._notifyEraReady();
      }
      this._merchantTimer += safeDt;
      if (this._merchantTimer >= 25) {
        this._merchantTimer = 0;
        if (this._autoMerchantBalance()) this._resDirty = true;
      }
    }

    // 4b. Autonomous organic building placement / upgrades / redevelopment when autoBuild is ON
    // (paused while a territory expansion is reserved so resources can accumulate)
    // A queued grand monument gets its own check: it waits until resources reach lm.cost.
    if (this.autoBuildQueue.length) {
      this._landmarkQueueTimer += safeDt;
      if (this._landmarkQueueTimer >= 1) {
        this._landmarkQueueTimer = 0;
        var queuedDef = GAME_DATA_V6.LANDMARKS[this.autoBuildQueue[0].id];
        if (queuedDef && this._canAfford(queuedDef.cost) && !this._findConstructingBuilding()) {
          var queuedResult = this.triggerAutoBuildOnce(true);
          if (queuedResult && queuedResult.ok) {
            this._structDirty = true;
            stateDirty = true;
          } else {
            this._landmarkQueueTimer = -4;
          }
        }
      }
    }
    if (this.autoBuild && !this.territoryExpandQueued && !this.autoBuildQueue.length) {
      this._autoBuildTimer += safeDt * (this.focusActive ? 1.5 : 1.0) * (1 + 0.25 * builderLv);
      if (this._autoBuildTimer >= AUTO_BUILD_INTERVAL && !this._findConstructingBuilding()) {
        this._autoBuildTimer = 0;
        var autoBuildResult = this.triggerAutoBuildOnce(true);
        if (autoBuildResult && autoBuildResult.ok) {
          this._structDirty = true;
          stateDirty = true;
        }
      }
    }

    // Throttle state change callbacks during continuous stepping
    this._notifyThrottle += safeDt;
    if (this._persist && (stateDirty || this._structDirty || this._resDirty)) this._saveDirty = true;
    var saveDue = this._saveDirty && !this._idleSavePending && Date.now() - this._lastSaveAttemptAt >= PASSIVE_SAVE_INTERVAL;
    if ((stateDirty || this._structDirty) && this._notifyThrottle >= 0.25) {
      this._notifyThrottle = 0;
      this._structDirty = false;
      this._resDirty = false;
      this._notify('background');
    } else if ((this._resDirty || saveDue) && this._notifyThrottle >= 1.5) {
      this._notifyThrottle = 0;
      this._resDirty = false;
      this._notify('background');
    }
  };

  FoundationSimV6.prototype.simulateOfflineProgress = function (elapsedSec) {
    if (!Number.isFinite(elapsedSec) || elapsedSec < 20) return null;
    var cfg = GAME_DATA_V6.OFFLINE_CONFIG;
    var totalElapsed = Math.floor(elapsedSec);
    var cappedSec = Math.min(totalElapsed, cfg.MAX_SECONDS);
    var wasCapped = elapsedSec > cfg.MAX_SECONDS;

    var beforeStage = this.territoryStage;
    var beforePop = this._computePopulation();
    var beforeLevel = this.level;

    var grossProduced = {};
    GAME_DATA_V6.RESOURCES.forEach(function (r) { grossProduced[r.id] = 0; });
    var builtList = [];
    var upgradedList = [];
    var redevelopedList = [];
    var territoryExpanded = null;
    var builtCount = 0;
    var upgradedCount = 0;
    var offlineBuildAcc = 0;
    var simStartMs = Date.now();

    this._suppressEmits = true;
    try {
      // Step A: Finish any currently constructing buildings if cappedSec >= 15
      if (cappedSec >= 15) {
        var finishedAny = false;
        for (var i = 0; i < this.buildings.length; i++) {
          if (this.buildings[i].buildProgress < 1) {
            this.buildings[i].buildProgress = 1;
            finishedAny = true;
          }
        }
        if (finishedAny) {
          this._buildingVersion += 1;
          this._syncVillagerPopulation();
        }
      }

      // Step B: Chunked offline economy & autonomous growth loop
      // First 2h run at full 70% efficiency; longer absences gently taper so overnight
      // growth feels visibly rewarding (2-4 builds/upgrades) without skipping entire eras.
      var remaining = cappedSec;
      var processedSec = 0;
      var taperAfter = cfg.TAPER_AFTER_SECONDS || (2 * 3600);
      var taperRate = cfg.TAPER_RATE || 0.22;
      while (remaining > 0) {
        var chunkDt = Math.min(remaining, cfg.CHUNK_SECONDS);
        remaining -= chunkDt;
        var fastPart = Math.max(0, Math.min(chunkDt, taperAfter - processedSec));
        var slowPart = chunkDt - fastPart;
        processedSec += chunkDt;
        var effDt = (fastPart + slowPart * taperRate) * cfg.EFFICIENCY;

        // 1) Passive income (already includes harbor/shipyard trade_fleet bonus)
        var rates = this._computeResourceRates();
        for (var rKey in rates) {
          if (rates[rKey] > 0) {
            var delta = rates[rKey] * PASSIVE_PACE * (effDt / 60);
            this.resources[rKey] = (this.resources[rKey] || 0) + delta;
            grossProduced[rKey] = (grossProduced[rKey] || 0) + delta;
          }
        }

        // 2) Production chains
        var chainSteps = Math.min(8, Math.max(1, Math.round(effDt / CHAIN_INTERVAL)));
        for (var cs = 0; cs < chainSteps; cs++) {
          this._stepProductionChains();
        }

        // 4) Autonomous growth when autoBuild is ON
        if (this.autoBuild) {
          // Territory expansion check
          var prevStage = this.territoryStage;
          if (this.territoryExpandQueued) this._checkQueuedExpansion();
          this._autoExpandTerritory();
          if (this.territoryStage > prevStage) {
            territoryExpanded = {
              fromStage: beforeStage,
              toStage: this.territoryStage,
              name: this.territoryName
            };
          }

          // Autonomous merchant balancing
          this._autoMerchantBalance();

          // Queued landmark check
          if (this.autoBuildQueue.length > 0 && Date.now() - simStartMs <= 250) {
            var qLm = GAME_DATA_V6.LANDMARKS[this.autoBuildQueue[0].id];
            if (qLm && this._canAfford(qLm.cost)) {
              var lmRes = this.triggerAutoBuildOnce(true);
              if (lmRes && lmRes.ok && lmRes.building) {
                lmRes.building.buildProgress = 1;
                this._buildingVersion += 1;
                this._syncVillagerPopulation();
                builtList.push({
                  id: lmRes.building.id,
                  name: qLm.name,
                  emoji: qLm.emoji,
                  isLandmark: true
                });
              }
            }
          }

          // Regular offline build/upgrade/redevelop
          if (!this.territoryExpandQueued && !this.autoBuildQueue.length) {
            offlineBuildAcc += effDt * (1 + 0.25 * ((this.upgrades && this.upgrades.royal_builders) || 0));
            while (offlineBuildAcc >= cfg.BUILD_INTERVAL_SEC &&
                (builtCount < cfg.MAX_BUILT_PER_SESSION || upgradedCount < cfg.MAX_UPGRADED_PER_SESSION)) {
              if (Date.now() - simStartMs > 250) break;
              offlineBuildAcc -= cfg.BUILD_INTERVAL_SEC;
              var stageBeforeBuild = this.territoryStage;
              var res = null;
              if (builtCount < cfg.MAX_BUILT_PER_SESSION && upgradedCount < cfg.MAX_UPGRADED_PER_SESSION) {
                res = this.triggerAutoBuildOnce(true);
              } else if (builtCount >= cfg.MAX_BUILT_PER_SESSION) {
                var upgList = this._autoUpgradeCandidates(this.reserveProtection);
                res = upgList.length > 0 ? this.upgradeBuilding(upgList[0].uid, true) : { ok: false };
              } else {
                res = this._autoConstructOnce(true, true);
                if (!res.ok && res.reason === '여유 공간이 부족합니다.') {
                  res = this._autoRedevelopOnce(true);
                }
              }
              if (!res || !res.ok) break;
              if (res.expanded) {
                if (this.territoryStage > stageBeforeBuild) {
                  territoryExpanded = {
                    fromStage: beforeStage,
                    toStage: this.territoryStage,
                    name: this.territoryName
                  };
                }
                continue;
              }
              if (res.redeveloped && res.building) {
                res.building.buildProgress = 1;
                this._buildingVersion += 1;
                this._syncVillagerPopulation();
                builtCount += 1;
                redevelopedList.push({
                  oldName: res.oldName,
                  newName: res.newName,
                  emoji: res.emoji
                });
              } else if (res.upgraded && res.building) {
                res.building.buildProgress = 1;
                this._buildingVersion += 1;
                this._syncVillagerPopulation();
                upgradedCount += 1;
                var uDef = GAME_DATA_V6.BUILDINGS[res.building.id];
                upgradedList.push({
                  id: res.building.id,
                  name: uDef ? uDef.eraNames[this.era] : res.building.id,
                  emoji: uDef ? uDef.emoji : '⬆️',
                  level: res.building.level
                });
              } else if (res.building) {
                res.building.buildProgress = 1;
                this._buildingVersion += 1;
                this._syncVillagerPopulation();
                builtCount += 1;
                var bDef = res.building.isLandmark
                  ? GAME_DATA_V6.LANDMARKS[res.building.id]
                  : GAME_DATA_V6.BUILDINGS[res.building.id];
                builtList.push({
                  id: res.building.id,
                  name: bDef ? (res.building.isLandmark ? bDef.name : bDef.eraNames[this.era]) : res.building.id,
                  emoji: bDef ? bDef.emoji : '🏗️',
                  isLandmark: !!res.building.isLandmark
                });
              } else {
                break;
              }
            }
          }
        }
      }

      // Cleanly round resources and synchronize movers & unlocks
      GAME_DATA_V6.RESOURCES.forEach(function (r) {
        var val = Number(this.resources[r.id]);
        this.resources[r.id] = Number.isFinite(val) && val > 0 ? Number(val.toFixed(3)) : 0;
      }, this);
      this._syncVillagerPopulation();
      this._syncTradingShips();
      this._syncVehicles(true);
      this._refreshLandmarkUnlocks(true);
    } finally {
      this._suppressEmits = false;
    }

    var produced = {};
    for (var pKey in grossProduced) {
      var amt = Math.floor(grossProduced[pKey]);
      if (amt > 0) produced[pKey] = amt;
    }
    var afterPop = this._computePopulation();
    var populationDelta = Math.max(0, afterPop - beforePop);
    var levelDelta = Math.max(0, this.level - beforeLevel);

    var report = {
      elapsedSec: totalElapsed,
      cappedSec: cappedSec,
      wasCapped: wasCapped,
      efficiency: cfg.EFFICIENCY,
      autoBuildActive: !!this.autoBuild,
      produced: produced,
      built: builtList,
      upgraded: upgradedList,
      redeveloped: redevelopedList,
      territoryExpanded: territoryExpanded,
      populationDelta: populationDelta,
      levelDelta: levelDelta,
      eraAdvanceReady: this._isEraAdvanceReady()
    };

    var hasProgress = Object.keys(produced).length > 0 || builtList.length > 0 ||
      upgradedList.length > 0 || redevelopedList.length > 0 || !!territoryExpanded;
    if (cappedSec >= cfg.MIN_REPORT_SECONDS && hasProgress) {
      this._pendingOfflineReport = report;
      var hours = Math.floor(cappedSec / 3600);
      var mins = Math.floor((cappedSec % 3600) / 60);
      var durText = hours > 0
        ? (mins > 0 ? hours + '시간 ' + mins + '분' : hours + '시간')
        : (mins + '분');
      this.economyLog.unshift({
        id: this._nextUid('log'),
        icon: '🌅',
        text: '부재 중(' + durText + ') 영지 경제가 자율 성장했습니다.',
        time: Math.floor(this._simTime)
      });
      if (this.economyLog.length > 18) this.economyLog.length = 18;
    }

    return report;
  };

  FoundationSimV6.prototype.dismissOfflineReport = function () {
    this._pendingOfflineReport = null;
    this._notify('skip');
    return { ok: true };
  };

  var CHAIN_INTERVAL = 15;

  FoundationSimV6.prototype._countCompletedBuildings = function (ids) {
    var n = 0;
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.buildProgress >= 1 && b.level > 0 && !b.isLandmark && ids.indexOf(b.id) >= 0) n += 1;
    }
    return n;
  };

  FoundationSimV6.prototype._stepProductionChains = function () {
    var self = this;
    var changed = false;
    GAME_DATA_V6.PRODUCTION_CHAINS.forEach(function (chain) {
      if (self.era < chain.era) return;
      var count = self._countCompletedBuildings(chain.buildingIds);
      if (count < 1) return;
      var scale = Math.min(3, count);
      var input = {};
      Object.keys(chain.input).forEach(function (k) { input[k] = chain.input[k] * scale; });
      // gently scale down to the largest affordable multiple so partial stock still circulates
      while (scale > 1 && !self._canAfford(input)) {
        scale -= 1;
        Object.keys(chain.input).forEach(function (k) { input[k] = chain.input[k] * scale; });
      }
      if (!self._canAfford(input)) return;
      self._spend(input);
      Object.keys(chain.output).forEach(function (k) {
        self.resources[k] = Number(((self.resources[k] || 0) + chain.output[k] * scale).toFixed(3));
      });
      changed = true;
    });
    return changed;
  };

  FoundationSimV6.prototype.getActiveChains = function () {
    var self = this;
    return GAME_DATA_V6.PRODUCTION_CHAINS.map(function (chain) {
      var count = self.era >= chain.era ? self._countCompletedBuildings(chain.buildingIds) : 0;
      return {
        id: chain.id, era: chain.era, label: chain.label,
        active: self.era >= chain.era && count > 0 && self._canAfford(chain.input),
        buildingsCount: count,
        input: Object.assign({}, chain.input),
        output: Object.assign({}, chain.output)
      };
    });
  };

  function resourceInfo(key) {
    return GAME_DATA_V6.RESOURCES.find(function (r) { return r.id === key; });
  }

  FoundationSimV6.prototype.previewExchange = function (fromKey, toKey, amount) {
    var values = GAME_DATA_V6.RESOURCE_VALUES;
    var inputAmount = Math.max(1, Math.floor(Number(amount) || 0));
    if (fromKey === toKey || !Object.hasOwn(values, fromKey) || !Object.hasOwn(values, toKey)) {
      return { ok: false, reason: '교환할 수 없는 자원입니다.', inputAmount: inputAmount, outputAmount: 0 };
    }
    if (RESOURCE_ERAS[fromKey] > this.era || RESOURCE_ERAS[toKey] > this.era) {
      return { ok: false, reason: '아직 해금되지 않은 자원입니다.', inputAmount: inputAmount, outputAmount: 0 };
    }
    var outputAmount = Math.floor((inputAmount * values[fromKey] * 0.90) / values[toKey]);
    if (outputAmount < 1) {
      return { ok: false, reason: '교환 수량을 조금 더 늘려주세요.', inputAmount: inputAmount, outputAmount: 0 };
    }
    return { ok: true, fromKey: fromKey, toKey: toKey, inputAmount: inputAmount, outputAmount: outputAmount, feePct: 10 };
  };

  FoundationSimV6.prototype._applyExchange = function (prev) {
    this.resources[prev.fromKey] = Math.max(0, (this.resources[prev.fromKey] || 0) - prev.inputAmount);
    this.resources[prev.toKey] = (this.resources[prev.toKey] || 0) + prev.outputAmount;
  };

  FoundationSimV6.prototype.exchangeResources = function (fromKey, toKey, amount) {
    var prev = this.previewExchange(fromKey, toKey, amount);
    if (!prev.ok) {
      this._emit({ type: 'toast', text: prev.reason, tone: 'warn' });
      return prev;
    }
    if ((this.resources[fromKey] || 0) < prev.inputAmount) {
      var reason = '교환할 자원이 부족합니다.';
      this._emit({ type: 'toast', text: reason, tone: 'warn' });
      return Object.assign({}, prev, { ok: false, reason: reason });
    }
    this._applyExchange(prev);
    var f = resourceInfo(fromKey), t = resourceInfo(toKey);
    this._emit({ type: 'toast', tone: 'success',
      text: '🔄 ' + f.icon + ' ' + f.name + ' ' + prev.inputAmount + ' → ' + t.icon + ' ' + t.name + ' ' + prev.outputAmount + ' 교환 완료!' });
    this._notify();
    return Object.assign({ ok: true }, prev);
  };

  FoundationSimV6.prototype._autoExpandTerritory = function () {
    if (!this.autoBuild || this.reserveProtection || this.territoryExpandQueued || this.autoBuildQueue.length) return false;
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    if (this.territoryStage >= tiers.length) return false;
    if (!this._canAfford(tiers[this.territoryStage].cost)) return false;
    var result = this.expandTerritory(false, true);
    if (result.ok) {
      this._emit({ type: 'toast', text: '🗺️ 영지가 자연스럽게 넓어졌습니다: ' + result.territoryName + '!', tone: 'success' });
    }
    return result.ok;
  };

  // Era advancement stays a manual, proud moment: just announce it once when ready.
  FoundationSimV6.prototype._notifyEraReady = function () {
    if (this.era >= 3 || this._eraReadyNotifiedFor === this.era) return;
    if (!this._isEraAdvanceReady()) return;
    this._eraReadyNotifiedFor = this.era;
    var next = GAME_DATA_V6.ERAS[this.era + 1];
    this._emit({ type: 'burst', x: 0, z: 0, color: '#f59e0b' });
    this._emit({ type: 'toast', tone: 'success',
      text: '⏳ 시대 진화 준비 완료! [' + next.name + '] 시대로 나아갈 수 있어요. 준비되면 ⏳ 시대 진화 버튼을 눌러 주세요!' });
  };

  FoundationSimV6.prototype._isEraAdvanceReady = function () {
    if (this.era >= 3) return false;
    var current = GAME_DATA_V6.ERAS[this.era];
    return this.level >= current.minLevel && this._canAfford(current.nextCost);
  };

  // Quiet merchant: buys 1x of the most-needed unlocked resource with surplus gold (keeps a 600G reserve).
  FoundationSimV6.prototype._autoMerchantBalance = function () {
    if (!this.autoBuild) return false;
    var swapped = this._stepCircularSwap();
    if (this._importForQueuedLandmark()) return true;
    if (this.autoBuildQueue.length) return swapped; // keep gold for the queued monument
    if (this.resources.gold < 1600) return swapped;
    var self = this;
    var reserve = this._getProtectedReserve();
    var minGoldReserve = Math.max(600, reserve.gold || 0);
    var best = null;
    GAME_DATA_V6.TRADE_OFFERS.forEach(function (offer) {
      if (offer.unlockEra > self.era) return;
      var need = offer.key === 'wood' || offer.key === 'stone' ? 120 : 25;
      var have = self.resources[offer.key] || 0;
      if (have >= need || self.resources.gold - offer.costGold < minGoldReserve) return;
      var ratio = have / need;
      if (!best || ratio < best.ratio) best = { offer: offer, ratio: ratio };
    });
    if (!best) return swapped;
    this.resources.gold -= best.offer.costGold;
    this.resources[best.offer.key] += best.offer.amount;
    this._emit({ type: 'log', icon: '⚓', text: '상인들이 부족한 ' + best.offer.key + ' ' + best.offer.amount + '개를 사들였습니다. (-' + best.offer.costGold + 'G)' });
    return true;
  };

  // Buys missing materials for the queued landmark, keeping enough gold back for its own gold cost.
  FoundationSimV6.prototype._importForQueuedLandmark = function () {
    if (!this.autoBuildQueue.length) return false;
    var def = GAME_DATA_V6.LANDMARKS[this.autoBuildQueue[0].id];
    if (!def || !def.cost) return false;
    var bought = false;
    for (var n = 0; n < 4; n++) {
      var pick = null;
      for (var key in def.cost) {
        if (key === 'gold') continue;
        var missing = def.cost[key] - (this.resources[key] || 0);
        if (missing <= 0) continue;
        var offer = GAME_DATA_V6.TRADE_OFFERS.find(function (o) { return o.key === key; });
        if (!offer || offer.unlockEra > this.era) continue;
        if (this.resources.gold - offer.costGold < def.cost.gold) continue;
        if (!pick || missing > pick.missing) pick = { offer: offer, missing: missing };
      }
      if (!pick) break;
      this.resources.gold -= pick.offer.costGold;
      this.resources[pick.offer.key] = (this.resources[pick.offer.key] || 0) + pick.offer.amount;
      bought = true;
    }
    if (bought) this._emit({ type: 'log', icon: '⚓', text: '상인들이 대역사 [' + def.name + '] 건설용 자재를 수입했습니다.' });
    return bought;
  };

  FoundationSimV6.prototype._stepAutonomousMerchant = function () { return this._autoMerchantBalance(); };

  // Quietly swap one abundant raw resource for the scarcest unlocked one (no popups).
  FoundationSimV6.prototype._stepCircularSwap = function () {
    if (this.autoBuild !== true) return false;
    var self = this;
    var protReserve = this._getProtectedReserve();
    var surplus = { food: 300, livestock: 180, ore: 160, coal: 160, wood: 450 };
    var from = null;
    Object.keys(surplus).forEach(function (k) {
      if (RESOURCE_ERAS[k] > self.era) return;
      var lmReserved = self.autoBuildQueue.length ? ((GAME_DATA_V6.LANDMARKS[self.autoBuildQueue[0].id] || {}).cost || {})[k] || 0 : 0;
      var reserved = Math.max(lmReserved, protReserve[k] || 0);
      var over = (self.resources[k] || 0) - Math.max(surplus[k], reserved);
      if (over > 0 && (!from || over > from.over)) from = { key: k, over: over };
    });
    if (!from) return false;
    var to = null;
    GAME_DATA_V6.RESOURCES.forEach(function (r) {
      if (r.id === 'gold' || r.id === from.key || r.unlockEra > self.era) return;
      var have = self.resources[r.id] || 0;
      if (have < 35 && (!to || have < to.have)) to = { key: r.id, have: have };
    });
    if (!to) return false;
    var give = Math.max(1, Math.min(from.over, 60));
    var prev = this.previewExchange(from.key, to.key, give);
    if (!prev.ok || (this.resources[from.key] || 0) - prev.inputAmount < (protReserve[from.key] || 0)) return false;
    this._applyExchange(prev);
    this._emit({ type: 'log', icon: '🔄', text: '상인들이 남는 ' + from.key + ' ' + prev.inputAmount + '개를 ' + to.key + ' ' + prev.outputAmount + '개로 바꿔 순환시켰습니다.' });
    return true;
  };

  FoundationSimV6.prototype.getMovers = function () {
    return {
      villagers: this.villagers,
      ships: this.ships,
      vehicles: this.vehicles
    };
  };

  FoundationSimV6.prototype._grantStarterResources = function (fromEra) {
    for (var key in STARTER_GIFTS) {
      var unlockEra = RESOURCE_ERAS[key];
      if (unlockEra >= fromEra && unlockEra <= this.era && this.resources[key] === 0) {
        this.resources[key] += STARTER_GIFTS[key];
      }
    }
  };

  FoundationSimV6.prototype.setEra = function (eraNumber, options) {
    var target = clamp(Math.floor(Number(eraNumber) || 1), 1, 3);
    if (this.era === target) return { ok: true, era: this.era };
    if (!(options && options.force === true)) {
      return { ok: false, reason: 'preview_only', era: this.era };
    }
    var advancing = target > this.era;
    var giftFrom = Math.min(this.era + 1, target);
    this.era = target;
    this._buildingVersion += 1;
    this._structDirty = true;
    this._grantStarterResources(giftFrom);
    this._syncTradingShips();
    this._syncVehicles();
    if (advancing) this._autoBuildTimer = AUTO_BUILD_INTERVAL;
    var eraInfo = GAME_DATA_V6.ERAS[this.era];
    this._emit({ type: 'burst', x: 0, z: 0, color: '#60a5fa' });
    this._emit({
      type: 'toast',
      text: advancing ? ERA_UNLOCK_TOASTS[target] : eraInfo.icon + ' ' + eraInfo.name + ' 시대로 전환했습니다.',
      tone: advancing ? 'success' : 'info'
    });
    this._emit({ type: 'log', icon: eraInfo.icon, text: '마을 건축 양식이 ' + eraInfo.name + ' 시대로 변화했습니다.' });
    this._notify();
    return { ok: true, era: this.era };
  };

  FoundationSimV6.prototype.advanceEra = function (forceFree) {
    if (this.era >= 3) {
      this._emit({ type: 'toast', text: '이미 최고 시대(19세기 근대 유럽)에 도달했습니다!', tone: 'info' });
      return { ok: false, reason: '이미 최고 시대입니다.', era: this.era };
    }

    var currentEra = GAME_DATA_V6.ERAS[this.era];
    if (!forceFree) {
      if (this.level < currentEra.minLevel) {
        var lvMsg = '시대 진화에는 영지 Lv.' + currentEra.minLevel + ' 이상이 필요합니다.';
        this._emit({ type: 'toast', text: lvMsg, tone: 'warn' });
        return { ok: false, reason: lvMsg, era: this.era };
      }
      if (!this._canAfford(currentEra.nextCost)) {
        var costMsg = '시대 진화에 필요한 자원이 부족합니다.';
        this._emit({ type: 'toast', text: costMsg, tone: 'warn' });
        return { ok: false, reason: costMsg, era: this.era };
      }
      this._spend(currentEra.nextCost);
    }

    this.era += 1;
    this._buildingVersion += 1;
    this._structDirty = true;
    this._eraReadyNotifiedFor = 0;
    this._grantStarterResources(this.era);
    this._syncTradingShips();
    this._syncVehicles();
    this._autoBuildTimer = AUTO_BUILD_INTERVAL;
    var nextEra = GAME_DATA_V6.ERAS[this.era];
    this._emit({ type: 'burst', x: 0, z: 0, color: '#f59e0b' });
    this._emit({ type: 'float', x: 0, z: 0, text: nextEra.icon + ' ' + nextEra.name + '!', color: '#f59e0b' });
    this._emit({ type: 'toast', text: ERA_UNLOCK_TOASTS[this.era], tone: 'success' });
    this._emit({ type: 'log', icon: nextEra.icon, text: '영지가 ' + nextEra.name + ' 시대로 찬란하게 진화했습니다!' });
    this._notify();
    return { ok: true, era: this.era };
  };

  FoundationSimV6.prototype.expandTerritory = function (forceFree, auto) {
    if (this.territoryStage >= GAME_DATA_V6.TERRITORY_TIERS.length) {
      this._emit({ type: 'toast', text: '이미 최대 영토(' + this.territoryName + ')까지 확장했습니다!', tone: 'info' });
      return {
        ok: false,
        reason: '이미 최대 영토입니다.',
        territoryStage: this.territoryStage,
        territoryRadius: this.territoryRadius
      };
    }

    var nextTier = GAME_DATA_V6.TERRITORY_TIERS[this.territoryStage];
    if (!forceFree && !this._canAfford(nextTier.cost)) {
      var msg = '영토 확장에 필요한 자원이 부족합니다.';
      this._emit({ type: 'toast', text: msg, tone: 'warn' });
      return {
        ok: false,
        reason: msg,
        territoryStage: this.territoryStage,
        territoryRadius: this.territoryRadius
      };
    }

    if (!forceFree) {
      this._spend(nextTier.cost);
    }

    this.territoryExpandQueued = false;
    this.territoryStage = nextTier.stage;
    this.territoryRadius = nextTier.radius;
    this.territoryName = nextTier.name;
    this._expandRoadNetworkForStage();
    this._structDirty = true;

    this._grantXp(45);
    this._emit({ type: 'burst', x: 0, z: 0, color: '#34d399' });
    this._emit({ type: 'float', x: 0, z: 0, text: '🗺️ ' + nextTier.name + ' 개방!', color: '#10b981' });
    if (!auto) this._emit({ type: 'toast', text: '🗺️ 영토가 "' + nextTier.name + '"(반경 ' + nextTier.radius + ')로 확장되었습니다!', tone: 'success' });
    this._emit({ type: 'log', icon: '🗺️', text: '새로운 영토 "' + nextTier.name + '"이(가) 개방되어 숲이 열렸습니다.' });
    this._notify();

    return {
      ok: true,
      territoryStage: this.territoryStage,
      territoryRadius: this.territoryRadius,
      territoryName: this.territoryName
    };
  };

  FoundationSimV6.prototype._checkQueuedExpansion = function () {
    if (!this.territoryExpandQueued) return false;
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    if (this.territoryStage >= tiers.length) {
      this.territoryExpandQueued = false;
      return false;
    }
    if (!this._canAfford(tiers[this.territoryStage].cost)) return false;
    this.territoryExpandQueued = false;
    var result = this.expandTerritory(false);
    if (result.ok) {
      this._emit({ type: 'toast', text: '🗺️ 예약된 영토 확장 완료: ' + result.territoryName + ' 개방!', tone: 'success' });
    }
    return result.ok;
  };

  FoundationSimV6.prototype.toggleTerritoryExpandQueue = function () {
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    if (this.territoryStage >= tiers.length) {
      this.territoryExpandQueued = false;
      this._emit({ type: 'toast', text: '이미 최대 영토입니다!', tone: 'info' });
      return { ok: false };
    }
    if (this._canAfford(tiers[this.territoryStage].cost)) {
      this.territoryExpandQueued = false;
      return this.expandTerritory(false);
    }
    this.territoryExpandQueued = !this.territoryExpandQueued;
    this._emit({
      type: 'toast',
      text: this.territoryExpandQueued
        ? '⏳ [다음 영토] 확장을 예약했습니다! 자원이 모이면 자동 확장됩니다.'
        : '영토 확장 예약을 취소했습니다.',
      tone: 'info'
    });
    this._notify();
    return { ok: true, queued: this.territoryExpandQueued };
  };

  FoundationSimV6.prototype.setAutoBuild = function (bool) {
    this.autoBuild = !!bool;
    this._emit({
      type: 'toast',
      text: this.autoBuild ? '🤖 자율 발전이 켜졌습니다.' : '⏸️ 자율 발전이 꺼졌습니다.',
      tone: 'info'
    });
    this._notify();
    return this.autoBuild;
  };

  FoundationSimV6.prototype.demolishBuilding = function (uid, options) {
    options = options || {};
    var idx = -1;
    for (var i = 0; i < this.buildings.length; i++) {
      if (this.buildings[i].uid === uid) {
        idx = i;
        break;
      }
    }
    if (idx < 0) {
      return { ok: false, reason: '건물을 찾을 수 없습니다.' };
    }
    var b = this.buildings[idx];
    if (b.isLandmark && !options.allowLandmark) {
      var lmReason = '기념물 랜드마크는 영지의 상징이라 보호됩니다.';
      if (!options.quiet) this._emit({ type: 'toast', text: lmReason, tone: 'warn' });
      return { ok: false, reason: lmReason };
    }
    if (this.buildings.length <= 3) {
      var minReason = '영지 유지를 위해 최소 3채의 건물은 남겨두어야 합니다.';
      if (!options.quiet) this._emit({ type: 'toast', text: minReason, tone: 'warn' });
      return { ok: false, reason: minReason };
    }

    var def = b.isLandmark ? GAME_DATA_V6.LANDMARKS[b.id] : GAME_DATA_V6.BUILDINGS[b.id];
    var refund = {};
    if (def && def.cost) {
      Object.keys(def.cost).forEach(function (k) {
        var amt = Math.floor((def.cost[k] || 0) * 0.5);
        if (amt > 0) {
          refund[k] = amt;
          this.resources[k] = (this.resources[k] || 0) + amt;
        }
      }, this);
    }

    this.buildings.splice(idx, 1);
    this._buildingVersion += 1;
    this._structDirty = true;

    var prunedCount = this._pruneOrphanRoads(b.x, b.z);
    this._syncVillagerPopulation();
    this._rerouteVillagers(uid);
    this._syncTradingShips();
    this._syncVehicles(true);

    if (!options.skipBurst) {
      this._emit({ type: 'burst', x: b.x, z: b.z, color: '#d6c7a1' });
    }
    if (!options.quiet) {
      var bName = def ? (b.isLandmark ? def.name : def.eraNames[this.era]) : b.id;
      var refundParts = Object.keys(refund).map(function (k) {
        var info = resourceInfo(k);
        return (info ? info.icon : k) + '+' + refund[k];
      });
      var refundText = refundParts.length ? ' (' + refundParts.slice(0, 4).join(' ') + ' 회수)' : '';
      this._emit({ type: 'float', x: b.x, z: b.z, text: '🏚️ ' + bName + ' 철거' + (refund.gold ? ' (+' + refund.gold + 'G)' : ''), color: '#d97706' });
      this._emit({ type: 'log', icon: '🏚️', text: bName + '을(를) 철거하고 자재 50%를 회수했습니다.' + refundText });
      this._emit({ type: 'toast', text: '🏚️ ' + bName + ' 철거 완료!' + refundText, tone: 'info' });
    }

    if (!options.skipNotify) {
      this._notify();
    }
    return { ok: true, demolished: b, refund: refund, prunedRoads: prunedCount };
  };

  FoundationSimV6.prototype._canFitAtPlot = function (x, z, radius, candId, excludeUid) {
    if (Math.hypot(x, z) + radius * 0.85 > this.territoryRadius) return false;
    if (Math.abs(x - riverCenterXAtZ(z)) < RIVER_HALF_WIDTH + radius * 1.08) return false;

    var row = URBAN_ROW_TYPES.has(candId);
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      if (b.uid === excludeUid) continue;
      var clearance = PASTORAL_TYPES.has(candId) || PASTORAL_TYPES.has(b.id) ? 0.55 : 0.24;
      var sum = b.radius + radius;
      var minDist = row && URBAN_ROW_TYPES.has(b.id) ? sum * 0.72 : sum + clearance;
      if (Math.hypot(x - b.x, z - b.z) < minDist) return false;
    }

    var reqFront = frontageRadius(candId, radius);
    for (var j = 0; j < this.roadTiles.length; j++) {
      if (roadDistance(x, z, this.roadTiles[j]) < reqFront) return false;
    }
    return true;
  };

  FoundationSimV6.prototype._autoRedevelopOnce = function (quiet) {
    if (this.buildings.length <= 3) {
      return { ok: false, reason: '재개발할 건물이 부족합니다.' };
    }

    var counts = {};
    for (var i = 0; i < this.buildings.length; i++) {
      var b0 = this.buildings[i];
      if (!b0.isLandmark) counts[b0.id] = (counts[b0.id] || 0) + 1;
    }

    var ESSENTIAL = { market: true, well: true, cottage: true, farm: true, lumber: true };
    var victims = [];
    for (var vi = 0; vi < this.buildings.length; vi++) {
      var b = this.buildings[vi];
      if (b.isLandmark || b.buildProgress < 1) continue;
      var vDef = GAME_DATA_V6.BUILDINGS[b.id];
      if (!vDef || vDef.riversideOnly) continue;
      if (ESSENTIAL[b.id] && (counts[b.id] || 0) <= 1) continue;

      var outdated = (b.builtEra || 1) < this.era;
      var redundant = (counts[b.id] || 0) >= 2;
      if (!outdated && !redundant) continue;

      var score = 0;
      if (outdated) score += 50 + (this.era - (b.builtEra || 1)) * 15;
      if ((b.level || 1) === 1) score += 20;
      else if (b.level === 2) score -= 8;
      else score -= 24;
      if (redundant) score += 22 + Math.min((counts[b.id] || 0) - 2, 4) * 6;
      if (Math.hypot(b.x, b.z) <= URBAN_CORE_RADIUS) score += 12;
      score += Math.random() * 5;
      victims.push({ b: b, def: vDef, score: score });
    }

    if (!victims.length) {
      return { ok: false, reason: '재개발 대상 건물이 없습니다.' };
    }
    victims.sort(function (a, b) { return b.score - a.score; });

    var era = this.era;
    var rawCandidates = this._autoBuildingCandidates();
    var rankedCandidates = rawCandidates.map(function (id, rank) {
      var def = GAME_DATA_V6.BUILDINGS[id];
      if (!def || def.riversideOnly || (def.unlockEra || 1) > era) return null;
      var cnt = counts[id] || 0;
      var tier = (def.unlockEra === era && cnt === 0) ? 0
        : (cnt === 0 ? 1 : (def.unlockEra === era ? 2 : 3));
      return { id: id, def: def, tier: tier, rank: rank };
    }).filter(Boolean).sort(function (a, b) {
      return a.tier - b.tier || a.rank - b.rank;
    });

    var chosenVictim = null;
    var chosenVictimDef = null;
    var chosenNewDef = null;

    // Search replacement tiers in priority order (0: unbuilt current-era, 1: unbuilt, 2: current-era, 3: other)
    // so outdated plots reliably renew into new current-era buildings whenever any valid plot fits.
    for (var tier = 0; tier <= 3 && !chosenNewDef; tier++) {
      var tierCands = rankedCandidates.filter(function (c) { return c.tier === tier; });
      if (!tierCands.length) continue;

      for (var vIdx = 0; vIdx < victims.length && !chosenNewDef; vIdx++) {
        var candVictim = victims[vIdx].b;
        var candVictimDef = victims[vIdx].def;
        var salvage = {};
        if (candVictimDef && candVictimDef.cost) {
          Object.keys(candVictimDef.cost).forEach(function (k) {
            var amt = Math.floor((candVictimDef.cost[k] || 0) * 0.5);
            if (amt > 0) salvage[k] = amt;
          });
        }

        for (var cIdx = 0; cIdx < tierCands.length; cIdx++) {
          var rep = tierCands[cIdx];
          if (rep.id === candVictim.id) continue;
          // Check affordability including the 50% salvage from demolishing candVictim (and reserve when autonomous)
          var cost = rep.def.cost || {};
          var reserve = (quiet && this.reserveProtection) ? this._getProtectedReserve() : {};
          var affordable = true;
          var checkKeys = Array.from(new Set(Object.keys(cost).concat(Object.keys(reserve))));
          for (var ki = 0; ki < checkKeys.length; ki++) {
            var rk = checkKeys[ki];
            if ((this.resources[rk] || 0) + (salvage[rk] || 0) - (cost[rk] || 0) < (reserve[rk] || 0)) {
              affordable = false;
              break;
            }
          }
          if (!affordable) continue;
          if (!this._canFitAtPlot(candVictim.x, candVictim.z, rep.def.radius, rep.id, candVictim.uid)) continue;

          chosenVictim = candVictim;
          chosenVictimDef = candVictimDef;
          chosenNewDef = rep.def;
          break;
        }
      }
    }

    if (!chosenVictim || !chosenNewDef) {
      return { ok: false, reason: '재개발 가능한 부지나 자원이 부족합니다.' };
    }

    var oldName = chosenVictimDef ? chosenVictimDef.eraNames[this.era] : chosenVictim.id;
    var plotX = chosenVictim.x;
    var plotZ = chosenVictim.z;
    var oldUid = chosenVictim.uid;
    var fallbackRotY = chosenVictim.rotY;

    var demoRes = this.demolishBuilding(oldUid, { quiet: true, skipNotify: true, skipBurst: true });
    if (!demoRes || !demoRes.ok) {
      return { ok: false, reason: demoRes ? demoRes.reason : '철거에 실패했습니다.' };
    }

    this._spend(chosenNewDef.cost);
    var road = this._nearestRoad(plotX, plotZ);
    var rotY = road
      ? (URBAN_ROW_TYPES.has(chosenNewDef.id)
        ? facingRoad(plotX, plotZ, road) + Math.sin(plotX + plotZ) * 0.035
        : roadAngle(road.x - plotX, road.z - plotZ))
      : (Number.isFinite(fallbackRotY) ? fallbackRotY : 0);

    var newBuilding = {
      uid: this._nextUid('b_' + chosenNewDef.id),
      id: chosenNewDef.id,
      isLandmark: false,
      x: plotX,
      z: plotZ,
      y: terrainHeightV4(plotX, plotZ),
      rotY: rotY,
      radius: chosenNewDef.radius,
      level: 1,
      buildProgress: 0,
      builtEra: this.era,
      _quietConstruction: !!quiet
    };

    this.buildings.push(newBuilding);
    this._buildingVersion += 1;
    this._structDirty = true;

    this._connectToRoadNetwork(newBuilding.x, newBuilding.z, newBuilding.rotY);
    this._pruneOrphanRoads(plotX, plotZ);
    this._ensureVillagersClearOf(newBuilding);
    this._syncVillagerPopulation();
    this._rerouteVillagers(oldUid);
    this._syncTradingShips();
    this._syncVehicles(true);

    // Dispatch a builder to the redevelopment site
    for (var bi = 0; bi < this.villagers.length; bi++) {
      if (this.villagers[bi].role === 'builder') {
        this.villagers[bi]._phase = 'building';
        this.villagers[bi].carrying = 'wood';
        this.villagers[bi]._pauseTimer = 0;
        this._setVillagerTargetBuilding(this.villagers[bi], newBuilding);
        break;
      }
    }

    var newName = chosenNewDef.eraNames[this.era];
    this._emit({ type: 'burst', x: plotX, z: plotZ, color: '#d6c7a1' });
    this._emit({ type: 'log', icon: '🏗️', text: '🏗️ 재개발: 기존 ' + oldName + ' 자리에 새 ' + newName + '을(를) 착공합니다.' });
    this._notify();

    return {
      ok: true,
      redeveloped: true,
      building: newBuilding,
      oldName: oldName,
      newName: newName,
      emoji: chosenNewDef.emoji,
      refund: demoRes.refund
    };
  };

  FoundationSimV6.prototype.triggerAutoBuildOnce = function (quiet) {
    if (this.autoBuildQueue.length) {
      var id = this.autoBuildQueue[0].id;
      var queuedLandmark = GAME_DATA_V6.LANDMARKS[id];
      // Regular auto-building and upgrades stay paused while the monument saves up.
      if (!queuedLandmark || !this._canAfford(queuedLandmark.cost)) {
        return { ok: false, reason: 'insufficient_resources', waiting: true };
      }
      var site = this._findOrganicSpot(id);
      if (site) {
        var result = this.placeLandmarkAt(site.x, site.z, id, quiet, site.rotY);
        if (result.ok) this._emit({
          type: 'toast', tone: 'success', text: '🏛️ 대역사 착공: ' + queuedLandmark.name + '!'
        });
        return result;
      }
      var spaceReason = '랜드마크 부지가 부족합니다.';
      if (!quiet) this._emit({ type: 'toast', text: spaceReason, tone: 'warn' });
      return { ok: false, reason: spaceReason };
    }

    if (this.autoBuild && this._autoExpandTerritory()) return { ok: true, expanded: true };

    if ((this.era >= 2 || this.buildings.length >= 24) && Math.random() < 0.22) {
      var redev = this._autoRedevelopOnce(quiet);
      if (redev && redev.ok) return redev;
    }

    var respectReserve = !!quiet && this.reserveProtection;
    var upgradable = this.autoBuild ? this._autoUpgradeCandidates(respectReserve) : [];
    var preferUpgrade = upgradable.length > 0 && Math.random() < 0.4;
    var upgraded;
    if (preferUpgrade) {
      upgraded = this.upgradeBuilding(upgradable[0].uid, true);
      if (upgraded.ok) return upgraded;
    }
    var built = this._autoConstructOnce(quiet, true);
    if (built.ok) return built;
    if (built.reason === '여유 공간이 부족합니다.') {
      var fallbackRedev = this._autoRedevelopOnce(quiet);
      if (fallbackRedev && fallbackRedev.ok) return fallbackRedev;
    }
    if (!preferUpgrade && upgradable.length) {
      upgraded = this.upgradeBuilding(upgradable[0].uid, true);
      if (upgraded.ok) return upgraded;
    }
    if (!quiet) {
      var warnHint = built.reason === '여유 공간이 부족합니다.'
        ? '현재 영토에 새 건물을 지을 여유 공간이 부족합니다. 영토를 확장해 보세요!'
        : '자율 건설에 필요한 자원이 아직 부족합니다.';
      this._emit({ type: 'toast', text: warnHint, tone: 'warn' });
    }
    return built;
  };

  // Completed, upgradeable, affordable buildings: lowest level first, homes and core shops favored.
  FoundationSimV6.prototype._autoUpgradeCandidates = function (respectReserve) {
    var self = this;
    var favored = ['cottage', 'cobbler_row', 'manor_house', 'trattoria_courtyard', 'haussmann_corner', 'baroque_townhouse', 'market', 'bakery', 'well', 'tavern', 'weaver', 'chapel'];
    return this.buildings.filter(function (b) {
      var def = !b.isLandmark && GAME_DATA_V6.BUILDINGS[b.id];
      if (!def || b.buildProgress < 1 || b.level >= def.maxLevel) return false;
      var cost = self.getBuildingUpgradeCost(b);
      return respectReserve ? self._canAffordWithReserve(cost) : self._canAfford(cost);
    }).map(function (b) {
      var rank = favored.indexOf(b.id);
      return { b: b, score: b.level * 20 + (rank < 0 ? 19 : rank) };
    }).sort(function (x, y) { return x.score - y.score; }).map(function (e) { return e.b; });
  };

  FoundationSimV6.prototype._autoConstructOnce = function (quiet, silentFail) {
    var buildingId = null;
    var spot = null;
    var hasAffordableType = false;
    var respectReserve = !!quiet && this.reserveProtection;
    var candidates = this._autoBuildingCandidates();
    for (var c = 0; c < candidates.length; c++) {
      var candidate = GAME_DATA_V6.BUILDINGS[candidates[c]];
      var canAfford = respectReserve ? this._canAffordWithReserve(candidate.cost) : this._canAfford(candidate.cost);
      if (!canAfford) continue;
      hasAffordableType = true;
      spot = this._findOrganicSpot(candidate.id);
      if (spot) {
        buildingId = candidate.id;
        break;
      }
    }
    if (!spot) {
      var reason = hasAffordableType ? '여유 공간이 부족합니다.' : '자원이 부족합니다.';
      if (!quiet && !silentFail) {
        var hint = hasAffordableType
          ? '현재 영토에 새 건물을 지을 여유 공간이 부족합니다. 영토를 확장해 보세요!'
          : '자율 건설에 필요한 자원이 아직 부족합니다.';
        this._emit({ type: 'toast', text: hint, tone: 'warn' });
      }
      return { ok: false, reason: reason };
    }

    var def = GAME_DATA_V6.BUILDINGS[buildingId];
    this._spend(def.cost);

    var building = {
      uid: this._nextUid('b_' + buildingId),
      id: buildingId,
      isLandmark: false,
      x: spot.x,
      z: spot.z,
      y: terrainHeightV4(spot.x, spot.z),
      rotY: spot.rotY,
      radius: def.radius,
      level: 1,
      buildProgress: 0.05,
      builtEra: this.era,
      _quietConstruction: !!quiet
    };
    this.buildings.push(building);
    this._buildingVersion += 1;
    this._structDirty = true;
    this._connectToRoadNetwork(building.x, building.z, building.rotY);
    this._ensureVillagersClearOf(building);
    if (def.riversideOnly) this._syncTradingShips();
    this._grantXp(def.xp, quiet);

    var eraName = (def.eraNames && def.eraNames[this.era]) || def.name || def.id;
    if (!this._suppressEmits) {
      this._lastAutoBuild = {
        uid: building.uid,
        id: building.id,
        name: eraName,
        costPaid: Object.assign({}, def.cost),
        placedAt: Date.now()
      };
    }
    if (!quiet) {
      this._emit({ type: 'burst', x: building.x, z: building.z, color: '#60a5fa' });
      this._emit({ type: 'float', x: building.x, z: building.z, text: def.emoji + ' ' + eraName + ' 착공', color: '#38bdf8' });
      this._emit({ type: 'toast', text: '🏗️ 주민들이 ' + eraName + ' 건설을 시작했습니다.', tone: 'success', undoUid: building.uid });
    } else {
      this._emit({ type: 'toast', text: '🏗️ 주민들이 ' + eraName + ' 건설을 시작했습니다.', tone: 'info', undoUid: building.uid });
    }
    this._emit({ type: 'log', icon: '🤖', text: '주민들이 스스로 "' + eraName + '" 부지를 정해 건설을 시작했습니다.' });

    // Send a builder immediately to the new site
    for (var i = 0; i < this.villagers.length; i++) {
      if (this.villagers[i].role === 'builder') {
        this.villagers[i]._phase = 'building';
        this.villagers[i].carrying = 'wood';
        this.villagers[i]._pauseTimer = 0;
        this._setVillagerTargetBuilding(this.villagers[i], building);
        break;
      }
    }

    this._notify();
    return { ok: true, building: building, undoUid: building.uid };
  };

  FoundationSimV6.prototype.undoAutoBuild = function (uid) {
    if (!this._lastAutoBuild || String(this._lastAutoBuild.uid) !== String(uid) ||
        Date.now() - this._lastAutoBuild.placedAt > 30000) {
      return { ok: false, reason: '취소할 수 없는 건설입니다.' };
    }
    var idx = -1;
    for (var i = 0; i < this.buildings.length; i++) {
      if (this.buildings[i].uid === this._lastAutoBuild.uid) {
        idx = i;
        break;
      }
    }
    if (idx < 0) {
      this._lastAutoBuild = null;
      return { ok: false, reason: '취소할 수 없는 건설입니다.' };
    }
    var removed = this.buildings[idx];
    var refunded = {};
    var costPaid = this._lastAutoBuild.costPaid || {};
    Object.keys(costPaid).forEach(function (k) {
      var amt = Number(costPaid[k]) || 0;
      if (amt > 0) {
        refunded[k] = amt;
        this.resources[k] = (this.resources[k] || 0) + amt;
      }
    }, this);
    this.buildings.splice(idx, 1);
    this._lastAutoBuild = null;
    this._buildingVersion += 1;
    this._structDirty = true;
    this._pruneOrphanRoads(removed.x, removed.z);
    this._syncVillagerPopulation();
    this._rerouteVillagers(removed.uid);
    this._syncTradingShips();
    this._syncVehicles(true);
    this._emit({ type: 'toast', text: '↩️ 자동 건설을 취소하고 자원을 전액 환불했습니다.', tone: 'info' });
    this._emit({ type: 'log', icon: '↩️', text: '자동 건설을 취소하고 자원을 전액 환불했습니다.' });
    this._notify();
    return { ok: true, refunded: refunded };
  };

  FoundationSimV6.prototype.previewNextAutoBuild = function () {
    // 1. Queued landmark has top priority
    if (this.autoBuildQueue.length > 0) {
      var lmId = this.autoBuildQueue[0].id;
      var lmDef = GAME_DATA_V6.LANDMARKS[lmId];
      if (lmDef) {
        return {
          ok: true,
          action: 'landmark',
          label: lmDef.name + ' 착공',
          buildingId: lmId,
          cost: Object.assign({}, lmDef.cost),
          affordable: this._canAfford(lmDef.cost)
        };
      }
    }

    // 2. Queued or immediately affordable territory expansion
    var tiers = GAME_DATA_V6.TERRITORY_TIERS;
    if (this.territoryStage < tiers.length) {
      var nextTier = tiers[this.territoryStage];
      var canExpand = !!(nextTier && this._canAfford(nextTier.cost));
      if (this.territoryExpandQueued || (this.autoBuild && !this.reserveProtection && canExpand)) {
        return {
          ok: true,
          action: 'expand',
          label: nextTier.name + ' 영토 확장',
          buildingId: null,
          cost: Object.assign({}, nextTier.cost),
          affordable: canExpand
        };
      }
    }

    // 3. Top affordable new building candidate that has an open organic spot
    var candidates = this._autoBuildingCandidates();
    var firstFitting = null;
    for (var c = 0; c < candidates.length; c++) {
      var candId = candidates[c];
      var cDef = GAME_DATA_V6.BUILDINGS[candId];
      if (!cDef) continue;
      var canAffordCand = this.reserveProtection ? this._canAffordWithReserve(cDef.cost) : this._canAfford(cDef.cost);
      if (canAffordCand && this._findOrganicSpot(candId)) {
        var cName = (cDef.eraNames && cDef.eraNames[this.era]) || cDef.id;
        return {
          ok: true,
          action: 'build',
          label: cName + ' 건설',
          buildingId: cDef.id,
          cost: Object.assign({}, cDef.cost),
          affordable: true
        };
      }
      if (!firstFitting && this._findOrganicSpot(candId)) {
        firstFitting = cDef;
      }
    }

    // 4. Affordable upgrade candidate if no new building fits/is affordable
    var upgradable = this._autoUpgradeCandidates(this.reserveProtection);
    if (upgradable.length > 0) {
      var uTarget = upgradable[0];
      var uDef = GAME_DATA_V6.BUILDINGS[uTarget.id];
      var uName = (uDef && uDef.eraNames && uDef.eraNames[this.era]) || uTarget.id;
      return {
        ok: true,
        action: 'upgrade',
        label: uName + ' Lv.' + (uTarget.level + 1) + ' 증축',
        buildingId: uTarget.id,
        cost: this.getBuildingUpgradeCost(uTarget),
        affordable: true
      };
    }

    // 5. Next planned build/upgrade saving target (not yet affordable)
    if (firstFitting) {
      var fName = (firstFitting.eraNames && firstFitting.eraNames[this.era]) || firstFitting.id;
      return {
        ok: true,
        action: 'build',
        label: fName + ' 건설',
        buildingId: firstFitting.id,
        cost: Object.assign({}, firstFitting.cost),
        affordable: false
      };
    }

    for (var bi = 0; bi < this.buildings.length; bi++) {
      var b = this.buildings[bi];
      var bDef = !b.isLandmark && GAME_DATA_V6.BUILDINGS[b.id];
      if (bDef && b.buildProgress >= 1 && b.level < bDef.maxLevel) {
        var bName = (bDef.eraNames && bDef.eraNames[this.era]) || b.id;
        return {
          ok: true,
          action: 'upgrade',
          label: bName + ' Lv.' + (b.level + 1) + ' 증축',
          buildingId: b.id,
          cost: this.getBuildingUpgradeCost(b),
          affordable: false
        };
      }
    }

    return { ok: true, action: 'none', label: '건설 가능한 부지 없음', buildingId: null, cost: null, affordable: false };
  };

  FoundationSimV6.prototype.buildAt = function (x, z, buildingId) {
    var def = GAME_DATA_V6.BUILDINGS[buildingId];
    if (!def) {
      return { ok: false, reason: '알 수 없는 건물입니다.' };
    }

    var unlockEra = def.unlockEra || 1;
    if (this.era < unlockEra) {
      var unlockHint = unlockEra === 2
        ? '🏛️ 2시대(르네상스)에 해금되는 건물입니다!'
        : '🎩 3시대(19세기 근대 유럽)에 해금되는 건물입니다!';
      this._emit({ type: 'toast', text: unlockHint, tone: 'warn' });
      return false;
    }

    var rawX = Number(x);
    var rawZ = Number(z);
    var px = Number(rawX.toFixed(2));
    var pz = Number(rawZ.toFixed(2));
    if (!Number.isFinite(px) || !Number.isFinite(pz)) {
      return { ok: false, reason: '잘못된 위치입니다.' };
    }

    var bank = null;
    var valid;
    if (def.riversideOnly) {
      var distanceFromRiver = rawX - riverCenterXAtZ(rawZ);
      if (Math.abs(distanceFromRiver) > HARBOR_BANK_OFFSET + 2.15 || Math.abs(rawZ) > SHIP_RIVER_END) {
        valid = { ok: false, reason: '이 건물은 배가 다니는 강변 가까이에만 건설할 수 있습니다.' };
      } else {
        bank = harborSpot(pz, distanceFromRiver > 0 ? 1 : -1);
        px = bank.x;
        // Ports can use either bank along the navigable river.
        valid = this._isValidPlacement(px, pz, def.radius, Infinity, buildingId);
      }
    } else {
      valid = this._isValidPlacement(px, pz, def.radius, this.territoryRadius, buildingId);
    }
    if (!valid.ok) {
      this._emit({ type: 'toast', text: valid.reason, tone: 'warn' });
      return valid;
    }

    if (!this._canAfford(def.cost)) {
      var msg = '건설 자원이 부족합니다.';
      this._emit({ type: 'toast', text: msg, tone: 'warn' });
      return { ok: false, reason: msg };
    }

    this._spend(def.cost);
    var road = this._nearestRoad(px, pz);
    var rotY = bank ? bank.rotY : (road
      ? (URBAN_ROW_TYPES.has(buildingId) ? facingRoad(px, pz, road) + Math.sin(px + pz) * 0.035 : roadAngle(road.x - px, road.z - pz))
      : 0);
    var building = {
      uid: this._nextUid('b_' + buildingId),
      id: buildingId,
      isLandmark: false,
      x: px,
      z: pz,
      y: terrainHeightV4(px, pz),
      rotY: rotY,
      radius: def.radius,
      level: 1,
      buildProgress: 0.05,
      builtEra: this.era
    };
    this.buildings.push(building);
    this._buildingVersion += 1;
    this._structDirty = true;
    this._connectToRoadNetwork(building.x, building.z, building.rotY);
    this._ensureVillagersClearOf(building);
    if (def.riversideOnly) this._syncTradingShips();
    this._grantXp(def.xp);

    var eraName = def.eraNames[this.era];
    this._emit({ type: 'burst', x: building.x, z: building.z, color: '#34d399' });
    this._emit({ type: 'float', x: building.x, z: building.z, text: def.emoji + ' ' + eraName + ' 착공!', color: '#10b981' });
    this._emit({ type: 'log', icon: def.emoji, text: '초원 위에 "' + eraName + '" 건설을 시작했습니다.' });
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this._emit({ type: 'toast', text: '🎉 영지 운영 기초 완료! 이제 할 일과 함께 영지를 키워보세요.', tone: 'success' });
    }
    this._notify();

    return { ok: true, building: building };
  };

  FoundationSimV6.prototype.getBuildingUpgradeCost = function (target) {
    var def = GAME_DATA_V6.BUILDINGS[target.id];
    var mult = Math.pow(def.upgradeCostMult, target.level);
    var upgCost = {};
    Object.keys(def.cost).forEach(function (key) { upgCost[key] = Math.round(def.cost[key] * mult); });
    var special = def.unlockEra === 1 ? { cloth: 15 } :
      def.unlockEra === 2 ? { craft: 18 } :
      (def.category === 'mill' || def.category === 'craft') ? { steel: 20 } : { culture: 20 };
    Object.keys(special).forEach(function (key) { upgCost[key] = Math.max(upgCost[key] || 0, special[key]); });
    return upgCost;
  };

  FoundationSimV6.prototype.upgradeBuilding = function (buildingUid, quiet) {
    var target = null;
    for (var i = 0; i < this.buildings.length; i++) {
      if (this.buildings[i].uid === buildingUid) {
        target = this.buildings[i];
        break;
      }
    }
    if (!target) {
      return { ok: false, reason: '건물을 찾을 수 없습니다.' };
    }
    if (target.isLandmark) {
      this._emit({ type: 'toast', text: '기념물은 오른쪽 [목표] 탭의 프로젝트 단계를 완료해 발전시킬 수 있습니다.', tone: 'info' });
      return { ok: false, reason: '기념물은 목표 프로젝트로 성장합니다.' };
    }

    var def = GAME_DATA_V6.BUILDINGS[target.id];
    if (target.level >= def.maxLevel) {
      if (!quiet) this._emit({ type: 'toast', text: '이미 최고 레벨(Lv.' + def.maxLevel + ')입니다.', tone: 'info' });
      return { ok: false, reason: '이미 최고 레벨입니다.' };
    }

    var upgCost = this.getBuildingUpgradeCost(target);

    if (!this._canAfford(upgCost)) {
      if (!quiet) this._emit({ type: 'toast', text: '업그레이드 자원이 부족합니다.', tone: 'warn' });
      return { ok: false, reason: '업그레이드 자원이 부족합니다.' };
    }

    this._spend(upgCost);
    target.level += 1;
    target.buildProgress = 0.2;
    target._quietConstruction = false;
    this._buildingVersion += 1;
    this._structDirty = true;
    this._refreshVillagerHomes();
    this._grantXp(Math.round(def.xp * 1.2));

    var eraName = def.eraNames[this.era];
    this._emit({ type: 'burst', x: target.x, z: target.z, color: quiet ? '#fde68a' : '#fbbf24' });
    if (!quiet) this._emit({ type: 'float', x: target.x, z: target.z, text: '⬆️ ' + eraName + ' Lv.' + target.level, color: '#f59e0b' });
    this._emit({ type: 'log', icon: '⬆️', text: eraName + '을(를) Lv.' + target.level + '(으)로 증축합니다.' });
    this._notify();

    return { ok: true, building: target, upgraded: true };
  };

  FoundationSimV6.prototype.toggleTodo = function (id) {
    this._rolloverHabits();
    var todo = null;
    for (var i = 0; i < this.todos.length; i++) {
      if (this.todos[i].id === id) {
        todo = this.todos[i];
        break;
      }
    }
    if (!todo) return { ok: false };

    // Rows saved before rewardClaimed existed: a done row was already paid out.
    if (todo.done) todo.rewardClaimed = true;
    todo.done = !todo.done;
    var earned = null;
    if (todo.done && !todo.rewardClaimed) {
      todo.rewardClaimed = true;
      todo.completedDate = todayStr();
      todo.repeatCount = (Number(todo.repeatCount) || 0) + 1;
      this.completedTaskCount += 1;
      var mins = todoMinutes(todo);
      var baseReward = GAME_DATA_V6.computeTodoReward(mins, todo.dueDate || '', todo.createdDate);
      this.stats.todosCompleted += 1;
      if (mins <= 30) this.stats.quickTodosCompleted += 1;
      if (mins >= 60) this.stats.deepTodosCompleted += 1;
      if (todo.dueDate && baseReward.isOnTime) this.stats.onTimeTodosCompleted += 1;
      this._recordActiveToday();
      var bonus = this.streakBonus;
      var festMult = this._festivalMult();
      var gold = Math.round(baseReward.gold * bonus) * festMult;
      var wood = Math.round(baseReward.wood * bonus) * festMult;
      var stone = Math.round(baseReward.stone * bonus) * festMult;
      var specialty = Math.round(baseReward.specialty * bonus) * festMult;
      var xp = Math.round(baseReward.xp * (1 + 0.20 * this.upgrades.vitality_guild)) * festMult;
      this.resources.gold += gold;
      this.resources.wood += wood;
      this.resources.stone += stone;
      if (specialty > 0) this.resources[randomItem(TODO_BONUSES[this.era])] += specialty;
      this._grantXp(xp);

      var earnedBonus = baseReward.dateMult > 1;
      var summary = '+' + gold + 'G 🪵' + wood + ' 🪨' + stone + ' ✨' + xp + 'XP';
      earned = {
        gold: gold, wood: wood, stone: stone, xp: xp, specialty: specialty,
        dateMult: baseReward.dateMult, bonusLabel: baseReward.bonusLabel,
        festivalActive: festMult > 1, festMult: festMult
      };
      this._emit({ type: 'burst', x: 0, z: 0, color: '#fbbf24' });
      this._emit({ type: 'float', x: 0, z: 0, text: '✅ ' + summary, color: '#f59e0b' });
      this._emit({ type: 'log', icon: '✅', text: '할 일 "' + todo.title + '" 완료! (+' + gold + 'G' +
        (earnedBonus ? ', ' + baseReward.bonusLabel : '') + ')' });
      this._emit({ type: 'toast', text: '할 일 완료! 🪙+' + gold + ' 🪵+' + wood + ' 🪨+' + stone + ' ✨+' + xp + 'XP' +
        (earnedBonus ? ' · 기한 달성 보너스! (' + baseReward.bonusLabel + ')' : ''), tone: 'success' });
    }
    if (todo.done && this.tutorialStep < 2) {
      this.tutorialStep = 2;
    }
    this._notify();
    return { ok: true, todo: todo, reward: earned };
  };

  FoundationSimV6.prototype.previewTodoReward = function (durationMinutes, dueDate, createdAt) {
    var base = GAME_DATA_V6.computeTodoReward(durationMinutes, dueDate, createdAt);
    var festMult = this._festivalMult();
    return Object.assign({}, base, {
      gold: Math.round(base.gold * festMult),
      wood: Math.round(base.wood * festMult),
      stone: Math.round(base.stone * festMult),
      xp: Math.round(base.xp * festMult),
      specialty: Math.round(base.specialty * festMult),
      baseGold: base.gold,
      baseWood: base.wood,
      baseStone: base.stone,
      baseXp: base.xp,
      baseSpecialty: base.specialty,
      festivalActive: festMult > 1,
      festMult: festMult
    });
  };

  FoundationSimV6.prototype.addTodo = function (title, optionsOrDifficulty) {
    var cleanTitle = String(title || '').trim();
    if (!cleanTitle) return null;
    var opts = optionsOrDifficulty && typeof optionsOrDifficulty === 'object' ? optionsOrDifficulty : {};
    var legacy = typeof optionsOrDifficulty === 'string' ? optionsOrDifficulty : opts.difficulty;
    var minutes = Number(opts.durationMinutes);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      minutes = typeof legacy === 'string' && Object.hasOwn(LEGACY_DIFFICULTY_MINUTES, legacy)
        ? LEGACY_DIFFICULTY_MINUTES[legacy] : LEGACY_DIFFICULTY_MINUTES.medium;
    }
    minutes = Math.round(clamp(minutes, 5, 480));
    var repeatType = TODO_REPEAT_TYPES.indexOf(opts.repeatType) >= 0 ? opts.repeatType : 'once';
    var repeatDays = [];
    if (repeatType === 'weekly') {
      var daySet = new Set();
      if (Array.isArray(opts.repeatDays)) {
        opts.repeatDays.forEach(function (d) {
          var n = Number(d);
          if (Number.isInteger(n) && n >= 0 && n <= 6) daySet.add(n);
        });
      }
      repeatDays = Array.from(daySet).sort(function (a, b) { return a - b; });
      if (repeatDays.length === 0) {
        repeatDays = [new Date().getDay()];
      } else if (repeatDays.length === 7) {
        repeatType = 'daily';
        repeatDays = [];
      }
    }
    var dueDate = repeatType === 'once' ? cleanProductivityText(opts.dueDate) : '';
    var item = {
      id: this._nextUid('todo'),
      title: cleanTitle,
      durationMinutes: minutes,
      dueDate: repeatType === 'once' && validCalendarDate(dueDate) ? dueDate : '',
      createdDate: todayStr(),
      done: false,
      rewardClaimed: false,
      difficulty: difficultyForMinutes(minutes),
      repeatType: repeatType,
      repeatDays: repeatDays,
      completedDate: '',
      repeatCount: 0
    };
    this.todos.unshift(item);
    if (this.tutorialStep === 0) this.tutorialStep = 1;
    this._recordActiveToday();
    this._notify();
    return item;
  };

  FoundationSimV6.prototype._newCustomProjectStep = function (title) {
    return { id: this._nextUid('custom_step'), title: title, done: false };
  };

  FoundationSimV6.prototype._newCustomProject = function (title, dueDate, stepTitles, now) {
    return {
      id: this._nextUid('custom_project'),
      title: title,
      dueDate: dueDate,
      completed: false,
      rewardClaimed: false,
      createdAt: now.toISOString(),
      steps: stepTitles.map(title => this._newCustomProjectStep(title))
    };
  };

  FoundationSimV6.prototype._starterCustomProjects = function (now) {
    var project = this._newCustomProject('나만의 목표 프로젝트 (예: 책 한 권 끝내기)', localDateAfter(now, 14), [
      '읽을 책을 고르고 2주 독서 계획 세우기',
      '책의 절반까지 읽고 기억할 내용 메모하기',
      '끝까지 읽고 한 문단으로 감상 정리하기'
    ], now);
    project.steps[0].done = true;
    project.steps[0].rewardClaimed = true;
    return [project];
  };

  FoundationSimV6.prototype.addCustomProject = function (title, dueDate, stepTitlesArray) {
    var cleanTitle = cleanProductivityText(title);
    var cleanDueDate = cleanProductivityText(dueDate);
    if (!cleanTitle || (cleanDueDate && !validCalendarDate(cleanDueDate))) return null;

    var stepTitles = Array.isArray(stepTitlesArray) ? stepTitlesArray.map(cleanProductivityText).filter(Boolean) : [];
    var project = this._newCustomProject(cleanTitle, cleanDueDate,
      stepTitles.length ? stepTitles : DEFAULT_PROJECT_STEPS, new Date());
    this.customProjects.unshift(project);
    this._recordActiveToday();
    this._notify();
    return project;
  };

  FoundationSimV6.prototype.addCustomProjectStep = function (projectId, stepTitle) {
    var project = this.customProjects.find(project => project.id === projectId);
    var cleanTitle = cleanProductivityText(stepTitle);
    if (!project || !cleanTitle) return null;

    var step = this._newCustomProjectStep(cleanTitle);
    project.steps.push(step);
    project.completed = false;
    this._notify();
    return step;
  };

  FoundationSimV6.prototype.toggleCustomProjectStep = function (projectId, stepId) {
    var project = this.customProjects.find(project => project.id === projectId);
    var step = project && project.steps.find(step => step.id === stepId);
    if (!step) return { ok: false };

    // Preserve rewards for previously completed rows even if a save omitted the flag.
    if (project.completed) project.rewardClaimed = true;
    if (step.done) step.rewardClaimed = true;
    step.done = !step.done;
    project.completed = project.steps.every(step => step.done);

    var milestoneXp = 0;
    var milestoneGold = 0;
    if (step.done && !step.rewardClaimed) {
      this._rolloverHabits();
      var bonus = this.streakBonus;
      var stepFest = this._festivalMult();
      step.rewardClaimed = true;
      milestoneGold = Math.round(70 * bonus) * stepFest;
      var milestoneWood = Math.round(20 * bonus) * stepFest;
      var milestoneStone = Math.round(14 * bonus) * stepFest;
      var milestoneSpec = Math.round(6 * bonus) * stepFest;
      milestoneXp = Math.round(32 * bonus) * stepFest;
      this.resources.gold += milestoneGold;
      this.resources.wood += milestoneWood;
      this.resources.stone += milestoneStone;
      this.resources[randomItem(TODO_BONUSES[this.era])] += milestoneSpec;
    }

    if (project.completed && !project.rewardClaimed) {
      project.rewardClaimed = true;
      var charter = 1 + 0.25 * this.upgrades.guild_charter;
      var fest = this._festivalMult();
      var grandGold = Math.round((650 + 40 * project.steps.length) * charter) * fest;
      var grandWood = Math.round(120 * charter) * fest;
      var grandStone = Math.round(95 * charter) * fest;
      this.resources.gold += grandGold;
      this.resources.wood += grandWood;
      this.resources.stone += grandStone;
      for (var resource of GAME_DATA_V6.RESOURCES) {
        if (!resource.core && resource.unlockEra <= this.era) this.resources[resource.id] += Math.round(15 * charter) * fest;
      }
      this.completedTaskCount += 2;
      this.stats.longProjectsCompleted += 1;
      this._recordActiveToday();
      this._grantXp(milestoneXp + Math.round(170 * charter) * fest);

      var celebration = '🏆 장기 프로젝트 완수! 대보상 +' + grandGold + 'G 🪵+' + grandWood + ' 🪨+' + grandStone;
      this._emit({ type: 'burst', x: 0, z: 0, color: '#fbbf24' });
      this._emit({ type: 'float', x: 0, z: 0, text: celebration, color: '#f59e0b' });
      this._emit({ type: 'toast', text: celebration, tone: 'success' });
    } else if (milestoneXp) {
      this._grantXp(milestoneXp);
      this._emit({ type: 'float', x: 0, z: 0, text: '🎯 프로젝트 단계 완료! +' + milestoneGold + 'G', color: '#8b5cf6' });
    }

    this._notify();
    return { ok: true, project: project, step: step };
  };

  FoundationSimV6.prototype.completeCustomProjectStep = FoundationSimV6.prototype.toggleCustomProjectStep;

  FoundationSimV6.prototype.deleteCustomProject = function (projectId) {
    var index = this.customProjects.findIndex(project => project.id === projectId);
    if (index < 0) return { ok: false };
    this.customProjects.splice(index, 1);
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype._newEvent = function (title, date, time, category, memo) {
    return {
      id: this._nextUid('event'), title: title, date: date, time: time,
      category: category, memo: memo, done: false, rewardClaimed: false
    };
  };

  FoundationSimV6.prototype._starterEvents = function (now) {
    return [
      this._newEvent('오늘 저녁 꼭 챙길 일정 (예시)', localDateStr(now), '19:00', 'life', ''),
      this._newEvent('이번 주 약속·이벤트 (예시)', localDateAfter(now, 3), '', 'event', '')
    ];
  };

  FoundationSimV6.prototype.addEvent = function (details) {
    if (!details) return null;
    var title = cleanProductivityText(details.title);
    var date = cleanProductivityText(details.date);
    var time = cleanProductivityText(details.time);
    if (!title || !validCalendarDate(date) || !validEventTime(time)) return null;

    var category = EVENT_CATEGORIES.includes(details.category) ? details.category : 'event';
    var event = this._newEvent(title, date, time, category, cleanProductivityText(details.memo));
    this.events.unshift(event);
    this._recordActiveToday();
    this._notify();
    return event;
  };

  FoundationSimV6.prototype.previewEventReward = function (category, dateStr) {
    var base = GAME_DATA_V6.computeEventReward(category, dateStr, this.era);
    var festMult = this._festivalMult();
    return Object.assign({}, base, {
      gold: Math.round(base.gold * festMult),
      wood: Math.round(base.wood * festMult),
      stone: Math.round(base.stone * festMult),
      food: Math.round(base.food * festMult),
      xp: Math.round(base.xp * festMult),
      specialtyQty: Math.round(base.specialtyQty * festMult),
      specialtyBundle: Math.round(base.specialtyBundle * festMult),
      festivalActive: festMult > 1,
      festMult: festMult
    });
  };

  FoundationSimV6.prototype.toggleEventDone = function (eventId) {
    var event = this.events.find(event => event.id === eventId);
    if (!event) return { ok: false };

    if (event.done) event.rewardClaimed = true;
    event.done = !event.done;
    var rewardResult = null;
    if (event.done && !event.rewardClaimed) {
      event.rewardClaimed = true;
      this._rolloverHabits();
      this.completedTaskCount += 1;
      this.stats.eventsCompleted += 1;
      this._recordActiveToday();

      var r = GAME_DATA_V6.computeEventReward(event.category, event.date, this.era);
      var festMult = this._festivalMult();
      var xp = Math.round(r.xp * (1 + 0.20 * (this.upgrades.vitality_guild || 0))) * festMult;
      var gold = r.gold * festMult;
      var wood = r.wood * festMult;
      var stone = r.stone * festMult;
      var food = r.food * festMult;
      var specialtyQty = r.specialtyQty * festMult;
      var specialtyBundle = r.specialtyBundle * festMult;

      this.resources.gold += gold;
      this.resources.wood += wood;
      this.resources.stone += stone;
      if (food > 0) this.resources.food += food;

      var specialNotes = [];
      if (r.festivalMinutes > 0) {
        this.festivalEndsAt = Math.max(Date.now(), this.festivalEndsAt) + r.festivalMinutes * 60 * 1000;
        specialNotes.push('🎊 축제 +' + r.festivalMinutes + '분');
      }
      if (specialtyQty > 0) {
        var specKey = randomItem(TODO_BONUSES[this.era]);
        this.resources[specKey] = (this.resources[specKey] || 0) + specialtyQty;
        var specInfo = resourceInfo(specKey);
        specialNotes.push((specInfo ? specInfo.icon + ' ' + specInfo.name : specKey) + ' +' + specialtyQty);
      }
      if (r.grantFocusBoost) {
        if (!this.focusBoostReady) {
          this.focusBoostReady = true;
          specialNotes.push('⏳ 집중 2.5배권 획득');
        } else {
          var fbGold = 90 * festMult;
          var fbSpec = 6 * festMult;
          this.resources.gold += fbGold;
          gold += fbGold;
          var fbSpecKey = randomItem(TODO_BONUSES[this.era]);
          this.resources[fbSpecKey] = (this.resources[fbSpecKey] || 0) + fbSpec;
          var fbSpecInfo = resourceInfo(fbSpecKey);
          specialNotes.push('🪙+' + fbGold + 'G · ' + (fbSpecInfo ? fbSpecInfo.icon + ' ' + fbSpecInfo.name : fbSpecKey) + ' +' + fbSpec + ' (집중권 대체)');
        }
      }
      if (r.grantShield > 0) {
        var maxShield = GAME_DATA_V6.BOOSTERS.streak_shield.maxOwned;
        if (this.streakShields < maxShield) {
          this.streakShields = Math.min(maxShield, this.streakShields + r.grantShield);
          specialNotes.push('🛡️ 습관 방패 +' + r.grantShield);
        } else {
          var shGold = 100 * festMult;
          var shFood = 30 * festMult;
          this.resources.gold += shGold;
          this.resources.food += shFood;
          gold += shGold;
          food += shFood;
          specialNotes.push('🪙+' + shGold + 'G · 🌾+' + shFood + ' (방패 최대 대체)');
        }
      }
      if (specialtyBundle > 0) {
        for (var ri = 0; ri < GAME_DATA_V6.RESOURCES.length; ri++) {
          var resDef = GAME_DATA_V6.RESOURCES[ri];
          if (!resDef.core && resDef.unlockEra <= this.era) {
            this.resources[resDef.id] = (this.resources[resDef.id] || 0) + specialtyBundle;
          }
        }
        specialNotes.push('🎁 해금 특산자원 각 +' + specialtyBundle);
      }

      this._grantXp(xp);

      rewardResult = Object.assign({}, r, {
        gold: gold,
        wood: wood,
        stone: stone,
        food: food,
        xp: xp,
        specialtyQty: specialtyQty,
        specialtyBundle: specialtyBundle,
        festivalActive: festMult > 1,
        festMult: festMult,
        specialNotes: specialNotes
      });

      var onTimeTag = r.isOnTime ? ' · ' + r.onTimeLabel : '';
      var specialText = specialNotes.length ? ' · ' + specialNotes.join(' / ') : '';
      this._emit({ type: 'burst', x: 0, z: 0, color: '#0ea5e9' });
      this._emit({ type: 'float', x: 0, z: 0, text: '📅 일정 완료! +' + gold + 'G ✨+' + xp + 'XP', color: '#0ea5e9' });
      this._emit({ type: 'log', icon: '📅', text: '일정 "' + event.title + '" 완료! (+' + gold + 'G' + onTimeTag + specialText + ')' });
      this._emit({
        type: 'toast',
        text: '📅 일정 완료! 🪙+' + gold + ' 🪵+' + wood + ' 🪨+' + stone +
          (food > 0 ? ' 🌾+' + food : '') + ' ✨+' + xp + 'XP' + specialText + onTimeTag,
        tone: 'success'
      });
    }

    this._notify();
    return { ok: true, event: event, reward: rewardResult };
  };

  FoundationSimV6.prototype.completeEvent = FoundationSimV6.prototype.toggleEventDone;

  FoundationSimV6.prototype.deleteEvent = function (eventId) {
    var index = this.events.findIndex(event => event.id === eventId);
    if (index < 0) return { ok: false };
    this.events.splice(index, 1);
    this._notify();
    return { ok: true };
  };

  var HABIT_ICONS = ['💧', '🌿', '📖', '🔥', '🌞', '🏃', '🧘', '✍️'];

  FoundationSimV6.prototype.addHabit = function (title, icon) {
    var cleanTitle = cleanProductivityText(title);
    if (!cleanTitle) return null;
    var habit = {
      id: this._nextUid('habit'),
      title: cleanTitle,
      icon: typeof icon === 'string' && icon.trim() ? icon.trim() : HABIT_ICONS[this.habits.length % HABIT_ICONS.length],
      streak: 0,
      doneToday: false
    };
    this.habits.push(habit);
    this._recordActiveToday();
    this._recalcStreakBonus();
    this._notify();
    return habit;
  };

  FoundationSimV6.prototype.deleteHabit = function (id) {
    var index = this.habits.findIndex(habit => habit.id === id);
    if (index < 0) return { ok: false };
    this.habits.splice(index, 1);
    this._recalcStreakBonus();
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype.deleteTodo = function (id) {
    var index = this.todos.findIndex(todo => todo.id === id);
    if (index < 0) return { ok: false };
    this.todos.splice(index, 1);
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype.completeOnboarding = function (villageName) {
    if (villageName !== undefined && villageName !== null && String(villageName).trim()) {
      var cleanName = cleanVillageName(String(villageName));
      if (!cleanName) return { ok: false, error: '영지 이름은 1자 이상 24자 이하여야 합니다.' };
      this.villageName = cleanName;
    }
    this.onboardingCompleted = true;
    this._notify();
    this.saveToStorage();
    return { ok: true, villageName: this.villageName, onboardingCompleted: true };
  };

  FoundationSimV6.prototype.advanceTutorialStep = function (step) {
    var target = Math.max(this.tutorialStep, Math.min(3, Math.max(0, Math.floor(Number(step) || 0))));
    this.tutorialStep = target;
    this._notify();
    this.saveToStorage();
    return { ok: true, tutorialStep: this.tutorialStep };
  };

  FoundationSimV6.prototype.skipTutorial = function () {
    this.tutorialStep = 3;
    this._notify();
    this.saveToStorage();
    return { ok: true, tutorialStep: this.tutorialStep };
  };

  FoundationSimV6.prototype.toggleHabit = function (id) {
    var habit = null;
    for (var i = 0; i < this.habits.length; i++) {
      if (this.habits[i].id === id) {
        habit = this.habits[i];
        break;
      }
    }
    if (!habit) return { ok: false };

    this._rolloverHabits();
    habit.doneToday = !habit.doneToday;
    var habitReward = null;
    if (habit.doneToday) {
      this.completedTaskCount += 1;
      habit.streak += 1;
      this.stats.habitChecks += 1;
      this.stats.maxHabitStreak = Math.max(this.stats.maxHabitStreak, habit.streak);
      this._recordActiveToday();
      this._recalcStreakBonus();
      var habitFest = this._festivalMult();
      var gold = Math.round(55 * this.streakBonus) * habitFest;
      var wood = 12 * habitFest;
      var stone = 8 * habitFest;
      var specialty = Math.round(5 * this.streakBonus) * habitFest;
      var xp = Math.round(22 * (1 + 0.20 * this.upgrades.vitality_guild)) * habitFest;
      this.resources.gold += gold;
      this.resources.wood += wood;
      this.resources.stone += stone;
      this.resources[HABIT_BONUSES[this.era]] += specialty;
      this._grantXp(xp);
      habitReward = { gold: gold, wood: wood, stone: stone, specialty: specialty, xp: xp, festivalActive: habitFest > 1, festMult: habitFest };

      this._emit({ type: 'burst', x: -2.7, z: 1.6, color: '#34d399' });
      this._emit({ type: 'float', x: -2.7, z: 1.6, text: '🔥 습관 ' + habit.streak + '일 연속!', color: '#10b981' });
      this._emit({ type: 'log', icon: habit.icon || '🔥', text: '습관 "' + habit.title + '" 달성! (활기 x' + this.streakBonus + ')' });
      this._emit({ type: 'toast', text: '🔥 ' + habit.title + ' 달성! 마을 활기 x' + this.streakBonus, tone: 'success' });
    } else {
      habit.streak = Math.max(0, habit.streak - 1);
      this._recalcStreakBonus();
    }

    this._notify();
    return { ok: true, habit: habit, reward: habitReward };
  };

  FoundationSimV6.prototype.setFocusActive = function (bool) {
    this.focusActive = !!bool;
    this._notify();
    return this.focusActive;
  };

  FoundationSimV6.prototype.completeFocus = function (presetId) {
    var preset = GAME_DATA_V6.FOCUS_PRESETS[presetId] || GAME_DATA_V6.FOCUS_PRESETS.pomodoro;
    this.focusActive = false;
    if (preset.isDemo) {
      var demoReward = { gold: 0, wood: 0, stone: 0, xp: 0 };
      this.focusHistory.unshift({
        id: this._nextUid('focus'),
        presetId: preset.id,
        label: preset.label,
        minutes: 0,
        isDemo: true,
        gold: 0,
        wood: 0,
        stone: 0,
        xp: 0,
        completedAt: new Date().toISOString()
      });
      if (this.focusHistory.length > 20) this.focusHistory.length = 20;
      this._emit({ type: 'toast', text: '⏱️ 10초 집중 체험 완료! 실제 보상은 15분 이상 집중에서 지급됩니다.', tone: 'info' });
      this._notify();
      return { ok: true, isDemo: true, reward: demoReward };
    }
    var contract = this.focusBoostReady;
    var festMult = this._festivalMult();
    var baseMult = (contract ? 2.5 : 1) * (1 + 0.25 * this.upgrades.focus_academy);
    this.focusBoostReady = false;
    var gold = Math.round(preset.gold * this.streakBonus * baseMult) * festMult;
    var wood = Math.round(preset.wood * this.streakBonus * baseMult) * festMult;
    var stone = Math.round(preset.stone * this.streakBonus * baseMult) * festMult;
    this.resources.gold += gold;
    this.resources.wood += wood;
    this.resources.stone += stone;
    var xp = Math.round(preset.xp * baseMult) * festMult;
    var reward = { gold: gold, wood: wood, stone: stone, xp: xp, festivalActive: festMult > 1, festMult: festMult };
    if (this.era >= 2) {
      reward.knowledge = Math.round(preset.xp * 0.35 * this.streakBonus * baseMult) * festMult;
      this.resources.knowledge += reward.knowledge;
    }
    if (this.era >= 3) {
      reward.steam = Math.round(preset.xp * 0.25 * this.streakBonus * baseMult) * festMult;
      this.resources.steam += reward.steam;
    }
    this.completedTaskCount += 1;
    var sessionMinutes = preset.minutes || Math.round((preset.seconds || 0) / 60);
    if (!preset.isDemo && preset.seconds >= 60) {
      this.stats.focusCount += 1;
      this.stats.focusTotalMinutes += sessionMinutes;
    }
    this.focusHistory.unshift({
      id: this._nextUid('focus'),
      presetId: preset.id,
      label: preset.label,
      minutes: sessionMinutes,
      isDemo: false,
      gold: gold,
      wood: wood,
      stone: stone,
      xp: xp,
      completedAt: new Date().toISOString()
    });
    if (this.focusHistory.length > 20) this.focusHistory.length = 20;
    this._recordActiveToday();
    this._grantXp(xp);

    if (contract) {
      this._emit({ type: 'burst', x: 0, z: 0, color: '#fbbf24' });
      this._emit({ type: 'float', x: 0, z: 0, text: '⏳ 황금 집중 계약 달성! 2.5배 대보상!', color: '#f59e0b' });
    }
    this._emit({ type: 'burst', x: 0, z: 0, color: '#a78bfa' });
    this._emit({ type: 'float', x: 0, z: 0, text: '⏱️ 집중 보상 +' + gold + 'G!', color: '#8b5cf6' });
    this._emit({ type: 'log', icon: '⏱️', text: preset.label + ' 완주! 마을이 풍요로워졌습니다.' });
    this._emit({ type: 'toast', text: '⏱️ ' + preset.label + ' 완료! 🪙+' + gold + ' 🪵+' + wood + ' 🪨+' + stone, tone: 'success' });
    this._notify();
    return { ok: true, isDemo: false, reward: reward };
  };

  FoundationSimV6.prototype.toggleProjectStep = function (projectId, stepId) {
    var project = null;
    for (var i = 0; i < this.projects.length; i++) {
      if (this.projects[i].id === projectId) {
        project = this.projects[i];
        break;
      }
    }
    if (!project) return { ok: false };

    var step = null;
    for (var s = 0; s < project.steps.length; s++) {
      if (project.steps[s].id === stepId) {
        step = project.steps[s];
        break;
      }
    }
    if (!step) return { ok: false };

    step.done = !step.done;

    if (step.done) {
      var completed = project.steps.every(function (item) { return item.done; });
      var projFest = this._festivalMult();
      this.resources.gold += (completed ? 90 : 35) * projFest;
      this.resources.stone += 18 * projFest;
      this.resources.wood += 18 * projFest;
      this._grantXp((completed ? 65 : 30) * projFest);
      var lm = completed && GAME_DATA_V6.LANDMARKS[project.landmarkId];
      if (lm && this.era < (lm.condition.minEra || lm.era || 1)) {
        this._emit({ type: 'toast', tone: 'info',
          text: '🏛️ 프로젝트 단계는 모두 완료! ' + (lm.condition.minEra || lm.era) + '시대에 도달하면 [' + lm.name + ']이(가) 해금됩니다.' });
      }
    }

    this._notify();
    return { ok: true, project: project };
  };

  var LANDMARK_METRICS = {
    maxHabitStreak: { label: '습관 연속', unit: '일' },
    todosCompleted: { label: '할 일', unit: '회' },
    onTimeTodosCompleted: { label: '기한 내 할 일', unit: '회' },
    deepTodosCompleted: { label: '깊은 할 일', unit: '회' },
    eventsCompleted: { label: '일정', unit: '회' },
    longProjectsCompleted: { label: '장기 프로젝트', unit: '개' },
    focusCount: { label: '집중', unit: '회' },
    focusTotalMinutes: { label: '누적 집중', unit: '분' },
    activeDays: { label: '출석', unit: '일' },
    quickTodosCompleted: { label: '짧은 할 일', unit: '회' },
    habitChecks: { label: '습관 체크', unit: '회' }
  };

  FoundationSimV6.prototype._statValue = function (key) {
    return key === 'activeDays' ? this.stats.activeDates.length : (this.stats[key] || 0);
  };

  FoundationSimV6.prototype._landmarkProgress = function (def) {
    var c = def.condition || {};
    var minEra = c.minEra || def.era || 1;
    var eraMet = this.era >= minEra;
    var criteria = [{ label: minEra + '시대', current: this.era, target: minEra, met: eraMet, unit: '' }];
    var met = eraMet;
    var parts = [];
    var self = this;
    var targets = c.stats || {};
    Object.keys(targets).forEach(function (key) {
      var m = LANDMARK_METRICS[key] || { label: key, unit: '' };
      var current = self._statValue(key);
      var ok = current >= targets[key];
      if (!ok) met = false;
      criteria.push({ label: m.label, current: current, target: targets[key], met: ok, unit: m.unit });
      parts.push(m.label + ' ' + Math.min(current, targets[key]) + '/' + targets[key] + m.unit);
    });
    var text = (eraMet ? '' : '🔒 ' + minEra + '시대 필요 · ') + parts.join(' · ');
    return { met: met, text: text, criteria: criteria };
  };

  // Era is always checked first: a landmark can never unlock before its era.
  FoundationSimV6.prototype._landmarkConditionMet = function (def) {
    if (!def || !def.condition) return false;
    if (this.era < (def.condition.minEra || def.era || 1)) return false;
    return this._landmarkProgress(def).met;
  };

  FoundationSimV6.prototype._sanitizeLandmarkUnlocks = function () {
    var self = this;
    this._unlockedLandmarks.forEach(function (id) {
      var def = GAME_DATA_V6.LANDMARKS[id];
      if (self.buildings.some(function (b) { return b.id === id; })) return;
      if (!def || !self._landmarkConditionMet(def)) self._unlockedLandmarks.delete(id);
    });
    this.autoBuildQueue = this.autoBuildQueue.filter(function (item) { return self._unlockedLandmarks.has(item.id); });
  };

  FoundationSimV6.prototype._refreshLandmarkUnlocks = function (silent) {
    for (var def of LANDMARK_LIST) {
      if (this._unlockedLandmarks.has(def.id) || !this._landmarkConditionMet(def)) continue;
      this._unlockedLandmarks.add(def.id);
      if (!silent) {
        this._emit({
          type: 'toast', tone: 'success',
          text: '🏆 랜드마크 해금: ' + def.name + '! [목표] 탭에서 직접 배치하거나 자동건설 목록에 추가하세요.'
        });
      }
    }
  };

  FoundationSimV6.prototype.queueLandmarkForAutoBuild = function (id) {
    if (!this._unlockedLandmarks.has(id) || this.buildings.some(b => b.id === id) ||
        this.autoBuildQueue.some(item => item.id === id)) return { ok: false, reason: '대기열에 추가할 수 없습니다.' };
    this.autoBuildQueue.push({ kind: 'landmark', id: id });
    this._emit({ type: 'toast', tone: 'success', text: '🤖 ' + GAME_DATA_V6.LANDMARKS[id].name + '을(를) 자동건설 목록에 추가했습니다! 자원이 모이면 자동 착공됩니다.' });
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype.unqueueLandmark = function (id) {
    var index = this.autoBuildQueue.findIndex(item => item.id === id);
    if (index < 0) return { ok: false };
    this.autoBuildQueue.splice(index, 1);
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype.placeLandmarkAt = function (x, z, id, quiet, rotY) {
    if (!this._unlockedLandmarks.has(id) || this.buildings.some(b => b.id === id)) {
      return { ok: false, reason: '배치할 수 없는 랜드마크입니다.' };
    }
    if (!Number.isFinite(x) || !Number.isFinite(z)) return { ok: false, reason: '잘못된 위치입니다.' };
    var def = GAME_DATA_V6.LANDMARKS[id];
    if (!this._canAfford(def.cost)) {
      if (!quiet) this._emit({ type: 'toast', tone: 'warn',
        text: '💰 ' + def.name + ' 착공 자원이 부족합니다! 자동건설 목록에 추가해두면 자원이 모일 때 자동 착공됩니다.' });
      return { ok: false, reason: 'insufficient_resources' };
    }
    var valid = this._isValidPlacement(x, z, def.radius, this.territoryRadius);
    if (!valid.ok) return valid;
    this._spendResources(def.cost);

    var index = this.autoBuildQueue.findIndex(item => item.id === id);
    if (index >= 0) this.autoBuildQueue.splice(index, 1);
    if (!Number.isFinite(rotY)) {
      var road = this._nearestRoad(x, z);
      rotY = road ? roadAngle(road.x - x, road.z - z) : 0;
    }
    var building = {
      uid: this._nextUid('lm_' + id), id: id, isLandmark: true,
      x: x, z: z, y: terrainHeightV4(x, z), rotY: rotY, radius: def.radius,
      level: 3, buildProgress: 0.08, builtEra: this.era, _quietConstruction: !!quiet
    };
    this.buildings.push(building);
    this._buildingVersion += 1;
    this._structDirty = true;
    this._connectToRoadNetwork(building.x, building.z, building.rotY);
    this._ensureVillagersClearOf(building);
    this._grantXp(def.xp, quiet);
    if (!quiet) {
      this._emit({ type: 'burst', x: x, z: z, color: '#fbbf24' });
      this._emit({ type: 'float', x: x, z: z, text: '🏛️ ' + def.name + ' 착공!', color: '#f59e0b' });
    }
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this._emit({ type: 'toast', text: '🎉 영지 운영 기초 완료! 이제 할 일과 함께 영지를 키워보세요.', tone: 'success' });
    }
    this._notify();
    return { ok: true, uid: building.uid, building: building };
  };

  // ---- Gold sinks: boosters, trade, upgrades, seasons -------------------------

  FoundationSimV6.prototype._payGold = function (cost, shortText) {
    if (this.resources.gold < cost) {
      this._emit({ type: 'toast', text: shortText || ('🪙 골드가 부족합니다. (필요 ' + cost + 'G)'), tone: 'warn' });
      return false;
    }
    this.resources.gold -= cost;
    return true;
  };

  FoundationSimV6.prototype.activateBooster = function (boosterId) {
    if (boosterId === 'festival') return this.activateFestival();
    if (boosterId === 'focus_contract') return this.activateFocusContract();
    if (boosterId === 'streak_shield') return this.buyStreakShield();
    return { ok: false, reason: '알 수 없는 부스터입니다.' };
  };

  FoundationSimV6.prototype.activateFestival = function () {
    var def = GAME_DATA_V6.BOOSTERS.festival;
    if (!this._payGold(def.costGold)) return { ok: false, reason: '골드가 부족합니다.' };
    this.festivalEndsAt = Math.max(Date.now(), this.festivalEndsAt) + def.durationSec * 1000;
    this._emit({ type: 'burst', x: 0, z: 0, color: '#f472b6' });
    this._emit({ type: 'float', x: 0, z: 0, text: '🎆 30분 영지 대축제 개막! 보상 2배!', color: '#ec4899' });
    this._emit({ type: 'toast', text: '🎆 30분 영지 대축제 개막! 보상 2배!', tone: 'success' });
    this._notify();
    return { ok: true, festivalEndsAt: this.festivalEndsAt };
  };

  FoundationSimV6.prototype.activateFocusContract = function () {
    var def = GAME_DATA_V6.BOOSTERS.focus_contract;
    if (this.focusBoostReady) {
      this._emit({ type: 'toast', text: '⏳ 이미 집중 계약이 체결되어 있습니다.', tone: 'info' });
      return { ok: false, reason: '이미 계약 중입니다.' };
    }
    if (!this._payGold(def.costGold)) return { ok: false, reason: '골드가 부족합니다.' };
    this.focusBoostReady = true;
    this._emit({ type: 'toast', text: '⏳ 황금 집중 계약 체결! 다음 집중 타이머 완주 시 보상 2.5배!', tone: 'success' });
    this._notify();
    return { ok: true };
  };

  FoundationSimV6.prototype.buyStreakShield = function () {
    var def = GAME_DATA_V6.BOOSTERS.streak_shield;
    if (this.streakShields >= def.maxOwned) {
      this._emit({ type: 'toast', text: '🛡️ 방패는 최대 ' + def.maxOwned + '개까지 보유할 수 있습니다.', tone: 'info' });
      return { ok: false, reason: '최대 보유 수량입니다.' };
    }
    if (!this._payGold(def.costGold)) return { ok: false, reason: '골드가 부족합니다.' };
    this.streakShields += 1;
    this._emit({ type: 'toast', text: '🛡️ 습관 스트릭 방패 획득! (보유 ' + this.streakShields + '/' + def.maxOwned + ')', tone: 'success' });
    this._notify();
    return { ok: true, streakShields: this.streakShields };
  };

  FoundationSimV6.prototype.tradeGoldForResource = function (resKey, mult) {
    mult = mult === 5 ? 5 : 1;
    var offer = GAME_DATA_V6.TRADE_OFFERS.find(o => o.key === resKey);
    if (!offer) return { ok: false, reason: '거래할 수 없는 자원입니다.' };
    if (offer.unlockEra > this.era) {
      this._emit({ type: 'toast', text: '🔒 아직 해금되지 않은 교역품입니다.', tone: 'warn' });
      return { ok: false, reason: '시대 미해금' };
    }
    var cost = offer.costGold * mult;
    if (!this._payGold(cost)) return { ok: false, reason: '골드가 부족합니다.' };
    var amount = offer.amount * mult;
    this.resources[resKey] += amount;
    var harbor = this.buildings.find(b => b.id === 'harbor');
    var hx = harbor ? harbor.x : 0;
    var hz = harbor ? harbor.z : 0;
    var res = GAME_DATA_V6.RESOURCES.find(r => r.id === resKey);
    var label = (res && (res.name || res.label)) || resKey;
    this._emit({ type: 'float', x: hx, z: hz, text: '⚓ ' + label + ' +' + amount, color: '#38bdf8' });
    this._emit({ type: 'toast', text: '⚓ 항구 무역: ' + label + ' +' + amount + ' (-' + cost + 'G)', tone: 'success' });
    this._notify();
    return { ok: true, key: resKey, amount: amount, cost: cost };
  };

  FoundationSimV6.prototype.getUpgradeCost = function (upgradeId) {
    var u = GAME_DATA_V6.UPGRADES[upgradeId];
    if (!u) return Infinity;
    var curLv = this.upgrades[upgradeId] || 0;
    return Math.round(u.baseCost * Math.pow(u.costMult, curLv));
  };

  FoundationSimV6.prototype.buyUpgrade = function (upgradeId) {
    var u = Object.hasOwn(GAME_DATA_V6.UPGRADES, upgradeId) ? GAME_DATA_V6.UPGRADES[upgradeId] : null;
    if (!u) return { ok: false, reason: '알 수 없는 업그레이드입니다.' };
    if ((this.upgrades[upgradeId] || 0) >= u.maxLevel) {
      this._emit({ type: 'toast', text: '이미 최고 레벨(Lv.' + u.maxLevel + ')입니다.', tone: 'info' });
      return { ok: false, reason: '최고 레벨' };
    }
    if (!this._payGold(this.getUpgradeCost(upgradeId))) return { ok: false, reason: '골드가 부족합니다.' };
    this.upgrades[upgradeId] = (this.upgrades[upgradeId] || 0) + 1;
    if (upgradeId === 'trade_fleet') this._syncTradingShips();
    this._emit({ type: 'burst', x: 0, z: 0, color: '#fbbf24' });
    this._emit({ type: 'float', x: 0, z: 0, text: u.icon + ' ' + u.name + ' Lv.' + this.upgrades[upgradeId], color: '#f59e0b' });
    this._emit({ type: 'toast', text: u.icon + ' ' + u.name + ' Lv.' + this.upgrades[upgradeId] + ' 달성! ' + u.desc, tone: 'success' });
    this._notify();
    return { ok: true, level: this.upgrades[upgradeId] };
  };

  FoundationSimV6.prototype.unlockOrSetSeason = function (seasonId) {
    var season = GAME_DATA_V6.SEASONS.find(s => s.id === seasonId);
    if (!season) return { ok: false, reason: '알 수 없는 계절입니다.' };
    if (this.unlockedSeasons.indexOf(seasonId) >= 0) {
      this.activeSeason = seasonId;
      this._emit({ type: 'toast', text: season.icon + ' ' + season.name + ' 풍경으로 바꿨습니다.', tone: 'info' });
      this._notify();
      return { ok: true, activeSeason: seasonId };
    }
    if (!this._payGold(season.costGold)) return { ok: false, reason: '골드가 부족합니다.' };
    this.unlockedSeasons.push(seasonId);
    this.activeSeason = seasonId;
    this._emit({ type: 'burst', x: 0, z: 0, color: '#f9a8d4' });
    this._emit({ type: 'float', x: 0, z: 0, text: season.icon + ' ' + season.name + ' 개방!', color: '#ec4899' });
    this._emit({ type: 'toast', text: season.icon + ' ' + season.name + ' 테마를 해금했습니다!', tone: 'success' });
    this._notify();
    return { ok: true, activeSeason: seasonId };
  };

  FoundationSimV6.prototype.getState = function () {
    var era = this.era;
    var resourceFlow = this.getResourceFlow();
    var rates = {};
    var grossRates = {};
    GAME_DATA_V6.RESOURCES.forEach(function (r) {
      var f = resourceFlow[r.id];
      rates[r.id] = r.id === 'gold' ? Math.round(f.netPerMin) : Number(f.netPerMin.toFixed(1));
      grossRates[r.id] = r.id === 'gold' ? Math.round(f.grossPerMin) : Number(f.grossPerMin.toFixed(1));
    });
    var projects = this.projects.map(project => ({
      ...project,
      steps: project.steps.map(step => ({ ...step }))
    }));
    var sim = this;
    var nowDate = new Date();
    var festivalRemainingSec = this._festivalRemainingSec();
    return {
      pendingOfflineReport: this._pendingOfflineReport ? JSON.parse(JSON.stringify(this._pendingOfflineReport)) : null,
      festivalEndsAt: this.festivalEndsAt,
      festivalRemainingSec: festivalRemainingSec,
      festivalActive: festivalRemainingSec > 0,
      focusBoostReady: this.focusBoostReady,
      streakShields: this.streakShields,
      upgrades: Object.assign({}, this.upgrades),
      upgradeCosts: Object.fromEntries(Object.keys(GAME_DATA_V6.UPGRADES).map(function (id) {
        return [id, sim.getUpgradeCost(id)];
      })),
      unlockedSeasons: this.unlockedSeasons.slice(),
      activeSeason: this.activeSeason,
      territoryExpandQueued: this.territoryExpandQueued,
      villageName: this.villageName,
      onboardingCompleted: this.onboardingCompleted,
      tutorialStep: this.tutorialStep,
      focusHistory: this.focusHistory.map(function (entry) { return Object.assign({}, entry); }),
      eraAdvanceReady: this._isEraAdvanceReady(),
      activeChains: this.getActiveChains(),
      lastSavedAt: this.lastSavedAt,
      era: era,
      unlockedBuildingCount: GAME_DATA_V6.BUILDING_LIST.filter(function (def) {
        return (def.unlockEra || 1) <= era;
      }).length,
      totalBuildingCount: GAME_DATA_V6.BUILDING_LIST.length,
      territoryStage: this.territoryStage,
      territoryRadius: this.territoryRadius,
      territoryName: this.territoryName,
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      population: this._computePopulation(),
      incomePerMin: rates.gold,
      resources: Object.assign({}, this.resources),
      rates: rates,
      grossRates: grossRates,
      resourceRates: rates,
      resourceFlow: resourceFlow,
      streakBonus: this.streakBonus,
      autoBuild: this.autoBuild,
      reserveProtection: !!this.reserveProtection,
      protectedReserve: this._getProtectedReserve(),
      completedTaskCount: this.completedTaskCount,
      stats: Object.assign({}, this.stats, { activeDates: this.stats.activeDates.slice(), activeDays: this.stats.activeDates.length }),
      autoBuildQueue: this.autoBuildQueue.map(item => ({ ...item })),
      landmarks: LANDMARK_LIST.map(function (def) {
        var building = sim.buildings.find(b => b.id === def.id);
        var queueIndex = sim.autoBuildQueue.findIndex(item => item.id === def.id);
        var unlocked = sim._unlockedLandmarks.has(def.id);
        var progress = sim._landmarkProgress(def);
        return {
          id: def.id, name: def.name, emoji: def.emoji, era: def.era, desc: def.desc,
          radius: def.radius, bonusPop: def.bonusPop, incomeGold: def.incomeGold,
          conditionText: def.conditionText, unlocked: unlocked,
          cost: Object.assign({}, def.cost), affordable: sim._canAfford(def.cost),
          progressText: progress.text, criteria: progress.criteria,
          status: building ? 'built' : queueIndex >= 0 ? 'queued' : unlocked ? 'ready' : 'locked',
          queueIndex: queueIndex, buildingUid: building ? building.uid : null,
          project: null
        };
      }),
      focusActive: this.focusActive,
      buildings: this.buildings.map(function (b) {
        return {
          uid: b.uid,
          id: b.id,
          type: b.id,
          landmarkId: b.isLandmark ? b.id : null,
          isLandmark: b.isLandmark,
          x: b.x,
          z: b.z,
          y: b.y,
          rotY: b.rotY,
          radius: b.radius,
          level: b.level,
          buildProgress: b.buildProgress,
          builtEra: b.builtEra
        };
      }),
      ships: this.ships.map(function (ship) { return Object.assign({}, ship); }),
      villagers: this.villagers.map(function (v) {
        return {
          id: v.id,
          name: v.name,
          role: v.role,
          x: v.x,
          z: v.z,
          y: v.y,
          rotY: v.rotY,
          walkPhase: v.walkPhase,
          carrying: v.carrying,
          homeLevel: v.homeLevel,
          homeUid: v.homeUid,
          appearanceSeed: v.appearanceSeed,
          bubble: null
        };
      }),
      todos: this.todos.map(function (t) {
        var minutes = todoMinutes(t);
        var repeatType = TODO_REPEAT_TYPES.indexOf(t.repeatType) >= 0 ? t.repeatType : 'once';
        var repeatDays = Array.isArray(t.repeatDays) ? t.repeatDays.slice() : [];
        return {
          id: t.id, title: t.title, difficulty: t.difficulty, done: t.done,
          durationMinutes: minutes, dueDate: t.dueDate || '', createdDate: t.createdDate || '',
          rewardClaimed: t.rewardClaimed === true,
          repeatType: repeatType,
          repeatDays: repeatDays,
          completedDate: t.completedDate || '',
          repeatCount: Number(t.repeatCount) || 0,
          isScheduledToday: isTodoScheduledForDate(t, nowDate),
          reward: sim.previewTodoReward(minutes, t.dueDate || '', t.createdDate)
        };
      }),
      habits: this.habits.map(function (h) {
        return { id: h.id, title: h.title, icon: h.icon, streak: h.streak, doneToday: h.doneToday };
      }),
      projects: projects,
      customProjects: this.customProjects.map(project => ({
        ...project,
        steps: project.steps.map(step => ({ ...step }))
      })),
      events: this.events.map(event => ({
        ...event,
        rewardPreview: sim.previewEventReward(event.category, event.date)
      })),
      economyLog: this.economyLog.slice(),
      urbanCoreRadius: URBAN_CORE_RADIUS,
      roadVersion: this._roadVersion,
      buildingVersion: this._buildingVersion,
      roadTiles: this.roadTiles,
      vehicles: this.vehicles,
      initialPaths: this.initialPaths.slice()
    };
  };

  // =========================================================================
  // 6. Export Globals
  // =========================================================================

  global.riverCenterXAtZ = riverCenterXAtZ;
  global.terrainHeightV4 = terrainHeightV4;
  global.isWaterAtV4 = isWaterAtV4;
  global.GAME_DATA_V6 = GAME_DATA_V6;
  global.FoundationSimV6 = FoundationSimV6;
})(typeof window !== 'undefined' ? window : globalThis);
