'use strict';
/* 아스키 테라리움 프로토타입 v2 — 조명 ON/OFF, 코지 레이아웃 */

// ───────── 상수 ─────────
const W = 26, H = 18, SOIL = 4, AIR = H - SOIL, BASE_Y = AIR - 1;
const DAY = 600;                       // 1배속: 현실 10분 = 1일
const SPEEDS = [1, 10, 60];            // 10배: 1분 = 1일, 60배: 10초 = 1일
const BROWN = '#92400e';
const SAVE_KEY = 'ascii-terrarium-v3';
const PLANT_COST = 10, AUTO_COST = 30;
const SPRAY_COOLDOWN = 3000;
const JAR = { name: '메이슨', evap: 12 };
const OVER_CHARS = 'x{};~X';

const P = {
  bamboo:   { name: '달빛 대나무', cat: '식물', light: 'shade', hum: [50, 70], color: '#86efac', glow: { '=': '#bfdbfe', '|': '#a7f3d0' },
    stages: [['^'], ['|', '=', '|'], ['\\|/', '|', '=', '|', '=', '|'], ['~ } ~', '{ x {', '\\|/', '|', '=', '|']] },
  silkmoss: { name: '비단 이끼', cat: '이끼', ground: true, light: 'shade', hum: [70, 90], color: '#34d399',
    stages: [['. , .'], [',;, .;, ,;,'], ['wWw,mMm,wWw,mMm'], ['wWw}mMm{wWw;mMm']] },
  mushroom: { name: '붉은 갱버섯', cat: '이끼', light: 'shade', hum: [80, 100], color: '#f87171', nightColor: '#60a5fa',
    stages: [['.'], ['(o)', '|'], ['.-----.', '(  o  )', '|', '|'], ['x-----x', '(  x  )', '|', '|']] },
  boston:   { name: '보스턴 고사리', cat: '식물', light: 'shade', hum: [70, 90], color: '#a3e635',
    stages: [[','], ['\\ | /', '\\|/', '|'], ['\\ \\ | / /', '\\ \\|/ /', '-----|-----', '|'], ['x \\ | / x', '~ \\|/ ~', '-----|-----', '|']] },
  fittonia: { name: '피토니아', cat: '식물', light: 'shade', hum: [70, 90], color: '#22c55e', accent: { '*': '#fb7185' },
    stages: [['v', '|'], ['\\Y/', '|'], ['*', '\\Y/', '|', '|'], ['~Y~', ';', '|', '|']] },
  ivy:      { name: '아이비', cat: '식물', light: 'shade', hum: [50, 80], color: '#15803d', ivy: true,
    stages: [['.'], ['~.', '~v~'], ['~v~ ', ' ~v~', '~v~ '], null] },
  palm:     { name: '테이블 야자', cat: '식물', light: 'shade', hum: [50, 70], color: '#10b981', over: '#b45309',
    stages: [['|', '|'], ['|/', '|', '|'], ['.-^-.', '/|\\', '|', '|'], ['~.-^-.~', 'x /|\\ x', '|', ';|', '|;']] },
  babytears:{ name: '아기눈물풀', cat: '식물', light: 'sun', hum: [60, 80], color: '#4ade80', over: '#78350f',
    stages: [['.o.'], ['oo', 'oo*o'], ['o*', 'oo', 'oooo'], [';x', ';x;', ';x;ooo']] },
  lotusmoss:{ name: '연꽃이끼', cat: '이끼', ground: true, light: 'sun', hum: [80, 100], color: '#a3e635', over: '#713f12',
    stages: [['~ o ~'], ['~ oo ~ oo ~'], ['oOooOooOo'], ['xXx;oOo;xXx']] },
  bluestar: { name: '블루 스타 고사리', cat: '식물', light: 'shade', hum: [60, 80], color: '#2dd4bf', caution: true,
    stages: [[','], ['(  |  )', '`--|--\''], ['~  (  )  ~', '\\  ||  /', '`-/-\''], ['x  (  )  x', ';  ||  ;', '`~/~\'']] },
  jewel:    { name: '엔제링 티어스', cat: '식물', light: 'sun', hum: [50, 70], color: '#15803d', accent: { '*': '#facc15' }, caution: true,
    stages: [['.v.'], ['*/', '--v--'], ['.*.', '*/', '--Y--'], [';x;', ';/', '-~Y~-']] },
  rosette:  { name: '바위솔', cat: '식물', light: 'sun', hum: [30, 50], color: '#84cc16', accent: { '*': '#f472b6' }, caution: true,
    stages: [['o'], ['(o)'], ['.*.', '(o)'], [';x;', '{xox}']] },
  ficus:    { name: '미니 고무나무', cat: '식물', light: 'sun', hum: [40, 60], color: '#22c55e', accent: { '|': '#a16207' }, caution: true,
    stages: [['v', '|'], ['.o.', '|', '|'], ['.oOo.', '(oOoOo)', '|', '|', '|'], ['~xOx~', '{oOoOo}', '|', ';|', '|;']] },
  asparagus:{ name: '아스파라거스 고사리', cat: '식물', light: 'shade', hum: [50, 70], color: '#86efac', over: '#854d0e',
    stages: [['|'], ['. | .', '|'], ['. , | , .', '. |/ .', '|'], ['x ; | ; x', '~ |/ ~', '|']] },
  pine:     { name: '테이블 소나무', cat: '식물', light: 'sun', hum: [40, 60], color: '#059669', caution: true,
    stages: [['^', '|'], ['/|', '/|', '|'], ['/|', '//|\\', '///|\\', '|'], ['~|~', 'x//|\\x', ';///|\\;', '|']] },
  moonfern: { name: '달빛 고사리', cat: '식물', light: 'shade', hum: [0, 0], locked: true },
  glasstree:{ name: '유리 가지 나무', cat: '식물', light: 'sun', hum: [0, 0], locked: true },
  silverpalm:{ name: '은잎 종려', cat: '식물', light: 'sun', hum: [0, 0], locked: true },
};
for (const d of Object.values(P)) {
  if (d.locked) continue;
  d.width = Math.max(...d.stages.filter(Boolean).flat().map(l => l.length), d.ivy ? 4 : 0);
}

