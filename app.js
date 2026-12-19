/* =========================================================
   AR Kampus — navigasi ruangan & kampus (PWA)
   Fitur: QR/AR marker, rute per lantai, mini-map, jadwal,
          fasilitas, panah bertahap, sensor & demo.
   ========================================================= */

/* ---------------------------------------------------------
   1. DATA GEDUNG & GRAF SIMPUL (indoor positioning)
   --------------------------------------------------------- */
const BUILDINGS = ['Gedung A', 'Gedung B', 'Gedung C', 'Gedung D', 'Pusat', 'Luar Kampus'];
const SHORT = { A: 'Gedung A', B: 'Gedung B', C: 'Gedung C', D: 'Gedung D', P: 'Pusat' };
const FLOORS = ['Lantai 1', 'Lantai 2', 'Lantai 3'];

/* x = ke timur, y = ke utara pada peta (0..100) */
const NODES = [
  /* Gedung A — Lt.1 */
  { id: 'A1_c', name: 'Koridor Utama A', building: 'Gedung A', floor: 1, x: 50, y: 50, kind: 'corridor' },
  { id: 'A1_s', name: 'Tangga A Lt.1', building: 'Gedung A', floor: 1, x: 18, y: 50, kind: 'stairs' },
  { id: 'A1_l', name: 'Lift A Lt.1', building: 'Gedung A', floor: 1, x: 82, y: 50, kind: 'lift' },
  { id: 'A1_101', name: 'Ruang A-101', building: 'Gedung A', floor: 1, x: 30, y: 18, kind: 'room' },
  { id: 'A1_102', name: 'Ruang A-102', building: 'Gedung A', floor: 1, x: 66, y: 18, kind: 'room' },
  { id: 'A1_toilet', name: 'Toilet A Lt.1', building: 'Gedung A', floor: 1, x: 14, y: 80, kind: 'facility' },
  /* Gedung A — Lt.2 */
  { id: 'A2_c', name: 'Koridor A Lt.2', building: 'Gedung A', floor: 2, x: 50, y: 50, kind: 'corridor' },
  { id: 'A2_s', name: 'Tangga A Lt.2', building: 'Gedung A', floor: 2, x: 18, y: 50, kind: 'stairs' },
  { id: 'A2_l', name: 'Lift A Lt.2', building: 'Gedung A', floor: 2, x: 82, y: 50, kind: 'lift' },
  { id: 'A2_203', name: 'Ruang A-203', building: 'Gedung A', floor: 2, x: 30, y: 18, kind: 'room' },
  { id: 'A2_204', name: 'Ruang A-204', building: 'Gedung A', floor: 2, x: 66, y: 18, kind: 'room' },
  { id: 'A2_kantor', name: 'Ruang Dosen A', building: 'Gedung A', floor: 2, x: 66, y: 78, kind: 'room' },
  { id: 'A2_toilet', name: 'Toilet A Lt.2', building: 'Gedung A', floor: 2, x: 14, y: 80, kind: 'facility' },
  /* Gedung A — Lt.3 */
  { id: 'A3_c', name: 'Koridor A Lt.3', building: 'Gedung A', floor: 3, x: 50, y: 50, kind: 'corridor' },
  { id: 'A3_s', name: 'Tangga A Lt.3', building: 'Gedung A', floor: 3, x: 18, y: 50, kind: 'stairs' },
  { id: 'A3_l', name: 'Lift A Lt.3', building: 'Gedung A', floor: 3, x: 82, y: 50, kind: 'lift' },
  { id: 'A3_300', name: 'Kelas 300', building: 'Gedung A', floor: 3, x: 30, y: 18, kind: 'room' },
  { id: 'A3_301', name: 'Kelas 301', building: 'Gedung A', floor: 3, x: 66, y: 18, kind: 'room' },
  { id: 'A3_toilet', name: 'Toilet A Lt.3', building: 'Gedung A', floor: 3, x: 14, y: 80, kind: 'facility' },
  /* Gedung B */
  { id: 'B1_c', name: 'Koridor B Lt.1', building: 'Gedung B', floor: 1, x: 50, y: 50, kind: 'corridor' },
  { id: 'B1_s', name: 'Tangga B Lt.1', building: 'Gedung B', floor: 1, x: 18, y: 50, kind: 'stairs' },
  { id: 'B1_l', name: 'Lift B Lt.1', building: 'Gedung B', floor: 1, x: 82, y: 50, kind: 'lift' },
  { id: 'B1_lab1', name: 'Lab Komputer 1', building: 'Gedung B', floor: 1, x: 30, y: 18, kind: 'room' },
  { id: 'B1_musholla', name: 'Musholla B', building: 'Gedung B', floor: 1, x: 66, y: 80, kind: 'facility' },
  { id: 'B2_c', name: 'Koridor B Lt.2', building: 'Gedung B', floor: 2, x: 50, y: 50, kind: 'corridor' },
  { id: 'B2_s', name: 'Tangga B Lt.2', building: 'Gedung B', floor: 2, x: 18, y: 50, kind: 'stairs' },
  { id: 'B2_l', name: 'Lift B Lt.2', building: 'Gedung B', floor: 2, x: 82, y: 50, kind: 'lift' },
  { id: 'B2_lab2', name: 'Lab Fisika', building: 'Gedung B', floor: 2, x: 30, y: 18, kind: 'room' },
  { id: 'B2_toilet', name: 'Toilet B Lt.2', building: 'Gedung B', floor: 2, x: 66, y: 80, kind: 'facility' },
  /* Gedung C */
  { id: 'C1_c', name: 'Koridor C Lt.1', building: 'Gedung C', floor: 1, x: 50, y: 50, kind: 'corridor' },
  { id: 'C1_perp', name: 'Perpustakaan', building: 'Gedung C', floor: 1, x: 28, y: 20, kind: 'room' },
  { id: 'C1_atm', name: 'ATM Kampus', building: 'Gedung C', floor: 1, x: 72, y: 20, kind: 'facility' },
  { id: 'C1_wifi', name: 'Titik Wifi C', building: 'Gedung C', floor: 1, x: 72, y: 78, kind: 'facility' },
  /* Gedung D */
  { id: 'D1_c', name: 'Koridor D Lt.1', building: 'Gedung D', floor: 1, x: 50, y: 50, kind: 'corridor' },
  { id: 'D1_aula', name: 'Aula Besar', building: 'Gedung D', floor: 1, x: 28, y: 20, kind: 'room' },
  { id: 'D1_parkir', name: 'Area Parkir D', building: 'Gedung D', floor: 1, x: 74, y: 78, kind: 'facility' },
  /* Pusat */
  { id: 'P1_c', name: 'Koridor Pusat', building: 'Pusat', floor: 1, x: 50, y: 50, kind: 'corridor' },
  { id: 'P1_kantin', name: 'Kantin Kampus', building: 'Pusat', floor: 1, x: 28, y: 20, kind: 'facility' },
  { id: 'P1_esk', name: 'Eskalator Pusat Lt.1', building: 'Pusat', floor: 1, x: 62, y: 50, kind: 'escalator' },
  { id: 'P1_musholla', name: 'Musholla Pusat', building: 'Pusat', floor: 1, x: 74, y: 78, kind: 'facility' },
  { id: 'P2_c', name: 'Koridor Pusat Lt.2', building: 'Pusat', floor: 2, x: 50, y: 50, kind: 'corridor' },
  { id: 'P2_esk', name: 'Eskalator Pusat Lt.2', building: 'Pusat', floor: 2, x: 62, y: 50, kind: 'escalator' },
  { id: 'P2_kantin', name: 'Kantin Lt.2', building: 'Pusat', floor: 2, x: 28, y: 20, kind: 'facility' }
];

