export type SpotId = "card" | "dice" | "slot" | "race" | "mines";
export type Place = SpotId | "entrance";

export interface Point {
  x: number;
  y: number;
}

export interface SpotInfo {
  id: SpotId;
  name: string;
  emoji: string;
  /** 한 줄 소개 (게임 열기 전에 보여 줘요) */
  desc: string;
}

export const SPOTS: SpotInfo[] = [
  { id: "slot", name: "슬롯머신", emoji: "🎰", desc: "레버를 당기면 인생 역전?" },
  { id: "card", name: "카드 모양 맞추기", emoji: "🃏", desc: "다음 카드의 모양을 맞혀 봐!" },
  { id: "dice", name: "주사위", emoji: "🎲", desc: "딜러보다 높게 굴리면 두 배!" },
  { id: "race", name: "동물 경주", emoji: "🏇", desc: "1등으로 들어올 동물에게 걸어!" },
  { id: "mines", name: "보물상자", emoji: "🧰", desc: "천사만 골라! 폭탄 4개 조심!" },
];

export function spotById(id: SpotId): SpotInfo {
  return SPOTS.find((s) => s.id === id)!;
}

/**
 * 맵 배치. 좌표는 모두 맵 크기 기준 % (왼쪽 위 0,0).
 * 공주는 통로(중앙 세로 통로 + 가로 통로) 위로만 걸어 다녀요.
 */
export interface MapLayout {
  /** 가로 / 세로 */
  ratio: number;
  /** 중앙 세로 통로 x */
  aisleX: number;
  /** 가로 통로: 테이블 줄마다 하나씩 (위에서부터) */
  cross: { y: number; from: number; to: number }[];
  /** 공주가 처음 서 있는 입구 */
  entrance: Point;
  /** 테이블 위치와 공주가 서는 곳(발 위치, 테이블 옆 통로 위) */
  spots: Record<SpotId, { x: number; y: number; stand: Point }>;
  /** 테이블 버튼 폭 (맵 가로 %) */
  tableW: number;
  /** 공주 폭 (맵 가로 %) */
  princessW: number;
  /** 간판 높이 (맵 세로 %), 글자 크기, 전구 수 */
  sign: { h: number; font: string; bulbs: number };
  /** 입구 문 폭, 벨벳 로프 폭 (맵 가로 %) */
  door: { w: number; rope: number };
  dealer: { left: number; top: number; w: number; bubble: "below" | "right" };
  /** 아이템 상인: 딜러 라이언의 반대쪽 (오른쪽에서 잰 위치) */
  merchant: { right: number; top: number; w: number };
  chips: { x: number; y: number; w: number; color: string; rotate: number }[];
}

/** 휴대폰 (세로로 긴 맵) */
const PORTRAIT: MapLayout = {
  ratio: 3 / 4,
  aisleX: 50,
  cross: [
    { y: 34, from: 4, to: 96 },
    { y: 58, from: 4, to: 96 },
    { y: 82, from: 4, to: 96 },
  ],
  entrance: { x: 50, y: 93 },
  spots: {
    slot: { x: 50, y: 22, stand: { x: 66, y: 34 } },
    card: { x: 20, y: 46, stand: { x: 37, y: 58 } },
    dice: { x: 80, y: 46, stand: { x: 63, y: 58 } },
    race: { x: 20, y: 70, stand: { x: 37, y: 82 } },
    mines: { x: 80, y: 70, stand: { x: 63, y: 82 } },
  },
  tableW: 30,
  princessW: 13,
  sign: { h: 13, font: "2rem", bulbs: 14 },
  door: { w: 30, rope: 16 },
  dealer: { left: 4, top: 14.5, w: 14, bubble: "below" },
  merchant: { right: 4, top: 14, w: 13 },
  chips: [
    { x: 5, y: 89, w: 6, color: "#1f8a4c", rotate: -12 },
    { x: 88, y: 89, w: 6, color: "#1b1b1b", rotate: 0 },
  ],
};

/** 넓은 화면 (가로로 넓은 맵) */
const LANDSCAPE: MapLayout = {
  ratio: 4 / 3,
  aisleX: 50,
  cross: [
    { y: 43, from: 3, to: 97 },
    { y: 79, from: 3, to: 97 },
  ],
  entrance: { x: 50, y: 93 },
  spots: {
    card: { x: 17, y: 26, stand: { x: 30, y: 43 } },
    slot: { x: 50, y: 25, stand: { x: 60, y: 43 } },
    dice: { x: 83, y: 26, stand: { x: 70, y: 43 } },
    race: { x: 27, y: 62, stand: { x: 40, y: 79 } },
    mines: { x: 73, y: 62, stand: { x: 60, y: 79 } },
  },
  tableW: 20,
  princessW: 7,
  sign: { h: 12, font: "2.8rem", bulbs: 24 },
  door: { w: 16, rope: 9 },
  dealer: { left: 4, top: 81, w: 8, bubble: "right" },
  merchant: { right: 4, top: 80.5, w: 7 },
  chips: [
    { x: 3, y: 15, w: 3.5, color: "#c0392b", rotate: 12 },
    { x: 6, y: 18, w: 3, color: "#1d4f91", rotate: 0 },
    { x: 93.5, y: 15, w: 3.5, color: "#1f8a4c", rotate: -12 },
    { x: 91, y: 19, w: 3, color: "#1b1b1b", rotate: 0 },
  ],
};