// ───────── 상태 ─────────
function newState() {
  return {
    t: 0, speedIdx: 0, hum: 70, lid: true, light: 70, cash: 100,
    autoOwned: false, autoOn: false, autoAcc: 0,
    plants: [], nextId: 1, log: [],
    crit: {
      spring: [{ x: 4 }, { x: 15 }], pill: [{ x: 9, dir: 1 }],
      snail: null, flies: [], moths: [], aphids: 0, aphidOn: null, aphidAcc: 0, aphidCd: 0,
      lady: 0, ladyAcc: 0, worms: 0, wormAcc: 0, spider: false, spiderAcc: 0, springAcc: 0, humAcc: 0,
    },
    lastSave: Date.now(),
  };
}
let S = newState();
const ui = { mode: null, placing: null, lastSpray: 0, hover: -1, jarHTML: '', statusHTML: '', alerts: {} };

// ───────── 환경 ─────────
const dayNum = () => Math.floor(S.t / DAY) + 1;
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const rowHum = y => clamp(S.hum + 20 - 40 * (BASE_Y - y) / (AIR - 1));
const puddle = () => S.hum >= 90;
const lit = () => S.light >= 40;
function humStatus() {
  const l = S.plants.filter(p => !p.dead);
  const dry = l.length ? l.some(p => needsOf(p).includes('건조')) : S.hum < 40;
  const wet = l.length ? l.some(p => needsOf(p).includes('과습')) : S.hum >= 88;
  return dry ? ['건조', 'red'] : wet ? ['과습', 'blue'] : ['적당', 'green'];
}
const rnd = n => Math.floor(Math.random() * n);
function humWord(h = S.hum) {
  return h >= 90 ? '흥건함' : h >= 75 ? '촉촉함' : h >= 55 ? '적당함' : h >= 35 ? '건조함' : '바싹 마름';
}

function addLog(msg) {
  S.log.push({ d: dayNum(), m: msg });
  if (S.log.length > 60) S.log.shift();
  ui.logDirty = true;
}

// ───────── 식물 ─────────
function stageOf(p) {
  if (p.growth < 1) return 0;
  if (p.growth < 3) return 1;
  if (p.growth < 6 || P[p.type].ivy || P[p.type].ground) return 2;
  return 3;
}
// 아이비: 최종 단계 이후 하루 2칸씩 병을 타고 올라가고, 천장에 닿으면 천장을 따라 기어간다
const ivyLen = p => p.stage < 2 ? 0 : 3 + Math.floor((p.growth - 3) * 2);
function artOf(p) {
  const d = P[p.type];
  if (d.ivy && p.stage >= 2) {
    const n = Math.min(ivyLen(p), AIR);
    return Array.from({ length: n }, (_, i) => ((n - i) % 2 ? '~v~ ' : ' ~v~'));
  }
  return d.stages[p.stage];
}
const ivyCeil = p => P[p.type].ivy ? Math.min(Math.max(0, ivyLen(p) - AIR), W - 2) : 0;
// 바닥 이끼: 최종 단계 이후 트리밍 전까지 양옆으로 번져 흙을 덮는다
function mossSpan(p) {
  const line = P[p.type].stages[p.stage][0], half = Math.floor(line.length / 2);
  const spread = p.stage >= 2 ? Math.floor((p.growth - 3) * 2) : 0;
  return [Math.max(0, p.x - half - spread), Math.min(W - 1, p.x - half + line.length - 1 + spread)];
}
const cellCount = p => P[p.type].ground ? mossSpan(p)[1] - mossSpan(p)[0] + 1 : artOf(p).join('').replace(/ /g, '').length;
const plantHum = p => P[p.type].ground ? rowHum(BASE_Y) : rowHum(BASE_Y - Math.floor((artOf(p).length - 1) / 2));
function footprint(type, x) { const w = P[type].ground ? P[type].stages[0][0].length : P[type].width, l = x - Math.floor(w / 2); return [l, l + w - 1]; }
function canPlace(type, x) {
  const [l, r] = footprint(type, x);
  if (l < 0 || r >= W) return false;
  const moss = !!P[type].ground;
  return !S.plants.some(q => {
    if (!!P[q.type].ground !== moss) return false;
    const [ql, qr] = footprint(q.type, q.x);
    return !(r < ql || l > qr);
  });
}
function place(type, x) {
  if (S.cash < PLANT_COST) { hint('캐시가 부족해요'); return; }
  if (!canPlace(type, x)) { hint('여기엔 자리가 부족해요 (다른 식물과 겹치거나 병 밖)'); return; }
  S.cash -= PLANT_COST;
  S.plants.push({ id: S.nextId++, type, x, growth: 0, stage: 0, health: 1, brown: 0, brownAcc: 0, dead: false, browning: false });
  addLog(`${P[type].name}을(를) 심었다 🌱`);
  ui.placing = null;
}
const needsTrim = p => !p.dead && (p.stage === 3 || p.brown > 0 || ivyCeil(p) > 0);
function needsOf(p) {
  const d = P[p.type], h = plantHum(p), out = [];
  if (p.dead) return ['고사 - 트리밍으로 치우기'];
  if (d.caution && puddle()) out.push('과습');
  else if (h > d.hum[1]) out.push('과습');
  if (h < d.hum[0]) out.push('건조');
  if (needsTrim(p)) out.push('트리밍 필요');
  if (d.light === 'sun' && !lit()) out.push('조도 부족');
  return out;
}

