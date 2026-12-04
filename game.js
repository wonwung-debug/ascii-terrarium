'use strict';
/* 아스키 테라리움 프로토타입 — 기획서 ver 3 기준 (메이슨 병 1종) */

// ───────── 상수 ─────────
const W = 24, H = 22, SOIL = 5, AIR = H - SOIL, BASE_Y = AIR - 1; // 공기층 0..16, 흙 17..21
const DAY = 600, DAYLEN = 360, NIGHT = 240;   // 생태계 초 (1배속 = 현실 초)
const SPEEDS = [1, 2, 10];                     // 최대: 1분 = 1일
const BROWN = '#92400e';
const SAVE_KEY = 'ascii-terrarium-v1';
const PLANT_COST = 10, AUTO_COST = 30;
const SPRAY_COOLDOWN = 3000;                   // 실시간 ms
const JAR = { name: '메이슨', evap: 12 };      // 하루 증발 %p
const OVER_CHARS = 'x{};~X';

// 식물 정의. stages[0..3] = 1단계, 2단계, 3단계(최종), 4단계(과성장). 각 줄은 가운데 정렬.
const P = {
  bamboo:   { name: '달빛 대나무', cat: '식물', light: 'shade', hum: [50, 70], color: '#86efac', glow: { '=': '#bfdbfe', '|': '#a7f3d0' },
    stages: [['^'], ['|', '=', '|'], ['\\|/', '|', '=', '|', '=', '|'], ['~ } ~', '{ x {', '\\|/', '|', '=', '|']] },
  silkmoss: { name: '비단 이끼', cat: '이끼', light: 'shade', hum: [70, 90], color: '#34d399',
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
  lotusmoss:{ name: '연꽃이끼', cat: '이끼', light: 'sun', hum: [80, 100], color: '#a3e635', over: '#713f12',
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
    t: 0, speedIdx: 0, hum: 70, lid: true, cash: 100,
    autoOwned: false, autoOn: false, autoAcc: 0,
    plants: [], nextId: 1, log: [],
    crit: {
      spring: [{ x: 4 }, { x: 15 }], pill: [{ x: 9, dir: 1 }],
      snail: null, flies: [], aphids: 0, aphidOn: null, aphidAcc: 0, aphidCd: 0,
      lady: 0, ladyAcc: 0, worms: 0, wormAcc: 0, spider: false, spiderAcc: 0, springAcc: 0, humAcc: 0,
    },
    lastSave: Date.now(),
  };
}
let S = newState();
const ui = { mode: null, placing: null, selected: null, lastSpray: 0, hover: -1 };

// ───────── 시간·환경 ─────────
const phase = (t = S.t) => t % DAY;
const isDay = (t = S.t) => phase(t) < DAYLEN;
const light = () => isDay() ? Math.sin(Math.PI * phase() / DAYLEN) : 0;
const dayNum = () => Math.floor(S.t / DAY) + 1;
function clock(t = S.t) {
  const ph = phase(t);
  let h = ph < DAYLEN ? 6 + 12 * ph / DAYLEN : 18 + 12 * (ph - DAYLEN) / NIGHT;
  h %= 24;
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
// 행별 습도: 바닥(공기 최하단) +20, 천장 -20 선형
const rowHum = y => clamp(S.hum + 20 - 40 * (BASE_Y - y) / (AIR - 1));
const puddle = () => S.hum >= 90;
const lightOk = d => d.light === 'sun' ? light() >= 0.35 : light() <= 0.75;

function addLog(msg) {
  S.log.push({ d: dayNum(), c: clock(), m: msg });
  if (S.log.length > 80) S.log.shift();
  ui.logDirty = true;
}

// ───────── 식물 ─────────
function stageOf(p) {
  const d = P[p.type];
  if (p.growth < 1) return 0;
  if (p.growth < 3) return 1;
  if (p.growth < 6 || d.ivy) return 2;
  return 3;
}
function artOf(p) {
  const d = P[p.type];
  if (d.ivy && p.stage >= 2) {
    const n = clamp(3 + Math.floor(p.growth - 3), 3, AIR - 2);
    return Array.from({ length: n }, (_, i) => (i % 2 ? ' ~v~' : '~v~ '));
  }
  return d.stages[p.stage];
}
const cellCount = p => artOf(p).join('').replace(/ /g, '').length;
function plantHum(p) {
  const n = artOf(p).length;
  return rowHum(BASE_Y - Math.floor((n - 1) / 2));
}
function footprint(type, x) {
  const w = P[type].width, l = x - Math.floor(w / 2);
  return [l, l + w - 1];
}
function canPlace(type, x) {
  const [l, r] = footprint(type, x);
  if (l < 0 || r >= W) return false;
  const moss = P[type].cat === '이끼';
  return !S.plants.some(q => {
    if ((P[q.type].cat === '이끼') !== moss) return false;
    const [ql, qr] = footprint(q.type, q.x);
    return !(r < ql || l > qr);
  });
}
function place(type, x) {
  if (S.cash < PLANT_COST) { hint('캐시가 부족해요'); return; }
  if (!canPlace(type, x)) { hint('여기엔 공간이 부족해요 (다른 식물과 겹치거나 병 밖)'); return; }
  S.cash -= PLANT_COST;
  const p = { id: S.nextId++, type, x, growth: 0, stage: 0, health: 1, brown: 0, brownAcc: 0, dead: false, browning: false };
  S.plants.push(p);
  addLog(`${P[type].name}을(를) 심었다`);
  ui.placing = null; ui.mode = null; ui.selected = p.id;
  refreshShop();
}

function updatePlant(p, dt) {
  if (p.dead) return;
  const d = P[p.type];
  const h = plantHum(p), [lo, hi] = d.hum;
  const dist = h < lo ? lo - h : h > hi ? h - hi : 0;
  const drown = d.caution && puddle();
  const browning = dist > 10 || drown;
  if (browning) {
    if (!p.browning) addLog(`${d.name}: ${drown ? '물웅덩이에 잠겨 갈변 시작 (과습 주의!)' : h < lo ? '너무 건조해 갈변 시작' : '과습으로 갈변 시작'}`);
    p.browning = true;
    p.health -= dt / (drown ? DAY : DAY * 2);
    p.brownAcc += dt;
    while (p.brownAcc >= 150) { p.brownAcc -= 150; if (p.brown < cellCount(p)) p.brown++; }
    if (p.health <= 0) {
      p.health = 0; p.dead = true;
      addLog(`${d.name}이(가) 고사했다… (트리밍으로 치울 수 있어요)`);
    }
    return;
  }
  if (p.browning) addLog(`${d.name}: 상태가 회복되고 있다`);
  p.browning = false;
  p.health = Math.min(1, p.health + dt / (DAY * 2));
  if (!isDay()) return;
  let r = dist > 0 ? 0.5 : 1;
  if (!lightOk(d)) r *= 0.5;
  if (S.crit.pill.length) r *= 1.1; // 공벌레 분해 보너스
  p.growth += r * dt / DAYLEN;
  const prev = p.stage;
  p.stage = stageOf(p);
  if (p.stage > prev) {
    const msg = ['', '중간 성장 단계가 되었다', '최종 성장! 아름답게 자랐다', '과성장으로 끝이 갈색으로 비틀렸다 — 트리밍 필요'][p.stage];
    addLog(`${d.name}: ${msg}`);
  }
}
function condOf(p) {
  const d = P[p.type];
  if (p.dead) return ['고사', 'bad'];
  if (p.browning) return ['갈변', 'bad'];
  const h = plantHum(p), [lo, hi] = d.hum;
  if (!isDay()) return ['밤 (휴식)', 'mid'];
  if (h < lo || h > hi || !lightOk(d)) return ['느린 성장', 'mid'];
  return ['기본 성장', 'good'];
}
function trim(p) {
  const d = P[p.type];
  if (p.dead) {
    S.plants = S.plants.filter(q => q !== p);
    addLog(`고사한 ${d.name}을(를) 치웠다`);
    ui.selected = null; return;
  }
  let did = false;
  if (p.brown > 0) { p.brown = 0; p.brownAcc = 0; did = true; }
  if (p.stage === 3) { p.growth = 3; p.stage = 2; did = true; }
  else if (d.ivy && p.growth >= 4) { p.growth -= 1; did = true; }
  if (S.crit.aphidOn === p.id && S.crit.aphids > 0) {
    S.crit.aphids = 0; S.crit.lady = 0; S.crit.aphidCd = DAY / 2;
    addLog('갈색 칸을 다듬자 진딧물도 함께 사라졌다');
  }
  addLog(did ? `${d.name}을(를) 다듬었다. 곁눈이 활성화됐다 ✂` : `${d.name}: 지금은 다듬을 곳이 없다`);
}

// ───────── 분무 ─────────
function spray(auto = false) {
  S.hum = clamp(S.hum + 20);
  addLog(auto ? '자동분무 작동 💧 (습도 +20%p)' : `분무했다 💧 습도 ${Math.round(S.hum)}%`);
}
function manualSpray() {
  const now = Date.now();
  if (now - ui.lastSpray < SPRAY_COOLDOWN) { hint('잠깐! 분무 쿨다운 중이에요'); return; }
  const caution = S.plants.filter(p => !p.dead && P[p.type].caution);
  if (caution.length && !confirm(`과습 주의 식물(${[...new Set(caution.map(p => P[p.type].name))].join(', ')})이 있어요.\n그래도 분무할까요? (습도 ${Math.round(S.hum)}% → ${Math.round(clamp(S.hum + 20))}%)`)) return;
  ui.lastSpray = now;
  spray();
}

// ───────── 생물 ─────────
function living() { return S.plants.filter(p => !p.dead); }
function stability() {
  const l = living();
  if (!l.length) return 0;
  let s = l.reduce((a, p) => a + p.health, 0) / l.length * 100;
  s -= S.crit.aphids * 3;
  return clamp(s);
}
const rnd = n => Math.floor(Math.random() * n);

function updateCreatures(dt) {
  const c = S.crit;
  // 톡토기 번식 (습할 때)
  c.springAcc += dt;
  if (c.springAcc >= DAY / 2) {
    c.springAcc = 0;
    if (S.hum >= 75 && c.spring.length < 4 && Math.random() < 0.5) {
      c.spring.push({ x: rnd(W) });
      addLog(`톡토기가 번식했다 (${c.spring.length}마리)`);
    }
  }
  while (c.spring.length < 2) c.spring.push({ x: rnd(W) });
  // 거미: 톡토기 4마리 이상
  if (c.spring.length >= 4 && !c.spider) { c.spider = true; c.spiderAcc = 0; addLog('톡토기가 너무 많아 거미가 나타났다 /\\*/\\'); }
  if (c.spider) {
    c.spiderAcc += dt;
    if (c.spiderAcc >= DAY / 3) { c.spiderAcc = 0; c.spring.pop(); addLog('거미가 톡토기를 잡았다'); }
    if (c.spring.length <= 3) { c.spider = false; addLog('거미가 떠났다'); }
  }
  // 정원 달팽이: 습도 70%↑ 3일
  c.humAcc = S.hum >= 70 ? c.humAcc + dt : 0;
  const l = living();
  if (!c.snail && c.humAcc >= DAY * 3 && l.length) {
    c.snail = { plant: l[rnd(l.length)].id, dir: 1 };
    addLog('촉촉한 병에 정원 달팽이가 찾아왔다 _@/');
  }
  if (c.snail && (S.hum < 60 || !l.some(p => p.id === c.snail.plant))) { c.snail = null; c.humAcc = 0; addLog('달팽이가 떠났다'); }
  // 반딧불이: 밤 + 안정도 85%↑
  const wantFlies = !isDay() && l.length && stability() >= 85 ? 3 : 0;
  if (c.flies.length < wantFlies && Math.random() < dt / 20) {
    c.flies.push({ x: 2 + rnd(W - 4), y: 2 + rnd(AIR - 6), on: true });
    if (c.flies.length === 1) addLog('반딧불이가 반짝이기 시작했다 *');
  }
  if (!wantFlies && c.flies.length) { c.flies = []; if (!isDay()) addLog('반딧불이가 사라졌다'); }
  // 진딧물 & 무당벌레
  if (c.aphidCd > 0) c.aphidCd -= dt;
  const tb = l.reduce((a, p) => a + p.brown, 0);
  if (!c.aphids && c.aphidCd <= 0 && tb >= 3) {
    const target = l.reduce((a, p) => (p.brown > a.brown ? p : a));
    c.aphids = 1; c.aphidOn = target.id; c.aphidAcc = 0;
    addLog(`${P[target.type].name}의 갈색 칸에 진딧물이 생겼다 :::`);
  }
  if (c.aphids) {
    const p = l.find(q => q.id === c.aphidOn);
    if (!p) { c.aphids = 0; c.lady = 0; }
    else {
      c.aphidAcc += dt;
      if (c.aphidAcc >= DAY / 4) {
        c.aphidAcc = 0;
        if (c.aphids < 6) c.aphids++;
        if (p.brown < cellCount(p)) p.brown++;
      }
      if (!c.lady) { c.lady = 1; addLog('무당벌레가 진딧물을 잡으러 왔다 ö'); }
      c.lady = c.aphids >= 3 ? 2 : 1;
      c.ladyAcc += dt * c.lady;
      if (c.ladyAcc >= DAY / 3) {
        c.ladyAcc = 0; c.aphids--;
        if (!c.aphids) { c.lady = 0; c.aphidCd = DAY; addLog('무당벌레가 진딧물을 모두 먹고 떠났다'); }
      }
    }
  }
  // 지렁이: 흙 습도 80%↑ + 공벌레
  c.wormAcc += dt;
  if (c.wormAcc >= DAY / 2) {
    c.wormAcc = 0;
    const ok = clamp(S.hum + 20) >= 80 && c.pill.length >= 1;
    if (ok && c.worms < 3) { c.worms++; addLog(`흙 속에 지렁이가 늘었다 (${c.worms}마리)`); }
    else if (!ok && c.worms > 0) { c.worms--; addLog('흙이 말라 지렁이가 떠났다'); }
  }
}

// ───────── 시뮬레이션 ─────────
function step(dt) {
  const mult = (isDay() ? 1 : 0.5) * (S.lid ? 1 : 2);
  S.hum = clamp(S.hum - JAR.evap / 480 * mult * dt);
  if (S.autoOwned && S.autoOn) {
    S.autoAcc -= dt;
    const dry = living().some(p => plantHum(p) < P[p.type].hum[0] + 1);
    if (dry && S.autoAcc <= 0 && S.hum < 85) { spray(true); S.autoAcc = 30; }
  }
  const wasDay = isDay();
  S.t += dt;
  if (wasDay !== isDay()) addLog(isDay() ? `☀ ${dayNum()}일차 아침` : '☾ 밤이 되었다');
  for (const p of S.plants) updatePlant(p, dt);
  updateCreatures(dt);
}
function simulate(total) {
  while (total > 0) { const d = Math.min(2, total); step(d); total -= d; }
}

// ───────── 렌더 ─────────
const $ = id => document.getElementById(id);
const esc = ch => ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch;
const soilPattern = Array.from({ length: SOIL }, (_, r) => Array.from({ length: W }, (_, x) => '.:,\'.'[(x * 7 + r * 13 + x * r) % 5]));

function animate() {
  const c = S.crit;
  for (const s of c.spring) if (Math.random() < 0.35) s.x = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * (1 + rnd(2)), 0, W - 1);
  for (const b of c.pill) {
    if (b.curl && Date.now() < b.curl) continue;
    b.curl = 0;
    if (Math.random() < 0.3) { b.x += b.dir; if (b.x <= 0 || b.x >= W - 2) b.dir *= -1; b.x = clamp(b.x, 0, W - 2); }
  }
  for (const f of c.flies) {
    f.on = !f.on;
    f.x = clamp(f.x + rnd(3) - 1, 1, W - 2); f.y = clamp(f.y + rnd(3) - 1, 1, AIR - 3);
  }
}

function buildGrid() {
  const ch = Array.from({ length: H }, () => Array(W).fill(' '));
  const col = Array.from({ length: H }, () => Array(W).fill(null));
  const own = Array.from({ length: H }, () => Array(W).fill(0));
  const night = !isDay();
  // 흙
  for (let r = 0; r < SOIL; r++) for (let x = 0; x < W; x++) {
    ch[AIR + r][x] = soilPattern[r][x];
    col[AIR + r][x] = r === 0 ? '#a16207' : '#78350f';
  }
  if (puddle()) for (let x = 0; x < W; x++) { ch[AIR][x] = '~'; col[AIR][x] = '#60a5fa'; }
  // 식물 (이끼 먼저)
  const order = [...S.plants].sort((a, b) => (P[a.type].cat === '이끼' ? 0 : 1) - (P[b.type].cat === '이끼' ? 0 : 1));
  for (const p of order) {
    const d = P[p.type], lines = artOf(p);
    let browned = 0;
    lines.forEach((line, i) => {
      const y = BASE_Y - (lines.length - 1 - i);
      const start = p.x - Math.floor(line.length / 2);
      [...line].forEach((c, j) => {
        const x = start + j;
        if (c === ' ' || x < 0 || x >= W || y < 0) return;
        let color = d.color;
        if (night && d.nightColor) color = d.nightColor;
        if (night && d.glow && d.glow[c]) color = d.glow[c];
        if (d.accent && d.accent[c]) color = d.accent[c];
        if (p.stage === 3 && OVER_CHARS.includes(c)) color = d.over || BROWN;
        if (browned < p.brown) { color = BROWN; browned++; }
        if (p.dead) color = '#57534e';
        ch[y][x] = c; col[y][x] = color; own[y][x] = p.id;
      });
    });
  }
  const c = S.crit;
  const put = (x, y, s, color) => [...s].forEach((k, i) => { if (x + i >= 0 && x + i < W && y >= 0 && y < H) { ch[y][x + i] = k; col[y][x + i] = color; } });
  // 흙 위 생물
  for (const s of c.spring) put(s.x, AIR, Math.random() < 0.5 ? '.' : ',', '#fef08a');
  for (const b of c.pill) put(b.x, AIR, b.curl ? 'o' : b.dir > 0 ? '@i' : 'i@', '#94a3b8');
  if (night && c.worms) for (let i = 0; i < c.worms; i++) put(3 + i * 7, AIR, '~s~', '#b08968');
  // 달팽이
  if (c.snail) {
    const p = S.plants.find(q => q.id === c.snail.plant);
    if (p) { const [l, r] = footprint(p.type, p.x); const x = l >= 3 ? l - 3 : r + 1; put(x, BASE_Y, x < p.x ? '_@/' : '\\@_', '#fde68a'); }
  }
  // 진딧물 & 무당벌레
  if (c.aphids) {
    const p = S.plants.find(q => q.id === c.aphidOn);
    if (p) {
      const top = BASE_Y - artOf(p).length;
      put(p.x - 1, top, ':'.repeat(Math.min(3, c.aphids)) + (c.aphids > 3 ? ':'.repeat(c.aphids - 3) : ''), '#d9f99d');
      for (let i = 0; i < c.lady; i++) put(p.x + 3 + i * 2, top, 'ö', '#ef4444');
    }
  }
  // 거미
  if (c.spider) { put(3, 0, '\\/ \\/ \\/', '#64748b'); put(4, 1, '/\\*/\\', '#cbd5e1'); }
  // 반딧불이
  for (const f of c.flies) put(f.x, f.y, f.on ? '*' : '·', f.on ? '#facc15' : '#a16207');
  return { ch, col, own };
}

function renderJar() {
  const { ch, col, own } = buildGrid();
  ui.own = own;
  const night = !isDay(), L = light();
  const wall = S.hum >= 85 ? '#7dd3fc' : '#94a3b8';
  const sp = (c, color, attr = '') => `<span${attr}${color ? ` style="color:${color}"` : ''}>${esc(c)}</span>`;
  let out = '';
  // 뚜껑
  out += sp(' ') + (S.lid ? sp('[', '#9ca3af') + [...'='.repeat(W - 2)].map(c => sp(c, '#9ca3af')).join('') + sp(']', '#9ca3af') : Array(W).fill(sp(' ')).join('')) + sp(' ') + '\n';
  out += sp('/', wall) + Array(W).fill(sp(S.lid ? '-' : ' ', '#475569')).join('') + sp('\\', wall) + '\n';
  for (let y = 0; y < H; y++) {
    out += sp('|', wall);
    for (let x = 0; x < W; x++) {
      const hl = ui.placing && y <= BASE_Y && ui.hover === x;
      out += `<span data-x="${x}" data-y="${y}"${col[y][x] || hl ? ` style="${col[y][x] ? 'color:' + col[y][x] + ';' : ''}${hl ? 'background:#22c55e33' : ''}"` : ''}>${esc(ch[y][x])}</span>`;
    }
    out += sp('|', wall) + '\n';
  }
  out += sp('\\', wall) + Array(W).fill(sp('_', wall)).join('') + sp('/', wall);
  $('jar').innerHTML = out;
  const bg = night ? '#060b14' : `rgb(${Math.round(10 + 18 * L)},${Math.round(22 + 26 * L)},${Math.round(22 + 20 * L)})`;
  $('jar').style.background = bg;
}

function renderSky() {
  const sun = $('sun');
  const f = isDay() ? phase() / DAYLEN : (phase() - DAYLEN) / NIGHT;
  const a = Math.PI * (1 - f);
  sun.setAttribute('cx', 130 + 110 * Math.cos(a));
  sun.setAttribute('cy', 66 - 56 * Math.sin(a));
  sun.setAttribute('fill', isDay() ? '#fde047' : '#cbd5e1');
  sun.setAttribute('r', isDay() ? 8 : 6);
}

function renderStatus() {
  $('status').innerHTML = [
    `<span><b>${dayNum()}일차</b> ${clock()} ${isDay() ? '☀ 낮' : '☾ 밤'}</span>`,
    `<span>습도 <b>${Math.round(S.hum)}%</b></span>`,
    `<span>조도 <b>${Math.round(light() * 100)}</b></span>`,
    `<span>안정도 <b>${Math.round(stability())}%</b></span>`,
    `<span>병 <b>${JAR.name}</b> 뚜껑 ${S.lid ? '닫힘' : '열림'}</span>`,
  ].join('');
  document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === S.speedIdx));
  $('btnLid').textContent = S.lid ? '뚜껑 열기' : '뚜껑 닫기';
  $('btnTrim').classList.toggle('on', ui.mode === 'trim');
  $('btnAuto').textContent = S.autoOwned ? `자동분무 ${S.autoOn ? 'ON' : 'OFF'}` : `자동분무 (${AUTO_COST}캐시)`;
  $('btnAuto').classList.toggle('on', S.autoOwned && S.autoOn);
  const left = SPRAY_COOLDOWN - (Date.now() - ui.lastSpray);
  $('btnSpray').textContent = left > 0 ? `분무 (${Math.ceil(left / 1000)})` : '분무 💧';
  $('cash').textContent = `💎 ${S.cash} 캐시`;
}

