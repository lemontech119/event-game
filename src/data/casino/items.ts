import type { SpotId } from "./map";

export type ItemId = "angel" | "fruit" | "flag" | "charm" | "feather" | "dice";

/** 모든 아이템의 가격 */
export const ITEM_PRICE = 30;
/** 부활의 깃털로 다시 시작하는 금화 */
export const REVIVE_GOLD = 30;

export interface ItemInfo {
  id: ItemId;
  name: string;
  desc: string;
  /** 언제 쓰는지 (상점에 보여 줘요) */
  when: string;
  src: string;
  w: number;
  h: number;
}

export const ITEMS: ItemInfo[] = [
  { id: "angel", name: "천사의 축복", desc: "보물상자의 폭탄 하나가 천사로 바뀌어요", when: "게임 시작 전", src: "/casino/items/angel.png", w: 320, h: 215 },
  { id: "fruit", name: "과일 제거권", desc: "슬롯머신에서 과일(체리) 그림을 없애요", when: "게임 시작 전", src: "/casino/items/fruit.png", w: 320, h: 210 },
  { id: "flag", name: "응원 깃발", desc: "동물 경주에서 내가 건 동물이 한 번 빨라져요", when: "게임 시작 전", src: "/casino/items/flag.png", w: 320, h: 313 },
  { id: "charm", name: "금화 두 배 부적", desc: "다음 게임에서 이기면 받는 금화가 두 배", when: "게임 시작 전", src: "/casino/items/charm.png", w: 311, h: 320 },
  { id: "feather", name: "부활의 깃털", desc: `금화를 전부 잃으면 ${REVIVE_GOLD}금화로 다시 시작해요`, when: "금화를 다 잃었을 때", src: "/casino/items/feather.png", w: 232, h: 320 },
  { id: "dice", name: "행운의 주사위", desc: "주사위 게임에서 내 주사위를 전부 다시 굴려요", when: "이기지 못했을 때", src: "/casino/items/dice.png", w: 320, h: 281 },
];

export const itemById = (id: ItemId) => ITEMS.find((i) => i.id === id)!;

/** 게임 시작 전에 켤 수 있는 아이템 */
export const GAME_ITEMS: Record<SpotId, ItemId[]> = {
  mines: ["angel", "charm"],
  slot: ["fruit", "charm"],
  race: ["flag", "charm"],
  card: ["charm"],
  dice: ["charm"],
};
