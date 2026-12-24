import { ITEM_PRICE, REVIVE_GOLD, type ItemId } from "@/data/casino/items";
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
  /** 뻗은 라이언을 밟아서 금화를 더 챙겼는지 (한 판에 한 번) */
  stomped?: boolean;
  /** 이 판에서 미니게임에 한 번이라도 배팅했는지 */
  played?: boolean;
  /** 상인에게 산 아이템 (없으면 아직 재고가 있어요) */
  items?: Partial<Record<ItemId, "owned" | "used">>;
  /** 카지노 맵 첫 입장 안내를 봤는지 (한 판에 한 번) */
  guideSeen?: boolean;
}

/** 딜러 라이언을 때리면 얻는 금화 */
export const PUNCH_GOLD = 30;
/** 뻗은 딜러 라이언을 밟으면 얻는 금화 */
export const STOMP_GOLD = 10;

export const INITIAL: CasinoState = { version: 1, phase: "title", money: START_MONEY, place: "entrance" };

export function newGame(): CasinoState {
  return { ...INITIAL, phase: "story" };
}

// ---------------------------------------------------------------
// 아이템: 한 판에 하나씩만 팔고, 한 번 쓰면 끝
// ---------------------------------------------------------------
export const ownedItems = (s: CasinoState) => (Object.keys(s.items ?? {}) as ItemId[]).filter((id) => s.items?.[id] === "owned");

/** 사고 나서도 금화가 1개는 남아야 해요 (0개가 되면 게임이 끝나니까요) */
export const canBuy = (s: CasinoState, id: ItemId) => !s.items?.[id] && s.money > ITEM_PRICE;

export function buyItem(s: CasinoState, id: ItemId): CasinoState {
  return canBuy(s, id) ? { ...s, money: s.money - ITEM_PRICE, items: { ...s.items, [id]: "owned" } } : s;
}

export function spendItem(s: CasinoState, id: ItemId): CasinoState {
  return s.items?.[id] === "owned" ? { ...s, items: { ...s.items, [id]: "used" } } : s;
}

export function revive(s: CasinoState): CasinoState {
  return s.items?.feather === "owned" ? spendItem({ ...s, money: REVIVE_GOLD }, "feather") : s;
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
/** 지금 저장된 값을 바탕으로 고쳐요. 한 번에 여러 번 바꿔도 서로 덮어쓰지 않아요 */
export function updateState(change: (s: CasinoState) => CasinoState): void {
  writeState(change(parseState(getSnapshot() || mem)));
}