/* [simpulA, simpulB, jenis]: walk | stairs | lift | escalator */
const LINKS = [
  ['A1_c', 'A1_s', 'walk'], ['A1_c', 'A1_l', 'walk'], ['A1_c', 'A1_101', 'walk'],
  ['A1_c', 'A1_102', 'walk'], ['A1_c', 'A1_toilet', 'walk'],
  ['A2_c', 'A2_s', 'walk'], ['A2_c', 'A2_l', 'walk'], ['A2_c', 'A2_203', 'walk'],
  ['A2_c', 'A2_204', 'walk'], ['A2_c', 'A2_kantor', 'walk'], ['A2_c', 'A2_toilet', 'walk'],
  ['A3_c', 'A3_s', 'walk'], ['A3_c', 'A3_l', 'walk'], ['A3_c', 'A3_300', 'walk'],
  ['A3_c', 'A3_301', 'walk'], ['A3_c', 'A3_toilet', 'walk'],
  ['A1_s', 'A2_s', 'stairs'], ['A2_s', 'A3_s', 'stairs'],
  ['A1_l', 'A2_l', 'lift'], ['A2_l', 'A3_l', 'lift'],

  ['B1_c', 'B1_s', 'walk'], ['B1_c', 'B1_l', 'walk'], ['B1_c', 'B1_lab1', 'walk'],
  ['B1_c', 'B1_musholla', 'walk'],
  ['B2_c', 'B2_s', 'walk'], ['B2_c', 'B2_l', 'walk'], ['B2_c', 'B2_lab2', 'walk'],
  ['B2_c', 'B2_toilet', 'walk'],
  ['B1_s', 'B2_s', 'stairs'], ['B1_l', 'B2_l', 'lift'],

  ['C1_c', 'C1_perp', 'walk'], ['C1_c', 'C1_atm', 'walk'], ['C1_c', 'C1_wifi', 'walk'],
  ['D1_c', 'D1_aula', 'walk'], ['D1_c', 'D1_parkir', 'walk'],

  ['P1_c', 'P1_kantin', 'walk'], ['P1_c', 'P1_esk', 'walk'],
  ['P1_c', 'P1_musholla', 'walk'], ['P2_c', 'P2_esk', 'walk'], ['P2_c', 'P2_kantin', 'walk'],
  ['P1_esk', 'P2_esk', 'escalator'],

  /* hubungan antar gedung (luar ruangan) */
  ['A1_c', 'P1_c', 'walk'], ['B1_c', 'P1_c', 'walk'],
  ['C1_c', 'P1_c', 'walk'], ['D1_c', 'P1_c', 'walk']
];

/* ---------------------------------------------------------
   2. RUANGAN, FASILITAS, JADWAL
   --------------------------------------------------------- */
const ROOMS = [
  { id: 'a101', name: 'Ruang A-101', building: 'Gedung A', floor: 'Lantai 1', type: 'Kelas', node: 'A1_101' },
  { id: 'a102', name: 'Ruang A-102', building: 'Gedung A', floor: 'Lantai 1', type: 'Kelas', node: 'A1_102' },
  { id: 'a203', name: 'Ruang A-203', building: 'Gedung A', floor: 'Lantai 2', type: 'Kelas', node: 'A2_203' },
  { id: 'a204', name: 'Ruang A-204', building: 'Gedung A', floor: 'Lantai 2', type: 'Kelas', node: 'A2_204' },
  { id: 'a300', name: 'Kelas 300', building: 'Gedung A', floor: 'Lantai 3', type: 'Kelas', node: 'A3_300' },
  { id: 'a301', name: 'Kelas 301', building: 'Gedung A', floor: 'Lantai 3', type: 'Kelas', node: 'A3_301' },
  { id: 'lab1', name: 'Lab Komputer 1', building: 'Gedung B', floor: 'Lantai 1', type: 'Laboratorium', node: 'B1_lab1' },
  { id: 'lab2', name: 'Lab Fisika', building: 'Gedung B', floor: 'Lantai 2', type: 'Laboratorium', node: 'B2_lab2' },
  { id: 'perp', name: 'Perpustakaan', building: 'Gedung C', floor: 'Lantai 1', type: 'Fasilitas', node: 'C1_perp' },
  { id: 'kant', name: 'Ruang Dosen A', building: 'Gedung A', floor: 'Lantai 2', type: 'Kantor', node: 'A2_kantor' },
  { id: 'aula', name: 'Aula Besar', building: 'Gedung D', floor: 'Lantai 1', type: 'Fasilitas', node: 'D1_aula' }
];

const FACILITIES = [
  { id: 'f1', name: 'Toilet Gedung A', building: 'Gedung A', floor: 'Lantai 1', type: 'Toilet', node: 'A1_toilet' },
  { id: 'f2', name: 'Toilet A Lt.2', building: 'Gedung A', floor: 'Lantai 2', type: 'Toilet', node: 'A2_toilet' },
  { id: 'f3', name: 'Toilet A Lt.3', building: 'Gedung A', floor: 'Lantai 3', type: 'Toilet', node: 'A3_toilet' },
  { id: 'f4', name: 'Musholla Pusat', building: 'Pusat', floor: 'Lantai 1', type: 'Musholla', node: 'P1_musholla' },
  { id: 'f5', name: 'Musholla B', building: 'Gedung B', floor: 'Lantai 1', type: 'Musholla', node: 'B1_musholla' },
  { id: 'f6', name: 'Kantin Kampus', building: 'Pusat', floor: 'Lantai 1', type: 'Kantin', node: 'P1_kantin' },
  { id: 'f7', name: 'Kantin Lt.2', building: 'Pusat', floor: 'Lantai 2', type: 'Kantin', node: 'P2_kantin' },
  { id: 'f8', name: 'Area Parkir D', building: 'Gedung D', floor: 'Lantai 1', type: 'Parkir', node: 'D1_parkir' },
  { id: 'f9', name: 'ATM Kampus', building: 'Gedung C', floor: 'Lantai 1', type: 'ATM', node: 'C1_atm' },
  { id: 'f10', name: 'Titik Wifi C', building: 'Gedung C', floor: 'Lantai 1', type: 'Wifi', node: 'C1_wifi' },
  { id: 'f11', name: 'Lift Gedung A', building: 'Gedung A', floor: 'Lantai 1', type: 'Lift', node: 'A1_l' },
  { id: 'f12', name: 'Lift Gedung B', building: 'Gedung B', floor: 'Lantai 1', type: 'Lift', node: 'B1_l' },
  { id: 'f13', name: 'Eskalator Pusat', building: 'Pusat', floor: 'Lantai 1', type: 'Eskalator', node: 'P1_esk' }
];
const FACILITY_TYPES = ['Semua', 'Toilet', 'Musholla', 'Kantin', 'Parkir', 'ATM', 'Wifi', 'Lift', 'Eskalator'];