export const LAYOUTS = { portrait: PORTRAIT, landscape: LANDSCAPE };

/** 공주가 서는 위치 (%) */
export function standPos(L: MapLayout, place: Place): Point {
  return place === "entrance" ? L.entrance : L.spots[place].stand;
}

// ---------------------------------------------------------------
// 통로 위 이동
// ---------------------------------------------------------------
const EPS = 0.01;
/** 가로 통로 끝에서 이만큼(%)은 안 들어가요 */
const RAIL_MARGIN = 3;

/** 가로 % 와 세로 % 를 같은 화면 거리로 맞춘 거리 */
export function dist(L: MapLayout, a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, (a.y - b.y) / L.ratio);
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/** 클릭한 곳에서 가장 가까운 통로 위 지점 */
export function snapToRail(L: MapLayout, p: Point): Point {
  const top = L.cross[0].y;
  const candidates: Point[] = [
    { x: L.aisleX, y: clamp(p.y, top, L.entrance.y) },
    ...L.cross.map((c) => ({ x: clamp(p.x, c.from + RAIL_MARGIN, c.to - RAIL_MARGIN), y: c.y })),
  ];
  return candidates.reduce((best, c) => (dist(L, c, p) < dist(L, best, p) ? c : best));
}

/** 통로를 따라 걷는 경로: 지금 줄의 가로 통로 → 중앙 통로 → 목적지 줄의 가로 통로 */
export function walkPath(L: MapLayout, from: Point, to: Point): Point[] {
  if (Math.abs(from.y - to.y) < EPS) return [to];
  if (Math.abs(from.x - L.aisleX) < EPS && Math.abs(to.x - L.aisleX) < EPS) return [to];
  const path = [{ x: L.aisleX, y: from.y }, { x: L.aisleX, y: to.y }, to];
  return path.filter((p, i) => {
    const prev = i === 0 ? from : path[i - 1];
    return Math.abs(p.x - prev.x) > EPS || Math.abs(p.y - prev.y) > EPS;
  });
}

export type Dir = "up" | "down" | "left" | "right";

/**
 * 방향키로 한 걸음. step 은 가로 % 기준 이동 거리.
 * 가로 통로에서 위/아래를 누르면 중앙 통로 쪽으로, 세로 통로에서 좌/우를 누르면 가까운 가로 통로 쪽으로 먼저 가요.
 */
export function stepOnRail(L: MapLayout, p: Point, dir: Dir, step: number): { pos: Point; facing: Dir } {
  const vStep = step * L.ratio;
  const top = L.cross[0].y;
  if (dir === "up" || dir === "down") {
    if (Math.abs(p.x - L.aisleX) > EPS) {
      const toward = p.x < L.aisleX ? "right" : "left";
      const x = toward === "right" ? Math.min(L.aisleX, p.x + step) : Math.max(L.aisleX, p.x - step);
      return { pos: { x, y: p.y }, facing: toward };
    }
    const y = clamp(p.y + (dir === "up" ? -vStep : vStep), top, L.entrance.y);
    return { pos: { x: L.aisleX, y }, facing: dir === "up" ? "up" : "down" };
  }
  const row = L.cross.find((c) => Math.abs(c.y - p.y) < EPS);
  if (!row) {
    const target = L.cross.reduce((best, c) => (Math.abs(c.y - p.y) < Math.abs(best.y - p.y) ? c : best));
    const goingUp = target.y < p.y;
    const y = goingUp ? Math.max(target.y, p.y - vStep) : Math.min(target.y, p.y + vStep);
    return { pos: { x: p.x, y }, facing: goingUp ? "up" : "down" };
  }
  const x = clamp(p.x + (dir === "left" ? -step : step), row.from + RAIL_MARGIN, row.to - RAIL_MARGIN);
  return { pos: { x, y: row.y }, facing: dir };
}

/** 이 지점 근처(테이블 옆 / 입구)에 서 있으면 그 장소 */
export function placeAt(L: MapLayout, p: Point, radius = 2.5): Place | null {
  for (const s of SPOTS) if (dist(L, p, L.spots[s.id].stand) < radius) return s.id;
  if (dist(L, p, L.entrance) < radius) return "entrance";
  return null;
}
