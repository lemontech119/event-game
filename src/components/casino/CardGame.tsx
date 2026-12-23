"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/engine";
import { BetAmount } from "./BetAmount";
import { ItemPicker, useItemPicks, type ItemProps } from "./ItemPicker";

const SUITS = [
  { symbol: "♠", name: "스페이드", color: "#1b1b1b" },
  { symbol: "♥", name: "하트", color: "#d6203f" },
  { symbol: "♦", name: "다이아", color: "#d6203f" },
  { symbol: "♣", name: "클로버", color: "#1b1b1b" },
];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const DEALER_PIC = { idle: "/casino/card/dealer.png", cheer: "/casino/dealer/cheer.png", coins: "/casino/dealer/coins.png" } as const;
const DEALER_SIZE = { idle: [420, 546], cheer: [420, 390], coins: [304, 420] } as const;
const MULTIPLIER = 3;

interface Card {
  suit: number;
  rank: number;
}

interface Placed {
  suit: number;
  amount: number;
  card: Card;
  /** 금화 두 배 부적을 썼는지 */
  charm: boolean;
}

interface Outcome {
  won: boolean;
  pay: number;
}

type Phase = "bet" | "deal" | "result";

/** 카드를 여는 연출: [시작 시각(ms), 카드 각도, 딜러 대사] — 조금씩 열면서 일부러 뜸을 들여요 */
const REVEAL: { at: number; angle: number; talk: string }[] = [
  { at: 0, angle: 0, talk: "자, 한 장 내밀었어요…" },
  { at: 1100, angle: 30, talk: "슬쩍 볼까요…? 😏" },
  { at: 2600, angle: 70, talk: "어어, 이거 보여요?\n두근두근… 🥶" },
  { at: 4100, angle: 180, talk: "자, 오픈!!" },
];
const RESULT_AT = 5300;