const SCHEDULE = [
  { course: 'Pemrograman Mobile', lecturer: 'Pak Hilmi', day: 'Senin', time: '08:00', room: 'a300' },
  { course: 'Sistem Operasi', lecturer: 'Bu Sari', day: 'Senin', time: '10:00', room: 'a203' },
  { course: 'Jaringan Komputer', lecturer: 'Pak Budi', day: 'Selasa', time: '09:00', room: 'lab1' },
  { course: 'Matematika Diskrit', lecturer: 'Bu Rina', day: 'Rabu', time: '08:00', room: 'a101' },
  { course: 'Rancang Bangun', lecturer: 'Pak Anwar', day: 'Kamis', time: '13:00', room: 'a300' },
  { course: 'Praktikum Jaringan', lecturer: 'Pak Budi', day: 'Jumat', time: '09:00', room: 'lab2' }
];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const TYPES = ['Semua', 'Kelas', 'Laboratorium', 'Kantor', 'Fasilitas'];

/* ---------------------------------------------------------
   3. KONFIGURASI & STATE
   --------------------------------------------------------- */
const CONFIG = {
  campusName: 'Kampus Utama (demo)',
  origin: { lat: -6.3000, lng: 106.8000 },
  calibrated: false
};

const state = {
  screen: 'home',
  filter: 'Semua',
  facilityFilter: 'Semua',
  destination: null,
  currentLocation: { building: 'Gedung A', floor: 'Lantai 1' },
  currentNodeId: 'A1_c',
  position: null,
  origin: { ...CONFIG.origin },
  heading: 0,
  targetBearing: 0,
  distance: 0,
  demo: true,
  demoHeading: 180,
  outdoor: false,
  sheetCollapsed: false,
  arrowsBuilt: false,
  cameraOn: false,
  gpsReady: false,
  compassReady: false,
  nativeHeadingReady: false,
  rawHeading: null,
  arrowAngle: 0,
  arrowTarget: 0,
  watchId: null,
  route: null,
  steps: [],
  stepIndex: 0,
  mapBuilding: 'Gedung A',
  mapFloor: 1,
  qrStream: null,
  qrTimer: null,
  lastReminder: null
};

/* ---------------------------------------------------------
   4. ELEMEN DOM
   --------------------------------------------------------- */
const $ = (s) => document.querySelector(s);
const el = {
  screens: { home: $('#screen-home'), nav: $('#screen-nav'), settings: $('#screen-settings') },
  quickFilters: $('#quickFilters'), roomList: $('#roomList'), roomCount: $('#roomCount'), search: $('#searchInput'),
  bottomNav: $('#bottomNav'), toast: $('#toast'),
  compassBar: $('#compassBar'), targetNotch: $('#targetNotch'),
  worldMarker: $('#worldMarker'), markerName: $('#markerName'), markerDistance: $('#markerDistance'),
  edgeIndicator: $('#edgeIndicator'), edgeChevron: $('#edgeChevron'), edgeText: $('#edgeText'),
  directionLabel: $('#directionLabel'), distanceValue: $('#distanceValue'), headingValue: $('#headingValue'),
  currentLocationLabel: $('#currentLocationLabel'), buildingOptions: $('#buildingOptions'),
  floorOptions: $('#floorOptions'), nodeOptions: $('#nodeOptions'),
  youLoc: $('#youLoc'), destLoc: $('#destLoc'), floorHint: $('#floorHint'), locationModal: $('#locationModal'),
  navTitle: $('#navTitle'), navSubtitle: $('#navSubtitle'),
  camera: $('#camera'), cameraFallback: $('#cameraFallback'), camBtn: $('#camBtn'), demoBtn: $('#demoBtn'),
  demoToggle: $('#demoToggle'), headingSlider: $('#headingSlider'), sliderVal: $('#sliderVal'),
  gpsStatus: $('#gpsStatus'), compassStatus: $('#compassStatus'), modeStatus: $('#modeStatus'),
  sensorRaw: $('#sensorRaw'),
  stepPanel: $('#stepPanel'), stepNumber: $('#stepNumber'), stepText: $('#stepText'), stepArrows: $('#stepArrows'),
  groundArrows: $('#groundArrows'), groundArrowFlow: $('#groundArrowFlow'),
  objectiveLabel: $('#objectiveLabel'), markerDiamond: $('#markerDiamond'),
  questBeam: $('#questBeam'), questGround: $('#questGround'), outdoorBtn: $('#outdoorBtn'),
  sheetToggle: $('#sheetToggle'), sheetHint: $('#sheetHint'), sheetContent: $('#sheetContent'),
  sheetCollapsed: $('#sheetCollapsed'), collapsedDistance: $('#collapsedDistance'), collapsedStep: $('#collapsedStep'),
  stepCount: $('#stepCount'), stepList: $('#stepList'),
  facilityChips: $('#facilityChips'), facilityList: $('#facilityList'),
  nextClassCard: $('#nextClassCard'), scheduleList: $('#scheduleList'), scheduleModal: $('#scheduleModal'),
  mapModal: $('#mapModal'), mapSvg: $('#mapSvg'), mapFloorTabs: $('#mapFloorTabs'), mapTitle: $('#mapTitle'),
  qrModal: $('#qrModal'), qrVideo: $('#qrVideo'), qrResult: $('#qrResult'), qrManual: $('#qrManual')
};

/* ---------------------------------------------------------
   5. HELPER MATEMATIKA & GRAF
   --------------------------------------------------------- */
const toRad = (d) => d * Math.PI / 180;
const toDeg = (r) => r * 180 / Math.PI;
const norm = (d) => ((d % 360) + 360) % 360;
const node = (id) => NODES.find(n => n.id === id);
const floorNumber = (f) => Number(String(f).replace(/\D/g, '')) || 1;
const shortLoc = (loc) => `${loc.building} • Lt.${floorNumber(loc.floor)}`;

function offsetToLatLng(origin, x, y) {
  return { lat: origin.lat + y / 111320, lng: origin.lng + x / (111320 * Math.cos(toRad(origin.lat))) };
}
function haversine(a, b) {
  const R = 6371000, dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
function bearing(a, b) {
  const p1 = toRad(a.lat), p2 = toRad(b.lat), dl = toRad(b.lng - a.lng);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return norm(toDeg(Math.atan2(y, x)));
}
function bearingXY(a, b) { return norm(toDeg(Math.atan2(b.x - a.x, b.y - a.y))); }

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2600);
}

const EDGE_COST = { walk: 1, lift: 2, escalator: 2, stairs: 3 };

function dijkstra(startId, endId) {
  if (!node(startId) || !node(endId)) return null;
  const dist = {}, prev = {}, q = new Set(NODES.map(n => n.id));
  NODES.forEach(n => dist[n.id] = Infinity);
  dist[startId] = 0;

  while (q.size) {
    let u = null, best = Infinity;
    q.forEach(id => { if (dist[id] < best) { best = dist[id]; u = id; } });
    if (u === null) break;
    q.delete(u);
    if (u === endId) break;
    LINKS.filter(l => l[0] === u || l[1] === u).forEach(l => {
      const v = l[0] === u ? l[1] : l[0];
      const alt = dist[u] + (EDGE_COST[l[2]] || 1);
      if (alt < dist[v]) { dist[v] = alt; prev[v] = { u, type: l[2] }; }
    });
  }
  if (!isFinite(dist[endId])) return null;

  const path = [];
  let cur = endId;
  while (cur) { path.unshift(cur); cur = prev[cur]?.u; }
  const steps = [];
  for (let i = 1; i < path.length; i++) {
    const a = node(path[i - 1]), b = node(path[i]);
    const link = LINKS.find(l => (l[0] === path[i - 1] && l[1] === path[i]) || (l[1] === path[i - 1] && l[0] === path[i]));
    steps.push({ from: a, to: b, type: link ? link[2] : 'walk' });
  }
  const meters = steps.reduce((sum, s) => sum + (s.type === 'walk' ? Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) * 2 : 6), 0);
  return { path, steps, cost: dist[endId], meters };
}