function updatePlant(p, dt) {
  if (p.dead) return;
  const d = P[p.type];
  const h = plantHum(p), [lo, hi] = d.hum;
  const dist = h < lo ? lo - h : h > hi ? h - hi : 0;
  const drown = d.caution && puddle();
  if (dist > 10 || drown) {
    if (!p.browning) addLog(`${d.name}: ${drown ? '물웅덩이에 잠겨 잎이 갈변한다' : h < lo ? '말라서 잎이 갈변한다' : '과습으로 잎이 갈변한다'}`);
    p.browning = true;
    p.health -= dt / (drown ? DAY : DAY * 2);
    p.brownAcc += dt;
    while (p.brownAcc >= 150) { p.brownAcc -= 150; if (p.brown < cellCount(p)) p.brown++; }
    if (p.health <= 0) { p.health = 0; p.dead = true; addLog(`${d.name}이(가) 시들어버렸다…`); }
    return;
  }
  if (p.browning) addLog(`${d.name}: 다시 기운을 차리고 있다`);
  p.browning = false;
  p.health = Math.min(1, p.health + dt / (DAY * 2));
  // 양지 식물은 빛이 없으면 성장이 멈춘다
  if (d.light === 'sun' && !lit()) return;
  let r = dist > 0 ? 0.5 : 1;
  if (S.crit.pill.length) r *= 1.1;
  if (p.type === 'fittonia' && S.crit.moths.length) r *= 1.2;
  p.growth = Math.min(p.growth + r * dt / DAY, d.ivy ? 3 + (AIR + W) / 2 : d.ground ? 3 + W / 2 : 99);
  const prev = p.stage;
  p.stage = stageOf(p);
  if (p.stage > prev) addLog(`${d.name}: ${['', '성장 2단계가 되었다', '성장 3단계! 다 자랐다', '웃자라서 끝이 갈색으로 비틀렸다'][p.stage]}`);
}
function trim(p) {
  const d = P[p.type];
  if (p.dead) { S.plants = S.plants.filter(q => q !== p); addLog(`시든 ${d.name}을(를) 치웠다`); return; }
  let did = false;
  if (p.brown > 0) { p.brown = 0; p.brownAcc = 0; did = true; }
  if (p.stage === 3) { p.growth = 3; p.stage = 2; did = true; }
  else if (d.ivy && p.growth >= 4) { p.growth = Math.max(3, Math.min(p.growth, 3 + (AIR + W) / 2) - 2); did = true; }
  else if (d.ground && p.growth > 3.5) { p.growth = 3; did = true; }
  if (S.crit.aphidOn === p.id && S.crit.aphids > 0) {
    S.crit.aphids = 0; S.crit.lady = 0; S.crit.aphidCd = DAY / 2;
    addLog('갈색 잎을 다듬자 진딧물도 사라졌다');
  }
  addLog(did ? `${d.name}을(를) 다듬었다 ✂ 곁눈이 깨어났다` : `${d.name}: 지금은 다듬을 곳이 없다`);
}

// ───────── 분무 ─────────
function spray(auto = false) {
  S.hum = clamp(S.hum + 20);
  addLog(auto ? '자동분무가 칙— 뿌렸다 💧' : `칙칙, 분무했다 💧 (${humWord()})`);
}
function manualSpray() {
  const now = Date.now();
  if (now - ui.lastSpray < SPRAY_COOLDOWN) { hint('물방울이 아직 맺히는 중… 잠깐만요'); return; }
  const caution = S.plants.filter(p => !p.dead && P[p.type].caution);
  if (caution.length && !confirm(`과습 주의 식물(${[...new Set(caution.map(p => P[p.type].name))].join(', ')})이 있어요.\n그래도 분무할까요?`)) return;
  ui.lastSpray = now;
  spray();
}