function renderInfo() {
  const p = S.plants.find(q => q.id === ui.selected);
  if (!p) { $('info').innerHTML = '<span style="color:#6b7280">식물을 클릭하면 상태를 볼 수 있어요. SHOP에서 식물을 사서 병에 심어보세요.</span>'; return; }
  const d = P[p.type], [cond, cls] = condOf(p), h = plantHum(p);
  const stg = ['1단계 (새싹)', '2단계 (중간)', '3단계 (최종)', '4단계 (과성장)'][p.stage];
  const next = d.ivy && p.stage === 2 ? '계속 자람 (트리밍으로 관리)' : p.stage < 3 ? `다음 단계까지 ${Math.max(0, [1, 3, 6][p.stage] - p.growth).toFixed(1)}일` : '트리밍 필요';
  const hc = h < d.hum[0] - 10 || h > d.hum[1] + 10 ? 'bad' : h < d.hum[0] || h > d.hum[1] ? 'mid' : 'good';
  $('info').innerHTML = `
    <div class="row"><b style="color:${d.color}">${d.name}</b><span class="${cls}">${cond}</span></div>
    <div class="row"><span>${stg}</span><span>${next}</span></div>
    <div class="row"><span>자리 습도 <span class="${hc}">${Math.round(h)}%</span> / 권장 ${d.hum[0]}~${d.hum[1]}%</span><span>${d.light === 'sun' ? '양지' : '음지'}${d.caution ? ' · <span class="warn">과습 주의</span>' : ''}</span></div>
    <div class="row"><span>건강 ${Math.round(p.health * 100)}% · 갈색 칸 ${p.brown}</span><span><button class="small" id="btnTrimOne">${p.dead ? '치우기' : '다듬기 ✂'}</button></span></div>`;
  $('btnTrimOne').onclick = () => { trim(p); render(); };
}

