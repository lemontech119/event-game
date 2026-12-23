"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/engine";
import { BetAmount } from "./BetAmount";
import { ChestTable } from "./CasinoArt";
import { ItemPicker, useItemPicks, type ItemProps } from "./ItemPicker";

const CELLS = 9;
/** 폭탄 수 (천사의 축복을 쓰면 하나가 천사로 바뀌어요) */
const BOMBS = 4;
/** 천사를 찾을 때마다 두 배 */
const mult = (n: number) => 2 ** n;

const DEALER = { idle: "/casino/mines/dealer.png", cheer: "/casino/dealer/cheer.png", coins: "/casino/dealer/coins.png" } as const;
const DEALER_SIZE = { idle: [247, 360], cheer: [420, 390], coins: [304, 420] } as const;

type Phase = "bet" | "play" | "end";
type How = "bomb" | "cash" | "clear";

/** 폭탄 자리를 섞어요 (클릭 같은 이벤트 안에서만 불러요) */
function placeBombs(count: number): boolean[] {
  const idx = Array.from({ length: CELLS }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const bombs = Array<boolean>(CELLS).fill(false);
  idx.slice(0, count).forEach((i) => (bombs[i] = true));
  return bombs;
}

export function MinesGame({ money, onMoney, onClose, ...itemProps }: { money: number; onMoney: (n: number) => void; onClose: () => void } & ItemProps) {
  const picks = useItemPicks("mines", itemProps);
  /** 이번 판에 쓴 아이템 */
  const [used, setUsed] = useState({ angel: false, charm: false });
  const [phase, setPhase] = useState<Phase>("bet");
  const [wanted, setWanted] = useState(10);
  const [placed, setPlaced] = useState(0);
  const [bombs, setBombs] = useState<boolean[]>([]);
  const [opened, setOpened] = useState<boolean[]>(Array(CELLS).fill(false));
  const [hit, setHit] = useState<number | null>(null);
  const [how, setHow] = useState<How | null>(null);
  const [pay, setPay] = useState(0);

  const latest = useRef({ money, onMoney });
  useEffect(() => {
    latest.current = { money, onMoney };
  });

  const amount = Math.max(0, Math.min(wanted, money));
  const broke = money < 1;
  const found = opened.filter(Boolean).length;
  const blessed = phase === "bet" ? picks.active.includes("angel") : used.angel;
  const bombCount = blessed ? BOMBS - 1 : BOMBS;
  const safe = CELLS - bombCount;
  const charm = phase === "bet" ? picks.active.includes("charm") : used.charm;
  const bonus = charm ? 2 : 1;
  const nowPay = placed * mult(found) * bonus;

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "play") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, onClose]);

  const start = () => {
    if (phase !== "bet" || amount < 1) return;
    const spent = picks.consume();
    setUsed({ angel: spent.includes("angel"), charm: spent.includes("charm") });
    setBombs(placeBombs(spent.includes("angel") ? BOMBS - 1 : BOMBS));
    setOpened(Array(CELLS).fill(false));
    setHit(null);
    setHow(null);
    setPay(0);
    setPlaced(amount);
    // 걸어 둔 금화는 시작할 때 바로 빠져요
    latest.current.onMoney(money - amount);
    setPhase("play");
  };

  const finish = (result: How, payout: number) => {
    if (payout > 0) latest.current.onMoney(latest.current.money + payout);
    setPay(payout);
    setHow(result);
    setPhase("end");
  };

  const pick = (i: number) => {
    if (phase !== "play" || opened[i]) return;
    if (bombs[i]) {
      setHit(i);
      finish("bomb", 0);
      return;
    }
    const next = opened.map((o, k) => o || k === i);
    setOpened(next);
    if (next.filter(Boolean).length === safe) finish("clear", placed * mult(safe) * bonus);
  };

  const cashOut = () => {
    if (phase !== "play" || found < 1) return;
    finish("cash", nowPay);
  };

  const again = () => {
    setPhase("bet");
    setOpened(Array(CELLS).fill(false));
    setBombs([]);
    setHit(null);
    setHow(null);
  };

  const dealerMood = phase === "end" ? (how === "bomb" ? "coins" : "cheer") : "idle";
  const talk =
    phase === "bet"
      ? `상자 9개 중 폭탄이 ${bombCount}개!\n천사만 골라 보세요 😇💣`
      : phase === "play"
        ? found === 0
          ? "자, 하나 골라 보세요~ 😏"
          : `천사 ${found}명 발견! 😇\n지금 정산하면 ${nowPay} 금화!`
        : how === "bomb"
          ? "펑!! 제 폭탄을 밟으셨네요~ 😈"
          : how === "clear"
            ? "으윽… 천사를 전부 찾으시다니!! 😭"
            : "현명한 선택이네요… 😤";

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-xl sm:p-6">
        {/* 머리글 */}
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🧰 보물상자</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {money.toLocaleString("ko-KR")}
            </span>
            {phase !== "play" && (
              <button type="button" onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full bg-white/15 text-lg font-bold active:scale-95">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 딜러 + 말풍선 */}
        <div className="mt-3 flex items-end gap-3">
          <div className="w-[26%] shrink-0">
            <Image
              src={DEALER[dealerMood]}
              alt="딜러 라이언"
              width={DEALER_SIZE[dealerMood][0]}
              height={DEALER_SIZE[dealerMood][1]}
              sizes="140px"
              loading="eager"
              className={cx("h-auto w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.5)]", phase !== "play" && "animate-float")}
            />
          </div>
          <div key={talk} className="animate-pop mb-6 flex-1 whitespace-pre-line rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm font-bold leading-snug text-ink shadow-lg">
            {talk}
          </div>
        </div>
        <div className="hidden" aria-hidden="true">
          {["/casino/dealer/cheer.png", "/casino/dealer/coins.png", "/casino/mines/angel.png", "/casino/mines/bomb.png"].map((src) => (
            <Image key={src} src={src} alt="" width={300} height={300} sizes="140px" loading="eager" />
          ))}
        </div>

        {/* 배당 사다리 */}
        <ol className="mt-3 flex items-center justify-center gap-1.5 text-xs font-extrabold sm:text-sm" aria-label="배당">
          {Array.from({ length: safe }, (_, i) => i + 1).map((n) => (
            <li
              key={n}
              className={cx(
                "rounded-full px-2.5 py-1 tabular-nums",
                phase !== "bet" && n <= found ? "bg-gold text-[#2a1636]" : phase !== "bet" && n === found + 1 && phase === "play" ? "bg-white/25 text-white ring-2 ring-gold" : "bg-black/35 text-white/60",
              )}
            >
              ×{mult(n)}
            </li>
          ))}
        </ol>

        {/* 상자 3×3 */}
        <div className="mx-auto mt-3 grid w-full max-w-[18.5rem] grid-cols-3 gap-2 sm:max-w-sm sm:gap-3">
          {Array.from({ length: CELLS }, (_, i) => {
            const isOpen = opened[i];
            const isBomb = bombs[i];
            const revealed = phase === "end" && !isOpen;
            return (
              <button
                key={i}
                type="button"
                disabled={phase !== "play" || isOpen}
                onClick={() => pick(i)}
                aria-label={isOpen ? "천사" : revealed ? (isBomb ? "폭탄" : "천사") : `상자 ${i + 1}`}
                className={cx(
                  "relative aspect-square overflow-hidden rounded-2xl border-2 p-1.5 transition-transform",
                  isOpen
                    ? "animate-pop border-gold bg-gradient-to-b from-[#fff3c4] to-[#ffd98a]"
                    : hit === i
                      ? "animate-shake border-cherry bg-gradient-to-b from-[#ffb4a8] to-[#e0614f]"
                      : revealed
                        ? "border-white/15 bg-black/40"
                        : "border-gold/60 bg-gradient-to-b from-[#3a2352] to-[#241338] active:scale-95",
                  phase === "play" && !isOpen && "hover:border-gold",
                )}
              >
                {isOpen || (revealed && !isBomb) ? (
                  <Image src="/casino/mines/angel.png" alt="" width={273} height={360} sizes="120px" className={cx("mx-auto h-full w-auto object-contain", revealed && "opacity-45")} />
                ) : hit === i || (revealed && isBomb) ? (
                  <Image src="/casino/mines/bomb.png" alt="" width={244} height={360} sizes="120px" className={cx("mx-auto h-full w-auto object-contain", revealed && "opacity-60")} />
                ) : (
                  <ChestTable />
                )}
              </button>
            );
          })}
        </div>

        {/* 베팅 */}
        {phase === "bet" && (
          <div className="mt-4 flex flex-col gap-4">
            <div className="rounded-2xl bg-black/30 px-3 py-3 text-center text-sm text-white/80">
              <p>
                😇 천사를 찾을 때마다 <b className="text-gold">2배</b>! 💣 폭탄을 열면 건 금화가 사라져요
              </p>
              <p className="mt-1">언제든 &quot;지금 정산&quot;으로 챙길 수 있어요 · 천사는 {safe}명, 폭탄은 {bombCount}개</p>
            </div>
            <ItemPicker {...picks} />
            {broke ? (
              <p className="rounded-2xl bg-white/10 px-3 py-4 text-center text-sm font-bold">금화가 하나도 없어요…</p>
            ) : (
              <>
                <BetAmount money={money} wanted={wanted} onChange={setWanted} hint={<span className="text-white/50"> → 천사 1명 = {amount * 2 * bonus}</span>} />
                <button
                  type="button"
                  onClick={start}
                  disabled={amount < 1}
                  className="rounded-full bg-gradient-to-b from-gold to-[#d9a428] py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
                >
                  🧰 {amount} 금화 걸고 시작!
                </button>
              </>
            )}
          </div>
        )}

        {/* 진행 중 */}
        {phase === "play" && (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-center text-sm font-bold text-white/70">
              건 금화 <span className="font-hand text-2xl text-gold">{placed}</span> · 남은 상자 {CELLS - found}개 중 폭탄 {bombCount}개
            </p>
            <button
              type="button"
              onClick={cashOut}
              disabled={found < 1}
              className="rounded-full bg-gradient-to-b from-gold to-[#d9a428] py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:from-white/15 disabled:to-white/15 disabled:text-white/40"
            >
              {found < 1 ? "천사를 먼저 찾아 보세요" : `💰 지금 정산하기 (+${nowPay - placed})`}
            </button>
          </div>
        )}

        {/* 결과 */}
        {phase === "end" && how && (
          <div className="mt-4 flex flex-col gap-3">
            <div className={cx("rounded-2xl border-2 px-4 py-4", how === "bomb" ? "border-white/20 bg-black/30" : "border-gold bg-gold/20")}>
              <p className={cx("font-hand text-center text-4xl font-bold", how === "bomb" ? "text-white/80" : "text-gold")}>
                {how === "bomb" ? "💥 펑!" : how === "clear" ? "🎉 천사 전부 발견!" : "💰 정산 완료!"}
              </p>
              <p className={cx("animate-pop font-hand mt-1 text-center text-6xl font-bold", how === "bomb" ? "text-cherry" : "text-gold")}>
                {how === "bomb" ? `-${placed}` : `+${pay - placed}`}
                <span className="ml-1 text-2xl">골드</span>
              </p>
              <dl className="mx-auto mt-3 grid max-w-xs grid-cols-2 gap-x-4 gap-y-1 text-sm text-white/80">
                <dt>찾은 천사</dt>
                <dd className="text-right font-bold tabular-nums">{found}명</dd>
                <dt>건 금화</dt>
                <dd className="text-right font-bold tabular-nums">{placed}</dd>
                <dt>받은 금화</dt>
                <dd className="text-right font-bold tabular-nums">{pay}</dd>
                <dt className="border-t border-white/20 pt-1">남은 금화</dt>
                <dd className="border-t border-white/20 pt-1 text-right font-bold tabular-nums text-gold">{money}</dd>
              </dl>
              {used.charm && pay > 0 && <p className="mt-2 text-center text-sm font-bold text-[#d9c4ff]">✨ 두 배 부적으로 금화를 두 배 받았어요!</p>}
            </div>
            <button type="button" onClick={again} className="rounded-full bg-gradient-to-b from-gold to-[#d9a428] py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95">
              한 판 더!
            </button>
            <button type="button" onClick={onClose} className="rounded-full bg-white/15 py-3 font-bold active:scale-95">
              카지노로 돌아가기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