// ───────── 생물 ─────────
const living = () => S.plants.filter(p => !p.dead);
function stability() {
  const l = living();
  if (!l.length) return 0;
  return clamp(l.reduce((a, p) => a + p.health, 0) / l.length * 100 - S.crit.aphids * 3);
}
function updateCreatures(dt) {
  const c = S.crit, l = living();
  c.springAcc += dt;
  if (c.springAcc >= DAY / 2) {
    c.springAcc = 0;
    if (S.hum >= 75 && c.spring.length < 4 && Math.random() < 0.5) { c.spring.push({ x: rnd(W) }); addLog(`톡토기가 늘었다 (${c.spring.length}마리)`); }
  }
  while (c.spring.length < 2) c.spring.push({ x: rnd(W) });
  if (c.spring.length >= 4 && !c.spider) { c.spider = true; c.spiderAcc = 0; addLog('거미가 줄을 치기 시작했다'); }
  if (c.spider) {
    c.spiderAcc += dt;
    if (c.spiderAcc >= DAY / 3) { c.spiderAcc = 0; c.spring.pop(); addLog('거미가 톡토기를 잡았다'); }
    if (c.spring.length <= 3) { c.spider = false; addLog('거미가 떠났다'); }
  }
  c.humAcc = S.hum >= 70 ? c.humAcc + dt : 0;
  if (!c.snail && c.humAcc >= DAY * 3 && l.length) { c.snail = { plant: l[rnd(l.length)].id }; addLog('촉촉한 병에 달팽이가 찾아왔다 _@/'); }
  if (c.snail && (S.hum < 60 || !l.some(p => p.id === c.snail.plant))) { c.snail = null; c.humAcc = 0; addLog('달팽이가 떠났다'); }
  // 반딧불이: 조명 OFF + 안정도 85%↑
  const wantFlies = !lit() && l.length && stability() >= 85 ? 3 : 0;
  if (c.flies.length < wantFlies && Math.random() < dt / 20) {
    c.flies.push({ x: 2 + rnd(W - 4), y: 2 + rnd(AIR - 6), on: true });
    if (c.flies.length === 1) addLog('어둠 속에서 반딧불이가 반짝인다 *');
  }
  if (!wantFlies && c.flies.length) c.flies = [];
  // 나방: 조명 ON + 피토니아 꽃
  const flower = l.find(p => p.type === 'fittonia' && p.stage === 2);
  const wantMoths = lit() && flower ? 2 : 0;
  if (c.moths.length < wantMoths && Math.random() < dt / 60) {
    c.moths.push({ x: rnd(W - 3), y: 1 + rnd(6), up: true });
    if (c.moths.length === 1) addLog('피토니아 꽃에 나방이 날아왔다 \\v/');
  }
  if (!wantMoths && c.moths.length) { c.moths = []; addLog('나방이 날아갔다'); }
  // 진딧물 & 무당벌레
  if (c.aphidCd > 0) c.aphidCd -= dt;
  const tb = l.reduce((a, p) => a + p.brown, 0);
  if (!c.aphids && c.aphidCd <= 0 && tb >= 3) {
    const target = l.reduce((a, p) => (p.brown > a.brown ? p : a));
    c.aphids = 1; c.aphidOn = target.id; c.aphidAcc = 0;
    addLog(`${P[target.type].name}의 갈색 잎에 진딧물이 붙었다 :::`);
  }
  if (c.aphids) {
    const p = l.find(q => q.id === c.aphidOn);
    if (!p) { c.aphids = 0; c.lady = 0; }
    else {
      c.aphidAcc += dt;
      if (c.aphidAcc >= DAY / 4) { c.aphidAcc = 0; if (c.aphids < 6) c.aphids++; if (p.brown < cellCount(p)) p.brown++; }
      if (!c.lady) addLog('무당벌레가 진딧물을 잡으러 왔다 ö');
      c.lady = c.aphids >= 3 ? 2 : 1;
      c.ladyAcc += dt * c.lady;
      if (c.ladyAcc >= DAY / 3) {
        c.ladyAcc = 0; c.aphids--;
        if (!c.aphids) { c.lady = 0; c.aphidCd = DAY; addLog('무당벌레가 진딧물을 다 먹고 떠났다'); }
      }
    }
  }
  // 지렁이 (흙 습도 기준, 넘나들기 방지 여유폭)
  c.wormAcc += dt;
  if (c.wormAcc >= DAY / 2) {
    c.wormAcc = 0;
    const soil = clamp(S.hum + 20);
    if (soil >= 80 && c.pill.length && c.worms < 3) { c.worms++; addLog(`흙 속 지렁이가 늘었다 (${c.worms}마리)`); }
    else if (soil < 70 && c.worms > 0) { c.worms--; addLog('흙이 말라 지렁이가 떠났다'); }
  }
}

// ───────── 시뮬레이션 ─────────
function step(dt) {
  const mult = (0.5 + S.light / 200) * (S.lid ? 1 : 2);
  S.hum = clamp(S.hum - JAR.evap / DAY * mult * dt);
  if (S.autoOwned && S.autoOn) {
    S.autoAcc -= dt;
    if (S.autoAcc <= 0 && S.hum < 85 && living().some(p => plantHum(p) < P[p.type].hum[0] + 1)) { spray(true); S.autoAcc = 30; }
  }
  const d0 = dayNum();
  S.t += dt;
  if (dayNum() !== d0) addLog(`${dayNum()}일차가 되었다`);
  for (const p of S.plants) updatePlant(p, dt);
  updateCreatures(dt);
}
function simulate(total) {
  const n = Math.ceil(total / 5);
  for (let i = 0; i < n; i++) step(total / n);
}

// ───────── 경고 팝업 ─────────
function toast(msg, cls = 'warn') {
  const el = document.createElement('div');
  el.className = 'toast ' + cls;
  el.textContent = msg;
  el.onclick = () => el.remove();
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), 6000);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
}
function checkAlerts() {
  const l = living(), all = S.plants;
  const flags = {
    wet: l.some(p => needsOf(p).includes('과습')),
    dry: l.some(p => needsOf(p).includes('건조')),
    trim: l.some(needsTrim),
    dark: l.some(p => needsOf(p).includes('빛 부족')),
    dead: all.some(p => p.dead),
    aphid: S.crit.aphids > 0,
  };
  const msgs = {
    wet: [S.lid ? '! 과습주의 ! 뚜껑을 여시오' : '! 과습주의 ! 분무를 멈추시오', 'wet'],
    dry: ['! 건조주의 ! 분무하시오', 'dry'],
    trim: ['! 웃자람 ! 트리밍하시오', 'warn'],
    dark: ['! 빛 부족 ! 조명을 켜시오', 'warn'],
    dead: ['! 고사 ! 시든 식물을 치우시오', 'warn'],
    aphid: ['! 진딧물 ! 갈색 잎을 다듬으시오', 'warn'],
  };
  for (const k in flags) {
    if (flags[k] && !ui.alerts[k]) toast(...msgs[k]);
    ui.alerts[k] = flags[k];
  }
}

