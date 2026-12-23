// 동물 경주: 동물 / 컨디션 / 경주 시뮬레이션 / 배당 계산.
// 시뮬레이션은 순수 함수라서 "배당 계산(수천 번 미리 돌려 보기)"과 "실제 화면 경주"가 같은 규칙을 써요.

export type AnimalId = "turtle" | "cat" | "duck" | "corgi" | "rabbit";

export interface AnimalInfo {
  id: AnimalId;
  name: string;
  src: string;
  w: number;
  h: number;
}

export const ANIMALS: AnimalInfo[] = [
  { id: "turtle", name: "번개거북", src: "/casino/race/turtle.png", w: 320, h: 243 },
  { id: "cat", name: "나비", src: "/casino/race/cat.png", w: 320, h: 217 },
  { id: "duck", name: "꽥꽥이", src: "/casino/race/duck.png", w: 320, h: 301 },
  { id: "corgi", name: "초코", src: "/casino/race/corgi.png", w: 320, h: 262 },
  { id: "rabbit", name: "토순이", src: "/casino/race/rabbit.png", w: 320, h: 270 },
];

export const animalById = (id: AnimalId) => ANIMALS.find((a) => a.id === id)!;

// ---------------------------------------------------------------
// 컨디션 (화면에는 힌트로 보여 주고, 실제 속도에 영향을 줘요)
// ---------------------------------------------------------------
export interface Condition {
  label: string;
  emoji: string;
  hint: string;
  mult: number;
}

export const CONDITIONS: Condition[] = [
  { label: "최상", emoji: "🔥", hint: "눈빛이 달라졌어요", mult: 1.07 },
  { label: "좋음", emoji: "😆", hint: "몸이 가벼워 보여요", mult: 1.035 },
  { label: "보통", emoji: "🙂", hint: "평소와 같아요", mult: 1 },
  { label: "나쁨", emoji: "😪", hint: "하품을 자주 해요", mult: 0.965 },
  { label: "최악", emoji: "🤒", hint: "비틀거려요", mult: 0.93 },
];

// ---------------------------------------------------------------
// 난수 (같은 seed 면 같은 결과)
// ---------------------------------------------------------------
export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 정규분포에 가까운 난수 (평균 0, 표준편차 1) */
function gauss(rng: Rng): number {
  return (rng() + rng() + rng() + rng() - 2) * 1.7320508;
}

// ---------------------------------------------------------------
// 경주 시뮬레이션
// ---------------------------------------------------------------
export const DT = 0.05;
/** 응원 깃발은 출발선 앞 이 자리에 꽂혀 있고, 닿으면 빨라져요 */
export const FLAG_AT = 0.25;
/** 평균적으로 이 정도(초)면 한 바퀴를 돌아요 */
const BASE_SECONDS = 12;
const BASE_SPEED = 1 / BASE_SECONDS;
const WANDER_TAU = 1.4;
const WANDER_SIGMA = 0.26;

export type EventKind = "boost" | "puddle" | "banana" | "flag";

export const EVENT_INFO: Record<EventKind, { emoji: string; text: string; mult: number; sec: number }> = {
  boost: { emoji: "⚡", text: "부스터!", mult: 1.7, sec: 1.0 },
  puddle: { emoji: "💧", text: "물웅덩이!", mult: 0.5, sec: 1.4 },
  banana: { emoji: "🍌", text: "미끄러졌다!", mult: 0.1, sec: 0.7 },
  flag: { emoji: "🚩", text: "응원 깃발!", mult: 1.6, sec: 1.5 },
};

export interface TrackEvent {
  at: number;
  kind: EventKind;
  done: boolean;
}

export interface Runner {
  /** 0 ~ 1 (1 이 결승선) */
  p: number;
  /** 컨디션 때문에 실제로 붙는 속도 배율 */
  cond: number;
  wander: number;
  events: TrackEvent[];
  fx: EventKind | null;
  fxLeft: number;
  /** 응원 깃발: 아직 안 펄럭였으면 true, 효과가 남은 시간 (다른 이벤트와 겹쳐도 사라지지 않아요) */
  flag: boolean;
  flagLeft: number;
  /** 결승선에 들어온 시각 (아직이면 null) */
  finish: number | null;
}

export interface Sim {
  t: number;
  runners: Runner[];
  /** 들어온 순서 (runner 번호) */
  order: number[];
}

function rollEvents(rng: Rng): TrackEvent[] {
  const n = 2 + (rng() < 0.5 ? 1 : 0);
  const list: TrackEvent[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng();
    const kind: EventKind = r < 0.4 ? "boost" : r < 0.7 ? "puddle" : "banana";
    list.push({ at: 0.14 + rng() * 0.72, kind, done: false });
  }
  return list.sort((a, b) => a.at - b.at);
}