function buildInstructions(steps, dest) {
  const out = [];
  let buffer = null;
  const flush = () => {
    if (!buffer) return;
    const dx = buffer.to.x - buffer.from.x, dy = buffer.to.y - buffer.from.y;
    const m = Math.max(2, Math.round(Math.hypot(dx, dy) * 2));
    out.push({ text: `Jalan ${m} m lurus ke depan menuju ${buffer.to.name}`, kind: 'walk', node: buffer.to.id, bearing: bearingXY(buffer.from, buffer.to) });
    buffer = null;
  };
  steps.forEach(s => {
    if (s.type === 'walk') {
      if (!buffer) buffer = { from: s.from, to: s.to };
      else buffer.to = s.to;
      return;
    }
    flush();
    const up = s.to.floor > s.from.floor;
    const name = s.type === 'stairs' ? (up ? 'Naik tangga' : 'Turun tangga')
      : s.type === 'lift' ? (up ? 'Naik lift' : 'Turun lift')
        : (up ? 'Naik eskalator' : 'Turun eskalator');
    out.push({ text: `${name} ke Lantai ${s.to.floor} • ${s.to.name}`, kind: s.type, node: s.to.id, bearing: bearingXY(s.from, s.to) });
  });
  flush();
  out.push({ text: `Tiba di ${dest.name}`, kind: 'arrive', node: dest.nodeId, bearing: null });
  return out;
}

function minutesUntil(item) {
  const now = new Date();
  const [h, m] = item.time.split(':').map(Number);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  const dayIdx = DAYS.indexOf(item.day);
  let delta = (dayIdx - now.getDay() + 7) % 7;
  if (delta === 0 && target < now) delta = 7;
  target.setDate(now.getDate() + delta);
  return Math.round((target - now) / 60000);
}
function nextClass() {
  return SCHEDULE.map(s => ({ ...s, mins: minutesUntil(s) })).sort((a, b) => a.mins - b.mins)[0];
}

/* ---------------------------------------------------------
   6. NAVIGASI LAYAR
   --------------------------------------------------------- */
function go(screen) {
  state.screen = screen;
  Object.entries(el.screens).forEach(([k, n]) => n.classList.toggle('hidden-screen', k !== screen));
  el.bottomNav.classList.toggle('hidden', screen === 'nav');
  document.querySelectorAll('.nav-item').forEach(b => {
    const on = b.dataset.tab === screen;
    b.classList.toggle('active', on);
    b.classList.toggle('text-slate-400', !on);
  });
  if (screen === 'settings') syncSettings();
}

/* ---------------------------------------------------------
   7. BERANDA: FILTER, RUANGAN, FASILITAS, JADWAL
   --------------------------------------------------------- */
function renderFilters() {
  el.quickFilters.innerHTML = TYPES.map(t => {
    const on = state.filter === t;
    return `<button onclick="setFilter('${t}')" class="shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold ring-1 transition ${on ? 'bg-brand-500 text-slate-950 ring-brand-400 shadow-glow' : 'glass text-slate-300 ring-white/10 active:scale-95'}">${t}</button>`;
  }).join('');
}
function setFilter(t) { state.filter = t; renderFilters(); renderRooms(); }

function renderRooms() {
  const q = (el.search.value || '').trim().toLowerCase();
  const list = ROOMS.filter(r => {
    const okType = state.filter === 'Semua' || r.type === state.filter;
    const okQ = !q || `${r.name} ${r.building} ${r.floor} ${r.type}`.toLowerCase().includes(q);
    return okType && okQ;
  });
  el.roomCount.textContent = `${list.length} ruangan`;
  if (!list.length) {
    el.roomList.innerHTML = `<div class="rounded-2xl glass ring-1 ring-white/10 p-6 text-center text-sm text-slate-400">Ruangan tidak ditemukan.</div>`;
    return;
  }
  el.roomList.innerHTML = list.map((r, i) => {
    const d = routeDistance(r.node);
    const icon = r.type === 'Laboratorium' ? '🧪' : r.type === 'Kantor' ? '💼' : r.type === 'Fasilitas' ? '📍' : '📚';
    return `<button onclick="openNav('${r.id}')" style="animation-delay:${i * 30}ms" class="fade-up w-full flex items-center gap-3 rounded-2xl glass ring-1 ring-white/10 p-3.5 text-left active:scale-[.98] transition hover:ring-brand-400/40">
      <div class="h-11 w-11 shrink-0 rounded-xl bg-brand-500/10 ring-1 ring-brand-400/20 flex items-center justify-center text-lg">${icon}</div>
      <div class="min-w-0 flex-1"><p class="text-sm font-bold truncate">${r.name}</p><p class="text-[11px] text-slate-400 truncate">${r.building} • ${r.floor}</p></div>
      <div class="text-right shrink-0"><p class="text-xs font-extrabold text-brand-400">${d} m</p><svg viewBox="0 0 24 24" class="h-4 w-4 ml-auto mt-1 text-slate-500" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></div>
    </button>`;
  }).join('');
}

function routeDistance(toNode) {
  const r = dijkstra(state.currentNodeId, toNode);
  return r ? Math.round(r.meters) : 0;
}

function renderFacilities() {
  el.facilityChips.innerHTML = FACILITY_TYPES.map(t => {
    const on = state.facilityFilter === t;
    return `<button onclick="setFacilityFilter('${t}')" class="shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 transition ${on ? 'bg-brand-500 text-slate-950 ring-brand-400' : 'bg-white/5 text-slate-300 ring-white/10'}">${t}</button>`;
  }).join('');

  const list = FACILITIES
    .filter(f => state.facilityFilter === 'Semua' || f.type === state.facilityFilter)
    .map(f => ({ ...f, dist: routeDistance(f.node) }))
    .sort((a, b) => a.dist - b.dist);

  el.facilityList.innerHTML = list.slice(0, 8).map(f => {
    const icon = f.type === 'Toilet' ? '🚻' : f.type === 'Musholla' ? '🕌' : f.type === 'Kantin' ? '🍜' : f.type === 'Parkir' ? '🅿️' : f.type === 'ATM' ? '💳' : f.type === 'Wifi' ? '📶' : f.type === 'Lift' ? '🛗' : '↗️';
    return `<button onclick="openFacilityNav('${f.id}')" class="flex items-center gap-2 rounded-xl glass ring-1 ring-white/10 p-2.5 text-left active:scale-95 transition">
      <span class="text-base">${icon}</span>
      <span class="min-w-0 flex-1"><span class="block text-[11px] font-bold truncate">${f.name}</span><span class="block text-[9px] text-slate-400 truncate">Lt.${floorNumber(f.floor)} • ${f.dist} m</span></span>
    </button>`;
  }).join('');
}
function setFacilityFilter(t) { state.facilityFilter = t; renderFacilities(); }

function renderNextClass() {
  const n = nextClass();
  if (!n) { el.nextClassCard.innerHTML = ''; return; }
  const room = ROOMS.find(r => r.id === n.room);
  const when = n.mins <= 0 ? 'hari ini' : `${n.mins} menit lagi`;
  el.nextClassCard.innerHTML = `
    <div class="flex items-center gap-3">
      <div class="h-10 w-10 shrink-0 rounded-xl bg-brand-500/15 ring-1 ring-brand-400/25 flex items-center justify-center text-lg">📘</div>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-extrabold truncate">${n.course}</p>
        <p class="text-[10px] text-slate-400 truncate">${n.day} • ${n.time} • ${room ? room.name : '—'} • ${when}</p>
      </div>
      <button onclick="navigateToClass('${n.room}')" class="shrink-0 rounded-xl bg-brand-500 px-3 py-2 text-[10px] font-extrabold text-slate-950 active:scale-95">Ke kelas ›</button>
    </div>`;
}