export function CardGame({ money, onMoney, onClose, ...itemProps }: { money: number; onMoney: (n: number) => void; onClose: () => void } & ItemProps) {
  const picks = useItemPicks("card", itemProps);
  const [phase, setPhase] = useState<Phase>("bet");
  const [suit, setSuit] = useState<number | null>(null);
  const [wanted, setWanted] = useState(10);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [step, setStep] = useState(-1);
  const [dealt, setDealt] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const round = useRef<Placed | null>(null);
  const latest = useRef({ money, onMoney });
  useEffect(() => {
    latest.current = { money, onMoney };
  });

  const amount = Math.max(0, Math.min(wanted, money));
  const broke = money < 1;
  const canStart = phase === "bet" && suit !== null && amount >= 1;

  const start = () => {
    if (!canStart || suit === null) return;
    const charm = picks.consume().includes("charm");
    const p: Placed = { suit, amount, charm, card: { suit: Math.floor(Math.random() * 4), rank: Math.floor(Math.random() * 13) } };
    round.current = p;
    setPlaced(p);
    // 걸어 둔 금화는 카드를 내밀 때 바로 빠져요
    latest.current.onMoney(money - amount);
    setStep(0);
    setDealt(false);
    setOutcome(null);
    setPhase("deal");
  };

  // 카드를 내밀고, 조금씩 열고, 결과를 알려 줘요
  useEffect(() => {
    if (phase !== "deal") return;
    const ids: ReturnType<typeof setTimeout>[] = [];
    ids.push(setTimeout(() => setDealt(true), 60));
    REVEAL.forEach((r, i) => ids.push(setTimeout(() => setStep(i), r.at)));
    ids.push(
      setTimeout(() => {
        const p = round.current;
        if (!p) return;
        const won = p.card.suit === p.suit;
        const pay = won ? p.amount * MULTIPLIER * (p.charm ? 2 : 1) : 0;
        if (pay > 0) latest.current.onMoney(latest.current.money + pay);
        setOutcome({ won, pay });
        setPhase("result");
      }, RESULT_AT),
    );
    return () => ids.forEach(clearTimeout);
  }, [phase]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "deal") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, onClose]);

  const again = () => {
    setSuit(null);
    setPlaced(null);
    setStep(-1);
    setDealt(false);
    setOutcome(null);
    setPhase("bet");
  };

  const cur = step >= 0 ? REVEAL[step] : null;
  const angle = phase === "result" ? 180 : (cur?.angle ?? 0);
  const talk =
    phase === "bet"
      ? "어떤 모양인지 맞혀 보세요!\n맞히면 3배! 🃏"
      : phase === "result"
        ? outcome?.won
          ? "으윽… 맞히셨네요!! 😭"
          : `후후, 아쉽네요~ 정답은 ${SUITS[placed?.card.suit ?? 0].symbol} ${SUITS[placed?.card.suit ?? 0].name}! 😈`
        : (cur?.talk ?? "");
  // 손님이 이기면 축하해 주고, 딜러가 이기면 금화를 쓸어 가요
  const dealerMood = phase === "result" && outcome ? (outcome.won ? "cheer" : "coins") : "idle";
  const dealerPic = DEALER_PIC[dealerMood];
  const dealerSize = DEALER_SIZE[dealerMood];
  // 열수록 심장이 뛰는 느낌의 붉은 테두리
  const tension = phase === "deal" ? Math.max(0, step - 1) : 0;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-3xl sm:p-6">
        {/* 머리글 */}
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🃏 카드 모양 맞추기</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {money.toLocaleString("ko-KR")}
            </span>
            {phase !== "deal" && (
              <button type="button" onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full bg-white/15 text-lg font-bold active:scale-95">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 테이블 */}
        <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-2xl ring-2 ring-gold/60">
          <Image src="/casino/card/table.jpg" alt="" fill sizes="(min-width: 640px) 768px, 448px" loading="eager" className="object-cover" />

          <div className="hidden" aria-hidden="true">
            {[DEALER_PIC.cheer, DEALER_PIC.coins].map((src) => (
              <Image key={src} src={src} alt="" width={420} height={420} sizes="200px" loading="eager" />
            ))}
          </div>

          {/* 딜러 */}
          <div className="absolute left-1/2 top-[3%] w-[24%] -translate-x-1/2">
            <div className={cx(phase === "deal" && step >= 1 ? "" : "animate-float")}>
              <Image src={dealerPic} alt="딜러 라이언" width={dealerSize[0]} height={dealerSize[1]} sizes="200px" loading="eager" className="h-auto w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.5)]" />
            </div>
          </div>

          {/* 딜러 말풍선 */}
          <div
            key={talk}
            className="animate-pop absolute left-[64%] top-[6%] max-w-[34%] whitespace-pre-line rounded-2xl rounded-bl-sm bg-white px-2.5 py-1.5 text-[11px] font-bold leading-snug text-ink shadow-lg sm:text-sm"
          >
            {talk}
          </div>

          {/* 내민 카드 */}
          {phase !== "bet" && placed && (
            <div
              className="absolute left-1/2 w-[13%] -translate-x-1/2 transition-[top] duration-700 ease-out"
              style={{ top: dealt ? "58%" : "26%", perspective: "700px" }}
            >
              <div key={phase === "deal" ? step : "end"} className={cx(phase === "deal" && step >= 1 && step < REVEAL.length - 1 && "animate-shake")}>
                <div
                  className="relative aspect-[5/7] w-full"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${angle}deg) rotateZ(${angle === 0 ? 0 : -3}deg)`,
                    transition: `transform ${angle === 180 ? 700 : 900}ms cubic-bezier(0.3, 0.1, 0.2, 1)`,
                  }}
                >
                  <CardBack glow={step >= 1} />
                  <CardFace card={placed.card} />
                </div>
              </div>
            </div>
          )}

          {/* 두근두근 붉은 테두리 */}
          {tension > 0 && (
            <div
              className="animate-pulse pointer-events-none absolute inset-0"
              style={{ boxShadow: `inset 0 0 ${30 + tension * 25}px ${tension * 4}px rgba(214,32,63,${0.15 + tension * 0.12})` }}
            />
          )}
        </div>

        {/* 베팅 */}
        {phase === "bet" && (
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <p className="mb-2 text-center text-sm font-bold text-white/70">딜러가 내민 카드는 어떤 모양일까요?</p>
              <div className="grid grid-cols-4 gap-2">
                {SUITS.map((s, i) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setSuit(i)}
                    className={cx(
                      "flex flex-col items-center rounded-2xl border-2 bg-white py-2 active:scale-95",
                      suit === i ? "border-gold shadow-[0_0_16px_rgba(255,214,102,0.9)] ring-4 ring-gold/60" : "border-transparent opacity-90",
                    )}
                  >
                    <span className="text-5xl leading-none sm:text-6xl" style={{ color: s.color }}>
                      {s.symbol}
                    </span>
                    <span className="mt-1 text-xs font-bold text-ink">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {broke ? (
              <p className="rounded-2xl bg-white/10 px-3 py-4 text-center text-sm font-bold">금화가 하나도 없어요…</p>
            ) : (
              <>
                <ItemPicker {...picks} />
                <BetAmount
                  money={money}
                  wanted={wanted}
                  onChange={setWanted}
                  hint={<span className="text-white/50"> → 맞히면 {amount * MULTIPLIER * (picks.active.includes("charm") ? 2 : 1)}</span>}
                />
                <button
                  type="button"
                  onClick={start}
                  disabled={!canStart}
                  className="w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
                >
                  {suit === null ? "모양을 골라 주세요" : `${SUITS[suit].symbol} ${amount} 금화 걸고 카드 받기!`}
                </button>
              </>
            )}
          </div>
        )}

        {/* 내민 뒤 */}
        {phase === "deal" && placed && (
          <p className="mt-4 text-center text-sm font-bold text-white/70">
            내가 고른 모양: <span className="rounded bg-white px-2 py-0.5 text-lg" style={{ color: SUITS[placed.suit].color }}>{SUITS[placed.suit].symbol}</span> · {placed.amount} 금화
          </p>
        )}

        {/* 결과 */}
        {phase === "result" && outcome && placed && (
          <div className="animate-fade mt-4 flex flex-col gap-3">
            <div className={cx("rounded-2xl border-2 px-4 py-4", outcome.won ? "border-gold bg-gold/20" : "border-white/20 bg-black/30")}>
              <p className={cx("font-hand text-center text-4xl font-bold", outcome.won ? "text-gold" : "text-white/80")}>{outcome.won ? "🎉 적중!" : "아쉬워요…"}</p>
              <p className={cx("animate-pop font-hand mt-1 text-center text-6xl font-bold", outcome.won ? "text-gold" : "text-cherry")}>
                {outcome.won ? `+${outcome.pay - placed.amount}` : `-${placed.amount}`}
                <span className="ml-1 text-3xl">골드</span>
              </p>
              <dl className="mx-auto mt-3 grid max-w-xs grid-cols-2 gap-x-4 gap-y-1 text-sm text-white/80">
                <dt>내가 고른 모양</dt>
                <dd className="text-right font-bold">
                  {SUITS[placed.suit].symbol} {SUITS[placed.suit].name}
                </dd>
                <dt>나온 카드</dt>
                <dd className="text-right font-bold">
                  {SUITS[placed.card.suit].symbol} {RANKS[placed.card.rank]}
                </dd>
                <dt>건 금화</dt>
                <dd className="text-right font-bold tabular-nums">{placed.amount}</dd>
                <dt>받은 금화</dt>
                <dd className="text-right font-bold tabular-nums">{outcome.pay}</dd>
                <dt className="border-t border-white/20 pt-1">남은 금화</dt>
                <dd className="border-t border-white/20 pt-1 text-right font-bold tabular-nums text-gold">{money}</dd>
              </dl>
              {placed.charm && outcome.won && <p className="mt-2 text-center text-sm font-bold text-[#d9c4ff]">✨ 두 배 부적으로 금화를 두 배 받았어요!</p>}
            </div>
            {!broke && (
              <button type="button" onClick={again} className="w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold text-[#2a1636] shadow-lg active:scale-95">
                한 판 더!
              </button>
            )}
            <button type="button" onClick={onClose} className="w-full rounded-full bg-white/15 py-3 font-bold active:scale-95">
              카지노로 돌아가기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const HIDDEN = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as const;

function CardBack({ glow }: { glow: boolean }) {
  return (
    <div
      className={cx("absolute inset-0 rounded-[7%] border-[3px] border-white shadow-xl", glow && "shadow-[0_0_22px_rgba(255,214,102,0.85)]")}
      style={{
        ...HIDDEN,
        background: "repeating-linear-gradient(45deg, #b3122e 0 6px, #8f0e25 6px 12px)",
      }}
    >
      <div className="absolute inset-[8%] grid place-items-center rounded-[6%] border-2 border-[#e9b44c]">
        <span className="text-[min(5vw,2.2rem)] text-[#f3cf6b]">🦁</span>
      </div>
    </div>
  );
}

function CardFace({ card }: { card: Card }) {
  const s = SUITS[card.suit];
  const rank = RANKS[card.rank];
  return (
    <div
      className="absolute inset-0 rounded-[7%] border-[3px] border-[#d9d2c0] bg-white shadow-xl"
      style={{ ...HIDDEN, transform: "rotateY(180deg)", color: s.color }}
    >
      <span className="absolute left-[10%] top-[5%] text-center text-[min(3.2vw,1.2rem)] font-extrabold leading-none">
        {rank}
        <br />
        {s.symbol}
      </span>
      <span className="absolute inset-0 grid place-items-center text-[min(9vw,3.6rem)] leading-none">{s.symbol}</span>
      <span className="absolute bottom-[5%] right-[10%] rotate-180 text-center text-[min(3.2vw,1.2rem)] font-extrabold leading-none">
        {rank}
        <br />
        {s.symbol}
      </span>
    </div>
  );
}