function renderLog() {
  if (!ui.logDirty) return;
  ui.logDirty = false;
  const el = $('log');
  el.innerHTML = S.log.map(e => `<li><span class="t">D${e.d} ${e.c}</span>${e.m.replace(/</g, '&lt;')}</li>`).join('');
  el.scrollTop = el.scrollHeight;
}

function refreshShop() {
  $('plantList').innerHTML = Object.entries(P).map(([id, d]) => d.locked
    ? `<button class="pitem" disabled><span class="nm">${d.name}</span><span class="price">준비중</span><span class="meta">신규 · 특징 미정</span></button>`
    : `<button class="pitem${ui.placing === id ? ' on' : ''}" data-buy="${id}"><span class="nm" style="color:${d.color}">${d.name}</span><span class="price">${PLANT_COST}캐시</span>
       <span class="meta">${d.cat} · ${d.light === 'sun' ? '양지' : '음지'} · 습도 ${d.hum[0]}~${d.hum[1]}%${d.caution ? ' · <span class="warn">과습 주의</span>' : ''}</span></button>`).join('');
}

function hint(msg) { $('hint').textContent = msg; clearTimeout(ui.hintT); ui.hintT = setTimeout(() => { $('hint').textContent = modeHint(); }, 2500); }
function modeHint() {
  if (ui.placing) return `${P[ui.placing].name}을(를) 심을 위치를 클릭하세요 (Esc 취소)`;
  if (ui.mode === 'trim') return '트리밍 모드: 다듬을 식물을 클릭하세요';
  return '';
}