function openSchedule() {
  el.scheduleList.innerHTML = SCHEDULE.map(s => {
    const room = ROOMS.find(r => r.id === s.room);
    return `<button onclick="navigateToClass('${s.room}')" class="w-full flex items-center gap-3 rounded-xl glass ring-1 ring-white/10 p-3 text-left active:scale-[.98] transition">
      <div class="h-9 w-9 shrink-0 rounded-lg bg-brand-500/10 ring-1 ring-brand-400/20 flex items-center justify-center text-sm">📘</div>
      <div class="min-w-0 flex-1"><p class="text-xs font-bold truncate">${s.course}</p><p class="text-[10px] text-slate-400 truncate">${s.day} • ${s.time} • ${s.lecturer}</p></div>
      <div class="text-right shrink-0"><p class="text-[10px] font-bold text-brand-400 truncate">${room ? room.name : '—'}</p><p class="text-[9px] text-slate-500">Lt.${room ? floorNumber(room.floor) : '?'}</p></div>
    </button>`;
  }).join('');
  el.scheduleModal.classList.remove('hidden');
  el.scheduleModal.classList.add('flex');
}
function closeSchedule() { el.scheduleModal.classList.add('hidden'); el.scheduleModal.classList.remove('flex'); }
function navigateToClass(roomId) { closeSchedule(); openNav(roomId); showToast('Rute ke ruang kuliah siap'); }

setInterval(() => {
  const n = nextClass();
  if (!n || n.mins > 10 || n.mins <= 0) return;
  const key = n.course + n.time + DAYS[new Date().getDay()];
  if (state.lastReminder === key) return;
  state.lastReminder = key;
  showToast(`⏰ ${n.course} mulai ${n.mins} menit lagi — siap berangkat?`);
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('AR Kampus', { body: `${n.course} mulai ${n.mins} menit lagi.` });
  }
}, 30000);

/* ---------------------------------------------------------
   8. LOKASI ANDA (manual + QR marker)
   --------------------------------------------------------- */
function currentNode() { return node(state.currentNodeId) || node('A1_c'); }

function updateLocationUI() {
  const here = currentNode();
  el.currentLocationLabel.textContent = `${state.currentLocation.building} • ${state.currentLocation.floor} • ${here.name}`;
  el.youLoc.textContent = shortLoc(state.currentLocation);
  if (!state.destination) return;
  el.destLoc.textContent = shortLoc(state.destination);
  const cur = floorNumber(state.currentLocation.floor);
  const dest = floorNumber(state.destination.floor);
  const diff = dest - cur;
  const same = state.currentLocation.building === state.destination.building;
  let hint;
  if (diff > 0) hint = same ? `Naik ${diff} lantai di gedung ini` : `Naik ${diff} lantai • ${state.destination.building}`;
  else if (diff < 0) hint = same ? `Turun ${-diff} lantai di gedung ini` : `Turun ${-diff} lantai • ${state.destination.building}`;
  else hint = same ? 'Lantai yang sama' : `Lantai sama • ${state.destination.building}`;
  el.floorHint.textContent = hint;
}

function openLocationPicker() { renderLocationOptions(); showModal(el.locationModal); }
function closeLocationPicker() { hideModal(el.locationModal); updateLocationUI(); showToast('Lokasi Anda diperbarui'); }

function renderLocationOptions() {
  el.buildingOptions.innerHTML = BUILDINGS.map(b => {
    const on = state.currentLocation.building === b;
    return `<button onclick="chooseBuilding('${b}')" class="rounded-xl py-2.5 text-[11px] font-bold ring-1 active:scale-95 transition ${on ? 'bg-brand-500 text-slate-950 ring-brand-400' : 'bg-white/5 text-slate-300 ring-white/10'}">${b}</button>`;
  }).join('');
  el.floorOptions.innerHTML = FLOORS.map(f => {
    const on = floorNumber(state.currentLocation.floor) === floorNumber(f);
    return `<button onclick="chooseFloor('${f}')" class="rounded-xl py-2.5 text-[11px] font-bold ring-1 active:scale-95 transition ${on ? 'bg-brand-500 text-slate-950 ring-brand-400' : 'bg-white/5 text-slate-300 ring-white/10'}">${f}</button>`;
  }).join('');
  const b = state.currentLocation.building, f = floorNumber(state.currentLocation.floor);
  const nodes = NODES.filter(n => n.building === b && n.floor === f);
  el.nodeOptions.innerHTML = nodes.map(n => {
    const on = state.currentNodeId === n.id;
    return `<button onclick="chooseNode('${n.id}')" class="rounded-xl px-2 py-2.5 text-[10px] font-bold ring-1 active:scale-95 transition ${on ? 'bg-amber-400 text-slate-950 ring-amber-300' : 'bg-white/5 text-slate-300 ring-white/10'}">${n.name}</button>`;
  }).join('');
}
function chooseBuilding(b) {
  state.currentLocation.building = b;
  state.outdoor = (b === 'Luar Kampus');
  syncSettings();
  const c = NODES.find(n => n.building === b && n.floor === 1 && n.kind === 'corridor') || NODES.find(n => n.building === b && n.kind === 'corridor');
  state.currentNodeId = c ? c.id : state.currentNodeId;
  state.currentLocation.floor = `Lantai ${c ? c.floor : 1}`;
  renderLocationOptions(); refreshAll();
}
function chooseFloor(f) {
  const fl = floorNumber(f);
  state.currentLocation.floor = `Lantai ${fl}`;
  const c = NODES.find(n => n.building === state.currentLocation.building && n.floor === fl && n.kind === 'corridor');
  if (c) state.currentNodeId = c.id;
  renderLocationOptions(); refreshAll();
}
function chooseNode(id) { state.currentNodeId = id; renderLocationOptions(); refreshAll(); }

function showModal(m) { m.classList.remove('hidden'); m.classList.add('flex'); }
function hideModal(m) { m.classList.add('hidden'); m.classList.remove('flex'); }

async function openQR() {
  showModal(el.qrModal);
  el.qrResult.textContent = 'Menunggu kode...';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
    state.qrStream = stream;
    el.qrVideo.srcObject = stream;
    await el.qrVideo.play();
    if ('BarcodeDetector' in window) {
      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      state.qrTimer = setInterval(async () => {
        try {
          const codes = await detector.detect(el.qrVideo);
          if (codes.length) { clearInterval(state.qrTimer); applyMarker(codes[0].rawValue); }
        } catch (_) { /* abaikan frame gagal */ }
      }, 500);
      el.qrResult.textContent = 'Scanning QR...';
    } else {
      el.qrResult.textContent = 'Browser tidak mendukung BarcodeDetector — masukkan kode manual.';
    }
  } catch (e) {
    el.qrResult.textContent = 'Kamera tidak tersedia — masukkan kode manual.';
  }
}
function closeQR() {
  hideModal(el.qrModal);
  clearInterval(state.qrTimer);
  if (state.qrStream) { state.qrStream.getTracks().forEach(t => t.stop()); state.qrStream = null; }
}
function applyMarker(raw) {
  const code = String(raw || '').trim().toUpperCase();
  const parts = code.split(/[|:]/).map(s => s.trim()).filter(Boolean);
  let id = null;
  if (parts.length >= 3) {
    const b = SHORT[parts[0]], fl = Number(parts[1]);
    id = parts[2];
    if (!node(id)) {
      const found = NODES.find(n => n.building === b && n.floor === fl && n.name.toLowerCase().includes(parts[2].toLowerCase()));
      if (found) id = found.id;
    }
  } else if (parts.length === 1) id = parts[0];
  const n = node(id);
  if (!n) { el.qrResult.textContent = `Kode tidak dikenali: ${code}`; return; }
  state.currentNodeId = n.id;
  state.currentLocation = { building: n.building, floor: `Lantai ${n.floor}` };
  state.outdoor = (n.building === 'Luar Kampus');
  syncSettings();
  el.qrResult.textContent = `✓ ${n.name} • ${n.building} Lt.${n.floor}`;
  refreshAll();
  showToast('Posisi diperbarui dari QR marker');
  setTimeout(closeQR, 1300);
}

