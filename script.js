(function () {
'use strict';
const CONFIG = {
TM_PER_BOX: 42000,
TM_PACKS: [{ tm: 12500000, price: 900, currency: 'TRY' }],
METAL_EQ_CRYSTAL: 1.5,
METAL_EQ_DEUT: 3,
CURRENCY_RATES: { BYN: 1, RUB: 23.5, USD: 0.31, EUR: 0.28, TRY: 16.01 },
MAX_LEVEL_SPAN: 99,
MAX_LEVEL: 99,
TM_PER_LEVEL_FACTOR: 2
};
const CURRENCY_SYMBOLS = { BYN: 'Br', RUB: '₽', USD: '$', EUR: '€', TRY: '₺' };
const KEYS = {
LANG: 'og_calc_lang_v2',
TRANSFORM: 'og_calc_transform_v2',
INPUTS_BUILD: 'og_calc_inputs_build_v2',
INPUTS_RESEARCH: 'og_calc_inputs_research_v2',
INPUTS_MOON_BUILD: 'og_calc_inputs_moon_build_v2',
INPUTS_ORION_BUILD: 'og_calc_inputs_orion_build_v1',
SUBROWS_BUILD: 'og_calc_subrows_build_v1',
SUBROWS_MOON: 'og_calc_subrows_moon_v1',
SUBROWS_ORION: 'og_calc_subrows_orion_v1',
SUBROWS_LF_BUILD: 'og_calc_subrows_lf_build_v1',
SUBROWS_LF_RESEARCH: 'og_calc_subrows_lf_research_v1',
LF_INPUTS_BUILD: 'og_calc_lf_inputs_build_v1',
LF_INPUTS_RESEARCH: 'og_calc_lf_inputs_research_v1',
LF_RACE: 'og_calc_lf_race_v1',
LF_TOTALS: 'og_calc_lf_totals_v1',
TM: 'og_calc_tm_v2',
BOXES: 'og_calc_boxes_v2',
SHIP_QTY: 'og_calc_ship_qty_v2',
DEFENSE_QTY: 'og_calc_defense_qty_v1',
ACTIVE_TAB: 'og_calc_active_tab_v2',
SUM_ALL_TABS: 'og_calc_sum_all_tabs',
CURRENCY: 'og_calc_currency_v1',
BASE_CURRENCY: 'og_calc_base_currency_v1',
RESEARCH_DISCOUNTS: 'og_calc_research_discounts_v1',
TRANSPORT_CAPACITY: 'og_calc_transport_capacity_v1',
THEME: 'og_calc_theme_v1'
};
const SETTINGS_KEY = 'og_calc_settings_v1';
const LEGACY_PERF_KEY = 'og_calc_perf_mode_v1';
const IMG = { root: 'images/', buildings: 'images/buildings/', orion: 'images/Orion/', research: 'images/research/', ships: 'images/ships/', defense: 'images/defense/' };
const LANGUAGES = { en: 'English', ru: 'Русский', de: 'Deutsch', pl: 'Polski', es: 'Español', fr: 'Français', it: 'Italiano', nl: 'Nederlands', sk: 'Slovenčina', tr: 'Türkçe', pt: 'Português', bs: 'Bosanski' };
const THEMES = [
{ video: null, image: 'images/background6.jpg' },
{ video: null, image: 'images/background.jpg' },
{ video: 'images/background2.webm', image: 'images/background2.jpg' },
{ video: 'images/background3.webm', image: 'images/background3.jpg' },
{ video: 'images/background4.webm', image: 'images/background4.jpg' },
{ video: 'images/background.mp4', image: 'images/background.jpg' }
];
const THEME_NAMES = ['Nebula ⚡', 'Classic ⚡', 'Nebula', 'Aurora', 'Horizon', 'Classic'];
const THEME_IMAGE_FALLBACK = 'images/background.jpg';
const themeImageResolved = THEMES.map(() => THEME_IMAGE_FALLBACK);
const clampTheme = (v) => (Number.isFinite(v) && v >= 0 && v < THEMES.length ? v : 0);
const THEME_ORDER_KEY = 'og_calc_theme_order_v2';
function migrateThemeOrder() {
if (safeGet(THEME_ORDER_KEY, null) !== null) return;
const raw = safeGet(KEYS.THEME, null);
if (raw !== null) {
const old = parseInt(raw, 10);
const map = [2, 3, 4, 5, 0, 1];
if (Number.isFinite(old) && map[old] !== undefined) safeSet(KEYS.THEME, String(map[old]));
}
safeSet(THEME_ORDER_KEY, '1');
}
const BUILDINGS = [
{ id: 1, img: 'metal_mine.png', base: { m: 60, c: 15, d: 0 }, factor: 1.5 },
{ id: 2, img: 'crystal_mine.png', base: { m: 48, c: 24, d: 0 }, factor: 1.6 },
{ id: 3, img: 'deuterium_synth.png', base: { m: 225, c: 75, d: 0 }, factor: 1.5 },
{ id: 4, img: 'solar_plant.png', base: { m: 75, c: 30, d: 0 }, factor: 1.5 },
{ id: 5, img: 'fusion_plant.png', base: { m: 900, c: 360, d: 180 }, factor: 1.8 },
{ id: 6, img: 'robot_factory.png', base: { m: 400, c: 120, d: 200 }, factor: 2.0 },
{ id: 7, img: 'nanite_factory.png', base: { m: 1000000, c: 500000, d: 100000 }, factor: 2.0 },
{ id: 8, img: 'shipyard.png', base: { m: 400, c: 200, d: 100 }, factor: 2.0 },
{ id: 9, img: 'metal_storage.png', base: { m: 1000, c: 0, d: 0 }, factor: 2.0 },
{ id: 10, img: 'crystal_storage.png', base: { m: 1000, c: 500, d: 0 }, factor: 2.0 },
{ id: 11, img: 'deuterium_tank.png', base: { m: 1000, c: 1000, d: 0 }, factor: 2.0 },
{ id: 17, img: 'anomaly_scanner.png', base: { m: 90, c: 45, d: 15 }, factor: 1.5 },
{ id: 12, img: 'research_lab.png', base: { m: 200, c: 400, d: 200 }, factor: 2.0 },
{ id: 13, img: 'terraformer.png', base: { m: 0, c: 50000, d: 100000 }, factor: 2.0 },
{ id: 14, img: 'alliance_depot.png', base: { m: 20000, c: 40000, d: 0 }, factor: 2.0 },
{ id: 15, img: 'dock.png', base: { m: 200, c: 0, d: 50 }, factor: 5.0 },
{ id: 16, img: 'missile_silo.png', base: { m: 20000, c: 20000, d: 1000 }, factor: 2.0 }
];
const BUILDING_ORDER = [0, 1, 2, 3, 4, 8, 9, 10, 11, 5, 7, 12, 6, 13, 14, 15, 16];
const MRC_BUILDING_IDS = new Set([1, 2, 3, 4, 12]);
const MOON_BUILDINGS = [
{ id: 44, name: 'Фабрика роботов', img: 'robot_factory.png', base: { m: 400, c: 120, d: 200 }, factor: 2.0 },
{ id: 45, name: 'Верфь', img: 'shipyard.png', base: { m: 400, c: 200, d: 100 }, factor: 2.0 },
{ id: 41, name: 'Лунная база', img: 'lunar_base.png', base: { m: 20000, c: 40000, d: 20000 }, factor: 2.0 },
{ id: 42, name: 'Сенсорная фаланга', img: 'sensor_phalanx.png', base: { m: 20000, c: 40000, d: 20000 }, factor: 2.0 },
{ id: 43, name: 'Ворота', img: 'jump_gate.png', base: { m: 2000000, c: 4000000, d: 2000000 }, factor: 2.0 }
];
const ORION_BUILDINGS = [
{ id: 46, name: 'Межгалактический центр оздоровления', img: 'intergalactic_recovery_centre.png', base: { m: 75000, c: 52500, d: 22500 }, factor: 1.5 },
{ id: 47, name: 'Лаборатория электролиза лития', img: 'lithium_electrolysis_lab.png', base: { m: 52500, c: 37500, d: 37500 }, factor: 1.5 },
{ id: 48, name: 'Переработчик металла', img: 'metal_recycling_unit.png', base: { m: 112500, c: 37500, d: 18000 }, factor: 1.5 },
{ id: 49, name: 'Станция доводки кристалла', img: 'crystal_finishing_station.png', base: { m: 37500, c: 67500, d: 27000 }, factor: 1.5 },
{ id: 50, name: 'Центр анализа аномалий', img: 'anomaly_analysis_centre.png', base: { m: 67500, c: 37500, d: 22500 }, factor: 1.5 },
{ id: 51, name: 'Дейтериевые цистерны высокого давления', img: 'high_pressure_deuterium_tanks.png', base: { m: 30000, c: 37500, d: 45000 }, factor: 1.5 },
{ id: 52, name: 'Конвертор катализаторов', img: 'catalytic_converter.png', base: { m: 127500, c: 112500, d: 52500 }, factor: 1.5 }
];
const RESEARCH = [
{ img: 'spy.png', base: { m: 200, c: 1000, d: 200 }, factor: 2.0 },
{ img: 'computer.png', base: { m: 0, c: 400, d: 600 }, factor: 2.0 },
{ img: 'weapons.png', base: { m: 800, c: 200, d: 0 }, factor: 2.0 },
{ img: 'shield.png', base: { m: 200, c: 600, d: 0 }, factor: 2.0 },
{ img: 'armor.png', base: { m: 1000, c: 0, d: 0 }, factor: 2.0 },
{ img: 'energy.png', base: { m: 0, c: 800, d: 400 }, factor: 2.0 },
{ img: 'hyperspace.png', base: { m: 0, c: 4000, d: 2000 }, factor: 2.0 },
{ img: 'combustion.png', base: { m: 400, c: 0, d: 600 }, factor: 2.0 },
{ img: 'impulse.png', base: { m: 2000, c: 4000, d: 600 }, factor: 2.0 },
{ img: 'hyperdrive.png', base: { m: 10000, c: 20000, d: 6000 }, factor: 2.0 },
{ img: 'laser.png', base: { m: 200, c: 100, d: 0 }, factor: 2.0 },
{ img: 'ion.png', base: { m: 1000, c: 300, d: 100 }, factor: 2.0 },
{ img: 'plasma.png', base: { m: 2000, c: 4000, d: 1000 }, factor: 2.0 },
{ img: 'irn.png', base: { m: 240000, c: 400000, d: 160000 }, factor: 2.0 },
{ img: 'astro.png', base: { m: 4000, c: 8000, d: 4000 }, factor: 1.75 },
{ img: 'graviton.png', base: { m: 0, c: 0, d: 0 }, factor: 3.0 }
];
const SHIPS = [
{ id: 'small_cargo', metal: 2000, crystal: 2000, deut: 0, img: 'maly_transport.png' },
{ id: 'large_cargo', metal: 6000, crystal: 6000, deut: 0, img: 'bolshoy_transport.png' },
{ id: 'light_fighter', metal: 3000, crystal: 1000, deut: 0, img: 'legkiy_istrebitel.png' },
{ id: 'heavy_fighter', metal: 6000, crystal: 4000, deut: 0, img: 'tyazhely_istrebitel.png' },
{ id: 'cruiser', metal: 20000, crystal: 7000, deut: 2000, img: 'kreiser.png' },
{ id: 'battleship', metal: 45000, crystal: 15000, deut: 0, img: 'linkor.png' },
{ id: 'recycler', metal: 10000, crystal: 6000, deut: 2000, img: 'recycler.png' },
{ id: 'bomber', metal: 50000, crystal: 25000, deut: 15000, img: 'bombardirovshik.png' },
{ id: 'destroyer', metal: 60000, crystal: 50000, deut: 15000, img: 'unichtozhitel.png' },
{ id: 'battlecruiser', metal: 30000, crystal: 40000, deut: 15000, img: 'battlecruiser.png' },
{ id: 'death_star', metal: 5000000, crystal: 4000000, deut: 1000000, img: 'death_star.png' },
{ id: 'reaper', metal: 85000, crystal: 55000, deut: 20000, img: 'reaper.png' },
{ id: 'pathfinder', metal: 8000, crystal: 15000, deut: 8000, img: 'pathfinder.png' },
{ id: 'colony_ship', metal: 10000, crystal: 20000, deut: 10000, img: 'colony_ship.png' },
{ id: 'esp_probe', metal: 0, crystal: 1000, deut: 0, img: 'espionage_probe.png' }
];
const SHIP_MAP = Object.fromEntries(SHIPS.map((s) => [s.id, s]));
const DEFENSE = [
{ id: 'rocket_launcher', metal: 2000, crystal: 0, deut: 0, img: 'Rocket launcher.png' },
{ id: 'light_laser', metal: 1500, crystal: 500, deut: 0, img: 'Light laser.png' },
{ id: 'heavy_laser', metal: 6000, crystal: 2000, deut: 0, img: 'Heavy laser.png' },
{ id: 'gauss_cannon', metal: 20000, crystal: 15000, deut: 2000, img: 'Gauss cannon.png' },
{ id: 'ion_cannon', metal: 5000, crystal: 3000, deut: 0, img: 'Ion cannon.png' },
{ id: 'plasma_turret', metal: 50000, crystal: 50000, deut: 30000, img: 'Plasma turret.png' },
{ id: 'small_shield', metal: 10000, crystal: 10000, deut: 0, img: 'Small shield dome.png' },
{ id: 'large_shield', metal: 50000, crystal: 50000, deut: 0, img: 'Large shield dome.png' },
{ id: 'abm', metal: 8000, crystal: 0, deut: 2000, img: 'Anti-ballistic missile.png' },
{ id: 'ipm', metal: 12500, crystal: 2500, deut: 10000, img: 'Interplanetary missile.png' }
];
const DEFENSE_MAP = Object.fromEntries(DEFENSE.map((d) => [d.id, d]));
const TRANSPORT_DEFAULTS = { small_cargo: 5000, large_cargo: 25000 };
const LF_TECH_COSTS = {
1001: [7, 2, 0, 0, 40, 1.2, 1.2, 0, 0, 1.21], 1002: [5, 2, 0, 8, 40, 1.23, 1.23, 0, 1.02, 1.25],
1003: [20000, 25000, 10000, 10, 16000, 1.3, 1.3, 1.3, 1.08, 1.25], 1004: [5000, 3200, 1500, 15, 16000, 1.7, 1.7, 1.7, 1.25, 1.6],
1005: [50000, 40000, 50000, 30, 64000, 1.7, 1.7, 1.7, 1.25, 1.7], 1006: [9000, 6000, 3000, 40, 2000, 1.5, 1.5, 1.5, 1.1, 1.3],
1007: [25000, 13000, 7000, 0, 12000, 1.09, 1.09, 1.09, 0, 1.17], 1008: [50000, 25000, 15000, 80, 28000, 1.5, 1.5, 1.5, 1.1, 1.2],
1009: [75000, 20000, 25000, 50, 40000, 1.09, 1.09, 1.09, 1.02, 1.2], 1010: [150000, 30000, 15000, 60, 52000, 1.12, 1.12, 1.12, 1.03, 1.2],
1011: [80000, 35000, 60000, 90, 90000, 1.5, 1.5, 1.5, 1.05, 1.3], 1012: [250000, 125000, 125000, 100, 95000, 1.15, 1.15, 1.15, 1.02, 1.2],
1101: [5000, 2500, 500, 0, 1000, 1.3, 1.3, 1.3, 0, 1.2], 1102: [7000, 10000, 5000, 0, 2000, 1.5, 1.5, 1.5, 0, 1.3],
1103: [15000, 10000, 5000, 0, 2500, 1.3, 1.3, 1.3, 0, 1.3], 1104: [20000, 15000, 7500, 0, 3500, 1.3, 1.3, 1.3, 0, 1.3],
1105: [25000, 20000, 10000, 0, 4140, 1.3, 1.3, 1.3, 0, 1.2], 1106: [35000, 25000, 15000, 0, 5000, 1.5, 1.5, 1.5, 0, 1.3],
1107: [70000, 40000, 20000, 0, 8000, 1.3, 1.3, 1.3, 0, 1.3], 1108: [80000, 50000, 20000, 0, 6000, 1.5, 1.5, 1.5, 0, 1.3],
1109: [320000, 240000, 100000, 0, 6500, 1.5, 1.5, 1.5, 0, 1.4], 1110: [320000, 240000, 100000, 0, 7000, 1.5, 1.5, 1.5, 0, 1.4],
1111: [120000, 30000, 25000, 0, 7500, 1.5, 1.5, 1.5, 0, 1.3], 1112: [100000, 40000, 30000, 0, 10000, 1.3, 1.3, 1.3, 0, 1.3],
1113: [200000, 100000, 100000, 0, 8500, 1.3, 1.3, 1.3, 0, 1.3], 1114: [160000, 120000, 50000, 0, 9000, 1.5, 1.5, 1.5, 0, 1.4],
1115: [160000, 120000, 50000, 0, 9500, 1.5, 1.5, 1.5, 0, 1.4], 1116: [320000, 240000, 100000, 0, 10000, 1.5, 1.5, 1.5, 0, 1.4],
1117: [300000, 180000, 120000, 0, 11000, 1.5, 1.5, 1.5, 0, 1.3], 1118: [500000, 300000, 200000, 0, 13000, 1.2, 1.2, 1.2, 0, 1.3],
2001: [9, 3, 0, 0, 40, 1.2, 1.2, 0, 0, 1.21], 2002: [7, 2, 0, 10, 40, 1.2, 1.2, 0, 1.03, 1.21],
2003: [40000, 10000, 15000, 15, 16000, 1.3, 1.3, 1.3, 1.1, 1.25], 2004: [5000, 3800, 1000, 20, 16000, 1.7, 1.7, 1.7, 1.35, 1.6],
2005: [50000, 40000, 50000, 60, 64000, 1.65, 1.65, 1.65, 1.3, 1.7], 2006: [10000, 8000, 1000, 40, 2000, 1.4, 1.4, 1.4, 1.1, 1.3],
2007: [20000, 15000, 10000, 0, 16000, 1.2, 1.2, 1.2, 0, 1.25], 2008: [50000, 35000, 15000, 80, 40000, 1.5, 1.5, 1.5, 1.3, 1.4],
2009: [85000, 44000, 25000, 90, 40000, 1.4, 1.4, 1.4, 1.1, 1.2], 2010: [120000, 50000, 20000, 90, 52000, 1.4, 1.4, 1.4, 1.1, 1.2],
2011: [250000, 150000, 100000, 120, 90000, 1.8, 1.8, 1.8, 1.3, 1.3], 2012: [250000, 125000, 125000, 100, 95000, 1.5, 1.5, 1.5, 1.1, 1.3],
2101: [10000, 6000, 1000, 0, 1000, 1.5, 1.5, 1.5, 0, 1.3], 2102: [7500, 12500, 5000, 0, 2000, 1.5, 1.5, 1.5, 0, 1.3],
2103: [15000, 10000, 5000, 0, 2500, 1.5, 1.5, 1.5, 0, 1.3], 2104: [20000, 15000, 7500, 0, 3500, 1.3, 1.3, 1.3, 0, 1.4],
2105: [25000, 20000, 10000, 0, 4500, 1.5, 1.5, 1.5, 0, 1.3], 2106: [50000, 50000, 20000, 0, 5000, 1.5, 1.5, 1.5, 0, 1.3],
2107: [70000, 40000, 20000, 0, 5500, 1.5, 1.5, 1.5, 0, 1.3], 2108: [160000, 120000, 50000, 0, 6000, 1.5, 1.5, 1.5, 0, 1.4],
2109: [75000, 55000, 25000, 0, 6500, 1.5, 1.5, 1.5, 0, 1.3], 2110: [85000, 40000, 35000, 0, 7000, 1.5, 1.5, 1.5, 0, 1.3],
2111: [120000, 30000, 25000, 0, 7500, 1.5, 1.5, 1.5, 0, 1.3], 2112: [100000, 40000, 30000, 0, 8000, 1.5, 1.5, 1.5, 0, 1.3],
2113: [200000, 100000, 100000, 0, 8500, 1.2, 1.2, 1.2, 0, 1.3], 2114: [220000, 110000, 110000, 0, 9000, 1.3, 1.3, 1.3, 0, 1.3],
2115: [240000, 120000, 120000, 0, 9500, 1.3, 1.3, 1.3, 0, 1.3], 2116: [250000, 250000, 250000, 0, 10000, 1.4, 1.4, 1.4, 0, 1.4],
2117: [500000, 300000, 200000, 0, 13000, 1.5, 1.5, 1.5, 0, 1.3], 2118: [300000, 180000, 120000, 0, 11000, 1.7, 1.7, 1.7, 0, 1.4],
3001: [6, 2, 0, 0, 40, 1.21, 1.21, 0, 0, 1.22], 3002: [5, 2, 0, 8, 48, 1.18, 1.18, 0, 1.02, 1.2],
3003: [30000, 20000, 10000, 13, 16000, 1.3, 1.3, 1.3, 1.08, 1.25], 3004: [5000, 3800, 1000, 10, 16000, 1.8, 1.8, 1.8, 1.2, 1.6],
3005: [50000, 40000, 50000, 40, 64000, 1.8, 1.8, 1.8, 1.2, 1.7], 3006: [7500, 7000, 1000, 0, 2000, 1.3, 1.3, 1.3, 0, 1.3],
3007: [35000, 15000, 10000, 40, 16000, 1.5, 1.5, 1.5, 1.05, 1.4], 3008: [50000, 20000, 30000, 40, 12000, 1.07, 1.07, 1.07, 1.01, 1.17],
3009: [100000, 10000, 3000, 80, 40000, 1.14, 1.14, 1.14, 1.04, 1.3], 3010: [100000, 40000, 20000, 60, 52000, 1.5, 1.5, 1.5, 1.1, 1.2],
3011: [55000, 50000, 30000, 70, 50000, 1.5, 1.5, 1.5, 1.05, 1.3], 3012: [250000, 125000, 125000, 100, 95000, 1.4, 1.4, 1.4, 1.05, 1.4],
3101: [10000, 6000, 1000, 0, 1000, 1.5, 1.5, 1.5, 0, 1.3], 3102: [7500, 12500, 5000, 0, 2000, 1.3, 1.3, 1.3, 0, 1.3],
3103: [15000, 10000, 5000, 0, 2500, 1.5, 1.5, 1.5, 0, 1.4], 3104: [20000, 15000, 7500, 0, 3500, 1.3, 1.3, 1.3, 0, 1.3],
3105: [160000, 120000, 50000, 0, 4500, 1.5, 1.5, 1.5, 0, 1.4], 3106: [50000, 50000, 20000, 0, 5000, 1.5, 1.5, 1.5, 0, 1.3],
3107: [70000, 40000, 20000, 0, 5500, 1.3, 1.3, 1.3, 0, 1.3], 3108: [160000, 120000, 50000, 0, 6000, 1.5, 1.5, 1.5, 0, 1.4],
3109: [160000, 120000, 50000, 0, 6500, 1.5, 1.5, 1.5, 0, 1.4], 3110: [85000, 40000, 35000, 0, 7000, 1.2, 1.2, 1.2, 0, 1.3],
3111: [120000, 30000, 25000, 0, 7500, 1.3, 1.3, 1.3, 0, 1.3], 3112: [160000, 120000, 50000, 0, 8000, 1.5, 1.5, 1.5, 0, 1.4],
3113: [200000, 100000, 100000, 0, 8500, 1.5, 1.5, 1.5, 0, 1.3], 3114: [160000, 120000, 50000, 0, 9000, 1.5, 1.5, 1.5, 0, 1.4],
3115: [320000, 240000, 100000, 0, 9500, 1.5, 1.5, 1.5, 0, 1.4], 3116: [320000, 240000, 100000, 0, 10000, 1.5, 1.5, 1.5, 0, 1.4],
3117: [500000, 300000, 200000, 0, 13000, 1.5, 1.5, 1.5, 0, 1.3], 3118: [300000, 180000, 120000, 0, 11000, 1.7, 1.7, 1.7, 0, 1.4],
4001: [4, 3, 0, 0, 40, 1.21, 1.21, 0, 0, 1.22], 4002: [6, 3, 0, 9, 40, 1.2, 1.2, 0, 1.02, 1.22],
4003: [20000, 15000, 15000, 10, 16000, 1.3, 1.3, 1.3, 1.08, 1.25], 4004: [7500, 5000, 800, 15, 16000, 1.8, 1.8, 1.8, 1.3, 1.7],
4005: [60000, 30000, 50000, 30, 64000, 1.8, 1.8, 1.8, 1.3, 1.8], 4006: [8500, 5000, 3000, 0, 2000, 1.25, 1.25, 1.25, 0, 1.35],
4007: [15000, 15000, 5000, 0, 12000, 1.2, 1.2, 1.2, 0, 1.2], 4008: [75000, 25000, 30000, 30, 16000, 1.05, 1.05, 1.05, 1.03, 1.18],
4009: [87500, 25000, 30000, 40, 40000, 1.2, 1.2, 1.2, 1.02, 1.2], 4010: [150000, 30000, 30000, 140, 52000, 1.4, 1.4, 1.4, 1.05, 1.8],
4011: [75000, 50000, 55000, 90, 90000, 1.2, 1.2, 1.2, 1.04, 1.3], 4012: [500000, 250000, 250000, 100, 95000, 1.4, 1.4, 1.4, 1.05, 1.3],
4101: [10000, 6000, 1000, 0, 1000, 1.5, 1.5, 1.5, 0, 1.4], 4102: [7500, 12500, 5000, 0, 2000, 1.5, 1.5, 1.5, 0, 1.3],
4103: [15000, 10000, 5000, 0, 2500, 1.5, 1.5, 1.5, 0, 1.4], 4104: [20000, 15000, 7500, 0, 3500, 1.5, 1.5, 1.5, 0, 1.4],
4105: [25000, 20000, 10000, 0, 4500, 1.5, 1.5, 1.5, 0, 1.4], 4106: [50000, 50000, 20000, 0, 5000, 1.3, 1.3, 1.3, 0, 1.4],
4107: [70000, 40000, 20000, 0, 5500, 1.5, 1.5, 1.5, 0, 1.3], 4108: [80000, 50000, 20000, 0, 6000, 1.2, 1.2, 1.2, 0, 1.2],
4109: [320000, 240000, 100000, 0, 6500, 1.5, 1.5, 1.5, 0, 1.4], 4110: [85000, 40000, 35000, 0, 7000, 1.2, 1.2, 1.2, 0, 1.2],
4111: [120000, 30000, 25000, 0, 7500, 1.5, 1.5, 1.5, 0, 1.4], 4112: [100000, 40000, 30000, 0, 8000, 1.5, 1.5, 1.5, 0, 1.3],
4113: [200000, 100000, 100000, 0, 8500, 1.5, 1.5, 1.5, 0, 1.3], 4114: [160000, 120000, 50000, 0, 9000, 1.5, 1.5, 1.5, 0, 1.4],
4115: [240000, 120000, 120000, 0, 9500, 1.5, 1.5, 1.5, 0, 1.4], 4116: [320000, 240000, 100000, 0, 10000, 1.5, 1.5, 1.5, 0, 1.4],
4117: [500000, 300000, 200000, 0, 13000, 1.5, 1.5, 1.5, 0, 1.3], 4118: [300000, 180000, 120000, 0, 11000, 1.7, 1.7, 1.7, 0, 1.4]
};
const LF_BUILDING_FILENAMES = {
1001: 'residential_sector.png', 1002: 'biosphere_farm.png', 1003: 'research_center.png',
1004: 'science_academy.png', 1005: 'nerve_calibration_center.png', 1006: 'high_energy_melting.png',
1007: 'food_storage.png', 1008: 'fusion_powered_production.png', 1009: 'skyscraper.png',
1010: 'biotech_lab.png', 1011: 'metropolis.png', 1012: 'planetary_shield.png',
2001: 'meditation_enclave.png', 2002: 'crystal_farm.png', 2003: 'rune_technologium.png',
2004: 'rune_forge.png', 2005: 'orikterium.png', 2006: 'magma_forge.png',
2007: 'chamber_of_rupture.png', 2008: 'megalith.png', 2009: 'crystal_purification.png',
2010: 'deuterium_synthesizer.png', 2011: 'mineral_research_center.png', 2012: 'advanced_recycling_unit.png',
3001: 'assembly_line.png', 3002: 'fusion_cell_factory.png', 3003: 'robotics_research_center.png',
3004: 'upgrade_network.png', 3005: 'quantum_computer_center.png', 3006: 'automated_assembly_center.png',
3007: 'high_performance_transformer.png', 3008: 'microchip_line.png', 3009: 'production_assembly_workshop.png',
3010: 'high_performance_synthesizer.png', 3011: 'mass_chip_production.png', 3012: 'repair_nanobots.png',
4001: 'sanctuary.png', 4002: 'antimatter_condenser.png', 4003: 'cyclone_chamber.png',
4004: 'hall_of_realization.png', 4005: 'transcendental_forum.png', 4006: 'antimatter_converter.png',
4007: 'cloning_lab.png', 4008: 'chrysalis_accelerator.png', 4009: 'biomodifier.png',
4010: 'psionic_modulator.png', 4011: 'ship_production_hall.png', 4012: 'supra_refractor.png'
};
window.LF_BUILDING_FILENAMES = LF_BUILDING_FILENAMES;
const LF_RESEARCH_FILENAMES = {
1101: 'intergalactic_envoys.png', 1102: 'high_efficiency_extractors.png', 1103: 'fusion_drives.png',
1104: 'stealth_field_generator.png', 1105: 'orbital_dock.png', 1106: 'research_ai.png',
1107: 'high_performance_terraformer.png', 1108: 'enhanced_extraction_technologies.png', 1109: 'light_fighter_mk_ii.png',
1110: 'cruiser_mk_ii.png', 1111: 'enhanced_laboratory_technology.png', 1112: 'plasma_terraformer.png',
1113: 'low_temperature_drives.png', 1114: 'bomber_mk_ii.png', 1115: 'destroyer_mk_ii.png',
1116: 'battlecruiser_mk_ii.png', 1117: 'assistant_robots.png', 1118: 'supercomputer.png',
2101: 'volcanic_batteries.png', 2102: 'acoustic_scanning.png', 2103: 'high_energy_supply_systems.png',
2104: 'cargo_hold_expansion.png', 2105: 'magma_powered_production.png', 2106: 'geothermal_power_plants.png',
2107: 'echo_sounding.png', 2108: 'ion_crystal_enhancement.png', 2109: 'enhanced_stellarator.png',
2110: 'reinforced_diamond_drills.png', 2111: 'seismic_extraction_technology.png', 2112: 'magma_powered_supply_systems.png',
2113: 'ionized_crystal_modules.png', 2114: 'optimized_mine_construction.png', 2115: 'diamond_energy_transmitter.png',
2116: 'obsidian_shield_plating.png', 2117: 'rune_shields.png', 2118: 'rocktal_collector_enhancement.png',
3101: 'catalyst_technology.png', 3102: 'plasma_drive.png', 3103: 'efficiency_module.png',
3104: 'warehouse_ai.png', 3105: 'general_repair_light_fighter.png', 3106: 'automated_transport_lines.png',
3107: 'enhanced_drone_ai.png', 3108: 'experimental_recycling_technology.png', 3109: 'general_repair_cruiser.png',
3110: 'gravitational_maneuver_autopilot.png', 3111: 'high_temperature_superconductors.png', 3112: 'general_repair_battleship.png',
3113: 'swarm_ai.png', 3114: 'general_repair_battlecruiser.png', 3115: 'general_repair_bomber.png',
3116: 'general_repair_destroyer.png', 3117: 'experimental_weapon_technology.png', 3118: 'mechas_overall_enhancement.png',
4101: 'waste_heat_recovery.png', 4102: 'sulfide_process.png', 4103: 'psionic_network.png',
4104: 'telekinetic_grab_beam.png', 4105: 'enhanced_sensor_technology.png', 4106: 'neuromodal_compressor.png',
4107: 'neuro_interface.png', 4108: 'interplanetary_analytical_network.png', 4109: 'speed_boost_heavy_fighter.png',
4110: 'telekinetic_drive.png', 4111: 'sixth_sense.png', 4112: 'psycho_harmonizer.png',
4113: 'efficient_swarm_intelligence.png', 4114: 'speed_boost_large_cargo.png', 4115: 'gravitational_sensors.png',
4116: 'speed_boost_battleship.png', 4117: 'psionic_shield_matrix.png', 4118: 'kaelesh_explorer_enhancement.png'
};
const RACES = ['humans', 'rocktal', 'mechas', 'kaelesh'];
const RACE_PREFIX = { humans: '1', rocktal: '2', mechas: '3', kaelesh: '4' };
const BONUS_INPUT_IDS = ['megalithLevel', 'mrcLevel', 'runoLevel', 'humansLevel', 'mechasLevel', 'kaeleshLevel'];
const DEFAULT_SETTINGS = {
tmPerBox: 42000,
tmPackSize: 12500000,
packPrice: 900,
packPriceCurrency: 'TRY',
rates: { ...CONFIG.CURRENCY_RATES },
ratesUpdatedAt: 0
};
const MAX_CALC_VALUE = Number.MAX_SAFE_INTEGER;
const emptyTotals = () => ({ m: 0, c: 0, d: 0, p: 0, total: 0 });
const emptyRaceTotals = () => ({ buildings: emptyTotals(), research: emptyTotals() });
const freshLfTotals = () => Object.fromEntries(RACES.map((r) => [r, emptyRaceTotals()]));
let lfTotals = freshLfTotals();
const TOTALS = {
buildings: emptyTotals(), moonBuildings: emptyTotals(), orionBuildings: emptyTotals(),
research: emptyTotals(), fleet: emptyTotals(), defense: emptyTotals()
};
const baseTotalsList = () => [TOTALS.buildings, TOTALS.moonBuildings, TOTALS.orionBuildings, TOTALS.research, TOTALS.fleet, TOTALS.defense];
let fleetInputs = [];
let fleetSummaryCells = {};
let fleetTableBuilt = false;
let defenseInputs = [];
let defenseTableBuilt = false;
let cachedAggrRows = null;
let transportRowsCache = null;
let isSumAllTabsMode = false;
let currentLifeformRace = 'humans';
let batchRecalc = false;
let pendingGlobalUpdate = false;
let inputsHandlersAttached = false;
let lfTotalsSavePending = false;
let currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
let currentTheme = 0;
let researchDiscounts = {};
let transportCapacities = {};
let overviewPrevTab = 'buildings';
let overviewPrevBuildingSub = 'planet';
let overviewRebuildScheduled = false;
let panZoomMain = null;
let panZoomExpeditions = null;
let ratesFetching = false;
const $ = (id) => document.getElementById(id);
const clampCalc = (value) => {
if (!Number.isFinite(value)) return MAX_CALC_VALUE;
const r = Math.round(value);
return r < 0 ? 0 : (r > MAX_CALC_VALUE ? MAX_CALC_VALUE : r);
};
const addCapped = (a, b) => {
const s = a + b;
return (!Number.isFinite(s) || s > MAX_CALC_VALUE) ? MAX_CALC_VALUE : s;
};
const convertToMetal = (m, c, d) => (m || 0) + (c || 0) * CONFIG.METAL_EQ_CRYSTAL + (d || 0) * CONFIG.METAL_EQ_DEUT;
const normalizeRace = (race) => (RACES.includes(race) ? race : 'humans');
const lfKey = (base, race) => base + ' ' + race;
const bonusKey = (id) => 'og_calc' + id;
const sanitizeInput = (v) => (!v ? '' : String(v).replace(/[^0-9]/g, '').slice(0, 15));
const currentLang = () => { const s = safeGet(KEYS.LANG, 'ru'); return LANGUAGES[s] ? s : 'ru'; };
const getDict = () => (window.getLangDict ? window.getLangDict(currentLang()) : {});
const isPerfMode = () => !THEMES[currentTheme].video;
function safeGet(key, def) { try { const v = localStorage.getItem(key); return v !== null ? v : def; } catch (e) { return def; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } }
function safeRemove(key) { try { localStorage.removeItem(key); } catch (e) {} }
function safeJsonParse(value, fallback) { try { const p = JSON.parse(value); return p === null ? fallback : p; } catch (e) { return fallback; } }
function migrateKey(oldKey, newKey) {
try {
if (localStorage.getItem(newKey) === null && localStorage.getItem(oldKey) !== null) {
localStorage.setItem(newKey, localStorage.getItem(oldKey));
localStorage.removeItem(oldKey);
}
} catch (e) {}
}
const scheduleIdle = window.requestIdleCallback
? (fn) => window.requestIdleCallback(fn, { timeout: 1500 })
: (fn) => setTimeout(fn, 300);
const safeSetIdle = (key, value) => scheduleIdle(() => safeSet(key, value));
function debounce(fn, wait) {
let t = null;
return function (...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), wait); };
}
function debounceAdaptive(fn, wait, perfWait = wait * 2) {
let t = null;
return function (...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), isPerfMode() ? perfWait : wait); };
}
function formatWithDotsRaw(input) {
const digits = String(input ?? '').replace(/[^0-9]/g, '');
return digits ? Number(digits).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
}
const fmtCache = new Map();
function formatNumberWithDots(n) {
if (n === null || n === undefined || Number.isNaN(n)) return '0';
const value = Math.round(Number(n) || 0);
if (!Number.isFinite(value)) return '∞';
const hit = fmtCache.get(value);
if (hit !== undefined) return hit;
const abs = Math.abs(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const res = value < 0 ? '-' + abs : abs;
if (fmtCache.size > 4096) fmtCache.clear();
fmtCache.set(value, res);
return res;
}
function formatMoney(n) {
if (!Number.isFinite(n)) return '∞';
return formatNumberWithDots(Math.max(0, n));
}
function parseNumberInput(s) {
if (s === null || s === undefined) return 0;
const str = String(s).trim();
if (str === '' || str === '-') return 0;
const num = Number(str.replace(/[^0-9]/g, '')) || 0;
return Number.isFinite(num) ? Math.min(num, MAX_CALC_VALUE) : 0;
}
function parseInputValue(el) {
if (!el) return 0;
const clean = String(el.value).replace(/[^0-9]/g, '').slice(0, 15);
return Math.min(Number(clean) || 0, MAX_CALC_VALUE);
}
function parseSettingsNumber(v, fallback = 0) {
if (v === null || v === undefined || v === '') return fallback;
const str = String(v).trim();
if (!str) return fallback;
const hasComma = str.includes(',');
const hasDot = str.includes('.');
let cleaned;
if (hasComma && hasDot) {
cleaned = str.lastIndexOf(',') > str.lastIndexOf('.')
? str.replace(/[^0-9.,]/g, '').replace(/\./g, '').replace(',', '.')
: str.replace(/,/g, '');
} else if (hasComma) {
cleaned = str.replace(',', '.');
} else if (hasDot) {
const dotCount = (str.match(/\./g) || []).length;
if (dotCount > 1) cleaned = str.replace(/\./g, '');
else {
const afterDot = str.slice(str.indexOf('.') + 1);
cleaned = (afterDot.length >= 3 && /^\d+$/.test(afterDot)) ? str.replace(/\./g, '') : str;
}
} else cleaned = str;
const n = parseFloat(cleaned);
return Number.isFinite(n) && n > 0 ? n : fallback;
}
function parseDecimalSafe(v) {
if (v === null || v === undefined || v === '') return 0;
const n = typeof v === 'number' ? v : parseFloat(String(v).trim().replace(',', '.'));
return Number.isFinite(n) && n > 0 ? n : 0;
}
function sanitizeDiscountInput(value) {
let s = String(value ?? '').trim().replace(',', '.').replace(/[^0-9.]/g, '');
const dot = s.indexOf('.');
if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '');
if (s.startsWith('.')) s = '0' + s;
return s.replace(/^0+(?=\d)/, '');
}
function normalizeLocalizedText(value) {
if (window.normalizeLangText) return window.normalizeLangText(value);
return String(value ?? '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').replace(/\s+([,.:;!?%])/g, '$1').trim();
}
function setTextPreservingChildren(el, text) {
let textNode = null;
el.childNodes.forEach((node) => {
if (!textNode && node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) textNode = node;
});
if (textNode) textNode.textContent = text;
else if (el.firstChild) el.insertBefore(document.createTextNode(text), el.firstChild);
else el.appendChild(document.createTextNode(text));
el.normalize();
}
function applyI18nAttributes() {
const dict = getDict();
document.querySelectorAll('[data-i18n]').forEach((el) => {
const key = el.getAttribute('data-i18n');
if (dict[key]) setTextPreservingChildren(el, normalizeLocalizedText(dict[key]));
});
document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
const key = el.getAttribute('data-i18n-ph');
if (dict[key]) el.setAttribute('placeholder', normalizeLocalizedText(dict[key]));
});
document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
const key = el.getAttribute('data-i18n-aria');
if (dict[key]) el.setAttribute('aria-label', normalizeLocalizedText(dict[key]));
});
const ratesBtn = $('ratesRefreshBtn');
if (ratesBtn && dict.ratesRefresh) {
ratesBtn.textContent = '';
const ic = document.createElement('span');
ic.setAttribute('aria-hidden', 'true');
ic.textContent = '🔄';
const tx = document.createElement('span');
tx.textContent = normalizeLocalizedText(dict.ratesRefresh);
ratesBtn.append(ic, tx);
}
}
function resSpan(cls, n) {
const s = document.createElement('span');
s.className = cls;
s.textContent = formatNumberWithDots(n);
return s;
}
function makeIcon(src, alt, size = 20) {
const img = document.createElement('img');
img.src = src;
img.alt = alt;
img.className = 'icon';
img.width = size;
img.height = size;
img.loading = 'lazy';
img.decoding = 'async';
img.style.cssText = 'width:' + size + 'px;height:' + size + 'px;vertical-align:middle;border-radius:4px;';
img.addEventListener('error', function handler() {
img.removeEventListener('error', handler);
const fb = document.createElement('span');
fb.className = 'icon-fallback';
fb.setAttribute('aria-hidden', 'true');
fb.textContent = alt ? alt[0] : '—';
img.style.display = 'none';
if (img.parentNode) img.parentNode.insertBefore(fb, img.nextSibling);
}, { once: true });
return img;
}
window.makeIcon = makeIcon;
function updateResourceCell(cell, value) {
if (!cell) return;
const formatted = formatNumberWithDots(value);
if (cell.lastValue === formatted) return;
cell.lastValue = formatted;
if (cell.tagName !== 'TD') { cell.textContent = formatted; return; }
if (!cell.span) {
cell.span = cell.querySelector('span');
if (!cell.span) {
cell.span = document.createElement('span');
cell.textContent = '';
cell.appendChild(cell.span);
} else {
Array.from(cell.childNodes).forEach((node) => { if (node.nodeType === Node.TEXT_NODE) cell.removeChild(node); });
}
}
cell.span.textContent = formatted;
}
function getRowRefs(tbody) {
if (!tbody.rowsCache) tbody.rowsCache = Array.from(tbody.querySelectorAll('tr[data-index]'));
return tbody.rowsCache;
}
function invalidateRows(tbody) {
if (tbody) {
tbody.rowsCache = null;
cachedAggrRows = null;
transportRowsCache = null;
}
}
class LimitedCache {
constructor(maxSize = 2000) { this.cache = new Map(); this.maxSize = maxSize; }
get(key) {
if (!this.cache.has(key)) return undefined;
const v = this.cache.get(key);
this.cache.delete(key);
this.cache.set(key, v);
return v;
}
set(key, value) {
if (this.cache.has(key)) this.cache.delete(key);
else if (this.cache.size >= this.maxSize) this.cache.delete(this.cache.keys().next().value);
this.cache.set(key, value);
}
clear() { this.cache.clear(); }
}
const calcCache = new LimitedCache(2000);
function cached(key, fn) {
const hit = calcCache.get(key);
if (hit !== undefined) return hit;
const result = fn();
calcCache.set(key, result);
return result;
}
function geomSum(base, factor, from, to, rdc = 0) {
const k = Math.min(0.99, Math.max(0, rdc));
return cached('geom ' + base.m + ' ' + base.c + ' ' + base.d + ' ' + factor + ' ' + from + ' ' + to + ' ' + k, () => {
const count = Math.max(0, to - from);
if (count <= 0) return { m: 0, c: 0, d: 0, points: 0, levels: 0 };
const start = Math.max(0, from);
let m = 0, c = 0, d = 0;
for (let lvl = start + 1; lvl <= start + count; lvl++) {
const f = (1 - k) * Math.pow(factor, lvl - 1);
m = addCapped(m, Math.floor(base.m * f));
c = addCapped(c, Math.floor(base.c * f));
d = addCapped(d, Math.floor(base.d * f));
}
return { m, c, d, points: clampCalc((m + c + d) / 1000), levels: count };
});
}
function calcBuildCostLF(techId, level, rdc) {
return cached('build ' + techId + ' ' + level + ' ' + rdc, () => {
const d = LF_TECH_COSTS[techId];
if (!d || level < 1) return [0, 0, 0];
const k = Math.min(0.99, Math.max(0, rdc));
return [0, 1, 2].map((i) => {
const raw = (1 - k) * d[i] * level * Math.pow(d[5 + i], level - 1);
if (!Number.isFinite(raw)) return MAX_CALC_VALUE;
const v = Math.floor(raw);
return v < 0 ? 0 : (v > MAX_CALC_VALUE ? MAX_CALC_VALUE : v);
});
});
}
function getBuildCostLF(techId, from, to, rsrRdc, bldRdc = 0) {
return cached('range ' + techId + ' ' + from + ' ' + to + ' ' + rsrRdc + ' ' + bldRdc, () => {
const total = [0, 0, 0];
const rdc = techId % 1000 < 100 ? bldRdc : rsrRdc;
for (let lvl = from + 1; lvl <= to; lvl++) {
const c = calcBuildCostLF(techId, lvl, rdc);
for (let i = 0; i < 3; i++) total[i] = addCapped(total[i], c[i]);
}
return total;
});
}
function loadResearchDiscounts() {
const data = safeJsonParse(safeGet(KEYS.RESEARCH_DISCOUNTS, '{}'), {});
return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}
const saveResearchDiscounts = () => safeSet(KEYS.RESEARCH_DISCOUNTS, JSON.stringify(researchDiscounts));
function getResearchDiscountPct(idx) {
const raw = Number(researchDiscounts[idx]);
return (!Number.isFinite(raw) || raw <= 0) ? 0 : Math.min(99, raw);
}
function getResearchDiscountLabel(idx) {
const pct = getResearchDiscountPct(idx);
if (pct <= 0) return '';
const label = sanitizeDiscountInput(researchDiscounts[idx]);
return parseFloat(label) === pct ? label : String(pct);
}
const formatDiscountChip = (label) => {
const dot = label.indexOf('.');
return dot === -1 ? label : label.slice(0, dot + 3);
};
function loadTransportCapacities() {
const data = safeJsonParse(safeGet(KEYS.TRANSPORT_CAPACITY, 'null'), null);
return {
small_cargo: (data && data.small_cargo > 0) ? data.small_cargo : TRANSPORT_DEFAULTS.small_cargo,
large_cargo: (data && data.large_cargo > 0) ? data.large_cargo : TRANSPORT_DEFAULTS.large_cargo
};
}
const saveTransportCapacities = () => safeSet(KEYS.TRANSPORT_CAPACITY, JSON.stringify(transportCapacities));
function createTableRow({ index, techId, name, iconPath, dataset, showPlanets, planetsType }) {
const tr = document.createElement('tr');
tr.dataset.index = index;
if (techId !== undefined) tr.dataset.techId = techId;
if (dataset) Object.entries(dataset).forEach(([k, v]) => { tr.dataset[k] = v; });
const refs = {};
const tdName = document.createElement('td');
tdName.className = 'name-cell';
refs.icon = makeIcon(iconPath, name, 20);
refs.nameText = document.createTextNode(name);
tdName.append(refs.icon, refs.nameText);
tr.appendChild(tdName);
const mkLvl = (type) => {
const td = document.createElement('td');
const inp = document.createElement('input');
inp.type = 'text';
inp.className = 'lvl-input';
inp.dataset.type = type;
inp.dataset.index = index;
td.appendChild(inp);
tr.appendChild(td);
return inp;
};
refs.from = mkLvl('from');
refs.to = mkLvl('to');
if (showPlanets) {
const td = document.createElement('td');
const planetImg = document.createElement('img');
planetImg.src = IMG.root + 'planet.png';
planetImg.className = 'icon';
planetImg.alt = '';
refs.planets = document.createElement('input');
refs.planets.type = 'text';
refs.planets.className = 'planet-input';
refs.planets.dataset.type = planetsType;
refs.planets.dataset.index = index;
refs.planets.value = '1';
td.append(planetImg, refs.planets);
tr.appendChild(td);
}
refs.m = document.createElement('td');
refs.m.className = 'm';
refs.m.appendChild(resSpan('val-metal', 0));
refs.c = document.createElement('td');
refs.c.className = 'c';
refs.c.appendChild(resSpan('val-crystal', 0));
refs.d = document.createElement('td');
refs.d.className = 'd';
refs.d.appendChild(resSpan('val-deut', 0));
refs.p = document.createElement('td');
refs.p.className = 'p';
refs.p.textContent = '0';
tr.append(refs.m, refs.c, refs.d, refs.p);
tr.refs = refs;
return tr;
}
function createTransportNeededRow(shipId, dict, cols, source) {
const tr = document.createElement('tr');
tr.className = 'transport-needed-row';
tr.dataset.transport = shipId;
tr.dataset.source = source;
const ship = SHIP_MAP[shipId];
const name = normalizeLocalizedText(dict['ship_' + shipId] || shipId);
const tdName = document.createElement('td');
tdName.className = 'name-cell transport-name-cell';
const icon = makeIcon(IMG.ships + ship.img, name, 20);
icon.classList.add('transport-icon');
icon.setAttribute('role', 'button');
icon.setAttribute('tabindex', '0');
const nameSpan = document.createElement('span');
nameSpan.className = 'ship-name';
nameSpan.textContent = name;
const chip = document.createElement('span');
chip.className = 'disc-chip transport-capacity-chip';
chip.textContent = formatNumberWithDots(transportCapacities[shipId] || TRANSPORT_DEFAULTS[shipId] || 0);
chip.title = normalizeLocalizedText(dict.transportCapacityLabel || 'Грузоподъёмность');
tdName.append(icon, nameSpan, chip);
const tdCount = document.createElement('td');
tdCount.className = 'transport-count';
tdCount.colSpan = 2;
const countChip = document.createElement('span');
countChip.className = 'transport-count-chip';
countChip.textContent = '0';
tdCount.appendChild(countChip);
const tdEmpty = document.createElement('td');
tdEmpty.colSpan = Math.max(1, cols - 3);
tr.append(tdName, tdCount, tdEmpty);
tr.transportRefs = { icon, chip, count: countChip, nameSpan };
const openEditor = (e) => { e.stopPropagation(); openTransportCapacityEditor(tr, shipId); };
icon.addEventListener('click', openEditor);
icon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEditor(e); } });
chip.addEventListener('click', openEditor);
return tr;
}
function insertTransportRowsAfterTotal(totalSpanId, dict, cols, source) {
document.querySelectorAll('.transport-needed-row[data-source="' + source + '"]').forEach((r) => r.remove());
const totalSpan = $(totalSpanId);
const totalRow = totalSpan ? totalSpan.closest('tr') : null;
if (!totalRow || !totalRow.parentNode) return;
const table = totalRow.closest('table');
let actualCols = cols;
const headRow = table && table.tHead && table.tHead.rows[0];
if (headRow) actualCols = Array.from(headRow.cells).reduce((n, c) => n + (c.colSpan || 1), 0);
const parent = totalRow.parentNode;
parent.appendChild(createTransportNeededRow('large_cargo', dict, actualCols, source));
parent.appendChild(createTransportNeededRow('small_cargo', dict, actualCols, source));
transportRowsCache = null;
}
function openTransportCapacityEditor(tr, shipId) {
if (!tr || tr.transportEditor) return;
const refs = tr.transportRefs;
if (!refs) return;
const td = tr.children[0];
const editor = document.createElement('span');
editor.className = 'disc-editor';
const input = document.createElement('input');
input.type = 'text';
input.className = 'disc-input transport-cap-input';
input.placeholder = formatNumberWithDots(TRANSPORT_DEFAULTS[shipId]);
input.maxLength = 15;
input.value = transportCapacities[shipId] > 0 ? String(transportCapacities[shipId]) : '';
const ok = document.createElement('button');
ok.type = 'button';
ok.className = 'disc-ok';
ok.textContent = '✓';
editor.append(input, ok);
td.appendChild(editor);
refs.chip.style.visibility = 'hidden';
tr.transportEditor = editor;
input.focus();
input.select();
let closed = false;
const close = () => {
if (closed) return;
closed = true;
editor.remove();
tr.transportEditor = null;
refs.chip.style.visibility = '';
};
const commit = () => {
if (closed) return;
const value = parseNumberInput(sanitizeInput(input.value));
transportCapacities[shipId] = value > 0 ? value : TRANSPORT_DEFAULTS[shipId];
saveTransportCapacities();
close();
scheduleGlobalUpdate();
};
input.addEventListener('input', () => { input.value = sanitizeInput(input.value); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(); else if (e.key === 'Escape') close(); });
ok.addEventListener('click', commit);
editor.addEventListener('focusout', (e) => { if (!closed && !editor.contains(e.relatedTarget)) commit(); });
}
function getTransportSourceTotals(source) {
if (isSumAllTabsMode) {
let m = 0, c = 0, d = 0;
baseTotalsList().forEach((t) => { m = addCapped(m, t.m); c = addCapped(c, t.c); d = addCapped(d, t.d); });
Object.values(lfTotals).forEach((race) => {
['buildings', 'research'].forEach((kind) => {
const t = race[kind];
if (!t) return;
m = addCapped(m, t.m || 0);
c = addCapped(c, t.c || 0);
d = addCapped(d, t.d || 0);
});
});
return addCapped(addCapped(m, c), d);
}
let t;
if (source === 'lfBuildings') t = lfTotals[currentLifeformRace].buildings;
else if (source === 'lfResearch') t = lfTotals[currentLifeformRace].research;
else t = TOTALS[source] || emptyTotals();
return addCapped(addCapped(t.m, t.c), t.d);
}
const getTransportRows = () => transportRowsCache || (transportRowsCache = Array.from(document.querySelectorAll('.transport-needed-row')));
function updateTransportNeededRows() {
getTransportRows().forEach((tr) => {
const shipId = tr.dataset.transport;
const refs = tr.transportRefs;
if (!refs || !shipId) return;
const capacity = transportCapacities[shipId] || TRANSPORT_DEFAULTS[shipId] || 0;
if (refs.chip) refs.chip.textContent = formatNumberWithDots(capacity);
const totalResources = getTransportSourceTotals(tr.dataset.source);
if (refs.count) refs.count.textContent = (capacity > 0 && totalResources > 0) ? formatNumberWithDots(Math.ceil(totalResources / capacity)) : '0';
});
}
function scheduleGlobalUpdate() {
if (batchRecalc || pendingGlobalUpdate) return;
pendingGlobalUpdate = true;
requestAnimationFrame(() => {
pendingGlobalUpdate = false;
updateBoxesNeeded();
updateSumAllTabsRows();
updateTransportNeededRows();
});
}
function buildRowsBuildings() {
const tbody = $('tbodyBuildings');
if (!tbody) return;
const names = window.getBuildingNames ? window.getBuildingNames(currentLang()) : [];
const frag = document.createDocumentFragment();
BUILDING_ORDER.forEach((i) => {
const b = BUILDINGS[i];
frag.appendChild(createTableRow({
index: i,
name: normalizeLocalizedText(names[i] || 'Building ' + (i + 1)),
iconPath: IMG.buildings + b.img,
showPlanets: true,
planetsType: 'planets'
}));
});
tbody.replaceChildren(frag);
invalidateRows(tbody);
attachLvlInputHandlers(tbody);
attachLiveThousandsFormatting('#tbodyBuildings .planet-input');
insertTransportRowsAfterTotal('sumTotalMetalB', getDict(), 8, 'buildings');
decorateSubrows('tbodyBuildings');
}
function buildRowsResearch() {
const tbody = $('tbodyResearch');
if (!tbody) return;
const names = window.getResearchNames ? window.getResearchNames(currentLang()) : [];
const dict = getDict();
const hint = normalizeLocalizedText(dict.researchDiscountHint || 'Double-click a row to set a cost discount');
const frag = document.createDocumentFragment();
RESEARCH.forEach((r, i) => {
const tr = createTableRow({
index: i,
name: normalizeLocalizedText(names[i] || 'Research ' + (i + 1)),
iconPath: IMG.research + r.img,
showPlanets: false
});
const chip = document.createElement('span');
chip.className = 'disc-chip';
chip.dataset.hint = hint;
chip.dataset.label = '';
chip.title = hint;
tr.refs.chip = chip;
tr.children[0].appendChild(chip);
chip.addEventListener('click', (e) => { e.stopPropagation(); openDiscountEditor(tr, i); });
tr.addEventListener('dblclick', (e) => { if (e.target.closest('input,button')) return; e.preventDefault(); openDiscountEditor(tr, i); });
frag.appendChild(tr);
});
tbody.replaceChildren(frag);
invalidateRows(tbody);
attachLvlInputHandlers(tbody);
insertTransportRowsAfterTotal('sumTotalMetalR', dict, 7, 'research');
}
function openDiscountEditor(tr, idx) {
if (!tr || tr.discEditor) return;
const refs = tr.refs;
if (!refs || !refs.chip) return;
const td = tr.children[0];
const editor = document.createElement('span');
editor.className = 'disc-editor';
const input = document.createElement('input');
input.type = 'text';
input.className = 'disc-input';
input.placeholder = '0';
input.maxLength = 9;
input.value = getResearchDiscountLabel(idx);
const ok = document.createElement('button');
ok.type = 'button';
ok.className = 'disc-ok';
ok.textContent = '✓';
editor.append(input, ok);
td.appendChild(editor);
refs.chip.style.visibility = 'hidden';
tr.discEditor = editor;
input.focus();
input.select();
let closed = false;
const close = () => {
if (closed) return;
closed = true;
editor.remove();
tr.discEditor = null;
refs.chip.style.visibility = '';
};
const commit = () => {
if (closed) return;
const cleaned = sanitizeDiscountInput(input.value);
const raw = parseFloat(cleaned);
const pct = Number.isFinite(raw) ? Math.max(0, Math.min(99, raw)) : 0;
if (pct > 0) researchDiscounts[idx] = raw === pct ? cleaned : String(pct);
else delete researchDiscounts[idx];
saveResearchDiscounts();
close();
recalcAllResearch();
};
input.addEventListener('input', () => { input.value = sanitizeDiscountInput(input.value); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(); else if (e.key === 'Escape') close(); });
ok.addEventListener('click', commit);
editor.addEventListener('focusout', (e) => { if (!closed && !editor.contains(e.relatedTarget)) commit(); });
}
function buildSimpleBuildingRows(tbodyId, arr, prefix, imgRoot, showPlanets, planetsType, totalSpanId, cols, source) {
const tbody = $(tbodyId);
if (!tbody) return;
const dict = getDict();
const frag = document.createDocumentFragment();
arr.forEach((b, i) => {
frag.appendChild(createTableRow({
index: i,
name: normalizeLocalizedText(dict[prefix + b.id] || b.name),
iconPath: imgRoot + b.img,
dataset: { buildingId: b.id },
showPlanets,
planetsType
}));
});
tbody.replaceChildren(frag);
invalidateRows(tbody);
attachLvlInputHandlers(tbody);
if (showPlanets) attachLiveThousandsFormatting('#' + tbodyId + ' .planet-input');
insertTransportRowsAfterTotal(totalSpanId, dict, cols, source);
if (SUB_TABLES[tbodyId]) decorateSubrows(tbodyId);
}
const buildRowsMoonBuildings = () => buildSimpleBuildingRows('tbodyMoonBuildings', MOON_BUILDINGS, 'moon_', IMG.buildings, true, 'moons', 'sumTotalMetalMoon', 8, 'moonBuildings');
const buildRowsOrionBuildings = () => buildSimpleBuildingRows('tbodyOrionBuildings', ORION_BUILDINGS, 'orion_', IMG.orion, false, 'planets', 'sumTotalMetalO', 7, 'orionBuildings');
function buildRowsLfTable(tbodyId, isBuilding) {
const tbody = $(tbodyId);
if (!tbody) return;
const prefix = RACE_PREFIX[currentLifeformRace] + (isBuilding ? '0' : '1');
const dict = getDict();
const frag = document.createDocumentFragment();
const max = isBuilding ? 12 : 18;
const filenames = isBuilding ? LF_BUILDING_FILENAMES : LF_RESEARCH_FILENAMES;
const folder = isBuilding ? 'buildings' : 'research';
const dictPrefix = isBuilding ? 'lf_b_' : 'lf_r_';
for (let i = 1; i <= max; i++) {
const techId = Number(prefix + String(i).padStart(2, '0'));
if (!LF_TECH_COSTS[techId]) continue;
frag.appendChild(createTableRow({
index: i - 1,
techId,
name: normalizeLocalizedText(dict[dictPrefix + techId] || 'ID ' + techId),
iconPath: 'images/lifeforms/' + folder + '/' + currentLifeformRace + '/' + (filenames[techId] || techId + '.png'),
showPlanets: true,
planetsType: 'planets'
}));
}
tbody.replaceChildren(frag);
invalidateRows(tbody);
attachLvlInputHandlers(tbody);
attachLiveThousandsFormatting('#' + tbodyId + ' .planet-input');
insertTransportRowsAfterTotal(isBuilding ? 'sumTotalMetalLfB' : 'sumTotalMetalLfR', dict, 8, isBuilding ? 'lfBuildings' : 'lfResearch');
decorateSubrows(tbodyId);
}
const buildRowsLfBuildings = () => buildRowsLfTable('tbodyLfBuildings', true);
const buildRowsLfResearch = () => buildRowsLfTable('tbodyLfResearch', false);
function updateTableRowNames(tbodyId, namesArray) {
const tbody = $(tbodyId);
if (!tbody) return;
tbody.querySelectorAll('tr[data-index]').forEach((tr) => {
const idx = Number(tr.dataset.index);
const refs = tr.refs;
if (refs && refs.nameText && namesArray[idx] !== undefined) refs.nameText.textContent = normalizeLocalizedText(namesArray[idx]);
});
}
function updateSimpleBuildingNames(tbodyId, arr, prefix) {
const dict = getDict();
const tbody = $(tbodyId);
if (!tbody) return;
tbody.querySelectorAll('tr[data-index]').forEach((tr) => {
const idx = Number(tr.dataset.index);
const refs = tr.refs;
if (refs && refs.nameText && arr[idx]) refs.nameText.textContent = normalizeLocalizedText(dict[prefix + arr[idx].id] || arr[idx].name);
});
}
function updateQtyTableNames(selector, prefix) {
const dict = getDict();
document.querySelectorAll(selector).forEach((tr) => {
const refs = tr.refs;
const key = prefix + tr.dataset.rowId;
if (refs && refs.nameSpan && dict[key]) refs.nameSpan.textContent = normalizeLocalizedText(dict[key]);
});
}
function updateLfTableNames(tbodyId, dictKey) {
const tbody = $(tbodyId);
if (!tbody) return;
const dict = getDict();
tbody.querySelectorAll('tr[data-tech-id]').forEach((tr) => {
const refs = tr.refs;
if (refs && refs.nameText && dict[dictKey + tr.dataset.techId]) refs.nameText.textContent = normalizeLocalizedText(dict[dictKey + tr.dataset.techId]);
});
}
function updateTransportRowNames() {
const dict = getDict();
getTransportRows().forEach((tr) => {
const refs = tr.transportRefs;
const shipId = tr.dataset.transport;
if (refs && refs.nameSpan && dict['ship_' + shipId]) refs.nameSpan.textContent = normalizeLocalizedText(dict['ship_' + shipId]);
if (refs && refs.chip) refs.chip.title = normalizeLocalizedText(dict.transportCapacityLabel || '');
});
}
function updateResearchChipHints() {
const hint = normalizeLocalizedText(getDict().researchDiscountHint || '');
document.querySelectorAll('#tbodyResearch .disc-chip').forEach((chip) => {
chip.dataset.hint = hint;
const lb = chip.dataset.label || '';
chip.title = lb ? hint + ' −' + lb + '%' : hint;
});
}
function updateAllTableNamesOnly() {
updateTableRowNames('tbodyBuildings', window.getBuildingNames ? window.getBuildingNames(currentLang()) : []);
updateTableRowNames('tbodyResearch', window.getResearchNames ? window.getResearchNames(currentLang()) : []);
updateSimpleBuildingNames('tbodyMoonBuildings', MOON_BUILDINGS, 'moon_');
updateSimpleBuildingNames('tbodyOrionBuildings', ORION_BUILDINGS, 'orion_');
updateQtyTableNames('#shipsTable tbody tr[data-row-id]', 'ship_');
updateQtyTableNames('#tbodyDefense tr[data-row-id]', 'defense_');
updateLfTableNames('tbodyLfBuildings', 'lf_b_');
updateLfTableNames('tbodyLfResearch', 'lf_r_');
updateTransportRowNames();
updateResearchChipHints();
refreshSubrowLang();
}
function recalcStandardTable(tbodyId, dataArray, sumIds, totalsKey = 'buildings') {
const tbody = $(tbodyId);
if (!tbody) return;
if (isSumAllTabsMode) { scheduleOverviewRebuild(); return; }
let tm = 0, tc = 0, td = 0, tp = 0;
const useMrc = tbodyId === 'tbodyBuildings' && currentLifeformRace === 'rocktal';
const mrcLevel = useMrc ? parseInputValue($('mrcLevel')) : 0;
const hasSubs = !!SUB_TABLES[tbodyId];
const rangeOf = (refs) => {
const from = parseInputValue(refs.from);
const toRaw = sanitizeInput(refs.to.value);
let to = Math.max(from, toRaw === '' ? from : parseNumberInput(toRaw));
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
const mult = Math.max(1, parseInputValue(refs.planets) || 1);
return { from, to, mult };
};
getRowRefs(tbody).forEach((tr) => {
const refs = tr.refs;
const idx = Number(tr.dataset.index);
const data = dataArray[idx];
if (!data || !refs) return;
const buildingId = data.id || (idx + 1);
const rdc = (useMrc && mrcLevel > 0 && MRC_BUILDING_IDS.has(buildingId)) ? 0.005 * mrcLevel : 0;
const main = rangeOf(refs);
const sum = geomSum(data.base, data.factor, main.from, main.to, rdc);
const m = clampCalc(sum.m * main.mult);
const c = clampCalc(sum.c * main.mult);
const d = clampCalc(sum.d * main.mult);
const p = clampCalc((m + c + d) / 1000);
updateResourceCell(refs.m, m);
updateResourceCell(refs.c, c);
updateResourceCell(refs.d, d);
refs.p.textContent = formatNumberWithDots(p);
tm = addCapped(tm, m);
tc = addCapped(tc, c);
td = addCapped(td, d);
tp = addCapped(tp, p);
if (hasSubs) {
getSubRows(tbody, idx).forEach((sub) => {
const sr = sub.refs;
if (!sr) return;
const r = rangeOf(sr);
const s = geomSum(data.base, data.factor, r.from, r.to, rdc);
const sm = clampCalc(s.m * r.mult);
const sc = clampCalc(s.c * r.mult);
const sd = clampCalc(s.d * r.mult);
const sp = clampCalc((sm + sc + sd) / 1000);
updateResourceCell(sr.m, sm);
updateResourceCell(sr.c, sc);
updateResourceCell(sr.d, sd);
sr.p.textContent = formatNumberWithDots(sp);
tm = addCapped(tm, sm);
tc = addCapped(tc, sc);
td = addCapped(td, sd);
tp = addCapped(tp, sp);
});
}
});
const totalMetal = clampCalc(convertToMetal(tm, tc, td));
if (sumIds) {
updateResourceCell($(sumIds.m), tm);
updateResourceCell($(sumIds.c), tc);
updateResourceCell($(sumIds.d), td);
const pEl = $(sumIds.p);
if (pEl) pEl.textContent = formatNumberWithDots(tp);
const totalEl = $(sumIds.total);
if (totalEl) totalEl.textContent = formatNumberWithDots(totalMetal);
}
TOTALS[totalsKey] = { m: tm, c: tc, d: td, p: tp, total: totalMetal };
if (hasSubs) updateSubBadges(tbody);
scheduleGlobalUpdate();
}
function recalcLfTable(tbodyId, isBuilding) {
const tbody = $(tbodyId);
if (!tbody) return;
if (isSumAllTabsMode) { scheduleOverviewRebuild(); return; }
let tm = 0, tc = 0, td = 0, tp = 0;
let megalithLevel = 0, mrcLevel = 0, rsrRdc = 0;
if (currentLifeformRace === 'rocktal') {
megalithLevel = parseInputValue($('megalithLevel'));
mrcLevel = parseInputValue($('mrcLevel'));
rsrRdc = 0.0025 * parseInputValue($('runoLevel'));
} else {
const inputId = { humans: 'humansLevel', mechas: 'mechasLevel', kaelesh: 'kaeleshLevel' }[currentLifeformRace];
rsrRdc = 0.0025 * parseInputValue($(inputId));
}
const lfRange = (refs) => {
const fromRaw = sanitizeInput(refs.from.value);
const toRaw = sanitizeInput(refs.to.value);
let from = 0, to = 0;
if (fromRaw === '' && toRaw === '') from = to = 0;
else if (toRaw === '') { from = 0; to = parseNumberInput(fromRaw); }
else { from = parseNumberInput(fromRaw); to = Math.max(from, parseNumberInput(toRaw)); }
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
return { from, to };
};
getRowRefs(tbody).forEach((tr) => {
const refs = tr.refs;
if (!refs) return;
const techId = Number(tr.dataset.techId) || 0;
if (!techId || !LF_TECH_COSTS[techId]) {
updateResourceCell(refs.m, 0);
updateResourceCell(refs.c, 0);
updateResourceCell(refs.d, 0);
refs.p.textContent = '0';
return;
}
const main = lfRange(refs);
const planets = Math.max(1, parseInputValue(refs.planets) || 1);
const bldRdc = (isBuilding && currentLifeformRace === 'rocktal')
? 0.01 * megalithLevel + ((techId === 2001 || techId === 2002) ? 0.005 * mrcLevel : 0)
: 0;
const costOf = (from, to) => (to > from)
? (isBuilding ? getBuildCostLF(techId, from, to, 0, bldRdc) : getBuildCostLF(techId, from, to, rsrRdc, 0))
: [0, 0, 0];
const cost = costOf(main.from, main.to);
const m = clampCalc(cost[0] * planets);
const c = clampCalc(cost[1] * planets);
const d = clampCalc(cost[2] * planets);
const p = clampCalc((cost[0] + cost[1] + cost[2]) / 1000 * planets);
updateResourceCell(refs.m, m);
updateResourceCell(refs.c, c);
updateResourceCell(refs.d, d);
refs.p.textContent = formatNumberWithDots(p);
tm = addCapped(tm, m);
tc = addCapped(tc, c);
td = addCapped(td, d);
tp = addCapped(tp, p);
getSubRows(tbody, tr.dataset.index).forEach((sub) => {
const sr = sub.refs;
if (!sr) return;
const r = lfRange(sr);
const sPlanets = Math.max(1, parseInputValue(sr.planets) || 1);
const sc = costOf(r.from, r.to);
const sm = clampCalc(sc[0] * sPlanets);
const scr = clampCalc(sc[1] * sPlanets);
const sd = clampCalc(sc[2] * sPlanets);
const sp = clampCalc((sc[0] + sc[1] + sc[2]) / 1000 * sPlanets);
updateResourceCell(sr.m, sm);
updateResourceCell(sr.c, scr);
updateResourceCell(sr.d, sd);
sr.p.textContent = formatNumberWithDots(sp);
tm = addCapped(tm, sm);
tc = addCapped(tc, scr);
td = addCapped(td, sd);
tp = addCapped(tp, sp);
});
});
const suf = isBuilding ? 'LfB' : 'LfR';
const totalMetal = clampCalc(convertToMetal(tm, tc, td));
updateResourceCell($('sumMetal' + suf), tm);
updateResourceCell($('sumCrystal' + suf), tc);
updateResourceCell($('sumDeut' + suf), td);
const pEl = $('sumPoints' + suf);
if (pEl) pEl.textContent = formatNumberWithDots(tp);
const totalEl = $('sumTotalMetal' + suf);
if (totalEl) totalEl.textContent = formatNumberWithDots(totalMetal);
lfTotals[currentLifeformRace][isBuilding ? 'buildings' : 'research'] = { m: tm, c: tc, d: td, p: tp, total: totalMetal };
saveLfTotalsSoon();
updateSubBadges(tbody);
scheduleGlobalUpdate();
}
const recalcAllBuildings = () => recalcStandardTable('tbodyBuildings', BUILDINGS, { m: 'sumMetalB', c: 'sumCrystalB', d: 'sumDeutB', p: 'sumPointsB', total: 'sumTotalMetalB' });
const recalcAllMoonBuildings = () => recalcStandardTable('tbodyMoonBuildings', MOON_BUILDINGS, { m: 'sumMetalMoon', c: 'sumCrystalMoon', d: 'sumDeutMoon', p: 'sumPointsMoon', total: 'sumTotalMetalMoon' }, 'moonBuildings');
const recalcAllOrionBuildings = () => recalcStandardTable('tbodyOrionBuildings', ORION_BUILDINGS, { m: 'sumMetalO', c: 'sumCrystalO', d: 'sumDeutO', p: 'sumPointsO', total: 'sumTotalMetalO' }, 'orionBuildings');
const recalcAllLfBuildings = () => recalcLfTable('tbodyLfBuildings', true);
const recalcAllLfResearch = () => recalcLfTable('tbodyLfResearch', false);
function recalcAllResearch() {
const tbody = $('tbodyResearch');
if (!tbody) return;
if (isSumAllTabsMode) { scheduleOverviewRebuild(); return; }
let sm = 0, sc = 0, sd = 0, sp = 0, totalLevels = 0;
getRowRefs(tbody).forEach((tr) => {
const refs = tr.refs;
const idx = Number(tr.dataset.index) || 0;
const data = RESEARCH[idx];
if (!data || !refs) return;
const from = parseInputValue(refs.from);
const toRaw = sanitizeInput(refs.to.value);
let to = Math.max(from, toRaw === '' ? from : parseNumberInput(toRaw));
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
const k = getResearchDiscountPct(idx) / 100;
const sum = geomSum(data.base, data.factor, from, to, k);
const m = sum.m;
const c = sum.c;
const d = sum.d;
const p = sum.points;
updateResourceCell(refs.m, m);
updateResourceCell(refs.c, c);
updateResourceCell(refs.d, d);
refs.p.textContent = formatNumberWithDots(p);
if (refs.chip) {
const hint = refs.chip.dataset.hint || '';
const label = getResearchDiscountLabel(idx);
refs.chip.dataset.label = label;
refs.chip.textContent = label ? '−' + formatDiscountChip(label) + '%' : '';
refs.chip.title = label ? hint + ' −' + label + '%' : hint;
}
sm = addCapped(sm, m);
sc = addCapped(sc, c);
sd = addCapped(sd, d);
sp = addCapped(sp, p);
totalLevels += sum.levels;
});
const totalMetal = clampCalc(convertToMetal(sm, sc, sd));
updateResourceCell($('sumMetalR'), sm);
updateResourceCell($('sumCrystalR'), sc);
updateResourceCell($('sumDeutR'), sd);
const pEl = $('sumPointsR');
if (pEl) pEl.textContent = formatNumberWithDots(sp);
const totalEl = $('sumTotalMetalR');
if (totalEl) totalEl.textContent = formatNumberWithDots(totalMetal);
TOTALS.research = { m: sm, c: sc, d: sd, p: sp, total: totalMetal };
const perLevel = parseInputValue($('tmInput'));
const totalTM = clampCalc(perLevel * totalLevels * CONFIG.TM_PER_LEVEL_FACTOR);
const tmTotalEl = $('tmTotal');
if (tmTotalEl) tmTotalEl.textContent = normalizeLocalizedText(getDict().totalTMLabel || 'Итого:') + ' ' + formatNumberWithDots(totalTM);
scheduleGlobalUpdate();
}
const SUB_TABLES = {
tbodyBuildings: { key: KEYS.SUBROWS_BUILD, recalc: () => recalcAllBuildings(), source: 'buildings' },
tbodyMoonBuildings: { key: KEYS.SUBROWS_MOON, recalc: () => recalcAllMoonBuildings(), source: 'moon' },
tbodyOrionBuildings: { key: KEYS.SUBROWS_ORION, recalc: () => recalcAllOrionBuildings(), source: 'orion' },
tbodyLfBuildings: { base: KEYS.SUBROWS_LF_BUILD, recalc: () => recalcAllLfBuildings(), source: 'lfBuildings', get key() { return lfKey(this.base, currentLifeformRace); } },
tbodyLfResearch: { base: KEYS.SUBROWS_LF_RESEARCH, recalc: () => recalcAllLfResearch(), source: 'lfResearch', get key() { return lfKey(this.base, currentLifeformRace); } }
};
const SUB_KEY_BY_SOURCE = { buildings: KEYS.SUBROWS_BUILD, moon: KEYS.SUBROWS_MOON, orion: KEYS.SUBROWS_ORION };
RACES.forEach((r) => {
SUB_KEY_BY_SOURCE['lf ' + r + ' b'] = lfKey(KEYS.SUBROWS_LF_BUILD, r);
SUB_KEY_BY_SOURCE['lf ' + r + ' r'] = lfKey(KEYS.SUBROWS_LF_RESEARCH, r);
});
const SUB_TEXTS = {
ru: { add: 'Добавить подстроку (доп. диапазон уровней)', remove: 'Удалить подстроку', toggle: 'Клик по названию — свернуть/развернуть подстроки' },
en: { add: 'Add sub-row (extra level range)', remove: 'Remove sub-row', toggle: 'Click the name to collapse/expand sub-rows' }
};
const subT = (k) => (SUB_TEXTS[currentLang()] || SUB_TEXTS.en)[k];
const subCollapsed = new Set();
const subSaveTimers = {};
function injectSubrowStyles() {
if (document.getElementById('subrows-style')) return;
const st = document.createElement('style');
st.id = 'subrows-style';
st.textContent = '' +
'.name-cell--expandable{cursor:pointer;}' +
'.subrow-add-btn,.subrow-toggle-btn{margin-left:6px;min-width:20px;height:18px;padding:0 3px;font-family:var(--font-display);font-size:10px;font-weight:700;line-height:1;color:var(--crystal-bright);background:linear-gradient(180deg,#1a2a44,#13203a);border:1px solid var(--border-input);border-radius:4px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07);cursor:pointer;vertical-align:middle;}' +
'.subrow-add-btn:hover,.subrow-toggle-btn:hover{color:#fff;border-color:var(--accent-hover);background:linear-gradient(180deg,#223554,#182742);box-shadow:var(--glow-crystal),inset 0 1px 0 rgba(255,255,255,0.08);}' +
'.subrow-add-btn{opacity:0;visibility:hidden;pointer-events:none;transform:scale(0.6);transition:opacity 0.15s ease,transform 0.15s ease,visibility 0.15s,background var(--transition),border-color var(--transition),box-shadow var(--transition),color var(--transition);}' +
'tr:hover>td .subrow-add-btn,tr:focus-within>td .subrow-add-btn{opacity:1;visibility:visible;pointer-events:auto;transform:scale(1);}' +
'.subrow-toggle-btn{transition:background var(--transition),border-color var(--transition),box-shadow var(--transition),color var(--transition);}' +
'tr.sub-row>td{background:rgba(94,200,255,0.05);border-top:1px dashed rgba(94,200,255,0.25);}' +
'tr.sub-row:hover>td{background:rgba(94,200,255,0.10);}' +
'tr.sub-row .name-cell{padding-left:22px !important;color:var(--text-secondary);box-shadow:inset 3px 0 0 rgba(94,200,255,0.5);}' +
'tr.sub-row .name-cell .icon{width:18px !important;height:18px !important;opacity:0.85;}' +
'.sub-arrow{margin-right:6px;color:var(--crystal);font-weight:700;}' +
'.subrow-remove-btn{margin-left:8px;width:18px;height:18px;padding:0;font-size:10px;line-height:1;color:var(--danger);background:rgba(255,93,93,0.10);border:1px solid rgba(255,93,93,0.5);border-radius:4px;cursor:pointer;vertical-align:middle;}' +
'.subrow-remove-btn:hover{background:rgba(255,93,93,0.3);}' +
'tr.sub-row.sub-collapsed{display:none;}' +
'.ov-del-btn{margin-left:8px;width:18px;height:18px;padding:0;font-size:10px;line-height:1;color:var(--danger);background:rgba(255,93,93,0.10);border:1px solid rgba(255,93,93,0.5);border-radius:4px;cursor:pointer;vertical-align:middle;transition:background var(--transition),box-shadow var(--transition),transform var(--transition);}' +
'.ov-del-btn:hover{background:rgba(255,93,93,0.32);box-shadow:0 0 10px rgba(255,93,93,0.45);transform:scale(1.08);}' +
'.ov-del-btn:active{transform:scale(0.92);}' +
'.ov-undo-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);z-index:10006;display:flex;align-items:center;gap:12px;padding:9px 14px;background:rgba(14,22,38,0.97);border:1px solid rgba(255,93,93,0.5);border-radius:999px;box-shadow:0 14px 30px rgba(0,0,0,0.6);opacity:0;pointer-events:none;transition:opacity 0.18s ease,transform 0.18s ease;}' +
'.ov-undo-toast.show{opacity:1;transform:translateX(-50%) translateY(0);pointer-events:auto;}' +
'.ov-undo-toast span{font-size:12px;font-weight:600;color:var(--text-secondary);white-space:nowrap;}' +
'.ov-undo-btn{padding:4px 12px;font-family:var(--font-display);font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--crystal-bright);background:rgba(94,200,255,0.12);border:1px solid rgba(94,200,255,0.5);border-radius:999px;cursor:pointer;transition:background var(--transition);}' +
'.ov-undo-btn:hover{background:rgba(94,200,255,0.26);}' +
'@media (hover:none){.subrow-add-btn{opacity:1;visibility:visible;pointer-events:auto;transform:none;}}';
document.head.appendChild(st);
}
function loadSubrows(key) {
const d = safeJsonParse(safeGet(key, '{}'), {});
return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
}
function saveSubrows(tbodyId) {
if (isSumAllTabsMode) return;
const tbody = $(tbodyId);
const meta = SUB_TABLES[tbodyId];
if (!tbody || !meta) return;
const out = {};
tbody.querySelectorAll('tr.sub-row').forEach((tr) => {
const p = tr.dataset.parent;
const r = tr.refs || {};
(out[p] || (out[p] = [])).push({
from: parseInputValue(r.from),
to: parseInputValue(r.to),
planets: Math.max(1, parseInputValue(r.planets) || 1)
});
});
safeSet(meta.key, JSON.stringify(out));
}
function saveSubrowsSoon(tbodyId) {
clearTimeout(subSaveTimers[tbodyId]);
subSaveTimers[tbodyId] = setTimeout(() => saveSubrows(tbodyId), 250);
}
function saveAllSubrows() { Object.keys(SUB_TABLES).forEach(saveSubrows); }
function getSubRows(tbody, idx) {
return Array.from(tbody.querySelectorAll('tr.sub-row[data-parent="' + idx + '"]'));
}
function makeSubRow(tbodyId, parentIdx, rec) {
const tbody = $(tbodyId);
const parent = tbody.querySelector('tr[data-index="' + parentIdx + '"]');
if (!parent || !parent.refs) return null;
const name = parent.refs.nameText ? parent.refs.nameText.textContent : '';
const iconSrc = parent.refs.icon ? parent.refs.icon.getAttribute('src') : '';
const tr = document.createElement('tr');
tr.className = 'sub-row';
tr.dataset.parent = String(parentIdx);
const refs = {};
const tdName = document.createElement('td');
tdName.className = 'name-cell sub-name-cell';
const arrow = document.createElement('span');
arrow.className = 'sub-arrow';
arrow.textContent = '↳';
const img = makeIcon(iconSrc, name, 18);
refs.nameText = document.createTextNode(name);
const rm = document.createElement('button');
rm.type = 'button';
rm.className = 'subrow-remove-btn';
rm.textContent = '✕';
rm.title = subT('remove');
tdName.append(arrow, img, refs.nameText, rm);
tr.appendChild(tdName);
const mkLvl = (type, val) => {
const td = document.createElement('td');
const inp = document.createElement('input');
inp.type = 'text';
inp.className = 'lvl-input';
inp.dataset.type = type;
inp.value = val ? String(Math.min(CONFIG.MAX_LEVEL, val)) : '';
td.appendChild(inp);
tr.appendChild(td);
return inp;
};
refs.from = mkLvl('from', rec.from);
refs.to = mkLvl('to', rec.to);
if (SUB_TABLES[tbodyId].source !== 'orion') {
const td = document.createElement('td');
const pImg = document.createElement('img');
pImg.src = IMG.root + 'planet.png';
pImg.className = 'icon';
pImg.alt = '';
refs.planets = document.createElement('input');
refs.planets.type = 'text';
refs.planets.className = 'planet-input';
refs.planets.value = formatWithDotsRaw(Math.max(1, Number(rec.planets) || 1));
td.append(pImg, refs.planets);
tr.appendChild(td);
} else {
refs.planets = null;
}
refs.m = document.createElement('td');
refs.m.className = 'm';
refs.m.appendChild(resSpan('val-metal', 0));
refs.c = document.createElement('td');
refs.c.className = 'c';
refs.c.appendChild(resSpan('val-crystal', 0));
refs.d = document.createElement('td');
refs.d.className = 'd';
refs.d.appendChild(resSpan('val-deut', 0));
refs.p = document.createElement('td');
refs.p.className = 'p';
refs.p.textContent = '0';
tr.append(refs.m, refs.c, refs.d, refs.p);
tr.refs = refs;
return tr;
}
function insertSubRow(tbodyId, parentIdx, rec) {
const tbody = $(tbodyId);
const parent = tbody.querySelector('tr[data-index="' + parentIdx + '"]');
const tr = makeSubRow(tbodyId, parentIdx, rec || {});
if (!tr) return null;
let anchor = parent;
let n = parent.nextElementSibling;
while (n && n.classList.contains('sub-row') && n.dataset.parent === String(parentIdx)) { anchor = n; n = n.nextElementSibling; }
anchor.after(tr);
if (subCollapsed.has(tbodyId + ':' + parentIdx)) tr.classList.add('sub-collapsed');
attachLvlInputHandlers(tr);
if (tr.refs.planets) attachLiveThousandsFormatting('#' + tbodyId + ' .sub-row .planet-input');
return tr;
}
function addSubRow(tbodyId, parentIdx) {
const tr = insertSubRow(tbodyId, parentIdx, { from: 0, to: 0, planets: 1 });
if (!tr) return;
subCollapsed.delete(tbodyId + ':' + parentIdx);
getSubRows($(tbodyId), parentIdx).forEach((r) => r.classList.remove('sub-collapsed'));
saveSubrows(tbodyId);
SUB_TABLES[tbodyId].recalc();
updateSubBadges($(tbodyId));
if (tr.refs.from) tr.refs.from.focus();
}
function updateSubBadges(tbody) {
if (!tbody) return;
tbody.querySelectorAll('tr[data-index]').forEach((tr) => {
const addBtn = tr.querySelector('.subrow-add-btn');
const togBtn = tr.querySelector('.subrow-toggle-btn');
if (!addBtn && !togBtn) return;
const idx = tr.dataset.index;
const n = getSubRows(tbody, idx).length;
const collapsed = subCollapsed.has(tbody.id + ':' + idx);
if (addBtn) { addBtn.textContent = '＋'; addBtn.title = subT('add'); }
if (togBtn) {
togBtn.textContent = (collapsed ? '▸' : '▾') + n;
togBtn.title = subT('toggle');
togBtn.style.display = n > 0 ? '' : 'none';
}
if (tr.children[0]) tr.children[0].title = n > 0 ? subT('toggle') : '';
});
}
function toggleSubRows(tbodyId, idx) {
const tbody = $(tbodyId);
if (!tbody) return;
const subs = getSubRows(tbody, idx);
if (!subs.length) return;
const key = tbodyId + ':' + idx;
if (subCollapsed.has(key)) subCollapsed.delete(key); else subCollapsed.add(key);
subs.forEach((r) => r.classList.toggle('sub-collapsed', subCollapsed.has(key)));
updateSubBadges(tbody);
}
function decorateSubrows(tbodyId) {
const tbody = $(tbodyId);
const meta = SUB_TABLES[tbodyId];
if (!tbody || !meta) return;
const stored = loadSubrows(meta.key);
tbody.querySelectorAll('tr[data-index]').forEach((tr) => {
const idx = Number(tr.dataset.index);
const nameCell = tr.children[0];
if (nameCell && !nameCell.querySelector('.subrow-add-btn')) {
nameCell.classList.add('name-cell--expandable');
const tog = document.createElement('button');
tog.type = 'button';
tog.className = 'subrow-toggle-btn';
tog.style.display = 'none';
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'subrow-add-btn';
btn.textContent = '＋';
btn.title = subT('add');
nameCell.append(tog, btn);
nameCell.addEventListener('click', (e) => {
if (e.target.closest('button,input')) return;
toggleSubRows(tbodyId, idx);
});
}
const arr = stored[idx];
if (Array.isArray(arr)) arr.forEach((rec) => insertSubRow(tbodyId, idx, rec || {}));
});
if (!tbody.dataset.subBound) {
tbody.dataset.subBound = '1';
tbody.addEventListener('input', (e) => {
if (e.target.closest && e.target.closest('tr.sub-row')) saveSubrowsSoon(tbodyId);
});
tbody.addEventListener('click', (e) => {
const rm = e.target.closest('.subrow-remove-btn');
if (rm) {
const tr = rm.closest('tr.sub-row');
if (tr) tr.remove();
saveSubrows(tbodyId);
meta.recalc();
updateSubBadges(tbody);
return;
}
const tog = e.target.closest('.subrow-toggle-btn');
if (tog) {
e.stopPropagation();
const row = tog.closest('tr[data-index]');
if (row) toggleSubRows(tbodyId, Number(row.dataset.index));
return;
}
const add = e.target.closest('.subrow-add-btn');
if (add) {
e.stopPropagation();
const row = add.closest('tr[data-index]');
if (row) addSubRow(tbodyId, Number(row.dataset.index));
}
});
}
updateSubBadges(tbody);
meta.recalc();
}
function refreshSubrowLang() {
Object.keys(SUB_TABLES).forEach((id) => {
const tbody = $(id);
if (!tbody) return;
tbody.querySelectorAll('tr.sub-row').forEach((sub) => {
const parent = tbody.querySelector('tr[data-index="' + sub.dataset.parent + '"]');
if (parent && parent.refs && sub.refs && sub.refs.nameText) sub.refs.nameText.textContent = parent.refs.nameText.textContent;
const rm = sub.querySelector('.subrow-remove-btn');
if (rm) rm.title = subT('remove');
});
updateSubBadges(tbody);
});
}
function commitOverviewSubEdit(tr, ov, meta) {
const key = SUB_KEY_BY_SOURCE[meta.source];
if (!key) return;
const from = parseInputValue(ov.fromInput);
const toRaw = sanitizeInput(ov.toInput.value);
let to = Math.max(from, toRaw === '' ? from : parseNumberInput(toRaw));
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
ov.fromInput.value = formatWithDotsRaw(from);
ov.toInput.value = formatWithDotsRaw(to);
const planets = ov.planetsInput ? Math.max(1, parseInputValue(ov.planetsInput)) : 1;
if (ov.planetsInput) ov.planetsInput.value = formatWithDotsRaw(planets);
meta.planets = planets;
const data = loadSubrows(key);
const arr = Array.isArray(data[meta.storeIndex]) ? data[meta.storeIndex] : [];
if (to <= 0) {
arr.splice(meta.subIndex, 1);
if (arr.length) data[meta.storeIndex] = arr; else delete data[meta.storeIndex];
safeSet(key, JSON.stringify(data));
scheduleOverviewRebuild();
scheduleGlobalUpdate();
return;
}
arr[meta.subIndex] = { from, to, planets };
data[meta.storeIndex] = arr;
safeSet(key, JSON.stringify(data));
const cost = overviewRowCost(meta, from, to, planets);
ov.last = cost;
updateResourceCell(ov.mTd, cost.m);
updateResourceCell(ov.cTd, cost.c);
updateResourceCell(ov.dTd, cost.d);
ov.pTd.textContent = formatNumberWithDots(cost.p);
refreshOverviewCategoryTotals(meta.source);
scheduleGlobalUpdate();
}
function recalcAll() {
batchRecalc = true;
recalcAllBuildings();
recalcAllMoonBuildings();
recalcAllOrionBuildings();
recalcAllResearch();
recalcAllLfBuildings();
recalcAllLfResearch();
computeFleet();
computeDefense();
batchRecalc = false;
scheduleGlobalUpdate();
}
function summaryLabelCell(i18nKey, fallback) {
const td = document.createElement('td');
td.style.cssText = 'text-align:left;font-weight:bold;';
td.dataset.i18n = i18nKey;
td.textContent = normalizeLocalizedText(getDict()[i18nKey] || fallback);
return td;
}
function aggrSpanCell(cls, spanClass) {
const td = document.createElement('td');
td.className = cls;
td.appendChild(Object.assign(document.createElement('span'), { className: spanClass, textContent: '0' }));
return td;
}
function createQtyRow(unit, id, name, iconPath, qtyAttr, qtyValue) {
const row = document.createElement('tr');
row.setAttribute('data-row-id', id);
const refs = {};
const tdName = document.createElement('td');
tdName.className = 'name-cell';
tdName.style.textAlign = 'left';
tdName.appendChild(makeIcon(iconPath, name, 28));
const nameSpan = document.createElement('span');
nameSpan.className = 'ship-name';
nameSpan.textContent = name;
tdName.appendChild(nameSpan);
const tdQty = document.createElement('td');
const qtyInput = document.createElement('input');
qtyInput.type = 'text';
qtyInput.pattern = '[0-9.]';
qtyInput.value = qtyValue ? formatWithDotsRaw(qtyValue) : '';
qtyInput.dataset[qtyAttr] = id;
tdQty.appendChild(qtyInput);
const tdM = document.createElement('td');
tdM.appendChild(resSpan('val-metal', unit.metal));
const tdC = document.createElement('td');
tdC.appendChild(resSpan('val-crystal', unit.crystal));
const tdD = document.createElement('td');
tdD.appendChild(resSpan('val-deut', unit.deut));
const tdP = document.createElement('td');
tdP.className = 'p';
tdP.textContent = '0';
refs.qty = qtyInput;
refs.p = tdP;
refs.nameSpan = nameSpan;
row.refs = refs;
row.append(tdName, tdQty, tdM, tdC, tdD, tdP);
return { row, input: qtyInput };
}
function renderTable() {
const tableBody = document.querySelector('#shipsTable tbody');
if (!tableBody) return;
const qtyMap = safeJsonParse(safeGet(KEYS.SHIP_QTY, '{}'), {});
const dict = getDict();
const frag = document.createDocumentFragment();
fleetInputs = [];
fleetSummaryCells = {};
SHIPS.forEach((ship) => {
const name = normalizeLocalizedText(dict['ship_' + ship.id] || ship.id);
const { row, input } = createQtyRow(ship, ship.id, name, IMG.ships + ship.img, 'id', qtyMap[ship.id]);
fleetInputs.push(input);
frag.appendChild(row);
});
const trSum = document.createElement('tr');
trSum.className = 'summary-row regular-total-row';
const tdSumName = document.createElement('td');
tdSumName.style.cssText = 'text-align:left;font-weight:bold;';
tdSumName.dataset.i18n = 'total';
tdSumName.textContent = normalizeLocalizedText(dict.total || 'Итого');
const tdSM = document.createElement('td');
tdSM.className = 'm';
tdSM.id = 'sumMetalF';
tdSM.appendChild(resSpan('val-metal', 0));
const tdSC = document.createElement('td');
tdSC.className = 'c';
tdSC.id = 'sumCrystalF';
tdSC.appendChild(resSpan('val-crystal', 0));
const tdSD = document.createElement('td');
tdSD.className = 'd';
tdSD.id = 'sumDeutF';
tdSD.appendChild(resSpan('val-deut', 0));
const tdSP = document.createElement('td');
tdSP.className = 'p';
fleetSummaryCells.sumP = tdSP;
trSum.append(tdSumName, document.createElement('td'), tdSM, tdSC, tdSD, tdSP);
frag.appendChild(trSum);
const trTotal = document.createElement('tr');
trTotal.className = 'total-metal-row regular-total-row';
const tdTotalName = document.createElement('td');
tdTotalName.style.cssText = 'text-align:left;font-weight:bold;';
tdTotalName.dataset.i18n = 'totalInMetal';
tdTotalName.textContent = normalizeLocalizedText(dict.totalInMetal || 'Всего в металле');
const tdTotalM = document.createElement('td');
tdTotalM.className = 'm';
tdTotalM.colSpan = 4;
const totalSpan = document.createElement('span');
totalSpan.id = 'sumTotalMetalF';
totalSpan.textContent = '0';
tdTotalM.appendChild(totalSpan);
trTotal.append(tdTotalName, document.createElement('td'), tdTotalM);
frag.appendChild(trTotal);
const trSumAll = document.createElement('tr');
trSumAll.className = 'sum-all-tabs-row';
trSumAll.style.display = 'none';
trSumAll.append(
summaryLabelCell('sumAllTabs', dict.sumAllTabs || 'Сумма по всем вкладкам'),
document.createElement('td'),
aggrSpanCell('m', 'val-metal sum-all-tabs-metal'),
aggrSpanCell('c', 'val-crystal sum-all-tabs-crystal'),
aggrSpanCell('d', 'val-deut sum-all-tabs-deut'),
aggrSpanCell('p', 'sum-all-tabs-points')
);
frag.appendChild(trSumAll);
const trSumAllTotal = document.createElement('tr');
trSumAllTotal.className = 'sum-all-tabs-total-row';
trSumAllTotal.style.display = 'none';
const tdSumAllTotal = document.createElement('td');
tdSumAllTotal.className = 'm';
tdSumAllTotal.colSpan = 3;
tdSumAllTotal.appendChild(Object.assign(document.createElement('span'), { className: 'sum-all-tabs-total', textContent: '0' }));
trSumAllTotal.append(
summaryLabelCell('totalInMetal', dict.totalInMetal || 'Всего в металле'),
document.createElement('td'),
tdSumAllTotal,
document.createElement('td')
);
frag.appendChild(trSumAllTotal);
tableBody.replaceChildren(frag);
fleetTableBuilt = true;
cachedAggrRows = null;
insertTransportRowsAfterTotal('sumTotalMetalF', dict, 6, 'fleet');
attachLiveThousandsFormatting('input[data-id]');
if (!tableBody.dataset.fleetInputBound) {
tableBody.dataset.fleetInputBound = '1';
tableBody.addEventListener('input', debounce((e) => {
if (e.target.matches('input[data-id]')) {
saveShipQuantities();
computeFleet();
}
}, 150));
}
}
function renderDefenseTable() {
const tableBody = $('tbodyDefense');
if (!tableBody) return;
const qtyMap = safeJsonParse(safeGet(KEYS.DEFENSE_QTY, '{}'), {});
const dict = getDict();
const frag = document.createDocumentFragment();
defenseInputs = [];
DEFENSE.forEach((def) => {
const name = normalizeLocalizedText(dict['defense_' + def.id] || def.id);
const { row, input } = createQtyRow(def, def.id, name, IMG.defense + def.img, 'defId', qtyMap[def.id]);
defenseInputs.push(input);
frag.appendChild(row);
});
tableBody.replaceChildren(frag);
defenseTableBuilt = true;
invalidateRows(tableBody);
insertTransportRowsAfterTotal('sumTotalMetalDef', dict, 6, 'defense');
attachLiveThousandsFormatting('#tbodyDefense input[data-def-id]');
if (!tableBody.dataset.defenseInputBound) {
tableBody.dataset.defenseInputBound = '1';
tableBody.addEventListener('input', debounce((e) => {
if (e.target.matches('input[data-def-id]')) {
saveDefenseQuantities();
computeDefense();
}
}, 150));
}
}
function computeQtyTable(inputs, unitMap, sums, totalsKey, getPointsEl) {
let fm = 0, fc = 0, fd = 0, fp = 0;
inputs.forEach((inp) => {
const tr = inp.closest('tr');
const refs = tr ? tr.refs : null;
const qty = parseInputValue(inp);
if (qty <= 0) {
if (document.activeElement !== inp) inp.value = '';
if (refs) refs.p.textContent = '0';
return;
}
const unit = unitMap[inp.dataset.id || inp.dataset.defId];
if (!unit) return;
fm = addCapped(fm, clampCalc(qty * unit.metal));
fc = addCapped(fc, clampCalc(qty * unit.crystal));
fd = addCapped(fd, clampCalc(qty * unit.deut));
if (document.activeElement !== inp) inp.value = formatWithDotsRaw(qty);
const pts = clampCalc(((unit.metal + unit.crystal + unit.deut) / 1000) * qty);
if (refs) refs.p.textContent = formatNumberWithDots(pts);
fp = addCapped(fp, pts);
});
const totalMetal = clampCalc(convertToMetal(fm, fc, fd));
updateResourceCell($(sums.m), fm);
updateResourceCell($(sums.c), fc);
updateResourceCell($(sums.d), fd);
const pEl = getPointsEl();
if (pEl) pEl.textContent = formatNumberWithDots(fp);
const totalSpan = $(sums.total);
if (totalSpan) totalSpan.textContent = formatNumberWithDots(totalMetal);
TOTALS[totalsKey] = { m: fm, c: fc, d: fd, p: fp, total: totalMetal };
scheduleGlobalUpdate();
}
const computeFleet = () => computeQtyTable(fleetInputs, SHIP_MAP, { m: 'sumMetalF', c: 'sumCrystalF', d: 'sumDeutF', total: 'sumTotalMetalF' }, 'fleet', () => fleetSummaryCells.sumP);
const computeDefense = () => computeQtyTable(defenseInputs, DEFENSE_MAP, { m: 'sumMetalDef', c: 'sumCrystalDef', d: 'sumDeutDef', total: 'sumTotalMetalDef' }, 'defense', () => $('sumPointsDef'));
function saveQtyTable(inputs, attr, key) {
const qtyMap = {};
inputs.forEach((inp) => { qtyMap[inp.dataset[attr]] = parseInputValue(inp); });
safeSet(key, JSON.stringify(qtyMap));
}
const saveShipQuantities = () => saveQtyTable(fleetInputs, 'id', KEYS.SHIP_QTY);
const saveDefenseQuantities = () => saveQtyTable(defenseInputs, 'defId', KEYS.DEFENSE_QTY);
function restoreQtyTable(inputs, attr, key) {
const qtyMap = safeJsonParse(safeGet(key, '{}'), {});
inputs.forEach((inp) => {
const q = Number(qtyMap[inp.dataset[attr]]) || 0;
inp.value = q > 0 ? formatWithDotsRaw(q) : '';
});
}
const restoreFleetQtyInputs = () => restoreQtyTable(fleetInputs, 'id', KEYS.SHIP_QTY);
const restoreDefenseQtyInputs = () => restoreQtyTable(defenseInputs, 'defId', KEYS.DEFENSE_QTY);
function attachLiveThousandsFormatting(selector) {
document.querySelectorAll(selector).forEach((inp) => {
if (inp.thousandsBound) return;
inp.thousandsBound = true;
inp.addEventListener('input', function () {
const rawBefore = this.value.slice(0, this.selectionStart || 0);
const leftDigits = rawBefore.replace(/[^0-9]/g, '').length;
const formatted = formatWithDotsRaw(sanitizeInput(this.value));
this.value = formatted;
let pos = 0, seen = 0;
for (let i = 0; i < formatted.length; i++) {
if (/\d/.test(formatted[i])) seen++;
pos++;
if (seen >= leftDigits) break;
}
try { this.setSelectionRange(pos, pos); } catch (e) {}
});
inp.addEventListener('blur', function () {
if (this.value === '' || this.value === '-') { this.value = ''; return; }
const num = parseNumberInput(this.value);
this.value = num === 0 ? '' : formatWithDotsRaw(num);
this.dispatchEvent(new Event('change', { bubbles: true }));
});
inp.addEventListener('keydown', function (e) {
if (e.ctrlKey || e.metaKey) return;
const allowed = ['Backspace', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Delete', 'Tab', 'Home', 'End'];
if (allowed.includes(e.key) || (e.key >= '0' && e.key <= '9') || ['-', '.', ','].includes(e.key)) return;
e.preventDefault();
});
inp.addEventListener('paste', function (e) {
e.preventDefault();
const clipboard = e.clipboardData || window.clipboardData;
const text = clipboard ? clipboard.getData('text') : '';
const start = this.selectionStart || 0;
const end = this.selectionEnd || start;
const oldLeft = this.value.slice(0, start);
const oldRight = this.value.slice(end);
const inserted = sanitizeInput(text);
const next = formatWithDotsRaw(oldLeft + inserted + oldRight);
this.value = next;
const targetDigits = (oldLeft + inserted).replace(/[^0-9]/g, '').length;
let pos = 0, seen = 0;
while (pos < next.length && seen < targetDigits) {
if (/\d/.test(next[pos])) seen++;
pos++;
}
try { this.setSelectionRange(pos, pos); } catch (err) {}
this.dispatchEvent(new Event('change', { bubbles: true }));
});
});
}
function attachLvlInputHandlers(scope) {
(scope || document).querySelectorAll('.lvl-input').forEach((inp) => {
if (inp.lvlBound) return;
inp.lvlBound = true;
const restrict = (el) => {
const val = sanitizeInput(el.value);
if (val === '') return;
el.value = String(Math.min(Number(val), CONFIG.MAX_LEVEL));
};
inp.addEventListener('input', () => restrict(inp));
inp.addEventListener('blur', function () { restrict(inp); inp.dispatchEvent(new Event('change', { bubbles: true })); });
inp.addEventListener('paste', function (e) {
e.preventDefault();
const clipboard = e.clipboardData || window.clipboardData;
const num = Number(sanitizeInput(clipboard ? clipboard.getData('text') : ''));
inp.value = String(Number.isNaN(num) || num < 0 ? 0 : Math.min(num, CONFIG.MAX_LEVEL));
inp.dispatchEvent(new Event('input', { bubbles: true }));
inp.dispatchEvent(new Event('change', { bubbles: true }));
});
});
}
function attachBonusInputHandlers() {
BONUS_INPUT_IDS.forEach((id) => {
const el = $(id);
if (!el || el.bonusBound) return;
const handler = debounceAdaptive(() => {
if (['humansLevel', 'mechasLevel', 'kaeleshLevel', 'runoLevel'].includes(id)) recalcAllLfResearch();
else if (id === 'megalithLevel') recalcAllLfBuildings();
else if (id === 'mrcLevel') { recalcAllBuildings(); recalcAllLfBuildings(); }
safeSet(bonusKey(id), String(parseInputValue(el)));
}, 150, 300);
el.addEventListener('input', handler);
el.addEventListener('change', handler);
el.addEventListener('blur', handler);
el.bonusBound = true;
});
}
function attachInputsHandlers() {
if (inputsHandlersAttached) return;
inputsHandlersAttached = true;
const setupTable = (tbodyId, recalcFn, storageKey) => {
const tbody = $(tbodyId);
if (!tbody) return;
const persist = () => {
const key = typeof storageKey === 'function' ? storageKey() : storageKey;
if (!key) return;
const rowEls = getRowRefs(tbody);
if (!rowEls.length) return;
const rows = rowEls.map((tr) => {
const refs = tr.refs || {};
return { from: parseInputValue(refs.from), to: parseInputValue(refs.to), planets: parseInputValue(refs.planets) || 1 };
});
safeSetIdle(key, JSON.stringify(rows));
};
const onInput = debounceAdaptive((e) => {
if (e.target.matches('.lvl-input,.planet-input')) {
recalcFn();
persist();
}
}, 150, 300);
tbody.addEventListener('input', (e) => {
if (isSumAllTabsMode) return;
if (e.target.closest && e.target.closest('tr.overview-list-row')) return;
onInput(e);
});
};
setupTable('tbodyBuildings', recalcAllBuildings, KEYS.INPUTS_BUILD);
setupTable('tbodyResearch', recalcAllResearch, KEYS.INPUTS_RESEARCH);
setupTable('tbodyMoonBuildings', recalcAllMoonBuildings, KEYS.INPUTS_MOON_BUILD);
setupTable('tbodyOrionBuildings', recalcAllOrionBuildings, KEYS.INPUTS_ORION_BUILD);
setupTable('tbodyLfBuildings', recalcAllLfBuildings, () => lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace));
setupTable('tbodyLfResearch', recalcAllLfResearch, () => lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace));
const tmEl = $('tmInput');
if (tmEl) {
tmEl.addEventListener('input', debounceAdaptive(recalcAllResearch, 150, 300));
tmEl.addEventListener('blur', recalcAllResearch);
tmEl.addEventListener('change', () => safeSet(KEYS.TM, tmEl.value));
}
const boxEl = $('boxValue');
if (boxEl) {
const onBoxChange = debounceAdaptive(() => {
safeSetIdle(KEYS.BOXES, JSON.stringify({ boxValue: parseInputValue(boxEl) }));
scheduleGlobalUpdate();
}, 150, 300);
boxEl.addEventListener('input', onBoxChange);
boxEl.addEventListener('change', onBoxChange);
}
const sel = $('lifeformSelect');
if (sel) {
sel.addEventListener('change', (e) => {
BONUS_INPUT_IDS.forEach((id) => { const el = $(id); if (el) safeSet(bonusKey(id), el.value); });
persistLfInputs();
saveLfTotals();
saveAllSubrows();
currentLifeformRace = normalizeRace(e.target.value);
safeSet(KEYS.LF_RACE, currentLifeformRace);
if (sel._raceMenuRefresh) sel._raceMenuRefresh();
calcCache.clear();
updateLfBonusesVisibility(currentLifeformRace);
buildRowsLfBuildings();
buildRowsLfResearch();
restoreInputRowsFromSelector('#tbodyLfBuildings tr[data-index]', lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace));
restoreInputRowsFromSelector('#tbodyLfResearch tr[data-index]', lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace));
recalcAllLfBuildings();
recalcAllLfResearch();
});
}
document.querySelectorAll('#tabsLeft .tab-btn').forEach((btn) => {
btn.addEventListener('click', (ev) => { ev.stopPropagation(); setActiveTab(btn.dataset.tab); });
});
document.querySelectorAll('.building-subtab-btn').forEach((btn) => {
btn.addEventListener('click', (ev) => { ev.stopPropagation(); activateBuildingSubtab(btn.dataset.buildingTab); });
});
document.querySelectorAll('.fleet-subtab-btn').forEach((btn) => {
btn.addEventListener('click', (ev) => { ev.stopPropagation(); activateFleetSubtab(btn.dataset.fleetTab); });
});
document.querySelectorAll('.lf-subtab-btn').forEach((btn) => {
btn.addEventListener('click', (ev) => {
ev.stopPropagation();
activateLfSubtab(btn.dataset.subtab);
safeSet('og_calc_active_lf_subtab_v1', btn.dataset.subtab);
});
});
const langToggle = $('langToggle');
const langMenu = $('langDropdownMenu');
if (langToggle && langMenu) {
langMenu.setAttribute('role', 'menu');
langMenu.innerHTML = '';
Object.keys(LANGUAGES).forEach((code) => {
const option = document.createElement('div');
option.className = 'lang-option';
option.dataset.lang = code;
option.setAttribute('role', 'menuitem');
option.setAttribute('tabindex', '0');
const icon = makeIcon('images/languages/' + code + '.png', LANGUAGES[code], 18);
icon.style.marginRight = '6px';
const label = document.createElement('span');
label.className = 'lang-text';
label.textContent = LANGUAGES[code];
option.append(icon, label);
langMenu.appendChild(option);
const activate = (e) => { e.stopPropagation(); e.preventDefault(); applyLang(code); toggleLangMenu(false); };
option.addEventListener('click', activate);
option.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') activate(e); });
});
setLangLabel(currentLang());
langToggle.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); toggleLangMenu(); });
document.addEventListener('click', (e) => { if (!langMenu.contains(e.target) && !langToggle.contains(e.target)) toggleLangMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && langMenu.style.display === 'flex') toggleLangMenu(false); });
}
attachBonusInputHandlers();
}
function toggleLangMenu(force) {
const langMenu = $('langDropdownMenu');
const langToggle = $('langToggle');
if (!langMenu || !langToggle) return;
const open = force !== undefined ? force : langMenu.style.display !== 'flex';
langMenu.style.display = open ? 'flex' : 'none';
langToggle.setAttribute('aria-expanded', String(open));
}
function setLangLabel(code) {
const el = $('currentLang');
if (!el) return;
el.innerHTML = '';
const icon = makeIcon('images/languages/' + code + '.png', LANGUAGES[code] || code.toUpperCase(), 18);
icon.style.marginRight = '4px';
const label = document.createElement('span');
label.className = 'lang-text';
label.textContent = LANGUAGES[code] || code.toUpperCase();
el.append(icon, label);
}
const saveLfTotals = () => safeSet(KEYS.LF_TOTALS, JSON.stringify(lfTotals));
function saveLfTotalsSoon() {
if (lfTotalsSavePending) return;
lfTotalsSavePending = true;
scheduleIdle(() => {
lfTotalsSavePending = false;
safeSet(KEYS.LF_TOTALS, JSON.stringify(lfTotals));
});
}
function loadLfTotals() {
const data = safeJsonParse(safeGet(KEYS.LF_TOTALS, 'null'), null);
if (!data || typeof data !== 'object') return;
RACES.forEach((race) => {
if (!data[race]) return;
['buildings', 'research'].forEach((kind) => {
if (data[race][kind]) {
lfTotals[race][kind] = ['m', 'c', 'd', 'p', 'total'].reduce((acc, f) => {
const n = Number(data[race][kind][f]) || 0;
acc[f] = Number.isFinite(n) ? Math.min(Math.max(0, n), MAX_CALC_VALUE) : 0;
return acc;
}, {});
}
});
});
}
function collectRowData(selector) {
return Array.from(document.querySelectorAll(selector)).map((tr) => {
const refs = tr.refs || {};
return { from: parseInputValue(refs.from), to: parseInputValue(refs.to), planets: parseInputValue(refs.planets) || 1 };
});
}
function persistLfInputs() {
const buildRows = collectRowData('#tbodyLfBuildings tr[data-index]');
const researchRows = collectRowData('#tbodyLfResearch tr[data-index]');
if (buildRows.length) safeSet(lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace), JSON.stringify(buildRows));
if (researchRows.length) safeSet(lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace), JSON.stringify(researchRows));
}
function saveInputRowsFromSelector(selector, key) {
const rows = collectRowData(selector);
if (rows.length) safeSet(key, JSON.stringify(rows));
}
function saveAllInputsBeforeSwitch() {
if (isSumAllTabsMode) return;
saveInputRowsFromSelector('#tbodyBuildings tr[data-index]', KEYS.INPUTS_BUILD);
saveInputRowsFromSelector('#tbodyResearch tr[data-index]', KEYS.INPUTS_RESEARCH);
saveInputRowsFromSelector('#tbodyMoonBuildings tr[data-index]', KEYS.INPUTS_MOON_BUILD);
saveInputRowsFromSelector('#tbodyOrionBuildings tr[data-index]', KEYS.INPUTS_ORION_BUILD);
saveInputRowsFromSelector('#tbodyLfBuildings tr[data-index]', lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace));
saveInputRowsFromSelector('#tbodyLfResearch tr[data-index]', lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace));
saveShipQuantities();
saveDefenseQuantities();
saveAllSubrows();
safeSet(KEYS.BOXES, JSON.stringify({ boxValue: parseInputValue($('boxValue')) }));
const tmInput = $('tmInput');
if (tmInput) safeSet(KEYS.TM, tmInput.value);
BONUS_INPUT_IDS.forEach((id) => { const el = $(id); if (el) safeSet(bonusKey(id), el.value); });
}
function restoreInputRowsFromSelector(selector, key) {
const data = safeJsonParse(safeGet(key, 'null'), null);
if (!Array.isArray(data)) return;
document.querySelectorAll(selector).forEach((tr, i) => {
if (!data[i]) return;
const refs = tr.refs || {};
if (refs.from) refs.from.value = data[i].from ? String(Math.min(CONFIG.MAX_LEVEL, data[i].from)) : '';
if (refs.to) refs.to.value = data[i].to ? String(Math.min(CONFIG.MAX_LEVEL, data[i].to)) : '';
if (refs.planets) refs.planets.value = data[i].planets ? formatWithDotsRaw(data[i].planets) : '1';
});
}
function restoreAllInputsAfterSwitch() {
restoreInputRowsFromSelector('#tbodyBuildings tr[data-index]', KEYS.INPUTS_BUILD);
restoreInputRowsFromSelector('#tbodyResearch tr[data-index]', KEYS.INPUTS_RESEARCH);
restoreInputRowsFromSelector('#tbodyMoonBuildings tr[data-index]', KEYS.INPUTS_MOON_BUILD);
restoreInputRowsFromSelector('#tbodyOrionBuildings tr[data-index]', KEYS.INPUTS_ORION_BUILD);
restoreInputRowsFromSelector('#tbodyLfBuildings tr[data-index]', lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace));
restoreInputRowsFromSelector('#tbodyLfResearch tr[data-index]', lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace));
restoreFleetQtyInputs();
restoreDefenseQtyInputs();
const boxes = safeJsonParse(safeGet(KEYS.BOXES, '{}'), {});
const boxEl = $('boxValue');
if (boxes.boxValue && boxEl) boxEl.value = formatWithDotsRaw(boxes.boxValue);
const tmEl = $('tmInput');
if (tmEl) {
const tmSaved = safeGet(KEYS.TM, null);
if (tmSaved !== null && tmSaved !== '' && parseNumberInput(tmSaved) > 0) tmEl.value = tmSaved;
}
BONUS_INPUT_IDS.forEach((id) => {
const saved = safeGet(bonusKey(id), null);
if (saved !== null && $(id)) $(id).value = String(parseNumberInput(saved));
});
}
function migrateLegacyKeys() {
RACES.forEach((race) => {
migrateKey('og_calc_inputs_research_v1 ' + race, lfKey(KEYS.LF_INPUTS_RESEARCH, race));
migrateKey(KEYS.LF_INPUTS_BUILD + ' ' + race, lfKey(KEYS.LF_INPUTS_BUILD, race));
migrateKey(KEYS.LF_INPUTS_RESEARCH + '_' + race, lfKey(KEYS.LF_INPUTS_RESEARCH, race));
});
BONUS_INPUT_IDS.forEach((id) => migrateKey('og_calc' + id, bonusKey(id)));
}
const BUILDING_SUBTAB_CONTENT = { planet: 'planetBuildingsContent', moon: 'moonBuildingsContent', orion: 'orionBuildingsContent' };
function activateBuildingSubtab(tab, skipRecalc = false) {
if (!BUILDING_SUBTAB_CONTENT[tab]) tab = 'planet';
document.querySelectorAll('.building-subtab-btn').forEach((b) => b.classList.toggle('active', b.dataset.buildingTab === tab));
Object.entries(BUILDING_SUBTAB_CONTENT).forEach(([key, id]) => {
const el = $(id);
if (el) el.classList.toggle('active', key === tab);
});
if (!skipRecalc) {
if (tab === 'moon') recalcAllMoonBuildings();
else if (tab === 'orion') recalcAllOrionBuildings();
else recalcAllBuildings();
}
safeSet('og_calc_active_building_tab', tab);
}
function activateFleetSubtab(tab, skipRecalc = false) {
if (tab !== 'defense') tab = 'fleet';
document.querySelectorAll('.fleet-subtab-btn').forEach((b) => b.classList.toggle('active', b.dataset.fleetTab === tab));
const ships = $('fleetShipsContent');
const def = $('fleetDefenseContent');
if (ships) ships.classList.toggle('active', tab === 'fleet');
if (def) def.classList.toggle('active', tab === 'defense');
if (!skipRecalc) {
if (tab === 'defense') { if (!defenseTableBuilt) renderDefenseTable(); computeDefense(); }
else { if (!fleetTableBuilt) renderTable(); computeFleet(); }
}
safeSet('og_calc_active_fleet_subtab', tab);
}
const getActiveTab = () => {
const el = document.querySelector('.tab-btn.active');
return el ? el.dataset.tab : 'buildings';
};
function activateLfSubtab(sub, skipRecalc = false) {
let target = sub;
if (!document.querySelector('.lf-subtab-btn[data-subtab="' + target + '"]')) target = 'lf-buildings';
document.querySelectorAll('.lf-subtab-btn').forEach((b) => b.classList.toggle('active', b.dataset.subtab === target));
const b = $('lf-buildings');
const r = $('lf-research');
if (b) b.classList.toggle('active', target === 'lf-buildings');
if (r) r.classList.toggle('active', target === 'lf-research');
if (!skipRecalc) (target === 'lf-research' ? recalcAllLfResearch : recalcAllLfBuildings)();
}
function setActiveTab(tab, skipRecalc = false) {
document.querySelectorAll('.tab-btn').forEach((b) => {
const isActive = b.dataset.tab === tab;
b.classList.toggle('active', isActive);
b.setAttribute('aria-selected', isActive ? 'true' : 'false');
b.setAttribute('tabindex', isActive ? '0' : '-1');
});
const elMap = { buildings: 'tabBuildings', research: 'tabResearch', fleet: 'tabFleet', lifeforms: 'tabLifeforms', houses: 'tabHouses' };
Object.keys(elMap).forEach((t) => { const el = $(elMap[t]); if (el) el.classList.toggle('active', t === tab); });
if (tab === 'houses' && typeof window.initHousesUI === 'function') window.initHousesUI();
if (tab === 'lifeforms') {
const activeSub = document.querySelector('.lf-subtab-btn.active');
activateLfSubtab(activeSub ? activeSub.dataset.subtab : 'lf-buildings', skipRecalc);
} else if (tab === 'fleet') {
const activeSub = document.querySelector('.fleet-subtab-btn.active');
activateFleetSubtab(activeSub ? activeSub.dataset.fleetTab : 'fleet', skipRecalc);
} else if (!skipRecalc) {
if (tab === 'buildings') recalcAllBuildings();
else if (tab === 'research') recalcAllResearch();
}
if (!skipRecalc) scheduleGlobalUpdate();
safeSet(KEYS.ACTIVE_TAB, tab);
}
function applyLang(lang, skipRebuild = false) {
if (!lang || !LANGUAGES[lang]) return;
if (currentLang() === lang && !skipRebuild) return;
safeSet(KEYS.LANG, lang);
const dict = getDict();
document.documentElement.lang = dict.locale || lang;
applyI18nAttributes();
document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
const key = btn.dataset.view === 'costs' ? 'tabBuildings' : btn.dataset.view === 'expeditions' ? 'tabExpeditions' : btn.dataset.view === 'houses' ? 'tabHouses' : '';
if (key && dict[key]) btn.textContent = normalizeLocalizedText(dict[key]);
});
const lfSelect = $('lifeformSelect');
if (lfSelect) {
lfSelect.querySelectorAll('option').forEach((opt) => { if (dict[opt.value]) opt.textContent = normalizeLocalizedText(dict[opt.value]); });
if (dict.lfSelectLabel) lfSelect.setAttribute('aria-label', normalizeLocalizedText(dict.lfSelectLabel));
}
setLangLabel(lang);
updateThemeSelectLang();
document.querySelectorAll('.race-dropdown-native').forEach((sel) => { if (sel._raceMenuRefresh) sel._raceMenuRefresh(); });
if (skipRebuild) return;
calcCache.clear();
updateAllTableNamesOnly();
if (isSumAllTabsMode) buildOverviewRows();
updateLfBonusesVisibility(currentLifeformRace);
scheduleGlobalUpdate();
if (typeof window.updateExpeditionsLang === 'function') window.updateExpeditionsLang();
if (typeof window.updateHousesLang === 'function') window.updateHousesLang();
}
function initHousesSafe() {
if (typeof window.initHousesUI === 'function') {
window.initHousesUI();
if (typeof window.forceHousesRender === 'function') window.forceHousesRender();
return true;
}
return false;
}
function switchView(newView) {
if (newView === 'houses') newView = 'costs';
document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === newView));
const tableWrapper = $('tableWrapper');
const expWrapper = $('expeditionsWrapper');
if (tableWrapper) tableWrapper.style.display = newView === 'costs' ? 'block' : 'none';
if (expWrapper) expWrapper.style.display = newView === 'expeditions' ? 'block' : 'none';
if (newView === 'expeditions') {
if (typeof window.initExpeditionUI === 'function') window.initExpeditionUI();
if (window.panZoomExpeditions) window.panZoomExpeditions.applyTransform();
} else {
if (window.panZoomMain) window.panZoomMain.applyTransform();
updateTransportNeededRows();
}
safeSet('og_calc_active_view', newView);
updateBackgroundVideo();
}
function getSumAllTabsMetalValue() {
let total = 0;
baseTotalsList().forEach((t) => { total = addCapped(total, t.total); });
Object.values(lfTotals).forEach((race) => {
total = addCapped(total, (race.buildings && race.buildings.total) || 0);
total = addCapped(total, (race.research && race.research.total) || 0);
});
return total;
}
function getCurrentTotalMetalValue() {
const active = getActiveTab();
if (active === 'buildings') {
const sub = document.querySelector('.building-subtab-btn.active');
const t = sub && sub.dataset.buildingTab;
return (t === 'moon' ? TOTALS.moonBuildings : t === 'orion' ? TOTALS.orionBuildings : TOTALS.buildings).total;
}
if (active === 'research') return TOTALS.research.total;
if (active === 'fleet') {
const sub = document.querySelector('.fleet-subtab-btn.active');
return (sub && sub.dataset.fleetTab === 'defense') ? TOTALS.defense.total : TOTALS.fleet.total;
}
if (active === 'lifeforms') {
const sub = document.querySelector('.lf-subtab-btn.active');
const t = lfTotals[currentLifeformRace][(sub && sub.dataset.subtab === 'lf-research') ? 'research' : 'buildings'];
return t ? t.total : 0;
}
return 0;
}
function getAggrRows() {
if (!cachedAggrRows) {
cachedAggrRows = {
sumRows: Array.from(document.querySelectorAll('.sum-all-tabs-row,.sum-all-tabs-total-row')),
regularRows: Array.from(document.querySelectorAll('.regular-total-row,.summary-row,.total-metal-row')),
metal: Array.from(document.querySelectorAll('.sum-all-tabs-metal')),
crystal: Array.from(document.querySelectorAll('.sum-all-tabs-crystal')),
deut: Array.from(document.querySelectorAll('.sum-all-tabs-deut')),
points: Array.from(document.querySelectorAll('.sum-all-tabs-points')),
total: Array.from(document.querySelectorAll('.sum-all-tabs-total'))
};
}
return cachedAggrRows;
}
function updateSumAllTabsRows() {
if (batchRecalc) return;
const show = isSumAllTabsMode;
const rows = getAggrRows();
rows.sumRows.forEach((r) => { r.style.display = show ? '' : 'none'; });
rows.regularRows.forEach((r) => { r.style.display = show ? 'none' : ''; });
if (!show) return;
const totals = { m: 0, c: 0, d: 0, p: 0 };
baseTotalsList().forEach((t) => {
totals.m = addCapped(totals.m, t.m);
totals.c = addCapped(totals.c, t.c);
totals.d = addCapped(totals.d, t.d);
totals.p = addCapped(totals.p, t.p);
});
Object.values(lfTotals).forEach((race) => {
['buildings', 'research'].forEach((kind) => {
const t = race[kind];
if (!t) return;
totals.m = addCapped(totals.m, t.m || 0);
totals.c = addCapped(totals.c, t.c || 0);
totals.d = addCapped(totals.d, t.d || 0);
totals.p = addCapped(totals.p, t.p || 0);
});
});
const totalMetal = clampCalc(convertToMetal(totals.m, totals.c, totals.d));
rows.metal.forEach((el) => { el.textContent = formatNumberWithDots(totals.m); });
rows.crystal.forEach((el) => { el.textContent = formatNumberWithDots(totals.c); });
rows.deut.forEach((el) => { el.textContent = formatNumberWithDots(totals.d); });
rows.points.forEach((el) => { el.textContent = formatNumberWithDots(totals.p); });
rows.total.forEach((el) => { el.textContent = formatNumberWithDots(totalMetal); });
}
function getLfRaceDiscounts(race) {
const stored = (id) => parseNumberInput(safeGet(bonusKey(id), '0'));
if (race === 'rocktal') return { bld: 0.01 * stored('megalithLevel'), rsr: 0.0025 * stored('runoLevel'), mrc: 0.005 * stored('mrcLevel') };
const map = { humans: 'humansLevel', mechas: 'mechasLevel', kaelesh: 'kaeleshLevel' };
return { bld: 0, rsr: 0.0025 * stored(map[race]), mrc: 0 };
}
function overviewStoredRows(key, dataArray, order, opts = {}) {
const data = safeJsonParse(safeGet(key, 'null'), null);
if (!Array.isArray(data)) return [];
const dict = getDict();
const names = opts.research
? (window.getResearchNames ? window.getResearchNames(currentLang()) : [])
: (window.getBuildingNames ? window.getBuildingNames(currentLang()) : []);
const useMrc = opts.buildings && !opts.moon && !opts.orion && currentLifeformRace === 'rocktal';
const mrcLevel = useMrc ? parseNumberInput(safeGet(bonusKey('mrcLevel'), '0')) : 0;
const source = opts.orion ? 'orion' : opts.moon ? 'moon' : opts.research ? 'research' : 'buildings';
const subMap = {};
subMap[KEYS.INPUTS_BUILD] = { sk: KEYS.SUBROWS_BUILD, source: 'buildings' };
subMap[KEYS.INPUTS_MOON_BUILD] = { sk: KEYS.SUBROWS_MOON, source: 'moon' };
subMap[KEYS.INPUTS_ORION_BUILD] = { sk: KEYS.SUBROWS_ORION, source: 'orion' };
const subInfo = opts.research ? null : subMap[key];
const storedSubs = subInfo ? loadSubrows(subInfo.sk) : null;
const rows = [];
const pushSubRows = (pIdx) => {
if (!storedSubs) return;
const d = dataArray[pIdx];
const arr = storedSubs[pIdx];
if (!d || !Array.isArray(arr)) return;
arr.forEach((rec, si) => {
if (!rec) return;
const from = Math.min(Number(rec.from) || 0, CONFIG.MAX_LEVEL);
let to = Math.max(from, Math.min(Number(rec.to) || 0, CONFIG.MAX_LEVEL));
if (to <= 0) return;
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
const planets = subInfo.source === 'orion' ? 1 : Math.max(1, Number(rec.planets) || 1);
const cost = overviewRowCost({ source: subInfo.source, dataIdx: pIdx }, from, to, planets);
if (cost.m + cost.c + cost.d <= 0) return;
const baseName = subInfo.source === 'buildings' ? (names[pIdx] || '') : (dict[(subInfo.source === 'moon' ? 'moon_' : 'orion_') + d.id] || d.name || '');
rows.push({
icon: (subInfo.source === 'orion' ? IMG.orion : IMG.buildings) + d.img,
name: normalizeLocalizedText(baseName),
isSub: true,
from,
to,
planets: subInfo.source === 'orion' ? null : planets,
discount: 0,
discountLabel: '',
m: cost.m,
c: cost.c,
d: cost.d,
p: cost.p,
source: subInfo.source,
storeIndex: pIdx,
subIndex: si,
dataIdx: pIdx
});
});
};
data.forEach((rec, i) => {
const bIdx = order ? order[i] : i;
const d = dataArray[bIdx];
if (!d) return;
if (rec) {
const from = Math.min(Number(rec.from) || 0, CONFIG.MAX_LEVEL);
let to = Math.max(from, Math.min(Number(rec.to) || 0, CONFIG.MAX_LEVEL));
if (to > 0) {
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
const mult = Math.max(1, Number(rec.planets) || 1);
let rdc = 0;
let discount = 0;
let discountLabel = '';
if (opts.research) {
discount = getResearchDiscountPct(bIdx);
rdc = discount / 100;
if (discount > 0) discountLabel = getResearchDiscountLabel(bIdx);
} else if (useMrc && mrcLevel > 0 && MRC_BUILDING_IDS.has(d.id)) {
rdc = 0.005 * mrcLevel;
}
const sum = geomSum(d.base, d.factor, from, to, rdc);
const m = clampCalc(sum.m * mult);
const c = clampCalc(sum.c * mult);
const d2 = clampCalc(sum.d * mult);
if (m + c + d2 > 0) {
const rawName = opts.orion ? (dict['orion_' + d.id] || d.name) : opts.moon ? (dict['moon_' + d.id] || d.name) : (names[bIdx] || '');
rows.push({
icon: (opts.orion ? IMG.orion : opts.research ? IMG.research : IMG.buildings) + d.img,
name: normalizeLocalizedText(rawName),
from,
to,
planets: (opts.research || opts.orion) ? null : mult,
discount,
discountLabel,
m,
c,
d: d2,
p: clampCalc((m + c + d2) / 1000),
source,
storeIndex: i,
dataIdx: bIdx
});
}
}
}
pushSubRows(bIdx);
});
return rows;
}
function overviewLfRows(race, isBuilding) {
const key = lfKey(isBuilding ? KEYS.LF_INPUTS_BUILD : KEYS.LF_INPUTS_RESEARCH, race);
const data = safeJsonParse(safeGet(key, 'null'), null);
if (!Array.isArray(data)) return [];
const dict = getDict();
const prefix = RACE_PREFIX[race] + (isBuilding ? '0' : '1');
const maxItems = isBuilding ? 12 : 18;
const { bld, rsr, mrc } = getLfRaceDiscounts(race);
const source = 'lf ' + race + ' ' + (isBuilding ? 'b' : 'r');
const storedSubs = loadSubrows(lfKey(isBuilding ? KEYS.SUBROWS_LF_BUILD : KEYS.SUBROWS_LF_RESEARCH, race));
const rows = [];
const pushRow = (techId, from, to, planets, subIndex, storeIndex) => {
const bldRdc = bld + ((techId === 2001 || techId === 2002) ? mrc : 0);
const cost = isBuilding ? getBuildCostLF(techId, from, to, 0, bldRdc) : getBuildCostLF(techId, from, to, rsr, 0);
const m = clampCalc(cost[0] * planets);
const c = clampCalc(cost[1] * planets);
const d = clampCalc(cost[2] * planets);
if (m + c + d <= 0) return;
const baseName = normalizeLocalizedText(dict[(isBuilding ? 'lf_b_' : 'lf_r_') + techId] || String(techId));
rows.push({
icon: isBuilding
? 'images/lifeforms/buildings/' + race + '/' + (LF_BUILDING_FILENAMES[techId] || techId + '.png')
: 'images/lifeforms/research/' + race + '/' + (LF_RESEARCH_FILENAMES[techId] || techId + '.png'),
name: baseName,
isSub: subIndex !== undefined,
from,
to,
planets,
m,
c,
d,
p: clampCalc((m + c + d) / 1000),
source,
storeIndex,
subIndex,
techId
});
};
const pushSubRows = (idx) => {
const techId = Number(prefix + String(idx + 1).padStart(2, '0'));
const arr = storedSubs[idx];
if (!LF_TECH_COSTS[techId] || !Array.isArray(arr)) return;
arr.forEach((rec, si) => {
if (!rec) return;
const from = Math.min(Number(rec.from) || 0, CONFIG.MAX_LEVEL);
let to = Math.max(from, Math.min(Number(rec.to) || 0, CONFIG.MAX_LEVEL));
if (to <= 0) return;
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
pushRow(techId, from, to, Math.max(1, Number(rec.planets) || 1), si, idx);
});
};
for (let i = 1; i <= maxItems; i++) {
const techId = Number(prefix + String(i).padStart(2, '0'));
if (!LF_TECH_COSTS[techId]) continue;
const rec = data[i - 1] || {};
const from = Math.min(Number(rec.from) || 0, CONFIG.MAX_LEVEL);
let to = Math.max(from, Math.min(Number(rec.to) || 0, CONFIG.MAX_LEVEL));
if (to > 0) {
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
pushRow(techId, from, to, Math.max(1, Number(rec.planets) || 1), undefined, i - 1);
}
pushSubRows(i - 1);
}
return rows;
}
function overviewFleetRows() {
const qtyMap = safeJsonParse(safeGet(KEYS.SHIP_QTY, '{}'), {});
const dict = getDict();
const rows = [];
SHIPS.forEach((ship) => {
const qty = Number(qtyMap[ship.id]) || 0;
if (qty <= 0) return;
rows.push({
icon: IMG.ships + ship.img,
name: normalizeLocalizedText(dict['ship_' + ship.id] || ship.id),
from: null,
to: null,
planets: qty,
m: clampCalc(qty * ship.metal),
c: clampCalc(qty * ship.crystal),
d: clampCalc(qty * ship.deut),
p: clampCalc(((ship.metal + ship.crystal + ship.deut) / 1000) * qty),
source: 'fleet',
shipId: ship.id
});
});
return rows;
}
function overviewDefenseRows() {
const qtyMap = safeJsonParse(safeGet(KEYS.DEFENSE_QTY, '{}'), {});
const dict = getDict();
const rows = [];
DEFENSE.forEach((def) => {
const qty = Number(qtyMap[def.id]) || 0;
if (qty <= 0) return;
rows.push({
icon: IMG.defense + def.img,
name: normalizeLocalizedText(dict['defense_' + def.id] || def.id),
from: null,
to: null,
planets: qty,
m: clampCalc(qty * def.metal),
c: clampCalc(qty * def.crystal),
d: clampCalc(qty * def.deut),
p: clampCalc(((def.metal + def.crystal + def.deut) / 1000) * qty),
source: 'defense',
shipId: def.id
});
});
return rows;
}
function overviewSourceLabel(source, dict) {
if (source === 'moon') return normalizeLocalizedText(dict.moonTab || source);
if (source === 'research') return normalizeLocalizedText(dict.tabResearch || source);
if (source === 'fleet') return normalizeLocalizedText(dict.tabFleet || source);
if (source === 'orion') return normalizeLocalizedText(dict.orionTab || source);
if (source === 'defense') return normalizeLocalizedText(dict.fleetTabDefense || source);
if (source.startsWith('lf ')) {
const parts = source.split(' ');
const race = normalizeLocalizedText(dict[parts[1]] || parts[1]);
return normalizeLocalizedText(dict.tabLifeforms || 'LF') + ' · ' + race;
}
return normalizeLocalizedText(dict.tabBuildings || source);
}
function createOverviewRow(r) {
const tr = document.createElement('tr');
tr.className = 'overview-list-row' + (r.isSub ? ' overview-sub-row' : '');
tr.dataset.source = r.source;
const tdName = document.createElement('td');
tdName.className = 'name-cell';
if (r.isSub) {
const ar = document.createElement('span');
ar.className = 'sub-arrow';
ar.textContent = '↳';
tdName.appendChild(ar);
}
tdName.appendChild(makeIcon(r.icon, r.name, 20));
tdName.appendChild(document.createTextNode(r.name));
const srcTag = document.createElement('span');
srcTag.className = 'src-tag src-tag--' + r.source.split(' ')[0];
srcTag.textContent = overviewSourceLabel(r.source, getDict());
srcTag.title = srcTag.textContent;
tdName.appendChild(srcTag);
if (r.discount > 0 && r.discountLabel) {
const chip = document.createElement('span');
chip.className = 'disc-chip overview-disc';
chip.textContent = '−' + formatDiscountChip(r.discountLabel) + '%';
tdName.appendChild(chip);
}
const del = document.createElement('button');
del.type = 'button';
del.className = 'ov-del-btn';
del.textContent = '✕';
del.title = ovT('del');
del.setAttribute('aria-label', ovT('del'));
del.addEventListener('click', (e) => { e.stopPropagation(); deleteOverviewRow(tr); });
tdName.appendChild(del);
tr.appendChild(tdName);
const ov = { meta: r };
if (r.source === 'fleet' || r.source === 'defense') {
const tdQty = document.createElement('td');
tdQty.className = 'overview-fleet-qty';
tdQty.colSpan = 3;
const qtyInput = document.createElement('input');
qtyInput.type = 'text';
qtyInput.className = 'quantity-input';
qtyInput.tabIndex = 0;
if (r.planets) qtyInput.value = formatWithDotsRaw(r.planets);
tdQty.appendChild(qtyInput);
tr.appendChild(tdQty);
ov.planetsInput = qtyInput;
} else {
const lvlCell = (value) => {
const td = document.createElement('td');
const input = document.createElement('input');
input.type = 'text';
input.className = 'overview-lvl';
input.tabIndex = 0;
input.value = formatWithDotsRaw(value || 0);
td.appendChild(input);
return { td, input };
};
const fromCell = lvlCell(r.from);
const toCell = lvlCell(r.to);
ov.fromInput = fromCell.input;
ov.toInput = toCell.input;
tr.append(fromCell.td, toCell.td);
if (r.planets !== null && r.planets !== undefined) {
const tdPlanets = document.createElement('td');
const planetImg = document.createElement('img');
planetImg.src = IMG.root + 'planet.png';
planetImg.className = 'icon';
planetImg.alt = '';
const planetsInput = document.createElement('input');
planetsInput.type = 'text';
planetsInput.className = 'planet-input';
planetsInput.tabIndex = 0;
if (r.planets) planetsInput.value = formatWithDotsRaw(r.planets);
tdPlanets.append(planetImg, planetsInput);
tr.appendChild(tdPlanets);
ov.planetsInput = planetsInput;
} else {
const tdNa = document.createElement('td');
tdNa.className = 'overview-na';
tdNa.textContent = '—';
tr.appendChild(tdNa);
ov.planetsInput = null;
}
}
const tdM = document.createElement('td');
tdM.className = 'm';
tdM.appendChild(resSpan('val-metal', r.m));
const tdC = document.createElement('td');
tdC.className = 'c';
tdC.appendChild(resSpan('val-crystal', r.c));
const tdD = document.createElement('td');
tdD.className = 'd';
tdD.appendChild(resSpan('val-deut', r.d));
const tdP = document.createElement('td');
tdP.className = 'p';
tdP.textContent = formatNumberWithDots(r.p);
tr.append(tdM, tdC, tdD, tdP);
ov.mTd = tdM;
ov.cTd = tdC;
ov.dTd = tdD;
ov.pTd = tdP;
ov.last = { m: r.m, c: r.c, d: r.d, p: r.p };
tr.ov = ov;
return tr;
}
const OV_TEXTS = {
ru: { del: 'Удалить строку из суммы', deleted: 'Строка удалена из суммы', undo: 'Отменить' },
en: { del: 'Remove row from the sum', deleted: 'Row removed from the sum', undo: 'Undo' }
};
const ovT = (k) => (OV_TEXTS[currentLang()] || OV_TEXTS.en)[k];
let ovUndoTimer = null;
let ovUndoAction = null;
function ensureUndoToast() {
let el = $('ovUndoToast');
if (el) return el;
el = document.createElement('div');
el.id = 'ovUndoToast';
el.className = 'ov-undo-toast';
const txt = document.createElement('span');
txt.id = 'ovUndoText';
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'ov-undo-btn';
btn.id = 'ovUndoBtn';
btn.addEventListener('click', () => {
const act = ovUndoAction;
hideUndoToast();
if (act) act();
});
el.append(txt, btn);
document.body.appendChild(el);
return el;
}
function hideUndoToast() {
clearTimeout(ovUndoTimer);
ovUndoTimer = null;
ovUndoAction = null;
const el = $('ovUndoToast');
if (el) el.classList.remove('show');
}
function showUndoToast(action) {
const el = ensureUndoToast();
$('ovUndoText').textContent = ovT('deleted');
$('ovUndoBtn').textContent = ovT('undo');
ovUndoAction = action;
el.classList.add('show');
clearTimeout(ovUndoTimer);
ovUndoTimer = setTimeout(hideUndoToast, 6000);
}
function resyncHiddenTable(source) {
if (source === 'moon') {
buildRowsMoonBuildings();
restoreInputRowsFromSelector('#tbodyMoonBuildings tr[data-index]', KEYS.INPUTS_MOON_BUILD);
} else if (source === 'orion') {
buildRowsOrionBuildings();
restoreInputRowsFromSelector('#tbodyOrionBuildings tr[data-index]', KEYS.INPUTS_ORION_BUILD);
} else if (source === 'research') {
buildRowsResearch();
restoreInputRowsFromSelector('#tbodyResearch tr[data-index]', KEYS.INPUTS_RESEARCH);
} else if (source === 'fleet') {
restoreFleetQtyInputs();
} else if (source === 'defense') {
restoreDefenseQtyInputs();
} else if (source.startsWith('lf ')) {
const parts = source.split(' ');
if (parts[1] !== currentLifeformRace) return;
const isB = parts[2] === 'b';
if (isB) buildRowsLfBuildings(); else buildRowsLfResearch();
restoreInputRowsFromSelector(
'#' + (isB ? 'tbodyLfBuildings' : 'tbodyLfResearch') + ' tr[data-index]',
lfKey(isB ? KEYS.LF_INPUTS_BUILD : KEYS.LF_INPUTS_RESEARCH, currentLifeformRace)
);
}
}
function deleteOverviewRow(tr) {
const ov = tr && tr.ov;
if (!ov) return;
const meta = ov.meta;
let key = null;
if (meta.subIndex !== undefined) key = SUB_KEY_BY_SOURCE[meta.source];
else if (meta.source === 'fleet' || meta.source === 'defense') key = meta.source === 'defense' ? KEYS.DEFENSE_QTY : KEYS.SHIP_QTY;
else key = overviewStorageKey(meta);
if (!key) return;
const prev = safeGet(key, null);
if (meta.subIndex !== undefined) {
const data = loadSubrows(key);
const arr = Array.isArray(data[meta.storeIndex]) ? data[meta.storeIndex] : [];
arr.splice(meta.subIndex, 1);
if (arr.length) data[meta.storeIndex] = arr; else delete data[meta.storeIndex];
safeSet(key, JSON.stringify(data));
} else if (meta.source === 'fleet' || meta.source === 'defense') {
const qtyMap = safeJsonParse(safeGet(key, '{}'), {});
qtyMap[meta.shipId] = 0;
safeSet(key, JSON.stringify(qtyMap));
} else {
const parsed = safeJsonParse(safeGet(key, 'null'), null);
const arr = Array.isArray(parsed) ? parsed : [];
arr[meta.storeIndex] = { from: 0, to: 0, planets: 1 };
safeSet(key, JSON.stringify(arr));
}
resyncHiddenTable(meta.source);
buildOverviewRows();
scheduleGlobalUpdate();
showUndoToast(() => {
if (prev === null) safeRemove(key); else safeSet(key, prev);
resyncHiddenTable(meta.source);
buildOverviewRows();
scheduleGlobalUpdate();
});
}
function scheduleOverviewRebuild() {
if (!isSumAllTabsMode || overviewRebuildScheduled) return;
overviewRebuildScheduled = true;
requestAnimationFrame(() => {
overviewRebuildScheduled = false;
if (isSumAllTabsMode) buildOverviewRows();
});
}
function applyOverviewTotals(rows) {
const acc = {};
rows.forEach((r) => {
const a = acc[r.source] || (acc[r.source] = emptyTotals());
a.m = addCapped(a.m, r.m);
a.c = addCapped(a.c, r.c);
a.d = addCapped(a.d, r.d);
a.p = addCapped(a.p, r.p);
});
Object.values(acc).forEach((a) => { a.total = clampCalc(convertToMetal(a.m, a.c, a.d)); });
TOTALS.buildings = acc.buildings || emptyTotals();
TOTALS.moonBuildings = acc.moon || emptyTotals();
TOTALS.research = acc.research || emptyTotals();
TOTALS.fleet = acc.fleet || emptyTotals();
TOTALS.orionBuildings = acc.orion || emptyTotals();
TOTALS.defense = acc.defense || emptyTotals();
RACES.forEach((race) => {
lfTotals[race].buildings = acc['lf ' + race + ' b'] || emptyTotals();
lfTotals[race].research = acc['lf ' + race + ' r'] || emptyTotals();
});
}
function buildOverviewRows() {
const tbody = $('tbodyBuildings');
if (!tbody) return;
const rows = [];
overviewStoredRows(KEYS.INPUTS_BUILD, BUILDINGS, BUILDING_ORDER, { buildings: true }).forEach((r) => rows.push(r));
overviewStoredRows(KEYS.INPUTS_MOON_BUILD, MOON_BUILDINGS, null, { buildings: true, moon: true }).forEach((r) => rows.push(r));
overviewStoredRows(KEYS.INPUTS_ORION_BUILD, ORION_BUILDINGS, null, { buildings: true, orion: true }).forEach((r) => rows.push(r));
overviewStoredRows(KEYS.INPUTS_RESEARCH, RESEARCH, null, { research: true }).forEach((r) => rows.push(r));
RACES.forEach((race) => {
overviewLfRows(race, true).forEach((r) => rows.push(r));
overviewLfRows(race, false).forEach((r) => rows.push(r));
});
overviewFleetRows().forEach((r) => rows.push(r));
overviewDefenseRows().forEach((r) => rows.push(r));
const frag = document.createDocumentFragment();
if (!rows.length) {
const tr = document.createElement('tr');
const td = document.createElement('td');
td.className = 'overview-empty-cell';
td.colSpan = 8;
td.textContent = normalizeLocalizedText(getDict().overviewEmpty || '—');
tr.appendChild(td);
frag.appendChild(tr);
} else {
rows.forEach((r) => frag.appendChild(createOverviewRow(r)));
}
applyOverviewTotals(rows);
tbody.replaceChildren(frag);
invalidateRows(tbody);
ensureOverviewEditDelegation(tbody);
updateSumAllTabsRows();
}
function ensureOverviewEditDelegation(tbody) {
if (!tbody || tbody.overviewBound) return;
tbody.overviewBound = true;
tbody.addEventListener('input', (e) => {
const inp = e.target;
if (!inp.closest('tr.overview-list-row') || inp.readOnly) return;
inp.value = sanitizeInput(inp.value);
if (inp.value !== '' && inp.classList.contains('overview-lvl')) inp.value = String(Math.min(Number(inp.value), CONFIG.MAX_LEVEL));
});
tbody.addEventListener('change', (e) => {
const inp = e.target;
if (!inp.closest('tr.overview-list-row') || inp.readOnly) return;
const tr = inp.closest('tr.overview-list-row');
if (tr) commitOverviewEdit(tr);
});
}
function overviewStorageKey(meta) {
if (meta.source === 'buildings') return KEYS.INPUTS_BUILD;
if (meta.source === 'moon') return KEYS.INPUTS_MOON_BUILD;
if (meta.source === 'research') return KEYS.INPUTS_RESEARCH;
if (meta.source === 'orion') return KEYS.INPUTS_ORION_BUILD;
if (meta.source.startsWith('lf ')) {
const parts = meta.source.split(' ');
return lfKey(parts[2] === 'b' ? KEYS.LF_INPUTS_BUILD : KEYS.LF_INPUTS_RESEARCH, parts[1]);
}
return null;
}
function overviewRowCost(meta, from, to, planets) {
let m = 0, c = 0, d = 0;
if (meta.source === 'buildings' || meta.source === 'moon') {
const data = (meta.source === 'moon' ? MOON_BUILDINGS : BUILDINGS)[meta.dataIdx];
if (!data) return { m: 0, c: 0, d: 0, p: 0 };
let rdc = 0;
if (meta.source === 'buildings' && currentLifeformRace === 'rocktal') {
const mrcLevel = parseNumberInput(safeGet(bonusKey('mrcLevel'), '0'));
if (mrcLevel > 0 && MRC_BUILDING_IDS.has(data.id)) rdc = 0.005 * mrcLevel;
}
const sum = geomSum(data.base, data.factor, from, to, rdc);
m = clampCalc(sum.m * planets);
c = clampCalc(sum.c * planets);
d = clampCalc(sum.d * planets);
} else if (meta.source === 'research') {
const data = RESEARCH[meta.dataIdx];
if (!data) return { m: 0, c: 0, d: 0, p: 0 };
const pct = getResearchDiscountPct(meta.dataIdx);
const sum = geomSum(data.base, data.factor, from, to, pct / 100);
m = clampCalc(sum.m * planets);
c = clampCalc(sum.c * planets);
d = clampCalc(sum.d * planets);
} else if (meta.source === 'orion') {
const data = ORION_BUILDINGS[meta.dataIdx];
if (!data) return { m: 0, c: 0, d: 0, p: 0 };
const sum = geomSum(data.base, data.factor, from, to, 0);
m = clampCalc(sum.m * planets);
c = clampCalc(sum.c * planets);
d = clampCalc(sum.d * planets);
} else if (meta.source.startsWith('lf ')) {
const parts = meta.source.split(' ');
const { bld, rsr, mrc } = getLfRaceDiscounts(parts[1]);
const bldRdc = bld + ((meta.techId === 2001 || meta.techId === 2002) ? mrc : 0);
const cost = parts[2] === 'b' ? getBuildCostLF(meta.techId, from, to, 0, bldRdc) : getBuildCostLF(meta.techId, from, to, rsr, 0);
m = clampCalc(cost[0] * planets);
c = clampCalc(cost[1] * planets);
d = clampCalc(cost[2] * planets);
}
return { m, c, d, p: clampCalc((m + c + d) / 1000) };
}
function refreshOverviewCategoryTotals(source) {
const tbody = $('tbodyBuildings');
if (!tbody) return;
const acc = emptyTotals();
tbody.querySelectorAll('tr.overview-list-row').forEach((row) => {
if (row.dataset.source !== source || !row.ov || !row.ov.last) return;
const l = row.ov.last;
acc.m = addCapped(acc.m, l.m);
acc.c = addCapped(acc.c, l.c);
acc.d = addCapped(acc.d, l.d);
acc.p = addCapped(acc.p, l.p);
});
acc.total = clampCalc(convertToMetal(acc.m, acc.c, acc.d));
if (source === 'buildings') TOTALS.buildings = acc;
else if (source === 'moon') TOTALS.moonBuildings = acc;
else if (source === 'research') TOTALS.research = acc;
else if (source === 'fleet') TOTALS.fleet = acc;
else if (source === 'orion') TOTALS.orionBuildings = acc;
else if (source === 'defense') TOTALS.defense = acc;
else if (source.startsWith('lf ')) {
const parts = source.split(' ');
lfTotals[parts[1]][parts[2] === 'b' ? 'buildings' : 'research'] = acc;
saveLfTotals();
}
}
function commitOverviewEdit(tr) {
const ov = tr.ov;
if (!ov) return;
const meta = ov.meta;
if (meta.subIndex !== undefined) { commitOverviewSubEdit(tr, ov, meta); return; }
if (meta.source === 'fleet' || meta.source === 'defense') {
const isDef = meta.source === 'defense';
const qtyKey = isDef ? KEYS.DEFENSE_QTY : KEYS.SHIP_QTY;
const unitMap = isDef ? DEFENSE_MAP : SHIP_MAP;
const qty = Math.max(0, parseInputValue(ov.planetsInput));
ov.planetsInput.value = qty > 0 ? formatWithDotsRaw(qty) : '';
meta.planets = qty;
const qtyMap = safeJsonParse(safeGet(qtyKey, '{}'), {});
qtyMap[meta.shipId] = qty;
safeSet(qtyKey, JSON.stringify(qtyMap));
if (qty <= 0) {
tr.remove();
refreshOverviewCategoryTotals(meta.source);
scheduleGlobalUpdate();
return;
}
const unit = unitMap[meta.shipId];
const cost = {
m: clampCalc(qty * unit.metal),
c: clampCalc(qty * unit.crystal),
d: clampCalc(qty * unit.deut),
p: clampCalc(((unit.metal + unit.crystal + unit.deut) / 1000) * qty)
};
ov.last = cost;
updateResourceCell(ov.mTd, cost.m);
updateResourceCell(ov.cTd, cost.c);
updateResourceCell(ov.dTd, cost.d);
ov.pTd.textContent = formatNumberWithDots(cost.p);
refreshOverviewCategoryTotals(meta.source);
scheduleGlobalUpdate();
return;
}
const from = parseInputValue(ov.fromInput);
const toRaw = sanitizeInput(ov.toInput.value);
let to = Math.max(from, toRaw === '' ? from : parseNumberInput(toRaw));
if (to - from > CONFIG.MAX_LEVEL_SPAN) to = from + CONFIG.MAX_LEVEL_SPAN;
ov.fromInput.value = formatWithDotsRaw(from);
ov.toInput.value = formatWithDotsRaw(to);
let planets = meta.planets || 1;
const planetsEditable = ov.planetsInput && !ov.planetsInput.readOnly;
if (planetsEditable) {
planets = Math.max(1, parseInputValue(ov.planetsInput));
ov.planetsInput.value = formatWithDotsRaw(planets);
meta.planets = planets;
}
const key = overviewStorageKey(meta);
if (key) {
const parsed = safeJsonParse(safeGet(key, 'null'), null);
const arr = Array.isArray(parsed) ? parsed : [];
const rec = arr[meta.storeIndex] || (arr[meta.storeIndex] = {});
rec.from = from;
rec.to = to;
if (planetsEditable) rec.planets = planets;
safeSet(key, JSON.stringify(arr));
}
if (to <= 0) {
tr.remove();
refreshOverviewCategoryTotals(meta.source);
scheduleGlobalUpdate();
return;
}
const cost = overviewRowCost(meta, from, to, planets);
ov.last = cost;
updateResourceCell(ov.mTd, cost.m);
updateResourceCell(ov.cTd, cost.c);
updateResourceCell(ov.dTd, cost.d);
ov.pTd.textContent = formatNumberWithDots(cost.p);
refreshOverviewCategoryTotals(meta.source);
scheduleGlobalUpdate();
}
function setOverviewMode(on) {
if (on && !isSumAllTabsMode) saveAllInputsBeforeSwitch();
isSumAllTabsMode = !!on;
const hide = isSumAllTabsMode ? 'none' : '';
const tabsLeft = document.querySelector('.tabs-left');
const subtabs = document.querySelector('.building-subtabs');
const fleetSubtabs = document.querySelector('.fleet-subtabs');
const lfToolbar = document.querySelector('.lf-toolbar');
const tmRow = document.querySelector('.tm-row');
if (tabsLeft) tabsLeft.style.display = hide;
if (subtabs) subtabs.style.display = hide;
if (fleetSubtabs) fleetSubtabs.style.display = hide;
if (lfToolbar) lfToolbar.style.display = hide;
if (tmRow) tmRow.style.display = hide;
if (isSumAllTabsMode) {
overviewPrevTab = getActiveTab();
const sub = document.querySelector('.building-subtab-btn.active');
overviewPrevBuildingSub = (sub && sub.dataset.buildingTab) || 'planet';
document.querySelectorAll('#tabsLeft .tab-btn').forEach((b) => {
const active = b.dataset.tab === 'buildings';
b.classList.toggle('active', active);
b.setAttribute('aria-selected', active ? 'true' : 'false');
b.setAttribute('tabindex', active ? '0' : '-1');
});
['tabBuildings', 'tabResearch', 'tabFleet', 'tabLifeforms', 'tabHouses'].forEach((id) => {
const el = $(id);
if (el) el.classList.toggle('active', id === 'tabBuildings');
});
Object.entries(BUILDING_SUBTAB_CONTENT).forEach(([key, id]) => {
const el = $(id);
if (el) el.classList.toggle('active', key === 'planet');
});
buildOverviewRows();
} else {
hideUndoToast();
buildRowsBuildings();
buildRowsResearch();
buildRowsMoonBuildings();
buildRowsOrionBuildings();
buildRowsLfBuildings();
buildRowsLfResearch();
restoreInputRowsFromSelector('#tbodyBuildings tr[data-index]', KEYS.INPUTS_BUILD);
restoreInputRowsFromSelector('#tbodyResearch tr[data-index]', KEYS.INPUTS_RESEARCH);
restoreInputRowsFromSelector('#tbodyMoonBuildings tr[data-index]', KEYS.INPUTS_MOON_BUILD);
restoreInputRowsFromSelector('#tbodyOrionBuildings tr[data-index]', KEYS.INPUTS_ORION_BUILD);
restoreInputRowsFromSelector('#tbodyLfBuildings tr[data-index]', lfKey(KEYS.LF_INPUTS_BUILD, currentLifeformRace));
restoreInputRowsFromSelector('#tbodyLfResearch tr[data-index]', lfKey(KEYS.LF_INPUTS_RESEARCH, currentLifeformRace));
activateBuildingSubtab(overviewPrevBuildingSub, true);
setActiveTab(overviewPrevTab, true);
restoreFleetQtyInputs();
restoreDefenseQtyInputs();
recalcAll();
}
updateSumAllTabsRows();
}
const setPacksCountText = (value) => { const el = $('packsCount'); if (el) el.textContent = value; };
function updateBoxesNeeded() {
if (batchRecalc) return;
const boxesNeededEl = $('boxesNeeded');
const boxValue = parseInputValue($('boxValue'));
const targetMetal = isSumAllTabsMode ? getSumAllTabsMetalValue() : getCurrentTotalMetalValue();
if (boxesNeededEl) boxesNeededEl.textContent = boxValue > 0 ? formatWithDotsRaw(Math.ceil(targetMetal / boxValue)) : '—';
updateBoxesCostTL(targetMetal);
}
function updateBoxesCostTL(targetMetal = null) {
const boxesCostEl = $('boxesCostTL');
if (!boxesCostEl) return;
const leftoverEl = $('leftoverTmValue');
const currencyEl = $('currencyValue');
const boxValue = parseInputValue($('boxValue'));
const setEmpty = (txt) => {
boxesCostEl.textContent = txt;
if (leftoverEl) leftoverEl.textContent = txt;
if (currencyEl) currencyEl.textContent = txt === '—' ? '0' : txt;
setPacksCountText('');
};
if (boxValue <= 0) return setEmpty('—');
if (targetMetal === null) targetMetal = isSumAllTabsMode ? getSumAllTabsMetalValue() : getCurrentTotalMetalValue();
if (!Number.isFinite(targetMetal) || targetMetal <= 0) return setEmpty('0');
const neededBoxes = Math.ceil(targetMetal / boxValue);
if (neededBoxes > 1e9) return setEmpty('—');
const pack = CONFIG.TM_PACKS[0];
if (!pack || pack.tm <= 0 || !(currentSettings.packPrice > 0)) return setEmpty('—');
const packsCount = Math.max(1, Math.ceil(neededBoxes * CONFIG.TM_PER_BOX / pack.tm));
setPacksCountText('×' + formatNumberWithDots(packsCount));
const rates = currentSettings.rates || CONFIG.CURRENCY_RATES;
const rate = (cur) => rates[cur] || CONFIG.CURRENCY_RATES[cur] || 1;
const packCur = currentSettings.packPriceCurrency || 'TRY';
const amountInBYN = packsCount * currentSettings.packPrice / rate(packCur);
const baseRate = rate(safeGet(KEYS.BASE_CURRENCY, 'TRY'));
const targetRate = rate(safeGet(KEYS.CURRENCY, 'BYN'));
boxesCostEl.textContent = formatMoney(amountInBYN * baseRate);
if (currencyEl) currencyEl.textContent = formatMoney(amountInBYN * targetRate);
const leftoverTM = packsCount * pack.tm - neededBoxes * CONFIG.TM_PER_BOX;
if (leftoverEl) leftoverEl.textContent = leftoverTM > 0 ? formatWithDotsRaw(leftoverTM) : '0';
}
function updateCurrencySymbol() {
const el = $('currencySymbol');
if (!el) return;
const target = safeGet(KEYS.CURRENCY, 'BYN');
el.textContent = CURRENCY_SYMBOLS[target] || target;
}
function updateLfBonusesVisibility(race) {
const box = $('lfBonuses');
if (!box) return;
const current = {};
BONUS_INPUT_IDS.forEach((id) => {
const el = $(id);
if (el && el.value !== '') current[id] = sanitizeInput(el.value);
});
const fields = {
rocktal: [['lfMegalith', 'megalithLevel'], ['lfMineralCenter', 'mrcLevel'], ['lfRunoTech', 'runoLevel']],
humans: [['lf_b_1003', 'humansLevel']],
mechas: [['lf_b_3003', 'mechasLevel']],
kaelesh: [['lf_b_4003', 'kaeleshLevel']]
}[race] || [];
const dict = getDict();
const frag = document.createDocumentFragment();
fields.forEach(([labelKey, inputId]) => {
const fieldDiv = document.createElement('div');
fieldDiv.className = 'field';
const label = document.createElement('label');
label.setAttribute('for', inputId);
label.textContent = normalizeLocalizedText(dict[labelKey] || labelKey);
const input = document.createElement('input');
input.id = inputId;
input.type = 'text';
input.min = '0';
input.max = '100';
input.placeholder = '0';
const value = current[inputId] !== undefined ? current[inputId] : safeGet(bonusKey(inputId), null);
if (value !== null && value !== '') input.value = formatWithDotsRaw(parseNumberInput(value));
fieldDiv.append(label, input);
frag.appendChild(fieldDiv);
});
box.replaceChildren(frag);
attachBonusInputHandlers();
}
class PanZoomController {
constructor(wrapperId, handleId, storageKey) {
this.wrapper = $(wrapperId);
this.handle = $(handleId);
this.storageKey = storageKey;
this._raf = 0;
if (!this.wrapper || !this.handle) return;
this.state = { x: 0, y: 0, scale: 1 };
this.isDragging = false;
this.minScale = 0.3;
this.maxScale = 3.5;
this.padding = 60;
this.loadState();
this.applyTransform();
this.bindDrag();
}
loadState() {
const data = safeJsonParse(safeGet(this.storageKey, 'null'), null);
if (data) {
this.state = {
x: Number(data.x) || 0,
y: Number(data.y) || 0,
scale: Math.max(this.minScale, Math.min(this.maxScale, Number(data.scale) || 1))
};
}
}
saveState() { safeSet(this.storageKey, JSON.stringify(this.state)); }
applyTransform() {
if (!this.wrapper) return;
this.wrapper.style.transformOrigin = '0 0';
this.wrapper.style.transform = 'translate(' + Math.round(this.state.x) + 'px,' + Math.round(this.state.y) + 'px) scale(' + this.state.scale + ')';
}
clampPosition() {
if (!this.wrapper) return;
const rect = this.wrapper.getBoundingClientRect();
const s = this.state.scale;
const baseW = rect.width / s;
const baseH = rect.height / s;
this.state.x = Math.max(this.padding - baseW, Math.min(window.innerWidth - this.padding, this.state.x));
this.state.y = Math.max(this.padding - baseH, Math.min(window.innerHeight - this.padding, this.state.y));
}
zoom(factor, center = null) {
if (!this.wrapper) return;
const oldScale = this.state.scale;
const newScale = Math.max(this.minScale, Math.min(this.maxScale, oldScale * factor));
if (newScale === oldScale) return;
const cx = center ? center.x : window.innerWidth / 2;
const cy = center ? center.y : window.innerHeight / 2;
this.state.x = cx - (cx - this.state.x) * (newScale / oldScale);
this.state.y = cy - (cy - this.state.y) * (newScale / oldScale);
this.state.scale = newScale;
this.applyTransform();
requestAnimationFrame(() => {
this.clampPosition();
this.applyTransform();
this.saveState();
});
}
reset() {
if (!this.wrapper) return;
this.state = { x: 0, y: 0, scale: 1 };
this.applyTransform();
requestAnimationFrame(() => {
const rect = this.wrapper.getBoundingClientRect();
this.state.x = window.innerWidth / 2 - (rect.left + rect.width / 2);
this.state.y = window.innerHeight / 2 - (rect.top + rect.height / 2);
this.clampPosition();
this.applyTransform();
this.saveState();
});
}
bindDrag() {
if (!this.wrapper || !this.handle) return;
this.handle.style.cursor = 'grab';
this._onPointerDown = (e) => {
this.isDragging = true;
this.startPointer = { x: e.clientX, y: e.clientY };
this.startState = { ...this.state };
this.handle.style.cursor = 'grabbing';
this.wrapper.style.zIndex = '2000';
this.wrapper.style.willChange = 'transform';
try { this.handle.setPointerCapture(e.pointerId); } catch (e2) {}
};
this._onPointerMove = (e) => {
if (!this.isDragging) return;
this.state.x = this.startState.x + (e.clientX - this.startPointer.x);
this.state.y = this.startState.y + (e.clientY - this.startPointer.y);
if (!this._raf) {
this._raf = requestAnimationFrame(() => {
this._raf = 0;
this.applyTransform();
});
}
};
this._stopDrag = (e) => {
if (!this.isDragging) return;
this.isDragging = false;
this.handle.style.cursor = 'grab';
this.wrapper.style.zIndex = '1000';
this.wrapper.style.willChange = 'auto';
this.clampPosition();
this.applyTransform();
this.saveState();
try { this.handle.releasePointerCapture(e.pointerId); } catch (e2) {}
};
this.handle.addEventListener('pointerdown', this._onPointerDown);
document.addEventListener('pointermove', this._onPointerMove);
document.addEventListener('pointerup', this._stopDrag);
document.addEventListener('pointercancel', this._stopDrag);
}
destroy() {
if (this._raf) cancelAnimationFrame(this._raf);
document.removeEventListener('pointermove', this._onPointerMove);
document.removeEventListener('pointerup', this._stopDrag);
document.removeEventListener('pointercancel', this._stopDrag);
if (this.handle) this.handle.removeEventListener('pointerdown', this._onPointerDown);
}
}
function initPanZoom() {
if (panZoomMain) panZoomMain.destroy();
if (panZoomExpeditions) panZoomExpeditions.destroy();
panZoomMain = new PanZoomController('tableWrapper', 'dragHandle', KEYS.TRANSFORM);
panZoomExpeditions = new PanZoomController('expeditionsWrapper', 'dragHandleExpeditions', 'og_calc_expeditions_transform');
window.panZoomMain = panZoomMain;
window.panZoomExpeditions = panZoomExpeditions;
}
function initZoomControls() {
const getActiveController = () => {
const expWrapper = $('expeditionsWrapper');
if (expWrapper && expWrapper.style.display !== 'none') return window.panZoomExpeditions;
return window.panZoomMain;
};
const inBtn = $('globalZoomIn');
const outBtn = $('globalZoomOut');
const resetBtn = $('globalZoomReset');
if (inBtn) inBtn.addEventListener('click', () => { const c = getActiveController(); if (c) c.zoom(1.15); });
if (outBtn) outBtn.addEventListener('click', () => { const c = getActiveController(); if (c) c.zoom(1 / 1.15); });
if (resetBtn) resetBtn.addEventListener('click', () => {
const expWrapper = $('expeditionsWrapper');
const isExp = expWrapper && expWrapper.style.display !== 'none';
if (!isExp) fullResetToZero();
const c = getActiveController();
if (c) c.reset();
});
}
function fullResetToZero() {
const lfSelect = $('lifeformSelect');
const originalRace = normalizeRace(lfSelect ? lfSelect.value : 'humans');
isSumAllTabsMode = false;
const checkbox = $('sumAllTabsCheckbox');
if (checkbox) checkbox.checked = false;
hideUndoToast();
setOverviewMode(false);
const preservedKeys = [KEYS.LANG, SETTINGS_KEY];
Object.values(KEYS).forEach((k) => { if (!preservedKeys.includes(k)) safeRemove(k); });
RACES.forEach((r) => {
safeRemove(lfKey(KEYS.SUBROWS_LF_BUILD, r));
safeRemove(lfKey(KEYS.SUBROWS_LF_RESEARCH, r));
});
['og_calc_active_view', 'og_calc_active_building_tab', 'og_calc_active_lf_subtab_v1', 'options_expeditions',
'og_expeditions_accordion_expanded', 'og_calc_expeditions_transform', 'og_calc_houses_race', 'og_calc_houses_transform', 'og_calc_active_fleet_subtab',
'og_calc_table_size_v1', 'og_calc_table_size_v2'
].forEach((k) => safeRemove(k));
try {
Object.keys(localStorage)
.filter((k) => k.startsWith('og_calc_lf_inputs') || k.startsWith('og_calc_subrows') || BONUS_INPUT_IDS.some((id) => k === bonusKey(id) || k === 'og_calc' + id))
.forEach((k) => localStorage.removeItem(k));
} catch (e) {}
researchDiscounts = {};
transportCapacities = { ...TRANSPORT_DEFAULTS };
saveTransportCapacities();
subCollapsed.clear();
lfTotals = freshLfTotals();
TOTALS.buildings = emptyTotals();
TOTALS.moonBuildings = emptyTotals();
TOTALS.orionBuildings = emptyTotals();
TOTALS.research = emptyTotals();
TOTALS.fleet = emptyTotals();
TOTALS.defense = emptyTotals();
const boxValueEl = $('boxValue');
if (boxValueEl) boxValueEl.value = '';
const tmInputEl = $('tmInput');
if (tmInputEl) tmInputEl.value = '';
BONUS_INPUT_IDS.forEach((id) => { const el = $(id); if (el) el.value = ''; });
const tw = $('tableWrapper');
if (tw) {
tw.classList.remove('resized');
tw.style.width = '';
tw.style.height = '';
tw.querySelectorAll('.resize-grip,.tw-rz').forEach((el) => el.remove());
const panels = tw.querySelector('.tab-panels');
if (panels) { panels.style.height = ''; panels.style.maxHeight = ''; panels.style.overflow = ''; }
}
if (typeof window.resetExpeditionSettings === 'function') window.resetExpeditionSettings();
['#tbodyBuildings', '#tbodyResearch', '#tbodyMoonBuildings', '#tbodyOrionBuildings'].forEach((sel) => {
document.querySelectorAll(sel + ' input[data-type="from"],' + sel + ' input[data-type="to"]').forEach((inp) => { inp.value = ''; });
document.querySelectorAll(sel + ' input[data-type="planets"],' + sel + ' input[data-type="moons"]').forEach((inp) => { inp.value = '1'; });
});
const emptyRows = (n) => JSON.stringify(Array.from({ length: n }, () => ({ from: 0, to: 0, planets: 1 })));
RACES.forEach((race) => {
safeSet(lfKey(KEYS.LF_INPUTS_BUILD, race), emptyRows(12));
safeSet(lfKey(KEYS.LF_INPUTS_RESEARCH, race), emptyRows(18));
});
currentLifeformRace = originalRace;
if (lfSelect) lfSelect.value = originalRace;
safeSet(KEYS.LF_RACE, originalRace);
if (lfSelect && lfSelect._raceMenuRefresh) lfSelect._raceMenuRefresh();
safeSet(KEYS.CURRENCY, 'BYN');
const currencySelector = $('currencySelector');
if (currencySelector) currencySelector.value = 'BYN';
syncBaseCurrencyWithPack();
updateCurrencySymbol();
currentTheme = 0;
const themeSelect = $('themeSelect');
if (themeSelect) themeSelect.value = '0';
applyPerfMode();
fleetTableBuilt = false;
defenseTableBuilt = false;
calcCache.clear();
buildRowsBuildings();
buildRowsResearch();
buildRowsMoonBuildings();
buildRowsOrionBuildings();
buildRowsLfBuildings();
buildRowsLfResearch();
renderTable();
renderDefenseTable();
recalcAll();
updateLfBonusesVisibility(currentLifeformRace);
['sumPointsB', 'sumPointsR', 'sumPointsLfB', 'sumPointsLfR', 'sumPointsO', 'sumPointsDef'].forEach((id) => { const el = $(id); if (el) el.textContent = '0'; });
const boxesNeeded = $('boxesNeeded');
if (boxesNeeded) boxesNeeded.textContent = '—';
const boxesCost = $('boxesCostTL');
if (boxesCost) boxesCost.textContent = '—';
setPacksCountText('');
const leftover = $('leftoverTmValue');
if (leftover) leftover.textContent = '—';
const currencyValue = $('currencyValue');
if (currencyValue) currencyValue.textContent = '0';
if (typeof window.clearFleet === 'function') window.clearFleet();
if (typeof window.updateExpeditionsLang === 'function') window.updateExpeditionsLang();
if (typeof window.updateHousesLang === 'function') window.updateHousesLang();
scheduleGlobalUpdate();
saveLfTotals();
switchView('costs');
activateBuildingSubtab('planet', true);
activateFleetSubtab('fleet', true);
setActiveTab('buildings');
}
function unloadBackgroundVideo() {
const v = $('bgVideo');
if (!v) return;
v.pause();
v._playRetryPending = false;
if (v.getAttribute('src')) {
v.removeAttribute('src');
v.removeAttribute('poster');
v.load();
}
v.style.display = 'none';
}
function applyPerfMode() {
const perf = isPerfMode();
document.documentElement.classList.toggle('perf-mode', perf);
if (perf) unloadBackgroundVideo();
updateBackgroundImage();
if (!perf) updateBackgroundVideo();
}
function updateBackgroundImage() {
const bgImage = $('bgImage');
if (!bgImage) return;
bgImage.style.backgroundImage = 'url("' + (themeImageResolved[currentTheme] || THEME_IMAGE_FALLBACK) + '")';
}
function updateBackgroundVideo() {
const bgVideo = $('bgVideo');
if (!bgVideo) return;
if (isPerfMode()) {
unloadBackgroundVideo();
return;
}
if (bgVideo.style.display === 'none') bgVideo.style.display = '';
bgVideo.poster = themeImageResolved[currentTheme] || THEME_IMAGE_FALLBACK;
const targetSrc = THEMES[currentTheme].video;
const current = bgVideo.getAttribute('src') || '';
if (current !== targetSrc) {
bgVideo._playRetryPending = false;
bgVideo.src = targetSrc;
bgVideo.load();
}
if (bgVideo.paused && !document.hidden && !bgVideo._playRetryPending) {
const p = bgVideo.play();
if (p && p.catch) p.catch(() => {
bgVideo._playRetryPending = true;
bgVideo.addEventListener('canplay', () => {
bgVideo._playRetryPending = false;
if (!isPerfMode()) bgVideo.play().catch(() => {});
}, { once: true });
});
}
}
function probeThemeImages() {
THEMES.forEach((theme, index) => {
const probe = new Image();
probe.onload = () => {
themeImageResolved[index] = theme.image;
if (index === currentTheme) {
updateBackgroundImage();
updateBackgroundVideo();
}
};
probe.onerror = () => {
themeImageResolved[index] = THEME_IMAGE_FALLBACK;
if (index === currentTheme) {
updateBackgroundImage();
updateBackgroundVideo();
}
};
probe.src = theme.image;
});
}
function initThemeSelect() {
const select = $('themeSelect');
if (!select || select._themeBound) return;
select._themeBound = true;
select.replaceChildren();
THEMES.forEach((theme, index) => {
const option = document.createElement('option');
option.value = String(index);
select.appendChild(option);
});
select.value = String(currentTheme);
updateThemeSelectLang();
select.addEventListener('change', () => {
currentTheme = clampTheme(parseInt(select.value, 10));
safeSet(KEYS.THEME, String(currentTheme));
applyPerfMode();
});
probeThemeImages();
}
function updateThemeSelectLang() {
const select = $('themeSelect');
if (!select) return;
const dict = getDict();
Array.from(select.options).forEach((option, index) => {
option.textContent = THEME_NAMES[index] || ('Theme ' + (index + 1));
});
if (dict.themeSelectLabel) select.setAttribute('aria-label', normalizeLocalizedText(dict.themeSelectLabel));
}
const raceDropdownRegistry = new Set();
let raceOutsideBound = false;
function ensureRaceOutsideHandler() {
if (raceOutsideBound) return;
raceOutsideBound = true;
document.addEventListener('click', (e) => {
raceDropdownRegistry.forEach((wrap) => { if (!wrap.contains(e.target)) wrap.classList.remove('open'); });
});
}
function enhanceRaceSelect(select) {
if (!select || select._raceEnhanced) return;
select._raceEnhanced = true;
ensureRaceOutsideHandler();
const wrap = document.createElement('span');
wrap.className = 'race-dropdown';
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'race-dropdown-btn';
const icon = document.createElement('img');
icon.className = 'race-dropdown-icon';
icon.alt = '';
const label = document.createElement('span');
label.className = 'race-dropdown-label';
const caret = document.createElement('span');
caret.className = 'race-dropdown-caret';
btn.append(icon, label, caret);
const menu = document.createElement('span');
menu.className = 'race-dropdown-menu';
menu.setAttribute('role', 'menu');
wrap.append(btn, menu);
select.parentNode.insertBefore(wrap, select);
wrap.appendChild(select);
select.classList.add('race-dropdown-native');
raceDropdownRegistry.add(wrap);
const raceIcon = (race) => 'images/lifeforms/liferorms/' + race + '.png';
const refresh = () => {
const dict = getDict();
const race = select.value || 'humans';
icon.src = raceIcon(race);
label.textContent = normalizeLocalizedText(dict[race] || race);
};
const buildMenu = () => {
const dict = getDict();
menu.innerHTML = '';
Array.from(select.options).forEach((opt) => {
const item = document.createElement('span');
item.className = 'race-dropdown-item';
item.setAttribute('role', 'menuitem');
item.tabIndex = 0;
const im = document.createElement('img');
im.src = raceIcon(opt.value);
im.alt = '';
const tx = document.createElement('span');
tx.textContent = normalizeLocalizedText(dict[opt.value] || opt.value);
item.append(im, tx);
const pick = (e) => {
e.stopPropagation();
if (select.value !== opt.value) {
select.value = opt.value;
select.dispatchEvent(new Event('change', { bubbles: true }));
}
wrap.classList.remove('open');
refresh();
};
item.addEventListener('click', pick);
item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
menu.appendChild(item);
});
refresh();
};
btn.addEventListener('click', (e) => { e.stopPropagation(); wrap.classList.toggle('open'); });
select._raceMenuRefresh = buildMenu;
buildMenu();
}
window.enhanceRaceSelect = enhanceRaceSelect;
function moveTmRowToTop() {
const tbody = $('tbodyResearch');
const table = tbody ? tbody.closest('table') : null;
if (!table || !table.parentNode) return;
const box = document.querySelector('.tm-row');
if (!box) return;
if (box.parentElement === table.parentNode && table.previousElementSibling === box) return;
const wrapperTr = box.closest('tr');
box.remove();
if (wrapperTr) {
const empty = !wrapperTr.textContent.replace(/\s+/g, '') && !wrapperTr.querySelector('input,button,select,img');
if (empty) wrapperTr.remove();
}
table.parentNode.insertBefore(box, table);
}
function pinLifeformSelectRight() {
const wrap = document.querySelector('.lf-select-wrap');
const toolbar = document.querySelector('.lf-toolbar');
if (!wrap || !toolbar || toolbar.rowWrapped) return;
toolbar.rowWrapped = true;
const row = document.createElement('div');
row.className = 'lf-top-row';
toolbar.parentNode.insertBefore(row, toolbar);
row.appendChild(toolbar);
row.appendChild(wrap);
}
function loadSettings() {
const data = safeJsonParse(safeGet(SETTINGS_KEY, 'null'), null);
if (!data) {
currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
return;
}
const price = data.packPrice !== undefined ? data.packPrice : data.packPriceTRY;
currentSettings = {
tmPerBox: parseSettingsNumber(data.tmPerBox, DEFAULT_SETTINGS.tmPerBox),
tmPackSize: parseSettingsNumber(data.tmPackSize, DEFAULT_SETTINGS.tmPackSize),
packPrice: parseDecimalSafe(price) || DEFAULT_SETTINGS.packPrice,
packPriceCurrency: ['TRY', 'EUR', 'USD', 'RUB', 'BYN'].includes(data.packPriceCurrency) ? data.packPriceCurrency : 'TRY',
rates: {
BYN: 1,
RUB: parseDecimalSafe(data.rates && data.rates.RUB) || DEFAULT_SETTINGS.rates.RUB,
USD: parseDecimalSafe(data.rates && data.rates.USD) || DEFAULT_SETTINGS.rates.USD,
EUR: parseDecimalSafe(data.rates && data.rates.EUR) || DEFAULT_SETTINGS.rates.EUR,
TRY: parseDecimalSafe(data.rates && data.rates.TRY) || DEFAULT_SETTINGS.rates.TRY
},
ratesUpdatedAt: Number(data.ratesUpdatedAt) || 0
};
}
const saveSettings = () => safeSet(SETTINGS_KEY, JSON.stringify(currentSettings));
function applySettingsToConfig() {
CONFIG.TM_PER_BOX = Math.round(currentSettings.tmPerBox);
CONFIG.CURRENCY_RATES = { BYN: 1, ...currentSettings.rates };
if (CONFIG.TM_PACKS[0]) {
CONFIG.TM_PACKS[0].tm = Math.round(currentSettings.tmPackSize);
CONFIG.TM_PACKS[0].price = currentSettings.packPrice;
CONFIG.TM_PACKS[0].currency = currentSettings.packPriceCurrency;
}
}
function populateSettingsInputs() {
const setVal = (id, val, isDecimal = false) => {
const el = $(id);
if (!el) return;
if (id === 'cfgRateBYN') { el.value = '1'; return; }
const num = isDecimal ? parseDecimalSafe(val) : parseSettingsNumber(val, 0);
if (!(num > 0)) { el.value = ''; return; }
el.value = isDecimal ? String(num) : formatNumberWithDots(Math.round(num));
};
setVal('cfgTmPerBox', currentSettings.tmPerBox);
setVal('cfgTmPackSize', currentSettings.tmPackSize);
setVal('cfgPackPrice', currentSettings.packPrice, true);
const curSel = $('cfgPackCurrency');
if (curSel) curSel.value = currentSettings.packPriceCurrency;
setVal('cfgRateBYN', 1, true);
setVal('cfgRateRUB', currentSettings.rates.RUB, true);
setVal('cfgRateUSD', currentSettings.rates.USD, true);
setVal('cfgRateEUR', currentSettings.rates.EUR, true);
setVal('cfgRateTRY', currentSettings.rates.TRY, true);
updateRatesStatus();
}
function readSettingsFromInputs() {
const val = (id) => { const el = $(id); return el ? el.value : undefined; };
currentSettings.tmPerBox = parseSettingsNumber(val('cfgTmPerBox'), DEFAULT_SETTINGS.tmPerBox);
currentSettings.tmPackSize = parseSettingsNumber(val('cfgTmPackSize'), DEFAULT_SETTINGS.tmPackSize);
currentSettings.packPrice = parseDecimalSafe(val('cfgPackPrice')) || DEFAULT_SETTINGS.packPrice;
currentSettings.packPriceCurrency = val('cfgPackCurrency') || 'TRY';
currentSettings.rates.RUB = parseDecimalSafe(val('cfgRateRUB')) || DEFAULT_SETTINGS.rates.RUB;
currentSettings.rates.USD = parseDecimalSafe(val('cfgRateUSD')) || DEFAULT_SETTINGS.rates.USD;
currentSettings.rates.EUR = parseDecimalSafe(val('cfgRateEUR')) || DEFAULT_SETTINGS.rates.EUR;
currentSettings.rates.TRY = parseDecimalSafe(val('cfgRateTRY')) || DEFAULT_SETTINGS.rates.TRY;
currentSettings.rates.BYN = 1;
}
async function fetchCurrencyRates() {
if (ratesFetching) return;
ratesFetching = true;
setRatesStatus('loading');
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
try {
const resp = await fetch('https://open.er-api.com/v6/latest/USD', ctrl ? { signal: ctrl.signal } : undefined);
if (!resp.ok) throw new Error('HTTP ' + resp.status);
const data = await resp.json();
if (data.result !== 'success' || !data.rates) throw new Error('API error');
const r = data.rates;
const bynPerUsd = r.BYN;
if (!bynPerUsd || !r.RUB || !r.EUR || !r.TRY) throw new Error('rates missing');
currentSettings.rates = {
BYN: 1,
RUB: +(r.RUB / bynPerUsd).toFixed(4),
USD: +(1 / bynPerUsd).toFixed(4),
EUR: +(r.EUR / bynPerUsd).toFixed(4),
TRY: +(r.TRY / bynPerUsd).toFixed(4)
};
currentSettings.ratesUpdatedAt = Date.now();
saveSettings();
applySettingsToConfig();
populateSettingsInputs();
updateBoxesCostTL();
scheduleGlobalUpdate();
setRatesStatus('ok');
} catch (e) {
console.warn('Rates fetch failed:', e);
setRatesStatus('error');
} finally {
if (timer) clearTimeout(timer);
ratesFetching = false;
}
}
function setRatesStatus(state) {
const el = $('ratesStatus');
if (!el) return;
const dict = getDict();
if (state === 'loading') {
el.textContent = normalizeLocalizedText(dict.ratesLoading || 'Загрузка…');
el.className = 'rates-status rates-status--loading';
} else if (state === 'error') {
el.textContent = normalizeLocalizedText(dict.ratesError || 'Ошибка загрузки');
el.className = 'rates-status rates-status--error';
} else if (state === 'ok') updateRatesStatus();
}
function updateRatesStatus() {
const el = $('ratesStatus');
if (!el) return;
const dict = getDict();
const ts = currentSettings.ratesUpdatedAt;
if (!ts) {
el.textContent = normalizeLocalizedText(dict.ratesNever || 'Курсы не обновлены');
el.className = 'rates-status';
return;
}
const d = new Date(ts);
const pad = (n) => String(n).padStart(2, '0');
const str = pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
el.textContent = normalizeLocalizedText(dict.ratesUpdated || 'Обновлено:') + ' ' + str;
el.className = 'rates-status rates-status--ok';
}
function autoUpdateRatesIfStale() {
const DAY = 24 * 60 * 60 * 1000;
if (!currentSettings.ratesUpdatedAt || Date.now() - currentSettings.ratesUpdatedAt > DAY) fetchCurrencyRates();
}
function syncBaseCurrencyWithPack() {
const cur = ['TRY', 'BYN', 'RUB', 'USD', 'EUR'].includes(currentSettings.packPriceCurrency) ? currentSettings.packPriceCurrency : 'TRY';
safeSet(KEYS.BASE_CURRENCY, cur);
const sel = $('baseCurrencySelector');
if (sel) sel.value = cur;
}
function openSettingsModal() {
const modal = $('settingsModal');
if (!modal) return;
populateSettingsInputs();
modal.classList.add('open');
const t = $('settingsToggle');
if (t) t.classList.add('active');
}
function closeSettingsModal() {
const modal = $('settingsModal');
if (!modal) return;
modal.classList.remove('open');
const t = $('settingsToggle');
if (t) t.classList.remove('active');
}
function saveAndApplySettings() {
readSettingsFromInputs();
saveSettings();
applySettingsToConfig();
syncBaseCurrencyWithPack();
updateBoxesCostTL();
scheduleGlobalUpdate();
closeSettingsModal();
}
function resetSettingsToDefaults() {
currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
populateSettingsInputs();
saveSettings();
applySettingsToConfig();
fullResetToZero();
updateBoxesCostTL();
closeSettingsModal();
}
function initSettingsPanel() {
const toggleBtn = $('settingsToggle');
const modal = $('settingsModal');
if (modal) {
modal.setAttribute('role', 'dialog');
modal.setAttribute('aria-modal', 'true');
}
if (toggleBtn) toggleBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (modal && modal.classList.contains('open')) closeSettingsModal();
else openSettingsModal();
});
const closeBtn = $('settingsModalClose');
if (closeBtn) closeBtn.addEventListener('click', closeSettingsModal);
const backdrop = modal ? modal.querySelector('.settings-modal__backdrop') : null;
if (backdrop) backdrop.addEventListener('click', closeSettingsModal);
const saveBtn = $('settingsSave');
if (saveBtn) saveBtn.addEventListener('click', saveAndApplySettings);
const resetBtn = $('settingsReset');
if (resetBtn) resetBtn.addEventListener('click', resetSettingsToDefaults);
const ratesBtn = $('ratesRefreshBtn');
if (ratesBtn) ratesBtn.addEventListener('click', fetchCurrencyRates);
const cfgCur = $('cfgPackCurrency');
if (cfgCur) cfgCur.addEventListener('change', function () {
safeSet(KEYS.BASE_CURRENCY, this.value);
const sel = $('baseCurrencySelector');
if (sel) sel.value = this.value;
updateBoxesCostTL();
});
document.addEventListener('keydown', (e) => {
if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeSettingsModal();
});
loadSettings();
applySettingsToConfig();
syncBaseCurrencyWithPack();
}
function restoreFromStorage() {
migrateLegacyKeys();
loadLfTotals();
currentLifeformRace = normalizeRace(safeGet(KEYS.LF_RACE, 'humans'));
buildRowsBuildings();
buildRowsResearch();
buildRowsMoonBuildings();
buildRowsOrionBuildings();
buildRowsLfBuildings();
buildRowsLfResearch();
renderTable();
renderDefenseTable();
restoreAllInputsAfterSwitch();
const lfSel = $('lifeformSelect');
if (lfSel) lfSel.value = currentLifeformRace;
if (lfSel && lfSel._raceMenuRefresh) lfSel._raceMenuRefresh();
updateLfBonusesVisibility(currentLifeformRace);
const savedSumAllTabs = safeGet(KEYS.SUM_ALL_TABS, null);
if (savedSumAllTabs !== null) {
const checkbox = $('sumAllTabsCheckbox');
if (checkbox) checkbox.checked = savedSumAllTabs === 'true';
}
updateSumAllTabsRows();
}
function initApp() {
safeRemove(LEGACY_PERF_KEY);
safeRemove('og_calc_table_size_v1');
safeRemove('og_calc_table_size_v2');
injectSubrowStyles();
migrateThemeOrder();
currentTheme = clampTheme(parseInt(safeGet(KEYS.THEME, '0'), 10) || 0);
researchDiscounts = loadResearchDiscounts();
transportCapacities = loadTransportCapacities();
moveTmRowToTop();
pinLifeformSelectRight();
initThemeSelect();
enhanceRaceSelect($('lifeformSelect'));
applyPerfMode();
initSettingsPanel();
attachLiveThousandsFormatting('#boxValue');
attachInputsHandlers();
applyLang(currentLang(), true);
restoreFromStorage();
initHousesSafe();
initPanZoom();
initZoomControls();
activateLfSubtab(safeGet('og_calc_active_lf_subtab_v1', 'lf-buildings'), true);
activateBuildingSubtab(safeGet('og_calc_active_building_tab', 'planet'), true);
activateFleetSubtab(safeGet('og_calc_active_fleet_subtab', 'fleet'), true);
const sumAllTabsCheckbox = $('sumAllTabsCheckbox');
if (sumAllTabsCheckbox) sumAllTabsCheckbox.addEventListener('change', function () {
safeSet(KEYS.SUM_ALL_TABS, String(this.checked));
setOverviewMode(this.checked);
scheduleGlobalUpdate();
});
const savedView = safeGet('og_calc_active_view', 'costs');
switchView(savedView === 'houses' ? 'costs' : savedView);
document.querySelectorAll('.nav-btn').forEach((btn) => {
btn.addEventListener('click', () => switchView(btn.dataset.view));
});
window.addEventListener('load', () => {
if (safeGet('og_calc_active_view', 'costs') === 'expeditions') {
if (typeof window.initExpeditionUI === 'function') window.initExpeditionUI();
if (window.panZoomExpeditions) window.panZoomExpeditions.applyTransform();
}
});
const baseCurrencySelector = $('baseCurrencySelector');
if (baseCurrencySelector) {
baseCurrencySelector.value = safeGet(KEYS.BASE_CURRENCY, 'TRY');
baseCurrencySelector.addEventListener('change', function () {
safeSet(KEYS.BASE_CURRENCY, this.value);
updateBoxesCostTL();
});
}
const currencySelector = $('currencySelector');
if (currencySelector) {
currencySelector.value = safeGet(KEYS.CURRENCY, 'BYN');
currencySelector.addEventListener('change', function () {
safeSet(KEYS.CURRENCY, this.value);
updateBoxesCostTL();
updateCurrencySymbol();
});
}
updateCurrencySymbol();
window.addEventListener('beforeunload', () => {
saveAllInputsBeforeSwitch();
saveLfTotals();
});
document.addEventListener('visibilitychange', () => {
const bgVideo = $('bgVideo');
if (!bgVideo) return;
if (document.hidden) bgVideo.pause();
else if (!isPerfMode()) updateBackgroundVideo();
});
setActiveTab(safeGet(KEYS.ACTIVE_TAB, 'buildings'), true);
autoUpdateRatesIfStale();
recalcAll();
const sumCheckbox = $('sumAllTabsCheckbox');
if (sumCheckbox && sumCheckbox.checked) setOverviewMode(true);
}
if (document.readyState !== 'loading') initApp();
else document.addEventListener('DOMContentLoaded', initApp);
})();