/** cheered: 응원 깃발을 받는 동물 번호 */
export function newSim(conds: number[], rng: Rng, cheered: number | null = null): Sim {
  return {
    t: 0,
    order: [],
    runners: conds.map((cond, i) => ({
      p: 0,
      cond,
      wander: gauss(rng) * 0.12,
      events: rollEvents(rng),
      fx: null,
      fxLeft: 0,
      flag: i === cheered,
      flagLeft: 0,
      finish: null,
    })),
  };
}

export interface Trigger {
  runner: number;
  kind: EventKind;
}

/** 한 칸(DT초) 진행. 이번 칸에서 밟은 이벤트들을 돌려줘요 */
export function stepSim(sim: Sim, rng: Rng): Trigger[] {
  const triggers: Trigger[] = [];
  const decay = Math.exp(-DT / WANDER_TAU);
  const kick = WANDER_SIGMA * Math.sqrt(WANDER_TAU * (1 - decay * decay) / 2);
  sim.t += DT;
  sim.runners.forEach((r, i) => {
    if (r.finish !== null) return;
    r.wander = r.wander * decay + gauss(rng) * kick;
    for (const e of r.events) {
      if (!e.done && r.p >= e.at) {
        e.done = true;
        r.fx = e.kind;
        r.fxLeft = EVENT_INFO[e.kind].sec;
        triggers.push({ runner: i, kind: e.kind });
      }
    }
    if (r.flag && r.p >= FLAG_AT) {
      r.flag = false;
      r.flagLeft = EVENT_INFO.flag.sec;
      triggers.push({ runner: i, kind: "flag" });
    }
    let m = r.cond * Math.min(1.5, Math.max(0.6, 1 + r.wander));
    if (r.fx) {
      m *= EVENT_INFO[r.fx].mult;
      r.fxLeft -= DT;
      if (r.fxLeft <= 0) r.fx = null;
    }
    if (r.flagLeft > 0) {
      m *= EVENT_INFO.flag.mult;
      r.flagLeft -= DT;
    }
    r.p += BASE_SPEED * m * DT;
    if (r.p >= 1) {
      // 이번 칸 안에서 실제로 넘은 시각을 계산해요
      const over = (r.p - 1) / (BASE_SPEED * m);
      r.finish = sim.t - over;
      r.p = 1;
      sim.order.push(i);
    }
  });
  // 같은 칸에 여러 마리가 들어오면 실제 도착 시각 순으로 정렬
  sim.order.sort((a, b) => (sim.runners[a].finish ?? 0) - (sim.runners[b].finish ?? 0));
  return triggers;
}

export const isDone = (sim: Sim) => sim.order.length >= sim.runners.length || sim.t > 60;

// ---------------------------------------------------------------
// 한 판 만들기: 동물 4마리 + 컨디션 + 배당
// ---------------------------------------------------------------
export interface Entry {
  animal: AnimalInfo;
  /** 화면에 보이는 컨디션 (CONDITIONS 번호) */
  shown: number;
  /** 실제로 적용되는 컨디션 (힌트가 가끔 틀려요) */
  real: number;
}

export interface Round {
  seed: number;
  entries: Entry[];
  /** 단승(1등) 배당 */
  win: number[];
  /** 연승(2등 안) 배당 */
  place: number[];
  /** 쌍승(1등, 2등 순서대로) 배당. exacta[1등][2등] */
  exacta: number[][];
}

export const RUNNERS = 4;
const PAYBACK = 0.92;
const SAMPLES = 1600;

function odds(p: number, min = 1.1, max = 60): number {
  const o = PAYBACK / Math.max(p, 0.001);
  return Math.round(Math.min(max, Math.max(min, o)) * 10) / 10;
}