/* ---------------------------------------------------------
   9. NAVIGASI AR + RUTE
   --------------------------------------------------------- */
function openNav(roomId) {
  const r = ROOMS.find(x => x.id === roomId);
  if (!r) return;
  openTarget({ name: r.name, building: r.building, floor: r.floor, nodeId: r.node, type: r.type, refId: r.id });
}
function openFacilityNav(id) {
  const f = FACILITIES.find(x => x.id === id);
  if (!f) return;
  openTarget({ name: f.name, building: f.building, floor: f.floor, nodeId: f.node, type: f.type, refId: f.id });
}
function openTarget(t) {
  state.destination = t;
  el.navTitle.textContent = t.name;
  el.navSubtitle.textContent = `${t.building} • ${t.floor} • ${t.type}`;
  el.markerName.textContent = t.name;
  state.mapBuilding = t.building;
  state.mapFloor = floorNumber(t.floor);
  state.sheetCollapsed = false;
  go('nav');
  applySheetState();
  updateTarget();
  updateLocationUI();
  updateAR();
  renderSteps();
  renderMap();
  showToast('Rute siap — ikuti langkah di bawah');
}
function openQuickNav() { const t = state.destination ? state.destination.refId : (ROOMS[0] && ROOMS[0].id); if (t) openNav(t); }
function stopNav() { stopCamera(); go('home'); refreshAll(); }

function updateTarget() {
  if (!state.destination) return;
  const from = currentNode(), dest = node(state.destination.nodeId);
  if (from && dest) {
    const r = dijkstra(from.id, dest.id);
    if (r) {
      state.route = r;
      state.steps = buildInstructions(r.steps, state.destination);
      state.stepIndex = 0;
      state.distance = Math.round(r.meters);
      state.demoDistance = state.distance;
      /* Panah dikunci ke bearing koordinat tujuan, bukan ke simpul langkah */
      state.targetBearing = bearingXY(from, dest);
      return;
    }
  }
  /* fallback GPS luar ruangan */
  const pos = state.position || state.origin;
  const target = offsetToLatLng(state.origin, 0, 0);
  state.targetBearing = bearing(pos, target);
  state.distance = Math.round(haversine(pos, target));
  state.steps = [];
}

function applyStepBearing() {
  const s = state.steps[state.stepIndex];
  if (s && s.bearing != null) state.targetBearing = s.bearing;
}

function nextStep() {
  if (!state.steps.length) return;
  if (state.stepIndex < state.steps.length - 1) {
    state.stepIndex++;
    applyStepBearing();
    renderSteps();
    updateAR();
    showToast(state.steps[state.stepIndex].text);
  } else showToast('Anda sudah tiba di tujuan 🎉');
}
function prevStep() {
  if (state.stepIndex > 0) { state.stepIndex--; applyStepBearing(); renderSteps(); updateAR(); }
}

setInterval(() => {
  if (state.demo && state.screen === 'nav' && state.steps.length) {
    if (state.stepIndex < state.steps.length - 1) {
      state.stepIndex++;
      applyStepBearing();
      renderSteps();
    }
    state.demoDistance = Math.max(1, (state.demoDistance ?? state.distance) - 0.12);
    updateAR();
  }
}, 5000);

