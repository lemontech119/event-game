"use client";

import Image from "next/image";
import { useState } from "react";
import { GAME_ITEMS, itemById, type ItemId } from "@/data/casino/items";
import type { SpotId } from "@/data/casino/map";
import { cx } from "@/lib/engine";

/** 게임에 넘겨 주는 아이템 정보: 가진 아이템과, 하나를 써 버리는 함수 */
export interface ItemProps {
  items: ItemId[];
  onUseItem: (id: ItemId) => void;
}

/** 시작 전에 켜 둔 아이템. 실제로 써지는 건 게임을 시작할 때예요 */
export function useItemPicks(game: SpotId, { items, onUseItem }: ItemProps) {
  const [picked, setPicked] = useState<ItemId[]>([]);
  const owned = GAME_ITEMS[game].filter((id) => items.includes(id));
  const active = owned.filter((id) => picked.includes(id));

  const toggle = (id: ItemId) => setPicked((cur) => (cur.includes(id) ? cur.filter((p) => p !== id) : [...cur, id]));
  /** 게임 시작: 켜 둔 아이템을 써 버리고 목록을 돌려줘요 */
  const consume = () => {
    active.forEach(onUseItem);
    setPicked([]);
    return active;
  };
  return { owned, active, toggle, consume };
}

export function ItemPicker({ owned, active, toggle }: { owned: ItemId[]; active: ItemId[]; toggle: (id: ItemId) => void }) {
  if (owned.length === 0) return null;
  return (
    <div className="rounded-2xl border-2 border-dashed border-[#b98cff]/70 bg-[#3a2066]/50 p-2">
      <p className="mb-1.5 text-center text-xs font-bold text-[#d9c4ff]">🎒 이번 판에 쓸 아이템 (1회용)</p>
      <div className="flex flex-col gap-1.5">
        {owned.map((id) => {
          const item = itemById(id);
          const on = active.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(id)}
              className={cx(
                "flex items-center gap-2 rounded-xl border-2 px-2 py-1.5 text-left active:scale-[0.98]",
                on ? "border-gold bg-gold/20" : "border-white/20 bg-black/30",
              )}
            >
              <span className="relative size-10 shrink-0">
                <Image src={item.src} alt="" fill sizes="40px" className="object-contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{item.name}</span>
                <span className="block break-keep text-[11px] leading-tight text-white/60">{item.desc}</span>
              </span>
              <span className={cx("shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold", on ? "bg-gold text-[#2a1636]" : "bg-white/15")}>{on ? "✓ 사용" : "쓰기"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
