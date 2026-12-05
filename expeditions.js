(function () {
  'use strict';

  const LANG_KEY = 'og_calc_lang_v2';
  const STORAGE_KEY = 'options_expeditions';
  const ACCORDION_KEY = 'og_expeditions_accordion_expanded';
  const RACE_KEY = 'og_calc_houses_race';

  const RACES = ['humans', 'rocktal', 'mechas', 'kaelesh'];
  const RACE_PREFIX = { humans: 1, rocktal: 2, mechas: 3, kaelesh: 4 };

  const SHIPS = Object.freeze([
    ['small-cargo', 5000, 'SC'], ['large-cargo', 25000, 'LC'],
    ['light-fighter', 50, 'LF'], ['heavy-fighter', 100, 'HF'],
    ['pathfinder', 10000, 'PA'], ['cruiser', 800, 'CR'],
    ['battleship', 1500, 'BS'], ['battlecruiser', 750, 'BC'],
    ['colony-ship', 7500, 'CS'], ['recycler', 20000, 'RC'],
    ['esp-probe', 0, 'EP'], ['bomber', 500, 'BM'],
    ['destroyer', 2000, 'DR'], ['death-star', 1000000, 'DS'],
    ['reaper', 10000, 'RE']
  ]);

  const SHIP_IMAGE_MAP = Object.freeze({
    'small-cargo': 'maly_transport.png',
    'large-cargo': 'bolshoy_transport.png',
    'light-fighter': 'legkiy_istrebitel.png',
    'heavy-fighter': 'tyazhely_istrebitel.png',
    'pathfinder': 'pathfinder.png',
    'cruiser': 'kreiser.png',
    'battleship': 'linkor.png',
    'battlecruiser': 'battlecruiser.png',
    'colony-ship': 'colony_ship.png',
    'recycler': 'recycler.png',
    'esp-probe': 'espionage_probe.png',
    'bomber': 'bombardirovshik.png',
    'destroyer': 'unichtozhitel.png',
    'death-star': 'death_star.png',
    'reaper': 'reaper.png'
  });

  const SHIP_PROPERTIES = Object.freeze([
    ['RC', 16000], ['CS', 30000], ['DS', 9000000], ['EP', 1000],
    ['SC', 4000], ['LF', 4000], ['LC', 12000], ['HF', 10000],
    ['CR', 27000], ['PA', 23000], ['BS', 60000], ['BC', 70000],
    ['BM', 75000], ['DR', 110000], ['RE', 140000]
  ]);

  const FLEET_CODE_MAP = Object.freeze({
    SC: '202', LC: '203', LF: '204', HF: '205', PA: '219',
    CR: '206', BS: '207', BC: '215', CS: '208', RC: '209',
    EP: '210', BM: '211', DR: '213', DS: '214', RE: '218'
  });

  const HIGH_TOP_VALUES = Object.freeze([
    40000, 500000, 1200000, 1800000, 2400000, 3000000, 3600000, 4200000, 5000000
  ]);

  const BONUSES_ORDER = Object.freeze([0, 1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 7, 14, 4]);
  const LF_BONUS_COUNT = 15;
  const FINDABLE_FROM_INDEX = 3;
  const TIER_SIZE = 6;

  const LIMITS = Object.freeze({
    HYPER: 999, PERCENT: 999, DM: 9999, BOOSTER: 40, MAX_CALC: Number.MAX_SAFE_INTEGER
  });

  const BASE_COLS = {
    humans: [1001, 1002, 1004, 1005],
    rocktal: [2001, 2002, 2004, 2005],
    mechas: [3001, 3002, 3004, 3005],
    kaelesh: [4001, 4002, 4004, 4005]
  };

  const EXTRA_COLS = {
    humans: [1007, 1009, 1010],
    rocktal: [2008, 2011],
    mechas: [3008, 3009],
    kaelesh: [4007, 4008, 4010]
  };

  const ROWS = {
    humans: [
      [22, 20, 0, 0, 0, 0, 0, 2886, 206166, 0, 0, 81474],
      [23, 22, 0, 0, 0, 0, 0, 4108, 308761, 0, 0, 118321],
      [23, 24, 0, 0, 0, 0, 0, 5803, 404104, 0, 0, 158251],
      [24, 25, 0, 0, 0, 0, 0, 6880, 509340, 0, 0, 202905],
      [27, 26, 0, 0, 0, 0, 0, 8144, 750291, 0, 0, 315271],
      [27, 28, 0, 0, 0, 0, 0, 11369, 1010607, 0, 0, 422190],
      [42, 43, 5, 0, 2, 1, 2, 135442, 27487759, 1374387, 0, 16019888],
      [44, 45, 7, 0, 2, 3, 2, 184021, 42912828, 3003897, 0, 28552675],
      [47, 47, 7, 0, 3, 3, 3, 260895, 71598238, 5011876, 0, 44032779],
      [48, 48, 8, 0, 3, 3, 3, 303617, 87669708, 7013576, 0, 57709578],
      [49, 49, 8, 0, 4, 3, 4, 368543, 113135728, 9050858, 0, 70598871],
      [50, 49, 8, 0, 9, 4, 6, 399255, 137996740, 11039739, 0, 83717540],
      [61, 59, 11, 7, 17, 11, 14, 2322664, 1692584448, 186184289, 13032900, 845303165],
      [63, 60, 12, 8, 25, 16, 16, 2850318, 2708600877, 325032105, 26002568, 1325874551],
      [66, 62, 13, 9, 26, 19, 19, 4144536, 4818380742, 626389496, 56375054, 2247179833],
      [69, 65, 13, 9, 31, 19, 20, 6597649, 9582077027, 1245670013, 112110301, 3533520416],
      [71, 66, 14, 10, 38, 27, 23, 8207926, 16032062891, 2244488804, 224448880, 5584803170],
      [74, 68, 15, 10, 42, 29, 27, 12007340, 29876158439, 4481423765, 448142376, 8924970882]
    ],
    rocktal: [
      [21, 21, 0, 0, 0, 0, 2068, 200284, 0, 0, 87024],
      [23, 23, 0, 0, 0, 0, 2932, 317479, 0, 0, 140644],
      [24, 25, 0, 0, 0, 0, 4128, 409672, 0, 0, 197876],
      [25, 26, 0, 0, 0, 0, 4886, 518088, 0, 0, 249507],
      [27, 27, 0, 0, 0, 0, 5777, 782034, 0, 0, 355621],
      [28, 29, 0, 0, 0, 0, 8044, 1039033, 0, 0, 493811],
      [43, 44, 5, 0, 0, 0, 86134, 28473119, 1423655, 0, 13478419],
      [45, 46, 7, 0, 1, 0, 116915, 43211722, 3024820, 0, 23288004],
      [47, 48, 8, 0, 1, 0, 158409, 65460749, 5236859, 0, 37290265],
      [48, 50, 8, 0, 2, 0, 214271, 87720063, 7017605, 0, 47443941],
      [50, 51, 8, 0, 2, 0, 249058, 121677420, 9734193, 0, 61105857],
      [51, 52, 8, 0, 2, 0, 289387, 149493774, 11959501, 0, 72811294],
      [62, 64, 10, 8, 6, 2, 1709917, 1631968949, 163196894, 13055751, 793028221],
      [64, 66, 12, 9, 7, 2, 2290584, 2444300008, 293316000, 26398440, 1291153147],
      [67, 69, 14, 9, 8, 3, 3545553, 4473006243, 626220874, 56359878, 2288267765],
      [70, 72, 14, 10, 9, 3, 5478017, 8170451987, 1143863278, 114386327, 3794233967],
      [72, 75, 15, 11, 10, 4, 8449454, 14090384280, 2113557642, 232491340, 6341545952],
      [75, 78, 16, 11, 10, 5, 13012380, 25654177446, 4104668391, 451513523, 10649887816]
    ],
    mechas: [
      [17, 20, 0, 0, 0, 0, 4659, 214300, 0, 0, 31392],
      [19, 21, 0, 0, 0, 0, 5466, 301835, 0, 0, 45415],
      [20, 23, 0, 0, 0, 0, 7480, 432796, 0, 0, 64852],
      [21, 24, 0, 0, 0, 0, 8727, 529078, 0, 0, 82044],
      [23, 26, 0, 0, 0, 0, 11823, 786971, 0, 0, 130255],
      [24, 28, 0, 0, 0, 0, 15930, 1097991, 0, 0, 183090],
      [41, 49, 3, 0, 0, 1, 296743, 44801069, 1344032, 0, 10596316],
      [43, 50, 5, 0, 1, 2, 345779, 60927850, 3046392, 0, 15516547],
      [44, 52, 6, 0, 2, 2, 459593, 84855495, 5091329, 0, 22400821],
      [45, 53, 7, 0, 2, 2, 524457, 101462390, 7102367, 0, 29759537],
      [46, 54, 7, 0, 4, 4, 621280, 130786249, 9155037, 0, 37381941],
      [47, 55, 7, 0, 4, 5, 708485, 159170866, 11141960, 0, 44498736],
      [59, 69, 10, 6, 12, 11, 4969253, 2169009561, 216900956, 13014057, 584573108],
      [61, 71, 11, 7, 16, 13, 6825176, 3378106535, 371591718, 26011420, 943564214],
      [64, 74, 11, 8, 21, 16, 10745116, 6409757448, 705073319, 56405865, 1660879545],
      [67, 77, 12, 8, 25, 18, 16584464, 11726394875, 1407167385, 112573390, 2766334662],
      [69, 80, 13, 9, 30, 21, 24196131, 19251413645, 2502683773, 225241539, 4575650108],
      [72, 83, 14, 9, 30, 22, 37603042, 35559502319, 4978330324, 448049729, 7700685543]
    ],
    kaelesh: [
      [20, 20, 0, 0, 0, 0, 0, 3463, 217668, 0, 0, 58514],
      [21, 22, 0, 0, 0, 0, 0, 4929, 301200, 0, 0, 85670],
      [23, 23, 0, 0, 0, 0, 0, 5864, 429303, 0, 0, 122196],
      [24, 24, 0, 0, 0, 0, 0, 6963, 536395, 0, 0, 155243],
      [25, 26, 0, 0, 0, 0, 0, 9773, 763040, 0, 0, 222766],
      [27, 27, 0, 0, 0, 0, 0, 11555, 1036765, 0, 0, 313759],
      [43, 45, 3, 0, 0, 1, 0, 200750, 40715875, 1221476, 0, 13748776],
      [44, 46, 6, 0, 0, 1, 0, 233831, 50385895, 3023153, 0, 20164331],
      [46, 48, 6, 0, 2, 3, 2, 316818, 83406429, 5004385, 0, 31006891],
      [47, 49, 7, 0, 2, 3, 2, 368543, 103028825, 7212017, 0, 40969374],
      [48, 50, 7, 0, 3, 4, 2, 428542, 129713860, 9079970, 0, 49179421],
      [49, 51, 7, 0, 3, 4, 2, 498117, 158689826, 11108287, 0, 57972945],
      [60, 62, 10, 6, 13, 18, 6, 2550483, 2177502604, 217750260, 13065015, 668802445],
      [62, 64, 11, 7, 15, 18, 7, 3419834, 3380757146, 371883286, 26031830, 1054060858],
      [65, 67, 11, 8, 15, 21, 7, 5300479, 6381502397, 701965263, 56157221, 1776838211],
      [67, 69, 12, 8, 19, 30, 9, 7091106, 11678171877, 1401380625, 112110450, 2825789807],
      [69, 71, 13, 9, 19, 34, 11, 9478905, 19145853807, 2488960995, 224006489, 4543894426],
      [72, 74, 13, 9, 22, 40, 11, 14628557, 38294313546, 4978330324, 448043468, 7271131512]
    ]
  };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

  const clampCalc = (value) => {
    if (!Number.isFinite(value)) return LIMITS.MAX_CALC;
    const r = Math.floor(value);
    return r < 0 ? 0 : (r > LIMITS.MAX_CALC ? LIMITS.MAX_CALC : r);
  };

  const addCapped = (a, b) => {
    const s = a + b;
    return (!Number.isFinite(s) || s > LIMITS.MAX_CALC) ? LIMITS.MAX_CALC : s;
  };

  const numToOGame = (n) => {
    if (n === null || n === undefined || Number.isNaN(n)) return '0';
    const val = Math.floor(Math.abs(n));
    return val < 1000 ? String(val) : val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const cleanDecimal = (value) => {
    let s = String(value ?? '').replace(',', '.').replace(/[^0-9.]/g, '');
    const dot = s.indexOf('.');
    if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '');
    return s;
  };

  const parseDecimal = (input) => {
    if (!input || !input.value) return 0;
    const v = parseFloat(cleanDecimal(input.value));
    return Number.isFinite(v) ? v : 0;
  };

  const parseInput = (input) => {
    if (!input || !input.value) return 0;
    const clean = String(input.value).replace(/[^0-9]/g, '');
    return clean ? Math.min(parseInt(clean, 10) || 0, LIMITS.MAX_CALC) : 0;
  };

  const storage = {
    get(key, def) {
      try { return localStorage.getItem(key) ?? def; } catch (e) { return def; }
    },
    set(key, val) {
      try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
    },
    jsonParse(val, fb) {
      try { const p = JSON.parse(val); return p === null ? fb : p; } catch (e) { return fb; }
    }
  };

  const normalizeText = (value) => window.normalizeLangText
    ? window.normalizeLangText(value)
    : String(value ?? '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();

  const getDict = () => (window.getLangDict ? window.getLangDict(storage.get(LANG_KEY, 'ru')) : {});

  const createIcon = (src, alt, size) => {
    if (window.makeIcon) return window.makeIcon(src, alt, size);
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.className = 'icon';
    img.width = size;
    img.height = size;
    img.loading = 'lazy';
    img.style.cssText = 'border-radius:4px;vertical-align:middle;width:' + size + 'px;height:' + size + 'px;';
    img.onerror = function () {
      const fb = document.createElement('span');
      fb.className = 'icon-fallback';
      fb.setAttribute('aria-hidden', 'true');
      fb.textContent = alt ? String(alt)[0] : '\u2014';
      this.style.display = 'none';
      if (this.parentNode) this.parentNode.insertBefore(fb, this.nextSibling);
    };
    return img;
  };

  const state = {
    prm: {
      universeSpeed: 1,
      highTop: 40000,
      highTopIndex: 0,
      playerClass: 0,
      hyperTechLevel: 0,
      percentRes: 0,
      percentShips: 0,
      classBonusCollector: 0,
      classBonusDiscoverer: 0,
      darkMatterDiscoveryBonus: 0,
      resourceDiscoveryBooster: 0,
      fleet: '{}',
      lfShipsBonuses: Array(LF_BONUS_COUNT).fill(0)
    },

    load() {
      const saved = storage.jsonParse(storage.get(STORAGE_KEY, null), null);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
      Object.assign(this.prm, saved);

      if (!Array.isArray(this.prm.lfShipsBonuses) || this.prm.lfShipsBonuses.length !== LF_BONUS_COUNT) {
        this.prm.lfShipsBonuses = Array(LF_BONUS_COUNT).fill(0);
      } else {
        this.prm.lfShipsBonuses = this.prm.lfShipsBonuses.map((v) => Math.max(0, parseFloat(v) || 0));
      }

      this.prm.highTopIndex = clamp(Math.floor(this.prm.highTopIndex) || 0, 0, HIGH_TOP_VALUES.length - 1);
      this.prm.highTop = HIGH_TOP_VALUES[this.prm.highTopIndex];
      this.prm.universeSpeed = clamp(parseInt(this.prm.universeSpeed, 10) || 1, 1, 10);
      this.prm.playerClass = clamp(parseInt(this.prm.playerClass, 10) || 0, 0, 2);
      this.prm.hyperTechLevel = clamp(Math.floor(parseInt(this.prm.hyperTechLevel, 10) || 0), 0, LIMITS.HYPER);
      this.prm.percentRes = clamp(parseFloat(this.prm.percentRes) || 0, 0, LIMITS.PERCENT);
      this.prm.percentShips = clamp(parseFloat(this.prm.percentShips) || 0, 0, LIMITS.PERCENT);
      this.prm.classBonusCollector = clamp(parseFloat(this.prm.classBonusCollector) || 0, 0, LIMITS.PERCENT);
      this.prm.classBonusDiscoverer = clamp(parseFloat(this.prm.classBonusDiscoverer) || 0, 0, LIMITS.PERCENT);
      this.prm.darkMatterDiscoveryBonus = clamp(parseFloat(this.prm.darkMatterDiscoveryBonus) || 0, 0, LIMITS.DM);

      const booster = parseInt(this.prm.resourceDiscoveryBooster, 10);
      this.prm.resourceDiscoveryBooster = clamp(Number.isInteger(booster) ? booster : 0, 0, LIMITS.BOOSTER);

      if (typeof this.prm.fleet !== 'string') {
        try { this.prm.fleet = JSON.stringify(this.prm.fleet || {}); } catch (e) { this.prm.fleet = '{}'; }
      }
    },

    save() { storage.set(STORAGE_KEY, JSON.stringify(this.prm)); }
  };

  let saveTimer = null;
  const scheduleSave = () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveTimer = null; state.save(); }, 400);
  };

  const els = {};
  let lfBonusInputs = [];

  const cacheElements = () => {
    SHIPS.forEach((ship) => {
      els['num' + ship[2]] = document.getElementById('num' + ship[2]);
      els['can' + ship[2]] = document.getElementById('can' + ship[2]);
      els['find' + ship[2]] = document.getElementById('find' + ship[2]);
    });

    [
      'player-class', 'universe-speed', 'highTop', 'resource-discovery-booster',
      'tech_hyper-level', 'percent-resources', 'percent-ships',
      'class-bonus-collector', 'class-bonus-discoverer', 'dark-matter-discovery-bonus',
      'max_points', 'storageCapacity', 'maxFindMet', 'maxFindCry', 'maxFindDeu',
      'darkMatterFind', 'expeditionsFleetBody', 'clearFleet', 'lf-ships-bonuses'
    ].forEach((id) => { els[id] = document.getElementById(id); });
  };

  const cacheLfBonusInputs = () => {
    lfBonusInputs = Array.from(document.querySelectorAll('#lf-ships-bonuses input'));
  };

  const getShipName = (key) => normalizeText(getDict()['ship_' + key.replace(/-/g, '_')] || key.replace(/-/g, ' '));

  const cargoCache = { key: null, single: new Map() };

  function unitCapacity(idx) {
    const p = state.prm;
    const base = SHIPS[idx][1];
    if (base <= 0) return 0;

    let hold = base * (1 + 0.05 * Math.max(0, p.hyperTechLevel));

    if (p.playerClass === 1 && idx < 2) {
      hold += base * 0.25 * (1 + p.classBonusCollector / 100);
    } else if (p.playerClass === 2) {
      const key = SHIPS[idx][0];
      if (key === 'recycler' || key === 'pathfinder') hold += base * 0.2;
    }

    const lf = p.lfShipsBonuses[idx] || 0;
    if (lf > 0) hold += base * lf / 100;

    return Math.floor(hold + 1e-9);
  }

  function getCargoCapacity(abbr) {
    const p = state.prm;
    const paramsKey = p.hyperTechLevel + '|' + p.playerClass + '|' + p.classBonusCollector + '|' + p.lfShipsBonuses.join(',');

    if (cargoCache.key !== paramsKey) {
      cargoCache.key = paramsKey;
      cargoCache.single.clear();
    }

    if (abbr) {
      if (cargoCache.single.has(abbr)) return cargoCache.single.get(abbr);
      const idx = SHIPS.findIndex((s) => s[2] === abbr);
      if (idx === -1) return 0;
      const cap = unitCapacity(idx);
      cargoCache.single.set(abbr, cap);
      return cap;
    }

    let total = 0;
    for (let i = 0; i < SHIPS.length; i++) {
      const count = parseInput(els['num' + SHIPS[i][2]]);
      if (count > 0) total = addCapped(total, count * unitCapacity(i));
    }
    return clampCalc(total);
  }

  const ensureLfShipBonuses = () => {
    if (!Array.isArray(state.prm.lfShipsBonuses) || state.prm.lfShipsBonuses.length !== LF_BONUS_COUNT) {
      state.prm.lfShipsBonuses = Array(LF_BONUS_COUNT).fill(0);
    }
  };

  const readLfShipBonuses = () => {
    ensureLfShipBonuses();
    lfBonusInputs.forEach((inp) => {
      const idx = parseInt(inp.dataset.index, 10);
      if (idx >= 0 && idx < LF_BONUS_COUNT) {
        state.prm.lfShipsBonuses[idx] = Math.max(0, parseFloat(inp.value) || 0);
      }
    });
  };

  const createFleetJSON = () => {
    const json = {};
    for (const [abbr, code] of Object.entries(FLEET_CODE_MAP)) json[code] = parseInput(els['num' + abbr]);
    return json;
  };

  const populateFleetFromJSON = (json = {}) => {
    if (!json || typeof json !== 'object') return;
    const rev = Object.fromEntries(Object.entries(FLEET_CODE_MAP).map(([a, c]) => [c, a]));
    for (const [code, val] of Object.entries(json)) {
      const abbr = rev[code];
      if (abbr && els['num' + abbr]) els['num' + abbr].value = val > 0 ? numToOGame(val) : '';
    }
  };

  const clearFleet = () => {
    SHIPS.forEach((ship) => {
      const inp = els['num' + ship[2]];
      if (inp) inp.value = '';
    });
    compute();
  };

  let computeTimeout = null;
  const computeDebounced = () => {
    if (computeTimeout) clearTimeout(computeTimeout);
    const wait = document.documentElement.classList.contains('perf-mode') ? 250 : 100;
    computeTimeout = setTimeout(compute, wait);
  };

  function compute() {
    const p = state.prm;

    const playerClassEl = els['player-class'];
    if (playerClassEl) {
      const v = parseInt(playerClassEl.value, 10);
      p.playerClass = Number.isNaN(v) ? (playerClassEl.selectedIndex || 0) : v;
    }

    const speedEl = els['universe-speed'];
    if (speedEl) {
      const parsed = parseInt(speedEl.value, 10);
      p.universeSpeed = Number.isNaN(parsed) ? (speedEl.selectedIndex + 1) : parsed;
    }

    p.hyperTechLevel = clamp(parseInput(els['tech_hyper-level']), 0, LIMITS.HYPER);
    p.percentRes = clamp(parseDecimal(els['percent-resources']), 0, LIMITS.PERCENT);
    p.percentShips = clamp(parseDecimal(els['percent-ships']), 0, LIMITS.PERCENT);
    p.classBonusCollector = clamp(parseDecimal(els['class-bonus-collector']), 0, LIMITS.PERCENT);
    p.classBonusDiscoverer = clamp(parseDecimal(els['class-bonus-discoverer']), 0, LIMITS.PERCENT);
    p.darkMatterDiscoveryBonus = clamp(parseDecimal(els['dark-matter-discovery-bonus']), 0, LIMITS.DM);

    const boosterEl = els['resource-discovery-booster'];
    p.resourceDiscoveryBooster = boosterEl ? (parseInt(boosterEl.value, 10) || 0) : 0;

    readLfShipBonuses();
    try { p.fleet = JSON.stringify(createFleetJSON()); } catch (e) { p.fleet = '{}'; }

    const tbody = els['expeditionsFleetBody'];
    if (!tbody) return;

    const canFind = new Array(SHIP_PROPERTIES.length).fill(false);
    let foundShips = false;
    let maxTier = FINDABLE_FROM_INDEX - 1;

    for (let d = FINDABLE_FROM_INDEX; d < SHIP_PROPERTIES.length; d++) {
      if (parseInput(els['num' + SHIP_PROPERTIES[d][0]]) > 0) {
        foundShips = true;
        maxTier = Math.max(maxTier, Math.min(d + 1, SHIP_PROPERTIES.length - 1));
      }
    }
    for (let j = FINDABLE_FROM_INDEX; j <= maxTier; j++) canFind[j] = true;

    const dict = getDict();
    const yesLabel = normalizeText(dict.expeditionsYes || 'Yes');
    const noLabel = normalizeText(dict.expeditionsNo || 'No');

    SHIP_PROPERTIES.forEach((prop, i) => {
      const el = els['can' + prop[0]];
      if (!el) return;
      const can = canFind[i];
      const text = can ? yesLabel : noLabel;
      const cls = can ? 'bolder-label can-be-found-yes' : 'can-be-found-no';
      if (el.textContent !== text) el.textContent = text;
      if (el.className !== cls) el.className = cls;
    });

    const highTopEl = els['highTop'];
    const highTopIndex = highTopEl ? highTopEl.selectedIndex : 0;
    p.highTopIndex = highTopIndex;
    p.highTop = HIGH_TOP_VALUES[highTopIndex] || HIGH_TOP_VALUES[0];

    const totalCapacity = getCargoCapacity();
    const hasPathfinder = parseInput(els['numPA']) > 0;
    const factor = hasPathfinder
      ? (p.playerClass === 0 ? 3 * p.universeSpeed : 2)
      : (p.playerClass === 0 ? 1.5 * p.universeSpeed : 1);
    const discovererBonus = p.playerClass === 0 ? (1 + p.classBonusDiscoverer / 100) : 1;
    const base = clampCalc(factor * p.highTop);
    const maxPoints = clampCalc(base * (1 + p.percentRes / 100) * discovererBonus);
    const singleLCCap = getCargoCapacity('LC');
    const minLC = singleLCCap > 0 ? Math.ceil(maxPoints / singleLCCap) : 0;

    if (els['max_points']) {
      const label = normalizeText(dict.expeditionsPointsLabel || 'Expedition points:');
      els['max_points'].textContent = label + ' ' + numToOGame(maxPoints) + ' (' + minLC + ' ' + getShipName('large-cargo') + ')';
    }

    const shipFindPool = foundShips ? Math.max(10000, Math.min(totalCapacity, base)) : 0;
    let resourcePool = Math.max(1000 * base, 200000) * 0.001;
    resourcePool *= (1 + p.percentRes / 100) * discovererBonus * (1 + p.resourceDiscoveryBooster / 100);

    const metal = totalCapacity > 0 ? clampCalc(Math.min(resourcePool, totalCapacity)) : 0;
    const crystal = totalCapacity > 0 ? clampCalc(Math.min(resourcePool / 2, totalCapacity)) : 0;
    const deut = totalCapacity > 0 ? clampCalc(Math.min(resourcePool / 3, totalCapacity)) : 0;

    if (els['storageCapacity']) {
      els['storageCapacity'].textContent = numToOGame(totalCapacity);
      els['storageCapacity'].style.fontStyle = resourcePool > totalCapacity ? 'italic' : 'normal';
    }
    if (els['maxFindMet']) els['maxFindMet'].textContent = numToOGame(metal);
    if (els['maxFindCry']) els['maxFindCry'].textContent = numToOGame(crystal);
    if (els['maxFindDeu']) els['maxFindDeu'].textContent = numToOGame(deut);

    for (let d = FINDABLE_FROM_INDEX; d < SHIP_PROPERTIES.length; d++) {
      const abbr = SHIP_PROPERTIES[d][0];
      const findEl = els['find' + abbr];
      if (!findEl) continue;
      const found = shipFindPool / SHIP_PROPERTIES[d][1];
      const maxShips = canFind[d] ? clampCalc(found * (1 + p.percentShips / 100)) : 0;
      const text = numToOGame(maxShips);
      const cls = maxShips > 0 ? 'bolder-label can-be-found-yes' : '';
      if (findEl.textContent !== text) findEl.textContent = text;
      if (findEl.className !== cls) findEl.className = cls;
    }

    const darkMatter = clampCalc(1800 * (1 + p.darkMatterDiscoveryBonus / 100));
    if (els['darkMatterFind']) els['darkMatterFind'].textContent = numToOGame(darkMatter);

    scheduleSave();
  }

  function placeBoosterUnderDarkMatter() {
    const dmInput = document.getElementById('dark-matter-discovery-bonus');
    const boosterInput = document.getElementById('resource-discovery-booster');
    const dmField = dmInput && dmInput.closest('.exp-field');
    const boosterField = boosterInput && boosterInput.closest('.exp-field');
    if (!dmField || !boosterField || dmField.parentElement !== boosterField.parentElement) return;

    const grid = dmField.parentElement;
    const isGrid = grid.classList.contains('exp-grid');
    boosterField.remove();

    const children = () => Array.from(grid.children);
    const dmIdx = children().indexOf(dmField);
    const targetIdx = isGrid ? dmIdx + 2 : dmIdx + 1;

    while (isGrid && children().length < targetIdx) {
      const filler = document.createElement('div');
      filler.className = 'exp-field exp-field--filler';
      filler.setAttribute('aria-hidden', 'true');
      filler.append(document.createElement('span'), document.createElement('span'));
      grid.appendChild(filler);
    }

    grid.insertBefore(boosterField, children()[targetIdx] || null);
  }

  function initExpeditionsTable() {
    const tbody = document.getElementById('expeditionsFleetBody');
    if (!tbody) return;

    const dict = getDict();
    const locNo = normalizeText(dict.expeditionsNo || 'No');

    if (tbody.children.length === 0) {
      const frag = document.createDocumentFragment();

      SHIPS.forEach((ship, i) => {
        const tr = document.createElement('tr');
        tr.className = i % 2 === 0 ? 'odd' : 'even';

        const nameCell = document.createElement('td');
        nameCell.className = 'first-column';
        const wrap = document.createElement('span');
        wrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
        wrap.appendChild(createIcon('images/ships/' + SHIP_IMAGE_MAP[ship[0]], getShipName(ship[0]), 20));
        wrap.appendChild(document.createTextNode(getShipName(ship[0])));
        nameCell.appendChild(wrap);

        const qtyCell = document.createElement('td');
        qtyCell.className = 'quantity-cell';
        qtyCell.style.textAlign = 'center';
        const input = document.createElement('input');
        input.id = 'num' + ship[2];
        input.type = 'text';
        input.placeholder = '0';
        input.className = 'quantity-input';
        input.maxLength = 9;
        input.setAttribute('aria-label', getShipName(ship[0]) + ' quantity');
        qtyCell.appendChild(input);

        const canCell = document.createElement('td');
        canCell.style.textAlign = 'center';
        const canSpan = document.createElement('span');
        canSpan.id = 'can' + ship[2];
        canSpan.textContent = locNo;
        canSpan.className = 'can-be-found-no';
        canCell.appendChild(canSpan);

        const maxCell = document.createElement('td');
        maxCell.style.textAlign = 'center';
        const maxSpan = document.createElement('span');
        maxSpan.id = 'find' + ship[2];
        maxSpan.textContent = '0';
        maxCell.appendChild(maxSpan);

        tr.append(nameCell, qtyCell, canCell, maxCell);
        frag.appendChild(tr);
      });

      const addSummaryRow = (cls, labelText, valId) => {
        const tr = document.createElement('tr');
        tr.className = cls;
        const tdLabel = document.createElement('td');
        tdLabel.colSpan = 2;
        tdLabel.textContent = labelText;
        const tdEmpty = document.createElement('td');
        const tdVal = document.createElement('td');
        tdVal.style.textAlign = 'right';
        const span = document.createElement('span');
        span.id = valId;
        span.textContent = '0';
        tdVal.appendChild(span);
        tr.append(tdLabel, tdEmpty, tdVal);
        return tr;
      };

      frag.appendChild(addSummaryRow(
        'storage-row',
        normalizeText(dict.expeditionsCargoCapacity || 'Storage Capacity:'),
        'storageCapacity'
      ));

      const resTr = document.createElement('tr');
      resTr.className = 'resources-row';
      const resLabel = document.createElement('td');
      resLabel.colSpan = 2;
      [
        normalizeText(dict.expeditionsMaxResourcesLabel || 'Resource find (max):'),
        normalizeText(dict.metal || 'Metal'),
        normalizeText(dict.crystal || 'Crystal'),
        normalizeText(dict.deut || 'Deuterium')
      ].forEach((line, i) => {
        if (i) resLabel.appendChild(document.createElement('br'));
        resLabel.appendChild(document.createTextNode(line));
      });

      const resEmpty = document.createElement('td');
      const resVals = document.createElement('td');
      resVals.style.textAlign = 'right';
      ['maxFindMet', 'maxFindCry', 'maxFindDeu'].forEach((id, i) => {
        if (i) resVals.appendChild(document.createElement('br'));
        const s = document.createElement('span');
        s.id = id;
        s.textContent = '0';
        resVals.appendChild(s);
      });

      resTr.append(resLabel, resEmpty, resVals);
      frag.appendChild(resTr);

      frag.appendChild(addSummaryRow(
        'dark-matter-row',
        normalizeText(dict.expeditionsDarkMatterFindLabel || 'Dark Matter find (max):'),
        'darkMatterFind'
      ));

      tbody.appendChild(frag);
    }

    if (!tbody._bound) {
      tbody._bound = true;

      tbody.addEventListener('input', (e) => {
        if (e.target.matches('.quantity-input')) {
          e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 9);
          computeDebounced();
        }
      });

      tbody.addEventListener('focusout', (e) => {
        if (e.target.matches('.quantity-input')) {
          const num = parseInput(e.target);
          e.target.value = num > 0 ? numToOGame(num) : '';
          computeDebounced();
        }
      });
    }

    cacheElements();

    const clearBtn = document.getElementById('clearFleet');
    if (clearBtn && !clearBtn._bound) {
      clearBtn._bound = true;
      clearBtn.addEventListener('click', (e) => { e.preventDefault(); clearFleet(); });
    }

    populateFleetFromJSON(storage.jsonParse(state.prm.fleet, {}));
    restoreExpeditionSettings();
  }

  function restoreExpeditionSettings() {
    const p = state.prm;
    const setVal = (id, val) => { if (els[id]) els[id].value = val; };
    const setSel = (id, val, fb) => {
      const el = els[id];
      if (!el) return;
      el.value = String(val);
      if (el.value !== String(val) && fb !== undefined) el.selectedIndex = fb;
    };

    setSel('player-class', p.playerClass, p.playerClass);
    setSel('universe-speed', p.universeSpeed, p.universeSpeed - 1);
    setSel('highTop', p.highTop, p.highTopIndex);
    setSel('resource-discovery-booster', p.resourceDiscoveryBooster, Math.round(p.resourceDiscoveryBooster / 5));

    setVal('tech_hyper-level', p.hyperTechLevel > 0 ? numToOGame(p.hyperTechLevel) : '');
    setVal('percent-resources', p.percentRes > 0 ? String(p.percentRes) : '');
    setVal('percent-ships', p.percentShips > 0 ? String(p.percentShips) : '');
    setVal('class-bonus-collector', p.classBonusCollector > 0 ? String(p.classBonusCollector) : '');
    setVal('class-bonus-discoverer', p.classBonusDiscoverer > 0 ? String(p.classBonusDiscoverer) : '');
    setVal('dark-matter-discovery-bonus', p.darkMatterDiscoveryBonus > 0 ? String(p.darkMatterDiscoveryBonus) : '');
  }

  function initBonusesPanel() {
    const container = els['lf-ships-bonuses'];
    if (!container) return;
    ensureLfShipBonuses();

    if (!container.bound) {
      container.bound = true;

      container.addEventListener('input', (e) => {
        if (e.target.matches('.lf-bonus-input')) {
          e.target.value = cleanDecimal(e.target.value);
          computeDebounced();
        }
      });

      container.addEventListener('focusout', (e) => {
        if (!e.target.matches('.lf-bonus-input')) return;
        const idx = parseInt(e.target.dataset.index, 10);
        if (idx >= 0 && idx < LF_BONUS_COUNT) {
          ensureLfShipBonuses();
          const val = Math.max(0, parseFloat(e.target.value) || 0);
          state.prm.lfShipsBonuses[idx] = val;
          e.target.value = val;
          state.save();
          computeDebounced();
        }
      });
    }

    if (container.querySelector('table')) {
      cacheLfBonusInputs();
      updateBonusesPanelLang();
      return;
    }

    const dict = getDict();
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');

    const th1 = document.createElement('th');
    th1.style.cssText = 'text-align:left;padding:2px 4px;';
    th1.textContent = normalizeText(dict.shipType || 'Ship Type');

    const th2 = document.createElement('th');
    th2.style.cssText = 'text-align:center;padding:2px 4px;';
    th2.textContent = normalizeText(dict.expeditionsCargoCapacity || 'Storage Capacity');

    htr.append(th1, th2);
    thead.appendChild(htr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    BONUSES_ORDER.forEach((shipIdx, row) => {
      const ship = SHIPS[shipIdx];
      const tr = document.createElement('tr');
      tr.className = row % 2 === 0 ? 'odd' : 'even';

      const nameTd = document.createElement('td');
      nameTd.style.cssText = 'text-align:left;padding:2px 4px;';
      const wrap = document.createElement('span');
      wrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
      wrap.appendChild(createIcon('images/ships/' + SHIP_IMAGE_MAP[ship[0]], getShipName(ship[0]), 20));
      wrap.appendChild(document.createTextNode(getShipName(ship[0])));
      nameTd.appendChild(wrap);

      const bonusTd = document.createElement('td');
      bonusTd.style.cssText = 'text-align:center;padding:2px 4px;';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'lf-bonus-input quantity-input';
      input.value = state.prm.lfShipsBonuses[shipIdx] || 0;
      input.dataset.index = shipIdx;
      input.setAttribute('aria-label', getShipName(ship[0]) + ' bonus');
      bonusTd.appendChild(input);

      tr.append(nameTd, bonusTd);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    container.replaceChildren(table);
    cacheLfBonusInputs();
  }

  function updateBonusesPanelLang() {
    const container = els['lf-ships-bonuses'];
    if (!container) return;

    const dict = getDict();
    const ths = container.querySelectorAll('th');
    if (ths[0]) ths[0].textContent = normalizeText(dict.shipType || 'Ship Type');
    if (ths[1]) ths[1].textContent = normalizeText(dict.expeditionsCargoCapacity || 'Storage Capacity');

    const rows = container.querySelectorAll('tbody tr');
    BONUSES_ORDER.forEach((shipIdx, row) => {
      const tr = rows[row];
      if (!tr || !SHIPS[shipIdx]) return;
      const name = getShipName(SHIPS[shipIdx][0]);
      const wrap = tr.querySelector('td span');
      if (wrap && wrap.lastChild) wrap.lastChild.textContent = name;
      const img = wrap ? wrap.querySelector('img') : null;
      if (img) img.alt = name;
      const input = tr.querySelector('input');
      if (input) input.setAttribute('aria-label', name + ' bonus');
    });
  }

  function initAccordion() {
    const header = document.querySelector('#lf-bonuses-accordion .ui-accordion-header');
    const content = document.getElementById('accordion-lf-prm');
    if (!header || !content || header.bound) return;
    header.bound = true;

    header.addEventListener('click', (e) => {
      e.preventDefault();
      const isVisible = content.style.display === 'block';
      content.style.display = isVisible ? 'none' : 'block';
      const icon = header.querySelector('.ui-icon');
      if (icon) icon.className = 'ui-icon ui-icon-triangle-1-' + (isVisible ? 'e' : 's');
      storage.set(ACCORDION_KEY, JSON.stringify(!isVisible));
    });

    const isExpanded = storage.jsonParse(storage.get(ACCORDION_KEY, 'false'), false);
    content.style.display = isExpanded ? 'block' : 'none';
    const icon = header.querySelector('.ui-icon');
    if (icon) icon.className = 'ui-icon ui-icon-triangle-1-' + (isExpanded ? 's' : 'e');
  }

  function bindEvents() {
    ['player-class', 'universe-speed', 'highTop', 'resource-discovery-booster'].forEach((id) => {
      if (els[id] && !els[id]._expBound) {
        els[id]._expBound = true;
        els[id].addEventListener('change', computeDebounced);
      }
    });

    [
      'tech_hyper-level', 'percent-resources', 'percent-ships',
      'class-bonus-collector', 'class-bonus-discoverer', 'dark-matter-discovery-bonus'
    ].forEach((id) => {
      const el = els[id];
      if (!el || el._expBound) return;
      el._expBound = true;

      el.addEventListener('input', function () {
        this.value = id === 'tech_hyper-level' ? this.value.replace(/[^0-9]/g, '') : cleanDecimal(this.value);
        computeDebounced();
      });

      el.addEventListener('blur', function () {
        let max, parsed;
        if (id === 'tech_hyper-level') { max = LIMITS.HYPER; parsed = parseInput(this); }
        else if (id === 'dark-matter-discovery-bonus') { max = LIMITS.DM; parsed = parseDecimal(this); }
        else { max = LIMITS.PERCENT; parsed = parseDecimal(this); }
        const v = clamp(parsed, 0, max);
        this.value = v > 0 ? String(v) : '';
        computeDebounced();
      });
    });
  }

  function updateExpeditionsLang() {
    const dict = getDict();

    const setTxt = (sel, key) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = normalizeText(dict[key] || el.textContent);
    };

    setTxt('#lf-bonuses-accordion .ui-accordion-header a span', 'expeditionsShipBonuses');
    setTxt('#settings-panel .settings-title', 'expeditionsSettingsTitle');

    const labelMap = {
      'player-class': 'expeditionsPlayerClass',
      'universe-speed': 'expeditionsUniverseSpeed',
      'tech_hyper-level': 'expeditionsHyperTech',
      'percent-resources': 'expeditionsResourceBonus',
      'percent-ships': 'expeditionsShipBonus',
      'class-bonus-collector': 'expeditionsCollectorBonus',
      'class-bonus-discoverer': 'expeditionsDiscovererBonus',
      'dark-matter-discovery-bonus': 'expeditionsDarkMatterBonus',
      'resource-discovery-booster': 'expeditionsResourceBooster'
    };

    for (const [id, key] of Object.entries(labelMap)) {
      const lbl = document.querySelector('label[for="' + id + '"]');
      if (lbl && dict[key]) lbl.textContent = normalizeText(dict[key]);
    }

    const highTopSel = els['highTop'];
    if (highTopSel) {
      for (let i = 0; i < highTopSel.options.length; i++) {
        const k = dict['expeditionsHighTop' + (i + 1)];
        if (k) highTopSel.options[i].textContent = normalizeText(k);
      }
    }

    const classSel = els['player-class'];
    if (classSel && classSel.options.length >= 3) {
      if (dict.expeditionsClassDiscoverer) classSel.options[0].textContent = normalizeText(dict.expeditionsClassDiscoverer);
      if (dict.expeditionsClassCollector) classSel.options[1].textContent = normalizeText(dict.expeditionsClassCollector);
      if (dict.expeditionsClassGeneral) classSel.options[2].textContent = normalizeText(dict.expeditionsClassGeneral);
    }

    const headers = document.querySelectorAll('#data-table th');
    if (headers.length > 0) {
      if (headers[0] && dict.shipType) headers[0].textContent = normalizeText(dict.shipType);
      if (headers[1]) {
        headers[1].textContent = '';
        headers[1].appendChild(document.createTextNode(normalizeText(dict.qty || 'Quantity')));
        const clearBtn = document.getElementById('clearFleet');
        if (clearBtn) headers[1].appendChild(clearBtn);
      }
      if (headers[2] && dict.canBeFound) headers[2].textContent = normalizeText(dict.canBeFound);
      if (headers[3] && dict.maxCanBeFound) headers[3].textContent = normalizeText(dict.maxCanBeFound);
    }

    document.querySelectorAll('#expeditionsFleetBody .first-column').forEach((cell, i) => {
      if (!SHIPS[i]) return;
      const name = getShipName(SHIPS[i][0]);
      const wrap = cell.querySelector('span');
      if (wrap && wrap.lastChild) wrap.lastChild.textContent = name;
      const img = wrap ? wrap.querySelector('img') : null;
      if (img) img.alt = name;
    });

    initBonusesPanel();

    setTxt('.storage-row td:first-child', 'expeditionsCargoCapacity');

    const resCell = document.querySelector('.resources-row td:first-child');
    if (resCell) {
      resCell.textContent = '';
      [
        normalizeText(dict.expeditionsMaxResourcesLabel || 'Resource find (max):'),
        normalizeText(dict.metal || 'Metal'),
        normalizeText(dict.crystal || 'Crystal'),
        normalizeText(dict.deut || 'Deuterium')
      ].forEach((line, i) => {
        if (i) resCell.appendChild(document.createElement('br'));
        resCell.appendChild(document.createTextNode(line));
      });
    }

    setTxt('.dark-matter-row td:first-child', 'expeditionsDarkMatterFindLabel');
    computeDebounced();
  }

  let isInit = false;

  function initExpeditionUI() {
    if (isInit) { computeDebounced(); return; }
    isInit = true;
    state.load();
    initExpeditionsTable();
    placeBoosterUnderDarkMatter();
    initBonusesPanel();
    initAccordion();
    bindEvents();
    updateExpeditionsLang();
    compute();
  }

  const normalizeRace = (r) => (RACES.includes(r) ? r : 'humans');
  const raceOfPrefix = (p) => RACES.find((r) => RACE_PREFIX[r] === p) || 'humans';

  const buildingIcon = (id) => {
    const names = window.LF_BUILDING_FILENAMES || {};
    return 'images/lifeforms/buildings/' + raceOfPrefix(Math.floor(id / 1000)) + '/' + (names[id] || id + '.png');
  };

  function td(text, cls) {
    const c = document.createElement('td');
    if (cls) c.className = cls;
    c.textContent = text;
    return c;
  }

  function tdTier(text, cls, tierLabel) {
    const c = document.createElement('td');
    if (cls) c.className = cls;
    if (tierLabel) {
      const b = document.createElement('span');
      b.className = 'tier-badge';
      b.textContent = tierLabel;
      c.appendChild(b);
    }
    c.appendChild(document.createTextNode(text));
    return c;
  }

  function appendLines(th, text) {
    const parts = String(text).trim().split(' ');
    const lines = parts.length === 1 ? [text] : [parts[0], parts.slice(1).join(' ')];
    lines.forEach((line) => {
      const s = document.createElement('span');
      s.className = 'th-line';
      s.textContent = line;
      th.appendChild(s);
    });
  }

  function thText(text) {
    const t = document.createElement('th');
    appendLines(t, text);
    return t;
  }

  function thBuilding(text, iconPath) {
    const t = document.createElement('th');
    const img = createIcon(iconPath, text, 22);
    img.style.cssText = 'display:block;margin:0 auto 4px;width:22px;height:22px;object-fit:contain;';
    t.appendChild(img);
    appendLines(t, text);
    return t;
  }

  let currentRace = 'humans';
  let initialized = false;
  let lastRenderKey = null;
  let firstRender = true;

  function buildTable(dict) {
    const base = BASE_COLS[currentRace];
    const extras = EXTRA_COLS[currentRace];
    const table = document.createElement('table');
    table.className = 'cost-table houses-table';

    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    base.concat(extras).forEach((id) => {
      htr.appendChild(thBuilding(normalizeText(dict['lf_b_' + id] || id), buildingIcon(id)));
    });
    htr.appendChild(thText(normalizeText(dict.housesTierPop1 || 'T1 Pop')));
    htr.appendChild(thText(normalizeText(dict.housesTierPop2 || 'T2 Pop')));
    htr.appendChild(thText(normalizeText(dict.housesTierPop3 || 'T3 Pop')));
    thead.appendChild(htr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    ROWS[currentRace].forEach((r, idx) => {
      const tier = Math.floor(idx / TIER_SIZE);
      const isTierStart = idx % TIER_SIZE === 0;
      const tr = document.createElement('tr');
      tr.className = 'houses-row t' + (tier + 1) + (isTierStart ? ' tier-start' : '');

      r.slice(0, 4 + extras.length).forEach((v, i) => {
        const label = (isTierStart && i === 0) ? 'T' + (tier + 1) : null;
        tr.appendChild(tdTier(String(v), v > 0 ? 'houses-lv' : 'houses-zero', label));
      });

      r.slice(5 + extras.length, 8 + extras.length).forEach((v) => {
        tr.appendChild(td(v > 0 ? numToOGame(v) : '', v > 0 ? 'houses-pop' : 'houses-empty'));
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    return table;
  }

  function render() {
    const dict = getDict();
    const renderKey = currentRace + ' ' + storage.get(LANG_KEY, 'ru');
    if (renderKey === lastRenderKey) return;

    const select = document.getElementById('housesRaceSelect');
    if (select) {
      select.value = currentRace;
      Array.from(select.options).forEach((o) => {
        o.textContent = normalizeText(dict[o.value] || o.value);
      });
      select.setAttribute('aria-label', normalizeText(dict.lfSelectLabel || 'Lifeform'));
    }

    const content = document.getElementById('housesContent');
    if (!content) return;
    lastRenderKey = renderKey;

    const panel = document.getElementById('houses-panel');
    if (panel) {
      if (firstRender) panel.classList.remove('houses-no-anim');
      else panel.classList.add('houses-no-anim');
    }

    content.replaceChildren(buildTable(dict));
    firstRender = false;
  }

  function initHousesUI() {
    if (!initialized) {
      initialized = true;
      currentRace = normalizeRace(storage.get(RACE_KEY, 'humans'));

      const panel = document.getElementById('houses-panel');
      if (panel) panel.querySelectorAll('.settings-title').forEach((el) => el.remove());

      const wrap = document.getElementById('housesRaceSwitch');
      if (wrap) {
        wrap.classList.add('houses-select-wrap');
        if (!wrap.querySelector('select')) {
          const select = document.createElement('select');
          select.id = 'housesRaceSelect';
          select.className = 'lifeform-select houses-race-select';
          RACES.forEach((r) => {
            const opt = document.createElement('option');
            opt.value = r;
            select.appendChild(opt);
          });
          select.addEventListener('change', () => {
            currentRace = normalizeRace(select.value);
            storage.set(RACE_KEY, currentRace);
            lastRenderKey = null;
            render();
          });
          wrap.appendChild(select);
          if (window.enhanceRaceSelect) window.enhanceRaceSelect(select);
        }
      }
    }

    render();
    const raceSel = document.getElementById('housesRaceSelect');
    if (raceSel && raceSel._raceMenuRefresh) raceSel._raceMenuRefresh();
  }

  window.initExpeditionUI = initExpeditionUI;
  window.updateExpeditionsLang = updateExpeditionsLang;
  window.clearFleet = clearFleet;
  window.initHousesUI = initHousesUI;
  window.forceHousesRender = () => { lastRenderKey = null; render(); };
  window.updateHousesLang = () => { lastRenderKey = null; render(); };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      state.save();
    }
  });
})();

window.OG_SERVERS = {
  at: 1796187885345,
  list: [
    ['ar', 169, 'Quasar', 4, 499, 1, 1, 70, 36, 0, 5, 25, 20, 1, 4, 1],
    ['ar', 170, 'Rosalind', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['ar', 171, 'Sombrero', 5, 499, 1, 1, 70, 36, 0, 5, 25, 20, 2, 4, 2],
    ['ar', 172, 'Tucana', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['ar', 173, 'Umbra', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 8, 3],
    ['br', 176, 'Xanthippe', 7, 499, 1, 1, 100, 25, 0, 5, 25, 20, 2, 2, 2],
    ['br', 177, 'Ymir', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['br', 178, 'Zenith', 4, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 8, 6],
    ['br', 179, 'Atlas', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['br', 180, 'Belinda', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['br', 181, 'Cetus', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['br', 182, 'Dione', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 6, 4],
    ['br', 183, 'Earth', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['br', 184, 'Ferdinand', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 3, 1],
    ['br', 185, 'Gaspra', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['br', 186, 'Halley', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 8, 4],
    ['cz', 252, 'Wurren', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['cz', 253, 'Xuange', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 6, 2],
    ['cz', 254, 'Yin', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['cz', 255, 'Zodiac', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 6, 3],
    ['cz', 256, 'Aries', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['cz', 257, 'Bharani', 8, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 3, 1],
    ['cz', 258, 'Ceres', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 4, 3],
    ['cz', 259, 'Delphinus', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 3, 6, 4],
    ['de', 1, 'Uni1', 13, 499, 1, 1, 100, 25, 0, 5, 25, 20, 1, 1, 1],
    ['de', 278, 'West', 5, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 4, 4],
    ['de', 279, 'Xolotlan', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['de', 280, 'Yi–SWAN', 5, 499, 1, 1, 60, 42, 0, 5, 25, 20, 4, 4, 4],
    ['de', 281, 'Zhang', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['de', 282, 'Astrid', 5, 499, 1, 1, 100, 25, 0, 5, 25, 20, 2, 2, 2],
    ['de', 283, 'Buzz', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['de', 284, 'Celestia', 5, 499, 1, 1, 100, 50, 0, 5, 25, 20, 4, 4, 4],
    ['de', 285, 'Dawn', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['de', 286, 'Eclipse', 8, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 4, 4],
    ['de', 287, 'Falcon', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 6, 8],
    ['de', 288, 'Galileo', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['de', 289, 'Hubble', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 6, 2],
    ['de', 290, 'Ishtar', 8, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['dk', 1, 'Univers 1', 9, 499, 1, 1, 100, 25, 0, 5, 25, 20, 1, 3, 2],
    ['dk', 142, 'Polaris', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 8, 6],
    ['dk', 159, 'Galatea', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['dk', 160, 'Himalia', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['dk', 161, 'Indus', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['dk', 162, 'Janice', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 8, 5],
    ['en', 1, 'Universe 1', 9, 499, 1, 1, 100, 25, 0, 5, 25, 20, 1, 1, 1],
    ['en', 174, 'Volans', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 4, 4],
    ['en', 272, 'Quasi-Stellar', 7, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 3, 3],
    ['en', 273, 'Regulus', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['en', 274, 'Scorpius', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 8, 4],
    ['en', 275, 'Titania', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['en', 276, 'Ukdah', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 8, 4],
    ['en', 277, 'Veritate', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['en', 278, 'West', 5, 499, 1, 1, 60, 42, 0, 5, 25, 20, 3, 6, 3],
    ['en', 279, 'Xolotlan', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['en', 280, 'Yi–SWAN', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['en', 281, 'Zhang', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['en', 282, 'Astrid', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['en', 283, 'Buzz', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 6, 3],
    ['en', 300, 'Universe 300', 1000, 1000, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['en', 301, 'Universe 301', 1000, 1000, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['es', 1, 'Uni1', 11, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 4, 1],
    ['es', 256, 'Aries', 8, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 6, 1],
    ['es', 274, 'Scorpius', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['es', 275, 'Titania', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['es', 276, 'Ukdah', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 4, 4],
    ['es', 277, 'Veritate', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['es', 278, 'West', 7, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 8, 1],
    ['es', 279, 'Xolotlan', 7, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 8, 2],
    ['es', 280, 'Yi–SWAN', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 8, 4],
    ['fr', 198, 'Thuban', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['fr', 278, 'West', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 3, 3],
    ['fr', 279, 'Xolotlan', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['fr', 280, 'Yi–SWAN', 6, 499, 1, 1, 80, 31, 0, 5, 25, 20, 2, 2, 2],
    ['fr', 281, 'Zhang', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['fr', 282, 'Astrid', 6, 499, 1, 1, 80, 31, 0, 5, 25, 20, 2, 2, 2],
    ['fr', 283, 'Buzz', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['fr', 284, 'Celestia', 5, 499, 1, 1, 60, 42, 0, 5, 25, 20, 3, 3, 3],
    ['fr', 285, 'Dawn', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['fr', 286, 'Eclipse', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['fr', 287, 'Falcon', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['fr', 288, 'Galileo', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 3, 3],
    ['fr', 289, 'Hubble', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 5, 5, 5],
    ['fr', 290, 'Ishtar', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['gr', 1, 'Σύμπαν 1', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['gr', 120, 'Taurus', 6, 499, 1, 1, 50, 42, 5, 5, 25, 20, 3, 3, 3],
    ['gr', 133, 'Ganimed', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 5, 6],
    ['gr', 137, 'Kallisto', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['gr', 151, 'Yildun', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['gr', 152, 'Zibal', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['gr', 153, 'Aquarius', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['hr', 125, 'Yakini', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 3, 3, 3],
    ['hr', 145, 'Spica', 6, 499, 1, 1, 80, 31, 5, 5, 25, 20, 6, 6, 6],
    ['hr', 146, 'Tarazed', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 6, 4],
    ['hr', 147, 'Uriel', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['hr', 148, 'Virgo', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['hr', 149, 'Wezn', 7, 499, 1, 1, 70, 36, 5, 5, 25, 20, 3, 3, 3],
    ['hu', 163, 'Kalyke', 5, 499, 0, 0, 100, 25, 0, 5, 25, 20, 1, 4, 4],
    ['hu', 175, 'Weywot', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 8, 2],
    ['hu', 182, 'Dione', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['hu', 183, 'Earth', 7, 499, 1, 1, 100, 25, 5, 5, 25, 20, 2, 8, 8],
    ['hu', 184, 'Ferdinand', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['hu', 185, 'Gaspra', 4, 499, 1, 1, 100, 25, 0, 5, 25, 20, 6, 8, 8],
    ['hu', 186, 'Halley', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['hu', 187, 'Isonoe', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 8, 8],
    ['hu', 188, 'Juno', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 8, 4],
    ['it', 277, 'Veritate', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 5, 3],
    ['it', 278, 'West', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['it', 279, 'Xolotlan', 6, 499, 1, 1, 60, 42, 5, 5, 25, 20, 3, 7, 4],
    ['it', 280, 'Yi–SWAN', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['it', 281, 'Zhang', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 2, 2],
    ['it', 282, 'Astrid', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 5, 3],
    ['it', 283, 'Buzz', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 3, 6, 4],
    ['it', 284, 'Celestia', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 4, 2],
    ['jp', 101, 'Andromeda', 9, 499, 1, 1, 70, 36, 5, 5, 25, 20, 5, 5, 5],
    ['jp', 118, 'Rigel', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 6, 4, 6],
    ['jp', 119, 'Sirius', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['mx', 158, 'Fenrir', 4, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 4, 1],
    ['mx', 159, 'Galatea', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 4, 2],
    ['mx', 160, 'Himalia', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['mx', 161, 'Indus', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 8, 3],
    ['nl', 153, 'Aquarius', 4, 499, 1, 1, 70, 36, 0, 5, 25, 20, 4, 6, 4],
    ['nl', 154, 'Bellatrix', 4, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 2, 1],
    ['nl', 155, 'Cosmos', 4, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 4, 2],
    ['nl', 182, 'Dione', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['nl', 183, 'Earth', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 6, 2],
    ['nl', 184, 'Ferdinand', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['nl', 185, 'Gaspra', 4, 499, 1, 1, 50, 50, 0, 5, 25, 20, 3, 6, 3],
    ['nl', 186, 'Halley', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['pl', 274, 'Scorpius', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['pl', 275, 'Titania', 5, 499, 1, 1, 100, 25, 5, 5, 25, 20, 2, 4, 3],
    ['pl', 276, 'Ukdah', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['pl', 277, 'Veritate', 5, 499, 1, 1, 80, 31, 5, 5, 25, 20, 2, 6, 3],
    ['pl', 278, 'West', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['pl', 279, 'Xolotlan', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 1, 1],
    ['pl', 280, 'Yi–SWAN', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 3, 1],
    ['pl', 281, 'Zhang', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 6, 3],
    ['pl', 282, 'Astrid', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 3, 5, 3],
    ['pl', 283, 'Buzz', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 6, 5],
    ['pl', 284, 'Celestia', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 7, 6],
    ['pt', 176, 'Xanthippe', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 6, 4, 6],
    ['pt', 177, 'Ymir', 7, 499, 1, 1, 100, 50, 0, 5, 25, 20, 3, 3, 3],
    ['pt', 178, 'Zenith', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['pt', 179, 'Atlas', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 4, 2],
    ['pt', 180, 'Belinda', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['pt', 181, 'Cetus', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 6, 2],
    ['pt', 182, 'Dione', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['pt', 183, 'Earth', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 6, 4],
    ['pt', 184, 'Ferdinand', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['pt', 185, 'Gaspra', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 6, 2],
    ['pt', 186, 'Halley', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 6, 3],
    ['pt', 187, 'Isonoe', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 4, 6, 4],
    ['pt', 188, 'Juno', 5, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 6, 2],
    ['ro', 166, 'Norma', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['ro', 167, 'Octans', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 5, 4],
    ['ro', 168, 'Pasiphae', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['ro', 169, 'Quasar', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 8, 8],
    ['ro', 170, 'Rosalind', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['ro', 171, 'Sombrero', 5, 499, 1, 1, 60, 42, 0, 5, 25, 20, 3, 6, 3],
    ['ro', 172, 'Tucana', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['ro', 173, 'Umbra', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 6, 4],
    ['ro', 174, 'Volans', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 6, 6, 6],
    ['ru', 1, 'Вселенная 1', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 1, 4, 1],
    ['ru', 267, 'Lyra', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['ru', 268, 'Mars', 4, 499, 1, 1, 60, 42, 0, 5, 25, 20, 2, 4, 2],
    ['ru', 269, 'Nembus', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['ru', 270, 'Ophiuchus', 4, 499, 0, 0, 50, 50, 5, 5, 25, 20, 6, 8, 8],
    ['ru', 271, 'Pluto', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['ru', 272, 'Quasi-Stellar', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 6, 8, 8],
    ['ru', 273, 'Regulus', 8, 499, 1, 1, 60, 42, 5, 5, 25, 20, 2, 8, 4],
    ['ru', 274, 'Scorpius', 9, 499, 1, 1, 70, 36, 5, 5, 25, 20, 1, 4, 2],
    ['si', 101, 'Andromeda', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 4, 1],
    ['si', 106, 'Fornax', 9, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 8, 5],
    ['si', 112, 'Leo', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 1, 8, 5],
    ['si', 120, 'Taurus', 7, 499, 1, 1, 70, 36, 0, 5, 25, 20, 3, 3, 3],
    ['si', 121, 'Ursa', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['sk', 108, 'Hydra', 7, 499, 1, 1, 50, 50, 0, 5, 25, 20, 2, 2, 2],
    ['sk', 115, 'Orion', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['sk', 136, 'Japetus', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['tr', 190, 'Lacerta', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 6, 4],
    ['tr', 251, 'Vela', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 4, 4],
    ['tr', 269, 'Nembus', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 3, 5, 5],
    ['tr', 270, 'Ophiuchus', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 5, 5, 5],
    ['tr', 271, 'Pluto', 5, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 6, 4],
    ['tr', 272, 'Quasi-Stellar', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['tr', 273, 'Regulus', 7, 499, 1, 1, 100, 50, 0, 5, 25, 20, 4, 6, 4],
    ['tr', 274, 'Scorpius', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['tr', 275, 'Titania', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 2, 8, 2],
    ['tr', 276, 'Ukdah', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 6, 4],
    ['tr', 277, 'Veritate', 9, 499, 1, 1, 50, 50, 5, 5, 25, 20, 6, 8, 6],
    ['tw', 175, 'Weywot', 6, 499, 1, 1, 50, 50, 0, 5, 25, 20, 5, 5, 5],
    ['tw', 176, 'Xanthippe', 4, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 4, 2],
    ['tw', 177, 'Ymir', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['tw', 178, 'Zenith', 4, 499, 0, 0, 50, 50, 5, 5, 25, 20, 6, 8, 8],
    ['tw', 179, 'Atlas', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['tw', 180, 'Belinda', 6, 499, 1, 1, 50, 50, 5, 5, 25, 20, 6, 8, 8],
    ['tw', 181, 'Cetus', 8, 499, 1, 1, 60, 42, 5, 5, 25, 20, 2, 8, 4],
    ['tw', 182, 'Dione', 9, 499, 1, 1, 70, 36, 5, 5, 25, 20, 1, 4, 2],
    ['us', 263, 'Hercules', 6, 499, 1, 1, 100, 50, 0, 5, 25, 20, 5, 5, 5],
    ['us', 264, 'Imai', 4, 499, 1, 1, 60, 42, 0, 5, 25, 20, 2, 4, 2],
    ['us', 265, 'Jishui', 7, 499, 1, 1, 60, 42, 0, 5, 25, 20, 1, 8, 1],
    ['us', 266, 'Keid', 4, 499, 0, 0, 50, 50, 5, 5, 25, 20, 6, 8, 8],
    ['us', 267, 'Lyra', 6, 499, 1, 1, 100, 25, 0, 5, 25, 20, 3, 4, 3],
    ['us', 268, 'Mars', 8, 499, 1, 1, 100, 25, 5, 5, 25, 20, 1, 1, 1],
    ['us', 269, 'Nembus', 8, 499, 1, 1, 70, 36, 5, 5, 25, 20, 2, 8, 2],
    ['us', 270, 'Ophiuchus', 8, 499, 1, 1, 50, 50, 5, 5, 25, 20, 4, 4, 4]
  ]
};

(function () {
  'use strict';

  const STORE = 'og_calc_flight_v2';
  const NET_CACHE = 'og_calc_flight_net_v1';
  const BEST_PROXY = 'og_calc_flight_best_proxy';
  const VIEW_KEY = 'og_calc_active_view';
  const TRANSFORM_KEY = 'og_calc_flight_transform';
  const LANG_KEY = 'og_calc_lang_v2';
  const LOBBY_URL = 'https://lobby.ogame.gameforge.com/api/servers';
  const DAY = 86400000;

  const CLASS_ICONS = ['images/collector.png', 'images/general.png', 'images/discoverer.png'];

  const DRIVE_ICONS = {
    comb: 'images/research/combustion.png',
    imp: 'images/research/impulse.png',
    hyp: 'images/research/hyperdrive.png',
    tech: 'images/research/hyperspace.png'
  };

  const SHIPS = [
    ['small_cargo', 5000, 0, 10, 5000, 'maly_transport.png', 202],
    ['large_cargo', 7500, 0, 50, 25000, 'bolshoy_transport.png', 203],
    ['light_fighter', 12500, 0, 20, 50, 'legkiy_istrebitel.png', 204],
    ['heavy_fighter', 10000, 1, 75, 100, 'tyazhely_istrebitel.png', 205],
    ['cruiser', 15000, 1, 300, 800, 'kreiser.png', 206],
    ['battleship', 10000, 2, 500, 1500, 'linkor.png', 207],
    ['colony_ship', 2500, 1, 1000, 7500, 'colony_ship.png', 208],
    ['recycler', 2000, 0, 300, 20000, 'recycler.png', 209],
    ['esp_probe', 100000000, 0, 1, 0, 'espionage_probe.png', 210],
    ['bomber', 4000, 1, 700, 500, 'bombardirovshik.png', 211],
    ['destroyer', 5000, 2, 1000, 2000, 'unichtozhitel.png', 213],
    ['death_star', 100, 2, 1, 1000000, 'death_star.png', 214],
    ['battlecruiser', 10000, 2, 250, 750, 'battlecruiser.png', 215],
    ['reaper', 7000, 2, 1100, 10000, 'reaper.png', 218],
    ['pathfinder', 12000, 2, 300, 10000, 'pathfinder.png', 219]
  ];

  const FLEET_ROWS = [[0, 4, 12], [1, 5, 11], [2, 10, 6], [3, 9, 7], [13, 14, 8]];
  const GENERAL_SHIPS = new Set([2, 3, 4, 5, 7, 9, 10, 12, 13, 14]);
  const DRIVE_PCT = [10, 20, 30];
  const MISSION = { WAR: 0, PEACE: 1, HOLD: 2, DESTROY: 3 };
  const DESTROY_SPEED = 310;
  const CLS = { COLLECTOR: 0, GENERAL: 1, DISCOVERER: 2 };

  const COUNTRY_NAMES = {
    ar: 'Argentina', br: 'Brasil', bs: 'Bosna i Hercegovina', cz: 'Česká Republika',
    de: 'Deutschland', dk: 'Danmark', en: 'United Kingdom', es: 'España', fi: 'Suomi',
    fr: 'France', gr: 'Ελλάδα', hr: 'Hrvatska', hu: 'Magyarország', it: 'Italia',
    jp: '日本', mx: 'México', nl: 'Nederland', no: 'Norge', pl: 'Polska', pt: 'Portugal',
    ro: 'Romania', ru: 'Российская Федерация', se: 'Sverige', si: 'Slovenija',
    sk: 'Slovensko', tr: 'Türkiye', tw: '台灣', us: 'USA'
  };

  const DEF = {
    from: [1, 1, 1], to: [1, 1, 2],
    mission: 0, cls: 2, alliance: 0,
    drives: [0, 0, 0], hyper: 0, lfCE: 0, lfGE: 0, deutRdc: 50,
    speedOverride: false, manualSpeed: 10000,
    galaxies: 9, systems: 499, circG: true, circS: true,
    speedWar: 1, speedPeace: 1, speedHold: 1, deutFactor: 100, probeHold: 0, empty: 0,
    cargoMult: 5, minerCargo: 25, warriorCargo: 20,
    country: 'ru', universe: 0, universeName: '',
    counts: SHIPS.map(() => 0),
    lf: SHIPS.map(() => [0, 0, 0]),
    acc: { params: true, ships: true, time: true },
    ptab: 'general', rtab: 'time', ttab: 'normal', reverse: false,
    departAt: 0, legs: [{ sign: 1, sec: 0 }],
    recallStart: 0, recallFull: 0, recallMode: 0, recallMoment: 0, recallElapsed: 0,
    saveStart: 0, saveReturn: 0, saveTol: '00:05', saveOneWay: false
  };

  const $ = (id) => document.getElementById(id);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const num = (v) => {
    const n = parseInt(String(v == null ? '' : v).replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  };

  const dec = (v) => {
    const n = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const fmt = (n) => {
    const r = Math.round(Number(n) || 0);
    return Number.isFinite(r) ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '∞';
  };

  const pad = (n) => String(n).padStart(2, '0');

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) {} };

  const MAP_I18N = {
    ru: {
      flightMapLoading: 'Загрузка карты галактик…', flightMapMb: 'МБ', flightMapOk: 'Карта загружена',
      flightMapSystems: 'систем', flightMapCached: 'Карта из кэша',
      flightMapStale: 'обновить не удалось — нажмите для повтора',
      flightMapFail: 'Карта не загрузилась — нажмите для повтора, либо откройте 🌐, сохраните файл и загрузите его кнопкой 📂',
      flightMapBad: 'Не удалось прочитать карту из файла',
      flightMapLoad: 'Загрузить карту галактик (universe.xml)',
      flightMapOpen: 'Открыть universe.xml в новой вкладке',
      flightMapRetry: 'Обновить карту', flightMapEmpty: 'Карта пуста — все системы свободны',
      flightMapManual: 'Пропускаемые системы можно ввести вручную',
      flightHelpClass: 'Бонус класса к скорости, грузоподъёмности и расходу топлива кораблей',
      flightHelpLf: 'Бонусы форм жизни к характеристикам кораблей (в %)'
    },
    en: {
      flightMapLoading: 'Loading galaxy map…', flightMapMb: 'MB', flightMapOk: 'Map loaded',
      flightMapSystems: 'systems', flightMapCached: 'Cached map',
      flightMapStale: 'refresh failed — click to retry',
      flightMapFail: 'Map failed to load — click to retry, or open 🌐, save the file and load it with 📂',
      flightMapBad: 'Could not read the map file',
      flightMapLoad: 'Load galaxy map (universe.xml)',
      flightMapOpen: 'Open universe.xml in a new tab',
      flightMapRetry: 'Refresh map', flightMapEmpty: 'Map is empty — all systems are free',
      flightMapManual: 'Skipped systems can be entered manually',
      flightHelpClass: 'Class bonus to ship speed, cargo capacity and fuel consumption',
      flightHelpLf: 'Lifeform bonuses to ship stats (%)'
    },
    de: {
      flightMapLoading: 'Galaxiekarte wird geladen…', flightMapMb: 'MB', flightMapOk: 'Karte geladen',
      flightMapSystems: 'Systeme', flightMapCached: 'Karte aus dem Cache',
      flightMapStale: 'Aktualisierung fehlgeschlagen — klicken zum Wiederholen',
      flightMapFail: 'Karte nicht geladen — klicken zum Wiederholen, oder 🌐 öffnen, Datei speichern und mit 📂 laden',
      flightMapBad: 'Kartendatei konnte nicht gelesen werden',
      flightMapLoad: 'Galaxiekarte laden (universe.xml)',
      flightMapOpen: 'universe.xml in neuem Tab öffnen',
      flightMapRetry: 'Karte aktualisieren', flightMapEmpty: 'Karte leer — alle Systeme frei',
      flightMapManual: 'Übersprungene Systeme manuell eintragen',
      flightHelpClass: 'Klassenbonus auf Geschwindigkeit, Ladekapazität und Treibstoffverbrauch der Schiffe',
      flightHelpLf: 'Lebensform-Boni auf Schiffswerte (%)'
    },
    pl: {
      flightMapLoading: 'Wczytywanie mapy galaktyk…', flightMapMb: 'MB', flightMapOk: 'Mapa wczytana',
      flightMapSystems: 'systemów', flightMapCached: 'Mapa z pamięci',
      flightMapStale: 'odświeżenie nieudane — kliknij, aby ponowić',
      flightMapFail: 'Mapa nie wczytała się — kliknij, aby ponowić, lub otwórz 🌐, zapisz plik i wczytaj przyciskiem 📂',
      flightMapBad: 'Nie udało się odczytać pliku mapy',
      flightMapLoad: 'Wczytaj mapę galaktyk (universe.xml)',
      flightMapOpen: 'Otwórz universe.xml w nowej karcie',
      flightMapRetry: 'Odśwież mapę', flightMapEmpty: 'Mapa pusta — wszystkie systemy wolne',
      flightMapManual: 'Pomijane systemy można wpisać ręcznie',
      flightHelpClass: 'Bonus klasy do prędkości, ładowności i zużycia paliwa statków',
      flightHelpLf: 'Bonusy form życia do statystyk statków (%)'
    },
    es: {
      flightMapLoading: 'Cargando mapa de galaxias…', flightMapMb: 'MB', flightMapOk: 'Mapa cargado',
      flightMapSystems: 'sistemas', flightMapCached: 'Mapa en caché',
      flightMapStale: 'no se pudo actualizar — haz clic para reintentar',
      flightMapFail: 'El mapa no se cargó — haz clic para reintentar, o abre 🌐, guarda el archivo y cárgalo con 📂',
      flightMapBad: 'No se pudo leer el archivo del mapa',
      flightMapLoad: 'Cargar mapa de galaxias (universe.xml)',
      flightMapOpen: 'Abrir universe.xml en una pestaña nueva',
      flightMapRetry: 'Actualizar mapa', flightMapEmpty: 'Mapa vacío — todos los sistemas libres',
      flightMapManual: 'Los sistemas omitidos se pueden introducir a mano',
      flightHelpClass: 'Bonificación de clase a velocidad, capacidad de carga y consumo de combustible',
      flightHelpLf: 'Bonificaciones de formas de vida a las estadísticas de naves (%)'
    },
    fr: {
      flightMapLoading: 'Chargement de la carte des galaxies…', flightMapMb: 'Mo', flightMapOk: 'Carte chargée',
      flightMapSystems: 'systèmes', flightMapCached: 'Carte en cache',
      flightMapStale: 'mise à jour échouée — cliquez pour réessayer',
      flightMapFail: 'Carte non chargée — cliquez pour réessayer, ou ouvrez 🌐, enregistrez le fichier et chargez-le avec 📂',
      flightMapBad: 'Impossible de lire le fichier de carte',
      flightMapLoad: 'Charger la carte des galaxies (universe.xml)',
      flightMapOpen: 'Ouvrir universe.xml dans un nouvel onglet',
      flightMapRetry: 'Actualiser la carte', flightMapEmpty: 'Carte vide — tous les systèmes sont libres',
      flightMapManual: 'Les systèmes ignorés peuvent être saisis à la main',
      flightHelpClass: 'Bonus de classe à la vitesse, la capacité de chargement et la consommation des vaisseaux',
      flightHelpLf: 'Bonus des formes de vie aux statistiques des vaisseaux (%)'
    },
    it: {
      flightMapLoading: 'Caricamento mappa galassie…', flightMapMb: 'MB', flightMapOk: 'Mappa caricata',
      flightMapSystems: 'sistemi', flightMapCached: 'Mappa dalla cache',
      flightMapStale: 'aggiornamento non riuscito — clicca per riprovare',
      flightMapFail: 'Mappa non caricata — clicca per riprovare, oppure apri 🌐, salva il file e caricalo con 📂',
      flightMapBad: 'Impossibile leggere il file della mappa',
      flightMapLoad: 'Carica mappa galassie (universe.xml)',
      flightMapOpen: 'Apri universe.xml in una nuova scheda',
      flightMapRetry: 'Aggiorna mappa', flightMapEmpty: 'Mappa vuota — tutti i sistemi liberi',
      flightMapManual: 'I sistemi saltati si possono inserire a mano',
      flightHelpClass: 'Bonus classe a velocità, capacità di carico e consumo di carburante delle navi',
      flightHelpLf: 'Bonus forme di vita alle statistiche delle navi (%)'
    },
    nl: {
      flightMapLoading: 'Melkwegkaart laden…', flightMapMb: 'MB', flightMapOk: 'Kaart geladen',
      flightMapSystems: 'systemen', flightMapCached: 'Kaart uit cache',
      flightMapStale: 'vernieuwen mislukt — klik om opnieuw te proberen',
      flightMapFail: 'Kaart niet geladen — klik om opnieuw te proberen, of open 🌐, sla het bestand op en laad het met 📂',
      flightMapBad: 'Kan het kaartbestand niet lezen',
      flightMapLoad: 'Melkwegkaart laden (universe.xml)',
      flightMapOpen: 'universe.xml in een nieuw tabblad openen',
      flightMapRetry: 'Kaart vernieuwen', flightMapEmpty: 'Kaart leeg — alle systemen vrij',
      flightMapManual: 'Overgeslagen systemen handmatig invoeren',
      flightHelpClass: 'Klassebonus op snelheid, laadcapaciteit en brandstofverbruik van schepen',
      flightHelpLf: 'Levensvorm-bonussen op scheepsstatistieken (%)'
    },
    sk: {
      flightMapLoading: 'Načítavanie mapy galaxií…', flightMapMb: 'MB', flightMapOk: 'Mapa načítaná',
      flightMapSystems: 'systémov', flightMapCached: 'Mapa z cache',
      flightMapStale: 'obnovenie zlyhalo — kliknite pre opakovanie',
      flightMapFail: 'Mapa sa nenačítala — kliknite pre opakovanie, alebo otvorte 🌐, uložte súbor a načítajte ho cez 📂',
      flightMapBad: 'Súbor mapy sa nepodarilo prečítať',
      flightMapLoad: 'Načítať mapu galaxií (universe.xml)',
      flightMapOpen: 'Otvoriť universe.xml v novej karte',
      flightMapRetry: 'Obnoviť mapu', flightMapEmpty: 'Mapa je prázdna — všetky systémy voľné',
      flightMapManual: 'Preskočené systémy možno zadať ručne',
      flightHelpClass: 'Bonus triedy k rýchlosti, nosnosti a spotrebe paliva lodí',
      flightHelpLf: 'Bonusy životných foriem k štatistikám lodí (%)'
    },
    tr: {
      flightMapLoading: 'Galaksi haritası yükleniyor…', flightMapMb: 'MB', flightMapOk: 'Harita yüklendi',
      flightMapSystems: 'sistem', flightMapCached: 'Önbellekteki harita',
      flightMapStale: 'güncellenemedi — yeniden denemek için tıklayın',
      flightMapFail: 'Harita yüklenemedi — yeniden denemek için tıklayın ya da 🌐 ile açıp dosyayı kaydedin ve 📂 ile yükleyin',
      flightMapBad: 'Harita dosyası okunamadı',
      flightMapLoad: 'Galaksi haritasını yükle (universe.xml)',
      flightMapOpen: "universe.xml'i yeni sekmede aç",
      flightMapRetry: 'Haritayı yenile', flightMapEmpty: 'Harita boş — tüm sistemler serbest',
      flightMapManual: 'Atlanan sistemler elle girilebilir',
      flightHelpClass: 'Sınıfın gemi hızı, kargo kapasitesi ve yakıt tüketimine bonusu',
      flightHelpLf: 'Yaşam formlarının gemi istatistiklerine bonusları (%)'
    },
    pt: {
      flightMapLoading: 'A carregar mapa de galáxias…', flightMapMb: 'MB', flightMapOk: 'Mapa carregado',
      flightMapSystems: 'sistemas', flightMapCached: 'Mapa em cache',
      flightMapStale: 'falha ao atualizar — clique para tentar novamente',
      flightMapFail: 'O mapa não carregou — clique para tentar novamente, ou abra 🌐, guarde o ficheiro e carregue-o com 📂',
      flightMapBad: 'Não foi possível ler o ficheiro do mapa',
      flightMapLoad: 'Carregar mapa de galáxias (universe.xml)',
      flightMapOpen: 'Abrir universe.xml num novo separador',
      flightMapRetry: 'Atualizar mapa', flightMapEmpty: 'Mapa vazio — todos os sistemas livres',
      flightMapManual: 'Os sistemas ignorados podem ser introduzidos à mão',
      flightHelpClass: 'Bónus de classe à velocidade, capacidade de carga e consumo de combustível das naves',
      flightHelpLf: 'Bónus de formas de vida às estatísticas das naves (%)'
    },
    bs: {
      flightMapLoading: 'Učitavanje mape galaksija…', flightMapMb: 'MB', flightMapOk: 'Mapa učitana',
      flightMapSystems: 'sistema', flightMapCached: 'Mapa iz keša',
      flightMapStale: 'osvježavanje nije uspjelo — kliknite za ponovni pokušaj',
      flightMapFail: 'Mapa se nije učitala — kliknite za ponovni pokušaj, ili otvorite 🌐, sačuvajte fajl i učitajte ga dugmetom 📂',
      flightMapBad: 'Nije moguće pročitati fajl mape',
      flightMapLoad: 'Učitaj mapu galaksija (universe.xml)',
      flightMapOpen: 'Otvori universe.xml u novoj kartici',
      flightMapRetry: 'Osvježi mapu', flightMapEmpty: 'Mapa je prazna — svi sistemi slobodni',
      flightMapManual: 'Preskočene sisteme možete unijeti ručno',
      flightHelpClass: 'Bonus klase brzini, kapacitetu tereta i potrošnji goriva brodova',
      flightHelpLf: 'Bonusi oblika života statistikama brodova (%)'
    }
  };

  const langCode = () => lsGet(LANG_KEY) || 'ru';
  const dict = () => (window.getLangDict ? window.getLangDict(langCode()) : {});

  const t = (k, fb) => {
    const d = dict();
    if (d[k]) return d[k];
    const m = MAP_I18N[langCode()] || MAP_I18N.en;
    return m[k] || fb;
  };

  const norm = (s) => (window.normalizeLangText ? window.normalizeLangText(s) : String(s == null ? '' : s).trim());
  const shipName = (i) => norm(t('ship_' + SHIPS[i][0], SHIPS[i][0]));
  const setText = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };

  function hms(sec) {
    sec = Math.max(0, Math.round(sec));
    const d = Math.floor(sec / 86400);
    const h = Math.floor(sec % 86400 / 3600);
    const m = Math.floor(sec % 3600 / 60);
    const s = sec % 60;
    return (d > 0 ? d + t('flightDay', 'д') + ' ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  function legStr(sec) {
    sec = Math.max(0, Math.round(sec));
    const d = Math.floor(sec / 86400);
    sec %= 86400;
    return pad(d) + ' ' + pad(Math.floor(sec / 3600)) + ':' + pad(Math.floor(sec % 3600 / 60)) + ':' + pad(sec % 60);
  }

  function parseLeg(str) {
    const s = String(str || '').trim();
    let m = s.match(/^(\d+)\s+(\d+):(\d+):(\d+)$/);
    if (m) return (+m[1]) * 86400 + (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]);
    m = s.match(/^(\d+):(\d+):(\d+)$/);
    if (m) return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
    m = s.match(/^(\d+):(\d+)$/);
    if (m) return (+m[1]) * 60 + (+m[2]);
    return 0;
  }

  function parseTol(v) {
    const m = String(v || '').match(/(\d+):(\d+)/);
    return m ? (+m[1]) * 3600 + (+m[2]) * 60 : num(v) * 60;
  }

  function clock(ms) {
    const d = new Date(ms);
    if (!Number.isFinite(d.getTime())) return '?';
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function shortDate(ms) {
    const d = new Date(Number(ms) || 0);
    if (!Number.isFinite(d.getTime())) return '?';
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1);
  }

  function dtVal(ms) {
    const d = new Date(Number(ms) || Date.now());
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function dtMs(v) {
    const n = Date.parse(v);
    return Number.isFinite(n) ? n : 0;
  }

  function cacheGet(k) {
    try { return JSON.parse(lsGet(NET_CACHE) || '{}')[k] || null; } catch (e) { return null; }
  }

  function cacheSet(k, v) {
    try {
      const c = JSON.parse(lsGet(NET_CACHE) || '{}');
      c[k] = v;
      lsSet(NET_CACHE, JSON.stringify(c));
    } catch (e) {}
  }

  const PROXIES = [
    { id: 'direct', build: (u) => u },
    { id: 'codetabs', build: (u) => 'https://api.codetabs.com/v1/proxy/?quest=' + encodeURIComponent(u) },
    { id: 'corsproxy', build: (u) => 'https://corsproxy.io/?url=' + encodeURIComponent(u) },
    { id: 'allorigins', build: (u) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u) },
    { id: 'corsfix', build: (u) => 'https://proxy.corsfix.com/?' + u },
    { id: 'workers', build: (u) => 'https://test.cors.workers.dev/?' + u },
    { id: 'corseu', build: (u) => 'https://cors.eu.org/' + u },
    { id: 'isogit', build: (u) => 'https://cors.isomorphic-git.org/' + u },
    { id: 'corslol', build: (u) => 'https://api.cors.lol/?url=' + encodeURIComponent(u) },
    { id: 'alloriginsget', build: (u) => 'https://api.allorigins.win/get?url=' + encodeURIComponent(u) },
    { id: 'whatever', build: (u) => 'https://whateverorigin.org/get?url=' + encodeURIComponent(u) }
  ];

  function proxyOrder() {
    const best = lsGet(BEST_PROXY);
    const list = PROXIES.slice();
    if (best && best !== 'direct') {
      const i = list.findIndex((p) => p.id === best);
      if (i > 1) {
        const p = list.splice(i, 1)[0];
        list.splice(1, 0, p);
      }
    }
    return list;
  }

  function unwrapProxyText(txt) {
    const s = String(txt || '').trim();
    if (s.charAt(0) === '{' && s.indexOf('"contents"') >= 0) {
      try {
        const j = JSON.parse(s);
        if (typeof j.contents === 'string') return j.contents;
      } catch (e) {}
    }
    return txt;
  }

  function pickJson(text) {
    const s = String(text || '');
    const i = s.indexOf('[');
    const j = s.lastIndexOf(']');
    return i >= 0 && j > i ? s.slice(i, j + 1) : s;
  }

  function pickXml(text) {
    const s = String(text || '');
    let i = s.indexOf('<?xml');
    if (i < 0) i = s.indexOf('<serverData');
    if (i < 0) i = s.indexOf('<universe');
    return i >= 0 ? s.slice(i) : s;
  }

  function readBody(resp, onBytes) {
    if (!resp.body || typeof resp.body.getReader !== 'function' || typeof TextDecoder === 'undefined') {
      return resp.text();
    }
    const reader = resp.body.getReader();
    const chunks = [];
    let total = 0;

    const pump = () => reader.read().then((r) => {
      if (r.done) {
        const buf = new Uint8Array(total);
        let off = 0;
        for (let i = 0; i < chunks.length; i++) {
          buf.set(chunks[i], off);
          off += chunks[i].length;
        }
        return new TextDecoder('utf-8').decode(buf);
      }
      chunks.push(r.value);
      total += r.value.length;
      if (onBytes) onBytes(total);
      return pump();
    });

    return pump();
  }

  function raceFetch(url, opts) {
    opts = opts || {};
    const timeout = opts.timeout || 20000;
    const stagger = opts.stagger == null ? 600 : opts.stagger;
    const validate = opts.validate || ((txt) => !!txt && txt.length > 40);
    const onProgress = opts.onProgress || null;
    const order = proxyOrder();
    if (opts.allowText) order.push({ id: 'jina', build: (u) => 'https://r.jina.ai/' + u });

    return new Promise((resolve, reject) => {
      let done = false;
      let pending = 0;
      let launched = 0;
      let bestBytes = 0;
      const controllers = [];
      const timers = [];

      const stopAll = () => {
        timers.forEach((x) => clearTimeout(x));
        controllers.forEach((c) => { try { c.abort(); } catch (e) {} });
      };

      const finish = (txt, id) => {
        if (done) return;
        done = true;
        stopAll();
        if (id && id !== 'jina') lsSet(BEST_PROXY, id);
        resolve(txt);
      };

      const failAll = () => {
        if (done) return;
        done = true;
        stopAll();
        reject(new Error('network'));
      };

      const attempt = (p) => {
        if (done) return;
        launched++;
        pending++;
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        if (ctrl) controllers.push(ctrl);
        timers.push(setTimeout(() => { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, timeout));

        fetch(p.build(url), ctrl ? { signal: ctrl.signal, credentials: 'omit' } : { credentials: 'omit' })
          .then((r) => {
            if (!r.ok) throw new Error('http ' + r.status);
            return readBody(r, (n) => {
              if (!done && onProgress && n > bestBytes) { bestBytes = n; onProgress(n); }
            });
          })
          .then((raw) => {
            if (done) return;
            const txt = unwrapProxyText(raw);
            if (!validate(txt)) throw new Error('payload');
            finish(txt, p.id);
          })
          .catch(() => {})
          .then(() => {
            pending--;
            if (!done && pending === 0 && launched === order.length) failAll();
          });
      };

      order.forEach((p, i) => {
        if (i === 0) attempt(p);
        else timers.push(setTimeout(() => attempt(p), i * stagger));
      });

      timers.push(setTimeout(failAll, timeout + order.length * stagger + 3000));
    });
  }

  let state = clone(DEF);

  (function restore() {
    let s = null;
    try { s = JSON.parse(lsGet(STORE) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') return;

    Object.keys(DEF).forEach((k) => { if (s[k] !== undefined) state[k] = s[k]; });

    if (!Array.isArray(state.counts) || state.counts.length !== 15) state.counts = clone(DEF.counts);
    if (!Array.isArray(state.lf) || state.lf.length !== 15) state.lf = clone(DEF.lf);
    if (!Array.isArray(state.legs) || !state.legs.length) state.legs = [{ sign: 1, sec: 0 }];

    state.counts = state.counts.map((v) => num(v));
    state.lf = state.lf.map((r) => (Array.isArray(r) ? [dec(r[0]), dec(r[1]), dec(r[2])] : [0, 0, 0]));
    state.legs = state.legs.map((l) => ({ sign: l && l.sign < 0 ? -1 : 1, sec: num(l && l.sec) }));
    state.acc = Object.assign({ params: true, ships: true, time: true }, s.acc || {});

    if (typeof state.country !== 'string' || !state.country) state.country = 'ru';
    state.country = state.country.trim();
  })();

  let saveTimer = null;
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => lsSet(STORE, JSON.stringify(state)), 400);
  }

  let serverList = [];
  let dataAt = 0;
  let countries = [];
  let universes = [];
  let netBusy = false;
  let occSet = null;
  let occKey = '';
  let occBusy = false;
  let occReq = 0;
  let occAt = 0;
  let emptyAuto = true;
  let lastCoordKey = '';

  function rowToServer(r) {
    return {
      language: String(r[0]).trim(), number: r[1], name: String(r[2]).trim(),
      galaxies: r[3], systems: r[4], donutG: !!r[5], donutS: !!r[6],
      deut: r[7], genFuel: r[8], probe: r[9], cargoMult: r[10],
      miner: r[11], warrior: r[12], war: r[13], peace: r[14], hold: r[15]
    };
  }

  function serverToRow(s) {
    return [
      s.language, s.number, s.name, s.galaxies, s.systems,
      s.donutG ? 1 : 0, s.donutS ? 1 : 0, s.deut, s.genFuel, s.probe,
      s.cargoMult, s.miner, s.warrior, s.war, s.peace, s.hold
    ];
  }

  function countryName(code) {
    return COUNTRY_NAMES[code] || String(code).toUpperCase();
  }

  function countryOptions() {
    return countries.map((c) =>
      '<option value="' + esc(c[0]) + '"' + (c[0] === state.country ? ' selected' : '') + '>' + esc(c[1]) + '</option>'
    ).join('');
  }

  function universeOptions() {
    let html = '<option value="0">—</option>';
    universes.forEach((u) => {
      html += '<option value="' + u.number + '"' + (u.number === Number(state.universe) ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    });
    return html;
  }

  function rebuildCountries() {
    const seen = {};
    countries = [];
    serverList.forEach((s) => {
      if (!seen[s.language]) {
        seen[s.language] = 1;
        countries.push([s.language, countryName(s.language)]);
      }
    });
    if (!countries.length) countries = Object.keys(COUNTRY_NAMES).map((c) => [c, COUNTRY_NAMES[c]]);
    countries.sort((a, b) => a[1].localeCompare(b[1], 'ru'));
    if (!countries.some((c) => c[0] === state.country)) state.country = countries[0][0];

    const sel = document.querySelector('#flightWrapper select[data-k="country"]');
    if (sel) sel.innerHTML = countryOptions();
  }

  function rebuildUniverseSelect() {
    universes = serverList
      .filter((s) => s.language === state.country)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'ru'));

    const sel = document.querySelector('#flightWrapper select[data-k="universe"]');
    if (sel) sel.innerHTML = universeOptions();
  }

  function loadServerList() {
    const cached = cacheGet('servers');
    const emb = window.OG_SERVERS;
    let best = null;

    if (cached && Array.isArray(cached.list) && cached.list.length) best = cached;
    if (emb && Array.isArray(emb.list) && emb.list.length && (!best || Number(emb.at) > Number(best.at))) best = emb;
    if (best) {
      serverList = best.list.map(rowToServer);
      dataAt = Number(best.at) || 0;
    }

    rebuildCountries();
    rebuildUniverseSelect();
  }

  function currentUniverse() {
    return universes.find((u) => u.number === Number(state.universe)) || null;
  }

  function uniMsg(txt, cls, retry, title) {
    const el = $('flUniMsg');
    if (!el) return;
    el.textContent = txt || '';
    el.className = 'fl-msg ' + (cls || '');
    el.title = title || '';
    el.style.cursor = retry ? 'pointer' : '';
    el.onclick = retry ? (typeof retry === 'function' ? retry : () => refreshData(true)) : null;
  }

  function ensureOption(sel, v) {
    if (sel.querySelector('option[value="' + v + '"]')) return;
    const o = document.createElement('option');
    o.value = String(v);
    o.textContent = (sel.dataset.k === 'deutFactor' || sel.dataset.k === 'deutRdc') ? v + '%' : String(v);
    sel.appendChild(o);
    Array.from(sel.options)
      .sort((a, b) => Number(a.value) - Number(b.value))
      .forEach((x) => sel.appendChild(x));
  }

  function syncUniverseFields() {
    const w = $('flightWrapper');
    if (!w) return;

    const set = (k, v) => {
      const el = w.querySelector('[data-k="' + k + '"]');
      if (el && document.activeElement !== el) el.value = String(v);
    };

    set('systems', state.systems);
    set('galaxies', state.galaxies);
    set('probeHold', state.probeHold);

    ['speedWar', 'speedPeace', 'speedHold', 'deutFactor', 'deutRdc'].forEach((k) => {
      const el = w.querySelector('select[data-k="' + k + '"]');
      if (el && document.activeElement !== el) {
        ensureOption(el, state[k]);
        el.value = String(state[k]);
      }
    });

    const cg = w.querySelector('[data-k="circG"]');
    const cs = w.querySelector('[data-k="circS"]');
    if (cg) cg.checked = !!state.circG;
    if (cs) cs.checked = !!state.circS;
  }

  function universeUrl(lang, n) {
    return 'https://s' + n + '-' + lang + '.ogame.gameforge.com/api/universe.xml';
  }

  function countEmptySystems(a, b) {
    if (!occSet) return 0;
    const S = state.systems;
    let d = b - a;

    if (state.circS) {
      const alt = d > 0 ? d - S : d + S;
      if (Math.abs(alt) < Math.abs(d)) d = alt;
    }

    const step = d > 0 ? 1 : -1;
    const g = state.from[0];
    let cnt = 0;

    for (let k = 1; k < Math.abs(d); k++) {
      let s = a + step * k;
      if (s < 1) s += S;
      else if (s > S) s -= S;
      if (!occSet.has(g + ':' + s)) cnt++;
    }
    return cnt;
  }

  function parseCoords(xml) {
    const doc = new DOMParser().parseFromString(pickXml(xml), 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('xml');
    const els = doc.querySelectorAll('[coords]');
    const set = new Set();
    for (let i = 0; i < els.length; i++) {
      const p = String(els[i].getAttribute('coords') || '').split(':');
      if (p.length >= 2) set.add(p[0] + ':' + p[1]);
    }
    return set;
  }

  function mapOkMsg(set, at) {
    if (!set.size) return t('flightMapEmpty', 'Карта пуста — все системы свободны');
    return t('flightMapOk', 'Карта загружена') + ': ' + fmt(set.size) + ' ' +
      t('flightMapSystems', 'систем') + ' · ' + shortDate(at);
  }

  function retryOccupy() {
    loadOccupy(state.country, Number(state.universe), true);
  }

  function loadOccupy(lang, n, force) {
    if (!n) return;
    const key = lang + ':' + n;
    if (!force && occKey === key && (occSet || occBusy)) return;

    const req = ++occReq;
    occKey = key;

    const cached = cacheGet('occ:' + key);
    const hasCache = !!(cached && Array.isArray(cached.list) && cached.list.length);
    const fresh = hasCache && Date.now() - (cached.at || 0) < DAY;

    if (hasCache) {
      occSet = new Set(cached.list);
      occAt = cached.at || 0;
      emptyAuto = true;
    } else {
      occSet = null;
      occAt = 0;
    }

    if (fresh && !force) {
      occBusy = false;
      recalc();
      uniMsg(mapOkMsg(occSet, occAt), 'fl-msg--ok');
      return;
    }

    occBusy = true;
    recalc();
    uniMsg(t('flightMapLoading', 'Загрузка карты галактик…'), 'fl-msg--busy');

    let lastProg = 0;

    raceFetch(universeUrl(lang, n), {
      timeout: 90000,
      stagger: 700,
      validate: (txt) => /<universe[\s>\/]/i.test(txt) && (/<planet[\s>]/i.test(txt) || /<\/universe>/i.test(txt)),
      onProgress: (bytes) => {
        const now = Date.now();
        if (now - lastProg < 300 || req !== occReq) return;
        lastProg = now;
        uniMsg(
          t('flightMapLoading', 'Загрузка карты галактик…') + ' ' +
          (bytes / 1048576).toFixed(1) + ' ' + t('flightMapMb', 'МБ'),
          'fl-msg--busy'
        );
      }
    }).then((xml) => {
      if (req !== occReq) return;
      const set = parseCoords(xml);
      occSet = set;
      occAt = Date.now();
      cacheSet('occ:' + key, { at: occAt, list: Array.from(set) });
      emptyAuto = true;
      recalc();
      uniMsg(mapOkMsg(set, occAt), 'fl-msg--ok');
    }).catch(() => {
      if (req !== occReq) return;
      if (occSet) {
        uniMsg(
          t('flightMapCached', 'Карта из кэша') + ' · ' + shortDate(occAt) + ' — ' +
          t('flightMapStale', 'обновить не удалось — нажмите для повтора'),
          'fl-msg--warn', retryOccupy
        );
      } else {
        occKey = key;
        uniMsg(
          t('flightMapFail', 'Карта не загрузилась — нажмите для повтора, либо откройте 🌐, сохраните файл и загрузите его кнопкой 📂'),
          'fl-msg--warn', retryOccupy,
          t('flightMapManual', 'Пропускаемые системы можно ввести вручную')
        );
      }
    }).then(() => {
      if (req === occReq) occBusy = false;
    });
  }

  function importOccFile(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const set = parseCoords(unwrapProxyText(String(rd.result)));
        occSet = set;
        occAt = Date.now();
        occKey = state.country + ':' + Number(state.universe);
        occReq++;
        occBusy = false;
        cacheSet('occ:' + occKey, { at: occAt, list: Array.from(set) });
        emptyAuto = true;
        recalc();
        uniMsg(mapOkMsg(set, occAt), 'fl-msg--ok');
      } catch (err) {
        uniMsg(t('flightMapBad', 'Не удалось прочитать карту из файла'), 'fl-msg--err');
      }
    };
    rd.onerror = () => uniMsg(t('flightMapBad', 'Не удалось прочитать карту из файла'), 'fl-msg--err');
    rd.readAsText(file);
  }

  function applyUniverse(u) {
    if (!u) return;

    state.universe = u.number;
    state.universeName = u.name;
    state.speedWar = u.war;
    state.speedPeace = u.peace;
    state.speedHold = u.hold;
    state.galaxies = u.galaxies;
    state.systems = u.systems;
    state.circG = u.donutG;
    state.circS = u.donutS;
    state.deutFactor = u.deut;
    state.deutRdc = u.genFuel;
    state.probeHold = u.probe;
    state.cargoMult = u.cargoMult;
    state.minerCargo = u.miner;
    state.warriorCargo = u.warrior;

    const us = document.querySelector('#flightWrapper select[data-k="universe"]');
    if (us) us.value = String(u.number);

    syncUniverseFields();
    uniMsg(
      u.name + ' · ' + u.language.toUpperCase() + ' · ×' + u.war + '/' + u.peace + '/' + u.hold +
      ' · ' + u.galaxies + '×' + u.systems + ' · ' + t('deut', 'Дейтерий') + ' ' + u.deut + '%',
      'fl-msg--ok'
    );

    emptyAuto = true;
    loadOccupy(u.language, Number(u.number));
    recalc();
    saveSoon();
  }

  function maybeRefreshSd(u) {
    if (u && (!dataAt || Date.now() - dataAt > DAY)) refreshServerData(u.language, u.number, true);
  }

  function mergeLobby(arr) {
    const byKey = {};
    serverList.forEach((s) => { byKey[s.language + ':' + s.number] = s; });
    const next = [];

    arr.forEach((x) => {
      if (!x || !x.language || !x.number || x.serverClosed) return;
      const st = x.settings || {};
      const lang = String(x.language).trim();
      const old = byKey[lang + ':' + x.number];

      next.push({
        language: lang,
        number: Number(x.number),
        name: x.name || (old && old.name) || ('№ ' + x.number),
        galaxies: Number(st.universeSize) || (old ? old.galaxies : 9),
        systems: old ? old.systems : 499,
        donutG: old ? old.donutG : true,
        donutS: old ? old.donutS : true,
        deut: old ? old.deut : 100,
        genFuel: old ? old.genFuel : 50,
        probe: old ? old.probe : 0,
        cargoMult: old ? old.cargoMult : 5,
        miner: old ? old.miner : 25,
        warrior: old ? old.warrior : 20,
        war: Number(st.fleetSpeedWar) || (old ? old.war : 1),
        peace: Number(st.fleetSpeedPeaceful) || (old ? old.peace : 1),
        hold: Number(st.fleetSpeedHolding) || (old ? old.hold : 1)
      });
    });

    if (!next.length) return;
    serverList = next;
    dataAt = Date.now();
    cacheSet('servers', { at: dataAt, list: next.map(serverToRow) });
  }

  async function refreshData(force) {
    if (netBusy) return;
    if (!force && dataAt && Date.now() - dataAt < DAY) return;

    netBusy = true;
    if (!serverList.length) uniMsg(t('flightLoadingList', 'Загрузка списка вселенных…'), '');

    try {
      const txt = await raceFetch(LOBBY_URL, {
        timeout: 12000,
        stagger: 450,
        allowText: true,
        validate: (s) => {
          const j = pickJson(s);
          return j.charAt(0) === '[' && j.length > 40;
        }
      });

      const arr = JSON.parse(pickJson(txt));
      if (!Array.isArray(arr) || !arr.length) throw new Error('bad');

      mergeLobby(arr);
      rebuildCountries();
      rebuildUniverseSelect();

      const u = currentUniverse() || universes[0] || null;
      if (u) {
        applyUniverse(u);
        refreshServerData(u.language, u.number, true);
      } else {
        uniMsg(t('flightListEmpty', 'Список пуст — нажмите, чтобы повторить'), 'fl-msg--err', true);
      }
    } catch (e) {
      if (!serverList.length) {
        uniMsg(t('flightListFailed', 'Список недоступен — нажмите, чтобы повторить'), 'fl-msg--err', true);
      }
    }

    netBusy = false;
  }

  async function refreshServerData(lang, n, silent) {
    try {
      const xml = await raceFetch('https://s' + n + '-' + lang + '.ogame.gameforge.com/api/serverData.xml', {
        timeout: 12000,
        stagger: 450,
        validate: (s) => /<serverData[\s>]/i.test(s)
      });

      const doc = new DOMParser().parseFromString(pickXml(xml), 'text/xml');
      if (doc.getElementsByTagName('parsererror').length) throw new Error('xml');

      const g = (tag) => {
        const el = doc.getElementsByTagName(tag)[0];
        return el ? String(el.textContent).trim() : '';
      };
      const pct = (tag, fb) => {
        const v = parseFloat(g(tag));
        return Number.isFinite(v) ? Math.round(v * 100) : fb;
      };

      if (!num(g('number'))) throw new Error('bad');
      const s = serverList.find((x) => x.language === lang && x.number === n);
      if (!s) return;

      s.galaxies = num(g('galaxies')) || s.galaxies;
      s.systems = num(g('systems')) || s.systems;
      s.donutG = g('donutGalaxy') === '1';
      s.donutS = g('donutSystem') === '1';
      s.deut = pct('globalDeuteriumSaveFactor', s.deut);
      s.genFuel = pct('warriorBonusFuelConsumption', s.genFuel);
      s.probe = num(g('probeCargo'));
      s.cargoMult = num(g('cargoHyperspaceTechMultiplier')) || s.cargoMult;
      s.miner = pct('minerBonusIncreasedCargoCapacityForTradingShips', s.miner);
      s.warrior = pct('warriorBonusRecyclerCargoCapacity', s.warrior);
      s.war = num(g('speedFleetWar')) || s.war;
      s.peace = num(g('speedFleetPeaceful')) || s.peace;
      s.hold = num(g('speedFleetHolding')) || s.hold;

      cacheSet('servers', { at: dataAt || Date.now(), list: serverList.map(serverToRow) });

      if (state.country === lang && Number(state.universe) === n) {
        state.speedWar = s.war;
        state.speedPeace = s.peace;
        state.speedHold = s.hold;
        state.galaxies = s.galaxies;
        state.systems = s.systems;
        state.circG = s.donutG;
        state.circS = s.donutS;
        state.deutFactor = s.deut;
        state.deutRdc = s.genFuel;
        state.probeHold = s.probe;
        state.cargoMult = s.cargoMult;
        state.minerCargo = s.miner;
        state.warriorCargo = s.warrior;
        syncUniverseFields();
        recalc();
        saveSoon();
      }
    } catch (e) {
      if (!silent && !serverList.length) {
        uniMsg(t('flightSdFailed', 'Данные вселенной не загрузились — нажмите, чтобы повторить'), 'fl-msg--err', true);
      }
    }
  }

  function buildShips() {
    const s = SHIPS.map((r) => r.slice());
    const imp = state.drives[1];
    const hyp = state.drives[2];

    if (imp > 4) s[0] = ['small_cargo', 10000, 1, 20, 5000, SHIPS[0][5], 202];
    if (hyp > 7) s[9] = ['bomber', 5000, 2, 700, 500, SHIPS[9][5], 211];
    if (hyp > 14) s[7] = ['recycler', 6000, 2, 900, 20000, SHIPS[7][5], 209];
    else if (imp > 16) s[7] = ['recycler', 4000, 1, 600, 20000, SHIPS[7][5], 209];
    if (state.probeHold > 0) s[8] = ['esp_probe', 100000000, 0, 1, state.probeHold, SHIPS[8][5], 210];

    return s;
  }

  function shipSpeed(ships, i) {
    const base = ships[i][1];
    const drive = ships[i][2];
    let v = base * (1 + state.drives[drive] * DRIVE_PCT[drive] / 100);

    if (state.cls === CLS.COLLECTOR && i < 2) v += Math.floor(base * (1 + 0.01 * state.lfCE));
    if (state.cls === CLS.GENERAL && GENERAL_SHIPS.has(i)) v += Math.floor(base * (1 + 0.01 * state.lfGE));
    if (state.alliance === 2 && state.mission === MISSION.HOLD) v += base * 0.1;
    if (state.alliance === 1 && i < 2) v += base * 0.1;
    v += Math.ceil(base * 0.01 * (state.lf[i][0] || 0));

    return v;
  }

  function shipSpeedsFor(ships, mission) {
    const prev = state.mission;
    state.mission = mission;
    const speeds = ships.map((s, i) => shipSpeed(ships, i));
    state.mission = prev;
    return speeds;
  }

  function fleetMinSpeed(speeds) {
    let m = Infinity;
    for (let i = 0; i < speeds.length; i++) {
      if (state.counts[i] > 0) m = Math.min(m, speeds[i]);
    }
    return m;
  }

  function distance(a, b) {
    if (a[0] !== b[0]) {
      let g = Math.abs(a[0] - b[0]);
      if (state.circG) g = Math.min(g, state.galaxies - g);
      return g * 20000;
    }
    if (a[1] !== b[1]) {
      let s = Math.abs(a[1] - b[1]);
      if (state.circS) s = Math.min(s, state.systems - s);
      return Math.max(0, s - state.empty) * 95 + 2700;
    }
    if (a[2] !== b[2]) return Math.abs(a[2] - b[2]) * 5 + 1000;
    return 5;
  }

  function flightDuration(speed, dist, percent, uni) {
    if (!(speed > 0) || !(uni > 0) || !(percent > 0)) return 0;
    return Math.round((35000 / (percent / 10) * Math.sqrt(dist * 10 / speed) + 10) / uni);
  }

  function missionSpeeds(mission, min) {
    if (mission === MISSION.DESTROY) return { speed: DESTROY_SPEED, uni: 1, fixed: DESTROY_SPEED };
    const uni = mission === MISSION.HOLD ? state.speedHold
      : mission === MISSION.PEACE ? state.speedPeace
        : state.speedWar;
    return { speed: min, uni: uni || 1, fixed: 0 };
  }

  function deutUse(ships, speeds, dist, duration, uni, fixed) {
    let sum = 0;
    const denom = Math.max(1, duration * uni - 10);
    const classPct = state.cls === CLS.GENERAL ? state.deutRdc * (1 + 0.01 * state.lfGE) : 0;

    for (let i = 0; i < ships.length; i++) {
      const count = state.counts[i];
      if (count <= 0) continue;

      const base = fixed || speeds[i];
      const sv = 35000 / denom * Math.sqrt(dist * 10 / base);
      const red = Math.min(classPct + (state.lf[i][2] || 0), 90);
      const per = Math.max(Math.floor(Math.floor(ships[i][3] * 0.1 * (state.deutFactor / 10)) * (100 - red) / 100), 1);
      const fb = Math.max(Math.round(per * count), 1);
      sum += Math.max(fb * dist / 35000 * Math.pow(sv / 10 + 1, 2), 1);
    }

    return Math.max(Math.round(sum), 1);
  }

  function hold(base, bonus, enh, lf) {
    let h = base * (1 + (state.cargoMult / 100) * state.hyper);
    h += base * bonus * (1 + 0.01 * enh);
    h += base * (lf || 0) * 0.01;
    return Math.floor(h + 1e-6);
  }

  function cargoCapacity(ships) {
    let total = 0;
    for (let i = 0; i < ships.length; i++) {
      if (state.counts[i] <= 0) continue;
      let b = 0;
      let e = 0;
      if (state.cls === CLS.COLLECTOR && i < 2) { b = state.minerCargo / 100; e = state.lfCE; }
      if (state.cls === CLS.GENERAL && (i === 7 || i === 14)) { b = state.warriorCargo / 100; e = state.lfGE; }
      total += hold(ships[i][4], b, e, state.lf[i][1]) * state.counts[i];
    }
    return total;
  }

  function speedSteps(step) {
    const a = [];
    for (let p = 100; p > 0; p -= step) a.push(p);
    return a;
  }

  function lbl(x) { return '<span class="fl-l">' + esc(x) + '</span>'; }
  function field(label, inner) { return '<span class="fl-f">' + lbl(label) + inner + '</span>'; }

  function fieldIcon(src, label, inner) {
    return '<span class="fl-f"><img class="fl-f-icon" src="' + src + '" alt="" onerror="this.style.display=\'none\'">' +
      lbl(label) + inner + '</span>';
  }

  function help(key, fb) {
    return '<span class="fl-help" title="' + esc(t(key, fb)) + '">?</span>';
  }

  function row() {
    return '<div class="fl-row">' + Array.prototype.join.call(arguments, '') + '</div>';
  }

  function nIn(k, v, cls) {
    return '<input type="text" class="fl-in ' + (cls || '') + '" data-k="' + k + '" value="' + esc(v) +
      '" inputmode="numeric" autocomplete="off">';
  }

  function dIn(k, v) {
    return '<input type="text" class="fl-in fl-dec" data-k="' + k + '" value="' + esc(v || '') +
      '" placeholder="0" inputmode="decimal" autocomplete="off">';
  }

  function selIn(k, list, v) {
    return '<select data-k="' + k + '">' + list.map((o) =>
      '<option value="' + o[0] + '"' + (Number(v) === Number(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'
    ).join('') + '</select>';
  }

  function radio(k, v, list) {
    return list.map((o) =>
      '<label class="fl-r"><input type="radio" name="fl_' + k + '" data-k="' + k + '" value="' + o[0] + '"' +
      (Number(v) === Number(o[0]) ? ' checked' : '') + '>' +
      (o[2] ? '<img class="fl-r-icon" src="' + o[2] + '" alt="" onerror="this.style.display=\'none\'">' : '') +
      '<span>' + esc(o[1]) + '</span></label>'
    ).join('');
  }

  function chk(k, v, label) {
    return '<label class="fl-c"><input type="checkbox" data-k="' + k + '"' + (v ? ' checked' : '') +
      '><span>' + esc(label) + '</span></label>';
  }

  function coords(p, a) {
    return '<span class="fl-coords">' +
      '<input type="text" class="fl-in fl-c1" data-k="' + p + '0" value="' + a[0] + '">' +
      '<i>:</i><input type="text" class="fl-in fl-c2" data-k="' + p + '1" value="' + a[1] + '">' +
      '<i>:</i><input type="text" class="fl-in fl-c1" data-k="' + p + '2" value="' + a[2] + '"></span>';
  }

  function tabBtn(attr, val, text) {
    return '<button type="button" class="fl-tab" data-' + attr + '="' + val + '">' + esc(text) + '</button>';
  }

  function accHead(key, title) {
    return '<div class="fl-acc-head" data-acc="' + key + '"><span>' + esc(title) + '</span><span class="fl-chev">▾</span></div>';
  }

  function icon(i) {
    return '<img class="icon fl-icon" src="images/ships/' + SHIPS[i][5] + '" alt="" width="18" height="18">';
  }

  function buildParams() {
    const s = state;
    const sp = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, String(n)]);

    const general =
      row(
        field(t('flightDeparture', 'Пункт отправления'), coords('from', s.from)),
        field(t('flightClass', 'Класс:'), radio('cls', s.cls, [
          [0, t('flightClassCollector', 'Коллекционер'), CLASS_ICONS[0]],
          [1, t('flightClassGeneral', 'Генерал'), CLASS_ICONS[1]],
          [2, t('flightClassDiscoverer', 'Исследователь'), CLASS_ICONS[2]]
        ]))
      ) +
      row(field(t('flightAlliance', 'Класс альянса:'), radio('alliance', s.alliance, [
        [0, t('flightAllianceNone', 'Нет')],
        [1, t('flightAllianceTrader', 'Скупщики')],
        [2, t('flightAllianceWarrior', 'Воины')]
      ]))) +
      row(
        fieldIcon(DRIVE_ICONS.comb, t('flightDriveComb', 'Реакт. двигатель'), nIn('drives0', s.drives[0])),
        fieldIcon(DRIVE_ICONS.imp, t('flightDriveImp', 'Импульсный двигатель'), nIn('drives1', s.drives[1])),
        fieldIcon(DRIVE_ICONS.hyp, t('flightDriveHyper', 'Гипер. двигатель'), nIn('drives2', s.drives[2])),
        fieldIcon(DRIVE_ICONS.tech, t('flightHyperTech', 'Гиперпространственная технология'), nIn('hyper', s.hyper))
      );

    const deutOpts = [50, 60, 70, 80, 90, 100];
    if (deutOpts.indexOf(s.deutFactor) < 0) deutOpts.push(s.deutFactor);
    const genOpts = [25, 31, 36, 42, 50];
    if (genOpts.indexOf(s.deutRdc) < 0) genOpts.push(s.deutRdc);

    const uni =
      row(
        field(t('flightCountry', 'Страна'), '<select class="fl-sel-w" data-k="country">' + countryOptions() + '</select>'),
        field(t('flightUniverse', 'Вселенная'), '<select class="fl-sel-u" data-k="universe">' + universeOptions() + '</select>')
      ) +
      row(
        field(t('flightCircular', 'Циклическая вселенная:'),
          chk('circS', s.circS, t('flightSystemsTab', 'Системы')) + chk('circG', s.circG, t('flightGalaxiesTab', 'Галактики'))),
        field(t('flightSystems', 'Кол-во систем'), nIn('systems', s.systems)),
        field(t('flightGalaxies', 'Кол-во галактик'), nIn('galaxies', s.galaxies))
      ) +
      row(
        lbl(t('flightMissionSpeed', 'Скорость миссий:')),
        field(t('flightSpeedWar', 'Боевых'), selIn('speedWar', sp, s.speedWar)),
        field(t('flightSpeedPeace', 'Мирных'), selIn('speedPeace', sp, s.speedPeace)),
        field(t('flightSpeedHold', 'Удержания'), selIn('speedHold', sp, s.speedHold)),
        field(t('flightProbeHold', 'Грузоподъёмность Шпионских зондов'), nIn('probeHold', s.probeHold))
      ) +
      row(
        field(t('flightDeutFactor', 'Расход дейтерия во вселенной'), selIn('deutFactor', deutOpts.map((v) => [v, v + '%']), s.deutFactor)),
        field(t('flightDeutReduction', 'Бонус Генерала к потреблению дейтерия'), selIn('deutRdc', genOpts.map((v) => [v, v + '%']), s.deutRdc)),
        '<span class="fl-map-btns">' +
        '<button type="button" class="fl-btn fl-btn--icon" data-act="occ-open" title="' +
        esc(t('flightMapOpen', 'Открыть universe.xml в новой вкладке')) + '">🌐</button>' +
        '<button type="button" class="fl-btn fl-btn--icon" data-act="occ-file" title="' +
        esc(t('flightMapLoad', 'Загрузить карту галактик (universe.xml)')) + '">📂</button>' +
        '</span>' +
        '<input type="file" id="flOccFile" accept=".xml,text/xml" style="display:none">' +
        '<span id="flUniMsg" class="fl-msg"></span>'
      );

    const lfRows = SHIPS.map((sh, i) =>
      '<tr><td class="fl-name">' + icon(i) + esc(shipName(i)) + '</td>' +
      [0, 1, 2].map((k) =>
        '<td><input type="text" class="fl-in fl-dec fl-lf-in" data-lf="' + i + '_' + k +
        '" value="' + (s.lf[i][k] || '') + '" placeholder="0"></td>'
      ).join('') +
      '</tr>'
    ).join('');

    const lf =
      '<div class="fl-row fl-row--c">' +
      field(t('flightGeneralBonus', 'Бонус класса Генерал'),
        dIn('lfGE', s.lfGE) + '<span class="fl-u">%</span>' +
        help('flightHelpClass', 'Бонус класса к скорости, грузоподъёмности и расходу топлива кораблей')) +
      field(t('flightCollectorBonus', 'Бонус класса Коллекционер'),
        dIn('lfCE', s.lfCE) + '<span class="fl-u">%</span>' +
        help('flightHelpClass', 'Бонус класса к скорости, грузоподъёмности и расходу топлива кораблей')) +
      '</div>' +
      '<div class="fl-sub-title">' + esc(t('expeditionsShipBonuses', 'Повышение характеристик кораблей (в %)')) + ' ' +
      help('flightHelpLf', 'Бонусы форм жизни к характеристикам кораблей (в %)') + '</div>' +
      '<table class="fl-table fl-lf"><thead><tr>' +
      '<th class="fl-name">' + esc(t('flightShip', 'Корабль')) + '</th>' +
      '<th>' + esc(t('flightLfSpeed', 'Скорость')) + '</th>' +
      '<th>' + esc(t('flightLfCargo', 'Грузоподъёмность')) + '</th>' +
      '<th>' + esc(t('flightLfFuel', 'Потреб. топлива')) + '</th>' +
      '</tr></thead><tbody>' + lfRows + '</tbody></table>';

    $('flightSettings').innerHTML =
      accHead('params', t('flightAccParams', 'Параметры')) +
      '<div class="fl-acc-body">' +
      '<div class="fl-tabs">' +
      tabBtn('ptab', 'general', t('flightTabGeneral', 'Общие')) +
      tabBtn('ptab', 'uni', t('flightTabUniverse', 'Вселенная')) +
      tabBtn('ptab', 'lf', t('flightTabLf', 'Формы жизни')) +
      '</div>' +
      '<div class="fl-pane" data-ppane="general">' + general + '</div>' +
      '<div class="fl-pane" data-ppane="uni">' + uni + '</div>' +
      '<div class="fl-pane" data-ppane="lf">' + lf + '</div>' +
      '</div>';
  }

  function buildFleetPanel() {
    const s = state;
    const cells = FLEET_ROWS.map((r) => r.map((i) =>
      '<div class="fl-ship">' + icon(i) +
      '<span class="fl-nm">' + esc(shipName(i)) + '</span>' +
      '<span class="fl-sp" id="flSp' + i + '">0</span>' +
      '<input type="text" class="fl-in fl-qty" data-c="' + i + '" value="' +
      (s.counts[i] ? fmt(s.counts[i]) : '') + '" placeholder="0">' +
      '</div>'
    ).join('')).join('');

    $('flightFleet').innerHTML =
      accHead('ships', t('flightAccShips', 'Корабли')) +
      '<div class="fl-acc-body">' +
      row(
        chk('speedOverride', s.speedOverride, t('flightManualSpeed', 'Задать скорость флота:')),
        nIn('manualSpeed', s.manualSpeed, 'fl-wide'),
        '<span class="fl-grow"></span>',
        '<button type="button" class="fl-btn" data-act="clear">' + esc(t('flightClear', 'Очистить')) + '</button>'
      ) +
      '<div class="fl-fleet">' + cells + '</div>' +
      '</div>';
  }

  function buildResults() {
    const s = state;

    const left =
      row(lbl(t('flightMission', 'Тип миссии:')) + radio('mission', s.mission, [
        [0, t('flightMissionWar', 'Боевая')],
        [1, t('flightMissionPeace', 'Мирная')],
        [2, t('flightMissionHold', 'Удержание')],
        [3, t('flightMissionDestroy', 'Уничтожение')]
      ])) +
      row(
        field(t('flightDestination', 'Пункт назначения'), coords('to', s.to)),
        '<span class="fl-f">' + lbl(t('flightDistance', 'Расстояние')) + '<b id="flDist" class="fl-val">0</b></span>',
        '<span class="fl-f fl-muted">' + lbl('(' + t('flightEmptySystems', 'Пропускаемые системы') + ':') +
        nIn('empty', s.empty, 'fl-c1') + '<span>)</span></span>'
      ) +
      '<table class="fl-table fl-speeds"><thead><tr>' +
      '<th>' + esc(t('flightColSpeed', 'Скорость')) + '</th>' +
      '<th>' + esc(t('flightColDuration', 'Длительность полёта')) + '</th>' +
      '<th>' + esc(t('flightColDeut', 'Затраты дейтерия')) + '</th>' +
      '<th>' + esc(t('flightCargo', 'Грузоподъёмность')) + '</th>' +
      '<th class="fl-arrow"></th>' +
      '</tr></thead><tbody id="flSpeedBody"></tbody></table>' +
      '<div id="flHint" class="fl-hint"></div>';

    const normal =
      '<div class="fl-t-title"><span id="flStartTitle">' + esc(t('flightDepartTime', 'Отправление')) + '</span>' +
      '<button type="button" class="fl-btn fl-btn--icon" data-act="reverse" title="' +
      esc(t('flightReverse', 'Считать от прибытия к отправлению')) + '">⇄</button></div>' +
      '<div class="fl-row fl-row--c">' +
      '<button type="button" class="fl-btn" data-act="now">(' + esc(t('flightNow', 'сейчас')) + ')</button>' +
      '<button type="button" class="fl-btn" data-act="zero">(00:00:00)</button></div>' +
      '<input type="datetime-local" step="1" class="fl-dt" data-dt="departAt">' +
      '<div class="fl-t-title"><span>' + esc(t('flightLegs', 'Полёт')) + '</span>' +
      '<button type="button" class="fl-btn fl-btn--icon" data-act="leg-add">+</button></div>' +
      '<div id="flLegs" class="fl-legs"></div>' +
      '<div class="fl-t-title"><span id="flEndTitle">' + esc(t('flightColArrival', 'Прибытие')) + '</span></div>' +
      '<div class="fl-out" id="flArrive">?</div>';

    const recall =
      '<div class="fl-t-title"><span>' + esc(t('flightDepartTime', 'Отправление')) + '</span>' +
      '<button type="button" class="fl-btn" data-act="recall-now">(' + esc(t('flightNow', 'сейчас')) + ')</button></div>' +
      '<input type="datetime-local" step="1" class="fl-dt" data-dt="recallStart">' +
      field(t('flightRecallFull', 'Полный полёт'), '<input type="text" class="fl-in fl-leg-in" data-dur="recallFull">') +
      '<div class="fl-row">' + radio('recallMode', s.recallMode, [
        [0, t('flightRecallExact', 'В точный момент')],
        [1, t('flightRecallAfter', 'Через заданное время')]
      ]) + '</div>' +
      '<input type="datetime-local" step="1" class="fl-dt" data-dt="recallMoment">' +
      '<input type="text" class="fl-in fl-leg-in fl-full-w" data-dur="recallElapsed">' +
      '<div class="fl-t-title"><span>' + esc(t('flightColReturn', 'Возврат')) + '</span></div>' +
      '<div class="fl-out" id="flRecallOut">?</div>';

    const right =
      '<div class="fl-tabs fl-tabs--sm">' +
      tabBtn('ttab', 'normal', t('flightTabNormal', 'Обычный')) +
      tabBtn('ttab', 'recall', t('flightRecall', 'Отзыв')) +
      '</div>' +
      '<div class="fl-pane" data-tpane="normal">' + normal + '</div>' +
      '<div class="fl-pane" data-tpane="recall">' + recall + '</div>';

    const save =
      row(
        field(t('flightDepartTime', 'Отправление'), '<input type="datetime-local" step="1" class="fl-dt fl-dt--sm" data-dt="saveStart">'),
        '<button type="button" class="fl-btn" data-act="save-now">(' + esc(t('flightNow', 'сейчас')) + ')</button>',
        field(t('flightColReturn', 'Возврат'), '<input type="datetime-local" step="1" class="fl-dt fl-dt--sm" data-dt="saveReturn">'),
        field(t('flightSaveTol', 'Макс. погрешность'), '<input type="text" class="fl-in" data-k="saveTol" value="' + esc(s.saveTol) + '">'),
        chk('saveOneWay', s.saveOneWay, t('flightSaveOneWay', 'Полёт в одну сторону')),
        '<button type="button" class="fl-btn fl-btn--go" data-act="find">' + esc(t('flightFind', 'Найти')) + '</button>'
      ) +
      '<div class="fl-save-cols">' +
      '<div><div class="fl-sub-title">' + esc(t('flightGalaxiesTab', 'Галактики')) + '</div><div id="flSaveG"></div></div>' +
      '<div><div class="fl-sub-title">' + esc(t('flightSystemsTab', 'Системы')) + '</div><div id="flSaveS"></div></div>' +
      '<div><div class="fl-sub-title">' + esc(t('flightPlanetsTab', 'Планеты')) + '</div><div id="flSaveP"></div></div>' +
      '</div>';

    $('flightResults').innerHTML =
      accHead('time', t('flightAccTime', 'Время в пути')) +
      '<div class="fl-acc-body">' +
      '<div class="fl-tabs">' +
      tabBtn('rtab', 'time', t('flightTabTime', 'Время в пути')) +
      tabBtn('rtab', 'save', t('flightTabSave', 'Точки сейва')) +
      '</div>' +
      '<div class="fl-pane" data-rpane="time"><div class="fl-res">' +
      '<div class="fl-res-l">' + left + '</div>' +
      '<div class="fl-res-r">' + right + '</div>' +
      '</div></div>' +
      '<div class="fl-pane" data-rpane="save">' + save + '</div>' +
      '</div>';

    speedRowEls = null;
  }

  function renderLegs() {
    const box = $('flLegs');
    if (!box) return;
    box.innerHTML = state.legs.map((l, i) =>
      '<div class="fl-leg">' +
      '<button type="button" class="fl-btn fl-btn--icon" data-act="leg-sign" data-i="' + i + '">' + (l.sign < 0 ? '−' : '+') + '</button>' +
      '<input type="text" class="fl-in fl-leg-in" data-leg="' + i + '" value="' + legStr(l.sec) + '">' +
      '<button type="button" class="fl-btn fl-btn--icon fl-btn--del" data-act="leg-del" data-i="' + i + '">✕</button>' +
      '</div>'
    ).join('');
  }

  function fillTimes() {
    const w = $('flightWrapper');
    if (!w) return;
    w.querySelectorAll('[data-dt]').forEach((el) => {
      el.value = state[el.dataset.dt] ? dtVal(state[el.dataset.dt]) : '';
    });
    w.querySelectorAll('[data-dur]').forEach((el) => {
      el.value = legStr(state[el.dataset.dur] || 0);
    });
  }

  function applyAcc() {
    [['flightSettings', 'params'], ['flightFleet', 'ships'], ['flightResults', 'time']].forEach((p) => {
      const el = $(p[0]);
      if (el) el.className = 'flight-panel fl-acc' + (state.acc[p[1]] ? '' : ' fl-closed');
    });
  }

  function applyTabs() {
    const w = $('flightWrapper');
    if (!w) return;

    [['ptab', 'ppane', state.ptab], ['rtab', 'rpane', state.rtab], ['ttab', 'tpane', state.ttab]].forEach((g) => {
      w.querySelectorAll('[data-' + g[0] + ']').forEach((b) => b.classList.toggle('active', b.dataset[g[0]] === g[2]));
      w.querySelectorAll('[data-' + g[1] + ']').forEach((p) => p.classList.toggle('active', p.dataset[g[1]] === g[2]));
    });

    const m = w.querySelector('[data-dt="recallMoment"]');
    const a = w.querySelector('[data-dur="recallElapsed"]');
    if (m) m.disabled = state.recallMode !== 0;
    if (a) a.disabled = state.recallMode !== 1;
  }

  function buildAll() {
    buildParams();
    buildFleetPanel();
    buildResults();
    applyAcc();
    applyTabs();
    renderLegs();
    fillTimes();
  }

  function readState() {
    const w = $('flightWrapper');
    if (!w) return;

    w.querySelectorAll('[data-k]').forEach((el) => {
      const k = el.dataset.k;
      if (k === 'country') { state.country = el.value; return; }
      if (el.type === 'checkbox') { state[k] = el.checked; return; }
      if (el.type === 'radio') { if (el.checked) state[k] = num(el.value); return; }
      if (k.indexOf('drives') === 0) { state.drives[Number(k.slice(6))] = clamp(num(el.value), 0, 99); return; }
      if (/^(from|to)[012]$/.test(k)) { state[k.slice(0, -1)][Number(k.slice(-1))] = num(el.value); return; }
      if (k === 'saveTol') { state.saveTol = el.value; return; }
      if (el.tagName === 'SELECT') { state[k] = num(el.value); return; }
      if (el.classList.contains('fl-dec')) { state[k] = dec(el.value); return; }
      state[k] = num(el.value);
    });

    w.querySelectorAll('[data-c]').forEach((el) => { state.counts[Number(el.dataset.c)] = num(el.value); });

    w.querySelectorAll('[data-lf]').forEach((el) => {
      const p = el.dataset.lf.split('_');
      state.lf[Number(p[0])][Number(p[1])] = dec(el.value);
    });

    w.querySelectorAll('[data-leg]').forEach((el) => {
      const i = Number(el.dataset.leg);
      if (state.legs[i]) state.legs[i].sec = parseLeg(el.value);
    });

    w.querySelectorAll('[data-dt]').forEach((el) => { state[el.dataset.dt] = dtMs(el.value); });
    w.querySelectorAll('[data-dur]').forEach((el) => { state[el.dataset.dur] = parseLeg(el.value); });

    state.galaxies = clamp(state.galaxies || 9, 1, 1000);
    state.systems = clamp(state.systems || 499, 1, 1000);
    state.empty = clamp(state.empty || 0, 0, 999);

    ['from', 'to'].forEach((p) => {
      state[p][0] = clamp(state[p][0], 1, state.galaxies);
      state[p][1] = clamp(state[p][1], 1, state.systems);
      state[p][2] = clamp(state[p][2], 1, 16);
    });

    if (!state.legs.length) state.legs = [{ sign: 1, sec: 0 }];
  }

  let speedRowEls = null;
  let speedRowStep = 0;

  function updateSpeedTable(ms, dist, ships, speeds, cargo) {
    const body = $('flSpeedBody');
    if (!body) return;

    const step = state.cls === CLS.GENERAL ? 5 : 10;

    if (!speedRowEls || speedRowStep !== step) {
      speedRowStep = step;
      const title = esc(t('flightToTime', 'В калькулятор времени'));
      body.innerHTML = speedSteps(step).map((p) =>
        '<tr' + (p === 100 ? ' class="fl-full"' : '') + '><td>' + p + '%</td>' +
        '<td class="fl-time"></td><td class="fl-deut"></td><td></td>' +
        '<td><button type="button" class="fl-btn fl-btn--icon" data-act="take" data-sec="0" title="' + title + '">→</button></td></tr>'
      ).join('');
      speedRowEls = Array.from(body.rows).map((tr) => ({
        time: tr.cells[1],
        deut: tr.cells[2],
        cargo: tr.cells[3],
        btn: tr.cells[4].firstChild
      }));
    }

    const percents = speedSteps(step);
    const cargoText = fmt(cargo);

    for (let i = 0; i < percents.length; i++) {
      const d = flightDuration(ms.speed, dist, percents[i], ms.uni);
      const r = speedRowEls[i];
      const timeText = hms(d);
      const deutText = fmt(deutUse(ships, speeds, dist, d, ms.uni, ms.fixed));
      if (r.time.textContent !== timeText) r.time.textContent = timeText;
      if (r.deut.textContent !== deutText) r.deut.textContent = deutText;
      if (r.cargo.textContent !== cargoText) r.cargo.textContent = cargoText;
      if (r.btn.dataset.sec !== String(d)) r.btn.dataset.sec = d;
    }
  }

  function recalc() {
    readState();

    const ck = state.from.join(',') + '>' + state.to.join(',') + '>' + state.country + ':' + state.universe;
    if (ck !== lastCoordKey) {
      lastCoordKey = ck;
      emptyAuto = true;
    }

    if (occSet && emptyAuto && state.from[0] === state.to[0] && state.from[1] !== state.to[1]) {
      const e = countEmptySystems(state.from[1], state.to[1]);
      state.empty = e;
      const ei = document.querySelector('#flightWrapper [data-k="empty"]');
      if (ei && document.activeElement !== ei) ei.value = String(e);
    }

    const ships = buildShips();
    const speeds = shipSpeedsFor(ships, state.mission);

    for (let i = 0; i < SHIPS.length; i++) setText('flSp' + i, fmt(speeds[i]));

    const dist = distance(state.from, state.to);
    const auto = fleetMinSpeed(speeds);
    const min = state.speedOverride && state.manualSpeed > 0 ? state.manualSpeed : auto;
    const ms = missionSpeeds(state.mission, min);
    const cargo = cargoCapacity(ships);

    setText('flDist', fmt(dist));

    const hint = $('flHint');
    if (!Number.isFinite(ms.speed) || ms.speed <= 0) {
      const body = $('flSpeedBody');
      if (body && body.rows.length) body.innerHTML = '';
      speedRowEls = null;
      if (hint) hint.textContent = t('flightNoFleet', 'Укажите количество кораблей — без флота время полёта не рассчитывается.');
    } else {
      if (hint && hint.textContent) hint.textContent = '';
      updateSpeedTable(ms, dist, ships, speeds, cargo);
    }

    setText('flStartTitle', state.reverse ? t('flightColArrival', 'Прибытие') : t('flightDepartTime', 'Отправление'));
    setText('flEndTitle', state.reverse ? t('flightDepartTime', 'Отправление') : t('flightColArrival', 'Прибытие'));

    const total = state.legs.reduce((a, l) => a + l.sign * l.sec, 0);
    const base = state.departAt || Date.now();
    setText('flArrive', clock(base + (state.reverse ? -total : total) * 1000));

    const rs = state.recallStart || state.departAt || Date.now();
    const full = state.recallFull || 0;
    let elapsed = 0;
    let ok = false;

    if (full > 0) {
      if (state.recallMode === 0) {
        if (state.recallMoment > 0) {
          elapsed = Math.round((state.recallMoment - rs) / 1000);
          ok = elapsed >= 0 && elapsed <= full;
        }
      } else {
        elapsed = state.recallElapsed;
        ok = elapsed >= 0 && elapsed <= full;
      }
    }

    setText('flRecallOut', ok ? clock(rs + elapsed * 2000) : '?');
    saveSoon();
  }

  let recalcPending = false;
  function requestRecalc() {
    if (recalcPending) return;
    recalcPending = true;
    requestAnimationFrame(() => {
      recalcPending = false;
      recalc();
    });
  }

  function coordLabel(axis, p) {
    return axis === 0 ? p[0] + ':xxx:xx' : axis === 1 ? p[0] + ':' + p[1] + ':xx' : p.join(':');
  }

  function findSave() {
    readState();

    const ships = buildShips();
    const mission = MISSION.PEACE;
    const speeds = shipSpeedsFor(ships, mission);
    const auto = fleetMinSpeed(speeds);
    const min = state.speedOverride && state.manualSpeed > 0 ? state.manualSpeed : auto;
    const ms = missionSpeeds(mission, min);

    const start = state.saveStart || state.departAt || Date.now();
    const ret = state.saveReturn || start;
    const legs = state.saveOneWay ? 1 : 2;
    const target = Math.round(Math.ceil(Math.max(0, (ret - start) / 1000)) / legs);
    const tol = Math.round(parseTol(state.saveTol) / legs);
    const percents = speedSteps(state.cls === CLS.GENERAL ? 5 : 10);
    const out = { g: [], s: [], p: [] };

    if (Number.isFinite(ms.speed) && ms.speed > 0 && target > 0) {
      const axes = [
        { idx: 0, limit: state.galaxies, circ: state.circG, key: 'g' },
        { idx: 1, limit: state.systems, circ: state.circS, key: 's' },
        { idx: 2, limit: 16, circ: false, key: 'p' }
      ];

      axes.forEach((ax) => {
        const half = Math.floor(ax.limit / 2);

        for (let delta = 1; ; delta++) {
          if (ax.circ && delta > half) break;

          const dest = state.from.slice();
          if (state.from[ax.idx] - delta > 0) dest[ax.idx] = state.from[ax.idx] - delta;
          else if (state.from[ax.idx] + delta <= ax.limit) dest[ax.idx] = state.from[ax.idx] + delta;
          else break;

          const dist = distance(state.from, dest);

          for (let k = 0; k < percents.length; k++) {
            const p = percents[k];
            const d = flightDuration(ms.speed, dist, p, ms.uni);
            if (p === 100 && d > target + tol) break;
            if (d <= target - tol || d >= target + tol) continue;

            const cost = deutUse(ships, speeds, dist, d, ms.uni, 0);
            const list = [];
            const below = state.from[ax.idx] - delta;
            const above = state.from[ax.idx] + delta;

            if (below > 0) list.push(below);
            else if (ax.circ) list.push(below + ax.limit);

            let up = null;
            if (above <= ax.limit) up = above;
            else if (ax.circ) up = above - ax.limit;
            if (up !== null && list.indexOf(up) === -1) list.push(up);

            list.forEach((c) => {
              const point = state.from.slice();
              point[ax.idx] = c;
              out[ax.key].push({ p: p, point: point, cost: cost, back: start + d * 1000 * legs, sec: d });
            });
          }
        }

        out[ax.key].sort((a, b) => (a.p === b.p ? a.cost - b.cost : a.p - b.p));
      });
    }

    const head = '<table class="fl-table fl-save"><thead><tr>' +
      '<th>' + esc(t('flightColSpeedShort', 'Скор.')) + '</th>' +
      '<th>' + esc(t('flightCoord', 'Коорд.')) + '</th>' +
      '<th>' + esc(t('flightColDeutShort', 'Дейт.')) + '</th>' +
      '<th>' + esc(t('flightColReturn', 'Возврат')) + '</th>' +
      '</tr></thead><tbody>';

    [['g', 0], ['s', 1], ['p', 2]].forEach((g) => {
      const box = $('flSave' + g[0].toUpperCase());
      if (!box) return;
      const rows = out[g[0]].slice(0, 120);
      box.innerHTML = rows.length
        ? head + rows.map((r) =>
          '<tr><td>' + r.p + '%</td><td>' +
          '<button type="button" class="fl-link" data-act="sp" data-point="' + r.point.join(',') + '" data-sec="' + r.sec + '">' +
          coordLabel(g[1], r.point) + '</button></td>' +
          '<td class="fl-deut">' + fmt(r.cost) + '</td><td>' + clock(r.back) + '</td></tr>'
        ).join('') + '</tbody></table>'
        : '<div class="fl-hint">' + esc(t('flightNothingFound', 'Ничего не найдено')) + '</div>';
    });

    saveSoon();
  }

  const view = { x: 0, y: 0, scale: 1 };

  function applyTransform() {
    const w = $('flightWrapper');
    if (w) {
      w.style.transform = 'translate(' + Math.round(view.x) + 'px,' + Math.round(view.y) + 'px) scale(' + view.scale + ')';
    }
  }

  function saveTransform() { lsSet(TRANSFORM_KEY, JSON.stringify(view)); }

  function loadTransform() {
    try {
      const v = JSON.parse(lsGet(TRANSFORM_KEY) || 'null');
      if (v) {
        view.x = Number(v.x) || 0;
        view.y = Number(v.y) || 0;
        view.scale = clamp(Number(v.scale) || 1, 0.3, 3.5);
      }
    } catch (e) {}
  }

  function zoom(f) {
    const next = clamp(view.scale * f, 0.3, 3.5);
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    view.x = cx - (cx - view.x) * (next / view.scale);
    view.y = cy - (cy - view.y) * (next / view.scale);
    view.scale = next;
    applyTransform();
    saveTransform();
  }

  function bindDrag() {
    const h = $('dragHandleFlight');
    if (!h || h.dataset.bound) return;
    h.dataset.bound = '1';

    let drag = null;

    h.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
      h.style.cursor = 'grabbing';
      try { h.setPointerCapture(e.pointerId); } catch (err) {}
    });

    document.addEventListener('pointermove', (e) => {
      if (!drag) return;
      view.x = drag.vx + (e.clientX - drag.x);
      view.y = drag.vy + (e.clientY - drag.y);
      applyTransform();
    });

    const stop = () => {
      if (drag) {
        drag = null;
        h.style.cursor = 'grab';
        saveTransform();
      }
    };

    document.addEventListener('pointerup', stop);
    document.addEventListener('pointercancel', stop);
  }

  function isVisible() {
    const w = $('flightWrapper');
    return !!w && w.style.display !== 'none';
  }

  function syncView(v) {
    const w = $('flightWrapper');
    if (!w) return;
    const cur = v || lsGet(VIEW_KEY) || 'costs';
    w.style.display = cur === 'flight' ? 'block' : 'none';
    if (cur === 'flight') {
      applyTransform();
      recalc();
    }
  }

  function syncNavLabel() {
    const b = document.querySelector('.nav-btn[data-view="flight"]');
    if (b) b.textContent = t('flightNav', 'Время полёта');
  }

  function resetFlight() {
    state = clone(DEF);
    state.departAt = Date.now();
    state.saveStart = state.departAt;
    state.saveReturn = state.departAt + 3600000;

    lsDel(STORE);
    lsDel(TRANSFORM_KEY);

    view.x = 0;
    view.y = 0;
    view.scale = 1;
    emptyAuto = true;
    lastCoordKey = '';
    occSet = null;
    occKey = '';
    occReq++;
    occBusy = false;

    loadServerList();
    const u = universes.find((x) => x.language === state.country && x.number === Number(state.universe)) || universes[0] || null;
    if (u) {
      state.country = u.language;
      state.universe = u.number;
    }

    buildAll();
    applyTransform();
    if (u) applyUniverse(u);
    else recalc();
    saveSoon();
  }

  function bind() {
    const w = $('flightWrapper');
    if (!w || w.dataset.bound) return;
    w.dataset.bound = '1';

    w.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.k === 'empty') emptyAuto = false;

      if (el.matches('[data-leg],[data-dur]') || el.dataset.k === 'saveTol') {
        el.value = el.value.replace(/[^0-9: ]/g, '').slice(0, 12);
      } else if (el.matches('.fl-dec,[data-lf]')) {
        el.value = el.value.replace(',', '.').replace(/[^0-9.]/g, '').slice(0, 8);
      } else if (el.matches('input[type="text"]')) {
        el.value = el.value.replace(/[^0-9]/g, '').slice(0, 12);
      }

      requestRecalc();
    });

    w.addEventListener('change', (e) => {
      if (e.target.id === 'flOccFile') {
        const file = e.target.files && e.target.files[0];
        if (file) importOccFile(file);
        e.target.value = '';
        return;
      }

      const k = e.target.dataset ? e.target.dataset.k : '';

      if (k === 'country') {
        state.country = e.target.value;
        rebuildUniverseSelect();
        const prev = Number(state.universe);
        const u = universes.find((x) => x.number === prev) || universes[0] || null;
        state.universe = u ? u.number : 0;
        const sel = w.querySelector('select[data-k="universe"]');
        if (sel) sel.value = String(state.universe);
        occReq++;
        occSet = null;
        occKey = '';
        occBusy = false;
        if (u) {
          applyUniverse(u);
          maybeRefreshSd(u);
        } else {
          uniMsg(t('flightNoUniverses', 'Нет вселенных — нажмите, чтобы обновить'), 'fl-msg--err', true);
          recalc();
        }
        return;
      }

      if (k === 'universe') {
        state.universe = num(e.target.value);
        const u = currentUniverse();
        occReq++;
        occSet = null;
        occKey = '';
        occBusy = false;
        if (u) {
          applyUniverse(u);
          maybeRefreshSd(u);
        } else {
          uniMsg('');
          recalc();
        }
        return;
      }

      if (e.target.matches('select,input[type="radio"],input[type="checkbox"],input[type="datetime-local"]')) {
        recalc();
        applyTabs();
      }
    });

    w.addEventListener('focusout', (e) => {
      if (e.target.matches('[data-c]')) {
        const n = num(e.target.value);
        e.target.value = n > 0 ? fmt(n) : '';
      }
    });

    w.addEventListener('click', (e) => {
      const acc = e.target.closest('[data-acc]');
      if (acc) {
        const k = acc.dataset.acc;
        state.acc[k] = !state.acc[k];
        applyAcc();
        saveSoon();
        return;
      }

      const pt = e.target.closest('[data-ptab]');
      if (pt) { state.ptab = pt.dataset.ptab; applyTabs(); saveSoon(); return; }

      const rt = e.target.closest('[data-rtab]');
      if (rt) { state.rtab = rt.dataset.rtab; applyTabs(); saveSoon(); return; }

      const tt = e.target.closest('[data-ttab]');
      if (tt) { state.ttab = tt.dataset.ttab; applyTabs(); saveSoon(); return; }

      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      readState();

      if (act === 'clear') {
        state.counts = SHIPS.map(() => 0);
        buildFleetPanel();
        applyAcc();
        recalc();
      } else if (act === 'now') {
        state.departAt = Date.now();
        fillTimes();
        recalc();
      } else if (act === 'zero') {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        state.departAt = d.getTime();
        fillTimes();
        recalc();
      } else if (act === 'reverse') {
        state.reverse = !state.reverse;
        recalc();
      } else if (act === 'leg-add') {
        state.legs.push({ sign: state.reverse ? -1 : 1, sec: 0 });
        renderLegs();
        recalc();
      } else if (act === 'leg-del') {
        state.legs.splice(Number(btn.dataset.i), 1);
        if (!state.legs.length) state.legs = [{ sign: 1, sec: 0 }];
        renderLegs();
        recalc();
      } else if (act === 'leg-sign') {
        const l = state.legs[Number(btn.dataset.i)];
        if (l) l.sign = -l.sign;
        renderLegs();
        recalc();
      } else if (act === 'take') {
        state.legs = [{ sign: state.reverse ? -1 : 1, sec: Number(btn.dataset.sec) || 0 }];
        state.rtab = 'time';
        state.ttab = 'normal';
        applyTabs();
        renderLegs();
        recalc();
      } else if (act === 'recall-now') {
        state.recallStart = Date.now();
        fillTimes();
        recalc();
      } else if (act === 'save-now') {
        state.saveStart = Date.now();
        fillTimes();
        recalc();
      } else if (act === 'find') {
        findSave();
      } else if (act === 'sp') {
        state.to = String(btn.dataset.point).split(',').map(Number);
        state.legs = [{ sign: 1, sec: Number(btn.dataset.sec) || 0 }];
        state.departAt = state.saveStart || state.departAt || Date.now();
        state.rtab = 'time';
        state.ttab = 'normal';
        buildAll();
        recalc();
      } else if (act === 'occ-file') {
        const f = $('flOccFile');
        if (f) f.click();
      } else if (act === 'occ-open') {
        const n = Number(state.universe);
        if (n) window.open(universeUrl(state.country, n), '_blank', 'noopener');
      }
    });

    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.addEventListener('click', () => setTimeout(() => syncView(b.dataset.view), 0));
    });

    const tw = $('tableWrapper');
    if (tw && window.MutationObserver) {
      new MutationObserver(() => syncView()).observe(tw, { attributes: true, attributeFilter: ['style'] });
    }

    const lm = $('langDropdownMenu');
    if (lm) {
      lm.addEventListener('click', () => setTimeout(() => {
        readState();
        buildAll();
        recalc();
        syncNavLabel();
      }, 0));
    }

    document.addEventListener('click', (e) => {
      if (!isVisible()) return;
      const b = e.target.closest && e.target.closest('#globalZoomIn,#globalZoomOut,#globalZoomReset');
      if (!b) return;
      e.stopPropagation();
      if (b.id === 'globalZoomIn') zoom(1.15);
      else if (b.id === 'globalZoomOut') zoom(1 / 1.15);
      else {
        view.x = 0;
        view.y = 0;
        view.scale = 1;
        applyTransform();
        saveTransform();
      }
    }, true);

    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('#settingsReset,#globalZoomReset');
      if (!b) return;
      if (b.id === 'globalZoomReset' && isVisible()) return;
      setTimeout(resetFlight, 0);
    }, true);
  }

  function injectStyle() {
    if (document.getElementById('flMapStyle')) return;
    const st = document.createElement('style');
    st.id = 'flMapStyle';
    st.textContent =
      '#flUniMsg{white-space:normal;max-width:560px;line-height:1.3;cursor:pointer;}' +
      '.fl-msg--busy{color:var(--crystal-bright);}' +
      '.fl-msg--warn{color:var(--metal-bright);}' +
      '#flUniMsg.fl-msg--warn,#flUniMsg.fl-msg--err{text-decoration:underline dotted;}' +
      '.fl-map-btns{display:inline-flex;gap:4px;flex:none;}' +
      '.fl-r-icon,.fl-f-icon{width:18px;height:18px;border-radius:3px;vertical-align:-4px;flex:none;}' +
      '.fl-help{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;' +
      'border:1px solid var(--border-input);color:var(--text-secondary);font-size:9px;font-weight:700;cursor:help;flex:none;vertical-align:-2px;}' +
      '.fl-lf{width:auto;table-layout:auto;margin:0 auto;}' +
      '.fl-lf th,.fl-lf td{height:24px;}' +
      '.fl-lf .fl-name{width:auto;min-width:180px;color:var(--crystal-bright);font-weight:600;}' +
      '.fl-lf th:not(.fl-name),.fl-lf td:not(.fl-name){width:150px;}' +
      '.fl-lf-in{width:70px;}';
    document.head.appendChild(st);
  }

  function init() {
    const w = $('flightWrapper');
    if (!w || w.dataset.built) return;
    w.dataset.built = '1';

    injectStyle();

    if (!state.departAt) state.departAt = Date.now();
    if (!state.saveStart) state.saveStart = state.departAt;
    if (!state.saveReturn) state.saveReturn = state.departAt + 3600000;

    loadServerList();
    if (!universes.some((u) => u.number === Number(state.universe))) {
      state.universe = universes.length ? universes[0].number : 0;
    }

    buildAll();
    bind();
    loadTransform();
    bindDrag();

    const u = currentUniverse();
    if (u) applyUniverse(u);
    else recalc();

    syncView();
    syncNavLabel();
    refreshData(false);

    window.initFlightUI = () => syncView('flight');
    window.updateFlightLang = () => {
      readState();
      buildAll();
      recalc();
      syncNavLabel();
    };
    window.resetFlightUI = resetFlight;
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();