function renderSteps() {
  const steps = state.steps;
  if (!steps.length) {
    el.stepPanel.classList.add('hidden');
    return;
  }
  el.stepPanel.classList.remove('hidden');
  const cur = steps[state.stepIndex];
  el.stepNumber.textContent = state.stepIndex + 1;
  el.stepText.textContent = cur.text;
  el.stepCount.textContent = `${state.stepIndex + 1}/${steps.length}`;
  const filled = Math.round(((state.stepIndex + 1) / steps.length) * 6);
  el.stepArrows.innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<svg viewBox="0 0 24 24" class="h-3.5 w-3.5 ${i < filled ? 'text-amber-400' : 'text-white/15'}" fill="currentColor"><path d="m9 4 8 8-8 8-2-2 6-6-6-6 2-2Z"/></svg>`
  ).join('');
  el.stepList.innerHTML = steps.slice(Math.max(0, state.stepIndex - 1), state.stepIndex + 3).map((s, i) => {
    const idx = Math.max(0, state.stepIndex - 1) + i;
    const on = idx === state.stepIndex;
    return `<button onclick="jumpStep(${idx})" class="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left ${on ? 'bg-amber-400/10' : ''}"><span class="text-[9px] ${on ? 'text-amber-300' : 'text-slate-500'}">${idx + 1}</span><span class="text-[10px] ${on ? 'text-white font-bold' : 'text-slate-400'} truncate">${s.text}</span></button>`;
  }).join('');
}
function jumpStep(i) { state.stepIndex = Math.max(0, Math.min(state.steps.length - 1, i)); applyStepBearing(); renderSteps(); updateAR(); }

function applySheetState() {
  const c = state.sheetCollapsed;
  el.sheetContent.classList.toggle('hidden', c);
  el.sheetContent.classList.toggle('block', !c);
  el.sheetCollapsed.classList.toggle('hidden', !c);
  el.sheetCollapsed.classList.toggle('flex', c);
  el.sheetHint.textContent = c ? 'Buka panel ▴' : 'Tutup panel ▾';
  el.stepPanel.classList.toggle('hidden', c || state.steps.length === 0);
  /* Area chevron sengaja tetap, tidak ikut panel, agar tidak hilang tertutup */
}

function toggleSheet() {
  state.sheetCollapsed = !state.sheetCollapsed;
  applySheetState();
  updateAR();
}

function toggleOutdoor() {
  state.outdoor = !state.outdoor;
  syncSettings();
  updateAR();
  showToast(state.outdoor ? 'Area terbuka: beam aktif saat dekat' : 'Area beratap: panah lantai aktif');
}

function renderGroundArrows(active, rel) {
  if (!active) { el.groundArrows.classList.add('hidden'); return; }
  el.groundArrows.classList.remove('hidden');
  if (!state.arrowsBuilt) {
    const count = 7;
    el.groundArrowFlow.innerHTML = Array.from({ length: count }, (_, i) => `
      <div class="floor-chevron" style="animation-delay:${(i * 2.2 / count).toFixed(2)}s">
        <svg viewBox="0 0 100 60" fill="none">
          <path d="M50 8 L94 52 L74 52 L50 28 L26 52 L6 52 Z" fill="#f59e0b" opacity=".45"/>
          <path d="M50 8 L94 52 L74 52 L50 28 L26 52 L6 52 Z" fill="#fbbf24" stroke="#fff7d6" stroke-width="3" stroke-linejoin="round"/>
        </svg>
      </div>`).join('') + `
      <div class="floor-chevron-static">
        <svg viewBox="0 0 100 60" fill="none">
          <path d="M50 8 L94 52 L74 52 L50 28 L26 52 L6 52 Z" fill="#f59e0b" opacity=".55"/>
          <path d="M50 8 L94 52 L74 52 L50 28 L26 52 L6 52 Z" fill="#fde047" stroke="#fffbeb" stroke-width="3.5" stroke-linejoin="round"/>
        </svg>
      </div>`;
    state.arrowsBuilt = true;
  }
  /* Panah tetap mengarah ke koordinat tujuan di dunia: saat HP diputar,
     chevron berputar berlawanan sehingga arahnya tidak ikut berputar.
     Target sudut dibuat kontinu (tidak loncat 180° <-> -180°). */
  el.groundArrowFlow.style.transformOrigin = '50% 50%';
  const current = state.arrowAngle % 360;
  const delta = ((rel - current + 540) % 360) - 180;
  state.arrowTarget = state.arrowAngle + delta;
}

function animateArrow() {
  const diff = state.arrowTarget - state.arrowAngle;
  if (Math.abs(diff) > 0.02) {
    state.arrowAngle += diff * 0.14;
    el.groundArrowFlow.style.transform = `rotateX(45deg) rotate(${state.arrowAngle.toFixed(2)}deg)`;
  }
  requestAnimationFrame(animateArrow);
}

function updateAR() {
  if (state.screen !== 'nav' || !state.destination) return;
  const heading = state.demo ? state.demoHeading : state.heading;
  const rel = ((state.targetBearing - heading + 540) % 360) - 180;
  const dist = state.demo && !state.gpsReady ? (state.demoDistance ?? state.distance) : state.distance;
  const d = Math.max(1, Math.round(dist));

  el.headingValue.textContent = `${Math.round(heading)}°`;
  el.distanceValue.textContent = d;
  el.markerDistance.textContent = `${d} m`;
  el.collapsedDistance.textContent = d;
  el.collapsedStep.textContent = state.steps[state.stepIndex]?.text || 'Menuju tujuan';

  /* Beam kuning HANYA saat dekat dan area tidak beratap.
     Di dalam gedung (beratap) / masih jauh → pakai chevron di lantai. */
  const showBeam = state.outdoor && dist <= 15;
  const visible = Math.abs(rel) <= 95;

  /* Label arah mengikuti sudut yang sama dengan rotasi chevron */
  let label = 'Lurus';
  if (rel >= 15 && rel < 60) label = 'Sedikit kanan ↗';
  else if (rel >= 60 && rel < 130) label = 'Belok kanan →';
  else if (rel >= 130) label = 'Putar balik ↻';
  else if (rel <= -15 && rel > -60) label = 'Sedikit kiri ↖';
  else if (rel <= -60 && rel > -130) label = 'Belok kiri ←';
  else if (rel <= -130) label = 'Putar balik ↻';
  el.directionLabel.textContent = label;
  const x = 50 + Math.max(-95, Math.min(95, rel)) * 0.36;
  const y = Math.min(34, 18 + dist * 0.2);
  el.worldMarker.style.left = `${x}%`;
  el.worldMarker.style.top = `${y}%`;
  el.worldMarker.style.opacity = (showBeam && visible) ? '1' : '0';
  el.questBeam.style.display = showBeam ? '' : 'none';
  el.questGround.style.display = showBeam ? '' : 'none';
  el.objectiveLabel.style.opacity = showBeam ? '1' : '0';
  el.markerDiamond.style.opacity = showBeam ? '1' : '0';
  renderGroundArrows(!showBeam, rel);

  if (!showBeam || visible) el.edgeIndicator.classList.add('hidden');
  else {
    el.edgeIndicator.classList.remove('hidden');
    const right = rel > 0;
    el.edgeIndicator.style.left = right ? 'auto' : '10px';
    el.edgeIndicator.style.right = right ? '10px' : 'auto';
    el.edgeChevron.style.transform = right ? 'rotate(0deg)' : 'rotate(180deg)';
    el.edgeText.textContent = `${d} m`;
  }
  updateCompassBar(heading);
}

function updateCompassBar(heading) {
  const dirs = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
  el.compassBar.innerHTML = dirs.map(([label, angle]) => {
    const delta = ((angle - heading + 540) % 360) - 180;
    if (Math.abs(delta) > 100) return '';
    return `<span class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-[9px] font-extrabold ${label === 'N' ? 'text-amber-300' : 'text-white/75'}" style="left:${50 + delta * 0.5}%">${label}</span>`;
  }).join('');
  const td = ((state.targetBearing - heading + 540) % 360) - 180;
  el.targetNotch.classList.remove('hidden');
  el.targetNotch.style.left = `${Math.max(3, Math.min(97, 50 + td * 0.5))}%`;
}

/* ---------------------------------------------------------
   10. MINI-MAP PER LANTAI
   --------------------------------------------------------- */
function openMap() {
  if (state.destination) { state.mapBuilding = state.destination.building; state.mapFloor = floorNumber(state.destination.floor); }
  else { const h = currentNode(); state.mapBuilding = h.building; state.mapFloor = h.floor; }
  showModal(el.mapModal);
  renderMap();
}
function closeMap() { hideModal(el.mapModal); }
function setMapFloor(f) { state.mapFloor = f; renderMap(); }

function renderMap() {
  const floors = [...new Set(NODES.filter(n => n.building === state.mapBuilding).map(n => n.floor))].sort((a, b) => a - b);
  el.mapFloorTabs.innerHTML = floors.map(f => {
    const on = f === state.mapFloor;
    return `<button onclick="setMapFloor(${f})" class="rounded-lg px-3 py-1.5 text-[10px] font-bold ring-1 transition ${on ? 'bg-amber-400 text-slate-950 ring-amber-300' : 'bg-white/5 text-slate-300 ring-white/10'}">Lantai ${f}</button>`;
  }).join('');
  el.mapTitle.textContent = `${state.mapBuilding} • Lantai ${state.mapFloor}`;

  const here = currentNode();
  const visible = NODES.filter(n => n.building === state.mapBuilding && n.floor === state.mapFloor);
  const ids = new Set(visible.map(n => n.id));
  const color = { walk: '#334155', stairs: '#fb923c', lift: '#38bdf8', escalator: '#c084fc' };
  const edges = LINKS.filter(l => ids.has(l[0]) && ids.has(l[1])).map(l => {
    const a = node(l[0]), b = node(l[1]);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color[l[2]] || '#334155'}" stroke-width="1.6" stroke-linecap="round"/>`;
  }).join('');

  const routeIds = (state.route?.path || []).filter(id => ids.has(id));
  const routeLine = routeIds.length > 1
    ? `<polyline points="${routeIds.map(id => `${node(id).x},${node(id).y}`).join(' ')}" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`
    : '';

  const dots = visible.map(n => {
    const isHere = n.id === here.id && n.building === state.mapBuilding;
    const isDest = state.destination && state.destination.nodeId === n.id;
    if (isHere) return `<circle cx="${n.x}" cy="${n.y}" r="3.4" fill="#34d399" stroke="#022c22" stroke-width="1"/><circle cx="${n.x}" cy="${n.y}" r="6" fill="none" stroke="#34d399" stroke-width=".8" opacity=".6"/>`;
    if (isDest) return `<rect x="${n.x - 3}" y="${n.y - 3}" width="6" height="6" transform="rotate(45 ${n.x} ${n.y})" fill="#fbbf24" stroke="#fff" stroke-width=".6"/>`;
    const fill = n.kind === 'room' ? '#64748b' : n.kind === 'facility' ? '#a78bfa' : '#475569';
    return `<circle cx="${n.x}" cy="${n.y}" r="${n.kind === 'corridor' ? 2 : 1.8}" fill="${fill}"/>`;
  }).join('');

  const labels = visible.filter(n => n.kind === 'room' || n.kind === 'facility' || n.kind === 'stairs' || n.kind === 'lift' || n.kind === 'escalator')
    .map(n => `<text x="${n.x}" y="${n.y - 4}" text-anchor="middle" fill="#94a3b8" font-size="3.4">${n.name.replace('Koridor ', '').replace(' Lt.', ' Lt.')}</text>`).join('');

  el.mapSvg.innerHTML = `
    <defs><pattern id="g" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#1e293b" stroke-width=".5"/></pattern></defs>
    <rect x="0" y="0" width="100" height="100" rx="6" fill="#0b1220"/>
    <rect x="0" y="0" width="100" height="100" rx="6" fill="url(#g)"/>
    ${edges}${routeLine}${dots}${labels}`;
}