// ───────── 렌더 ─────────
const $ = id => document.getElementById(id);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const soilPattern = Array.from({ length: SOIL }, (_, r) => Array.from({ length: W }, (_, x) => r === SOIL - 1 ? '#' : r >= 2 ? ';' : '.:,\':'[(x * 7 + r * 13 + x * r) % 5]));
const SOIL_COL = ['#b0844f', '#8a6337', '#6f4d2a', '#5a3e22', '#4a321c'];

function animate() {
  const c = S.crit;
  for (const s of c.spring) if (Math.random() < 0.35) s.x = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * (1 + rnd(2)), 0, W - 1);
  for (const b of c.pill) {
    if (b.curl && Date.now() < b.curl) continue;
    b.curl = 0;
    if (Math.random() < 0.3) { b.x += b.dir; if (b.x <= 0 || b.x >= W - 2) b.dir *= -1; b.x = clamp(b.x, 0, W - 2); }
  }
  for (const f of c.flies) { f.on = !f.on; f.x = clamp(f.x + rnd(3) - 1, 1, W - 2); f.y = clamp(f.y + rnd(3) - 1, 1, AIR - 3); }
  for (const m of c.moths) { m.up = !m.up; m.x = clamp(m.x + rnd(3) - 1, 0, W - 3); m.y = clamp(m.y + rnd(3) - 1, 0, 8); }
}

function buildGrid() {
  const ch = Array.from({ length: H }, () => Array(W).fill(' '));
  const col = Array.from({ length: H }, () => Array(W).fill(''));
  const own = Array.from({ length: H }, () => Array(W).fill(0));
  const dark = !lit();
  for (let r = 0; r < SOIL; r++) for (let x = 0; x < W; x++) { ch[AIR + r][x] = soilPattern[r][x]; col[AIR + r][x] = SOIL_COL[r]; }
  if (puddle()) for (let x = 0; x < W; x++) { ch[AIR][x] = '~'; col[AIR][x] = '#7cc4e0'; }
  const order = [...S.plants].sort((a, b) => (P[a.type].ground ? 0 : 1) - (P[b.type].ground ? 0 : 1));
  for (const p of order) {
    const d = P[p.type], lines = artOf(p);
    let browned = 0;
    if (d.ground) {
      // 흙 맨 윗줄을 덮으며 번진다
      const [l, r] = mossSpan(p), pat = d.stages[p.stage][0], half = Math.floor(pat.length / 2);
      for (let x = l; x <= r; x++) {
        const c = pat[(((x - (p.x - half)) % pat.length) + pat.length) % pat.length];
        if (c === ' ' && p.stage < 2) continue;
        let color = d.color;
        if (browned < p.brown) { color = BROWN; browned++; }
        if (p.dead) color = '#6b5d4f';
        ch[AIR][x] = c === ' ' ? ',' : c; col[AIR][x] = color; own[AIR][x] = p.id;
      }
      continue;
    }
    const ceil = ivyCeil(p);
    if (ceil) {
      const dir = p.x < W / 2 ? 1 : -1;
      for (let i = 1; i <= ceil; i++) {
        const x = p.x + dir * i;
        if (x < 0 || x >= W) break;
        ch[0][x] = i % 2 ? '~' : 'v'; col[0][x] = p.dead ? '#6b5d4f' : d.color; own[0][x] = p.id;
      }
    }
    lines.forEach((line, i) => {
      const y = BASE_Y - (lines.length - 1 - i), start = p.x - Math.floor(line.length / 2);
      for (let j = 0; j < line.length; j++) {
        const c = line[j], x = start + j;
        if (c === ' ' || x < 0 || x >= W || y < 0) continue;
        let color = d.color;
        if (dark && d.nightColor) color = d.nightColor;
        if (dark && d.glow && d.glow[c]) color = d.glow[c];
        if (d.accent && d.accent[c]) color = d.accent[c];
        if (p.stage === 3 && OVER_CHARS.includes(c)) color = d.over || BROWN;
        if (browned < p.brown) { color = BROWN; browned++; }
        if (p.dead) color = '#6b5d4f';
        ch[y][x] = c; col[y][x] = color; own[y][x] = p.id;
      }
    });
  }
  const c = S.crit;
  const put = (x, y, s, color) => { for (let i = 0; i < s.length; i++) if (x + i >= 0 && x + i < W && y >= 0 && y < H) { ch[y][x + i] = s[i]; col[y][x + i] = color; } };
  for (const s of c.spring) put(s.x, AIR, Math.random() < 0.5 ? '.' : ',', '#fef08a');
  for (const b of c.pill) put(b.x, AIR, b.curl ? 'o' : b.dir > 0 ? '@i' : 'i@', '#b8c4d4');
  if (dark && c.worms) for (let i = 0; i < c.worms; i++) put(3 + i * 7, AIR, '~s~', '#d4a37a');
  if (c.snail) {
    const p = S.plants.find(q => q.id === c.snail.plant);
    if (p) { const [l, r] = footprint(p.type, p.x); const x = l >= 3 ? l - 3 : r + 1; put(x, BASE_Y, x < p.x ? '_@/' : '\\@_', '#fde68a'); }
  }
  if (c.aphids) {
    const p = S.plants.find(q => q.id === c.aphidOn);
    if (p) {
      const top = BASE_Y - artOf(p).length;
      put(p.x - 1, top, ':'.repeat(c.aphids), '#d9f99d');
      for (let i = 0; i < c.lady; i++) put(p.x + c.aphids + i * 2, top, 'ö', '#ef4444');
    }
  }
  if (c.spider) { put(3, 0, '\\/ \\/ \\/', '#8b96a8'); put(4, 1, '/\\*/\\', '#d6dde8'); }
  for (const m of c.moths) put(m.x, m.y, m.up ? '\\v/' : '/v\\', '#ede4d3');
  for (const f of c.flies) put(f.x, f.y, f.on ? '*' : '·', f.on ? '#facc15' : '#a16207');
  return { ch, col, own };
}

