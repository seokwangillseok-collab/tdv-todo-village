/* TDV local accounts: salted SHA-256 passwords, per-account save keys. Synchronous, no dependencies. */
(function (global) {
  'use strict';

  var REGISTRY_KEY = 'tdv_accounts_registry_v1';
  var LEGACY_SAVE_KEY = 'todo_village_euro_save_v1';
  var GUEST_SAVE_KEY = 'todo_village_euro_save_v1__guest';
  var SAVE_KEY_PREFIX = 'todo_village_euro_save_v1__';

  // ---- Synchronous UTF-8 SHA-256 -> hex ----
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var d = str.charCodeAt(i + 1);
        if (d >= 0xdc00 && d <= 0xdfff) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i++; }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  function sha256Hex(str) {
    var b = utf8Bytes(String(str));
    var bitLen = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    b.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var off = 0; off < b.length; off += 64) {
      for (var i = 0; i < 16; i++) {
        w[i] = (b[off + i * 4] << 24) | (b[off + i * 4 + 1] << 16) | (b[off + i * 4 + 2] << 8) | b[off + i * 4 + 3];
      }
      for (i = 16; i < 64; i++) {
        var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        var t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + bb) | 0, (H[2] + c) | 0, (H[3] + d) | 0,
        (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  // ---- Storage helpers ----
  function store() {
    try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (_) { return null; }
  }

  function loadRegistry() {
    var ls = store();
    var reg = { accounts: {}, currentUser: null, guestMode: false };
    if (!ls) return reg;
    try {
      var raw = ls.getItem(REGISTRY_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          if (p.accounts && typeof p.accounts === 'object') reg.accounts = p.accounts;
          if (typeof p.currentUser === 'string' && reg.accounts[p.currentUser]) reg.currentUser = p.currentUser;
          reg.guestMode = reg.currentUser ? false : !!p.guestMode;
        }
      }
    } catch (_) { /* corrupt registry: start empty */ }
    return reg;
  }

  function saveRegistry(reg) {
    var ls = store();
    if (!ls) return false;
    try { ls.setItem(REGISTRY_KEY, JSON.stringify(reg)); return true; } catch (_) { return false; }
  }

  function randomSalt() {
    var hex = '';
    try {
      var cr = global.crypto || (typeof require === 'function' ? require('crypto').webcrypto : null);
      if (cr && cr.getRandomValues) {
        var arr = new Uint8Array(16);
        cr.getRandomValues(arr);
        for (var i = 0; i < arr.length; i++) hex += ('0' + arr[i].toString(16)).slice(-2);
        return hex;
      }
    } catch (_) { /* fall through */ }
    for (var j = 0; j < 32; j++) hex += Math.floor(Math.random() * 16).toString(16);
    return hex;
  }

  function normalize(username) {
    var name = typeof username === 'string' ? username.trim() : '';
    return { displayName: name, id: name.toLowerCase() };
  }

  function validName(name) {
    var len = Array.from(name).length;
    return len >= 2 && len <= 20 && !/[\u0000-\u001f\u007f-\u009f]/.test(name);
  }

  function guestView() {
    return { id: '__guest__', displayName: '게스트', storageKey: GUEST_SAVE_KEY, isGuest: true, createdAt: null };
  }

  function userView(reg, id) {
    var a = reg.accounts[id];
    if (!a) return null;
    return { id: a.id, displayName: a.displayName, storageKey: SAVE_KEY_PREFIX + a.id, isGuest: false, createdAt: a.createdAt };
  }

  var ERR_BAD_NAME = '아이디는 2~20자로 입력하세요 (제어 문자 불가).';
  var ERR_BAD_PW = '비밀번호는 4자 이상이어야 합니다.';
  var ERR_EXISTS = '이미 존재하는 아이디입니다. 로그인하거나 다른 아이디를 입력하세요.';
  var ERR_LOGIN = '아이디 또는 비밀번호가 올바르지 않습니다.';

  function verify(reg, username, password) {
    var n = normalize(username);
    if (!n.id || typeof password !== 'string' || !password) return { error: ERR_LOGIN };
    var acct = reg.accounts[n.id];
    if (!acct || sha256Hex(acct.salt + ':' + password) !== acct.passHash) return { error: ERR_LOGIN };
    return { id: n.id, acct: acct };
  }

  function hasAdoptableSaveImpl() {
    var ls = store();
    try { return !!(ls && (ls.getItem(GUEST_SAVE_KEY) || ls.getItem(LEGACY_SAVE_KEY))); } catch (_) { return false; }
  }

  var TDVAuth = {
    GUEST_STORAGE_KEY: GUEST_SAVE_KEY,

    enterGuestMode: function () {
      var reg = loadRegistry();
      reg.currentUser = null;
      reg.guestMode = true;
      saveRegistry(reg);
      return { ok: true, user: guestView() };
    },

    isGuest: function () {
      var reg = loadRegistry();
      return reg.guestMode === true && !reg.currentUser;
    },

    getCurrentUser: function () {
      var reg = loadRegistry();
      if (reg.currentUser) return userView(reg, reg.currentUser);
      if (reg.guestMode === true) return guestView();
      return null;
    },

    listAccounts: function () {
      var reg = loadRegistry();
      return Object.keys(reg.accounts).map(function (id) {
        var a = reg.accounts[id];
        return { id: a.id, displayName: a.displayName, createdAt: a.createdAt };
      }).sort(function (x, y) { return x.createdAt < y.createdAt ? -1 : x.createdAt > y.createdAt ? 1 : 0; });
    },

    hasLegacySave: hasAdoptableSaveImpl,
    hasAdoptableSave: hasAdoptableSaveImpl,

    register: function (username, password, options) {
      var n = normalize(username);
      if (!validName(n.displayName)) return { ok: false, error: ERR_BAD_NAME };
      if (typeof password !== 'string' || password.length < 4) return { ok: false, error: ERR_BAD_PW };
      var reg = loadRegistry();
      if (reg.accounts[n.id]) return { ok: false, error: ERR_EXISTS };
      var salt = randomSalt();
      reg.accounts[n.id] = {
        id: n.id,
        displayName: n.displayName,
        salt: salt,
        passHash: sha256Hex(salt + ':' + password),
        createdAt: new Date().toISOString()
      };
      reg.currentUser = n.id;
      reg.guestMode = false;
      var ls = store();
      var target = SAVE_KEY_PREFIX + n.id;
      try {
        if (ls) {
          var adopt = !!(options && options.adoptLegacy);
          var guestSave = adopt ? ls.getItem(GUEST_SAVE_KEY) : null;
          var legacySave = adopt && !guestSave ? ls.getItem(LEGACY_SAVE_KEY) : null;
          if (guestSave) {
            ls.setItem(target, guestSave);
          } else if (legacySave) {
            ls.setItem(target, legacySave);
            ls.removeItem(LEGACY_SAVE_KEY);
          } else {
            ls.removeItem(target);
          }
        }
      } catch (_) {
        return { ok: false, error: '저장소에 접근할 수 없습니다.' };
      }
      if (!saveRegistry(reg)) return { ok: false, error: '계정을 저장할 수 없습니다.' };
      return { ok: true, user: userView(reg, n.id) };
    },

    login: function (username, password) {
      var reg = loadRegistry();
      var v = verify(reg, username, password);
      if (v.error) return { ok: false, error: v.error };
      reg.currentUser = v.id;
      reg.guestMode = false;
      saveRegistry(reg);
      return { ok: true, user: userView(reg, v.id) };
    },

    logout: function () {
      var reg = loadRegistry();
      reg.currentUser = null;
      reg.guestMode = false;
      saveRegistry(reg);
      return { ok: true };
    },

    deleteAccount: function (username, password) {
      var reg = loadRegistry();
      var v = verify(reg, username, password);
      if (v.error) return { ok: false, error: v.error };
      delete reg.accounts[v.id];
      if (reg.currentUser === v.id) reg.currentUser = null;
      var ls = store();
      try { if (ls) ls.removeItem(SAVE_KEY_PREFIX + v.id); } catch (_) { /* ignore */ }
      saveRegistry(reg);
      return { ok: true };
    }
  };

  global.TDVAuth = TDVAuth;
  if (typeof module !== 'undefined' && module.exports) module.exports = TDVAuth;
})(typeof window !== 'undefined' ? window : globalThis);