export function makeRound(seed: number): Round {
  const rng = makeRng(seed);
  const pool = [...ANIMALS];
  const animals: AnimalInfo[] = [];
  while (animals.length < RUNNERS) animals.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);

  const entries: Entry[] = animals.map((animal) => {
    const r = rng();
    const shown = r < 0.12 ? 0 : r < 0.38 ? 1 : r < 0.68 ? 2 : r < 0.9 ? 3 : 4;
    // 힌트는 75% 정도만 맞아요. 가끔 한 단계 어긋나요
    const roll = rng();
    const real = roll < 0.75 ? shown : Math.min(4, Math.max(0, shown + (roll < 0.875 ? -1 : 1)));
    return { animal, shown, real };
  });

  // 화면에 보이는 컨디션 기준으로 여러 번 달려 보고 배당을 정해요
  const shownConds = entries.map((e) => CONDITIONS[e.shown].mult);
  const wins = new Array<number>(RUNNERS).fill(0);
  const places = new Array<number>(RUNNERS).fill(0);
  const pairs = Array.from({ length: RUNNERS }, () => new Array<number>(RUNNERS).fill(0));
  const trial = makeRng(seed ^ 0x9e3779b9);
  for (let n = 0; n < SAMPLES; n++) {
    const sim = newSim(shownConds, trial);
    while (!isDone(sim)) stepSim(sim, trial);
    const [a, b] = sim.order;
    wins[a]++;
    places[a]++;
    places[b]++;
    pairs[a][b]++;
  }
  return {
    seed,
    entries,
    win: wins.map((c) => odds(c / SAMPLES)),
    place: places.map((c) => odds(c / SAMPLES, 1.1, 20)),
    exacta: pairs.map((row, i) => row.map((c, j) => (i === j ? 0 : odds((c + 1) / (SAMPLES + 12), 1.5, 80)))),
  };
}

export const rollSeed = () => Math.floor(Math.random() * 2 ** 31);

// ---------------------------------------------------------------
// 베팅
// ---------------------------------------------------------------
export type BetType = "win" | "place" | "exacta";

export const BET_TYPES: { id: BetType; name: string; desc: string; picks: number }[] = [
  { id: "win", name: "단승", desc: "1등을 맞혀요", picks: 1 },
  { id: "place", name: "연승", desc: "2등 안에 들어와요", picks: 1 },
  { id: "exacta", name: "쌍승", desc: "1등, 2등을 순서대로", picks: 2 },
];

export function betOdds(round: Round, type: BetType, picks: number[]): number | null {
  const need = BET_TYPES.find((b) => b.id === type)!.picks;
  if (picks.length !== need) return null;
  if (type === "win") return round.win[picks[0]];
  if (type === "place") return round.place[picks[0]];
  return round.exacta[picks[0]][picks[1]];
}

export function betWon(type: BetType, picks: number[], order: number[]): boolean {
  if (type === "win") return order[0] === picks[0];
  if (type === "place") return order.slice(0, 2).includes(picks[0]);
  return order[0] === picks[0] && order[1] === picks[1];
}

export const payout = (amount: number, odds: number) => Math.floor(amount * odds);

// ---------------------------------------------------------------
// 트랙 모양 (가로로 긴 타원 = 직선 2개 + 반원 2개). 좌표는 0~100 안의 viewBox
// ---------------------------------------------------------------
export const TRACK = {
  w: 100,
  h: 62,
  cx: 50,
  cy: 31,
  /** 직선 구간 반 길이 */
  half: 21,
  /** 가장 안쪽 레인 반지름 */
  rIn: 7,
  laneW: 5.2,
};

/** 바깥 레인일수록 출발선을 이만큼(트랙 길이 단위) 앞에 둬요 */
export const START_STAGGER = 7;

export interface TrackPoint {
  x: number;
  y: number;
  /** 진행 방향 (도) */
  angle: number;
}

/**
 * 레인 lane(0 이 안쪽)에서 진행도 p(0~1)의 위치. 결승선은 아래쪽 직선 한가운데이고 시계 반대 방향으로 돌아요.
 * 아래 직선(→) → 오른쪽 반원 → 위 직선(←) → 왼쪽 반원 → 다시 출발선
 */
export function trackPoint(lane: number, p: number): TrackPoint {
  const { cx, cy, half, rIn, laneW } = TRACK;
  const r = rIn + lane * laneW;
  const straight = half * 2;
  const arc = Math.PI * r;
  const total = straight * 2 + arc * 2;
  // 아래 직선 한가운데에서 출발하되, 바깥 레인은 조금 앞에서 시작해요. 결승선은 모두 같은 자리예요
  const startAt = half + lane * START_STAGGER;
  let d = (((startAt + p * (total + half - startAt)) % total) + total) % total;
  if (d < straight) return { x: cx - half + d, y: cy + r, angle: 0 };
  d -= straight;
  if (d < arc) {
    const a = d / r; // 0 ~ π
    return { x: cx + half + Math.sin(a) * r, y: cy + Math.cos(a) * r, angle: (a * 180) / Math.PI * -1 };
  }
  d -= arc;
  if (d < straight) return { x: cx + half - d, y: cy - r, angle: 180 };
  d -= straight;
  const a = d / r;
  return { x: cx - half - Math.sin(a) * r, y: cy - Math.cos(a) * r, angle: 180 - (a * 180) / Math.PI };
}
