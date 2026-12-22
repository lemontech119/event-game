import { SPOTS, type Place } from "@/data/casino/map";

/** 공주가 들고 온 조그마한 돈 */
export const START_MONEY = 100;
const STORAGE_KEY = "casino-game-v2";

export interface CasinoState {
  version: 1;
  phase: "title" | "story" | "map";
  money: number;
  /** 공주가 지금 서 있는 곳 */
  place: Place;
  /** 딜러 라이언을 때려서 뻗었는지 (한 판에 한 번) */
  punched?: boolean;
}

/** 딜러 라이언을 때리면 얻는 금화 */
export const PUNCH_GOLD = 30;

export const INITIAL: CasinoState = { version: 1, phase: "title", money: START_MONEY, place: "entrance" };

export function newGame(): CasinoState {
  return { ...INITIAL, phase: "story" };
}

export const formatMoney = (n: number) => `${n.toLocaleString("ko-KR")} 골드`;

// ---------------------------------------------------------------
// 저장 (localStorage) — useSyncExternalStore 용
// ---------------------------------------------------------------
export const SSR = "__ssr__";

const PLACES = new Set<string>(["entrance", ...SPOTS.map((s) => s.id)]);

export function parseState(raw: string): CasinoState {
  try {
    const o = JSON.parse(raw) as CasinoState;
    // 룰렛이 주사위로 바뀌기 전에 저장된 판
    if ((o?.place as string) === "roulette") o.place = "dice";
    if ((o?.place as string) === "fight") o.place = "mines";
    const valid =
      o?.version === 1 &&
      ["title", "story", "map"].includes(o.phase) &&
      Number.isFinite(o.money) &&
      PLACES.has(o.place);
    return valid ? o : INITIAL;
  } catch {
    return INITIAL;
  }
}

let mem = "";
const listeners = new Set<() => void>();

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const h = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", h);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", h);
  };
}
export function getSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return mem;
  }
}
export function getServerSnapshot(): string {
  return SSR;
}
export function writeState(s: CasinoState): void {
  mem = JSON.stringify(s);
  try {
    window.localStorage.setItem(STORAGE_KEY, mem);
  } catch {
    /* 저장 불가 환경에서는 메모리로만 */
  }
  listeners.forEach((l) => l());
}