function render() { renderJar(); renderSky(); renderStatus(); renderInfo(); renderLog(); }

// ───────── 입력 ─────────
function bind() {
  document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { S.speedIdx = +b.dataset.speed; render(); });
  $('btnSpray').onclick = () => { manualSpray(); render(); };
  $('btnLid').onclick = () => { S.lid = !S.lid; addLog(S.lid ? '뚜껑을 닫았다 (증발 1배)' : '뚜껑을 열었다 (증발 2배)'); render(); };
  $('btnTrim').onclick = () => { ui.mode = ui.mode === 'trim' ? null : 'trim'; ui.placing = null; refreshShop(); $('hint').textContent = modeHint(); render(); };
  $('btnAuto').onclick = () => {
    if (!S.autoOwned) {
      if (S.cash < AUTO_COST) { hint('캐시가 부족해요'); return; }
      if (!confirm(`자동분무 모드를 ${AUTO_COST}캐시에 구매할까요? (베타 가격)`)) return;
      S.cash -= AUTO_COST; S.autoOwned = true; S.autoOn = true; addLog('자동분무 모드를 구매했다');
    } else { S.autoOn = !S.autoOn; addLog(`자동분무 ${S.autoOn ? 'ON' : 'OFF'}`); }
    render();
  };
  $('btnCash').onclick = () => { S.cash += 100; addLog('베타 캐시 +100'); render(); };
  $('plantList').onclick = e => {
    const b = e.target.closest('[data-buy]');
    if (!b) return;
    if (S.cash < PLANT_COST) { hint('캐시가 부족해요'); return; }
    ui.placing = ui.placing === b.dataset.buy ? null : b.dataset.buy;
    ui.mode = null; refreshShop(); $('hint').textContent = modeHint(); render();
  };
  const jar = $('jar');
  jar.onmousemove = e => { const t = e.target.dataset; const x = t && t.x !== undefined ? +t.x : -1; if (x !== ui.hover) { ui.hover = x; if (ui.placing) renderJar(); } };
  jar.onmouseleave = () => { ui.hover = -1; };
  jar.onclick = e => {
    const t = e.target.dataset;
    if (!t || t.x === undefined) return;
    const x = +t.x, y = +t.y;
    if (ui.placing) { place(ui.placing, x); $('hint').textContent = modeHint(); render(); return; }
    const pb = S.crit.pill.find(b => y === AIR && (x === b.x || x === b.x + 1));
    if (pb) { pb.curl = Date.now() + 3000; addLog('공벌레가 몸을 말았다 (o)'); render(); return; }
    const id = ui.own && ui.own[y][x];
    if (id) {
      const p = S.plants.find(q => q.id === id);
      if (ui.mode === 'trim') trim(p); else ui.selected = id;
      render();
    }
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { ui.placing = null; ui.mode = null; refreshShop(); $('hint').textContent = ''; render(); } });
  window.addEventListener('beforeunload', save);
}

