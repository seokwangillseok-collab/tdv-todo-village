(function () {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  function setTextIfChanged(el, txt) {
    if (!el) return;
    var next = String(txt == null ? '' : txt);
    if (el.textContent !== next) el.textContent = next;
  }

  var DEFAULT_RESOURCES = [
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
  ];

  function getResourceList() {
    var list = getGameData().RESOURCES;
    return Array.isArray(list) && list.length ? list : DEFAULT_RESOURCES;
  }

  function getResourceMeta(id) {
    var list = getResourceList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return { id: id, icon: '', name: id, unlockEra: 1 };
  }

  function getCostEntries(cost) {
    if (!cost) return [];
    var out = [];
    var seen = {};
    var list = getResourceList();
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var amt = Number(cost[r.id]) || 0;
      if (amt > 0) {
        out.push({ key: r.id, amount: amt, icon: r.icon || '', name: r.name || r.id });
        seen[r.id] = true;
      }
    }
    var keys = Object.keys(cost);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (seen[k]) continue;
      var val = Number(cost[k]) || 0;
      if (val > 0) out.push({ key: k, amount: val, icon: '', name: k });
    }
    return out;
  }

  function canAfford(res, cost) {
    if (!cost) return true;
    var r = res || {};
    var keys = Object.keys(cost);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var need = Number(cost[k]) || 0;
      if (need > 0 && (Number(r[k]) || 0) < need) return false;
    }
    return true;
  }

  function getShortageEntries(res, cost) {
    var entries = getCostEntries(cost);
    if (!entries.length) return [];
    var r = res || {};
    var short = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var have = Number(r[e.key]) || 0;
      if (have < e.amount) {
        var missing = Math.max(1, Math.ceil(e.amount - Math.floor(have)));
        short.push({ key: e.key, icon: e.icon, name: e.name, missing: missing, need: e.amount, have: Math.floor(have) });
      }
    }
    return short;
  }

  function formatShortageText(res, cost) {
    var list = getShortageEntries(res, cost);
    if (!list.length) return '';
    return list.map(function (s) { return (s.icon || s.name) + s.missing; }).join(' ');
  }

  function extractProduceEntries(spec) {
    if (!spec) return [];
    var out = [];
    if (Array.isArray(spec)) {
      for (var i = 0; i < spec.length; i++) {
        var item = spec[i];
        if (item && item.key) {
          out.push({
            key: item.key,
            ratePerMin: Number(item.ratePerMin != null ? item.ratePerMin : item.rate) || 0,
            minEra: Number(item.minEra || 1)
          });
        }
      }
    } else if (spec.key) {
      out.push({
        key: spec.key,
        ratePerMin: Number(spec.ratePerMin != null ? spec.ratePerMin : spec.rate) || 0,
        minEra: Number(spec.minEra || 1)
      });
    } else if (typeof spec === 'object') {
      Object.keys(spec).forEach(function (k) {
        var v = Number(spec[k]) || 0;
        if (v > 0) out.push({ key: k, ratePerMin: v, minEra: 1 });
      });
    }
    return out;
  }

  function formatCost(cost) {
    var entries = getCostEntries(cost);
    if (!entries.length) return '';
    return entries.map(function (e) { return e.icon + e.amount; }).join(' ');
  }

  function renderCostChips(cost, res) {
    var entries = getCostEntries(cost);
    if (!entries.length) return '';
    var r = res || {};
    return entries.map(function (e) {
      var isShort = (Number(r[e.key]) || 0) < e.amount;
      return '<span class="tv6-cost-chip' + (isShort ? ' is-short' : '') + '">' +
        escapeHtml(e.icon + e.amount) + '</span>';
    }).join('');
  }

  function formatRate(rate) {
    var n = Number(rate) || 0;
    return n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
  }

  function formatClock(totalSeconds) {
    var sec = Math.max(0, Math.ceil(totalSeconds));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGameData() {
    return window.GAME_DATA_V6 || window.GAME_DATA_V5 || {};
  }

  function getEraList() {
    var eras = getGameData().ERAS;
    if (!eras) {
      return [
        { id: 1, name: '중세 목가 영지', icon: '🏰', nextCost: { gold: 120, wood: 65, stone: 50 }, minLevel: 2 },
        { id: 2, name: '르네상스 석조 도시', icon: '🏛️', nextCost: { gold: 220, wood: 110, stone: 95 }, minLevel: 4 },
        { id: 3, name: '19세기 근대 유럽', icon: '🎩', nextCost: null, minLevel: 6 }
      ];
    }
    if (Array.isArray(eras)) return eras;
    return Object.keys(eras)
      .map(function (k) { return eras[k]; })
      .sort(function (a, b) { return (a.id || 0) - (b.id || 0); });
  }

  function getEraInfo(eraNum) {
    var list = getEraList();
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i].id) === Number(eraNum)) return list[i];
    }
    return list[0];
  }

  function getTerritoryList() {
    var tiers = getGameData().TERRITORY_TIERS;
    if (!tiers) {
      return [
        { stage: 1, name: '작은 개간지', radius: 10, cost: null },
        { stage: 2, name: '강변 영지', radius: 15, cost: { gold: 90, wood: 55, stone: 40 } },
        { stage: 3, name: '언덕 장원', radius: 21, cost: { gold: 180, wood: 100, stone: 80 } },
        { stage: 4, name: '대유럽 자치령', radius: 28, cost: { gold: 300, wood: 160, stone: 130 } },
        { stage: 5, name: '왕국 대공령', radius: 36, cost: { gold: 460, wood: 240, stone: 200 } },
        { stage: 6, name: '제국 대영지', radius: 44, cost: { gold: 650, wood: 340, stone: 290 } }
      ];
    }
    if (Array.isArray(tiers)) return tiers;
    return Object.keys(tiers)
      .map(function (k) { return tiers[k]; })
      .sort(function (a, b) { return (a.stage || 0) - (b.stage || 0); });
  }

  function getTerritoryInfo(stage) {
    var list = getTerritoryList();
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i].stage) === Number(stage)) return list[i];
    }
    return list[0];
  }

  function getBuildingList() {
    var ordered = getGameData().BUILDING_LIST;
    if (Array.isArray(ordered) && ordered.every(function (building) { return building && building.id; })) {
      return ordered;
    }
    var b = getGameData().BUILDINGS;
    if (!b) return [];
    if (Array.isArray(b)) return b;
    return Object.keys(b).map(function (k) {
      var item = b[k];
      return item && item.id ? item : Object.assign({ id: k }, item);
    });
  }

  function getBuildingDef(id) {
    var byId = getGameData().BUILDINGS;
    if (byId && !Array.isArray(byId) && byId[id]) return byId[id];
    var list = getBuildingList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getLandmarkList() {
    var l = getGameData().LANDMARKS;
    if (!l) return [];
    if (Array.isArray(l)) return l;
    return Object.keys(l).map(function (k) {
      var item = l[k];
      return item && item.id ? item : Object.assign({ id: k }, item);
    });
  }

  function getLandmarkDef(id) {
    var list = getLandmarkList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getFocusPresets() {
    var fp = getGameData().FOCUS_PRESETS;
    if (!fp) {
      return [
        { id: 'quick15', label: '15분 짧은 집중', seconds: 900, gold: 110, wood: 36, stone: 28, xp: 35 },
        { id: 'pomodoro', label: '25분 뽀모도로', seconds: 1500, gold: 180, wood: 60, stone: 48, xp: 55 },
        { id: 'deep', label: '50분 딥워크', seconds: 3000, gold: 380, wood: 120, stone: 96, xp: 110 },
        { id: 'demo', label: '10초 체험 (통계 미포함)', seconds: 10, gold: 60, wood: 25, stone: 20, xp: 20, countsForStats: false }
      ];
    }
    var arr = Array.isArray(fp)
      ? fp
      : Object.keys(fp).map(function (k) {
          var item = fp[k];
          return item && item.id ? item : Object.assign({ id: k }, item);
        });
    return arr.map(function (p) {
      var sec = p.seconds || p.durationSec || p.duration || (p.minutes ? p.minutes * 60 : 600);
      var label = p.label || p.name || (sec < 60 ? sec + '초 체험' : Math.round(sec / 60) + '분');
      return Object.assign({}, p, { seconds: sec, label: label });
    });
  }

  function getDifficultyRewardText(diff) {
    var map = getGameData().DIFFICULTY_REWARDS || {};
    var r = map[diff];
    if (!r) {
      if (diff === 'easy') return '🪙14 🪵7 🪨4 · +12XP';
      if (diff === 'hard') return '🪙52 🪵26 🪨18 · +44XP';
      return '🪙28 🪵14 🪨9 · +24XP';
    }
    var parts = [];
    if (r.gold) parts.push('🪙' + r.gold);
    if (r.wood) parts.push('🪵' + r.wood);
    if (r.stone) parts.push('🪨' + r.stone);
    if (r.xp) parts.push('+' + r.xp + 'XP');
    return parts.join(' ');
  }

  function getTodayIso() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function getOffsetDateIso(daysOffset) {
    var d = new Date();
    d.setDate(d.getDate() + (Number(daysOffset) || 0));
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function formatDurationLabel(minutes) {
    var m = Number(minutes) || 60;
    if (m <= 15) return '15분';
    if (m <= 30) return '30분';
    if (m <= 60) return '1시간';
    if (m <= 120) return '2시간';
    return '3시간+';
  }

  function isStateFestivalActive(state) {
    if (!state) return false;
    if (state.festivalEndsAt && state.festivalEndsAt > 0) {
      return (state.festivalEndsAt - Date.now()) > 0;
    }
    return (Number(state.festivalRemainingSec) || 0) > 0;
  }

  function computeTodoRewardPreview(sim, durationMinutes, dueDate, createdAt) {
    var mins = Number(durationMinutes) || 60;
    var cleanDue = dueDate ? String(dueDate).trim() : '';
    var curState = (sim && typeof sim.getState === 'function') ? sim.getState() : null;
    var liveFest = isStateFestivalActive(curState);
    if (sim && typeof sim.previewTodoReward === 'function') {
      try {
        var res = sim.previewTodoReward(mins, cleanDue, createdAt);
        if (res && typeof res === 'object') {
          if (typeof res.festivalActive === 'boolean') return res;
          if (liveFest) {
            return Object.assign({}, res, {
              gold: Math.round((Number(res.gold) || 0) * 2),
              wood: Math.round((Number(res.wood) || 0) * 2),
              stone: Math.round((Number(res.stone) || 0) * 2),
              xp: Math.round((Number(res.xp) || 0) * 2),
              festivalActive: true,
              festMult: 2
            });
          }
          return Object.assign({}, res, { festivalActive: false, festMult: 1 });
        }
      } catch (e) { /* fallback below */ }
    }
    var baseMap = {
      15: { gold: 55, wood: 24, stone: 16, xp: 40 },
      30: { gold: 80, wood: 34, stone: 24, xp: 60 },
      60: { gold: 110, wood: 48, stone: 34, xp: 85 },
      120: { gold: 165, wood: 72, stone: 52, xp: 130 },
      180: { gold: 240, wood: 105, stone: 76, xp: 190 }
    };
    var base = baseMap[mins] || (mins <= 15 ? baseMap[15] : mins <= 30 ? baseMap[30] : mins <= 60 ? baseMap[60] : mins <= 120 ? baseMap[120] : baseMap[180]);
    var diff = cleanDue ? diffCalendarDays(cleanDue) : null;
    var hasOnTimeBonus = diff !== null && diff >= 0;
    var mult = liveFest ? 2 : 1;
    return {
      gold: Math.round(base.gold * mult),
      wood: Math.round(base.wood * mult),
      stone: Math.round(base.stone * mult),
      xp: Math.round(base.xp * mult),
      onTimeBonusPct: hasOnTimeBonus ? 25 : 0,
      festivalActive: liveFest,
      festMult: mult
    };
  }

  function formatTodoRewardSummary(rewardObj, includePrefix) {
    if (!rewardObj) return '';
    var r = rewardObj.base || rewardObj;
    var parts = [];
    if (r.gold) parts.push('🪙' + Math.round(r.gold));
    if (r.wood) parts.push('🪵' + Math.round(r.wood));
    if (r.stone) parts.push('🪨' + Math.round(r.stone));
    if (r.xp) parts.push('+' + Math.round(r.xp) + 'XP');
    var bonusLabel = rewardObj.bonusLabel ? String(rewardObj.bonusLabel).trim() : '';
    var bonusPct = Number(rewardObj.onTimeBonusPct || rewardObj.deadlineBonusPct || 0);
    if (!bonusPct && rewardObj.onTimeBonus && rewardObj.onTimeBonus > 1) {
      bonusPct = Math.round((rewardObj.onTimeBonus - 1) * 100);
    }
    if (!bonusPct && rewardObj.deadlineBonus && rewardObj.deadlineBonus > 1) {
      bonusPct = Math.round((rewardObj.deadlineBonus - 1) * 100);
    }
    var text = (includePrefix ? '예상 보상: ' : '') + parts.join(' ');
    if (bonusLabel) {
      text += ' · ' + bonusLabel;
    } else if (bonusPct > 0) {
      text += ' · 기한 준수 +' + bonusPct + '%';
    }
    return text;
  }

  function formatTodoRewardHtml(rewardObj, includePrefix) {
    var baseText = formatTodoRewardSummary(rewardObj, includePrefix);
    var festPill = (rewardObj && rewardObj.festivalActive)
      ? ' <span class="tv6-fest-2x-pill">🎆 축제 2×</span>'
      : '';
    return escapeHtml(baseText) + festPill;
  }

  function getTodoDDayBadge(dateStr, isDone) {
    if (!dateStr) return null;
    if (isDone) return { text: '✓ 완료', cls: 'is-done', diff: null };
    var diff = diffCalendarDays(dateStr);
    if (diff === null) return null;
    if (diff === 0) return { text: '🔥 오늘 마감', cls: 'is-today', diff: 0 };
    if (diff > 0 && diff <= 3) return { text: '📅 D-' + diff, cls: 'is-soon', diff: diff };
    if (diff > 3) return { text: '📅 D-' + diff, cls: 'is-upcoming', diff: diff };
    return { text: '📅 지남 (D+' + Math.abs(diff) + ')', cls: 'is-past', diff: diff };
  }

  function diffCalendarDays(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    var parts = dateStr.split('-');
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function getDDayBadge(dateStr, isDone) {
    if (isDone) return { text: '✓ 완료', cls: 'is-done', diff: null };
    var diff = diffCalendarDays(dateStr);
    if (diff === null) return null;
    if (diff === 0) return { text: '🔥 D-DAY', cls: 'is-today', diff: 0 };
    if (diff > 0 && diff <= 3) return { text: 'D-' + diff, cls: 'is-soon', diff: diff };
    if (diff > 3) return { text: 'D-' + diff, cls: 'is-upcoming', diff: diff };
    return { text: '지남 (D+' + Math.abs(diff) + ')', cls: 'is-past', diff: diff };
  }

  var WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  var WEEKDAY_NAMES = { 0: '일', 1: '월', 2: '화', 3: '수', 4: '목', 5: '금', 6: '토' };

  function normalizeWeekdays(days) {
    if (!Array.isArray(days)) return [];
    var seen = {};
    for (var i = 0; i < days.length; i++) {
      var n = Number(days[i]);
      if (isFinite(n) && n >= 0 && n <= 6) {
        seen[Math.floor(n)] = true;
      }
    }
    var out = [];
    for (var j = 0; j < WEEKDAY_ORDER.length; j++) {
      var wd = WEEKDAY_ORDER[j];
      if (seen[wd]) out.push(wd);
    }
    return out;
  }

  function isSameWeekdaySet(a, b) {
    var na = normalizeWeekdays(a);
    var nb = normalizeWeekdays(b);
    if (na.length !== nb.length) return false;
    for (var i = 0; i < na.length; i++) {
      if (na[i] !== nb[i]) return false;
    }
    return true;
  }

  function formatRepeatDays(days) {
    var norm = normalizeWeekdays(days);
    if (!norm.length) return '';
    if (norm.length === 7) return '매일';
    if (isSameWeekdaySet(norm, [1, 2, 3, 4, 5])) return '평일';
    if (isSameWeekdaySet(norm, [6, 0])) return '주말';
    return norm.map(function (d) { return WEEKDAY_NAMES[d] || ''; }).filter(Boolean).join('·');
  }

  function renderTodoRepeatBadge(todo) {
    if (!todo) return '';
    var rType = todo.repeatType || 'once';
    var html = '';
    if (rType === 'daily') {
      html += '<span class="tv6-repeat-badge is-daily">🔁 매일</span>';
    } else if (rType === 'weekly') {
      var daysLabel = formatRepeatDays(todo.repeatDays) || '요일 지정';
      html += '<span class="tv6-repeat-badge is-weekly">🗓️ ' + escapeHtml(daysLabel) + '</span>';
    }
    var count = Math.floor(Number(todo.repeatCount) || 0);
    if (count > 0) {
      html += '<span class="tv6-repeat-count">🔥 ' + count + '회</span>';
    }
    return html;
  }

  function formatOfflineDuration(seconds) {
    var sec = Math.max(0, Math.floor(Number(seconds) || 0));
    if (sec < 60) return Math.max(1, sec) + '초';
    if (sec < 3600) return Math.floor(sec / 60) + '분';
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    return m > 0 ? (h + '시간 ' + m + '분') : (h + '시간');
  }

  var EVENT_CATEGORY_META = {
    event: { icon: '🎉', label: '이벤트' },
    deadline: { icon: '📌', label: '마감·약속' },
    life: { icon: '💊', label: '건강·생활' },
    anniversary: { icon: '🎁', label: '기념일' }
  };

  function computeEventRewardPreview(sim, category, dateStr) {
    var cat = category || 'event';
    var cleanDate = dateStr ? String(dateStr).trim() : '';
    if (sim && typeof sim.previewEventReward === 'function') {
      try {
        var r1 = sim.previewEventReward(cat, cleanDate);
        if (r1 && typeof r1 === 'object') return r1;
      } catch (e) { /* fallback below */ }
    }
    var gd = getGameData();
    if (gd && typeof gd.computeEventReward === 'function') {
      try {
        var curEra = (sim && typeof sim.getState === 'function') ? Number((sim.getState() || {}).era || 1) : 1;
        var r2 = gd.computeEventReward(cat, cleanDate, curEra);
        if (r2 && typeof r2 === 'object') return r2;
      } catch (e2) { /* fallback below */ }
    }
    var diff = cleanDate ? diffCalendarDays(cleanDate) : null;
    var isOnTime = diff !== null && diff >= 0;
    var onTimeMult = diff === 0 ? 1.3 : (isOnTime ? 1.15 : 1.0);
    var onTimeLabel = diff === 0 ? 'D-Day +30%' : (isOnTime ? '기한 준수 +15%' : '');
    var presets = {
      event: { gold: 140, wood: 35, stone: 25, food: 0, xp: 75, festivalMinutes: 10, specialLabel: '🎊 미니 축제 10분' },
      deadline: { gold: 160, wood: 30, stone: 35, food: 0, xp: 90, grantFocusBoost: true, specialLabel: '⏳ 황금 집중 계약 2.5×' },
      life: { gold: 110, wood: 25, stone: 20, food: 40, xp: 70, grantShield: true, specialLabel: '🛡️ 스트릭 방패 +1' },
      anniversary: { gold: 220, wood: 55, stone: 45, food: 35, xp: 130, festivalMinutes: 20, specialtyQty: 15, specialLabel: '🎆 기념 축제 20분 · 시대 특산 번들' }
    };
    var p = presets[cat] || presets.event;
    return {
      category: cat,
      gold: Math.round(p.gold * onTimeMult),
      wood: Math.round(p.wood * onTimeMult),
      stone: Math.round(p.stone * onTimeMult),
      food: Math.round((p.food || 0) * onTimeMult),
      xp: Math.round(p.xp * onTimeMult),
      festivalMinutes: p.festivalMinutes || 0,
      specialtyQty: p.specialtyQty || 0,
      specialtyBundle: p.specialtyBundle || null,
      grantFocusBoost: !!p.grantFocusBoost,
      grantShield: !!p.grantShield,
      specialLabel: p.specialLabel || '',
      isOnTime: isOnTime,
      onTimeMult: onTimeMult,
      onTimeLabel: onTimeLabel
    };
  }

  function applyFestivalToEventReward(rw, festActive) {
    if (!rw || !festActive) return rw;
    if (rw.festivalActive) return rw;
    return Object.assign({}, rw, {
      gold: Math.round((Number(rw.gold) || 0) * 2),
      wood: Math.round((Number(rw.wood) || 0) * 2),
      stone: Math.round((Number(rw.stone) || 0) * 2),
      food: Math.round((Number(rw.food) || 0) * 2),
      xp: Math.round((Number(rw.xp) || 0) * 2),
      festivalActive: true,
      festMult: 2
    });
  }

  function formatEventRewardResources(rw) {
    if (!rw) return '';
    var parts = [];
    if (Number(rw.gold) > 0) parts.push('🪙' + Math.round(Number(rw.gold)));
    if (Number(rw.wood) > 0) parts.push('🪵' + Math.round(Number(rw.wood)));
    if (Number(rw.stone) > 0) parts.push('🪨' + Math.round(Number(rw.stone)));
    if (Number(rw.food) > 0) parts.push('🌾' + Math.round(Number(rw.food)));
    if (Number(rw.xp) > 0) parts.push('+' + Math.round(Number(rw.xp)) + 'XP');
    return parts.join(' ');
  }

  function getAudio() {
    return window.VillageAudioBGM || null;
  }

  function getAuth() {
    return window.TDVAuth || null;
  }

  function playSfx(methodName) {
    var audio = getAudio();
    if (!audio) return;
    var fn = typeof audio[methodName] === 'function' ? audio[methodName] : null;
    if (!fn && methodName === 'playEraUp' && typeof audio.playEraAdvance === 'function') {
      fn = audio.playEraAdvance;
    }
    if (fn) {
      try { fn.call(audio); } catch (e) { /* ignore audio errors */ }
    }
  }

  function getBuildingEraName(def, era) {
    if (!def) return '건물';
    if (def.eraNames && def.eraNames[era]) return def.eraNames[era];
    if (def.name) return def.name;
    return def.id || '건물';
  }

  function getBuildingEraDesc(def, era) {
    if (!def) return '';
    if (def.eraDescs && def.eraDescs[era]) return def.eraDescs[era];
    return def.desc || '';
  }

  function calcUpgradeCost(def, currentLevel) {
    if (!def || !def.cost) return null;
    var mult = Math.pow(def.upgradeCostMult || 2.0, Math.max(1, currentLevel || 1));
    var out = {};
    Object.keys(def.cost).forEach(function (k) {
      var base = Number(def.cost[k]) || 0;
      if (base > 0) out[k] = Math.round(base * mult);
    });
    var unlockEra = Number(def.unlockEra || 1);
    var special = unlockEra === 1 ? { cloth: 15 }
      : unlockEra === 2 ? { craft: 18 }
      : (def.category === 'mill' || def.category === 'craft') ? { steel: 20 } : { culture: 20 };
    Object.keys(special).forEach(function (k) {
      out[k] = Math.max(out[k] || 0, special[k]);
    });
    return out;
  }

  function matchesCategory(building, category) {
    if (category === 'all') return true;
    if (category === 'era_new') return Number(building.unlockEra || 1) >= 2;
    return building.category === category;
  }

  function initApp() {
    var root = $('tv6-app');
    if (!root) return null;
    if (window.TodoVillageV6App && window.TodoVillageV6App.initialized) {
      return window.TodoVillageV6App;
    }

    var ROAD_STYLE_LABELS = {
      dirt: '🟫 흙길',
      cobble: '🪨 돌길',
      brick: '🧱 벽돌',
      marble: '⬜ 대리석',
      boulevard: '🛣️ 대로',
      erase: '🧹 도로 지우기'
    };

    var THEME_CYCLE = [
      { id: 'day', icon: '☀️', label: '낮' },
      { id: 'sunset', icon: '🌆', label: '노을' },
      { id: 'night', icon: '🌙', label: '밤' }
    ];

    var DESKTOP_COMPACT_HUD_KEY = 'tdv_desktop_compact_hud';
    var DOCK_COLLAPSED_KEY = 'tdv_dock_collapsed';
    var savedCompactHud = false;
    var savedDockCollapsed = false;
    try {
      savedCompactHud = Boolean(window.localStorage && window.localStorage.getItem(DESKTOP_COMPACT_HUD_KEY) === '1');
      savedDockCollapsed = Boolean(window.localStorage && window.localStorage.getItem(DOCK_COLLAPSED_KEY) === '1');
    } catch (_) { /* ignore storage errors */ }

    var uiState = {
      activeTab: 'todos',
      previewEra: null,
      flowPopoverKey: null,
      desktopCompactHud: savedCompactHud,
      desktopPanelCollapsed: false,
      dockCollapsed: savedDockCollapsed,
      lastFestivalActive: null,
      tutorialSkippedLocal: false,
      todoShakeTimer: null,
      toastEmitSeq: 0,
      selectedBuildId: null,
      selectedLandmarkId: null,
      selectedBuildingUid: null,
      demolishConfirmUid: null,
      demolishConfirmTimer: null,
      roadMode: false,
      selectedRoadStyle: 'cobble',
      theme: 'day',
      stageFullscreen: false,
      nativeFullscreenEntered: false,
      fsCssLandscape: false,
      fsOrientationLocked: false,
      authOpen: false,
      authMode: 'signup',
      onboardingOpen: false,
      onboardingDismissedLocal: false,
      offlineReportOpen: false,
      lastOfflineReportSig: '',
      todoRepeatType: 'once',
      todoRepeatDays: [1, 2, 3, 4, 5],
      obRepeatType: 'once',
      obRepeatDays: [1, 2, 3, 4, 5],
      buildCategory: 'all',
      landmarkFilter: 'all',
      shopFilter: 'all',
      exFrom: 'food',
      exTo: 'gold',
      exPreset: '30',
      actionDepth: 0,
      focusPresetId: null,
      focusRemainingSec: 1500,
      focusRunning: false,
      lastSavedAtSeen: null,
      savePulseTimer: null,
      focusTimerHandle: null,
      festivalTickHandle: null,
      cpCollapsed: false,
      cpFormOpen: false,
      mobileHudExpanded: false,
      mobileBuildView: false,
      deferredInstallPrompt: null,
      lastAudioEra: null,
      lastRealEra: null,
      lastHudEraHtml: '',
      lastHudTerrCostHtml: '',
      lastRenderSigs: {
        dock: '',
        specialty: '',
        flowPopover: '',
        focusHistory: '',
        customProjects: '',
        todos: '',
        events: '',
        habits: '',
        projects: '',
        shop: '',
        inspector: ''
      }
    };

    var sim = null;
    var renderer = null;
    var resizeObserver = null;
    var fallbackRaf = null;
    var lastFrameTime = 0;

    // ==================== Toast Notifications ====================
    function showToast(text, tone, options) {
      var stack = $('tv6-toast-stack');
      if (!stack || !text) return;
      uiState.toastEmitSeq += 1;
      var undoUid = options && options.undoUid ? String(options.undoUid) : '';
      var el = document.createElement('div');
      el.className = 'tv6-toast' + (tone ? ' is-' + tone : '') + (undoUid ? ' has-action' : '');
      if (undoUid) {
        var msgSpan = document.createElement('span');
        msgSpan.textContent = text;
        el.appendChild(msgSpan);
        var undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'tv6-toast-undo';
        undoBtn.textContent = '↩️ 취소';
        undoBtn.addEventListener('click', function () {
          if (el.parentNode) el.parentNode.removeChild(el);
          if (sim && typeof sim.undoAutoBuild === 'function') {
            var beforeSeq = uiState.toastEmitSeq;
            var res = runUserAction(function () { return sim.undoAutoBuild(undoUid); });
            if (res && res.ok) {
              playSfx('playTaskDone');
              if (uiState.toastEmitSeq === beforeSeq) {
                showToast('↩️ 자동 건설을 취소하고 자원을 환급했습니다.', 'info');
              }
            } else if (uiState.toastEmitSeq === beforeSeq) {
              showToast('이미 취소되었거나 되돌릴 수 없는 건설입니다.', 'warn');
            }
          }
        });
        el.appendChild(undoBtn);
      } else {
        el.textContent = text;
      }
      stack.appendChild(el);
      while (stack.children.length > 3) {
        stack.removeChild(stack.firstChild);
      }
      var durationMs = undoUid ? 6500 : 3000;
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, durationMs);
    }

    // ==================== Pure Visual Era Preview & Ghost Reason Helpers ====================
    function getEffectiveVisualEra(state) {
      var actualEra = Number((state && state.era) || 1);
      if (uiState.previewEra && Number(uiState.previewEra) !== actualEra) {
        return Number(uiState.previewEra);
      }
      return actualEra;
    }

    function syncVisualEraToStageAndAudio(state) {
      if (!state) return;
      var actualEra = Number(state.era || 1);
      if (uiState.previewEra && Number(uiState.previewEra) === actualEra) {
        uiState.previewEra = null;
      }
      var displayEra = getEffectiveVisualEra(state);
      if (uiState.lastAudioEra !== displayEra) {
        uiState.lastAudioEra = displayEra;
        var audio = getAudio();
        if (audio && typeof audio.setEra === 'function') {
          try { audio.setEra(displayEra); } catch (e) { /* ignore */ }
        }
      }
      if (renderer && typeof renderer.setState === 'function') {
        var visualState = uiState.previewEra ? Object.assign({}, state, { era: displayEra }) : state;
        try { renderer.setState(visualState); } catch (_) {}
      }
    }

    function syncPreviewBannerUi(state) {
      var banner = $('tv6-preview-banner');
      var textEl = $('tv6-preview-banner-text');
      if (!banner || !textEl) return;
      var actualEra = Number((state && state.era) || 1);
      var isPreview = Boolean(uiState.previewEra && Number(uiState.previewEra) !== actualEra);
      banner.hidden = !isPreview;
      if (isPreview) {
        var prevInfo = getEraInfo(uiState.previewEra);
        var eraName = prevInfo ? ((prevInfo.icon ? prevInfo.icon + ' ' : '') + prevInfo.name) : (uiState.previewEra + '시대');
        setTextIfChanged(
          textEl,
          '👁️ ' + eraName + ' 미리보기 중 — 경제·해금에 영향 없음'
        );
      }
    }

    function setPreviewEra(eraNum) {
      var st = sim && typeof sim.getState === 'function' ? sim.getState() : null;
      var actualEra = Number((st && st.era) || 1);
      var target = eraNum ? Number(eraNum) : null;
      if (!target || target === actualEra) {
        uiState.previewEra = null;
      } else {
        uiState.previewEra = target;
      }
      syncPreviewBannerUi(st);
      if (st) {
        renderHud(st);
        syncVisualEraToStageAndAudio(st);
      }
    }

    function exitPreviewForAction(toastText) {
      if (!uiState.previewEra) return false;
      uiState.previewEra = null;
      var st = sim && typeof sim.getState === 'function' ? sim.getState() : null;
      syncPreviewBannerUi(st);
      if (st) {
        renderHud(st);
        syncVisualEraToStageAndAudio(st);
      }
      if (toastText) showToast(toastText, 'info');
      return true;
    }

    function hideGhostReasonBadge() {
      var badge = $('tv6-ghost-reason');
      if (badge) badge.hidden = true;
    }

    function updateGhostReasonBadge(info) {
      var badge = $('tv6-ghost-reason');
      var vp = $('tv6-stage-viewport');
      if (!badge || !vp || !info || !info.visible) {
        hideGhostReasonBadge();
        return;
      }
      badge.classList.remove('is-valid', 'is-invalid');
      if (info.valid) {
        badge.classList.add('is-valid');
        if (info.isRoadErase) {
          setTextIfChanged(badge, '🧹 클릭하여 도로 지우기');
        } else if (info.isRoadPaint) {
          setTextIfChanged(badge, '✅ 클릭하여 도로 놓기');
        } else {
          setTextIfChanged(badge, '✅ 클릭하여 배치');
        }
      } else {
        badge.classList.add('is-invalid');
        var reason = info.reason ? String(info.reason) : '배치할 수 없는 위치입니다';
        setTextIfChanged(badge, '🚫 ' + reason);
      }
      badge.hidden = false;
      var rect = vp.getBoundingClientRect();
      var bw = badge.offsetWidth || 130;
      var bh = badge.offsetHeight || 26;
      var relX = (Number(info.clientX) || 0) - rect.left;
      var relY = (Number(info.clientY) || 0) - rect.top;
      var left = relX + 14;
      var top = relY - bh - 12;
      if (left + bw > rect.width - 8) left = relX - bw - 14;
      if (top < 8) top = relY + 18;
      left = Math.max(8, Math.min(Math.max(8, rect.width - bw - 8), left));
      top = Math.max(8, Math.min(Math.max(8, rect.height - bh - 8), top));
      badge.style.left = Math.round(left) + 'px';
      badge.style.top = Math.round(top) + 'px';
    }

    function syncDesktopDensityUi() {
      if (root) {
        root.classList.toggle('is-hud-compact', !!uiState.desktopCompactHud);
        root.classList.toggle('is-panel-collapsed', !!uiState.desktopPanelCollapsed);
        root.classList.toggle('is-dock-collapsed', !!uiState.dockCollapsed);
      }
      var compactBtn = $('tv6-btn-compact-hud');
      if (compactBtn) {
        var compact = !!uiState.desktopCompactHud;
        compactBtn.classList.toggle('is-active', compact);
        compactBtn.setAttribute('aria-pressed', String(compact));
        setTextIfChanged(compactBtn, compact ? '📦 자원 펼치기' : '📦 자원 접기');
      }
      var panelBtn = $('tv6-btn-toggle-panel');
      if (panelBtn) {
        var collapsed = !!uiState.desktopPanelCollapsed;
        panelBtn.classList.toggle('is-active', collapsed);
        panelBtn.setAttribute('aria-pressed', String(collapsed));
        setTextIfChanged(panelBtn, collapsed ? '◨ 패널 열기' : '◧ 패널 접기');
        panelBtn.title = collapsed ? '생산성 패널 열기' : '생산성 패널 접기 (마을 넓게 보기)';
      }
      var dockEl = $('tv6-build-dock') || document.querySelector('.tv6-build-dock');
      if (dockEl) {
        dockEl.classList.toggle('is-dock-collapsed', !!uiState.dockCollapsed);
      }
      var dockCollapseBtn = $('tv6-btn-collapse-dock');
      if (dockCollapseBtn) {
        var dCol = !!uiState.dockCollapsed;
        dockCollapseBtn.classList.toggle('is-collapsed', dCol);
        dockCollapseBtn.setAttribute('aria-pressed', String(dCol));
        setTextIfChanged(dockCollapseBtn, dCol ? '▲ 건설 펼치기' : '▼ 건설 접기');
        dockCollapseBtn.title = dCol ? '건설 카드 목록 펼치기' : '건설 카드 목록 접기 (마을 넓게 보기)';
      }
    }

    // ==================== Resource Net Rate & Flow Popover ====================
    function getNetRate(state, key) {
      if (state && state.resourceFlow && state.resourceFlow[key] && typeof state.resourceFlow[key].netPerMin === 'number') {
        return state.resourceFlow[key].netPerMin;
      }
      if (state && state.rates && typeof state.rates[key] === 'number') {
        return state.rates[key];
      }
      if (state && state.resourceRates && typeof state.resourceRates[key] === 'number') {
        return state.resourceRates[key];
      }
      if (key === 'gold' && state && typeof state.incomePerMin === 'number') {
        return state.incomePerMin;
      }
      return 0;
    }

    function renderFlowPopover(state) {
      var pop = $('tv6-flow-popover');
      if (!pop) return;
      if (!uiState.flowPopoverKey || !state) {
        pop.hidden = true;
        return;
      }
      var key = uiState.flowPopoverKey;
      var meta = getResourceMeta(key);
      var flow = (state.resourceFlow && state.resourceFlow[key]) ? state.resourceFlow[key] : null;
      var icon = (flow && flow.icon) || meta.icon || '';
      var name = (flow && flow.name) || meta.name || key;
      var net = flow && typeof flow.netPerMin === 'number' ? flow.netPerMin : getNetRate(state, key);
      var gross = flow && typeof flow.grossPerMin === 'number'
        ? flow.grossPerMin
        : ((state.grossRates && typeof state.grossRates[key] === 'number') ? state.grossRates[key] : Math.max(0, net));
      var consume = flow && typeof flow.consumePerMin === 'number' ? flow.consumePerMin : Math.max(0, gross - net);
      var producers = flow && Array.isArray(flow.producers) ? flow.producers : [];
      var consumers = flow && Array.isArray(flow.consumers) ? flow.consumers : [];

      var sig = JSON.stringify([
        key,
        Math.round(net * 10),
        Math.round(gross * 10),
        Math.round(consume * 10),
        producers.map(function (p) { return [p.id, p.name, p.count, Math.round((Number(p.perMin) || 0) * 10), p.active !== false ? 1 : 0]; }),
        consumers.map(function (c) { return [c.chainId, c.label, c.buildingNames, Math.round((Number(c.perMin) || 0) * 10)]; })
      ]);
      if (uiState.lastRenderSigs.flowPopover === sig && !pop.hidden) return;
      uiState.lastRenderSigs.flowPopover = sig;

      var titleEl = $('tv6-flow-title');
      var netEl = $('tv6-flow-net');
      var bodyEl = $('tv6-flow-body');

      if (titleEl) setTextIfChanged(titleEl, (icon ? icon + ' ' : '') + name + ' 수급 내역');
      if (netEl) {
        netEl.classList.remove('is-positive', 'is-deficit');
        if (net < -0.04) {
          netEl.classList.add('is-deficit');
          setTextIfChanged(netEl, '▼ -' + formatRate(Math.abs(net)) + '/분');
        } else if (net > 0.04) {
          netEl.classList.add('is-positive');
          setTextIfChanged(netEl, '+' + formatRate(net) + '/분');
        } else {
          setTextIfChanged(netEl, '0/분');
        }
      }

      if (bodyEl) {
        var html = [];
        html.push(
          '<div class="tv6-flow-summary">' +
            '<span>총 생산 <strong style="color:var(--tv6-green-dark)">+' + escapeHtml(formatRate(gross)) + '/분</strong></span>' +
            '<span>가공 소비 <strong style="color:' + (consume > 0.04 ? '#b42318' : 'var(--tv6-ink-muted)') + '">-' + escapeHtml(formatRate(consume)) + '/분</strong></span>' +
          '</div>'
        );

        var prodRows = producers.map(function (p) {
          var pRate = Number(p.perMin) || 0;
          var cnt = Number(p.count) || 0;
          var countLabel = cnt > 1 ? (' ×' + cnt) : '';
          var inactiveTag = p.active === false ? ' (원료 대기)' : '';
          return '<div class="tv6-flow-row">' +
            '<div class="tv6-flow-row-main">' +
              '<span class="tv6-flow-row-name">' + escapeHtml((p.icon ? p.icon + ' ' : '') + (p.name || p.id || '생산처') + countLabel) + '</span>' +
              (p.isChain ? '<span class="tv6-flow-row-sub">♻️ 가공 체인 생산' + escapeHtml(inactiveTag) + '</span>' : '') +
            '</div>' +
            '<span class="tv6-flow-val is-pos">+' + escapeHtml(formatRate(pRate)) + '/분</span>' +
          '</div>';
        }).join('');

        html.push(
          '<div class="tv6-flow-section">' +
            '<div class="tv6-flow-section-title">📈 생산처</div>' +
            '<div class="tv6-flow-list">' + (prodRows || '<div class="tv6-flow-empty">현재 자동 생산 건물 없음</div>') + '</div>' +
          '</div>'
        );

        var consRows = consumers.map(function (c) {
          var cRate = Number(c.perMin) || 0;
          var bNames = Array.isArray(c.buildingNames)
            ? c.buildingNames.filter(Boolean).join(', ')
            : (c.buildingNames ? String(c.buildingNames) : '');
          return '<div class="tv6-flow-row">' +
            '<div class="tv6-flow-row-main">' +
              '<span class="tv6-flow-row-name">' + escapeHtml(c.label || c.chainId || '가공 소비') + '</span>' +
              (bNames ? '<span class="tv6-flow-row-sub">건물: ' + escapeHtml(bNames) + '</span>' : '') +
            '</div>' +
            '<span class="tv6-flow-val is-neg">-' + escapeHtml(formatRate(cRate)) + '/분</span>' +
          '</div>';
        }).join('');

        html.push(
          '<div class="tv6-flow-section">' +
            '<div class="tv6-flow-section-title">📉 소비처 (가공 체인)</div>' +
            '<div class="tv6-flow-list">' + (consRows || '<div class="tv6-flow-empty">현재 자동 소비 없음</div>') + '</div>' +
          '</div>'
        );

        if (net < -0.04) {
          html.push(
            '<div class="tv6-flow-warning">⚠️ 가공 건물의 소비량이 생산량보다 많아 보유량이 빠르게 소모됩니다. 생산 건물을 늘리거나 상회에서 교환해 보세요.</div>'
          );
        }

        bodyEl.innerHTML = html.join('');
      }
      pop.hidden = false;
    }

    function openFlowPopover(resKey) {
      if (!resKey) return;
      if (uiState.flowPopoverKey === resKey) {
        closeFlowPopover();
        return;
      }
      uiState.flowPopoverKey = resKey;
      uiState.lastRenderSigs.flowPopover = '';
      uiState.lastRenderSigs.specialty = '';
      if (sim && typeof sim.getState === 'function') {
        var st = sim.getState();
        renderHud(st);
        renderFlowPopover(st);
      }
    }

    function closeFlowPopover() {
      if (!uiState.flowPopoverKey) return;
      uiState.flowPopoverKey = null;
      uiState.lastRenderSigs.flowPopover = '';
      uiState.lastRenderSigs.specialty = '';
      var pop = $('tv6-flow-popover');
      if (pop) pop.hidden = true;
      if (sim && typeof sim.getState === 'function') {
        renderHud(sim.getState());
      }
    }

    function renderTutorialBar(state) {
      var bar = $('tv6-tutorial-bar');
      if (!bar) return;
      var step = (state && typeof state.tutorialStep === 'number') ? state.tutorialStep : 3;
      if (uiState.tutorialSkippedLocal || step >= 3) {
        bar.hidden = true;
        return;
      }
      bar.hidden = false;
      var defs = [
        { id: 'tv6-tut-step-1', idx: 0, label: '1. 할 일 추가' },
        { id: 'tv6-tut-step-2', idx: 1, label: '2. 완료 체크' },
        { id: 'tv6-tut-step-3', idx: 2, label: '3. 건물 배치·구경' }
      ];
      for (var i = 0; i < defs.length; i++) {
        var el = $(defs[i].id);
        if (!el) continue;
        var isDone = step > defs[i].idx;
        var isCur = step === defs[i].idx;
        el.classList.toggle('is-done', isDone);
        el.classList.toggle('is-current', isCur);
        setTextIfChanged(el, (isDone ? '✅ ' : '') + defs[i].label);
      }
    }

    // Simulation ticks and direct controls share an event stream.
    function runUserAction(action) {
      uiState.actionDepth += 1;
      try {
        return action();
      } finally {
        uiState.actionDepth -= 1;
      }
    }

    // ==================== Build Mode & Selection ====================
    function scrollToStageOnMobile() {
      if (window.innerWidth <= 820) {
        try {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
          window.scrollTo(0, 0);
        }
      }
    }

    function syncRoadUi() {
      var roadBtn = $('tv6-road-mode-btn');
      if (roadBtn) {
        roadBtn.classList.toggle('is-active', !!uiState.roadMode);
        roadBtn.setAttribute('aria-pressed', String(!!uiState.roadMode));
      }
      var bar = $('tv6-road-style-bar');
      if (bar) {
        bar.hidden = !uiState.roadMode;
        Array.from(bar.querySelectorAll('[data-road-style]')).forEach(function (btn) {
          var isSel = btn.getAttribute('data-road-style') === uiState.selectedRoadStyle;
          btn.classList.toggle('is-active', isSel);
          btn.setAttribute('aria-pressed', String(isSel));
        });
      }
    }

    function setRoadMode(active, style) {
      if (style && ROAD_STYLE_LABELS[style]) {
        uiState.selectedRoadStyle = style;
      }
      uiState.roadMode = !!active;
      if (uiState.roadMode) {
        exitPreviewForAction('실제 시대로 돌아가 건설을 진행합니다.');
        if (uiState.dockCollapsed) {
          uiState.dockCollapsed = false;
          try {
            if (window.localStorage) window.localStorage.setItem(DOCK_COLLAPSED_KEY, '0');
          } catch (_) { /* ignore */ }
          syncDesktopDensityUi();
        }
        uiState.selectedBuildId = null;
        uiState.selectedLandmarkId = null;
        setSelectedBuilding(null);
        scrollToStageOnMobile();
      } else {
        hideGhostReasonBadge();
      }
      if (renderer && typeof renderer.setBuildMode === 'function') {
        renderer.setBuildMode(
          uiState.roadMode
            ? (uiState.selectedRoadStyle === 'erase' ? 'road:erase' : ('road_tile:' + uiState.selectedRoadStyle))
            : null
        );
      }
      syncRoadUi();
      var st = sim ? sim.getState() : null;
      updateBuildBanner(st);
      lastDockSig = '';
      uiState.lastRenderSigs.dock = '';
      if (st) renderBuildDock(st);
    }

    function setBuildMode(buildingId) {
      uiState.roadMode = false;
      uiState.selectedBuildId = buildingId || null;
      uiState.selectedLandmarkId = null;
      if (uiState.selectedBuildId) {
        exitPreviewForAction('실제 시대로 돌아가 건설을 진행합니다.');
        setSelectedBuilding(null);
        scrollToStageOnMobile();
      } else {
        hideGhostReasonBadge();
      }
      if (renderer && typeof renderer.setBuildMode === 'function') {
        renderer.setBuildMode(uiState.selectedBuildId);
      }
      syncRoadUi();
      var st = sim ? sim.getState() : null;
      updateBuildBanner(st);
      lastDockSig = '';
      uiState.lastRenderSigs.dock = '';
      uiState.lastRenderSigs.projects = '';
      if (st) {
        renderBuildDock(st);
        renderProjects(st);
      }
    }

    function setLandmarkBuildMode(landmarkId) {
      uiState.roadMode = false;
      uiState.selectedBuildId = null;
      uiState.selectedLandmarkId = landmarkId || null;
      if (uiState.selectedLandmarkId) {
        exitPreviewForAction('실제 시대로 돌아가 건설을 진행합니다.');
        setSelectedBuilding(null);
        scrollToStageOnMobile();
      } else {
        hideGhostReasonBadge();
      }
      if (renderer && typeof renderer.setBuildMode === 'function') {
        renderer.setBuildMode(uiState.selectedLandmarkId ? 'landmark:' + uiState.selectedLandmarkId : null);
      }
      syncRoadUi();
      var st = sim ? sim.getState() : null;
      updateBuildBanner(st);
      lastDockSig = '';
      uiState.lastRenderSigs.dock = '';
      uiState.lastRenderSigs.projects = '';
      if (st) {
        renderBuildDock(st);
        renderProjects(st);
      }
    }

    function findLandmarkState(state, landmarkId) {
      if (state && Array.isArray(state.landmarks)) {
        for (var i = 0; i < state.landmarks.length; i++) {
          if (state.landmarks[i].id === landmarkId) return state.landmarks[i];
        }
      }
      return getLandmarkDef(landmarkId);
    }

    function updateBuildBanner(state) {
      var banner = $('tv6-build-banner');
      var textEl = $('tv6-build-banner-text');
      if (!banner || !textEl) return;
      banner.classList.remove('is-landmark', 'is-road', 'is-eraser');
      if (uiState.roadMode) {
        if (uiState.selectedRoadStyle === 'erase') {
          textEl.textContent = '🧹 지울 도로 타일을 클릭하세요 (다리는 보호됨)';
          banner.classList.add('is-road', 'is-eraser');
        } else {
          var rLabel = ROAD_STYLE_LABELS[uiState.selectedRoadStyle] || '🪨 돌길';
          textEl.textContent = '🛤️ 도로 놓기 [' + rLabel + '] — 초원 클릭으로 이어 붙이기 (ESC 종료)';
          banner.classList.add('is-road');
        }
        banner.hidden = false;
        return;
      }
      if (uiState.selectedLandmarkId) {
        var lm = findLandmarkState(state, uiState.selectedLandmarkId);
        var lmName = (lm && lm.name) || uiState.selectedLandmarkId;
        textEl.textContent = '🏛️ ' + lmName + ' 직접 배치 모드 — 초원 위 원하는 곳을 클릭하세요';
        banner.classList.add('is-landmark');
        banner.hidden = false;
        return;
      }
      if (!uiState.selectedBuildId) {
        banner.hidden = true;
        return;
      }
      var era = state ? state.era : 1;
      var def = getBuildingDef(uiState.selectedBuildId);
      var name = getBuildingEraName(def, era);
      var emoji = def && def.emoji ? def.emoji + ' ' : '';
      var isRiverside = Boolean(def && (
        def.riversideOnly ||
        def.id === 'harbor' ||
        def.id === 'shipyard' ||
        def.id === 'fisherman_hut' ||
        def.id === 'customs_house' ||
        def.id === 'venetian_pier' ||
        def.id === 'steam_dock'
      ));
      textEl.textContent = isRiverside
        ? ('⚓ 강변(강둑)을 따라 [' + emoji + name + '] 배치')
        : ('📍 영토 경계 안의 빈 땅에 [' + emoji + name + '] 배치 (도로·다른 건물 피해서 클릭)');
      banner.hidden = false;
    }

    function clearDemolishConfirm() {
      if (uiState.demolishConfirmTimer) {
        clearTimeout(uiState.demolishConfirmTimer);
        uiState.demolishConfirmTimer = null;
      }
      uiState.demolishConfirmUid = null;
    }

    function setSelectedBuilding(uid) {
      var nextUid = uid || null;
      if (!nextUid || uiState.selectedBuildingUid !== nextUid) {
        clearDemolishConfirm();
      }
      uiState.selectedBuildingUid = nextUid;
      if (renderer && typeof renderer.setSelectedBuilding === 'function') {
        renderer.setSelectedBuilding(uiState.selectedBuildingUid);
      }
      uiState.lastRenderSigs.inspector = '';
      if (sim) renderInspector(sim.getState());
    }

    // ==================== HUD Rendering ====================
    function renderHud(state) {
      if (!state) return;
      var nameEl = $('tv6-village-name');
      if (nameEl && state.villageName) setTextIfChanged(nameEl, state.villageName);

      // Live auto-save badge
      var saveBadge = $('tv6-save-status');
      if (saveBadge && state.lastSavedAt) {
        if (uiState.lastSavedAtSeen !== state.lastSavedAt) {
          uiState.lastSavedAtSeen = state.lastSavedAt;
          var dt = new Date(state.lastSavedAt);
          var hh = String(dt.getHours()).padStart(2, '0');
          var mm = String(dt.getMinutes()).padStart(2, '0');
          var ss = String(dt.getSeconds()).padStart(2, '0');
          var timeLabel = isNaN(dt.getTime()) ? '' : (hh + ':' + mm + ':' + ss);
          setTextIfChanged(saveBadge, '💾 저장됨');
          saveBadge.title = timeLabel ? ('마지막 자동 저장: ' + timeLabel) : '자동 저장됨';
          saveBadge.classList.add('is-pulse');
          if (uiState.savePulseTimer) clearTimeout(uiState.savePulseTimer);
          uiState.savePulseTimer = setTimeout(function () {
            saveBadge.classList.remove('is-pulse');
          }, 650);
        }
      }

      var lvlEl = $('tv6-level-pill');
      setTextIfChanged(lvlEl, 'Lv.' + (state.level || 1));

      var xp = Math.floor(state.xp || 0);
      var xpToNext = Math.max(1, Math.floor(state.xpToNext || 100));
      var xpPct = Math.min(100, Math.round((xp / xpToNext) * 100));
      var xpFill = $('tv6-xp-fill');
      var nextXpWidth = xpPct + '%';
      if (xpFill && xpFill.style.width !== nextXpWidth) xpFill.style.width = nextXpWidth;
      var xpText = $('tv6-xp-text');
      setTextIfChanged(xpText, xp + ' / ' + xpToNext + ' XP');

      // Era stepper (real era marked .is-active; visual preview marked .is-previewing)
      var curEra = Number(state.era || 1);
      if (uiState.previewEra && Number(uiState.previewEra) === curEra) {
        uiState.previewEra = null;
      }
      [1, 2, 3].forEach(function (eraNum) {
        var btn = $('tv6-era-btn-' + eraNum);
        if (btn) {
          var isReal = curEra === eraNum;
          var isPreview = Boolean(uiState.previewEra && Number(uiState.previewEra) === eraNum && !isReal);
          btn.classList.toggle('is-active', isReal);
          btn.classList.toggle('is-previewing', isPreview);
          btn.setAttribute('aria-pressed', String(isReal || isPreview));
        }
      });
      syncPreviewBannerUi(state);

      var res = state.resources || {};
      var eraBtn = $('tv6-btn-advance-era');
      if (eraBtn) {
        var curEraInfo = getEraInfo(curEra);
        if (curEra >= 3 || !curEraInfo || !curEraInfo.nextCost) {
          eraBtn.disabled = true;
          eraBtn.classList.remove('is-short', 'is-ready-pulse');
          uiState.lastHudEraHtml = '';
          setTextIfChanged(eraBtn, '✨ 최고 시대 달성');
          eraBtn.title = '근대 유럽 시대에 도달했습니다';
        } else {
          var nextEraInfo = getEraInfo(curEra + 1);
          var canAdvEra = canAfford(res, curEraInfo.nextCost);
          eraBtn.disabled = false;
          eraBtn.classList.toggle('is-short', !canAdvEra);
          eraBtn.classList.toggle('is-ready-pulse', Boolean(state.eraAdvanceReady));
          var costStr = formatCost(curEraInfo.nextCost);
          var nextEraHtml = '<span>⏳ 시대 진화</span><span class="tv6-btn-cost-chips">' + renderCostChips(curEraInfo.nextCost, res) + '</span>';
          if (uiState.lastHudEraHtml !== nextEraHtml) {
            uiState.lastHudEraHtml = nextEraHtml;
            eraBtn.innerHTML = nextEraHtml;
          }
          eraBtn.title =
            (nextEraInfo ? nextEraInfo.name : '다음 시대') +
            ' 진화 비용: ' +
            costStr +
            (curEraInfo.minLevel ? ' (권장 Lv.' + curEraInfo.minLevel + ')' : '');
        }
      }

      // Resources & Honest Net Rates
      var goldEl = $('tv6-res-gold');
      var woodEl = $('tv6-res-wood');
      var stoneEl = $('tv6-res-stone');
      var popEl = $('tv6-res-pop');
      var incEl = $('tv6-res-income');
      var vibeEl = $('tv6-res-vibe');

      setTextIfChanged(goldEl, Math.floor(res.gold || 0).toLocaleString());
      setTextIfChanged(woodEl, Math.floor(res.wood || 0).toLocaleString());
      setTextIfChanged(stoneEl, Math.floor(res.stone || 0).toLocaleString());
      setTextIfChanged(popEl, Math.floor(state.population || 0).toLocaleString());

      var goldNet = getNetRate(state, 'gold');
      var woodNet = getNetRate(state, 'wood');
      var stoneNet = getNetRate(state, 'stone');
      if (goldNet < -0.04) {
        setTextIfChanged(incEl, '▼ -' + formatRate(Math.abs(goldNet)) + ' G/분');
      } else {
        setTextIfChanged(incEl, '+' + formatRate(Math.max(0, goldNet)) + ' G/분');
      }

      var updateCoreRate = function (rateEl, pillEl, netVal) {
        var isDef = netVal < -0.04;
        var isZero = !isDef && netVal <= 0.04;
        if (rateEl) {
          rateEl.classList.toggle('is-deficit', isDef);
          rateEl.classList.toggle('is-zero', isZero);
          if (isDef) {
            setTextIfChanged(rateEl, '▼ -' + formatRate(Math.abs(netVal)) + '/분');
          } else if (isZero) {
            setTextIfChanged(rateEl, '+0/분');
          } else {
            setTextIfChanged(rateEl, '+' + formatRate(netVal) + '/분');
          }
        }
        if (pillEl) {
          pillEl.classList.toggle('is-deficit', isDef);
        }
      };

      var pillGold = $('tv6-pill-gold');
      var pillWood = $('tv6-pill-wood');
      var pillStone = $('tv6-pill-stone');
      var pillIncome = $('tv6-pill-income');
      updateCoreRate($('tv6-rate-gold'), pillGold, goldNet);
      updateCoreRate($('tv6-rate-wood'), pillWood, woodNet);
      updateCoreRate($('tv6-rate-stone'), pillStone, stoneNet);
      if (pillGold) {
        pillGold.classList.toggle('is-flow-active', uiState.flowPopoverKey === 'gold');
        pillGold.title = '골드 ' + (goldNet < -0.04 ? '▼ -' + formatRate(Math.abs(goldNet)) : '+' + formatRate(Math.max(0, goldNet))) + '/분 · 클릭해 생산·소비 내역 보기';
      }
      if (pillWood) {
        pillWood.classList.toggle('is-flow-active', uiState.flowPopoverKey === 'wood');
        pillWood.title = '목재 ' + (woodNet < -0.04 ? '▼ -' + formatRate(Math.abs(woodNet)) : '+' + formatRate(Math.max(0, woodNet))) + '/분 · 클릭해 생산·소비 내역 보기';
      }
      if (pillStone) {
        pillStone.classList.toggle('is-flow-active', uiState.flowPopoverKey === 'stone');
        pillStone.title = '석재 ' + (stoneNet < -0.04 ? '▼ -' + formatRate(Math.abs(stoneNet)) : '+' + formatRate(Math.max(0, stoneNet))) + '/분 · 클릭해 생산·소비 내역 보기';
      }
      if (pillIncome) {
        pillIncome.classList.toggle('is-deficit', goldNet < -0.04);
        pillIncome.classList.toggle('is-flow-active', uiState.flowPopoverKey === 'gold');
      }

      if (vibeEl) {
        var bonus = state.streakBonus != null ? state.streakBonus : 1;
        var pct = bonus <= 5 ? Math.round(bonus * 100) : Math.round(bonus);
        setTextIfChanged(vibeEl, pct + '%');
      }

      // Territory (Direct Expand when affordable, Reserve/Cancel when short or queued)
      var curStage = Number(state.territoryStage || 1);
      var curTier = getTerritoryInfo(curStage);
      var nextTier = getTerritoryList().find(function (t) { return Number(t.stage) === curStage + 1; });

      var terrCurEl = $('tv6-territory-current');
      setTextIfChanged(terrCurEl, state.territoryName || (curTier ? curTier.name : '작은 개간지'));

      var terrBtn = $('tv6-btn-expand-territory');
      var terrNextLabel = $('tv6-territory-next-label');
      var terrCostEl = $('tv6-territory-cost');
      if (terrBtn && terrNextLabel && terrCostEl) {
        if (!nextTier) {
          terrBtn.disabled = true;
          terrBtn.classList.remove('is-reserve', 'is-queued');
          setTextIfChanged(terrNextLabel, '👑 최대 영토 달성');
          uiState.lastHudTerrCostHtml = '';
          terrCostEl.hidden = true;
        } else {
          var isQueued = !!state.territoryExpandQueued;
          var canExpandNow = canAfford(res, nextTier.cost);
          terrBtn.disabled = false;
          terrBtn.classList.toggle('is-queued', isQueued);
          terrBtn.classList.toggle('is-reserve', !isQueued && !canExpandNow);
          if (isQueued) {
            setTextIfChanged(terrNextLabel, '⏳ 확장 예약됨: ' + nextTier.name + ' (취소)');
            terrBtn.title = '자원이 모이면 자동으로 영토를 확장합니다 (클릭하여 예약 취소)';
          } else if (canExpandNow) {
            setTextIfChanged(terrNextLabel, '🗺️ 영토 확장: ' + nextTier.name);
            terrBtn.title = '지금 바로 영토를 확장합니다';
          } else {
            setTextIfChanged(terrNextLabel, '📌 확장 예약: ' + nextTier.name);
            terrBtn.title = '자원이 부족합니다 — 클릭하여 예약하면 자율 발전이 자원을 아껴 자동 확장합니다';
          }
          var nextTerrCostHtml = renderCostChips(nextTier.cost, res);
          if (uiState.lastHudTerrCostHtml !== nextTerrCostHtml) {
            uiState.lastHudTerrCostHtml = nextTerrCostHtml;
            terrCostEl.innerHTML = nextTerrCostHtml;
          }
          terrCostEl.hidden = false;
        }
      }

      // Active Buff Pills (Festival 2x + Focus Contract 2.5x)
      updateFestivalCountdownUi(state);
      var focusBuffPill = $('tv6-buff-focus-contract');
      if (focusBuffPill) {
        focusBuffPill.hidden = !state.focusBoostReady;
      }

      // Auto-build toggle
      var autoBtn = $('tv6-btn-autobuild');
      if (autoBtn) {
        var isOn = !!state.autoBuild;
        autoBtn.classList.toggle('is-on', isOn);
        autoBtn.setAttribute('aria-pressed', String(isOn));
        var fullLabel = autoBtn.querySelector('.tv6-label-full');
        var shortLabel = autoBtn.querySelector('.tv6-label-short');
        if (fullLabel && shortLabel) {
          setTextIfChanged(fullLabel, isOn ? '🤖 자율 발전: 켜짐' : '🤖 자율 발전: 꺼짐');
          setTextIfChanged(shortLabel, isOn ? '🤖 자율' : '🤖 꺼짐');
        } else {
          setTextIfChanged(autoBtn, isOn ? '🤖 자율 발전: 켜짐' : '🤖 자율 발전: 꺼짐');
        }
      }

      // Auto-build next candidate preview tooltip
      var autoNowBtn = $('tv6-btn-autobuild-now');
      if (autoNowBtn && sim && typeof sim.previewNextAutoBuild === 'function') {
        try {
          var nextAuto = sim.previewNextAutoBuild();
          if (nextAuto && nextAuto.ok && nextAuto.label) {
            var nextCostStr = nextAuto.cost ? formatCost(nextAuto.cost) : '';
            autoNowBtn.title = '지금 자동 건설 · 다음 후보: ' + nextAuto.label +
              (nextCostStr ? ' (' + nextCostStr + ')' : '') +
              (nextAuto.affordable === false ? ' [자원 부족]' : '');
          } else {
            autoNowBtn.title = '지금 자동 건설 실행';
          }
        } catch (_) {
          autoNowBtn.title = '지금 자동 건설 실행';
        }
      }

      // Reserve protection toggle button
      var reserveBtn = $('tv6-btn-reserve-protect');
      if (reserveBtn) {
        var protectOn = !!state.reserveProtection;
        reserveBtn.classList.toggle('is-on', protectOn);
        reserveBtn.setAttribute('aria-pressed', String(protectOn));
        var rFull = reserveBtn.querySelector('.tv6-label-full');
        var rShort = reserveBtn.querySelector('.tv6-label-short');
        if (rFull && rShort) {
          setTextIfChanged(rFull, protectOn ? '🛡️ 확장·진화 보호: 켜짐' : '🛡️ 확장·진화 보호: 꺼짐');
          setTextIfChanged(rShort, protectOn ? '🛡️ 보호 ON' : '🛡️ 보호');
        } else {
          setTextIfChanged(reserveBtn, protectOn ? '🛡️ 확장·진화 보호: 켜짐' : '🛡️ 확장·진화 보호: 꺼짐');
        }
        var resvObj = (state.protectedReserve && typeof state.protectedReserve === 'object') ? state.protectedReserve : null;
        var resvStr = resvObj ? formatCost(resvObj) : '';
        if (protectOn) {
          reserveBtn.title = resvStr
            ? ('확장·진화 보호 켜짐 · 자율 발전이 보호 중인 비용: ' + resvStr)
            : '확장·진화 보호 켜짐 · 다음 영토 확장·시대 진화 비용을 자율 발전이 보호합니다';
        } else {
          reserveBtn.title = resvStr
            ? ('켜두면 다음 영토 확장·시대 진화 비용(' + resvStr + ')을 자율 발전이 쓰지 않고 보호합니다')
            : '켜두면 다음 영토 확장·시대 진화 비용은 자율 발전이 쓰지 않고 보호합니다';
        }
      }

      renderSpecialtyBar(state);
    }

    function renderSpecialtyBar(state) {
      var bar = $('tv6-specialty-bar');
      if (!bar || !state) return;
      var curEra = Number(state.era || 1);
      var res = state.resources || {};
      var allRes = getResourceList();
      var unlocked = allRes.filter(function (r) {
        return !r.core && Number(r.unlockEra || 1) <= curEra;
      });
      var sigParts = [curEra, uiState.flowPopoverKey || ''];
      for (var i = 0; i < unlocked.length; i++) {
        var r = unlocked[i];
        var netRate = getNetRate(state, r.id);
        sigParts.push(r.id + ':' + Math.floor(Number(res[r.id]) || 0) + ':' + Math.round(netRate * 10));
      }
      var sig = sigParts.join('|');
      if (uiState.lastRenderSigs.specialty === sig) return;
      uiState.lastRenderSigs.specialty = sig;

      var chipsHtml = unlocked.map(function (r) {
        var val = Math.floor(Number(res[r.id]) || 0);
        var rate = getNetRate(state, r.id);
        var isDeficit = rate < -0.04;
        var rateStr = isDeficit
          ? ('▼ -' + formatRate(Math.abs(rate)) + '/분')
          : (rate > 0.04 ? ('+' + formatRate(rate) + '/분') : '');
        var isFlowAct = uiState.flowPopoverKey === r.id;
        var title = r.name + ' ' + val.toLocaleString() + (rateStr ? ' (' + rateStr + ')' : '') + ' · 클릭해 생산·소비 내역 보기';
        return '<span class="tv6-spec-chip is-clickable' + (isDeficit ? ' is-deficit' : '') + (isFlowAct ? ' is-flow-active' : '') +
          '" role="button" tabindex="0" data-res-key="' + escapeHtml(r.id) +
          '" title="' + escapeHtml(title) + '">' +
          escapeHtml(r.icon) + ' <span class="tv6-spec-name">' + escapeHtml(r.name) + '</span> <strong>' +
          val.toLocaleString() + '</strong>' +
          (rateStr ? '<span class="tv6-spec-rate' + (isDeficit ? ' is-deficit' : '') + '">' + escapeHtml(rateStr) + '</span>' : '') +
          '</span>';
      }).join('');

      var teaserHtml = '';
      if (curEra < 3) {
        var nextEra = curEra + 1;
        var nextIcons = allRes
          .filter(function (r) { return !r.core && Number(r.unlockEra) === nextEra; })
          .map(function (r) { return r.icon; })
          .join('');
        if (nextIcons) {
          teaserHtml = '<span class="tv6-spec-teaser" title="다음 시대 해금 특산 자원">' +
            nextEra + '시대 해금: ' + escapeHtml(nextIcons) + '</span>';
        }
      }

      bar.innerHTML =
        '<div class="tv6-spec-chips"><span class="tv6-spec-label">시대 특산</span>' +
        chipsHtml + '</div>' + teaserHtml;
    }

    // ==================== Era-Unlocked Build Dock ====================
    function renderBuildFilters(buildings) {
      var filters = $('tv6-build-filters');
      if (!filters) return;
      if (!filters.children.length) {
        var baseCats = getGameData().BUILDING_CATEGORIES || [
          { id: 'living', label: '주거·생활', icon: '🏡' },
          { id: 'craft', label: '생산·공방', icon: '⚒️' },
          { id: 'mill', label: '제분·수력', icon: '⚙️' },
          { id: 'culture', label: '상업·문화', icon: '🎭' }
        ];
        var categories = [
          { id: 'all', label: '전체 (' + buildings.length + ')' },
          { id: 'era_new', icon: '✨', label: '시대 신축', isEraFilter: true }
        ].concat(baseCats);

        filters.innerHTML = categories.map(function (category) {
          var label = (category.icon ? category.icon + ' ' : '') + category.label;
          var extraClass = category.isEraFilter ? ' is-era-filter' : '';
          return '<button type="button" class="tv6-filter-btn' + extraClass + '" data-category="' +
            escapeHtml(category.id) + '" aria-pressed="false">' + escapeHtml(label) + '</button>';
        }).join('');
      }
      Array.from(filters.children).forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.category === uiState.buildCategory));
      });
    }

    function renderBuildDock(state) {
      var grid = $('tv6-build-dock-grid');
      if (!grid || !state) return;

      var era = Number(state.era || 1);
      var buildings = getBuildingList();

      // Cancel build mode if selected building is now locked in the current era
      if (uiState.selectedBuildId) {
        var selDef = getBuildingDef(uiState.selectedBuildId);
        if (selDef && Number(selDef.unlockEra || 1) > era) {
          uiState.selectedBuildId = null;
          if (renderer && typeof renderer.setBuildMode === 'function') {
            renderer.setBuildMode(null);
          }
        }
      }

      var unlockedCount = state.unlockedBuildingCount != null
        ? state.unlockedBuildingCount
        : buildings.filter(function (b) { return Number(b.unlockEra || 1) <= era; }).length;
      var totalCount = state.totalBuildingCount != null ? state.totalBuildingCount : buildings.length;

      var sig = computeDockSig(state) + '|' + unlockedCount + '/' + totalCount;
      if (uiState.lastRenderSigs.dock === sig) return;
      uiState.lastRenderSigs.dock = sig;
      var res = state.resources || {};

      var unlockBadge = $('tv6-dock-unlock-badge');
      if (unlockBadge) {
        unlockBadge.textContent = '해금 ' + unlockedCount + '/' + totalCount + '종';
      }

      var eraInfo = getEraInfo(era);
      var eraTag = $('tv6-dock-era-tag');
      if (eraTag && eraInfo) {
        eraTag.textContent = (eraInfo.icon || '🏰') + ' ' + eraInfo.name + ' 양식';
      }
      renderBuildFilters(buildings);

      // Filter by category and sort: newly unlocked current-era first -> other unlocked -> locked by unlockEra
      var visible = buildings
        .filter(function (building) {
          return matchesCategory(building, uiState.buildCategory);
        })
        .map(function (building, idx) {
          var unlockEra = Number(building.unlockEra || 1);
          var isLocked = unlockEra > era;
          var isCurrentEraNew = !isLocked && unlockEra >= 2 && unlockEra === era;
          var sortGroup = isLocked ? (2 + unlockEra) : (isCurrentEraNew ? 0 : 1);
          return { building: building, idx: idx, unlockEra: unlockEra, isLocked: isLocked, isCurrentEraNew: isCurrentEraNew, sortGroup: sortGroup };
        })
        .sort(function (a, b) {
          if (a.sortGroup !== b.sortGroup) return a.sortGroup - b.sortGroup;
          return a.idx - b.idx;
        });

      var gd = getGameData();
      var pace = (gd && typeof gd.PASSIVE_PACE === 'number' && isFinite(gd.PASSIVE_PACE) && gd.PASSIVE_PACE > 0)
        ? gd.PASSIVE_PACE
        : 0.25;

      grid.innerHTML = visible.map(function (item) {
        var building = item.building;
        var unlockEra = item.unlockEra;
        var isLocked = item.isLocked;
        var selected = !isLocked && uiState.selectedBuildId === building.id;
        var displayEra = isLocked ? unlockEra : era;
        var name = getBuildingEraName(building, displayEra);
        var desc = getBuildingEraDesc(building, displayEra);
        var cost = formatCost(building.cost);

        var badgeHtml = '';
        if (isLocked) {
          badgeHtml = '<span class="tv6-build-lock-badge">🔒 ' + unlockEra + '시대 해금</span>';
        } else if (unlockEra === 2) {
          badgeHtml = '<span class="tv6-build-era-badge">🏛️ 2시대</span>';
        } else if (unlockEra === 3) {
          badgeHtml = '<span class="tv6-build-era-badge">🎩 3시대</span>';
        }

        // Core effects summary directly visible on building card (exact effective /분 rates)
        var fxItems = [];
        var popVal = Number(building.pop) || 0;
        if (popVal > 0) {
          fxItems.push('<span class="tv6-bcard-fx-item is-pop">👥+' + popVal + '</span>');
        }
        var baseGold = Number(building.goldPerMin != null ? building.goldPerMin : building.incomeGold) || 0;
        if (baseGold > 0) {
          var effGold = formatRate(baseGold * pace);
          fxItems.push('<span class="tv6-bcard-fx-item is-gold">🪙+' + effGold + '/분</span>');
        }

        // Exact honest effective production rates for produces & alsoProduces (Era-unlocked, up to 2)
        var prodCandidates = extractProduceEntries(building.produces).concat(extractProduceEntries(building.alsoProduces));
        var prodAdded = 0;
        var seenProdKeys = {};
        for (var pi = 0; pi < prodCandidates.length && prodAdded < 2; pi++) {
          var pEntry = prodCandidates[pi];
          if (!pEntry || !pEntry.key || seenProdKeys[pEntry.key]) continue;
          var pMeta = getResourceMeta(pEntry.key);
          var pUnlockEra = Math.max(Number(pMeta.unlockEra || 1), Number(pEntry.minEra || 1));
          if (pUnlockEra > displayEra) continue;
          seenProdKeys[pEntry.key] = true;
          var effProd = formatRate(pEntry.ratePerMin * pace);
          if (effProd > 0) {
            fxItems.push(
              '<span class="tv6-bcard-fx-item is-prod" title="' +
              escapeHtml((pMeta.name || pEntry.key) + ' +' + effProd + '/분') + '">' +
              escapeHtml((pMeta.icon || '') + '+' + effProd + '/분') + '</span>'
            );
            prodAdded += 1;
          } else if (pMeta.icon || pMeta.name) {
            fxItems.push(
              '<span class="tv6-bcard-fx-item is-prod">' +
              escapeHtml((pMeta.icon || '') + (pMeta.name || pEntry.key)) + '</span>'
            );
            prodAdded += 1;
          }
        }
        var fxHtml = fxItems.length ? '<span class="tv6-bcard-fx">' + fxItems.join('') + '</span>' : '';

        var affordable = !isLocked && canAfford(res, building.cost);
        var chips = isLocked ? '' : renderCostChips(building.cost, res);
        var shortageText = (!isLocked && !affordable) ? formatShortageText(res, building.cost) : '';
        var shortageHtml = shortageText
          ? '<span class="tv6-bcard-shortage">부족: ' + escapeHtml(shortageText) + '</span>'
          : '';

        var cardClass = 'tv6-build-card' +
          (selected ? ' is-selected' : '') +
          (item.isCurrentEraNew ? ' is-era-new' : '') +
          (isLocked ? ' is-locked' : (!affordable ? ' is-unaffordable' : ''));

        var titleText = isLocked
          ? name + ' — ' + unlockEra + '시대 해금 건물 (' + desc + ')'
          : name + ' — ' + desc + ' (' + cost + ')' + (shortageText ? (' · 부족: ' + shortageText) : '');

        return '<button type="button" class="' + cardClass +
          '" data-build-id="' + escapeHtml(building.id) +
          '" data-locked="' + (isLocked ? '1' : '0') +
          '" data-affordable="' + (affordable ? '1' : '0') +
          '" data-unlock-era="' + unlockEra +
          '" aria-pressed="' + selected +
          '" title="' + escapeHtml(titleText) + '">' +
          badgeHtml +
          '<span class="tv6-build-emoji">' + escapeHtml(building.emoji || '🏠') + '</span>' +
          '<span class="tv6-build-name">' + escapeHtml(name) + '</span>' +
          fxHtml +
          (chips ? '<span class="tv6-build-cost">' + chips + '</span>' : '') +
          shortageHtml +
          '</button>';
      }).join('');
      updateBuildBanner(state);
    }

    // ==================== Building Inspector ====================
    function renderInspector(state) {
      var panel = $('tv6-inspector');
      if (!panel) return;
      if (!state || !uiState.selectedBuildingUid) {
        clearDemolishConfirm();
        panel.hidden = true;
        return;
      }

      var list = state.buildings || [];
      var b = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].uid === uiState.selectedBuildingUid) {
          b = list[i];
          break;
        }
      }
      if (!b) {
        clearDemolishConfirm();
        uiState.selectedBuildingUid = null;
        panel.hidden = true;
        return;
      }

      if (uiState.demolishConfirmUid && uiState.demolishConfirmUid !== b.uid) {
        clearDemolishConfirm();
      }

      var era = Number(state.era || 1);
      var typeId = b.type || b.id;
      var def = getBuildingDef(typeId);
      var lmDef = b.isLandmark ? (findLandmarkState(state, b.landmarkId || typeId) || getLandmarkDef(b.landmarkId || typeId)) : null;

      var isBuilding = b.buildProgress != null && b.buildProgress < 1;
      var progressPct = isBuilding ? Math.floor(b.buildProgress * 100) : 100;
      var uCostCheck = !lmDef && def
        ? (sim && typeof sim.getBuildingUpgradeCost === 'function' ? sim.getBuildingUpgradeCost(b) : calcUpgradeCost(def, b.level || 1))
        : null;
      var uShortMask = uCostCheck
        ? getCostEntries(uCostCheck).map(function (e) { return e.key + ':' + ((Number((state.resources || {})[e.key]) || 0) >= e.amount ? 1 : 0); }).join(',')
        : '';
      var isDemConfirm = uiState.demolishConfirmUid === b.uid;
      var sig = b.uid + '|' + era + '|' + b.level + '|' + progressPct + '|' + (state.streakBonus || 1) + '|' + uShortMask + '|' + (isDemConfirm ? '1' : '0');
      if (uiState.lastRenderSigs.inspector === sig) return;
      uiState.lastRenderSigs.inspector = sig;

      var emojiEl = $('tv6-inspector-emoji');
      var nameEl = $('tv6-inspector-name');
      var lvlEl = $('tv6-inspector-lvl');
      var descEl = $('tv6-inspector-desc');
      var statsEl = $('tv6-inspector-stats');
      var upgBtn = $('tv6-btn-upgrade-building');
      var demBtn = $('tv6-btn-demolish-building');

      if (b.isLandmark || lmDef) {
        var lmInfo = lmDef || {};
        var lmBase = getLandmarkDef(b.landmarkId || typeId) || {};
        var lmProduces = lmInfo.produces || lmBase.produces || null;
        var lmPop = lmInfo.bonusPop != null ? lmInfo.bonusPop : (lmBase.bonusPop || 0);
        var lmGold = lmInfo.incomeGold != null ? lmInfo.incomeGold : (lmBase.incomeGold || 0);
        if (emojiEl) emojiEl.textContent = lmInfo.emoji || lmBase.emoji || '🏛️';
        if (nameEl) nameEl.textContent = lmInfo.name || lmBase.name || '기념물';
        if (lvlEl) lvlEl.textContent = progressPct < 100 ? '건설 중 ' + progressPct + '%' : '✅ 완공됨';
        if (descEl) descEl.textContent = lmInfo.desc || lmBase.desc || '영지를 대표하는 기념물 랜드마크입니다.';
        if (statsEl) {
          var lmChips = [
            '<span class="tv6-stat-chip">' + (progressPct < 100 ? '🔨 건설 중 (' + progressPct + '%)' : '🏛️ 완공된 랜드마크') + '</span>'
          ];
          if (lmPop > 0) lmChips.push('<span class="tv6-stat-chip">👥 인구 +' + lmPop + '</span>');
          if (lmGold > 0) lmChips.push('<span class="tv6-stat-chip">📈 +' + lmGold + ' G/분</span>');
          if (lmProduces) {
            var lmProdList = Array.isArray(lmProduces) ? lmProduces : (lmProduces.key ? [lmProduces] : []);
            for (var lpi = 0; lpi < lmProdList.length; lpi++) {
              var lpr = lmProdList[lpi];
              if (!lpr || !lpr.key) continue;
              var lrMeta = getResourceMeta(lpr.key);
              var lrRate = formatRate(lpr.ratePerMin || lpr.rate || 0);
              if (lrRate > 0) {
                lmChips.push('<span class="tv6-stat-chip is-produce">생산: ' +
                  escapeHtml((lrMeta.icon ? lrMeta.icon + ' ' : '') + lrMeta.name) + ' +' + lrRate + '/분</span>');
              }
            }
          }
          statsEl.innerHTML = lmChips.join('');
        }
        if (upgBtn) {
          upgBtn.disabled = false;
          upgBtn.textContent = '🏛️ 랜드마크 탭에서 보기';
        }
        if (demBtn) {
          demBtn.hidden = true;
          demBtn.classList.remove('is-confirm');
        }
      } else {
        var lvl = b.level || 1;
        var maxLvl = (def && def.maxLevel) || 3;
        var bName = getBuildingEraName(def, era);
        var bDesc = getBuildingEraDesc(def, era);
        var income = def && def.incomeGold
          ? Math.round(def.incomeGold * (1 + (lvl - 1) * 0.65) * (1 + (era - 1) * 0.35) * (state.streakBonus || 1))
          : 0;
        var pop = def && def.pop ? Math.round(def.pop * lvl) : 0;

        if (emojiEl) emojiEl.textContent = (def && def.emoji) || '🏠';
        if (nameEl) nameEl.textContent = bName;
        if (lvlEl) lvlEl.textContent = 'Lv.' + lvl;
        if (descEl) {
          descEl.textContent = progressPct < 100 ? '건설 중 (' + progressPct + '%) · ' + bDesc : bDesc;
        }
        if (statsEl) {
          var chips = [];
          if (income > 0) chips.push('<span class="tv6-stat-chip">📈 +' + income + ' G/분</span>');
          if (pop > 0) chips.push('<span class="tv6-stat-chip">👥 인구 +' + pop + '</span>');
          if (def && def.produces) {
            var prodItems = [];
            if (Array.isArray(def.produces)) {
              prodItems = def.produces;
            } else if (def.produces.key) {
              prodItems = [def.produces];
            } else {
              Object.keys(def.produces).forEach(function (pk) {
                var pv = Number(def.produces[pk]) || 0;
                if (pv > 0) prodItems.push({ key: pk, ratePerMin: pv });
              });
            }
            for (var pi = 0; pi < prodItems.length; pi++) {
              var pr = prodItems[pi];
              if (!pr || !pr.key) continue;
              var rMeta = getResourceMeta(pr.key);
              if (Number(rMeta.unlockEra || 1) > era) continue;
              var baseR = Number(pr.ratePerMin || pr.rate || 0);
              if (baseR <= 0) continue;
              var scaledR = formatRate(baseR * (1 + (lvl - 1) * 0.5) * (state.streakBonus || 1));
              chips.push('<span class="tv6-stat-chip is-produce">생산: ' +
                escapeHtml((rMeta.icon ? rMeta.icon + ' ' : '') + rMeta.name) + ' +' + scaledR + '/분</span>');
            }
          }
          if (progressPct < 100) chips.push('<span class="tv6-stat-chip">🔨 ' + progressPct + '%</span>');
          statsEl.innerHTML = chips.join('') || '<span class="tv6-stat-chip">🌿 영지 시설</span>';
        }

        if (upgBtn) {
          if (lvl >= maxLvl) {
            upgBtn.disabled = true;
            upgBtn.classList.remove('is-short');
            upgBtn.textContent = '✨ 최고 레벨 달성';
          } else if (progressPct < 100) {
            upgBtn.disabled = true;
            upgBtn.classList.remove('is-short');
            upgBtn.textContent = '🔨 완공 후 업그레이드 가능';
          } else {
            var uCost = uCostCheck || calcUpgradeCost(def, lvl);
            var canUpg = canAfford(state.resources, uCost);
            upgBtn.disabled = false;
            upgBtn.classList.toggle('is-short', !canUpg);
            upgBtn.innerHTML = '<span>⬆️ 업그레이드</span><span class="tv6-btn-cost-chips">' + renderCostChips(uCost, state.resources) + '</span>';
            upgBtn.title = '업그레이드 비용: ' + formatCost(uCost);
          }
        }

        if (demBtn) {
          demBtn.hidden = false;
          demBtn.classList.toggle('is-confirm', isDemConfirm);
          demBtn.textContent = isDemConfirm
            ? '⚠️ 한 번 더 누르면 철거됩니다 (자재 50% 회수)'
            : '🏚️ 철거 · 재개발 (자재 50% 회수)';
        }
      }

      panel.hidden = false;
    }

    // ==================== Right Productivity Panel ====================
    function syncBgmUi() {
      var audio = getAudio();
      var pill = $('tv6-bgm-pill');
      var btn = $('tv6-bgm-toggle');
      var slider = $('tv6-bgm-vol');
      var st = audio && typeof audio.getState === 'function' ? audio.getState() : { enabled: false, volume: 0.38 };
      var enabled = !!(st && st.enabled);
      if (pill) pill.classList.toggle('is-on', enabled);
      if (btn) {
        btn.classList.toggle('is-on', enabled);
        btn.setAttribute('aria-pressed', String(enabled));
        btn.textContent = enabled ? '🎵 BGM' : '🔇 BGM';
      }
      var mobileBgmBtn = $('tv6-mobile-bgm-toggle');
      if (mobileBgmBtn) {
        mobileBgmBtn.classList.toggle('is-on', enabled);
        mobileBgmBtn.setAttribute('aria-pressed', String(enabled));
        mobileBgmBtn.textContent = enabled ? '🎵' : '🔇';
      }
      if (slider && st && typeof st.volume === 'number') {
        slider.value = String(Math.round(Math.max(0, Math.min(1, st.volume)) * 100));
      }
    }

    var GFX_QUALITY_STORAGE_KEY = 'tdv_gfx_quality_v1';
    var BOOT_GUARD_KEY = 'tdv_boot_guard_v1';
    var bootUltraLiteActive = false;
    var bootGuardSettled = false;

    function readBootGuard() {
      try {
        if (!window.localStorage) return null;
        var raw = window.localStorage.getItem(BOOT_GUARD_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : null;
      } catch (_) {
        return null;
      }
    }

    function writeBootGuard(data) {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(BOOT_GUARD_KEY, JSON.stringify(data));
        }
      } catch (_) {}
    }

    function clearBootGuard() {
      try {
        if (window.localStorage) {
          window.localStorage.removeItem(BOOT_GUARD_KEY);
        }
      } catch (_) {}
    }

    function isUltraLiteActive() {
      return !!(renderer && (typeof renderer.ultraLite === 'boolean' ? renderer.ultraLite : bootUltraLiteActive));
    }

    function getGfxQualityMode() {
      if (renderer && typeof renderer.getQualityMode === 'function') {
        try {
          var mode = renderer.getQualityMode();
          if (mode === 'high' || mode === 'fast') return mode;
        } catch (_) {}
      }
      try {
        var saved = window.localStorage ? window.localStorage.getItem(GFX_QUALITY_STORAGE_KEY) : null;
        if (saved === 'high' || saved === 'fast') return saved;
      } catch (_) {}
      return 'fast';
    }

    function syncGfxQualityUi() {
      var btn = $('tv6-btn-gfx-quality');
      if (!btn) return;
      if (isUltraLiteActive()) {
        btn.textContent = '🛡️ 초경량 안전';
        btn.setAttribute('data-quality', 'ultra-lite');
        btn.setAttribute('aria-pressed', 'false');
        btn.classList.remove('is-active');
        btn.title = '초경량 안전 모드 실행 중 · 클릭하여 일반 쾌적 모드로 복귀';
        return;
      }
      var mode = getGfxQualityMode();
      var isHigh = mode === 'high';
      btn.textContent = isHigh ? '✨ 고화질' : '⚡ 쾌적 화질';
      btn.setAttribute('data-quality', mode);
      btn.setAttribute('aria-pressed', String(isHigh));
      btn.classList.toggle('is-active', isHigh);
      btn.title = isHigh
        ? '그래픽 화질 전환 (현재: 시네마틱 고화질 · 노멀/AO/SSS/강물 반사/블룸/ACES · 클릭하여 쾌적 모드)'
        : '그래픽 화질 전환 (현재: 쾌적 모드 · 커스틱스/프레넬/ACES · 클릭하여 시네마틱 고화질)';
    }

    function renderCustomProjects(state) {
      var listEl = $('tv6-custom-projects-list');
      if (!listEl || !state) return;
      var items = Array.isArray(state.customProjects) ? state.customProjects : [];
      var countEl = $('tv6-cp-count');
      if (countEl) countEl.textContent = String(items.length);

      var sig = JSON.stringify(items.map(function (p) {
        return [p.id, p.title, p.dueDate, p.completed ? 1 : 0, (p.steps || []).map(function (s) {
          return [s.id, s.title, s.done ? 1 : 0];
        })];
      }));
      if (uiState.lastRenderSigs.customProjects === sig) return;
      uiState.lastRenderSigs.customProjects = sig;

      if (!items.length) {
        listEl.innerHTML = '<div class="tv6-empty" style="padding:10px 6px">아직 진행 중인 장기 프로젝트가 없어요. 위의 [+ 새 장기 프로젝트]로 큰 목표를 세워보세요!</div>';
        return;
      }

      listEl.innerHTML = items.map(function (proj) {
        var steps = Array.isArray(proj.steps) ? proj.steps : [];
        var doneCount = steps.filter(function (s) { return !!s.done; }).length;
        var totalCount = steps.length;
        var pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
        var isCompleted = !!proj.completed || (totalCount > 0 && doneCount === totalCount);
        var dday = proj.dueDate ? getDDayBadge(proj.dueDate, isCompleted) : null;

        var stepsHtml = steps.map(function (step) {
          var done = !!step.done;
          return '<button type="button" class="tv6-step-row' + (done ? ' is-done' : '') +
            '" data-cp-id="' + escapeHtml(proj.id) + '" data-cp-step-id="' + escapeHtml(step.id) +
            '" aria-pressed="' + done + '">' +
            '<span class="tv6-check" aria-hidden="true">' + (done ? '✓' : '') + '</span>' +
            '<span>' + escapeHtml(step.title || '') + '</span>' +
            '</button>';
        }).join('');

        return '<div class="tv6-cp-card' + (isCompleted ? ' is-completed' : '') + '" data-cp-card="' + escapeHtml(proj.id) + '">' +
          '<div class="tv6-cp-card-head">' +
            '<div class="tv6-cp-card-title">' + escapeHtml(proj.title || '') + '</div>' +
            '<button type="button" class="tv6-icon-del-btn" data-cp-delete="' + escapeHtml(proj.id) + '" title="프로젝트 삭제" aria-label="프로젝트 삭제">×</button>' +
          '</div>' +
          '<div class="tv6-cp-card-meta">' +
            '<span class="tv6-cp-progress-pill">' + doneCount + '/' + totalCount + ' 단계</span>' +
            '<span class="tv6-cp-reward-chip">' + (isCompleted ? '✅ 대보상 획득' : '🏆 대보상') + '</span>' +
            (dday ? '<span class="tv6-dday-badge ' + dday.cls + '" title="목표일: ' + escapeHtml(proj.dueDate) + '">' + escapeHtml(dday.text) + '</span>' : '') +
          '</div>' +
          '<div class="tv6-project-bar" aria-hidden="true"><div class="tv6-project-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="tv6-project-steps">' + stepsHtml + '</div>' +
          '<form class="tv6-cp-add-step-form" data-cp-add-step="' + escapeHtml(proj.id) + '">' +
            '<input type="text" class="tv6-cp-add-step-input" placeholder="+ 새 단계 추가..." maxlength="60" autocomplete="off" />' +
            '<button type="submit" class="tv6-cp-add-step-btn">+ 추가</button>' +
          '</form>' +
        '</div>';
      }).join('');
    }

    function syncRepeatFormUi(kind) {
      var isOb = kind === 'ob';
      var repeatType = isOb ? uiState.obRepeatType : uiState.todoRepeatType;
      var repeatDays = normalizeWeekdays(isOb ? uiState.obRepeatDays : uiState.todoRepeatDays);
      var groupEl = $(isOb ? 'tv6-ob-repeat-group' : 'tv6-todo-repeat-group');
      var weekdaysEl = $(isOb ? 'tv6-ob-weekdays' : 'tv6-todo-weekdays');
      var dueWrapEl = $(isOb ? 'tv6-ob-due-wrap' : 'tv6-todo-due-wrap');

      if (groupEl) {
        Array.from(groupEl.querySelectorAll('[data-repeat-type]')).forEach(function (btn) {
          var active = btn.getAttribute('data-repeat-type') === repeatType;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }

      if (weekdaysEl) {
        weekdaysEl.hidden = repeatType !== 'weekly';
        Array.from(weekdaysEl.querySelectorAll('[data-weekday]')).forEach(function (btn) {
          var wd = Number(btn.getAttribute('data-weekday'));
          var active = repeatDays.indexOf(wd) >= 0;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
        Array.from(weekdaysEl.querySelectorAll('[data-weekday-preset]')).forEach(function (btn) {
          var p = btn.getAttribute('data-weekday-preset');
          var isMatch = (p === 'weekdays' && isSameWeekdaySet(repeatDays, [1, 2, 3, 4, 5])) ||
            (p === 'weekend' && isSameWeekdaySet(repeatDays, [0, 6]));
          btn.classList.toggle('is-active', isMatch);
        });
      }

      if (dueWrapEl) {
        dueWrapEl.hidden = repeatType !== 'once';
      }

      if (isOb) updateObRewardPreview();
      else updateTodoRewardPreview();
    }

    function updateTodoRewardPreview() {
      var previewEl = $('tv6-todo-reward-preview');
      if (!previewEl) return;
      var durEl = $('tv6-todo-duration');
      var dueEl = $('tv6-todo-due');
      var mins = durEl ? Number(durEl.value) || 60 : 60;
      var due = (uiState.todoRepeatType === 'once' && dueEl) ? dueEl.value.trim() : '';
      var reward = computeTodoRewardPreview(sim, mins, due);
      previewEl.classList.toggle('is-festival-active', Boolean(reward && reward.festivalActive));
      previewEl.innerHTML = formatTodoRewardHtml(reward, true);
    }

    function updateObRewardPreview() {
      var previewEl = $('tv6-ob-reward-preview');
      if (!previewEl) return;
      var durEl = $('tv6-ob-todo-duration');
      var dueEl = $('tv6-ob-todo-due');
      var mins = durEl ? Number(durEl.value) || 60 : 60;
      var due = (uiState.obRepeatType === 'once' && dueEl) ? dueEl.value.trim() : '';
      var reward = computeTodoRewardPreview(sim, mins, due);
      previewEl.classList.toggle('is-festival-active', Boolean(reward && reward.festivalActive));
      previewEl.innerHTML = formatTodoRewardHtml(reward, true);
    }

    function updateEventRewardPreview() {
      var previewEl = $('tv6-event-reward-preview');
      if (!previewEl) return;
      var catEl = $('tv6-event-category');
      var dateEl = $('tv6-event-date');
      var cat = catEl ? catEl.value : 'event';
      var dateStr = dateEl ? dateEl.value.trim() : getTodayIso();
      var curState = (sim && typeof sim.getState === 'function') ? sim.getState() : null;
      var festActive = isStateFestivalActive(curState);
      var rw = applyFestivalToEventReward(computeEventRewardPreview(sim, cat, dateStr), festActive);
      var resSummary = formatEventRewardResources(rw);
      var specialHtml = rw && rw.specialLabel ? (' · <strong>' + escapeHtml(rw.specialLabel) + '</strong>') : '';
      var onTimeHtml = rw && rw.onTimeLabel ? (' <span class="tv6-event-ontime-pill">' + escapeHtml(rw.onTimeLabel) + '</span>') : '';
      var festHtml = (rw && rw.festivalActive) ? ' <span class="tv6-fest-2x-pill">🎆 축제 2×</span>' : '';
      previewEl.classList.toggle('is-festival-active', Boolean(rw && rw.festivalActive));
      previewEl.innerHTML = '예상 보상: ' + escapeHtml(resSummary || '🪙140 🪵35 🪨25 +75XP') + specialHtml + onTimeHtml + festHtml;
    }

    function renderTodoCardHtml(t, isOtherDay, festActive) {
      var isDone = !!(t.done || t.completed);
      var title = t.title || t.text || '';
      var hasDuration = t.durationMinutes != null && Number(t.durationMinutes) > 0;
      var mins = hasDuration ? Number(t.durationMinutes) : (t.difficulty === 'easy' ? 15 : t.difficulty === 'hard' ? 120 : 60);
      var durLabel = formatDurationLabel(mins);
      var rType = t.repeatType || 'once';
      var dday = (rType === 'once' && t.dueDate) ? getTodoDDayBadge(t.dueDate, isDone) : null;
      var rewardObj = null;
      if (!isDone) {
        if (t.reward && typeof t.reward.festivalActive === 'boolean' && t.reward.festivalActive === !!festActive) {
          rewardObj = t.reward;
        } else {
          rewardObj = computeTodoRewardPreview(sim, mins, rType === 'once' ? t.dueDate : '', t.createdDate);
        }
      } else {
        rewardObj = t.reward || (hasDuration || t.dueDate ? computeTodoRewardPreview(sim, mins, rType === 'once' ? t.dueDate : '', t.createdDate) : null);
      }
      var rewardHtml = rewardObj
        ? formatTodoRewardHtml(isDone ? Object.assign({}, rewardObj, { festivalActive: false }) : rewardObj, false)
        : escapeHtml(getDifficultyRewardText(t.difficulty || 'medium'));
      var repeatBadges = renderTodoRepeatBadge(t);

      return (
        '<div class="tv6-item-card tv6-todo-card' +
        (isDone ? ' is-done' : '') +
        (isOtherDay ? ' is-other-day' : '') +
        '" data-todo-id="' +
        escapeHtml(t.id) +
        '" role="button" tabindex="0">' +
        '<span class="tv6-check">' +
        (isDone ? '✓' : '') +
        '</span>' +
        '<div class="tv6-item-main">' +
        '<div class="tv6-item-title">' +
        escapeHtml(title) +
        '</div>' +
        '<div class="tv6-todo-badges">' +
        '<span class="tv6-duration-badge">⏱️ ' + escapeHtml(durLabel) + '</span>' +
        repeatBadges +
        (dday ? '<span class="tv6-dday-badge ' + dday.cls + '" title="목표 날짜: ' + escapeHtml(t.dueDate) + '">' + escapeHtml(dday.text) + '</span>' : '') +
        '</div>' +
        '<div class="tv6-item-meta">' +
        rewardHtml +
        '</div>' +
        '</div>' +
        '<button type="button" class="tv6-icon-del-btn" data-todo-delete="' +
        escapeHtml(t.id) +
        '" title="할 일 삭제" aria-label="할 일 삭제">×</button>' +
        '</div>'
      );
    }

    function renderTodos(state) {
      var container = $('tv6-todo-list');
      if (!container || !state) return;
      var todos = state.todos || [];
      var festActive = isStateFestivalActive(state);
      var sig = getTodayIso() + '|' + (festActive ? 'F2' : 'F1') + '|' + todos
        .map(function (t) {
          var rDays = Array.isArray(t.repeatDays) ? t.repeatDays.join(',') : '';
          return t.id + ':' + (t.done || t.completed ? 1 : 0) + ':' + (t.title || t.text || '') + ':' +
            (t.durationMinutes || '') + ':' + (t.dueDate || '') + ':' +
            (t.repeatType || 'once') + ':' + rDays + ':' + (t.repeatCount || 0) + ':' +
            (t.isScheduledToday === false ? 0 : 1);
        })
        .join('|');
      if (uiState.lastRenderSigs.todos === sig) return;
      uiState.lastRenderSigs.todos = sig;

      if (!todos.length) {
        container.innerHTML = '<div class="tv6-empty">아직 등록된 할 일이 없어요. 위에서 반복 주기·소요 시간을 정해 첫 할 일을 추가해보세요!</div>';
        return;
      }

      var prevDetails = container.querySelector('.tv6-otherday-details');
      var keepOtherOpen = Boolean(prevDetails && prevDetails.open);

      var todayTodos = [];
      var otherDayTodos = [];
      for (var i = 0; i < todos.length; i++) {
        if (todos[i] && todos[i].isScheduledToday === false) {
          otherDayTodos.push(todos[i]);
        } else if (todos[i]) {
          todayTodos.push(todos[i]);
        }
      }

      var htmlParts = [];
      if (todayTodos.length === 0 && otherDayTodos.length > 0) {
        htmlParts.push(
          '<div class="tv6-empty tv6-empty-today">오늘 예정된 할 일은 모두 비어있어요! (아래 다른 요일 예정 ' +
          otherDayTodos.length + '개)</div>'
        );
      } else {
        htmlParts.push(todayTodos.map(function (t) { return renderTodoCardHtml(t, false, festActive); }).join(''));
      }

      if (otherDayTodos.length > 0) {
        htmlParts.push(
          '<details class="tv6-otherday-details"' + (keepOtherOpen ? ' open' : '') + '>' +
            '<summary>📅 다른 요일 예정 (' + otherDayTodos.length + ')</summary>' +
            '<div class="tv6-otherday-list">' +
              otherDayTodos.map(function (t) { return renderTodoCardHtml(t, true, festActive); }).join('') +
            '</div>' +
          '</details>'
        );
      }

      container.innerHTML = htmlParts.join('');
    }

    function renderEvents(state) {
      var container = $('tv6-events-list');
      if (!container || !state) return;
      var events = Array.isArray(state.events) ? state.events : [];
      var curEra = Number(state.era || 1);
      var festActive = isStateFestivalActive(state);

      // Count today + upcoming undone events for tab badge
      var upcomingUndone = 0;
      for (var i = 0; i < events.length; i++) {
        var ev = events[i];
        if (!ev || ev.done) continue;
        var diff = diffCalendarDays(ev.date);
        if (diff === null || diff >= 0) upcomingUndone++;
      }
      var badgeEl = $('tv6-events-badge');
      if (badgeEl) {
        badgeEl.textContent = String(upcomingUndone);
        badgeEl.hidden = upcomingUndone <= 0;
      }
      var mEventsBadge = $('tv6-mnav-events-badge');
      if (mEventsBadge) {
        mEventsBadge.textContent = String(upcomingUndone);
        mEventsBadge.hidden = upcomingUndone <= 0;
      }

      var sig = getTodayIso() + '|' + curEra + '|' + (festActive ? 'F2' : 'F1') + '|' + JSON.stringify(events.map(function (e) {
        var rp = e.rewardPreview;
        var rpKey = rp ? [rp.gold, rp.wood, rp.stone, rp.food, rp.xp, rp.specialLabel, rp.onTimeLabel] : null;
        return [e.id, e.title, e.date, e.time, e.category, e.memo, e.done ? 1 : 0, e.rewardClaimed ? 1 : 0, rpKey];
      }));
      if (uiState.lastRenderSigs.events === sig) return;
      uiState.lastRenderSigs.events = sig;

      if (!events.length) {
        container.innerHTML = '<div class="tv6-empty">아직 등록된 일정이 없어요. 위에서 약속·마감·기념일을 추가해보세요!</div>';
        return;
      }

      var sorted = events.slice().sort(function (a, b) {
        if (!!a.done !== !!b.done) return a.done ? 1 : -1;
        var aKey = (a.date || '9999-99-99') + ' ' + (a.time || '23:59');
        var bKey = (b.date || '9999-99-99') + ' ' + (b.time || '23:59');
        return aKey < bKey ? -1 : (aKey > bKey ? 1 : 0);
      });

      container.innerHTML = sorted.map(function (ev) {
        var isDone = !!ev.done;
        var cat = EVENT_CATEGORY_META[ev.category] || EVENT_CATEGORY_META.event;
        var dday = getDDayBadge(ev.date, isDone);
        var isToday = !isDone && dday && dday.diff === 0;
        var dateLabel = ev.date || '';
        if (ev.time) dateLabel += ' · ' + ev.time;

        var rawRw = (ev.rewardPreview && typeof ev.rewardPreview === 'object')
          ? ev.rewardPreview
          : computeEventRewardPreview(sim, ev.category, ev.date);
        var rw = isDone ? rawRw : applyFestivalToEventReward(rawRw, festActive);
        var specialLabel = rw && rw.specialLabel ? String(rw.specialLabel) : '';
        var rewardRowHtml = '';
        if (isDone) {
          rewardRowHtml = '<div class="tv6-event-reward-row is-claimed">✅ 보상 수령 완료' +
            (specialLabel ? ' (' + escapeHtml(specialLabel) + ')' : '') + '</div>';
        } else {
          var resSummary = formatEventRewardResources(rw);
          rewardRowHtml = '<div class="tv6-event-reward-row">🎁 ' +
            escapeHtml(resSummary) +
            (specialLabel ? ' · <strong>' + escapeHtml(specialLabel) + '</strong>' : '') +
            (rw && rw.onTimeLabel ? ' <span class="tv6-event-ontime-pill">' + escapeHtml(rw.onTimeLabel) + '</span>' : '') +
            (rw && rw.festivalActive ? ' <span class="tv6-fest-2x-pill">🎆 축제 2×</span>' : '') +
            '</div>';
        }

        return '<div class="tv6-event-card' + (isDone ? ' is-done' : '') + (isToday ? ' is-today' : '') + '" data-event-id="' + escapeHtml(ev.id) + '">' +
          '<button type="button" class="tv6-event-check-btn" data-event-toggle="' + escapeHtml(ev.id) + '" aria-pressed="' + isDone + '" aria-label="일정 완료 전환">' +
            '<span class="tv6-check">' + (isDone ? '✓' : '') + '</span>' +
          '</button>' +
          '<div class="tv6-item-main">' +
            '<div class="tv6-event-top-row">' +
              '<span class="tv6-item-title">' + escapeHtml(cat.icon + ' ' + (ev.title || '')) + '</span>' +
              (dday ? '<span class="tv6-dday-badge ' + dday.cls + '">' + escapeHtml(dday.text) + '</span>' : '') +
            '</div>' +
            '<div class="tv6-item-meta">' + escapeHtml(dateLabel) + ' · ' + escapeHtml(cat.label) + '</div>' +
            (ev.memo ? '<div class="tv6-event-memo-text">' + escapeHtml(ev.memo) + '</div>' : '') +
            rewardRowHtml +
          '</div>' +
          '<button type="button" class="tv6-icon-del-btn" data-event-delete="' + escapeHtml(ev.id) + '" title="일정 삭제" aria-label="일정 삭제">×</button>' +
        '</div>';
      }).join('');
    }

    function renderHabits(state) {
      var container = $('tv6-habit-list');
      if (!container || !state) return;

      var shields = Number(state.streakShields) || 0;
      var shieldBar = $('tv6-habit-shield-bar');
      var shieldCountEl = $('tv6-habit-shield-count');
      if (shieldCountEl) shieldCountEl.textContent = String(shields);
      if (shieldBar) shieldBar.classList.toggle('has-shields', shields > 0);

      var habits = state.habits || [];
      var sig = habits
        .map(function (h) {
          return h.id + ':' + (h.doneToday || h.done || h.completed ? 1 : 0) + ':' + (h.streak || 0);
        })
        .join('|');
      if (uiState.lastRenderSigs.habits === sig) return;
      uiState.lastRenderSigs.habits = sig;

      if (!habits.length) {
        container.innerHTML = '<div class="tv6-empty">아직 등록된 습관이 없어요. 위에서 매일 실천할 습관을 추가해보세요!</div>';
        return;
      }

      container.innerHTML = habits
        .map(function (h) {
          var isDone = !!(h.doneToday || h.done || h.completed);
          var title = h.title || h.name || '';
          var streak = h.streak || 0;
          var icon = h.icon || h.emoji || '🌿';
          return (
            '<div class="tv6-item-card' +
            (isDone ? ' is-done' : '') +
            '" data-habit-id="' +
            escapeHtml(h.id) +
            '" role="button" tabindex="0">' +
            '<span class="tv6-check">' +
            (isDone ? '✓' : '') +
            '</span>' +
            '<div class="tv6-item-main">' +
            '<div class="tv6-item-title">' +
            escapeHtml(icon + ' ' + title) +
            '</div>' +
            '<div class="tv6-item-meta">' +
            (isDone ? '오늘 실천 완료 · 영지 활기 상승!' : '오늘 실천하면 연속 활기 보너스가 올라갑니다') +
            '</div>' +
            '</div>' +
            '<span class="tv6-habit-streak">🔥 ' +
            streak +
            '일</span>' +
            '<button type="button" class="tv6-icon-del-btn" data-habit-delete="' +
            escapeHtml(h.id) +
            '" title="습관 삭제" aria-label="습관 삭제">×</button>' +
            '</div>'
          );
        })
        .join('');
    }

    function renderProjects(state) {
      var container = $('tv6-project-list');
      if (!container || !state) return;

      var landmarks = Array.isArray(state.landmarks) ? state.landmarks : [];
      var queue = Array.isArray(state.autoBuildQueue) ? state.autoBuildQueue : [];
      var projects = state.projects || [];

      if (uiState.selectedLandmarkId && landmarks.length) {
        var activeLm = landmarks.find(function (item) { return item.id === uiState.selectedLandmarkId; });
        if (!activeLm || activeLm.status === 'built' || !activeLm.unlocked) {
          uiState.selectedLandmarkId = null;
          if (renderer && typeof renderer.setBuildMode === 'function') {
            renderer.setBuildMode(null);
          }
          updateBuildBanner(state);
        }
      }

      var readyCount = landmarks.filter(function (lm) { return lm.status === 'ready'; }).length;
      var badgeEl = $('tv6-landmark-ready-badge');
      if (badgeEl) {
        badgeEl.textContent = String(readyCount);
        badgeEl.hidden = readyCount <= 0;
      }
      var mLmBadge = $('tv6-mnav-landmark-badge');
      if (mLmBadge) {
        mLmBadge.textContent = String(readyCount);
        mLmBadge.hidden = readyCount <= 0;
      }

      var stats = (state && state.stats && typeof state.stats === 'object') ? state.stats : {};
      var statsSnap = {
        activeDays: Math.max(0, Math.floor(Number(stats.activeDays) || 0)),
        todosCompleted: Math.max(0, Math.floor(Number(stats.todosCompleted) || 0)),
        deepTodosCompleted: Math.max(0, Math.floor(Number(stats.deepTodosCompleted) || 0)),
        longProjectsCompleted: Math.max(0, Math.floor(Number(stats.longProjectsCompleted) || 0)),
        focusTotalMinutes: Math.max(0, Math.floor(Number(stats.focusTotalMinutes) || 0)),
        focusCount: Math.max(0, Math.floor(Number(stats.focusCount) || 0)),
        maxHabitStreak: Math.max(0, Math.floor(Number(stats.maxHabitStreak) || 0))
      };

      var res = (state && state.resources) || {};
      var sig = JSON.stringify({
        s: statsSnap,
        f: uiState.landmarkFilter,
        sel: uiState.selectedLandmarkId,
        q: queue.map(function (q) { return q && q.id; }),
        l: landmarks.map(function (lm) {
          var critSig = Array.isArray(lm.criteria)
            ? lm.criteria.map(function (c) { return [c && (c.label || c.text || ''), !!(c && c.met)]; })
            : null;
          var defB = getLandmarkDef(lm.id) || {};
          var lmCost = lm.cost || defB.cost || null;
          var canAff = lm.status === 'built'
            ? true
            : (lm.affordable !== undefined ? !!lm.affordable : canAfford(res, lmCost));
          var shortKeySig = (lm.status !== 'built' && lmCost)
            ? getCostEntries(lmCost)
                .filter(function (e) { return (Number(res[e.key]) || 0) < e.amount; })
                .map(function (e) { return e.key; })
                .join(',')
            : '';
          return [lm.id, lm.status, lm.queueIndex, lm.buildingUid, lm.progressText || '', critSig, canAff, shortKeySig, lm.project && lm.project.steps];
        }),
        p: landmarks.length ? null : projects.map(function (p) { return [p.id, p.steps]; })
      });
      if (uiState.lastRenderSigs.projects === sig) return;
      uiState.lastRenderSigs.projects = sig;

      // Render Real-Life Productivity Stats Summary Banner
      var statsEl = $('tv6-stats-summary');
      if (statsEl) {
        statsEl.innerHTML =
          '<div class="tv6-stats-head">📊 내 누적 기록</div>' +
          '<div class="tv6-stats-grid">' +
            '<div class="tv6-stat-chip" title="누적 출석 일수">' +
              '<span class="tv6-stat-label">🗓️ 출석</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.activeDays.toLocaleString() + '일</strong>' +
            '</div>' +
            '<div class="tv6-stat-chip" title="완료한 할 일 수">' +
              '<span class="tv6-stat-label">✅ 할 일</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.todosCompleted.toLocaleString() + '회</strong>' +
            '</div>' +
            '<div class="tv6-stat-chip" title="1시간 이상 소요된 깊은 작업 완료 수">' +
              '<span class="tv6-stat-label">⏱️ 깊은작업</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.deepTodosCompleted.toLocaleString() + '회</strong>' +
            '</div>' +
            '<div class="tv6-stat-chip" title="완료한 장기 프로젝트 수">' +
              '<span class="tv6-stat-label">🏆 프로젝트</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.longProjectsCompleted.toLocaleString() + '개</strong>' +
            '</div>' +
            '<div class="tv6-stat-chip" title="누적 집중 시간 및 완료 횟수">' +
              '<span class="tv6-stat-label">🧘 집중</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.focusTotalMinutes.toLocaleString() + '분 <span class="tv6-stat-sub">· ' + statsSnap.focusCount.toLocaleString() + '회</span></strong>' +
            '</div>' +
            '<div class="tv6-stat-chip" title="역대 최장 습관 연속 달성 일수">' +
              '<span class="tv6-stat-label">🔥 최장습관</span>' +
              '<strong class="tv6-stat-val">' + statsSnap.maxHabitStreak.toLocaleString() + '일</strong>' +
            '</div>' +
          '</div>';
      }

      // Render Top Mini Filter Row
      var filtersEl = $('tv6-lm-filters');
      if (filtersEl) {
        var fDefs = [
          { id: 'all', label: '전체 (' + landmarks.length + ')' },
          { id: 'ready', label: '✨ 배치 가능' + (readyCount > 0 ? ' (' + readyCount + ')' : ''), isReady: true },
          { id: 'era1', label: '🏰 중세' },
          { id: 'era2', label: '🏛️ 르네상스' },
          { id: 'era3', label: '🎩 근대' }
        ];
        filtersEl.innerHTML = fDefs.map(function (f) {
          return '<button type="button" class="tv6-lm-filter-btn' + (f.isReady ? ' is-ready-filter' : '') +
            '" data-lm-filter="' + f.id + '" aria-pressed="' + (uiState.landmarkFilter === f.id) + '">' +
            escapeHtml(f.label) + '</button>';
        }).join('');
      }

      // Render Auto-Build Queue Strip
      var queueEl = $('tv6-lm-queue');
      if (queueEl) {
        if (queue.length > 0) {
          var qLabels = queue.map(function (entry, idx) {
            var qid = entry && entry.id ? entry.id : entry;
            var lmInfo = findLandmarkState(state, qid);
            return ((lmInfo && lmInfo.name) || qid) + ' (#' + (idx + 1) + ')';
          });
          var firstId = queue[0] && queue[0].id ? queue[0].id : queue[0];
          queueEl.innerHTML =
            '<div class="tv6-lm-queue-text">🤖 자동건설 대기열: ' + escapeHtml(qLabels.join(', ')) + '</div>' +
            '<div class="tv6-lm-queue-actions">' +
            '<button type="button" class="tv6-lm-btn is-gold" data-lm-queue-action="build-now">✨ 지금 착공</button>' +
            '<button type="button" class="tv6-lm-btn is-ghost" data-lm-queue-action="cancel-first" data-lm-id="' +
            escapeHtml(firstId) + '">취소</button>' +
            '</div>';
          queueEl.hidden = false;
        } else {
          queueEl.hidden = true;
          queueEl.innerHTML = '';
        }
      }

      if (!landmarks.length) {
        container.innerHTML = '<div class="tv6-empty">아직 해금할 랜드마크가 없습니다.</div>';
        return;
      }

      var filtered = landmarks.filter(function (lm) {
        if (uiState.landmarkFilter === 'ready') return lm.status === 'ready';
        if (uiState.landmarkFilter === 'era1') return Number(lm.era) === 1;
        if (uiState.landmarkFilter === 'era2') return Number(lm.era) === 2;
        if (uiState.landmarkFilter === 'era3') return Number(lm.era) === 3;
        return true;
      });

      if (!filtered.length) {
        container.innerHTML = '<div class="tv6-empty">' +
          (uiState.landmarkFilter === 'ready'
            ? '현재 바로 배치할 수 있는 랜드마크가 없습니다. 조건을 달성해 해금해 보세요!'
            : '해당 조건의 랜드마크가 없습니다.') + '</div>';
        return;
      }

      var active = document.activeElement;
      var activeProject = active && active.dataset.projectId;
      var activeStep = active && active.dataset.stepId;

      var statusMeta = {
        locked: { label: '🔒 조건 미달성', cls: 'is-locked' },
        ready: { label: '✨ 해금됨', cls: 'is-ready' },
        queued: { label: '⏳ 자동건설 대기', cls: 'is-queued' },
        built: { label: '✅ 완공됨', cls: 'is-built' }
      };

      container.innerHTML = filtered.map(function (lm) {
        var st = lm.status || 'locked';
        var meta = statusMeta[st] || statusMeta.locked;
        var eraNum = Number(lm.era) || 1;
        var defBase = getLandmarkDef(lm.id) || {};
        var popVal = lm.bonusPop != null ? lm.bonusPop : (defBase.bonusPop || 0);
        var goldVal = lm.incomeGold != null ? lm.incomeGold : (defBase.incomeGold || 0);
        var prod = lm.produces || defBase.produces || null;

        var bonusParts = [];
        if (popVal > 0) bonusParts.push('+' + popVal + ' 인구');
        if (goldVal > 0) bonusParts.push('+' + goldVal + ' G/분');
        if (prod && prod.key) {
          var pm = getResourceMeta(prod.key);
          bonusParts.push((pm.icon || '') + ' ' + pm.name + ' +' + formatRate(prod.ratePerMin || prod.rate || 0) + '/분');
        }

        var stepsHtml = '';
        var proj = lm.project;
        var validSteps = (proj && Array.isArray(proj.steps))
          ? proj.steps.filter(function (s) {
              return s && String(s.title || s.text || s.name || '').trim().length > 0;
            })
          : [];
        if (proj && validSteps.length > 0 && st !== 'built') {
          var doneCount = validSteps.filter(function (s) { return s.done || s.completed; }).length;
          var pct = Math.round((doneCount / validSteps.length) * 100);
          stepsHtml =
            '<div class="tv6-project-bar" aria-hidden="true"><div class="tv6-project-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="tv6-project-steps">' +
            validSteps.map(function (step) {
              var done = Boolean(step.done || step.completed);
              return '<button type="button" class="tv6-step-row' + (done ? ' is-done' : '') +
                '" data-project-id="' + escapeHtml(proj.id) + '" data-step-id="' + escapeHtml(step.id) +
                '" aria-pressed="' + done + '"><span class="tv6-check" aria-hidden="true">' +
                (done ? '✓' : '') + '</span><span>' + escapeHtml(step.title || step.text || step.name || '') +
                '</span></button>';
            }).join('') + '</div>';
        }

        var lmCost = lm.cost || defBase.cost || null;
        var hasCost = Boolean(lmCost && getCostEntries(lmCost).length > 0);
        var canBuildNow = lm.affordable !== undefined ? !!lm.affordable : canAfford(res, lmCost);
        var costRowHtml = (st !== 'built' && hasCost)
          ? '<div class="tv6-lm-cost-row">' +
              '<span class="tv6-lm-cost-label">🏗️ 건설 자원</span>' +
              '<span class="tv6-lm-cost-chips">' + renderCostChips(lmCost, res) + '</span>' +
            '</div>'
          : '';

        var actionHtml = '';
        var isPlacingThis = uiState.selectedLandmarkId === lm.id;
        if (st === 'ready') {
          if (canBuildNow) {
            actionHtml =
              '<div class="tv6-lm-actions">' +
              '<button type="button" class="tv6-lm-btn ' + (isPlacingThis ? 'is-active' : 'is-primary') +
              '" data-lm-action="place" data-lm-id="' + escapeHtml(lm.id) + '">' +
              (isPlacingThis ? '📍 배치 중… (클릭)' : '📍 직접 배치') + '</button>' +
              '<button type="button" class="tv6-lm-btn" data-lm-action="queue" data-lm-id="' +
              escapeHtml(lm.id) + '">🤖 자동건설 추가</button>' +
              '</div>';
          } else {
            actionHtml =
              '<div class="tv6-lm-actions">' +
              '<button type="button" class="tv6-lm-btn is-short-place" data-lm-action="place" data-lm-id="' +
              escapeHtml(lm.id) + '">📍 직접 배치 (자원 부족)</button>' +
              '<button type="button" class="tv6-lm-btn is-gold" data-lm-action="queue" data-lm-id="' +
              escapeHtml(lm.id) + '">🤖 자동건설 추가 (자원 비축)</button>' +
              '</div>';
          }
        } else if (st === 'queued') {
          var qPos = 1;
          for (var qi = 0; qi < queue.length; qi++) {
            var qe = queue[qi];
            if ((qe && qe.id ? qe.id : qe) === lm.id) {
              qPos = qi + 1;
              break;
            }
          }
          var queueStatusText = canBuildNow
            ? ('✨ 착공 준비 완료! (#' + qPos + ')')
            : ('⏳ 자원 비축 중... (#' + qPos + ')');
          actionHtml =
            '<div class="tv6-lm-actions">' +
            '<span class="tv6-lm-status ' + (canBuildNow ? 'is-ready' : 'is-queued') + '" style="margin-left:0">' +
            escapeHtml(queueStatusText) + '</span>' +
            '<button type="button" class="tv6-lm-btn ' +
            (isPlacingThis ? 'is-active' : (canBuildNow ? 'is-primary' : 'is-short-place')) +
            '" data-lm-action="place" data-lm-id="' + escapeHtml(lm.id) + '">' +
            (isPlacingThis ? '📍 배치 중…' : (canBuildNow ? '📍 지금 직접 배치' : '📍 직접 배치 (자원 부족)')) + '</button>' +
            '<button type="button" class="tv6-lm-btn is-ghost" data-lm-action="unqueue" data-lm-id="' +
            escapeHtml(lm.id) + '">취소</button>' +
            '</div>';
        } else if (st === 'built') {
          var builtBonus = bonusParts.length ? ' (' + bonusParts.join(' · ') + ')' : '';
          actionHtml =
            '<div class="tv6-lm-built-row">' +
            '<span>✅ 영지에 건립됨' + escapeHtml(builtBonus) + '</span>' +
            '<button type="button" class="tv6-lm-btn" data-lm-action="inspect" data-lm-id="' +
            escapeHtml(lm.id) + '" data-building-uid="' + escapeHtml(lm.buildingUid || '') + '">🔎 보기</button>' +
            '</div>';
        }

        var hasCriteria = Array.isArray(lm.criteria) && lm.criteria.length > 0;
        var condProgressHtml = '';
        if (st === 'locked') {
          if (hasCriteria) {
            condProgressHtml =
              '<div class="tv6-lm-criteria">' +
              lm.criteria.map(function (c) {
                var isMet = !!(c && c.met);
                var cLabel = (c && (c.label || c.text || c.name)) || '';
                var isEraCrit = /시대$/.test(cLabel);
                var chipText = cLabel;
                if (isEraCrit) {
                  chipText = isMet ? cLabel : (cLabel + ' 필요');
                } else if (c && c.target != null) {
                  var curVal = Math.max(0, Math.floor(Number(c.current) || 0));
                  var tgtVal = Math.max(0, Math.floor(Number(c.target) || 0));
                  var shownVal = Math.min(curVal, tgtVal);
                  chipText = cLabel + ' ' + shownVal + '/' + tgtVal + (c.unit || '');
                }
                var icon = isMet ? '✅ ' : (isEraCrit ? '🔒 ' : '⏳ ');
                return '<span class="tv6-lm-crit ' + (isMet ? 'is-met' : 'is-unmet') + '">' +
                  icon + escapeHtml(chipText) + '</span>';
              }).join('') +
              '</div>';
          } else {
            condProgressHtml =
              (lm.conditionText ? '<div class="tv6-lm-cond">' + escapeHtml(lm.conditionText) + '</div>' : '') +
              (lm.progressText ? '<div class="tv6-lm-progress">📊 ' + escapeHtml(lm.progressText) + '</div>' : '');
          }
        } else if (st !== 'built' && lm.conditionText) {
          condProgressHtml = '<div class="tv6-lm-cond">' + escapeHtml(lm.conditionText) + '</div>';
        }

        return '<div class="tv6-lm-card ' + meta.cls + '" data-landmark-card="' + escapeHtml(lm.id) + '">' +
          '<div class="tv6-lm-head">' +
          '<span class="tv6-lm-name"><span>' + escapeHtml(lm.emoji || '🏛️') + '</span><span>' +
          escapeHtml(lm.name || lm.id) + '</span></span>' +
          '<span class="tv6-lm-era is-era-' + eraNum + '">' + eraNum + '시대</span>' +
          '<span class="tv6-lm-status ' + meta.cls + '">' + escapeHtml(meta.label) + '</span>' +
          '</div>' +
          condProgressHtml +
          costRowHtml +
          (st !== 'built' && bonusParts.length
            ? '<div class="tv6-lm-bonus">' + escapeHtml(bonusParts.join(' · ')) + '</div>'
            : '') +
          stepsHtml +
          actionHtml +
          '</div>';
      }).join('');

      if (activeProject && activeStep) {
        var nextActive = Array.from(container.querySelectorAll('[data-step-id]')).find(function (step) {
          return step.dataset.projectId === activeProject && step.dataset.stepId === activeStep;
        });
        if (nextActive) nextActive.focus({ preventScroll: true });
      }
    }

    function openLandmarkProject(landmarkId, state) {
      switchTab('projects');
      if (uiState.landmarkFilter !== 'all') {
        uiState.landmarkFilter = 'all';
        uiState.lastRenderSigs.projects = '';
        renderProjects(state || (sim ? sim.getState() : null));
      }
      var listEl = $('tv6-project-list');
      if (!listEl) return;
      var card = Array.from(listEl.children).find(function (item) {
        return item.dataset.landmarkCard === String(landmarkId);
      });
      if (card) {
        card.scrollIntoView({ block: 'nearest' });
      }
    }

    // ==================== Focus Timer ====================
    function getDefaultFocusPreset(presets) {
      if (!presets || !presets.length) return null;
      for (var i = 0; i < presets.length; i++) {
        if (presets[i].id === 'pomodoro') return presets[i];
      }
      return presets[0];
    }

    function getSelectedFocusPreset() {
      var presets = getFocusPresets();
      for (var i = 0; i < presets.length; i++) {
        if (presets[i].id === uiState.focusPresetId) return presets[i];
      }
      return getDefaultFocusPreset(presets);
    }

    function renderFocusPanel() {
      var presetsEl = $('tv6-focus-presets');
      var clockEl = $('tv6-focus-clock');
      var statusEl = $('tv6-focus-status');
      var toggleBtn = $('tv6-btn-focus-toggle');
      var rewardEl = $('tv6-focus-reward');

      var presets = getFocusPresets();
      if (!uiState.focusPresetId && presets.length) {
        var defaultPreset = getDefaultFocusPreset(presets);
        if (defaultPreset) {
          uiState.focusPresetId = defaultPreset.id;
          uiState.focusRemainingSec = defaultPreset.seconds;
        }
      }
      var activePreset = getSelectedFocusPreset();

      var curState = (sim && typeof sim.getState === 'function') ? sim.getState() : null;
      var festActive = isStateFestivalActive(curState);
      var festMult = festActive ? 2 : 1;

      if (presetsEl) {
        presetsEl.innerHTML = presets
          .map(function (p) {
            var isDemo = Boolean(p.isDemo || p.id === 'demo' || p.countsForStats === false);
            var isFestBoosted = !isDemo && festActive;
            var displayLabel = isDemo ? String(p.label || '10초 체험').replace(/\s*\([^)]*\)\s*$/, '') : p.label;
            var subText = '';
            if (isDemo) {
              subText = '보상·통계 없음';
            } else {
              var sParts = [];
              if (p.gold) sParts.push('🪙' + Math.round(p.gold * festMult));
              if (p.wood) sParts.push('🪵' + Math.round(p.wood * festMult));
              if (p.stone) sParts.push('🪨' + Math.round(p.stone * festMult));
              if (p.xp) sParts.push('+' + Math.round(p.xp * festMult) + 'XP');
              subText = sParts.join(' ');
            }
            return (
              '<button type="button" class="tv6-preset-btn' +
              (activePreset && p.id === activePreset.id ? ' is-active' : '') +
              (isDemo ? ' is-demo' : '') +
              (isFestBoosted ? ' is-festival-boost' : '') +
              '" data-preset-id="' +
              escapeHtml(p.id) +
              '" aria-pressed="' +
              String(Boolean(activePreset && p.id === activePreset.id)) +
              '">' +
              '<span class="tv6-preset-top"><span>' + escapeHtml(displayLabel) + '</span>' +
              (isFestBoosted ? '<span class="tv6-fest-mini-tag">🎆2×</span>' : '') +
              '</span>' +
              (subText ? '<span class="tv6-preset-sub">' + escapeHtml(subText) + '</span>' : '') +
              '</button>'
            );
          })
          .join('');
      }

      if (clockEl) clockEl.textContent = formatClock(uiState.focusRemainingSec);
      if (statusEl) {
        statusEl.textContent = uiState.focusRunning
          ? '🔥 집중 진행 중! 영지 전체가 황금빛 활기로 채워집니다'
          : '집중을 시작하면 영지 주민들이 활기차게 일합니다';
      }
      if (toggleBtn) {
        toggleBtn.textContent = uiState.focusRunning ? '일시 정지' : '집중 시작';
      }
      if (rewardEl && activePreset) {
        var isDemoPreset = Boolean(activePreset.isDemo || activePreset.id === 'demo' || activePreset.countsForStats === false);
        var mult = isDemoPreset ? 1 : festMult;
        var rParts = [];
        if (activePreset.gold) rParts.push('🪙' + Math.round(activePreset.gold * mult));
        if (activePreset.wood) rParts.push('🪵' + Math.round(activePreset.wood * mult));
        if (activePreset.stone) rParts.push('🪨' + Math.round(activePreset.stone * mult));
        if (activePreset.xp) rParts.push('+' + Math.round(activePreset.xp * mult) + 'XP');
        if (isDemoPreset) {
          rewardEl.textContent = '🧪 타이머 체험 전용 · 보상·통계 없음';
        } else if (rParts.length) {
          rewardEl.innerHTML = '완료 보상: ' + escapeHtml(rParts.join(' ')) +
            (festActive ? ' <span class="tv6-fest-2x-pill">🎆 축제 2×</span>' : '');
        } else {
          rewardEl.textContent = '완료 시 골드·목재·석재와 영지 XP를 획득합니다';
        }
      }
    }

    function formatFocusTimeLabel(ts) {
      if (!ts) return '';
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '';
      var now = new Date();
      var hh = String(d.getHours()).padStart(2, '0');
      var mm = String(d.getMinutes()).padStart(2, '0');
      if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) {
        return hh + ':' + mm;
      }
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hh + ':' + mm;
    }

    function renderFocusHistory(state) {
      var listEl = $('tv6-focus-history-list');
      var countEl = $('tv6-focus-history-count');
      if (!listEl || !state) return;
      var history = Array.isArray(state.focusHistory) ? state.focusHistory : [];
      var sig = history.length + '|' + history.slice(0, 15).map(function (h) {
        return [h.id || '', h.presetId || '', h.completedAt || '', h.gold || 0, h.isDemo ? 1 : 0].join(':');
      }).join('|');
      if (uiState.lastRenderSigs.focusHistory === sig) return;
      uiState.lastRenderSigs.focusHistory = sig;

      if (countEl) setTextIfChanged(countEl, history.length + '회');
      if (!history.length) {
        listEl.innerHTML = '<div class="tv6-focus-history-empty">아직 완료한 집중 기록이 없어요. 위에서 집중 타이머를 완주해 보세요!</div>';
        return;
      }

      var sorted = history.slice().sort(function (a, b) {
        var ta = a && a.completedAt ? new Date(a.completedAt).getTime() : 0;
        var tb = b && b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return tb - ta;
      }).slice(0, 12);

      listEl.innerHTML = sorted.map(function (item) {
        var label = item.label || (item.minutes ? (item.minutes + '분 집중') : '집중 완료');
        var timeStr = formatFocusTimeLabel(item.completedAt);
        var isDemo = Boolean(item.isDemo || item.presetId === 'demo');
        var rwParts = [];
        if (Number(item.gold) > 0) rwParts.push('🪙+' + Math.round(Number(item.gold)));
        if (Number(item.wood) > 0) rwParts.push('🪵+' + Math.round(Number(item.wood)));
        if (Number(item.stone) > 0) rwParts.push('🪨+' + Math.round(Number(item.stone)));
        if (Number(item.xp) > 0) rwParts.push('+' + Math.round(Number(item.xp)) + 'XP');
        var rwHtml = (isDemo && !rwParts.length)
          ? '<span class="tv6-fh-reward is-demo">체험 (보상 없음)</span>'
          : '<span class="tv6-fh-reward">' + escapeHtml(rwParts.join(' ') || '완료') + (isDemo ? ' · 체험' : '') + '</span>';
        return '<div class="tv6-fh-item">' +
          '<div class="tv6-fh-main">' +
            '<span class="tv6-fh-label">' + escapeHtml(label) + '</span>' +
            rwHtml +
          '</div>' +
          (timeStr ? '<span class="tv6-fh-time">' + escapeHtml(timeStr) + '</span>' : '') +
        '</div>';
      }).join('');
    }

    function setFocusRunning(running) {
      uiState.focusRunning = !!running;
      if (sim && typeof sim.setFocusActive === 'function') {
        sim.setFocusActive(uiState.focusRunning);
      }
      if (renderer && typeof renderer.setFocusActive === 'function') {
        renderer.setFocusActive(uiState.focusRunning);
      }
      if (uiState.focusTimerHandle) {
        clearInterval(uiState.focusTimerHandle);
        uiState.focusTimerHandle = null;
      }
      if (uiState.focusRunning) {
        uiState.focusTimerHandle = setInterval(function () {
          uiState.focusRemainingSec -= 1;
          if (uiState.focusRemainingSec <= 0) {
            var preset = getSelectedFocusPreset();
            setFocusRunning(false);
            uiState.focusRemainingSec = preset ? preset.seconds : 1500;
            if (sim && typeof sim.completeFocus === 'function' && preset) {
              runUserAction(function () { return sim.completeFocus(preset.id); });
              playSfx('playFocusDone');
            }
            renderFocusPanel();
            return;
          }
          var clockEl = $('tv6-focus-clock');
          if (clockEl) clockEl.textContent = formatClock(uiState.focusRemainingSec);
        }, 1000);
      }
      renderFocusPanel();
    }

    function selectFocusPreset(presetId) {
      var presets = getFocusPresets();
      var found = presets.find(function (p) { return p.id === presetId; });
      if (!found) return;
      if (uiState.focusRunning) setFocusRunning(false);
      uiState.focusPresetId = found.id;
      uiState.focusRemainingSec = found.seconds;
      renderFocusPanel();
    }

    // ==================== Gold Shop (상회) ====================
    function getFestivalRemainingSec(state) {
      if (!state) return 0;
      if (state.festivalEndsAt && state.festivalEndsAt > 0) {
        return Math.max(0, Math.ceil((state.festivalEndsAt - Date.now()) / 1000));
      }
      return Math.max(0, Number(state.festivalRemainingSec) || 0);
    }

    function updateFestivalCountdownUi(state) {
      var rem = getFestivalRemainingSec(state);
      var isFest = rem > 0;
      var pill = $('tv6-buff-festival');
      var timeEl = $('tv6-buff-festival-time');
      var wasVisible = pill ? !pill.hidden : false;
      if (pill) pill.hidden = !isFest;
      if (isFest) {
        var mmss = formatClock(rem);
        if (timeEl) timeEl.textContent = mmss;
        if (pill) {
          pill.title = '🎆 영지 축제 진행 중 (남은 시간 ' + mmss + ') · 할 일·습관·집중·일정 보상 2배 (건물 방치 수익 제외)';
        }
      }
      var shopStatusEl = $('tv6-shop-festival-status');
      if (shopStatusEl) {
        if (isFest) {
          shopStatusEl.textContent = '진행 중! ' + formatClock(rem) + ' 남음 (할 일·습관·집중·일정 보상 2배 · 방치 제외)';
          shopStatusEl.classList.add('is-live');
        } else {
          shopStatusEl.textContent = '30분간 할 일·습관·집중·일정 보상 2배 (건물 방치 수익 제외)';
          shopStatusEl.classList.remove('is-live');
        }
      }
      if (uiState.lastFestivalActive !== isFest) {
        uiState.lastFestivalActive = isFest;
        updateTodoRewardPreview();
        updateObRewardPreview();
        updateEventRewardPreview();
        renderFocusPanel();
        uiState.lastRenderSigs.todos = '';
        uiState.lastRenderSigs.events = '';
        if (state) {
          renderTodos(state);
          renderEvents(state);
        }
      }
      if (wasVisible && !isFest && sim && typeof sim.getState === 'function') {
        var fresh = sim.getState();
        uiState.lastRenderSigs.shop = '';
        renderShop(fresh);
        syncVisualEraToStageAndAudio(fresh);
      }
    }

    function computeExchangeAmount(res, fromKey, preset) {
      var stock = Math.floor(Number((res || {})[fromKey]) || 0);
      if (preset === 'half') {
        return Math.max(1, Math.floor(stock * 0.5));
      }
      return Math.max(1, Number(preset) || 30);
    }

    function renderShop(state) {
      var container = $('tv6-shop-content');
      if (!container || !state) return;

      // Avoid closing an open native <select> dropdown during background simulation ticks
      var activeEl = document.activeElement;
      if (activeEl && (activeEl.id === 'tv6-ex-from' || activeEl.id === 'tv6-ex-to')) {
        return;
      }

      var filtersEl = $('tv6-shop-filters');
      if (filtersEl) {
        Array.from(filtersEl.querySelectorAll('[data-shop-filter]')).forEach(function (btn) {
          var active = btn.getAttribute('data-shop-filter') === uiState.shopFilter;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }

      var gd = getGameData();
      var boosters = gd.BOOSTERS || {};
      var tradeOffers = Array.isArray(gd.TRADE_OFFERS) ? gd.TRADE_OFFERS : [];
      var upgradesObj = gd.UPGRADES || {};
      var upgradeList = Object.keys(upgradesObj).map(function (k) { return upgradesObj[k]; });
      var seasons = Array.isArray(gd.SEASONS) ? gd.SEASONS : [];

      var res = state.resources || {};
      var gold = Math.floor(Number(res.gold) || 0);
      var curEra = Number(state.era || 1);
      var festRem = getFestivalRemainingSec(state);
      var festActive = festRem > 0;
      var focusReady = !!state.focusBoostReady;
      var shields = Number(state.streakShields) || 0;
      var upgradesState = state.upgrades || {};
      var unlockedSeasons = Array.isArray(state.unlockedSeasons) ? state.unlockedSeasons : ['spring'];
      var activeSeason = state.activeSeason || 'spring';

      var unlockedResources = getResourceList().filter(function (r) {
        return r.id === 'gold' || Number(r.unlockEra || 1) <= curEra;
      });
      var unlockedResIds = unlockedResources.map(function (r) { return r.id; });
      if (unlockedResIds.indexOf(uiState.exFrom) < 0) {
        uiState.exFrom = unlockedResIds.indexOf('food') >= 0 ? 'food' : (unlockedResIds[1] || unlockedResIds[0] || 'food');
      }
      if (unlockedResIds.indexOf(uiState.exTo) < 0) {
        uiState.exTo = unlockedResIds.indexOf('gold') >= 0 ? 'gold' : (unlockedResIds[0] || 'gold');
      }
      if (uiState.exFrom === uiState.exTo && unlockedResIds.length > 1) {
        uiState.exTo = unlockedResIds.find(function (id) { return id !== uiState.exFrom; }) || uiState.exTo;
      }

      var allChains = Array.isArray(state.activeChains) ? state.activeChains : [];
      var unlockedChains = allChains.filter(function (c) { return Number(c.era || c.unlockEra || 1) <= curEra; });

      var sigParts = [
        uiState.shopFilter,
        curEra,
        gold,
        festActive ? 1 : 0,
        focusReady ? 1 : 0,
        shields,
        activeSeason,
        unlockedSeasons.join(','),
        uiState.exFrom,
        uiState.exTo,
        uiState.exPreset,
        upgradeList.map(function (u) { return u.id + ':' + (upgradesState[u.id] || 0); }).join(','),
        unlockedResources.map(function (r) { return r.id + ':' + Math.floor(Number(res[r.id]) || 0); }).join(','),
        unlockedChains.map(function (c) { return c.id + ':' + (c.active ? 2 : (c.buildingsCount > 0 ? 1 : 0)); }).join(',')
      ];
      var sig = sigParts.join('|');
      if (uiState.lastRenderSigs.shop === sig) return;
      uiState.lastRenderSigs.shop = sig;

      var sections = [];
      var f = uiState.shopFilter;

      // 1. Boosters & Streak Shield
      if (f === 'all' || f === 'boosters') {
        var festDef = boosters.festival || { name: '30분 영지 대축제', icon: '🎆', costGold: 1200, desc: '30분간 할 일·습관·집중·일정 보상 2배 (건물 방치 수익 제외)' };
        var fcDef = boosters.focus_contract || { name: '황금 집중 계약', icon: '⏳', costGold: 600, desc: '다음 집중 타이머 완주 시 보상 2.5배!' };
        var shDef = boosters.streak_shield || { name: '습관 스트릭 방패', icon: '🛡️', costGold: 900, maxOwned: 5, desc: '하루 습관을 놓쳐도 연속 기록을 1회 보호합니다.' };
        var maxShields = shDef.maxOwned || 5;

        sections.push(
          '<section class="tv6-shop-section">' +
            '<div class="tv6-shop-section-head"><span>🔥 착수 부스터 & 스트릭 방패</span><span class="tv6-shop-section-sub">보유 🪙' + gold.toLocaleString() + 'G</span></div>' +
            '<div class="tv6-booster-card' + (festActive ? ' is-active' : '') + '">' +
              '<div class="tv6-shop-row-top">' +
                '<span class="tv6-shop-item-title">' + escapeHtml((festDef.icon || '🎆') + ' ' + festDef.name) + '</span>' +
                '<button type="button" class="tv6-shop-btn" data-shop-action="festival"' + (gold < festDef.costGold ? ' disabled' : '') + '>' +
                  (festActive ? '연장 ' : '개막 ') + festDef.costGold.toLocaleString() + 'G</button>' +
              '</div>' +
              '<div class="tv6-shop-status' + (festActive ? ' is-live' : '') + '" id="tv6-shop-festival-status">' +
                (festActive ? ('진행 중! ' + formatClock(festRem) + ' 남음 (할 일·습관·집중·일정 보상 2배 · 방치 제외)') : '30분간 할 일·습관·집중·일정 보상 2배 (건물 방치 수익 제외)') +
              '</div>' +
            '</div>' +
            '<div class="tv6-booster-card' + (focusReady ? ' is-active' : '') + '">' +
              '<div class="tv6-shop-row-top">' +
                '<span class="tv6-shop-item-title">' + escapeHtml((fcDef.icon || '⏳') + ' ' + fcDef.name) + '</span>' +
                '<button type="button" class="tv6-shop-btn" data-shop-action="focus_contract"' + (focusReady || gold < fcDef.costGold ? ' disabled' : '') + '>' +
                  (focusReady ? '체결됨' : (fcDef.costGold.toLocaleString() + 'G')) + '</button>' +
              '</div>' +
              '<div class="' + (focusReady ? 'tv6-shop-status' : 'tv6-shop-item-desc') + '">' +
                (focusReady ? '계약 체결됨! 집중 탭에서 시작하세요 (보상 2.5배)' : escapeHtml(fcDef.desc || '')) +
              '</div>' +
            '</div>' +
            '<div class="tv6-booster-card">' +
              '<div class="tv6-shop-row-top">' +
                '<span class="tv6-shop-item-title">' + escapeHtml((shDef.icon || '🛡️') + ' ' + shDef.name) + '</span>' +
                '<button type="button" class="tv6-shop-btn" data-shop-action="streak_shield"' + (shields >= maxShields || gold < shDef.costGold ? ' disabled' : '') + '>' +
                  (shields >= maxShields ? '최대 보유' : (shDef.costGold.toLocaleString() + 'G')) + '</button>' +
              '</div>' +
              '<div class="tv6-shop-row-top">' +
                '<span class="tv6-shop-item-desc">' + escapeHtml(shDef.desc || '') + '</span>' +
                '<span class="tv6-shop-lvl-pill">보유 ' + shields + '/' + maxShields + '</span>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
      }

      // 2. Riverside Trade Post (Free Bidirectional Exchange + Circular Chains + Quick Gold Trade)
      if (f === 'all' || f === 'trade') {
        var fromKey = uiState.exFrom;
        var toKey = uiState.exTo;
        var fromMeta = getResourceMeta(fromKey);
        var toMeta = getResourceMeta(toKey);
        var fromStock = Math.floor(Number(res[fromKey]) || 0);
        var exAmt = computeExchangeAmount(res, fromKey, uiState.exPreset);
        var exPreview = (sim && typeof sim.previewExchange === 'function')
          ? sim.previewExchange(fromKey, toKey, exAmt)
          : null;
        var outAmt = exPreview && exPreview.outputAmount != null
          ? Number(exPreview.outputAmount)
          : Math.floor(exAmt * 0.9);
        var feePct = exPreview && exPreview.feePct != null ? exPreview.feePct : 10;
        var previewOk = exPreview ? !!exPreview.ok : (fromKey !== toKey && outAmt > 0);
        var hasEnoughStock = fromStock >= exAmt && exAmt > 0;
        var canExecuteEx = previewOk && hasEnoughStock && outAmt > 0;

        var buildOptions = function (selectedId) {
          return unlockedResources.map(function (r) {
            var stock = Math.floor(Number(res[r.id]) || 0);
            var label = (r.icon ? r.icon + ' ' : '') + r.name + ' (' + stock.toLocaleString() + ')';
            return '<option value="' + escapeHtml(r.id) + '"' + (r.id === selectedId ? ' selected' : '') + '>' +
              escapeHtml(label) + '</option>';
          }).join('');
        };

        var exPresets = [
          { id: '10', label: '10' },
          { id: '30', label: '30' },
          { id: '50', label: '50' },
          { id: '100', label: '100' },
          { id: 'half', label: '50% 보유' }
        ];
        var exChipsHtml = exPresets.map(function (p) {
          var isAct = String(uiState.exPreset) === p.id;
          return '<button type="button" class="tv6-exchange-chip' + (isAct ? ' is-active' : '') +
            '" data-ex-amt="' + p.id + '" aria-pressed="' + isAct + '">' + escapeHtml(p.label) + '</button>';
        }).join('');

        var previewText = '';
        var previewShort = false;
        if (!previewOk) {
          previewText = (exPreview && exPreview.reason) ? exPreview.reason : '교환할 수 없는 조합입니다.';
          previewShort = true;
        } else {
          previewText = '예상 교환: ' + (fromMeta.icon ? fromMeta.icon + ' ' : '') + fromMeta.name + ' ' +
            exAmt.toLocaleString() + ' → ' + (toMeta.icon ? toMeta.icon + ' ' : '') + toMeta.name + ' ' +
            outAmt.toLocaleString() + ' (수수료 ' + feePct + '%)';
          if (!hasEnoughStock) {
            previewText += ' · 보유 부족 (' + fromStock.toLocaleString() + ')';
            previewShort = true;
          }
        }

        var exchangeWidgetHtml =
          '<div class="tv6-exchange-card">' +
            '<div class="tv6-exchange-head">' +
              '<span class="tv6-exchange-title">🔄 자유 자원 교환소 (물물교환 · 판매)</span>' +
              '<span class="tv6-exchange-fee">수수료 ' + feePct + '%</span>' +
            '</div>' +
            '<div class="tv6-exchange-row">' +
              '<label class="tv6-exchange-field">' +
                '<span class="tv6-exchange-label">보낼 자원</span>' +
                '<select class="tv6-exchange-select" id="tv6-ex-from" aria-label="보낼 자원">' + buildOptions(fromKey) + '</select>' +
              '</label>' +
              '<button type="button" class="tv6-exchange-swap" data-ex-swap="1" title="보낼 자원 ↔ 받을 자원 맞바꾸기" aria-label="자원 방향 맞바꾸기">⇄</button>' +
              '<label class="tv6-exchange-field">' +
                '<span class="tv6-exchange-label">받을 자원</span>' +
                '<select class="tv6-exchange-select" id="tv6-ex-to" aria-label="받을 자원">' + buildOptions(toKey) + '</select>' +
              '</label>' +
            '</div>' +
            '<div class="tv6-exchange-chips" role="group" aria-label="교환 수량">' + exChipsHtml + '</div>' +
            '<div class="tv6-exchange-foot">' +
              '<div class="tv6-exchange-preview' + (previewShort ? ' is-short' : '') + '">' + escapeHtml(previewText) + '</div>' +
              '<button type="button" class="tv6-shop-btn is-secondary tv6-exchange-submit" data-ex-submit="1"' +
                (canExecuteEx ? '' : ' disabled') + '>교환하기</button>' +
            '</div>' +
          '</div>';

        var chainsHtml = '';
        if (unlockedChains.length > 0) {
          var chainRows = unlockedChains.map(function (c) {
            var isRunning = !!c.active;
            var hasBld = Number(c.buildingsCount) > 0;
            var pillCls = isRunning ? 'is-running' : (hasBld ? 'is-waiting' : 'is-idle');
            var pillText = isRunning ? '가동 중' : (hasBld ? '원료 대기' : '건물 필요');
            return '<div class="tv6-chain-item">' +
              '<span class="tv6-chain-label">' + escapeHtml(c.label || c.name || c.id) + '</span>' +
              '<span class="tv6-chain-pill ' + pillCls + '">' + pillText + '</span>' +
            '</div>';
          }).join('');
          chainsHtml =
            '<div class="tv6-chains-strip">' +
              '<div class="tv6-chains-head"><span>♻️ 마을 자동 가공 순환</span><span class="tv6-chains-sub">' + curEra + '시대 순환 경제</span></div>' +
              '<div class="tv6-chains-list">' + chainRows + '</div>' +
            '</div>';
        }

        var unlockedOffers = tradeOffers.filter(function (o) { return Number(o.unlockEra || 1) <= curEra; });
        var tradeHtml = unlockedOffers.map(function (offer) {
          var meta = getResourceMeta(offer.key);
          var stock = Math.floor(Number(res[offer.key]) || 0);
          var cost1 = Number(offer.costGold) || 0;
          var cost5 = cost1 * 5;
          return (
            '<div class="tv6-trade-card">' +
              '<div class="tv6-trade-head">' +
                '<span>' + escapeHtml((meta.icon || '') + ' ' + (meta.name || offer.key)) + '</span>' +
                '<span class="tv6-trade-stock">보유 ' + stock.toLocaleString() + '</span>' +
              '</div>' +
              '<div class="tv6-trade-rate">+' + offer.amount + ' / ' + cost1.toLocaleString() + 'G</div>' +
              '<div class="tv6-trade-actions">' +
                '<button type="button" class="tv6-trade-btn" data-trade-key="' + escapeHtml(offer.key) + '" data-trade-mult="1"' + (gold < cost1 ? ' disabled' : '') + '>×1 (' + cost1.toLocaleString() + 'G)</button>' +
                '<button type="button" class="tv6-trade-btn" data-trade-key="' + escapeHtml(offer.key) + '" data-trade-mult="5"' + (gold < cost5 ? ' disabled' : '') + '>×5 (' + cost5.toLocaleString() + 'G)</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        sections.push(
          '<section class="tv6-shop-section">' +
            '<div class="tv6-shop-section-head"><span>⚖️ 강변 무역소 &amp; 자유 교환</span><span class="tv6-shop-section-sub">' + curEra + '시대 교역품</span></div>' +
            exchangeWidgetHtml +
            chainsHtml +
            '<div class="tv6-trade-grid">' + tradeHtml + '</div>' +
          '</section>'
        );
      }

      // 3. Permanent Upgrades
      if (f === 'all' || f === 'upgrades') {
        var upgHtml = upgradeList.map(function (u) {
          var lv = Number(upgradesState[u.id]) || 0;
          var isMax = lv >= u.maxLevel;
          var nextCost = (sim && typeof sim.getUpgradeCost === 'function')
            ? sim.getUpgradeCost(u.id)
            : ((state.upgradeCosts && state.upgradeCosts[u.id]) || Math.round(u.baseCost * Math.pow(u.costMult, lv)));
          return (
            '<div class="tv6-upgrade-card">' +
              '<div class="tv6-shop-row-top">' +
                '<span class="tv6-shop-item-title">' + escapeHtml((u.icon || '👑') + ' ' + u.name) + ' <span class="tv6-shop-lvl-pill">Lv.' + lv + '/' + u.maxLevel + '</span></span>' +
                '<button type="button" class="tv6-shop-btn" data-upgrade-id="' + escapeHtml(u.id) + '"' + (isMax || gold < nextCost ? ' disabled' : '') + '>' +
                  (isMax ? 'MAX' : ('강화 ' + nextCost.toLocaleString() + 'G')) + '</button>' +
              '</div>' +
              '<div class="tv6-shop-item-desc">' + escapeHtml(u.desc || '') + '</div>' +
            '</div>'
          );
        }).join('');

        sections.push(
          '<section class="tv6-shop-section">' +
            '<div class="tv6-shop-section-head"><span>👑 영지 영구 업그레이드</span><span class="tv6-shop-section-sub">영구 적용</span></div>' +
            upgHtml +
          '</section>'
        );
      }

      // 4. European 4 Seasons
      if (f === 'all' || f === 'seasons') {
        var seasonHtml = seasons.map(function (s) {
          var isUnlocked = unlockedSeasons.indexOf(s.id) >= 0;
          var isActive = activeSeason === s.id;
          var cost = Number(s.costGold) || 0;
          var btnLabel = isActive ? '적용 중' : (isUnlocked ? '적용하기' : ('해금 ' + cost.toLocaleString() + 'G'));
          var disabled = isActive || (!isUnlocked && gold < cost);
          var btnCls = isUnlocked && !isActive ? 'tv6-shop-btn is-secondary' : 'tv6-shop-btn';
          return (
            '<div class="tv6-season-card' + (isActive ? ' is-active' : '') + '">' +
              '<div>' +
                '<div class="tv6-season-title">' + escapeHtml((s.icon || '🌿') + ' ' + s.name) + '</div>' +
                '<div class="tv6-season-desc">' + escapeHtml(s.desc || '') + '</div>' +
              '</div>' +
              '<button type="button" class="' + btnCls + '" data-season-id="' + escapeHtml(s.id) + '"' + (disabled ? ' disabled' : '') + '>' + btnLabel + '</button>' +
            '</div>'
          );
        }).join('');

        sections.push(
          '<section class="tv6-shop-section">' +
            '<div class="tv6-shop-section-head"><span>🌸🍂❄️ 유럽 4계절 테마</span><span class="tv6-shop-section-sub">3D 영지 풍경</span></div>' +
            '<div class="tv6-season-grid">' + seasonHtml + '</div>' +
          '</section>'
        );
      }

      container.innerHTML = sections.join('');
    }

    // ==================== Tabs & Mobile Navigation ====================
    function syncMobileNavUi() {
      if (root) {
        root.classList.toggle('is-mobile-build', !!uiState.mobileBuildView);
      }
      var nav = $('tv6-mobile-nav');
      if (!nav) return;
      var activeKey = uiState.mobileBuildView ? 'build' : uiState.activeTab;
      Array.from(nav.querySelectorAll('[data-mobile-nav]')).forEach(function (btn) {
        var isAct = btn.getAttribute('data-mobile-nav') === activeKey;
        btn.classList.toggle('is-active', isAct);
        btn.setAttribute('aria-pressed', String(isAct));
      });
    }

    function switchTab(tabName) {
      uiState.activeTab = tabName;
      uiState.mobileBuildView = false;
      ['todos', 'events', 'habits', 'focus', 'projects', 'shop'].forEach(function (name) {
        var btn = $('tv6-tab-' + name);
        var pane = $('tv6-pane-' + name);
        var active = name === tabName;
        if (btn) {
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
          btn.tabIndex = active ? 0 : -1;
        }
        if (pane) pane.hidden = !active;
      });
      syncMobileNavUi();
    }

    // ==================== Local Account Auth Modal ====================
    function isGuestSession(user) {
      if (user && (user.isGuest || user.id === '__guest__')) return true;
      var auth = getAuth();
      if (!user && auth && typeof auth.isGuest === 'function') {
        try { return Boolean(auth.isGuest()); } catch (_) { return false; }
      }
      return false;
    }

    function canCloseAuthModal() {
      var auth = getAuth();
      return Boolean(auth && typeof auth.getCurrentUser === 'function' && auth.getCurrentUser());
    }

    function updateUserBadge(user) {
      var badge = $('tv6-user-badge');
      var logoutBtn = $('tv6-btn-logout');
      var guest = isGuestSession(user);
      if (badge) {
        if (guest) {
          badge.textContent = '👤 게스트 (계정 연결)';
          badge.title = '클릭하여 계정을 만들고 현재 게스트 영지를 이어받기';
          badge.setAttribute('role', 'button');
          badge.setAttribute('tabindex', '0');
          badge.classList.add('is-guest-link');
        } else {
          var label = user ? (user.displayName || user.id || '영주') : '게스트';
          badge.textContent = '👤 ' + label;
          badge.title = user ? ('로그인된 계정: ' + label) : '현재 로그인된 계정 없음';
          badge.removeAttribute('role');
          badge.removeAttribute('tabindex');
          badge.classList.remove('is-guest-link');
        }
      }
      if (logoutBtn) {
        if (guest) {
          logoutBtn.textContent = '🔑 계정 만들기';
          logoutBtn.title = '계정을 만들어 현재 게스트 영지를 안전하게 연결하기';
        } else {
          logoutBtn.textContent = '🚪 로그아웃';
          logoutBtn.title = '로그아웃 / 계정 전환';
        }
      }
    }

    function setAuthError(msg) {
      var errEl = $('tv6-auth-error');
      if (!errEl) return;
      var text = msg ? String(msg).trim() : '';
      errEl.textContent = text;
      errEl.hidden = !text;
    }

    function renderAuthQuickAccounts() {
      var listEl = $('tv6-auth-quick-list');
      if (!listEl) return;
      var auth = getAuth();
      var accounts = (auth && typeof auth.listAccounts === 'function') ? (auth.listAccounts() || []) : [];
      if (uiState.authMode !== 'login' || !accounts.length) {
        listEl.hidden = true;
        listEl.innerHTML = '';
        return;
      }
      var chipsHtml = accounts.map(function (acc) {
        var accId = acc && acc.id ? String(acc.id) : '';
        var disp = (acc && acc.displayName) ? String(acc.displayName) : accId;
        if (!accId) return '';
        return '<button type="button" class="tv6-auth-quick-chip" data-auth-quick-id="' + escapeHtml(accId) + '">👤 ' + escapeHtml(disp) + '</button>';
      }).join('');
      if (!chipsHtml) {
        listEl.hidden = true;
        listEl.innerHTML = '';
        return;
      }
      listEl.innerHTML =
        '<div class="tv6-auth-quick-label">저장된 계정 빠른 선택</div>' +
        '<div class="tv6-auth-quick-chips">' + chipsHtml + '</div>';
      listEl.hidden = false;
    }

    function setAuthMode(mode, options) {
      var nextMode = mode === 'login' ? 'login' : 'signup';
      uiState.authMode = nextMode;
      var isLogin = nextMode === 'login';

      var signupTab = $('tv6-auth-tab-signup');
      var loginTab = $('tv6-auth-tab-login');
      if (signupTab) {
        signupTab.classList.toggle('is-active', !isLogin);
        signupTab.setAttribute('aria-selected', String(!isLogin));
      }
      if (loginTab) {
        loginTab.classList.toggle('is-active', isLogin);
        loginTab.setAttribute('aria-selected', String(isLogin));
      }

      var pwInput = $('tv6-auth-pw');
      if (pwInput) {
        pwInput.setAttribute('autocomplete', isLogin ? 'current-password' : 'new-password');
      }

      var pw2Wrap = $('tv6-auth-pw2-wrap');
      if (pw2Wrap) pw2Wrap.hidden = isLogin;

      var legacyWrap = $('tv6-auth-legacy-wrap');
      var legacyCheck = $('tv6-auth-adopt-legacy');
      var auth = getAuth();
      var curUser = (auth && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
      var hasAdoptable = Boolean(
        auth && (
          (typeof auth.hasAdoptableSave === 'function' && auth.hasAdoptableSave()) ||
          (typeof auth.hasLegacySave === 'function' && auth.hasLegacySave()) ||
          isGuestSession(curUser)
        )
      );
      var shouldPrecheck = Boolean(
        hasAdoptable && (
          (options && options.precheckAdopt) ||
          isGuestSession(curUser)
        )
      );
      if (legacyCheck) legacyCheck.checked = !isLogin && shouldPrecheck;
      if (legacyWrap) legacyWrap.hidden = isLogin || !hasAdoptable;

      var submitBtn = $('tv6-auth-submit');
      if (submitBtn) {
        submitBtn.textContent = isLogin ? '🔑 로그인' : '✨ 새 계정 만들고 시작하기';
      }

      var closeBtn = $('tv6-auth-close');
      if (closeBtn) closeBtn.hidden = !canCloseAuthModal();

      var guestBtn = $('tv6-auth-guest-btn');
      var guestDiv = $('tv6-auth-guest-divider');
      var alreadyGuest = isGuestSession(curUser);
      if (guestBtn) {
        guestBtn.hidden = false;
        guestBtn.textContent = alreadyGuest ? '👤 게스트로 계속 둘러보기' : '👤 로그인 없이 게스트로 바로 시작';
      }
      if (guestDiv) guestDiv.hidden = false;

      setAuthError('');
      renderAuthQuickAccounts();
    }

    function openAuthModal(preferredMode, options) {
      var modal = $('tv6-auth-modal');
      if (!modal) return;
      var auth = getAuth();
      var accounts = (auth && typeof auth.listAccounts === 'function') ? (auth.listAccounts() || []) : [];
      var targetMode = preferredMode === 'login' || preferredMode === 'signup'
        ? preferredMode
        : (accounts.length > 0 ? 'login' : 'signup');

      uiState.authOpen = true;
      var obModal = $('tv6-onboarding-modal');
      if (obModal) {
        uiState.onboardingOpen = false;
        obModal.hidden = true;
      }
      var offlineModal = $('tv6-offline-modal');
      if (offlineModal) {
        uiState.offlineReportOpen = false;
        offlineModal.hidden = true;
      }

      var pwEl = $('tv6-auth-pw');
      var pw2El = $('tv6-auth-pw2');
      var legacyCheck = $('tv6-auth-adopt-legacy');
      if (pwEl) pwEl.value = '';
      if (pw2El) pw2El.value = '';
      if (legacyCheck) legacyCheck.checked = false;

      setAuthMode(targetMode, options);
      modal.hidden = false;

      var idEl = $('tv6-auth-id');
      if (idEl) {
        setTimeout(function () {
          try { idEl.focus(); } catch (e) { /* ignore */ }
        }, 30);
      }
    }

    function closeAuthModal() {
      uiState.authOpen = false;
      var modal = $('tv6-auth-modal');
      if (modal) modal.hidden = true;
      var pwEl = $('tv6-auth-pw');
      var pw2El = $('tv6-auth-pw2');
      if (pwEl) pwEl.value = '';
      if (pw2El) pw2El.value = '';
      setAuthError('');
    }

    function resetRenderCaches() {
      lastDockSig = '';
      uiState.lastSavedAtSeen = null;
      uiState.lastOfflineReportSig = '';
      uiState.lastFestivalActive = null;
      Object.keys(uiState.lastRenderSigs).forEach(function (k) {
        uiState.lastRenderSigs[k] = '';
      });
    }

    function onAuthSuccess(user, opts) {
      if (!user) return;
      var isGuestEntry = Boolean((opts && opts.isGuestEntry) || isGuestSession(user));
      closeAuthModal();
      uiState.previewEra = null;
      uiState.tutorialSkippedLocal = false;
      closeFlowPopover();
      setBuildMode(null);
      setSelectedBuilding(null);
      setFocusRunning(false);
      uiState.onboardingDismissedLocal = isGuestEntry;
      uiState.onboardingOpen = false;
      var obNameInput = $('tv6-ob-village-name');
      if (obNameInput) obNameInput.value = '';
      resetRenderCaches();
      updateUserBadge(user);

      var nextState = null;
      if (sim && typeof sim.switchAccountStorage === 'function') {
        nextState = sim.switchAccountStorage(user.storageKey);
      }
      if (!nextState && sim && typeof sim.getState === 'function') {
        nextState = sim.getState();
      }
      if (isGuestEntry && nextState && !nextState.onboardingCompleted && sim && typeof sim.completeOnboarding === 'function') {
        runUserAction(function () { return sim.completeOnboarding(); });
        nextState = typeof sim.getState === 'function' ? sim.getState() : nextState;
      }
      if (nextState) {
        if (
          renderer &&
          typeof renderer.stampPath === 'function' &&
          Array.isArray(nextState.initialPaths)
        ) {
          nextState.initialPaths.forEach(function (pt) {
            if (pt && typeof pt.x === 'number' && typeof pt.z === 'number') {
              try { renderer.stampPath(pt.x, pt.z, pt.strength != null ? pt.strength : 0.7); } catch (_) {}
            }
          });
        }
        handleStateChange(nextState);
        if (!isGuestEntry) syncOnboardingModal(nextState);
      }

      playSfx('playTaskDone');
      if (isGuestEntry) {
        showToast('👤 게스트로 영지에 입장했습니다! 언제든 우측 상단에서 계정을 연결할 수 있어요.', 'success');
      } else {
        showToast('👋 ' + (user.displayName || user.id) + '님, 환영합니다!', 'success');
      }
    }

    function handleLogout() {
      if (sim && typeof sim.saveToStorage === 'function') {
        try { sim.saveToStorage(); } catch (e) { /* ignore */ }
      }
      var auth = getAuth();
      if (auth && typeof auth.logout === 'function') {
        auth.logout();
      }
      if (sim && typeof sim.switchAccountStorage === 'function') {
        sim.switchAccountStorage(null);
      }
      uiState.previewEra = null;
      closeFlowPopover();
      setFocusRunning(false);
      setBuildMode(null);
      setSelectedBuilding(null);
      if (uiState.stageFullscreen) setStageFullscreen(false);

      var hudEl = $('tv6-hud');
      var mobileHudToggle = $('tv6-mobile-hud-toggle');
      if (uiState.mobileHudExpanded && hudEl && mobileHudToggle) {
        uiState.mobileHudExpanded = false;
        hudEl.classList.remove('is-hud-expanded');
        mobileHudToggle.classList.remove('is-expanded');
        mobileHudToggle.setAttribute('aria-expanded', 'false');
        mobileHudToggle.textContent = '⚙️ 더보기';
      }

      var obModal = $('tv6-onboarding-modal');
      uiState.onboardingOpen = false;
      if (obModal) obModal.hidden = true;

      var offlineModal = $('tv6-offline-modal');
      uiState.offlineReportOpen = false;
      uiState.lastOfflineReportSig = '';
      if (offlineModal) offlineModal.hidden = true;

      updateUserBadge(null);
      var idEl = $('tv6-auth-id');
      if (idEl) idEl.value = '';
      openAuthModal('login');
      showToast('🚪 로그아웃되었습니다.', 'info');
    }

    // ==================== Onboarding Setup Modal ====================
    function renderOnboardingLists(state) {
      var todoListEl = $('tv6-ob-todo-list');
      if (todoListEl) {
        var todos = (state && Array.isArray(state.todos)) ? state.todos : [];
        if (!todos.length) {
          todoListEl.innerHTML = '<div class="tv6-ob-empty">추가된 할 일이 아직 없어요. 위에서 첫 할 일을 등록해보세요!</div>';
        } else {
          todoListEl.innerHTML = todos.map(function (t) {
            var durLabel = formatDurationLabel(t.durationMinutes || 60);
            var rType = t.repeatType || 'once';
            var dday = (rType === 'once' && t.dueDate) ? getTodoDDayBadge(t.dueDate, false) : null;
            var repBadge = renderTodoRepeatBadge(t);
            return '<div class="tv6-ob-todo-row">' +
              '<span class="tv6-ob-todo-name">' + escapeHtml(t.title || t.text || '') + '</span>' +
              '<span class="tv6-duration-badge">⏱️ ' + escapeHtml(durLabel) + '</span>' +
              repBadge +
              (dday ? '<span class="tv6-dday-badge ' + dday.cls + '">' + escapeHtml(dday.text) + '</span>' : '') +
              '<button type="button" class="tv6-icon-del-btn" data-ob-todo-del="' + escapeHtml(t.id) + '" title="삭제" aria-label="할 일 삭제">×</button>' +
            '</div>';
          }).join('');
        }
      }

      var habitListEl = $('tv6-ob-habit-list');
      if (habitListEl) {
        var habits = (state && Array.isArray(state.habits)) ? state.habits : [];
        if (!habits.length) {
          habitListEl.innerHTML = '';
        } else {
          habitListEl.innerHTML = habits.map(function (h) {
            return '<span class="tv6-ob-habit-chip">' +
              '<span>' + escapeHtml((h.icon || '🌿') + ' ' + (h.title || h.name || '')) + '</span>' +
              '<button type="button" class="tv6-ob-chip-del" data-ob-habit-del="' + escapeHtml(h.id) + '" title="습관 삭제" aria-label="습관 삭제">×</button>' +
            '</span>';
          }).join('');
        }
      }
    }

    function syncOnboardingModal(state) {
      var modal = $('tv6-onboarding-modal');
      if (!modal || !state) return;

      var auth = getAuth();
      var isLoggedOut = Boolean(auth && typeof auth.getCurrentUser === 'function' && !auth.getCurrentUser());
      if (uiState.authOpen || isLoggedOut) {
        if (uiState.onboardingOpen || !modal.hidden) {
          uiState.onboardingOpen = false;
          modal.hidden = true;
        }
        return;
      }

      var isAllEmpty =
        (!state.todos || !state.todos.length) &&
        (!state.habits || !state.habits.length) &&
        (!state.customProjects || !state.customProjects.length) &&
        (!state.events || !state.events.length);

      if (state.onboardingCompleted) {
        if (uiState.onboardingOpen || !modal.hidden) {
          uiState.onboardingOpen = false;
          modal.hidden = true;
        }
        return;
      }

      if (!uiState.onboardingOpen && !uiState.onboardingDismissedLocal && isAllEmpty) {
        uiState.onboardingOpen = true;
        uiState.obRepeatType = 'once';
        uiState.obRepeatDays = [1, 2, 3, 4, 5];
        modal.hidden = false;
        syncRepeatFormUi('ob');
      }

      if (uiState.onboardingOpen) {
        renderOnboardingLists(state);
      }
    }

    function finishOnboarding(skipped) {
      var modal = $('tv6-onboarding-modal');
      var nameInput = $('tv6-ob-village-name');
      var vName = !skipped && nameInput ? nameInput.value.trim() : '';

      uiState.onboardingOpen = false;
      uiState.onboardingDismissedLocal = true;
      if (modal) modal.hidden = true;

      if (sim) {
        if (typeof sim.completeOnboarding === 'function') {
          runUserAction(function () { return sim.completeOnboarding(vName || undefined); });
        } else if (vName && typeof sim.setVillageName === 'function') {
          runUserAction(function () { return sim.setVillageName(vName); });
        }
      }
      if (!skipped) {
        playSfx('playEraAdvance');
        showToast('🏘️ 나만의 영지가 시작되었습니다! 할 일을 완료해 영지를 키워보세요!', 'success');
      }
      if (sim && typeof sim.getState === 'function') {
        syncOfflineReportModal(sim.getState());
      }
    }

    // ==================== Welcome Back Offline Report Modal ====================
    function syncOfflineReportModal(state) {
      var modal = $('tv6-offline-modal');
      if (!modal) return;

      var authModal = $('tv6-auth-modal');
      var obModal = $('tv6-onboarding-modal');
      var auth = getAuth();
      var isLoggedOut = Boolean(auth && typeof auth.getCurrentUser === 'function' && !auth.getCurrentUser());
      var isBlocked = uiState.authOpen || isLoggedOut ||
        Boolean(authModal && !authModal.hidden) ||
        uiState.onboardingOpen ||
        Boolean(obModal && !obModal.hidden);

      var report = state && state.pendingOfflineReport && typeof state.pendingOfflineReport === 'object'
        ? state.pendingOfflineReport
        : null;

      if (isBlocked || !report) {
        if (!modal.hidden || uiState.offlineReportOpen) {
          modal.hidden = true;
          uiState.offlineReportOpen = false;
        }
        if (!report) {
          uiState.lastOfflineReportSig = '';
        }
        return;
      }

      var sig = JSON.stringify(report);
      if (uiState.lastOfflineReportSig === sig && !modal.hidden) {
        return;
      }
      uiState.lastOfflineReportSig = sig;

      var durationEl = $('tv6-offline-duration');
      if (durationEl) {
        var shownSec = report.wasCapped
          ? (report.cappedSec != null ? report.cappedSec : report.elapsedSec)
          : (report.elapsedSec != null ? report.elapsedSec : report.cappedSec);
        var durText = formatOfflineDuration(shownSec);
        durationEl.innerHTML =
          '⏳ <strong>' + escapeHtml(durText) + '</strong> 동안 영지가 스스로 자랐습니다' +
          (report.wasCapped ? ' <span class="tv6-offline-cap-pill">(최대 72시간 누적 적용)</span>' : '');
      }

      var effEl = $('tv6-offline-eff-pill');
      if (effEl) {
        var effNum = Number(report.efficiency);
        var effPct = Math.round((isFinite(effNum) && effNum > 0 ? effNum : 0.7) * 100);
        effEl.textContent = '오프라인 효율 ' + effPct + '%';
      }

      var resEl = $('tv6-offline-resources');
      if (resEl) {
        var produced = (report.produced && typeof report.produced === 'object') ? report.produced : {};
        var seenRes = {};
        var chips = [];
        var allRes = getResourceList();
        for (var i = 0; i < allRes.length; i++) {
          var meta = allRes[i];
          var val = Math.floor(Number(produced[meta.id]) || 0);
          if (val > 0) {
            seenRes[meta.id] = true;
            chips.push(
              '<span class="tv6-offline-res-chip" title="' + escapeHtml(meta.name + ' +' + val.toLocaleString()) + '">' +
                '<span class="tv6-offline-res-icon">' + escapeHtml(meta.icon || '') + '</span>' +
                '<span class="tv6-offline-res-name">' + escapeHtml(meta.name || meta.id) + '</span>' +
                '<strong>+' + val.toLocaleString() + '</strong>' +
              '</span>'
            );
          }
        }
        Object.keys(produced).forEach(function (k) {
          if (seenRes[k]) return;
          var extraVal = Math.floor(Number(produced[k]) || 0);
          if (extraVal > 0) {
            var em = getResourceMeta(k);
            chips.push(
              '<span class="tv6-offline-res-chip" title="' + escapeHtml((em.name || k) + ' +' + extraVal.toLocaleString()) + '">' +
                '<span class="tv6-offline-res-icon">' + escapeHtml(em.icon || '') + '</span>' +
                '<span class="tv6-offline-res-name">' + escapeHtml(em.name || k) + '</span>' +
                '<strong>+' + extraVal.toLocaleString() + '</strong>' +
              '</span>'
            );
          }
        });
        resEl.innerHTML = chips.length
          ? chips.join('')
          : '<div class="tv6-offline-growth-note">부재 중 생산된 자원이 아직 없습니다.</div>';
      }

      var growthEl = $('tv6-offline-growth');
      if (growthEl) {
        var gItems = [];
        if (report.territoryExpanded && typeof report.territoryExpanded === 'object') {
          var te = report.territoryExpanded;
          gItems.push(
            '<div class="tv6-offline-growth-item is-territory">' +
              '<span class="tv6-offline-growth-ico">🗺️</span>' +
              '<span class="tv6-offline-growth-text"><strong>영토 확장: ' + escapeHtml(te.name || '새 영토') + '</strong></span>' +
              '<span class="tv6-offline-tag is-gold">' + escapeHtml(String(te.fromStage || 1)) + ' → ' + escapeHtml(String(te.toStage || 2)) + '단계</span>' +
            '</div>'
          );
        }

        var builtList = Array.isArray(report.built) ? report.built : [];
        for (var bi = 0; bi < builtList.length; bi++) {
          var b = builtList[bi];
          if (!b) continue;
          var isLm = !!b.isLandmark;
          gItems.push(
            '<div class="tv6-offline-growth-item' + (isLm ? ' is-landmark' : '') + '">' +
              '<span class="tv6-offline-growth-ico">' + escapeHtml(b.emoji || (isLm ? '🏛️' : '🏠')) + '</span>' +
              '<span class="tv6-offline-growth-text">' + escapeHtml(b.name || b.id || '건물') + '</span>' +
              '<span class="tv6-offline-tag' + (isLm ? ' is-gold' : '') + '">' + (isLm ? '🏛️ 랜드마크' : '신축') + '</span>' +
            '</div>'
          );
        }

        var upgList = Array.isArray(report.upgraded) ? report.upgraded : [];
        for (var ui = 0; ui < upgList.length; ui++) {
          var u = upgList[ui];
          if (!u) continue;
          gItems.push(
            '<div class="tv6-offline-growth-item is-upgrade">' +
              '<span class="tv6-offline-growth-ico">' + escapeHtml(u.emoji || '⬆️') + '</span>' +
              '<span class="tv6-offline-growth-text">' + escapeHtml(u.name || u.id || '건물') + '</span>' +
              '<span class="tv6-offline-tag is-green">Lv.' + escapeHtml(String(u.level || 2)) + ' 증축</span>' +
            '</div>'
          );
        }

        var redevList = Array.isArray(report.redeveloped) ? report.redeveloped : [];
        for (var ri = 0; ri < redevList.length; ri++) {
          var rd = redevList[ri];
          if (!rd) continue;
          gItems.push(
            '<div class="tv6-offline-growth-item is-redevelop">' +
              '<span class="tv6-offline-growth-ico">' + escapeHtml(rd.emoji || '🏗️') + '</span>' +
              '<span class="tv6-offline-growth-text">' + escapeHtml(rd.oldName || '구 건물') + ' → ' + escapeHtml(rd.newName || '신축 건물') + '</span>' +
              '<span class="tv6-offline-tag is-amber">재개발</span>' +
            '</div>'
          );
        }

        var popDelta = Math.floor(Number(report.populationDelta) || 0);
        if (popDelta > 0) {
          gItems.push(
            '<div class="tv6-offline-growth-item is-pop">' +
              '<span class="tv6-offline-growth-ico">👥</span>' +
              '<span class="tv6-offline-growth-text">새 주민이 영지에 정착했습니다</span>' +
              '<span class="tv6-offline-tag is-green">+' + popDelta.toLocaleString() + ' 인구</span>' +
            '</div>'
          );
        }

        if (!gItems.length) {
          if (report.autoBuildActive === false) {
            growthEl.innerHTML = '<div class="tv6-offline-growth-note">🤖 자율 발전이 꺼져 있어 새 건물 대신 자원을 안전하게 모아두었습니다.</div>';
          } else {
            growthEl.innerHTML = '<div class="tv6-offline-growth-note">🧱 다음 건설·확장 프로젝트를 위해 자원을 차곡차곡 모으고 있습니다!</div>';
          }
        } else {
          growthEl.innerHTML = gItems.join('');
        }
      }

      var eraHintEl = $('tv6-offline-era-hint');
      if (eraHintEl) {
        eraHintEl.hidden = !report.eraAdvanceReady;
      }

      modal.hidden = false;
      uiState.offlineReportOpen = true;
    }

    function dismissOfflineModal(playCelebration) {
      var modal = $('tv6-offline-modal');
      var curReport = (sim && typeof sim.getState === 'function')
        ? (sim.getState() || {}).pendingOfflineReport
        : null;

      if (modal) modal.hidden = true;
      uiState.offlineReportOpen = false;
      uiState.lastOfflineReportSig = '';

      if (sim && typeof sim.dismissOfflineReport === 'function') {
        runUserAction(function () { return sim.dismissOfflineReport(); });
      }

      if (playCelebration) {
        var hasMilestone = Boolean(
          curReport && (
            curReport.eraAdvanceReady ||
            curReport.territoryExpanded ||
            (Array.isArray(curReport.built) && curReport.built.length > 0) ||
            (Array.isArray(curReport.redeveloped) && curReport.redeveloped.length > 0)
          )
        );
        playSfx(hasMilestone ? 'playEraUp' : 'playTaskDone');
      }
    }

    // ==================== Fullscreen Stage Controller ====================
    function triggerRendererResize() {
      if (renderer && typeof renderer.resize === 'function') {
        renderer.resize();
      }
    }

    function scheduleRendererResize() {
      triggerRendererResize();
      requestAnimationFrame(triggerRendererResize);
      setTimeout(triggerRendererResize, 120);
      setTimeout(triggerRendererResize, 320);
    }

    function isHardwareLandscape() {
      return window.innerWidth > window.innerHeight;
    }

    function unlockScreenOrientation() {
      uiState.fsOrientationLocked = false;
      try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.unlock === 'function') {
          window.screen.orientation.unlock();
        }
      } catch (e) { /* ignore */ }
    }

    function setFsCssLandscape(enabled) {
      var next = !!enabled && !!uiState.stageFullscreen;
      uiState.fsCssLandscape = next;
      if (root) {
        root.classList.toggle('is-fs-css-landscape', next);
      }
      syncFullscreenButtonUi();
      scheduleRendererResize();
    }

    function syncFullscreenButtonUi() {
      var fsBtn = $('tv6-btn-fullscreen');
      if (fsBtn) {
        var active = !!uiState.stageFullscreen;
        fsBtn.textContent = active ? '✕' : '⛶';
        fsBtn.classList.toggle('is-active', active);
        fsBtn.setAttribute('aria-pressed', String(active));
        fsBtn.setAttribute('aria-label', active ? '전체 화면 종료' : '전체 화면 마을 보기');
        fsBtn.title = active ? '전체 화면 종료 (ESC)' : '전체 화면 마을 보기';
      }
      var orientBtn = $('tv6-btn-fs-orient');
      if (orientBtn) {
        var isLand = !!(uiState.fsCssLandscape || (uiState.stageFullscreen && isHardwareLandscape()));
        orientBtn.classList.toggle('is-active', isLand);
        orientBtn.setAttribute('aria-pressed', String(isLand));
        orientBtn.setAttribute('aria-label', isLand ? '세로 화면으로 전환' : '가로 화면으로 전환');
        orientBtn.title = isLand ? '세로 화면으로 전환' : '가로 화면으로 전환';
      }
    }

    function toggleFullscreenLandscape() {
      if (!uiState.stageFullscreen) return;
      var currentlyLand = uiState.fsCssLandscape || isHardwareLandscape();
      var orientationApi = window.screen && window.screen.orientation;

      if (currentlyLand) {
        // Switch back to portrait / natural orientation
        if (uiState.fsCssLandscape) {
          setFsCssLandscape(false);
          return;
        }
        if (orientationApi && typeof orientationApi.lock === 'function' && uiState.fsOrientationLocked) {
          try {
            var pPort = orientationApi.lock('portrait');
            uiState.fsOrientationLocked = false;
            if (pPort && typeof pPort.then === 'function') {
              pPort.then(function () {
                unlockScreenOrientation();
                syncFullscreenButtonUi();
                scheduleRendererResize();
              }).catch(function () {
                unlockScreenOrientation();
                syncFullscreenButtonUi();
                scheduleRendererResize();
              });
            }
          } catch (e) {
            unlockScreenOrientation();
          }
        } else {
          unlockScreenOrientation();
          showToast('📱 기기를 세로로 돌리면 세로 화면으로 전환됩니다.', 'info');
        }
        syncFullscreenButtonUi();
        scheduleRendererResize();
        return;
      }

      // Switch portrait -> landscape: try native Android/Fullscreen orientation lock first,
      // then cleanly fall back to CSS 90-deg landscape panorama if unsupported/blocked.
      var enterCssFallback = function () {
        if (!uiState.stageFullscreen || isHardwareLandscape()) {
          syncFullscreenButtonUi();
          scheduleRendererResize();
          return;
        }
        setFsCssLandscape(true);
      };

      if (orientationApi && typeof orientationApi.lock === 'function') {
        try {
          var lp = orientationApi.lock('landscape');
          if (lp && typeof lp.then === 'function') {
            lp.then(function () {
              uiState.fsOrientationLocked = true;
              setFsCssLandscape(false);
              syncFullscreenButtonUi();
              scheduleRendererResize();
            }).catch(enterCssFallback);
            return;
          }
        } catch (e) {
          enterCssFallback();
          return;
        }
      }
      enterCssFallback();
    }

    function setStageFullscreen(active) {
      var next = !!active;
      if (uiState.stageFullscreen === next) return;
      uiState.stageFullscreen = next;
      if (!next) {
        uiState.fsCssLandscape = false;
        if (root) root.classList.remove('is-fs-css-landscape');
      }
      if (root) {
        root.classList.toggle('is-stage-fullscreen', next);
      }
      syncFullscreenButtonUi();

      if (next) {
        unlockScreenOrientation();
        var docEl = document.documentElement;
        if (docEl && typeof docEl.requestFullscreen === 'function' && !document.fullscreenElement) {
          try {
            var p = docEl.requestFullscreen();
            if (p && typeof p.then === 'function') {
              p.then(function () {
                uiState.nativeFullscreenEntered = true;
                syncFullscreenButtonUi();
                scheduleRendererResize();
              }).catch(function () {
                uiState.nativeFullscreenEntered = false;
              });
            } else {
              uiState.nativeFullscreenEntered = true;
            }
          } catch (e) {
            uiState.nativeFullscreenEntered = false;
          }
        }
      } else {
        uiState.nativeFullscreenEntered = false;
        unlockScreenOrientation();
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
          try {
            var ep = document.exitFullscreen();
            if (ep && typeof ep.catch === 'function') ep.catch(function () {});
          } catch (e) { /* ignore */ }
        }
      }

      scheduleRendererResize();
    }

    // ==================== Full State Sync ====================
    var lastDockSig = '';
    function computeDockSig(state) {
      var era = Number(state.era) || 1;
      var res = state.resources || {};
      var bList = getBuildingList();
      var sigParts = [];
      for (var i = 0; i < bList.length; i++) {
        var b = bList[i];
        if (!matchesCategory(b, uiState.buildCategory)) continue;
        var unlocked = era >= (Number(b.unlockEra) || 1);
        if (!unlocked) {
          sigParts.push('L');
        } else if (canAfford(res, b.cost)) {
          sigParts.push('A');
        } else {
          sigParts.push('S:' + formatShortageText(res, b.cost));
        }
      }
      return era + '|' + uiState.buildCategory + '|' + (uiState.selectedBuildId || '') + '|' + sigParts.join(';');
    }

    function handleStateChange(state) {
      if (!state) return;
      var prevRealEra = uiState.lastRealEra;
      var curRealEra = Number(state.era || 1);
      if (prevRealEra !== curRealEra) {
        uiState.lastRealEra = curRealEra;
        updateEventRewardPreview();
      }
      syncVisualEraToStageAndAudio(state);
      renderHud(state);
      renderFlowPopover(state);
      renderTutorialBar(state);
      var dockSig = computeDockSig(state);
      if (dockSig !== lastDockSig) {
        lastDockSig = dockSig;
        renderBuildDock(state);
      }
      renderInspector(state);
      renderCustomProjects(state);
      renderTodos(state);
      renderEvents(state);
      renderHabits(state);
      renderFocusHistory(state);
      renderProjects(state);
      renderShop(state);
      syncOnboardingModal(state);
      syncOfflineReportModal(state);
    }

    function handleSimEvent(evt) {
      if (!evt || !evt.type) return;
      if (evt.type === 'pathStamp') {
        if (renderer && typeof renderer.stampPath === 'function') {
          try { renderer.stampPath(evt.x, evt.z, evt.strength); } catch (_) {}
        }
        return;
      }
      if (evt.type === 'toast' && evt.undoUid) {
        showToast(evt.text, evt.tone || 'info', { undoUid: evt.undoUid });
        return;
      }
      if (!uiState.actionDepth) return;
      if (evt.type === 'float') {
        if (renderer && typeof renderer.spawnFloatingText === 'function') {
          try { renderer.spawnFloatingText(evt.x, evt.z, evt.text, evt.color); } catch (_) {}
        }
      } else if (evt.type === 'burst') {
        if (renderer && typeof renderer.spawnBurst === 'function') {
          try { renderer.spawnBurst(evt.x, evt.z, evt.color); } catch (_) {}
        }
      } else if (evt.type === 'toast') {
        showToast(evt.text, evt.tone || 'info');
      }
    }

    // ==================== Event Listeners ====================
    function bindEvents() {
      // Era Stepper pills (PURE visual preview ONLY — never calls sim.setEra!)
      [1, 2, 3].forEach(function (eraNum) {
        var btn = $('tv6-era-btn-' + eraNum);
        if (btn) {
          btn.addEventListener('click', function () {
            setPreviewEra(eraNum);
          });
        }
      });

      var exitPreviewBtn = $('tv6-btn-exit-preview');
      if (exitPreviewBtn) {
        exitPreviewBtn.addEventListener('click', function () {
          setPreviewEra(null);
        });
      }

      // Interactive Resource Flow Breakdown Popover
      var hudContainer = $('tv6-hud');
      if (hudContainer) {
        hudContainer.addEventListener('click', function (e) {
          var pill = e.target.closest('[data-res-key]');
          if (!pill) return;
          var rKey = pill.getAttribute('data-res-key');
          if (rKey) openFlowPopover(rKey);
        });
        hudContainer.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          var pill = e.target.closest('[data-res-key]');
          if (!pill) return;
          e.preventDefault();
          var rKey = pill.getAttribute('data-res-key');
          if (rKey) openFlowPopover(rKey);
        });
      }

      var flowCloseBtn = $('tv6-flow-close');
      if (flowCloseBtn) {
        flowCloseBtn.addEventListener('click', closeFlowPopover);
      }

      document.addEventListener('click', function (e) {
        if (!uiState.flowPopoverKey) return;
        var pop = $('tv6-flow-popover');
        if (pop && pop.contains(e.target)) return;
        if (e.target && e.target.closest && e.target.closest('[data-res-key]')) return;
        closeFlowPopover();
      });

      // Desktop Density Controls (Compact Resource Bar & Panel Toggle)
      var compactHudBtn = $('tv6-btn-compact-hud');
      if (compactHudBtn) {
        compactHudBtn.addEventListener('click', function () {
          uiState.desktopCompactHud = !uiState.desktopCompactHud;
          try {
            if (window.localStorage) {
              window.localStorage.setItem(DESKTOP_COMPACT_HUD_KEY, uiState.desktopCompactHud ? '1' : '0');
            }
          } catch (_) { /* ignore */ }
          syncDesktopDensityUi();
        });
      }

      var togglePanelBtn = $('tv6-btn-toggle-panel');
      if (togglePanelBtn) {
        togglePanelBtn.addEventListener('click', function () {
          uiState.desktopPanelCollapsed = !uiState.desktopPanelCollapsed;
          syncDesktopDensityUi();
          scheduleRendererResize();
        });
      }

      var collapseDockBtn = $('tv6-btn-collapse-dock');
      if (collapseDockBtn) {
        collapseDockBtn.addEventListener('click', function () {
          uiState.dockCollapsed = !uiState.dockCollapsed;
          try {
            if (window.localStorage) {
              window.localStorage.setItem(DOCK_COLLAPSED_KEY, uiState.dockCollapsed ? '1' : '0');
            }
          } catch (_) { /* ignore */ }
          syncDesktopDensityUi();
          scheduleRendererResize();
        });
      }

      // 3-Step Starter Tutorial Bar Controls
      var skipTutBtn = $('tv6-btn-skip-tutorial');
      if (skipTutBtn) {
        skipTutBtn.addEventListener('click', function () {
          uiState.tutorialSkippedLocal = true;
          if (sim && typeof sim.skipTutorial === 'function') {
            runUserAction(function () { return sim.skipTutorial(); });
          }
          var bar = $('tv6-tutorial-bar');
          if (bar) bar.hidden = true;
        });
      }

      var tutStepsWrap = $('tv6-tutorial-steps');
      if (tutStepsWrap) {
        tutStepsWrap.addEventListener('click', function (e) {
          var stepBtn = e.target.closest('[data-tut-step]');
          if (!stepBtn) return;
          var sNum = Number(stepBtn.getAttribute('data-tut-step'));
          if (sNum === 1) {
            switchTab('todos');
            var tInput = $('tv6-todo-title');
            if (tInput) tInput.focus();
          } else if (sNum === 2) {
            switchTab('todos');
          } else if (sNum === 3) {
            if (window.innerWidth <= 820) {
              uiState.mobileBuildView = true;
              syncMobileNavUi();
            } else {
              var dockEl = document.querySelector('.tv6-build-dock');
              if (dockEl && typeof dockEl.scrollIntoView === 'function') {
                dockEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            }
          }
        });
      }

      // Advance Era button
      var advEraBtn = $('tv6-btn-advance-era');
      if (advEraBtn) {
        advEraBtn.addEventListener('click', function () {
          if (sim && typeof sim.advanceEra === 'function') {
            var res = runUserAction(function () { return sim.advanceEra(false); });
            if (res && res.ok) {
              uiState.previewEra = null;
              playSfx('playEraAdvance');
            }
          }
        });
      }

      // BGM Toggle & Volume Slider (Desktop + Mobile Quick Toggle)
      var handleBgmToggle = function () {
        var audio = getAudio();
        if (audio && typeof audio.toggle === 'function') {
          audio.toggle();
          if (sim && typeof sim.getState === 'function' && typeof audio.setEra === 'function') {
            audio.setEra(getEffectiveVisualEra(sim.getState()));
          }
          syncBgmUi();
        }
      };

      var bgmToggleBtn = $('tv6-bgm-toggle');
      if (bgmToggleBtn) {
        bgmToggleBtn.addEventListener('click', handleBgmToggle);
      }

      var mobileBgmBtn = $('tv6-mobile-bgm-toggle');
      if (mobileBgmBtn) {
        mobileBgmBtn.addEventListener('click', handleBgmToggle);
      }

      // Graphics Quality Toggle (Fast / High Shadows / Ultra-Lite Safe Recovery)
      var gfxQualityBtn = $('tv6-btn-gfx-quality');
      if (gfxQualityBtn) {
        gfxQualityBtn.addEventListener('click', function () {
          if (isUltraLiteActive()) {
            clearBootGuard();
            try {
              if (window.localStorage) window.localStorage.setItem(GFX_QUALITY_STORAGE_KEY, 'fast');
            } catch (_) {}
            if (renderer && typeof renderer.setQualityMode === 'function') {
              try { renderer.setQualityMode('fast'); } catch (_) {}
            }
            if (sim && typeof sim.saveToStorage === 'function') {
              try { sim.saveToStorage(); } catch (_) {}
            }
            bootUltraLiteActive = false;
            showToast('⚡ 일반 쾌적 화질 모드로 전환합니다...', 'info');
            setTimeout(function () {
              if (location.search && location.search.indexOf('safe=1') >= 0) {
                try {
                  var cleanUrl = new URL(location.href);
                  cleanUrl.searchParams.delete('safe');
                  location.replace(cleanUrl.toString());
                  return;
                } catch (_) {}
              }
              location.reload();
            }, 250);
            return;
          }

          var curMode = getGfxQualityMode();
          var nextMode = curMode === 'high' ? 'fast' : 'high';
          if (renderer && typeof renderer.setQualityMode === 'function') {
            try { renderer.setQualityMode(nextMode); } catch (_) {}
          }
          clearBootGuard();
          try {
            if (window.localStorage) window.localStorage.setItem(GFX_QUALITY_STORAGE_KEY, nextMode);
          } catch (_) {}
          if (sim && typeof sim.saveToStorage === 'function') {
            try { sim.saveToStorage(); } catch (_) {}
          }
          syncGfxQualityUi();
          var isMobile = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
          showToast(
            nextMode === 'high'
              ? (isMobile
                  ? '✨ 모바일 절전 시네마틱 고화질로 전환합니다 (메모리 부족 시 자동 복구됩니다)'
                  : '✨ 시네마틱 고화질(노멀·AO·SSS·강물 반사·볼류메트릭·블룸·ACES)로 전환합니다...')
              : '⚡ 쾌적 화질로 전환합니다...',
            'info'
          );
          setTimeout(function () {
            location.reload();
          }, 250);
        });
      }

      // Mobile Collapsible HUD Drawer Toggle
      var mobileHudToggle = $('tv6-mobile-hud-toggle');
      var hudEl = $('tv6-hud');
      if (mobileHudToggle && hudEl) {
        mobileHudToggle.addEventListener('click', function () {
          uiState.mobileHudExpanded = !uiState.mobileHudExpanded;
          hudEl.classList.toggle('is-hud-expanded', uiState.mobileHudExpanded);
          mobileHudToggle.classList.toggle('is-expanded', uiState.mobileHudExpanded);
          mobileHudToggle.setAttribute('aria-expanded', String(uiState.mobileHudExpanded));
          mobileHudToggle.textContent = uiState.mobileHudExpanded ? '⚙️ 접기' : '⚙️ 더보기';
        });
      }

      // Android / Mobile Bottom Navigation Bar
      var mobileNav = $('tv6-mobile-nav');
      if (mobileNav) {
        mobileNav.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-mobile-nav]');
          if (!btn) return;
          var target = btn.getAttribute('data-mobile-nav');
          if (!target) return;
          if (target === 'build') {
            uiState.mobileBuildView = true;
            syncMobileNavUi();
          } else {
            switchTab(target);
          }
        });
      }

      // PWA Install Prompt (beforeinstallprompt + #tv6-btn-install-pwa)
      var installPwaBtn = $('tv6-btn-install-pwa');
      window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        uiState.deferredInstallPrompt = e;
        if (installPwaBtn) installPwaBtn.hidden = false;
      });
      window.addEventListener('appinstalled', function () {
        uiState.deferredInstallPrompt = null;
        if (installPwaBtn) installPwaBtn.hidden = true;
        showToast('📲 투두 빌리지 앱이 홈 화면에 설치되었습니다!', 'success');
      });
      if (installPwaBtn) {
        installPwaBtn.addEventListener('click', function () {
          var promptEvt = uiState.deferredInstallPrompt;
          if (!promptEvt) return;
          promptEvt.prompt();
          if (promptEvt.userChoice && typeof promptEvt.userChoice.then === 'function') {
            promptEvt.userChoice.then(function (choice) {
              uiState.deferredInstallPrompt = null;
              installPwaBtn.hidden = true;
              if (choice && choice.outcome === 'accepted') {
                showToast('📲 앱 설치를 시작합니다!', 'success');
              }
            }).catch(function () {
              uiState.deferredInstallPrompt = null;
            });
          } else {
            uiState.deferredInstallPrompt = null;
            installPwaBtn.hidden = true;
          }
        });
      }

      var bgmVolSlider = $('tv6-bgm-vol');
      if (bgmVolSlider) {
        bgmVolSlider.addEventListener('input', function () {
          var audio = getAudio();
          if (audio && typeof audio.setVolume === 'function') {
            audio.setVolume(Number(bgmVolSlider.value) / 100);
          }
        });
      }

      // Territory Expansion button (direct expand when affordable, or toggle queue reservation)
      var expandBtn = $('tv6-btn-expand-territory');
      if (expandBtn) {
        expandBtn.addEventListener('click', function () {
          if (!sim || typeof sim.getState !== 'function') return;
          var st = sim.getState();
          var curStage = Number(st.territoryStage || 1);
          var nextTier = getTerritoryList().find(function (t) { return Number(t.stage) === curStage + 1; });
          if (!nextTier) return;
          if (st.territoryExpandQueued) {
            if (typeof sim.toggleTerritoryExpandQueue === 'function') {
              var cancelRes = runUserAction(function () { return sim.toggleTerritoryExpandQueue(); });
              if (cancelRes && cancelRes.ok) playSfx('playTaskDone');
            }
          } else if (canAfford(st.resources, nextTier.cost)) {
            if (typeof sim.expandTerritory === 'function') {
              var expRes = runUserAction(function () { return sim.expandTerritory(false); });
              if (expRes && expRes.ok) playSfx('playEraAdvance');
            }
          } else if (typeof sim.toggleTerritoryExpandQueue === 'function') {
            var qRes = runUserAction(function () { return sim.toggleTerritoryExpandQueue(); });
            if (qRes && qRes.ok) playSfx('playTaskDone');
          }
        });
      }

      // Auto-build toggle & trigger once
      var autoBtn = $('tv6-btn-autobuild');
      if (autoBtn) {
        autoBtn.addEventListener('click', function () {
          if (sim && typeof sim.setAutoBuild === 'function') {
            var cur = sim.getState();
            runUserAction(function () { return sim.setAutoBuild(!cur.autoBuild); });
          }
        });
      }

      var autoNowBtn = $('tv6-btn-autobuild-now');
      if (autoNowBtn) {
        autoNowBtn.addEventListener('click', function () {
          exitPreviewForAction('실제 시대로 돌아가 건설을 진행합니다.');
          if (sim && typeof sim.triggerAutoBuildOnce === 'function') {
            var res = runUserAction(function () { return sim.triggerAutoBuildOnce(); });
            if (res && res.ok) playSfx('playBuild');
          }
        });
      }

      var reserveProtectBtn = $('tv6-btn-reserve-protect');
      if (reserveProtectBtn) {
        reserveProtectBtn.addEventListener('click', function () {
          if (sim && typeof sim.toggleReserveProtection === 'function') {
            var beforeSeq = uiState.toastEmitSeq;
            var res = runUserAction(function () { return sim.toggleReserveProtection(); });
            if (res && res.ok) {
              playSfx('playTaskDone');
              if (uiState.toastEmitSeq === beforeSeq) {
                showToast(
                  res.enabled
                    ? '🛡️ 확장·진화 보호 켜짐 — 다음 영토 확장·시대 진화 비용은 자율 발전이 쓰지 않고 보호합니다.'
                    : '🛡️ 확장·진화 보호 꺼짐 — 자율 발전이 보유 자원을 자유롭게 사용합니다.',
                  'info'
                );
              }
            }
          }
        });
      }

      // Single-Icon Day/Sunset/Night Theme Cycle Button
      var themeCycleBtn = $('tv6-theme-cycle');
      if (themeCycleBtn) {
        themeCycleBtn.addEventListener('click', function () {
          var curIdx = 0;
          for (var i = 0; i < THEME_CYCLE.length; i++) {
            if (THEME_CYCLE[i].id === uiState.theme) {
              curIdx = i;
              break;
            }
          }
          var next = THEME_CYCLE[(curIdx + 1) % THEME_CYCLE.length];
          uiState.theme = next.id;
          themeCycleBtn.textContent = next.icon;
          themeCycleBtn.setAttribute('data-theme', next.id);
          themeCycleBtn.title = '낮 / 노을 / 밤 전환 (현재: ' + next.label + ')';
          if (renderer && typeof renderer.setTheme === 'function') {
            renderer.setTheme(next.id);
          }
        });
      }

      // Fullscreen Village Panorama & Orientation Buttons
      var fullscreenBtn = $('tv6-btn-fullscreen');
      if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function () {
          setStageFullscreen(!uiState.stageFullscreen);
        });
      }

      var fsOrientBtn = $('tv6-btn-fs-orient');
      if (fsOrientBtn) {
        fsOrientBtn.addEventListener('click', function () {
          toggleFullscreenLandscape();
        });
      }

      function handleViewportOrientationUpdate() {
        if (uiState.fsCssLandscape && isHardwareLandscape()) {
          setFsCssLandscape(false);
          return;
        }
        syncFullscreenButtonUi();
        scheduleRendererResize();
      }

      document.addEventListener('fullscreenchange', function () {
        if (!document.fullscreenElement && uiState.nativeFullscreenEntered) {
          uiState.nativeFullscreenEntered = false;
          if (uiState.stageFullscreen) {
            setStageFullscreen(false);
          }
        }
        handleViewportOrientationUpdate();
      });

      window.addEventListener('orientationchange', handleViewportOrientationUpdate);
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
        window.screen.orientation.addEventListener('change', handleViewportOrientationUpdate);
      }

      window.addEventListener('resize', function () {
        if (uiState.fsCssLandscape && isHardwareLandscape()) {
          setFsCssLandscape(false);
          return;
        }
        syncFullscreenButtonUi();
        if (uiState.stageFullscreen) triggerRendererResize();
      });

      var resetBtn = $('tv6-btn-reset-cam');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          if (renderer && typeof renderer.resetCamera === 'function') {
            renderer.resetCamera();
          }
        });
      }

      var zoomInBtn = $('tv6-btn-zoom-in');
      if (zoomInBtn) {
        zoomInBtn.addEventListener('click', function () {
          if (renderer && typeof renderer.adjustZoom === 'function') {
            renderer.adjustZoom(-2.5);
          }
        });
      }

      var zoomOutBtn = $('tv6-btn-zoom-out');
      if (zoomOutBtn) {
        zoomOutBtn.addEventListener('click', function () {
          if (renderer && typeof renderer.adjustZoom === 'function') {
            renderer.adjustZoom(2.5);
          }
        });
      }

      // Category filter pills
      var filterEl = $('tv6-build-filters');
      if (filterEl) {
        filterEl.addEventListener('click', function (event) {
          var button = event.target.closest('[data-category]');
          if (!button || !sim || button.dataset.category === uiState.buildCategory) return;
          uiState.buildCategory = button.dataset.category;

          var selected = getBuildingDef(uiState.selectedBuildId);
          if (selected && !matchesCategory(selected, uiState.buildCategory)) {
            setBuildMode(null);
          } else {
            lastDockSig = '';
            uiState.lastRenderSigs.dock = '';
            renderBuildDock(sim.getState());
          }
          var dockGridEl = $('tv6-build-dock-grid');
          if (dockGridEl) dockGridEl.scrollTop = 0;
        });
      }

      // Build Dock selection (with polite toast for locked era buildings & shortage click guard)
      var dockGrid = $('tv6-build-dock-grid');
      if (dockGrid) {
        dockGrid.addEventListener('click', function (e) {
          var card = e.target.closest('[data-build-id]');
          if (!card) return;
          var bid = card.getAttribute('data-build-id');
          var isLocked = card.getAttribute('data-locked') === '1';
          if (isLocked) {
            var unlockEra = Number(card.getAttribute('data-unlock-era') || 2);
            var eraInfo = getEraInfo(unlockEra);
            var def = getBuildingDef(bid);
            var bName = getBuildingEraName(def, unlockEra);
            var eraLabel = eraInfo ? (eraInfo.icon + ' ' + unlockEra + '시대(' + eraInfo.name + ')') : (unlockEra + '시대');
            showToast('🔒 [' + bName + ']은 ' + eraLabel + '에 해금됩니다 · ⏳ 시대 진화로 해금해 보세요!', 'era');
            return;
          }
          if (uiState.selectedBuildId !== bid) {
            var bDef = getBuildingDef(bid);
            var curSt = (sim && typeof sim.getState === 'function') ? sim.getState() : null;
            var curRes = (curSt && curSt.resources) || {};
            if (bDef && bDef.cost && !canAfford(curRes, bDef.cost)) {
              card.classList.remove('is-shake');
              void card.offsetWidth;
              card.classList.add('is-shake');
              setTimeout(function () {
                card.classList.remove('is-shake');
              }, 380);
              var shortageText = formatShortageText(curRes, bDef.cost);
              showToast('⚠️ 자원이 부족합니다 — ' + (shortageText || formatCost(bDef.cost)), 'warn');
              return;
            }
          }
          setBuildMode(uiState.selectedBuildId === bid ? null : bid);
          var replaced = Array.from(dockGrid.children).find(function (button) {
            return button.dataset.buildId === bid;
          });
          if (replaced) replaced.focus({ preventScroll: true });
        });
      }

      // Road mode toggle & 5-style road selector strip
      var roadModeBtn = $('tv6-road-mode-btn');
      if (roadModeBtn) {
        roadModeBtn.addEventListener('click', function () {
          setRoadMode(!uiState.roadMode);
        });
      }

      var roadStyleBar = $('tv6-road-style-bar');
      if (roadStyleBar) {
        roadStyleBar.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-road-style]');
          if (!btn) return;
          setRoadMode(true, btn.getAttribute('data-road-style'));
        });
      }

      var cancelBuildBtn = $('tv6-btn-cancel-build');
      if (cancelBuildBtn) {
        cancelBuildBtn.addEventListener('click', function () {
          setBuildMode(null);
        });
      }

      // Building Inspector controls
      var inspClose = $('tv6-inspector-close');
      if (inspClose) {
        inspClose.addEventListener('click', function () {
          setSelectedBuilding(null);
        });
      }

      var upgBtn = $('tv6-btn-upgrade-building');
      if (upgBtn) {
        upgBtn.addEventListener('click', function () {
          if (!sim || !uiState.selectedBuildingUid) return;
          var state = sim.getState();
          var building = (state.buildings || []).find(function (item) { return item.uid === uiState.selectedBuildingUid; });
          if (building && building.isLandmark) {
            openLandmarkProject(building.landmarkId || building.type || building.id, state);
          } else if (typeof sim.upgradeBuilding === 'function') {
            var upgRes = runUserAction(function () { return sim.upgradeBuilding(uiState.selectedBuildingUid); });
            if (upgRes && upgRes.ok) playSfx('playBuild');
          }
        });
      }

      var demBtn = $('tv6-btn-demolish-building');
      if (demBtn) {
        demBtn.addEventListener('click', function () {
          if (!sim || !uiState.selectedBuildingUid) return;
          var uid = uiState.selectedBuildingUid;
          if (uiState.demolishConfirmUid !== uid) {
            clearDemolishConfirm();
            uiState.demolishConfirmUid = uid;
            uiState.demolishConfirmTimer = setTimeout(function () {
              uiState.demolishConfirmTimer = null;
              if (uiState.demolishConfirmUid === uid) {
                uiState.demolishConfirmUid = null;
                uiState.lastRenderSigs.inspector = '';
                if (sim && typeof sim.getState === 'function') {
                  renderInspector(sim.getState());
                }
              }
            }, 4000);
            uiState.lastRenderSigs.inspector = '';
            renderInspector(sim.getState());
            return;
          }
          clearDemolishConfirm();
          if (typeof sim.demolishBuilding === 'function') {
            var demRes = runUserAction(function () { return sim.demolishBuilding(uid); });
            if (demRes && demRes.ok) {
              setSelectedBuilding(null);
              playSfx('playBuild');
            } else {
              if (demRes && !demRes.ok && demRes.reason) {
                showToast(demRes.reason, 'warn');
              }
              uiState.lastRenderSigs.inspector = '';
              renderInspector(sim.getState());
            }
          }
        });
      }

      // Standalone persistence & village name controls
      var villageNameEl = $('tv6-village-name');
      if (villageNameEl) {
        var promptRename = function () {
          if (!sim) return;
          var curState = typeof sim.getState === 'function' ? sim.getState() : null;
          var curName = (curState && curState.villageName) || villageNameEl.textContent || '초원의 투두 영지';
          var nextName = window.prompt('새 영지 이름을 입력하세요:', curName);
          if (nextName === null) return;
          var trimmed = nextName.trim();
          if (!trimmed) return;
          if (typeof sim.setVillageName === 'function') {
            runUserAction(function () { return sim.setVillageName(trimmed); });
            showToast('🏷️ 영지 이름이 "' + trimmed + '"(으)로 변경되었습니다.', 'success');
          } else {
            villageNameEl.textContent = trimmed;
          }
        };
        villageNameEl.addEventListener('click', promptRename);
        villageNameEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            promptRename();
          }
        });
      }

      var exportBtn = $('tv6-btn-export');
      if (exportBtn) {
        exportBtn.addEventListener('click', function () {
          if (!sim || typeof sim.exportSave !== 'function') {
            showToast('백업 기능을 사용할 수 없습니다.', 'warn');
            return;
          }
          try {
            var payload = sim.exportSave();
            var jsonStr = typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
            var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
            var now = new Date();
            var yyyy = now.getFullYear();
            var mo = String(now.getMonth() + 1).padStart(2, '0');
            var dd = String(now.getDate()).padStart(2, '0');
            var filename = 'todo-village-backup-' + yyyy + '-' + mo + '-' + dd + '.json';
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
            showToast('📤 ' + filename + ' 백업이 다운로드되었습니다.', 'success');
          } catch (err) {
            showToast('백업 생성 중 오류가 발생했습니다.', 'warn');
          }
        });
      }

      var importBtn = $('tv6-btn-import');
      var importFile = $('tv6-import-file');
      if (importBtn && importFile) {
        importBtn.addEventListener('click', function () {
          importFile.value = '';
          importFile.click();
        });
        importFile.addEventListener('change', function () {
          var file = importFile.files && importFile.files[0];
          if (!file) return;
          if (!sim || typeof sim.importSave !== 'function') {
            showToast('복원 기능을 사용할 수 없습니다.', 'warn');
            return;
          }
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var parsed = JSON.parse(String(reader.result || ''));
              var res = runUserAction(function () { return sim.importSave(parsed); });
              var ok = res !== false && (!res || res.ok !== false);
              if (ok) {
                setBuildMode(null);
                setSelectedBuilding(null);
                showToast('📥 백업 파일에서 영지를 복원했습니다!', 'success');
              } else {
                showToast('유효한 투두 빌리지 백업 파일이 아닙니다.', 'warn');
              }
            } catch (err) {
              showToast('JSON 백업 파일을 읽을 수 없습니다.', 'warn');
            }
          };
          reader.onerror = function () {
            showToast('파일을 읽는 중 오류가 발생했습니다.', 'warn');
          };
          reader.readAsText(file, 'utf-8');
        });
      }

      var resetVillageBtn = $('tv6-btn-reset-village');
      if (resetVillageBtn) {
        resetVillageBtn.addEventListener('click', function () {
          if (!sim || typeof sim.resetVillage !== 'function') {
            showToast('초기화 기능을 사용할 수 없습니다.', 'warn');
            return;
          }
          if (!window.confirm('정말 새 영지를 처음부터 시작할까요?')) return;
          uiState.previewEra = null;
          uiState.tutorialSkippedLocal = false;
          closeFlowPopover();
          setBuildMode(null);
          setSelectedBuilding(null);
          setFocusRunning(false);
          uiState.onboardingDismissedLocal = false;
          uiState.onboardingOpen = false;
          var obNameInput = $('tv6-ob-village-name');
          if (obNameInput) obNameInput.value = '';
          runUserAction(function () { return sim.resetVillage(); });
          showToast('🔄 새 영지를 처음부터 시작합니다!', 'era');
        });
      }

      // Tabs (6 Tabs)
      var tabs = ['todos', 'events', 'habits', 'focus', 'projects', 'shop'];
      tabs.forEach(function (name) {
        var btn = $('tv6-tab-' + name);
        if (btn) {
          btn.addEventListener('click', function () {
            switchTab(name);
          });
        }
      });

      var tabTodos = $('tv6-tab-todos');
      if (tabTodos && tabTodos.parentElement) {
        tabTodos.parentElement.addEventListener('keydown', function (event) {
          var index = tabs.indexOf(uiState.activeTab);
          if (event.key === 'ArrowLeft') index = (index + tabs.length - 1) % tabs.length;
          else if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
          else if (event.key === 'Home') index = 0;
          else if (event.key === 'End') index = tabs.length - 1;
          else return;
          event.preventDefault();
          switchTab(tabs[index]);
          var nextTab = $('tv6-tab-' + tabs[index]);
          if (nextTab) nextTab.focus();
        });
      }

      // Long-Term Custom Projects Controls
      var cpCollapseBtn = $('tv6-cp-collapse-btn');
      var cpBody = $('tv6-cp-body');
      var cpCaret = $('tv6-cp-caret');
      if (cpCollapseBtn && cpBody) {
        cpCollapseBtn.addEventListener('click', function () {
          uiState.cpCollapsed = !uiState.cpCollapsed;
          cpBody.hidden = uiState.cpCollapsed;
          cpCollapseBtn.setAttribute('aria-expanded', String(!uiState.cpCollapsed));
          if (cpCaret) cpCaret.textContent = uiState.cpCollapsed ? '▸' : '▾';
        });
      }

      var cpNewToggle = $('tv6-cp-new-toggle');
      var cpForm = $('tv6-cp-form');
      var cpCancel = $('tv6-cp-cancel');
      function setCpFormOpen(open) {
        uiState.cpFormOpen = !!open;
        if (cpForm) cpForm.hidden = !uiState.cpFormOpen;
        if (cpNewToggle) cpNewToggle.setAttribute('aria-expanded', String(uiState.cpFormOpen));
        if (uiState.cpFormOpen) {
          if (uiState.cpCollapsed && cpBody) {
            uiState.cpCollapsed = false;
            cpBody.hidden = false;
            if (cpCollapseBtn) cpCollapseBtn.setAttribute('aria-expanded', 'true');
            if (cpCaret) cpCaret.textContent = '▾';
          }
          var titleInput = $('tv6-cp-title');
          if (titleInput) titleInput.focus();
        }
      }
      if (cpNewToggle) {
        cpNewToggle.addEventListener('click', function () {
          setCpFormOpen(!uiState.cpFormOpen);
        });
      }
      if (cpCancel) {
        cpCancel.addEventListener('click', function () {
          setCpFormOpen(false);
        });
      }
      if (cpForm) {
        cpForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var titleInput = $('tv6-cp-title');
          var dueInput = $('tv6-cp-due');
          var stepsInput = $('tv6-cp-steps');
          var title = titleInput ? titleInput.value.trim() : '';
          if (!title) return;
          var dueDate = dueInput ? dueInput.value.trim() : '';
          var rawSteps = stepsInput ? stepsInput.value : '';
          var stepTitles = rawSteps
            .split(/[\n,]+/)
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
          if (sim && typeof sim.addCustomProject === 'function') {
            var created = runUserAction(function () { return sim.addCustomProject(title, dueDate, stepTitles); });
            if (created) {
              if (titleInput) titleInput.value = '';
              if (dueInput) dueInput.value = '';
              if (stepsInput) stepsInput.value = '';
              setCpFormOpen(false);
              showToast('📋 새 장기 프로젝트 "' + title + '"이(가) 등록되었습니다!', 'success');
            }
          }
        });
      }

      var cpList = $('tv6-custom-projects-list');
      if (cpList) {
        cpList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-cp-delete]');
          if (delBtn) {
            var delId = delBtn.getAttribute('data-cp-delete');
            if (sim && typeof sim.deleteCustomProject === 'function' && delId) {
              runUserAction(function () { return sim.deleteCustomProject(delId); });
            }
            return;
          }
          var stepBtn = e.target.closest('[data-cp-id][data-cp-step-id]');
          if (stepBtn) {
            var pid = stepBtn.getAttribute('data-cp-id');
            var sid = stepBtn.getAttribute('data-cp-step-id');
            if (sim && typeof sim.toggleCustomProjectStep === 'function') {
              var res = runUserAction(function () { return sim.toggleCustomProjectStep(pid, sid); });
              if (res && res.ok && res.step && res.step.done) {
                if (res.project && res.project.completed) playSfx('playProjectComplete');
                else playSfx('playTaskDone');
              }
            }
          }
        });
        cpList.addEventListener('submit', function (e) {
          var addForm = e.target.closest('[data-cp-add-step]');
          if (!addForm) return;
          e.preventDefault();
          var pid = addForm.getAttribute('data-cp-add-step');
          var input = addForm.querySelector('.tv6-cp-add-step-input');
          var stepTitle = input ? input.value.trim() : '';
          if (!pid || !stepTitle) return;
          if (sim && typeof sim.addCustomProjectStep === 'function') {
            runUserAction(function () { return sim.addCustomProjectStep(pid, stepTitle); });
          }
          if (input) input.value = '';
        });
      }

      // Quick Due-Date Helper Chips (shared by Todo Tab & Onboarding Modal)
      root.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-due-target][data-due-offset]');
        if (!chip) return;
        var targetId = chip.getAttribute('data-due-target');
        var offset = chip.getAttribute('data-due-offset');
        var targetInput = targetId ? $(targetId) : null;
        if (!targetInput) return;
        targetInput.value = offset === 'clear' ? '' : getOffsetDateIso(Number(offset) || 0);
        if (targetId === 'tv6-todo-due') updateTodoRewardPreview();
        else if (targetId === 'tv6-ob-todo-due') updateObRewardPreview();
      });

      // Recurring Todo Controls (shared binder for Main Todo Form & Onboarding Form)
      function bindRepeatControls(kind) {
        var isOb = kind === 'ob';
        var groupEl = $(isOb ? 'tv6-ob-repeat-group' : 'tv6-todo-repeat-group');
        var weekdaysEl = $(isOb ? 'tv6-ob-weekdays' : 'tv6-todo-weekdays');

        if (groupEl) {
          groupEl.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-repeat-type]');
            if (!btn) return;
            var nextType = btn.getAttribute('data-repeat-type') || 'once';
            if (isOb) uiState.obRepeatType = nextType;
            else uiState.todoRepeatType = nextType;
            syncRepeatFormUi(kind);
          });
        }

        if (weekdaysEl) {
          weekdaysEl.addEventListener('click', function (e) {
            var presetBtn = e.target.closest('[data-weekday-preset]');
            if (presetBtn) {
              var preset = presetBtn.getAttribute('data-weekday-preset');
              var nextPresetDays = preset === 'weekend' ? [6, 0] : [1, 2, 3, 4, 5];
              if (isOb) uiState.obRepeatDays = nextPresetDays;
              else uiState.todoRepeatDays = nextPresetDays;
              syncRepeatFormUi(kind);
              return;
            }
            var dayBtn = e.target.closest('[data-weekday]');
            if (!dayBtn) return;
            var wd = Number(dayBtn.getAttribute('data-weekday'));
            if (!isFinite(wd) || wd < 0 || wd > 6) return;
            var cur = normalizeWeekdays(isOb ? uiState.obRepeatDays : uiState.todoRepeatDays);
            var idx = cur.indexOf(wd);
            if (idx >= 0) {
              if (cur.length <= 1) {
                showToast('최소 1개 이상의 요일을 선택해주세요.', 'warn');
                return;
              }
              cur.splice(idx, 1);
            } else {
              cur.push(wd);
            }
            var sorted = normalizeWeekdays(cur);
            if (isOb) uiState.obRepeatDays = sorted;
            else uiState.todoRepeatDays = sorted;
            syncRepeatFormUi(kind);
          });
        }
      }

      bindRepeatControls('todo');
      bindRepeatControls('ob');

      // Todo form (Duration + Repeat + Target Date + Live Reward Preview)
      var todoDurationEl = $('tv6-todo-duration');
      var todoDueEl = $('tv6-todo-due');
      if (todoDurationEl) {
        todoDurationEl.addEventListener('change', updateTodoRewardPreview);
      }
      if (todoDueEl) {
        todoDueEl.addEventListener('change', updateTodoRewardPreview);
        todoDueEl.addEventListener('input', updateTodoRewardPreview);
      }

      var todoTitleInput = $('tv6-todo-title');
      var todoErrorEl = $('tv6-todo-error');
      if (todoTitleInput && todoErrorEl) {
        todoTitleInput.addEventListener('input', function () {
          todoErrorEl.hidden = true;
          todoTitleInput.classList.remove('is-shake');
        });
      }

      var todoForm = $('tv6-todo-form');
      if (todoForm) {
        todoForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var input = $('tv6-todo-title');
          var errEl = $('tv6-todo-error');
          var durSelect = $('tv6-todo-duration');
          var dueInput = $('tv6-todo-due');
          if (!input) return;
          var title = input.value.trim();
          if (!title) {
            if (errEl) {
              errEl.textContent = '✏️ 먼저 할 일을 입력해 주세요!';
              errEl.hidden = false;
            }
            input.classList.remove('is-shake');
            void input.offsetWidth;
            input.classList.add('is-shake');
            if (uiState.todoShakeTimer) clearTimeout(uiState.todoShakeTimer);
            uiState.todoShakeTimer = setTimeout(function () {
              input.classList.remove('is-shake');
              uiState.todoShakeTimer = null;
            }, 380);
            input.focus();
            return;
          }
          if (errEl) errEl.hidden = true;
          input.classList.remove('is-shake');
          var durationMinutes = durSelect ? (Number(durSelect.value) || 60) : 60;
          var repeatType = uiState.todoRepeatType || 'once';
          var repeatDays = repeatType === 'weekly' ? normalizeWeekdays(uiState.todoRepeatDays) : [];
          if (repeatType === 'weekly' && !repeatDays.length) {
            repeatDays = [1, 2, 3, 4, 5];
          }
          var dueDate = repeatType === 'once' && dueInput ? dueInput.value.trim() : '';
          if (sim && typeof sim.addTodo === 'function') {
            runUserAction(function () {
              return sim.addTodo(title, {
                durationMinutes: durationMinutes,
                dueDate: dueDate,
                repeatType: repeatType,
                repeatDays: repeatDays
              });
            });
          }
          input.value = '';
          if (dueInput) dueInput.value = '';
          uiState.todoRepeatType = 'once';
          uiState.todoRepeatDays = [1, 2, 3, 4, 5];
          syncRepeatFormUi('todo');
        });
      }

      // Todo list click (toggle or delete)
      var todoList = $('tv6-todo-list');
      if (todoList) {
        todoList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-todo-delete]');
          if (delBtn) {
            var delId = delBtn.getAttribute('data-todo-delete');
            if (sim && typeof sim.deleteTodo === 'function' && delId) {
              runUserAction(function () { return sim.deleteTodo(delId); });
            }
            return;
          }
          var card = e.target.closest('[data-todo-id]');
          if (!card) return;
          var tid = card.getAttribute('data-todo-id');
          if (sim && typeof sim.toggleTodo === 'function') {
            var res = runUserAction(function () { return sim.toggleTodo(tid); });
            if (res && res.ok && res.todo && res.todo.done) playSfx('playTaskDone');
          }
        });
      }

      // Onboarding Setup Modal Listeners
      var obDurEl = $('tv6-ob-todo-duration');
      var obDueEl = $('tv6-ob-todo-due');
      if (obDurEl) obDurEl.addEventListener('change', updateObRewardPreview);
      if (obDueEl) {
        obDueEl.addEventListener('change', updateObRewardPreview);
        obDueEl.addEventListener('input', updateObRewardPreview);
      }

      var obTodoForm = $('tv6-ob-todo-form');
      if (obTodoForm) {
        obTodoForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var titleEl = $('tv6-ob-todo-title');
          var durEl = $('tv6-ob-todo-duration');
          var dueEl = $('tv6-ob-todo-due');
          var title = titleEl ? titleEl.value.trim() : '';
          if (!title) return;
          var durationMinutes = durEl ? (Number(durEl.value) || 60) : 60;
          var repeatType = uiState.obRepeatType || 'once';
          var repeatDays = repeatType === 'weekly' ? normalizeWeekdays(uiState.obRepeatDays) : [];
          if (repeatType === 'weekly' && !repeatDays.length) {
            repeatDays = [1, 2, 3, 4, 5];
          }
          var dueDate = repeatType === 'once' && dueEl ? dueEl.value.trim() : '';
          if (sim && typeof sim.addTodo === 'function') {
            runUserAction(function () {
              return sim.addTodo(title, {
                durationMinutes: durationMinutes,
                dueDate: dueDate,
                repeatType: repeatType,
                repeatDays: repeatDays
              });
            });
          }
          if (titleEl) {
            titleEl.value = '';
            titleEl.focus();
          }
          if (dueEl) dueEl.value = '';
          uiState.obRepeatType = 'once';
          uiState.obRepeatDays = [1, 2, 3, 4, 5];
          syncRepeatFormUi('ob');
        });
      }

      var obTodoList = $('tv6-ob-todo-list');
      if (obTodoList) {
        obTodoList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-ob-todo-del]');
          if (!delBtn) return;
          var tid = delBtn.getAttribute('data-ob-todo-del');
          if (sim && typeof sim.deleteTodo === 'function' && tid) {
            runUserAction(function () { return sim.deleteTodo(tid); });
          }
        });
      }

      var obHabitForm = $('tv6-ob-habit-form');
      if (obHabitForm) {
        obHabitForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var titleEl = $('tv6-ob-habit-title');
          var title = titleEl ? titleEl.value.trim() : '';
          if (!title) return;
          if (sim && typeof sim.addHabit === 'function') {
            runUserAction(function () { return sim.addHabit(title); });
          }
          if (titleEl) {
            titleEl.value = '';
            titleEl.focus();
          }
        });
      }

      var obHabitList = $('tv6-ob-habit-list');
      if (obHabitList) {
        obHabitList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-ob-habit-del]');
          if (!delBtn) return;
          var hid = delBtn.getAttribute('data-ob-habit-del');
          if (sim && typeof sim.deleteHabit === 'function' && hid) {
            runUserAction(function () { return sim.deleteHabit(hid); });
          }
        });
      }

      var obStartBtn = $('tv6-ob-start-btn');
      if (obStartBtn) {
        obStartBtn.addEventListener('click', function () {
          finishOnboarding(false);
        });
      }

      var obSkipBtn = $('tv6-ob-skip-btn');
      if (obSkipBtn) {
        obSkipBtn.addEventListener('click', function () {
          finishOnboarding(true);
        });
      }

      // Welcome Back Offline Report Modal Listeners
      var offlineOkBtn = $('tv6-offline-ok-btn');
      if (offlineOkBtn) {
        offlineOkBtn.addEventListener('click', function () {
          dismissOfflineModal(true);
        });
      }

      var offlineModalEl = $('tv6-offline-modal');
      if (offlineModalEl) {
        offlineModalEl.addEventListener('click', function (e) {
          if (e.target === offlineModalEl) {
            dismissOfflineModal(false);
          }
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (uiState.offlineReportOpen) {
          e.preventDefault();
          dismissOfflineModal(false);
        } else if (uiState.authOpen && canCloseAuthModal()) {
          e.preventDefault();
          closeAuthModal();
        } else if (uiState.flowPopoverKey) {
          e.preventDefault();
          closeFlowPopover();
        }
      });

      // Local Account Auth Modal & Logout Listeners
      var authTabSignup = $('tv6-auth-tab-signup');
      if (authTabSignup) {
        authTabSignup.addEventListener('click', function () {
          setAuthMode('signup');
        });
      }

      var authTabLogin = $('tv6-auth-tab-login');
      if (authTabLogin) {
        authTabLogin.addEventListener('click', function () {
          setAuthMode('login');
        });
      }

      var authQuickList = $('tv6-auth-quick-list');
      if (authQuickList) {
        authQuickList.addEventListener('click', function (e) {
          var chip = e.target.closest('[data-auth-quick-id]');
          if (!chip) return;
          var pickedId = chip.getAttribute('data-auth-quick-id') || '';
          var idEl = $('tv6-auth-id');
          var pwEl = $('tv6-auth-pw');
          if (idEl) idEl.value = pickedId;
          setAuthError('');
          if (pwEl) pwEl.focus();
        });
      }

      var authForm = $('tv6-auth-form');
      if (authForm) {
        authForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var auth = getAuth();
          if (!auth) {
            setAuthError('계정 시스템을 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.');
            return;
          }
          var idEl = $('tv6-auth-id');
          var pwEl = $('tv6-auth-pw');
          var pw2El = $('tv6-auth-pw2');
          var legacyWrap = $('tv6-auth-legacy-wrap');
          var legacyCheck = $('tv6-auth-adopt-legacy');

          var username = idEl ? idEl.value.trim() : '';
          var password = pwEl ? pwEl.value : '';
          var password2 = pw2El ? pw2El.value : '';

          if (!username) {
            setAuthError('아이디를 입력해주세요.');
            if (idEl) idEl.focus();
            return;
          }
          if (!password) {
            setAuthError('비밀번호를 입력해주세요.');
            if (pwEl) pwEl.focus();
            return;
          }

          var res;
          if (uiState.authMode === 'signup') {
            if (password !== password2) {
              setAuthError('비밀번호 확인이 일치하지 않습니다.');
              if (pw2El) pw2El.focus();
              return;
            }
            var adoptLegacy = Boolean(legacyCheck && legacyCheck.checked && legacyWrap && !legacyWrap.hidden);
            res = auth.register(username, password, { adoptLegacy: adoptLegacy });
            if (!res || !res.ok || !res.user) {
              setAuthError((res && res.error) || '계정을 만들 수 없습니다. 입력 내용을 확인해주세요.');
              return;
            }
            onAuthSuccess(res.user);
          } else {
            res = auth.login(username, password);
            if (!res || !res.ok || !res.user) {
              setAuthError((res && res.error) || '아이디 또는 비밀번호가 올바르지 않습니다.');
              if (pwEl) pwEl.focus();
              return;
            }
            onAuthSuccess(res.user);
          }
        });
      }

      var authCloseBtn = $('tv6-auth-close');
      if (authCloseBtn) {
        authCloseBtn.addEventListener('click', function () {
          if (canCloseAuthModal()) closeAuthModal();
        });
      }

      var authModalEl = $('tv6-auth-modal');
      if (authModalEl) {
        authModalEl.addEventListener('click', function (e) {
          if (e.target === authModalEl && canCloseAuthModal()) {
            closeAuthModal();
          }
        });
      }

      var authGuestBtn = $('tv6-auth-guest-btn');
      if (authGuestBtn) {
        authGuestBtn.addEventListener('click', function () {
          var auth = getAuth();
          var curUser = (auth && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
          if (isGuestSession(curUser)) {
            closeAuthModal();
            return;
          }
          if (!auth || typeof auth.enterGuestMode !== 'function') {
            setAuthError('게스트 모드를 시작할 수 없습니다. 새로고침 후 다시 시도해주세요.');
            return;
          }
          var res = auth.enterGuestMode();
          if (!res || !res.ok || !res.user) {
            setAuthError((res && res.error) || '게스트 모드를 시작하지 못했습니다.');
            return;
          }
          onAuthSuccess(res.user, { isGuestEntry: true });
        });
      }

      var userBadgeEl = $('tv6-user-badge');
      if (userBadgeEl) {
        var openGuestUpgrade = function () {
          var auth = getAuth();
          var curUser = (auth && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
          if (isGuestSession(curUser)) {
            openAuthModal('signup', { precheckAdopt: true });
          }
        };
        userBadgeEl.addEventListener('click', openGuestUpgrade);
        userBadgeEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGuestUpgrade();
          }
        });
      }

      var logoutBtn = $('tv6-btn-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          var auth = getAuth();
          var curUser = (auth && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
          if (isGuestSession(curUser)) {
            openAuthModal('signup', { precheckAdopt: true });
            return;
          }
          handleLogout();
        });
      }

      // Events Tab form & list
      var eventDateInput = $('tv6-event-date');
      var eventCatSelect = $('tv6-event-category');
      if (eventDateInput && !eventDateInput.value) {
        eventDateInput.value = getTodayIso();
      }
      if (eventDateInput) {
        eventDateInput.addEventListener('change', updateEventRewardPreview);
        eventDateInput.addEventListener('input', updateEventRewardPreview);
      }
      if (eventCatSelect) {
        eventCatSelect.addEventListener('change', updateEventRewardPreview);
      }
      var eventForm = $('tv6-event-form');
      if (eventForm) {
        eventForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var titleEl = $('tv6-event-title');
          var dateEl = $('tv6-event-date');
          var timeEl = $('tv6-event-time');
          var catEl = $('tv6-event-category');
          var memoEl = $('tv6-event-memo');
          var title = titleEl ? titleEl.value.trim() : '';
          var date = dateEl ? dateEl.value.trim() : getTodayIso();
          if (!title || !date) return;
          var details = {
            title: title,
            date: date,
            time: timeEl ? timeEl.value.trim() : '',
            category: catEl ? catEl.value : 'event',
            memo: memoEl ? memoEl.value.trim() : ''
          };
          if (sim && typeof sim.addEvent === 'function') {
            var created = runUserAction(function () { return sim.addEvent(details); });
            if (created) {
              if (titleEl) titleEl.value = '';
              if (timeEl) timeEl.value = '';
              if (memoEl) memoEl.value = '';
              if (dateEl && !dateEl.value) dateEl.value = getTodayIso();
              updateEventRewardPreview();
              showToast('📅 일정 "' + title + '"이(가) 추가되었습니다!', 'success');
            }
          }
        });
      }

      var eventsList = $('tv6-events-list');
      if (eventsList) {
        eventsList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-event-delete]');
          if (delBtn) {
            var delId = delBtn.getAttribute('data-event-delete');
            if (sim && typeof sim.deleteEvent === 'function' && delId) {
              runUserAction(function () { return sim.deleteEvent(delId); });
            }
            return;
          }
          var togBtn = e.target.closest('[data-event-toggle]');
          if (togBtn) {
            var eid = togBtn.getAttribute('data-event-toggle');
            if (sim && typeof sim.toggleEventDone === 'function' && eid) {
              var res = runUserAction(function () { return sim.toggleEventDone(eid); });
              if (res && res.ok && res.event && res.event.done) {
                playSfx(res.event.category === 'anniversary' ? 'playEraUp' : 'playTaskDone');
              }
            }
          }
        });
      }

      // Habit list click & shield shortcut
      var gotoShopShieldBtn = $('tv6-btn-goto-shop-shield');
      if (gotoShopShieldBtn) {
        gotoShopShieldBtn.addEventListener('click', function () {
          uiState.shopFilter = 'boosters';
          switchTab('shop');
          if (sim && typeof sim.getState === 'function') {
            uiState.lastRenderSigs.shop = '';
            renderShop(sim.getState());
          }
        });
      }

      // Gold Shop filters & actions
      var shopFilters = $('tv6-shop-filters');
      if (shopFilters) {
        shopFilters.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-shop-filter]');
          if (!btn || !sim) return;
          var nextF = btn.getAttribute('data-shop-filter') || 'all';
          if (nextF === uiState.shopFilter) return;
          uiState.shopFilter = nextF;
          uiState.lastRenderSigs.shop = '';
          renderShop(sim.getState());
        });
      }

      var shopContent = $('tv6-shop-content');
      if (shopContent) {
        shopContent.addEventListener('change', function (e) {
          if (!sim) return;
          var target = e.target;
          if (!target) return;
          if (target.id === 'tv6-ex-from') {
            var nextFrom = target.value;
            if (nextFrom === uiState.exTo) {
              uiState.exTo = uiState.exFrom;
            }
            uiState.exFrom = nextFrom;
            target.blur();
            uiState.lastRenderSigs.shop = '';
            renderShop(sim.getState());
          } else if (target.id === 'tv6-ex-to') {
            var nextTo = target.value;
            if (nextTo === uiState.exFrom) {
              uiState.exFrom = uiState.exTo;
            }
            uiState.exTo = nextTo;
            target.blur();
            uiState.lastRenderSigs.shop = '';
            renderShop(sim.getState());
          }
        });
        shopContent.addEventListener('click', function (e) {
          if (!sim) return;
          var swapBtn = e.target.closest('[data-ex-swap]');
          if (swapBtn) {
            var tmpKey = uiState.exFrom;
            uiState.exFrom = uiState.exTo;
            uiState.exTo = tmpKey;
            uiState.lastRenderSigs.shop = '';
            renderShop(sim.getState());
            return;
          }
          var exAmtBtn = e.target.closest('[data-ex-amt]');
          if (exAmtBtn) {
            uiState.exPreset = exAmtBtn.getAttribute('data-ex-amt') || '30';
            uiState.lastRenderSigs.shop = '';
            renderShop(sim.getState());
            return;
          }
          var exSubmitBtn = e.target.closest('[data-ex-submit]');
          if (exSubmitBtn && typeof sim.exchangeResources === 'function') {
            var curSt = sim.getState();
            var amt = computeExchangeAmount(curSt ? curSt.resources : {}, uiState.exFrom, uiState.exPreset);
            var exRes = runUserAction(function () {
              return sim.exchangeResources(uiState.exFrom, uiState.exTo, amt);
            });
            if (exRes && exRes.ok) playSfx('playTaskDone');
            return;
          }
          var actBtn = e.target.closest('[data-shop-action]');
          if (actBtn) {
            var act = actBtn.getAttribute('data-shop-action');
            if (act === 'festival' && typeof sim.activateFestival === 'function') {
              var fRes = runUserAction(function () { return sim.activateFestival(); });
              if (fRes && fRes.ok) playSfx('playProjectComplete');
            } else if (act === 'focus_contract' && typeof sim.activateFocusContract === 'function') {
              var fcRes = runUserAction(function () { return sim.activateFocusContract(); });
              if (fcRes && fcRes.ok) playSfx('playTaskDone');
            } else if (act === 'streak_shield' && typeof sim.buyStreakShield === 'function') {
              var shRes = runUserAction(function () { return sim.buyStreakShield(); });
              if (shRes && shRes.ok) playSfx('playTaskDone');
            }
            return;
          }
          var tradeBtn = e.target.closest('[data-trade-key][data-trade-mult]');
          if (tradeBtn && typeof sim.tradeGoldForResource === 'function') {
            var tKey = tradeBtn.getAttribute('data-trade-key');
            var tMult = Number(tradeBtn.getAttribute('data-trade-mult')) || 1;
            var tRes = runUserAction(function () { return sim.tradeGoldForResource(tKey, tMult); });
            if (tRes && tRes.ok) playSfx('playTaskDone');
            return;
          }
          var upgBtn = e.target.closest('[data-upgrade-id]');
          if (upgBtn && typeof sim.buyUpgrade === 'function') {
            var uid = upgBtn.getAttribute('data-upgrade-id');
            var uRes = runUserAction(function () { return sim.buyUpgrade(uid); });
            if (uRes && uRes.ok) playSfx('playProjectComplete');
            return;
          }
          var seasonBtn = e.target.closest('[data-season-id]');
          if (seasonBtn && typeof sim.unlockOrSetSeason === 'function') {
            var sid = seasonBtn.getAttribute('data-season-id');
            var beforeUnlocked = (sim.getState().unlockedSeasons || []).indexOf(sid) >= 0;
            var sRes = runUserAction(function () { return sim.unlockOrSetSeason(sid); });
            if (sRes && sRes.ok) {
              playSfx(beforeUnlocked ? 'playTaskDone' : 'playEraAdvance');
            }
          }
        });
      }

      // Habit Add Form
      var habitAddForm = $('tv6-habit-add-form');
      if (habitAddForm) {
        habitAddForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var titleEl = $('tv6-habit-title');
          var title = titleEl ? titleEl.value.trim() : '';
          if (!title) return;
          if (sim && typeof sim.addHabit === 'function') {
            var added = runUserAction(function () { return sim.addHabit(title); });
            if (added) {
              if (titleEl) titleEl.value = '';
              showToast('🔥 새 매일 습관 "' + title + '"이(가) 추가되었습니다!', 'success');
            }
          }
        });
      }

      var habitList = $('tv6-habit-list');
      if (habitList) {
        habitList.addEventListener('click', function (e) {
          var delBtn = e.target.closest('[data-habit-delete]');
          if (delBtn) {
            var delId = delBtn.getAttribute('data-habit-delete');
            if (sim && typeof sim.deleteHabit === 'function' && delId) {
              runUserAction(function () { return sim.deleteHabit(delId); });
            }
            return;
          }
          var card = e.target.closest('[data-habit-id]');
          if (!card) return;
          var hid = card.getAttribute('data-habit-id');
          if (sim && typeof sim.toggleHabit === 'function') {
            var res = runUserAction(function () { return sim.toggleHabit(hid); });
            if (res && res.ok && res.habit && res.habit.doneToday) playSfx('playTaskDone');
          }
        });
      }

      // Focus presets & buttons
      var presetsEl = $('tv6-focus-presets');
      if (presetsEl) {
        presetsEl.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-preset-id]');
          if (!btn) return;
          selectFocusPreset(btn.getAttribute('data-preset-id'));
        });
      }

      var focusToggleBtn = $('tv6-btn-focus-toggle');
      if (focusToggleBtn) {
        focusToggleBtn.addEventListener('click', function () {
          setFocusRunning(!uiState.focusRunning);
        });
      }

      var focusResetBtn = $('tv6-btn-focus-reset');
      if (focusResetBtn) {
        focusResetBtn.addEventListener('click', function () {
          setFocusRunning(false);
          var preset = getSelectedFocusPreset();
          uiState.focusRemainingSec = preset ? preset.seconds : 1500;
          renderFocusPanel();
        });
      }

      // Landmark filter pills
      var lmFilters = $('tv6-lm-filters');
      if (lmFilters) {
        lmFilters.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-lm-filter]');
          if (!btn || !sim) return;
          var nextFilter = btn.getAttribute('data-lm-filter');
          if (nextFilter === uiState.landmarkFilter) return;
          uiState.landmarkFilter = nextFilter;
          uiState.lastRenderSigs.projects = '';
          renderProjects(sim.getState());
        });
      }

      // Landmark auto-build queue banner actions
      var lmQueue = $('tv6-lm-queue');
      if (lmQueue) {
        lmQueue.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-lm-queue-action]');
          if (!btn || !sim) return;
          var act = btn.getAttribute('data-lm-queue-action');
          if (act === 'build-now' && typeof sim.triggerAutoBuildOnce === 'function') {
            var qRes = runUserAction(function () { return sim.triggerAutoBuildOnce(); });
            if (qRes && qRes.ok) playSfx('playBuild');
          } else if (act === 'cancel-first' && typeof sim.unqueueLandmark === 'function') {
            var qid = btn.getAttribute('data-lm-id');
            if (qid) runUserAction(function () { return sim.unqueueLandmark(qid); });
          }
        });
      }

      // Monument projects steps & landmark card actions
      var projectList = $('tv6-project-list');
      if (projectList) {
        projectList.addEventListener('click', function (e) {
          var row = e.target.closest('[data-project-id][data-step-id]');
          if (row) {
            var pid = row.getAttribute('data-project-id');
            var sid = row.getAttribute('data-step-id');
            if (sim && typeof sim.toggleProjectStep === 'function') {
              var pRes = runUserAction(function () { return sim.toggleProjectStep(pid, sid); });
              if (pRes && pRes.ok) playSfx('playTaskDone');
            }
            return;
          }
          var actBtn = e.target.closest('[data-lm-action]');
          if (!actBtn || !sim) return;
          var action = actBtn.getAttribute('data-lm-action');
          var lmId = actBtn.getAttribute('data-lm-id');
          if (action === 'place' && lmId) {
            var curSt = sim.getState();
            var targetLm = findLandmarkState(curSt, lmId);
            var targetCost = (targetLm && targetLm.cost) || ((getLandmarkDef(lmId) || {}).cost) || null;
            var isTargetAff = targetLm && targetLm.affordable !== undefined
              ? !!targetLm.affordable
              : canAfford(curSt && curSt.resources, targetCost);
            if (!isTargetAff && uiState.selectedLandmarkId !== lmId) {
              actBtn.classList.remove('is-shake');
              void actBtn.offsetWidth;
              actBtn.classList.add('is-shake');
              setTimeout(function () {
                actBtn.classList.remove('is-shake');
              }, 380);
              var lmShortageText = formatShortageText(curSt && curSt.resources, targetCost);
              showToast(
                '⚠️ 자원이 부족합니다 — ' +
                (lmShortageText ? (lmShortageText + ' · ') : '') +
                '"🤖 자동건설 추가"로 비축 예약할 수 있어요!',
                'warn'
              );
              return;
            }
            setLandmarkBuildMode(uiState.selectedLandmarkId === lmId ? null : lmId);
          } else if (action === 'queue' && lmId && typeof sim.queueLandmarkForAutoBuild === 'function') {
            if (uiState.selectedLandmarkId === lmId) setBuildMode(null);
            runUserAction(function () { return sim.queueLandmarkForAutoBuild(lmId); });
          } else if (action === 'unqueue' && lmId && typeof sim.unqueueLandmark === 'function') {
            runUserAction(function () { return sim.unqueueLandmark(lmId); });
          } else if (action === 'inspect') {
            var buid = actBtn.getAttribute('data-building-uid');
            if (!buid) {
              var st = sim.getState();
              var match = (st.buildings || []).find(function (b) {
                return b.isLandmark && (b.landmarkId === lmId || b.type === lmId || b.id === lmId);
              });
              if (match) buid = match.uid;
            }
            if (buid) {
              if (uiState.selectedBuildId || uiState.selectedLandmarkId) setBuildMode(null);
              setSelectedBuilding(buid);
            }
          }
        });
      }

      root.addEventListener('keydown', function (e) {
        var item = e.target.closest('[data-todo-id], [data-habit-id]');
        if (item && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          item.click();
          var nextItem = Array.from(root.querySelectorAll('[data-todo-id], [data-habit-id]')).find(function (candidate) {
            return candidate.dataset.todoId === item.dataset.todoId &&
              candidate.dataset.habitId === item.dataset.habitId;
          });
          if (nextItem) nextItem.focus({ preventScroll: true });
        }
        if (e.key === 'Escape') {
          if (uiState.authOpen && canCloseAuthModal()) closeAuthModal();
          else if (uiState.flowPopoverKey) closeFlowPopover();
          else if (uiState.stageFullscreen) setStageFullscreen(false);
          else if (uiState.roadMode) setRoadMode(false);
          else if (uiState.selectedBuildId || uiState.selectedLandmarkId) setBuildMode(null);
          else if (uiState.selectedBuildingUid) setSelectedBuilding(null);
          else if (uiState.previewEra) setPreviewEra(null);
        }
      });
    }

    // ==================== Bootstrap Sim & Non-Blocking 3D Renderer ====================
    var bootAuth = getAuth();
    var bootUser = (bootAuth && typeof bootAuth.getCurrentUser === 'function') ? bootAuth.getCurrentUser() : null;
    var SimCtor = window.FoundationSimV6 || window.FoundationSimV5;
    if (typeof SimCtor === 'function') {
      sim = new SimCtor({
        onStateChange: handleStateChange,
        onEvent: handleSimEvent,
        waitForAuth: Boolean(bootAuth && !bootUser),
        storageKey: bootUser ? bootUser.storageKey : null
      });
    } else {
      var todoListFallback = $('tv6-todo-list');
      if (todoListFallback) {
        todoListFallback.textContent = '영지를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.';
      }
    }

    // Bind UI events and render HUD/Auth/Todos/Tabs FIRST (<50ms interactive startup)
    bindEvents();
    updateUserBadge(bootUser);
    if (bootAuth && !bootUser) {
      openAuthModal();
    }
    syncBgmUi();
    syncGfxQualityUi();
    syncDesktopDensityUi();
    syncMobileNavUi();
    syncFullscreenButtonUi();
    syncRepeatFormUi('todo');
    syncRepeatFormUi('ob');
    updateEventRewardPreview();
    renderFocusPanel();

    if (sim && typeof sim.getState === 'function') {
      handleStateChange(sim.getState());
    }

    var viewport = $('tv6-stage-viewport');
    var RendererCtor = window.FoundationRendererV6 || window.FoundationRendererV5;
    var stageLoadingEl = null;
    var mountRafId = null;
    var mountTimerId = null;
    var swRegisterTimerId = null;
    var contextLostTimerId = null;
    var contextLostOverlayEl = null;
    var isDestroyed = false;

    // Register Offline PWA Service Worker cleanly (deferred 2.5s after load so SW install/update never competes with WebGL boot)
    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')
    ) {
      var registerSw = function () {
        swRegisterTimerId = null;
        if (isDestroyed) return;
        navigator.serviceWorker.register('./sw.js').catch(function () { /* ignore sw registration errors */ });
      };
      var scheduleRegisterSw = function () {
        if (isDestroyed || swRegisterTimerId !== null) return;
        swRegisterTimerId = setTimeout(registerSw, 2500);
      };
      if (document.readyState === 'complete') {
        scheduleRegisterSw();
      } else {
        window.addEventListener('load', scheduleRegisterSw, { once: true });
      }
    }

    function clearContextLostRecovery() {
      if (contextLostTimerId !== null) {
        clearTimeout(contextLostTimerId);
        contextLostTimerId = null;
      }
      if (contextLostOverlayEl && contextLostOverlayEl.parentNode) {
        contextLostOverlayEl.parentNode.removeChild(contextLostOverlayEl);
      }
      contextLostOverlayEl = null;
    }

    function reloadInUltraLiteSafeMode(failsCount) {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(GFX_QUALITY_STORAGE_KEY, 'fast');
        }
      } catch (_) {}
      writeBootGuard({
        status: 'booting',
        ts: Date.now(),
        mode: 'fast',
        fails: Math.max(2, Number(failsCount) || 2),
        ultraLite: true
      });
      if (sim && typeof sim.saveToStorage === 'function') {
        try { sim.saveToStorage(); } catch (_) {}
      }
      location.reload();
    }

    function showContextLostOverlay() {
      if (isDestroyed || !viewport) return;
      if (contextLostOverlayEl && contextLostOverlayEl.parentNode) return;
      var overlay = document.createElement('div');
      overlay.className = 'tv6-stage-fallback';
      overlay.setAttribute('role', 'alert');
      overlay.style.background = 'rgba(24, 34, 24, 0.84)';
      overlay.style.backdropFilter = 'blur(4px)';
      overlay.style.zIndex = '25';
      overlay.style.gap = '10px';
      overlay.innerHTML =
        '<strong>⚠️ 3D 화면 연결이 잠시 끊어졌습니다</strong>' +
        '<span>기기의 그래픽 메모리가 부족하거나 백그라운드 전환으로 일시 중단되었어요.<br/>할 일, 습관, 일정은 지금도 그대로 이용할 수 있습니다.</span>';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tv6-btn-primary';
      btn.textContent = '⚡ 초경량 모드로 다시 열기';
      btn.style.marginTop = '4px';
      btn.style.padding = '9px 16px';
      btn.style.fontSize = '13px';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', function () {
        reloadInUltraLiteSafeMode(2);
      });
      overlay.appendChild(btn);
      viewport.appendChild(overlay);
      contextLostOverlayEl = overlay;
    }

    if (viewport && typeof RendererCtor === 'function') {
      stageLoadingEl = document.createElement('div');
      stageLoadingEl.className = 'tv6-stage-fallback';
      stageLoadingEl.style.background = 'rgba(34, 48, 32, 0.22)';
      stageLoadingEl.style.pointerEvents = 'none';
      stageLoadingEl.innerHTML = '<strong>🌿 3D 영지를 불러오는 중...</strong>' +
        '<span>할 일, 습관, 일정은 지금 바로 이용할 수 있어요.</span>';
      viewport.appendChild(stageLoadingEl);
    }

    function startFallbackSimLoop() {
      if (fallbackRaf || !sim || typeof sim.step !== 'function') return;
      lastFrameTime = performance.now();
      var tickFallback = function (now) {
        if (isDestroyed || renderer) {
          fallbackRaf = null;
          return;
        }
        var dt = Math.min(0.1, (now - lastFrameTime) / 1000);
        lastFrameTime = now;
        sim.step(dt);
        fallbackRaf = requestAnimationFrame(tickFallback);
      };
      fallbackRaf = requestAnimationFrame(tickFallback);
    }

    function mountRenderer() {
      if (isDestroyed) return;
      if (stageLoadingEl && stageLoadingEl.parentNode) {
        stageLoadingEl.parentNode.removeChild(stageLoadingEl);
      }
      stageLoadingEl = null;
      clearContextLostRecovery();

      var fails = 0;
      var useUltraLite = false;
      var forceQuality = null;
      var bootMode = getGfxQualityMode();

      if (viewport && typeof RendererCtor === 'function') {
        var safeParam = false;
        try {
          safeParam = Boolean(location && location.search && location.search.indexOf('safe=1') >= 0);
        } catch (_) {}

        var guard = readBootGuard();
        var crashed = Boolean(
          guard &&
          guard.status === 'booting' &&
          (Date.now() - Number(guard.ts || 0)) < 180000
        );

        if (safeParam || crashed) {
          fails = (guard && guard.fails ? Number(guard.fails) : 0) + 1;
          forceQuality = 'fast';
          try {
            if (window.localStorage) window.localStorage.setItem(GFX_QUALITY_STORAGE_KEY, 'fast');
          } catch (_) {}
          if (safeParam || (guard && (guard.mode === 'fast' || guard.ultraLite)) || fails >= 2) {
            useUltraLite = true;
          }
          showToast(
            '🛡️ 이전 실행 중 메모리 부족이 감지되어 ' +
              (useUltraLite ? '초경량 안전 모드' : '쾌적 화질 모드') +
              '로 자동 복구했습니다.',
            'warn'
          );
        } else {
          fails = 0;
          useUltraLite = false;
        }

        bootUltraLiteActive = useUltraLite;
        bootMode = forceQuality || getGfxQualityMode();
        writeBootGuard({
          status: 'booting',
          ts: Date.now(),
          mode: bootMode,
          fails: fails
        });

        try {
          renderer = new RendererCtor(viewport, {
            forceQualityMode: forceQuality,
            ultraLite: useUltraLite,
            onFirstFramesReady: function () {
              bootGuardSettled = true;
              writeBootGuard({
                status: 'ok',
                ts: Date.now(),
                fails: 0
              });
            },
            onContextLost: function () {
              if (isDestroyed) return;
              if (contextLostTimerId !== null) {
                clearTimeout(contextLostTimerId);
              }
              contextLostTimerId = setTimeout(function () {
                contextLostTimerId = null;
                showContextLostOverlay();
              }, 2200);
            },
            onContextRestored: function () {
              clearContextLostRecovery();
            },
            onGroundClick: function (x, z) {
              if (uiState.roadMode || uiState.selectedLandmarkId || uiState.selectedBuildId) {
                exitPreviewForAction('실제 시대로 돌아가 건설을 진행합니다.');
              }
              if (uiState.roadMode && sim) {
                if (uiState.selectedRoadStyle === 'erase') {
                  if (typeof sim.removeRoadTileAt === 'function') {
                    var eraseRes = runUserAction(function () { return sim.removeRoadTileAt(x, z); });
                    if (eraseRes && eraseRes.ok) {
                      playSfx('playBuild');
                    } else if (eraseRes && !eraseRes.ok && eraseRes.reason) {
                      showToast(eraseRes.reason, 'warn');
                    }
                  }
                } else if (typeof sim.placeRoadTile === 'function') {
                  var roadRes = runUserAction(function () { return sim.placeRoadTile(x, z, uiState.selectedRoadStyle); });
                  var roadOk = roadRes === true || (roadRes && roadRes.ok !== false && roadRes !== false);
                  if (roadOk) playSfx('playBuild');
                }
              } else if (uiState.selectedLandmarkId && sim && typeof sim.placeLandmarkAt === 'function') {
                var lmResult = runUserAction(function () { return sim.placeLandmarkAt(x, z, uiState.selectedLandmarkId); });
                var lmOk = lmResult === true || (lmResult && lmResult.ok !== false && lmResult !== false);
                if (lmOk) {
                  playSfx('playBuild');
                  setBuildMode(null);
                }
              } else if (uiState.selectedBuildId && sim && typeof sim.buildAt === 'function') {
                var result = runUserAction(function () { return sim.buildAt(x, z, uiState.selectedBuildId); });
                var ok = result === true || (result && result.ok !== false && result !== false);
                if (ok) {
                  playSfx('playBuild');
                  setBuildMode(null);
                  if (sim && typeof sim.advanceTutorialStep === 'function') {
                    var postSt = typeof sim.getState === 'function' ? sim.getState() : null;
                    if (postSt && postSt.tutorialStep === 2) {
                      runUserAction(function () { return sim.advanceTutorialStep(3); });
                    }
                  }
                }
              } else {
                setSelectedBuilding(null);
              }
            },
            onBuildingClick: function (uid) {
              if (uiState.roadMode || uiState.selectedBuildId || uiState.selectedLandmarkId) {
                setBuildMode(null);
              }
              setSelectedBuilding(uid);
              if (sim && typeof sim.advanceTutorialStep === 'function' && typeof sim.getState === 'function') {
                var curTutSt = sim.getState();
                if (curTutSt && curTutSt.tutorialStep === 2) {
                  runUserAction(function () { return sim.advanceTutorialStep(3); });
                }
              }
            },
            onTick: function (dt) {
              if (sim && typeof sim.step === 'function') {
                sim.step(Math.min(0.05, Math.max(0, dt || 0.016)));
                if (renderer && typeof renderer.syncMovers === 'function' && typeof sim.getMovers === 'function') {
                  try {
                    var movers = sim.getMovers();
                    renderer.syncMovers(movers.villagers, movers.ships, movers.vehicles);
                  } catch (_) {}
                }
              }
            }
          });

          if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(function () {
              if (renderer && typeof renderer.resize === 'function') {
                try { renderer.resize(); } catch (_) {}
              }
            });
            resizeObserver.observe(viewport);
          }
        } catch (err) {
          renderer = null;
          writeBootGuard({
            status: 'booting',
            ts: Date.now(),
            mode: bootMode,
            fails: fails + 1
          });
        }
      }

      if (renderer) {
        renderer.onGhostValidate = updateGhostReasonBadge;
        if (viewport) {
          viewport.addEventListener('pointerleave', hideGhostReasonBadge);
        }
        if (fallbackRaf) {
          cancelAnimationFrame(fallbackRaf);
          fallbackRaf = null;
        }
        // Sync any UI mode toggled prior to WebGL mount
        if (uiState.theme && uiState.theme !== 'day' && typeof renderer.setTheme === 'function') {
          try { renderer.setTheme(uiState.theme); } catch (_) {}
        }
        if (uiState.focusRunning && typeof renderer.setFocusActive === 'function') {
          try { renderer.setFocusActive(true); } catch (_) {}
        }
        if (typeof renderer.setBuildMode === 'function') {
          try {
            if (uiState.roadMode) {
              renderer.setBuildMode(uiState.selectedRoadStyle === 'erase' ? 'road:erase' : ('road_tile:' + uiState.selectedRoadStyle));
            } else if (uiState.selectedLandmarkId) {
              renderer.setBuildMode('landmark:' + uiState.selectedLandmarkId);
            } else if (uiState.selectedBuildId) {
              renderer.setBuildMode(uiState.selectedBuildId);
            }
          } catch (_) {}
        }
        if (uiState.selectedBuildingUid && typeof renderer.setSelectedBuilding === 'function') {
          try { renderer.setSelectedBuilding(uiState.selectedBuildingUid); } catch (_) {}
        }

        if (sim && typeof sim.getState === 'function') {
          var currentState = sim.getState();
          if (typeof renderer.stampPath === 'function' && Array.isArray(currentState.initialPaths)) {
            currentState.initialPaths.forEach(function (pt) {
              if (pt && typeof pt.x === 'number' && typeof pt.z === 'number') {
                try { renderer.stampPath(pt.x, pt.z, pt.strength != null ? pt.strength : 0.7); } catch (_) {}
              }
            });
          }
          syncVisualEraToStageAndAudio(currentState);
        }
        syncGfxQualityUi();
        return;
      }

      if (viewport) {
        var fallback = document.createElement('div');
        fallback.className = 'tv6-stage-fallback';
        fallback.style.zIndex = '25';
        fallback.style.gap = '10px';
        fallback.innerHTML = '<strong>3D 초원을 열 수 없어요</strong>' +
          '<span>할 일, 습관, 집중, 목표는 계속 이용할 수 있어요.</span>';
        var retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'tv6-btn-primary';
        retryBtn.textContent = '⚡ 초경량 안전 모드로 재시도';
        retryBtn.style.marginTop = '4px';
        retryBtn.style.padding = '9px 16px';
        retryBtn.style.fontSize = '13px';
        retryBtn.style.cursor = 'pointer';
        retryBtn.addEventListener('click', function () {
          reloadInUltraLiteSafeMode(fails + 1);
        });
        fallback.appendChild(retryBtn);
        viewport.appendChild(fallback);
      }
      startFallbackSimLoop();
    }

    // Defer heavy WebGL mount by one frame so first paint & UI interaction happen immediately,
    // with a 120ms safety fallback so mobile/PWA rAF throttling can never leave the loader stuck.
    var mountStarted = false;
    function runMountOnce() {
      if (mountStarted || isDestroyed) return;
      mountStarted = true;
      if (mountRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(mountRafId);
        mountRafId = null;
      }
      if (mountTimerId !== null) {
        clearTimeout(mountTimerId);
        mountTimerId = null;
      }
      mountRenderer();
    }
    if (typeof requestAnimationFrame === 'function') {
      mountRafId = requestAnimationFrame(function () {
        mountRafId = null;
        setTimeout(runMountOnce, 0);
      });
      mountTimerId = setTimeout(runMountOnce, 120);
    } else {
      mountTimerId = setTimeout(runMountOnce, 16);
    }

    // Drag-to-scroll support on non-3D/non-input surfaces (mouse drag up/down to scroll page or scrollable panels)
    var dragScroll = { active: false, moved: false, startY: 0, startScrollTop: 0, targetEl: null };
    function findScrollableAncestor(el) {
      var cur = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        if (cur.id === 'tv6-stage-viewport') return null;
        var cs = window.getComputedStyle(cur);
        if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 4) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return document.scrollingElement || document.documentElement;
    }
    var appRootEl = document.querySelector('.tv6-app');
    if (appRootEl) {
      appRootEl.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || e.pointerType === 'touch') return;
        if (e.target.closest('#tv6-stage-viewport, input, textarea, select, button, a, label, [role="button"]')) return;
        var scroller = findScrollableAncestor(e.target);
        if (!scroller) return;
        dragScroll.active = true;
        dragScroll.moved = false;
        dragScroll.startY = e.clientY;
        dragScroll.startScrollTop = scroller.scrollTop;
        dragScroll.targetEl = scroller;
      });
      window.addEventListener('pointermove', function (e) {
        if (!dragScroll.active || !dragScroll.targetEl) return;
        var dy = e.clientY - dragScroll.startY;
        if (Math.abs(dy) > 4) {
          dragScroll.moved = true;
          document.body.style.userSelect = 'none';
        }
        if (dragScroll.moved) {
          dragScroll.targetEl.scrollTop = dragScroll.startScrollTop - dy;
        }
      });
      var endDragScroll = function () {
        if (!dragScroll.active) return;
        dragScroll.active = false;
        dragScroll.targetEl = null;
        document.body.style.userSelect = '';
      };
      window.addEventListener('pointerup', endDragScroll);
      window.addEventListener('pointercancel', endDragScroll);
    }

    window.addEventListener('pagehide', function () {
      if (!bootGuardSettled && renderer && renderer._renderedFrameCount >= 1) {
        bootGuardSettled = true;
        var curGuard = readBootGuard();
        if (curGuard && curGuard.status === 'booting') {
          writeBootGuard({ status: 'ok', ts: Date.now(), fails: 0 });
        }
      }
    });

    // Live 1-second timer for active Festival countdown in HUD & Shop tab
    uiState.festivalTickHandle = setInterval(function () {
      if (!sim || typeof sim.getState !== 'function') return;
      var st = sim.getState();
      var pill = $('tv6-buff-festival');
      if (st.festivalEndsAt > 0 || (pill && !pill.hidden)) {
        updateFestivalCountdownUi(st);
      }
    }, 1000);

    var controller = {
      initialized: true,
      getSim: function () { return sim; },
      getRenderer: function () { return renderer; },
      setBuildMode: setBuildMode,
      setLandmarkBuildMode: setLandmarkBuildMode,
      setSelectedBuilding: setSelectedBuilding,
      switchTab: switchTab,
      destroy: function () {
        isDestroyed = true;
        if (mountRafId) cancelAnimationFrame(mountRafId);
        if (mountTimerId) clearTimeout(mountTimerId);
        if (swRegisterTimerId) clearTimeout(swRegisterTimerId);
        clearContextLostRecovery();
        if (stageLoadingEl && stageLoadingEl.parentNode) {
          stageLoadingEl.parentNode.removeChild(stageLoadingEl);
        }
        if (uiState.focusTimerHandle) clearInterval(uiState.focusTimerHandle);
        if (uiState.festivalTickHandle) clearInterval(uiState.festivalTickHandle);
        if (uiState.savePulseTimer) clearTimeout(uiState.savePulseTimer);
        if (uiState.todoShakeTimer) clearTimeout(uiState.todoShakeTimer);
        clearDemolishConfirm();
        if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
        if (resizeObserver) resizeObserver.disconnect();
        if (renderer && typeof renderer.destroy === 'function') {
          try { renderer.destroy(); } catch (_) {}
        }
      }
    };

    window.TodoVillageV6App = controller;
    return controller;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