// 같은 색 글자를 묶어서 span 수를 최소화
function rowHTML(chars, cols) {
  let out = '', cur = null, buf = '';
  const flush = () => { if (buf) out += cur ? `<span style="color:${cur}">${esc(buf)}</span>` : esc(buf); buf = ''; };
  for (let i = 0; i < chars.length; i++) {
    if (cols[i] !== cur) { flush(); cur = cols[i]; }
    buf += chars[i];
  }
  flush();
  return out;
}

function renderJar() {
  const { ch, col, own } = buildGrid();
  ui.own = own;
  // 유리병 실루엣: 뚜껑 → 목 → 어깨 → 몸통 → 둥근 바닥
  const glass = S.hum >= 85 ? '#5fa8c4' : '#8a8a8a';
  const lid = '#8a5a2b';
  const N = W + 2, lines = [];
  const row = (s, c) => rowHTML([...s], Array(N).fill(c));
  const neckW = W - 6;
  lines.push(S.lid ? row('   [' + '='.repeat(neckW + 2) + ']   ', lid) : row(' '.repeat(N), lid));
  lines.push(row('    |' + '_'.repeat(neckW) + '|    ', glass));
  lines.push(row("  .'" + ' '.repeat(neckW + 2) + "'.  ", glass));
  lines.push(row(' /' + ' '.repeat(N - 4) + '\\ ', glass));
  for (let y = 0; y < H; y++) lines.push(rowHTML(['|', ...ch[y], '|'], [glass, ...col[y], glass]));
  lines.push(row(' \\' + '_'.repeat(N - 4) + '/ ', glass));
  const html = lines.join('\n');
  if (html !== ui.jarHTML) { $('jar').innerHTML = html; ui.jarHTML = html; }
  $('jar').className = (lit() ? 'lit' : 'dark') + (ui.placing ? ' placing' : '');
}

function renderTop() {
  const [hw, hc] = humStatus();
  $('humTxt').innerHTML = `습도: ${Math.round(S.hum)}% <span class="${hc}">${hw}</span>`;
  $('lightTxt').innerHTML = `${S.light}% <span class="${lit() ? 'green' : 'red'}">${lit() ? '밝음' : '어두움'}</span>`;
  if (+$('lightSlider').value !== S.light) $('lightSlider').value = S.light;
  document.querySelectorAll('[data-speed]').forEach(b => {
    const on = +b.dataset.speed === S.speedIdx, lbl = ['1배', '10배', '60배'][b.dataset.speed];
    b.textContent = on ? `[${lbl}]` : ` ${lbl} `;
    b.classList.toggle('on', on);
  });
  $('btnLid').textContent = `[ 뚜껑: ${S.lid ? '닫힘' : '열림'} ]`;
  $('btnTrim').textContent = ui.mode === 'trim' ? '[ 트리밍 ! ]' : '[ 트리밍 ]';
  $('btnTrim').classList.toggle('warnOn', ui.mode === 'trim');
  $('btnSeed').classList.toggle('on', ui.seedOpen);
  const left = SPRAY_COOLDOWN - (Date.now() - ui.lastSpray);
  $('btnSpray').textContent = left > 0 ? `[ 분무 ${Math.ceil(left / 1000)} ]` : '[ 분무 ]';
}

const CRIT_INFO = () => {
  const c = S.crit, out = [];
  out.push(['톡토기', c.spring.length, '흙 위를 폴짝']);
  out.push(['공벌레', c.pill.length, c.pill.some(b => b.curl) ? '몸을 말고 쉬는 중' : '순찰 중']);
  if (c.snail) out.push(['달팽이', 1, '유리벽을 오르는 중']);
  if (c.worms) out.push(['지렁이', c.worms, lit() ? '흙 속에 숨음' : '흙 위로 나옴']);
  if (c.flies.length) out.push(['반딧불이', c.flies.length, '어둠 속에서 반짝']);
  if (c.moths.length) out.push(['나방', c.moths.length, '꽃가루를 옮기는 중']);
  if (c.aphids) out.push(['진딧물', c.aphids, '새순을 갉아먹는 중']);
  if (c.lady) out.push(['무당벌레', c.lady, '진딧물 사냥 중']);
  if (c.spider) out.push(['거미', 1, '줄을 치고 기다림']);
  return out;
};
const pad = (s, n) => { let w = 0; for (const ch of s) w += /[가-힣]/.test(ch) ? 2 : 1; return s + ' '.repeat(Math.max(1, n - w)); };

