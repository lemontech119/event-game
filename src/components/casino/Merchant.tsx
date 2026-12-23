"use client";

import Image from "next/image";
import { useEffect } from "react";
import { ITEMS, ITEM_PRICE, REVIVE_GOLD, itemById } from "@/data/casino/items";
import { canBuy, type CasinoState } from "@/lib/casino";
import { cx } from "@/lib/engine";

export const MERCHANT_SRC = "/casino/items/merchant.png";

/** 아이템 상인의 가게: 아이템마다 재고가 하나뿐이에요 */
export function ShopModal({ state, onBuy, onClose }: { state: CasinoState; onBuy: (id: (typeof ITEMS)[number]["id"]) => void; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="아이템 상인">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🧪 수상한 상점</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {state.money.toLocaleString("ko-KR")}
            </span>
            <button type="button" onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full bg-white/15 text-lg font-bold active:scale-95">
              ✕
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-end gap-3">
          <div className="w-[26%] max-w-[8rem] shrink-0">
            <Image src={MERCHANT_SRC} alt="아이템 상인 라이언" width={362} height={480} sizes="128px" loading="eager" className="animate-float h-auto w-full" />
          </div>
          <p className="mb-4 flex-1 break-keep rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm font-bold leading-snug text-ink shadow-lg">
            쉿… 불법 아이템이에요 🤫
            <br />
            전부 1회용이고, 재고는 하나씩뿐!
          </p>
        </div>

        <ul className="mt-3 flex flex-col gap-2">
          {ITEMS.map((item) => {
            const status = state.items?.[item.id];
            const ok = canBuy(state, item.id);
            return (
              <li key={item.id} className={cx("flex items-center gap-3 rounded-2xl border-2 px-3 py-2", status === "owned" ? "border-gold bg-gold/15" : "border-white/15 bg-white/5", status === "used" && "opacity-50")}>
                <span className="relative size-14 shrink-0">
                  <Image src={item.src} alt="" fill sizes="56px" loading="eager" className="object-contain" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="break-keep text-xs leading-snug text-white/70">{item.desc}</p>
                  <p className="mt-0.5 text-[11px] font-bold text-[#d9c4ff]">⏱ {item.when}</p>
                </div>
                {status ? (
                  <span className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-extrabold">{status === "owned" ? "보유 중" : "품절"}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuy(item.id)}
                    disabled={!ok}
                    aria-label={`${item.name} 사기`}
                    className="shrink-0 rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold px-3 py-1.5 text-sm font-extrabold text-[#2a1636] shadow active:scale-95 disabled:opacity-40"
                  >
                    🪙 {ITEM_PRICE}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-center text-xs text-white/50">아이템을 사고도 금화가 1개는 남아야 해요</p>
      </div>
    </div>
  );
}

/** 금화를 전부 잃었을 때: 부활의 깃털을 쓸지 물어봐요 */
export function FeatherModal({ onUse, onGiveUp }: { onUse: () => void; onGiveUp: () => void }) {
  const item = itemById("feather");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="부활의 깃털">
      <div className="animate-pop w-full max-w-sm rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-6 text-center text-white shadow-2xl">
        <div className="animate-float relative mx-auto h-32 w-full">
          <Image src={item.src} alt="" fill sizes="128px" loading="eager" className="object-contain" />
        </div>
        <p className="font-hand mt-2 break-keep text-4xl font-bold text-gold">금화를 전부 잃었어요!</p>
        <p className="mt-2 break-keep text-sm text-white/80">
          부활의 깃털을 쓰면 <b className="text-gold">{REVIVE_GOLD}금화</b>로 다시 시작해요.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button type="button" onClick={onUse} autoFocus className="rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3 font-extrabold text-[#2a1636] shadow-lg active:scale-95">
            🪶 깃털 사용하기
          </button>
          <button type="button" onClick={onGiveUp} className="rounded-full bg-white/15 py-3 font-bold active:scale-95">
            사용하지 않고 끝내기
          </button>
        </div>
      </div>
    </div>
  );
}