// ───────── 저장 ─────────
function save() { S.lastSave = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) { addLog('새 테라리움을 시작했다. SHOP에서 식물을 골라 심어보세요 🌱'); return; }
    const d = JSON.parse(raw), base = newState();
    S = Object.assign(base, d, { crit: Object.assign(base.crit, d.crit) });
    const away = Math.max(0, (Date.now() - S.lastSave) / 1000);
    if (away > 5) {
      const precise = Math.min(away, DAY * 7);
      simulate(precise);
      if (away > precise) {
        // 7일 이후는 근사: 시간과 증발만 반영
        const rest = away - precise;
        S.t += rest; S.hum = clamp(S.hum - JAR.evap * (rest / DAY) * (S.lid ? 1 : 2));
      }
      addLog(`자리를 비운 사이 생태계 시간 ${(away / DAY).toFixed(1)}일이 흘렀다${away > precise ? ' (7일 이후는 근사치)' : ''}`);
    }
  } catch (e) { S = newState(); addLog('저장 데이터를 읽지 못해 새로 시작했다'); }
}

// ───────── 시작 ─────────
load();
bind();
refreshShop();
render();
let last = performance.now(), saveAcc = 0;
setInterval(() => {
  const now = performance.now();
  const real = Math.min(1, (now - last) / 1000);
  last = now;
  simulate(real * SPEEDS[S.speedIdx]);
  animate();
  render();
  saveAcc += real;
  if (saveAcc > 5) { saveAcc = 0; save(); }
}, 250);