function renderStatus() {
  const l = living(), all = l.flatMap(needsOf), need = [];
  if (all.includes('건조')) need.push(['분무 필요', 'red']);
  if (all.includes('과습')) need.push([S.lid ? '환기 필요' : '분무 중단', 'blue']);
  if (all.includes('조도 부족')) need.push(['조도 필요', 'red']);
  if (l.some(needsTrim) || S.plants.some(p => p.dead)) need.push(['트리밍 필요', 'red']);
  if (S.crit.aphids) need.push(['진딧물', 'red']);
  const st = need.length ? need.map(([t, c]) => `<span class="${c}">${t}</span>`).join(', ') : (l.length ? '<span class="green">안정됨</span>' : '빈 병');
  const head = `<span class="t">[ 테라리움 상태 ]</span>  ${dayNum()}일차 / ${st} / 안정도 ${Math.round(stability())}%`;
  if (head !== ui.headHTML) { $('statusHead').innerHTML = head; ui.headHTML = head; }
  if (ui.seedOpen) return;
  let html = '';
  if (!S.plants.length) html += '<div class="ln dim">  아직 심은 식물이 없어요. [ 씨앗 ]을 눌러 심어보세요.</div>';
  for (const p of S.plants) {
    const d = P[p.type], needs = needsOf(p), bad = needs.length > 0;
    const stg = p.dead ? '시듦' : `${p.stage + 1}단계`;
    const tags = bad ? needs.map(n => `<span class="${n === '과습' ? 'blue' : 'red'}">[${n}]</span>`).join(' ') : '<span class="green">[건강]</span>';
    html += `<div class="ln prow"><span>${bad ? '<span class="red">!</span>' : '*'} ${esc(pad(d.name, 13))}${pad('[' + stg + ']', 8)}${tags}</span><button class="ab del" data-del="${p.id}">[삭제]</button></div>`;
  }
  for (const [nm, n, st] of CRIT_INFO()) html += `<div class="ln">* ${esc(pad(nm + ' x' + n, 20))}[${st}]</div>`;
  if (html !== ui.statusHTML) { $('statusList').innerHTML = html; ui.statusHTML = html; }
}

function renderLog() {
  if (!ui.logDirty) return;
  ui.logDirty = false;
  const el = $('log');
  el.innerHTML = S.log.map(e => `<div>[${e.d}일차] ${esc(e.m)}</div>`).join('');
  el.scrollTop = el.scrollHeight;
}

function render() { renderJar(); renderTop(); renderStatus(); renderLog(); }

// ───────── 씨앗 (상태창 자리에 목록 표시) ─────────
function renderSeed() {
  let html = `<div class="ln"><span class="t">[ 씨앗 ]</span>  심을 식물을 고르세요 · 캐시: ${S.cash}</div><div class="ln">&nbsp;</div>`;
  for (const [id, d] of Object.entries(P)) {
    if (d.locked) { html += `<div class="ln row off">  ${pad(d.name, 16)}준비중</div>`; continue; }
    html += `<div class="ln row" data-buy="${id}"> <span class="c" style="color:${d.color}">${esc(pad(d.name, 16))}</span>${pad(d.light === 'sun' ? '양지' : '음지', 5)}${pad(`${d.hum[0]}~${d.hum[1]}%`, 8)}${d.caution ? '<span class="red">과습주의</span>' : '        '} [${PLANT_COST}]</div>`;
  }
  html += `<div class="ln">&nbsp;</div><div class="ln">  <button class="ab" id="btnCash">[ +100 캐시 (베타) ]</button><button class="ab" id="btnAuto">[ 자동분무: ${S.autoOwned ? (S.autoOn ? 'ON' : 'OFF') : AUTO_COST + '캐시'} ]</button><button class="ab" id="btnClose">[ 닫기 ]</button></div>`;
  $('seedSec').innerHTML = html;
  $('btnClose').onclick = closeSeed;
  $('btnCash').onclick = () => { S.cash += 100; addLog('베타 캐시 +100'); renderSeed(); render(); };
  $('btnAuto').onclick = () => {
    if (!S.autoOwned) {
      if (S.cash < AUTO_COST) { hint('캐시가 부족해요'); return; }
      S.cash -= AUTO_COST; S.autoOwned = S.autoOn = true; addLog('자동분무를 들였다');
    } else { S.autoOn = !S.autoOn; addLog(`자동분무 ${S.autoOn ? 'ON' : 'OFF'}`); }
    renderSeed(); render();
  };
}
function openSeed() {
  ui.seedOpen = true; ui.mode = null;
  $('statusList').classList.add('hidden'); $('seedSec').classList.remove('hidden');
  renderSeed(); render();
}
function closeSeed() {
  ui.seedOpen = false;
  $('seedSec').classList.add('hidden'); $('statusList').classList.remove('hidden');
  ui.statusHTML = ''; render();
}

function hint(msg) { $('hint').textContent = msg; clearTimeout(ui.hintT); ui.hintT = setTimeout(() => { $('hint').textContent = modeHint() || ' '; }, 2500); }
function modeHint() {
  if (ui.placing) return `${P[ui.placing].name}: 심을 자리를 클릭하세요 (Esc 취소)`;
  if (ui.mode === 'trim') return '트리밍: 다듬을 식물을 클릭하세요';
  return '';
}

function cellAt(e) {
  const jar = $('jar'), r = jar.getBoundingClientRect();
  const cw = r.width / (W + 2), lh = r.height / (H + 5);
  const x = Math.floor((e.clientX - r.left) / cw) - 1, y = Math.floor((e.clientY - r.top) / lh) - 4;
  return { x, y, cw, lh, off: jar.offsetLeft, ok: x >= 0 && x < W && y >= 0 && y < H };
}