/* ---------------------------------------------------------
   11. KAMERA, SENSOR, DEMO
   --------------------------------------------------------- */
async function toggleCamera() {
  if (state.cameraOn) { stopCamera(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    el.camera.srcObject = stream;
    await el.camera.play();
    el.camera.classList.remove('opacity-0'); el.camera.classList.add('opacity-100');
    el.cameraFallback.classList.add('opacity-0');
    state.cameraOn = true;
    el.camBtn.textContent = 'Matikan Kamera';
    showToast('Kamera AR aktif');
  } catch (e) { showToast('Kamera tidak tersedia / izin ditolak'); }
}
function stopCamera() {
  if (el.camera.srcObject) { el.camera.srcObject.getTracks().forEach(t => t.stop()); el.camera.srcObject = null; }
  el.camera.classList.add('opacity-0'); el.camera.classList.remove('opacity-100');
  el.cameraFallback.classList.remove('opacity-0');
  state.cameraOn = false;
  el.camBtn.textContent = 'Aktifkan Kamera';
}
function requestSensors() {
  /* Memakai sensor berarti keluar dari mode demo */
  state.demo = false;
  syncSettings();
  el.compassStatus.textContent = 'Menunggu';

  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then(r => {
      if (r === 'granted') { state.compassReady = true; el.compassStatus.textContent = 'Aktif'; }
    }).catch(() => showToast('Izin kompas ditolak'));
  } else {
    state.compassReady = !!window.DeviceOrientationEvent;
    el.compassStatus.textContent = state.compassReady ? 'Aktif' : 'Tidak didukung';
  }
  if (!navigator.geolocation) { showToast('GPS tidak didukung browser'); return; }
  el.gpsStatus.textContent = 'Mencari...';
  state.watchId = navigator.geolocation.watchPosition(
    p => {
      state.position = { lat: p.coords.latitude, lng: p.coords.longitude };
      state.gpsReady = true;
      el.gpsStatus.textContent = 'Aktif';
      el.gpsStatus.className = 'text-xs font-bold text-brand-400 mt-1';
    },
    () => { el.gpsStatus.textContent = 'Ditolak'; showToast('Izin lokasi ditolak'); },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
  );
  showToast('Mode nyata aktif — putar HP untuk mengarahkan panah');
  updateAR();
}

function setHeading(h) {
  if (h == null || isNaN(h)) return;
  const raw = norm(h);
  /* Low-pass pada sudut terdekat supaya tidak loncat di batas 0/360 */
  if (state.rawHeading == null) state.rawHeading = raw;
  else {
    const delta = ((raw - state.rawHeading + 540) % 360) - 180;
    state.rawHeading = norm(state.rawHeading + delta * 0.12);
  }
  state.heading = state.rawHeading;
  if (el.sensorRaw) el.sensorRaw.textContent = `${Math.round(state.heading)}°`;
  if (!state.compassReady) {
    state.compassReady = true;
    el.compassStatus.textContent = 'Aktif';
    el.compassStatus.className = 'text-xs font-bold text-brand-400 mt-1';
  }
  if (!state.demo) updateAR();
}

/* Dipanggil dari sensor native Android (accelerometer + magnetometer) */
window.onNativeHeading = function (angle) {
  state.nativeHeadingReady = true;
  setHeading(angle);
};

/* Fallback untuk browser biasa */
window.addEventListener('deviceorientation', e => {
  let h = null;
  if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
  else if (e.absolute && e.alpha != null) h = e.alpha;
  else if (e.alpha != null) h = 360 - e.alpha;
  setHeading(h);
}, true);

function toggleDemo() {
  state.demo = !state.demo;
  const on = state.demo;
  el.demoBtn.textContent = `Mode Demo: ${on ? 'ON' : 'OFF'}`;
  el.demoBtn.className = on
    ? 'rounded-2xl bg-brand-500/15 ring-1 ring-brand-400/30 py-3 text-xs font-bold text-brand-300 active:scale-95 transition'
    : 'rounded-2xl bg-white/5 ring-1 ring-white/10 py-3 text-xs font-bold active:scale-95 transition';
  el.modeStatus.textContent = on ? 'Demo' : 'Nyata';
  syncSettings();
  if (!on && !state.compassReady) requestSensors();
  updateAR();
  showToast(on ? 'Mode demo: arah diatur lewat slider' : 'Mode nyata: ikuti kompas HP');
}
function setDemoHeading(v) { state.demoHeading = Number(v); el.sliderVal.textContent = `${v}°`; updateAR(); }
function recenter() {
  const aligned = Math.round(state.targetBearing);
  state.demoHeading = aligned;
  state.heading = aligned;
  el.headingSlider.value = aligned;
  el.sliderVal.textContent = `${aligned}°`;
  updateAR();
  showToast('Panah diselaraskan ke arah tujuan');
}
function calibrateOrigin() {
  if (!state.position) { showToast('Lokasi belum tersedia'); return; }
  state.origin = { ...state.position };
  CONFIG.origin = { ...state.position };
  CONFIG.calibrated = true;
  showToast('Titik awal kampus diperbarui');
}
function syncSettings() {
  el.demoToggle.className = `relative h-7 w-12 rounded-full transition ${state.demo ? 'bg-brand-500' : 'bg-slate-700'}`;
  el.demoToggle.firstElementChild.style.transform = state.demo ? 'translateX(20px)' : 'translateX(0)';
  el.headingSlider.value = state.demoHeading;
  el.sliderVal.textContent = `${state.demoHeading}°`;
  el.outdoorBtn.textContent = `Area terbuka (tanpa atap): ${state.outdoor ? 'ON' : 'OFF'}`;
  el.outdoorBtn.className = `mt-2 w-full rounded-xl py-3 text-[11px] font-bold active:scale-[.98] transition ${state.outdoor ? 'bg-amber-400/15 ring-1 ring-amber-400/30 text-amber-200' : 'bg-white/5 ring-1 ring-white/10'}`;
}
function refreshAll() {
  renderRooms(); renderFacilities(); renderNextClass(); updateLocationUI();
  if (state.destination) { updateTarget(); updateAR(); renderSteps(); renderMap(); }
}

/* ---------------------------------------------------------
   12. INIT
   --------------------------------------------------------- */
renderFilters();
renderRooms();
renderFacilities();
renderNextClass();
updateLocationUI();
syncSettings();
updateAR();
animateArrow();
if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