// ───────── 입력 ─────────
function bind() {
  document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { S.speedIdx = +b.dataset.speed; render(); });
  $('btnReset').onclick = () => {
    if (!confirm('모든 식물과 기록이 지워져요. 테라리움을 리셋할까요?')) return;
    S = newState(); ui.placing = null; ui.mode = null; ui.statusHTML = ''; ui.headHTML = '';
    addLog('테라리움을 새로 시작했다'); save(); render();
  };
  $('statusList').onclick = e => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    const p = S.plants.find(q => q.id === +b.dataset.del);
    if (!p || !confirm(`${P[p.type].name}을(를) 삭제할까요?`)) return;
    S.plants = S.plants.filter(q => q !== p);
    if (S.crit.aphidOn === p.id) { S.crit.aphids = 0; S.crit.lady = 0; }
    if (S.crit.snail && S.crit.snail.plant === p.id) S.crit.snail = null;
    addLog(`${P[p.type].name}을(를) 뽑았다`); render();
  };
  $('btnSpray').onclick = () => { manualSpray(); render(); };
  $('lightSlider').oninput = e => { S.light = +e.target.value; render(); };
  $('lightSlider').onchange = () => addLog(`조도를 ${S.light}%로 맞췄다`);
  $('btnLid').onclick = () => { S.lid = !S.lid; addLog(S.lid ? '뚜껑을 닫았다' : '뚜껑을 열었다 (증발 2배)'); render(); };
  $('btnTrim').onclick = () => { ui.mode = ui.mode === 'trim' ? null : 'trim'; ui.placing = null; $('hint').textContent = modeHint() || ' '; render(); };
  $('btnSeed').onclick = () => (ui.seedOpen ? closeSeed() : openSeed());
  $('seedSec').onclick = e => {
    const b = e.target.closest('[data-buy]');
    if (!b) return;
    if (S.cash < PLANT_COST) { hint('캐시가 부족해요'); return; }
    ui.placing = b.dataset.buy; closeSeed();
    $('hint').textContent = modeHint();
  };
  const jar = $('jar'), hi = $('colHi');
  jar.onmousemove = e => {
    if (!ui.placing) { hi.style.display = 'none'; return; }
    const c = cellAt(e);
    if (!c.ok) { hi.style.display = 'none'; return; }
    const [l, r] = footprint(ui.placing, c.x);
    Object.assign(hi.style, { display: 'block', left: c.off + (l + 1) * c.cw + 'px', width: (r - l + 1) * c.cw + 'px', top: 4 * c.lh + 'px', height: AIR * c.lh + 'px',
      background: canPlace(ui.placing, c.x) ? 'rgba(21,128,61,.12)' : 'rgba(194,65,12,.14)' });
  };
  jar.onmouseleave = () => { hi.style.display = 'none'; };
  jar.onclick = e => {
    const { x, y, ok } = cellAt(e);
    if (!ok) return;
    if (ui.placing) { place(ui.placing, x); hi.style.display = 'none'; $('hint').textContent = modeHint() || ' '; render(); return; }
    const pb = S.crit.pill.find(b => y === AIR && (x === b.x || x === b.x + 1));
    if (pb) { pb.curl = Date.now() + 3000; addLog('공벌레가 동그랗게 몸을 말았다 (o)'); render(); return; }
    const id = ui.own && ui.own[y][x];
    if (!id) return;
    const p = S.plants.find(q => q.id === id), d = P[p.type];
    if (ui.mode === 'trim' || p.dead) trim(p);
    else hint(`${d.name} - 자리 습도 ${humWord(plantHum(p))} (권장 ${d.hum[0]}~${d.hum[1]}%) / ${d.light === 'sun' ? '양지' : '음지'}`);
    render();
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { ui.placing = null; ui.mode = null; if (ui.seedOpen) closeSeed(); hi.style.display = 'none'; $('hint').textContent = ' '; render(); } });
  window.addEventListener('beforeunload', save);
}

// ───────── 저장 ─────────
function save() { S.lastSave = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) { addLog('새 테라리움을 시작했다. [씨앗 🌱]을 눌러 식물을 심어보세요'); return; }
    const d = JSON.parse(raw), base = newState();
    S = Object.assign(base, d, { crit: Object.assign(base.crit, d.crit) });
    const away = Math.max(0, (Date.now() - S.lastSave) / 1000);
    if (away > 5) {
      const precise = Math.min(away, DAY * 7);
      simulate(precise);
      if (away > precise) { const rest = away - precise; S.t += rest; S.hum = clamp(S.hum - JAR.evap * (rest / DAY)); }
      addLog(`자리를 비운 사이 ${(away / DAY).toFixed(1)}일이 흘렀다${away > precise ? ' (7일 이후는 근사치)' : ''}`);
    }
  } catch (e) { S = newState(); addLog('저장 데이터를 읽지 못해 새로 시작했다'); }
}

// ───────── 시작 ─────────
load();
bind();
render();
let last = performance.now(), saveAcc = 0, frame = 0;
setInterval(() => {
  const now = performance.now(), real = Math.min(1, (now - last) / 1000);
  last = now;
  simulate(real * SPEEDS[S.speedIdx]);
  if (++frame % 2 === 0) animate();
  render();

  saveAcc += real;
  if (saveAcc > 5) { saveAcc = 0; save(); }
}, 250);
