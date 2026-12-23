"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "@/lib/engine";
import { BetAmount } from "./BetAmount";
import { ItemPicker, useItemPicks, type ItemProps } from "./ItemPicker";

const DEALER_PIC = { idle: "/casino/dice/dealer.png", cheer: "/casino/dealer/cheer.png", coins: "/casino/dealer/coins.png" } as const;
const DEALER_SIZE = { idle: [420, 593], cheer: [420, 390], coins: [304, 420] } as const;
const DICE = 3;
const MULTIPLIER = 2;

/** offer: 이기지 못했을 때 행운의 주사위를 쓸지 물어봐요 */
type Phase = "bet" | "dealer" | "user" | "roll" | "offer" | "result";
type Result = "win" | "tie" | "lose";

interface Outcome {
  result: Result;
  pay: number;
  dealer: number;
  user: number;
}

const roll3 = () => Array.from({ length: DICE }, () => 1 + Math.floor(Math.random() * 6));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** 굴러가는 동안 보여 주는 눈 (난수 대신 tick 으로 돌려서 화면은 늘 같은 규칙이에요) */
const spinFace = (tick: number, i: number) => ((tick * 5 + i * 2 + (tick >> 1)) % 6) + 1;

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

/** 주사위 하나. value 가 0 이면 아직 안 굴린 주사위 */
function Die({ value }: { value: number }) {
  return (
    <div className="relative grid aspect-square w-full grid-cols-3 grid-rows-3 rounded-[18%] border-2 border-[#d9d2c0] bg-[#fffdf3] p-[12%] shadow-[0_5px_6px_rgba(0,0,0,0.45)]">
      {value === 0 ? (
        <span className="col-span-3 row-span-3 grid place-items-center text-[min(5vw,2rem)] font-extrabold text-[#bbb2a0]">?</span>
      ) : (
        Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="grid place-items-center">
            {PIPS[value].includes(i) && <span className={cx("size-[78%] rounded-full", value === 1 ? "bg-[#d6203f]" : "bg-[#1b1b1b]")} />}
          </span>
        ))
      )}
    </div>
  );
}

export function DiceGame({ money, onMoney, onClose, ...itemProps }: { money: number; onMoney: (n: number) => void; onClose: () => void } & ItemProps) {
  const picks = useItemPicks("dice", itemProps);
  const lucky = itemProps.items.includes("dice");
  const [phase, setPhase] = useState<Phase>("bet");
  const [wanted, setWanted] = useState(10);
  const [placed, setPlaced] = useState(0);
  const [dealerDice, setDealerDice] = useState<number[]>([]);
  const [userDice, setUserDice] = useState<number[]>([]);
  const [dealerSettled, setDealerSettled] = useState(false);
  const [userSettled, setUserSettled] = useState(false);
  const [holding, setHolding] = useState(false);
  const [tick, setTick] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const round = useRef({ dealer: [] as number[], user: [] as number[], amount: 0, charm: false });
  const holdRef = useRef(false);
  const latest = useRef({ money, onMoney, lucky });
  useEffect(() => {
    latest.current = { money, onMoney, lucky };
  });

  const amount = Math.max(0, Math.min(wanted, money));
  const broke = money < 1;
  const canStart = phase === "bet" && amount >= 1;

  const start = () => {
    if (!canStart) return;
    const d = roll3();
    round.current = { dealer: d, user: [], amount, charm: picks.consume().includes("charm") };
    setDealerDice(d);
    setUserDice([]);
    setDealerSettled(false);
    setUserSettled(false);
    setOutcome(null);
    setPlaced(amount);
    // 걸어 둔 금화는 시작할 때 바로 빠져요
    latest.current.onMoney(money - amount);
    setPhase("dealer");
  };

  // 딜러가 먼저 굴려요
  useEffect(() => {
    if (phase !== "dealer") return;
    const ids = [setTimeout(() => setDealerSettled(true), 1800), setTimeout(() => setPhase("user"), 2900)];
    return () => ids.forEach(clearTimeout);
  }, [phase]);

  /** 합계를 비교해서 금화를 나눠요 (타이머·버튼에서만 불러요) */
  const settle = () => {
    const r = round.current;
    const dealer = sum(r.dealer);
    const user = sum(r.user);
    const result: Result = user > dealer ? "win" : user === dealer ? "tie" : "lose";
    // 이기면 두 배, 비기면 건 금화를 그대로 돌려받아요
    const pay = result === "win" ? r.amount * MULTIPLIER * (r.charm ? 2 : 1) : result === "tie" ? r.amount : 0;
    if (pay > 0) latest.current.onMoney(latest.current.money + pay);
    setOutcome({ result, pay, dealer, user });
    setPhase("result");
  };
  const settleRef = useRef(settle);
  useEffect(() => {
    settleRef.current = settle;
  });

  // 버튼을 떼면 굴러가고, 잠시 뒤 눈이 정해지고, 결과가 나와요
  useEffect(() => {
    if (phase !== "roll") return;
    const ids = [
      setTimeout(() => setUserSettled(true), 1600),
      setTimeout(() => {
        const r = round.current;
        if (latest.current.lucky && sum(r.user) <= sum(r.dealer)) setPhase("offer");
        else settleRef.current();
      }, 2700),
    ];
    return () => ids.forEach(clearTimeout);
  }, [phase]);

  // 행운의 주사위: 내 주사위를 전부 다시 굴려요
  const reroll = () => {
    if (phase !== "offer" || !lucky) return;
    itemProps.onUseItem("dice");
    round.current.user = [];
    setUserDice([]);
    setUserSettled(false);
    setPhase("user");
  };

  // 굴리거나 흔드는 동안 눈이 빠르게 바뀌어요
  const spinning = (phase === "dealer" && !dealerSettled) || holding || (phase === "roll" && !userSettled);
  useEffect(() => {
    if (!spinning) return;
    const id = setInterval(() => setTick((t) => t + 1), 120);
    return () => clearInterval(id);
  }, [spinning]);

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && (phase === "bet" || phase === "result")) onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, onClose]);

  const grab = () => {
    if (phase !== "user" || holdRef.current) return;
    holdRef.current = true;
    setHolding(true);
  };
  const release = () => {
    if (!holdRef.current) return;
    holdRef.current = false;
    const d = roll3();
    round.current.user = d;
    setUserDice(d);
    setUserSettled(false);
    setHolding(false);
    setPhase("roll");
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    try {
      // 버튼 밖에서 손을 떼도 "뗐다"는 걸 알 수 있게 해요
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 포인터 캡처를 못 쓰는 환경 */
    }
    grab();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      grab();
    }
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      release();
    }
  };

  const again = () => {
    setDealerDice([]);
    setUserDice([]);
    setDealerSettled(false);
    setUserSettled(false);
    setOutcome(null);
    setPhase("bet");
  };

  const dealerFace = (i: number) => (phase === "dealer" && !dealerSettled ? spinFace(tick, i) : (dealerDice[i] ?? 0));
  const userFace = (i: number) => (userDice.length > 0 && userSettled ? userDice[i] : holding || phase === "roll" ? spinFace(tick + 3, i) : 0);

  const dealerSum = dealerDice.length > 0 && dealerSettled ? sum(dealerDice) : null;
  const userSum = userDice.length > 0 && userSettled ? sum(userDice) : null;

  const talk =
    phase === "bet"
      ? "딜러보다 높게 굴리면 두 배!\n비기면 본전이에요 🎲"
      : phase === "dealer"
        ? "먼저 굴려 볼게요~ 🎲🎲🎲"
        : phase === "user"
          ? holding
            ? "오오~ 많이 흔드시네요…! 🫨"
            : `제 합계는 ${dealerSum}!\n이겨 보시겠어요? 😏`
          : phase === "roll"
            ? "자, 굴러간다~!! 😳"
            : phase === "offer"
              ? "후후, 이대로면 못 이겨요~ 😏"
            : outcome?.result === "win"
              ? "으윽… 제가 졌네요! 😭"
              : outcome?.result === "tie"
                ? "비겼네요! 본전이에요 🤝"
                : "제가 이겼습니다~ 😈";

  // 손님이 이기면 축하해 주고, 딜러가 이기면 금화를 쓸어 가요 (비기면 그대로)
  const dealerMood = phase === "result" && outcome ? (outcome.result === "win" ? "cheer" : outcome.result === "lose" ? "coins" : "idle") : "idle";
  const dealerPic = DEALER_PIC[dealerMood];
  const dealerSize = DEALER_SIZE[dealerMood];

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-3xl sm:p-6">
        {/* 머리글 */}
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🎲 주사위 대결</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {money.toLocaleString("ko-KR")}
            </span>
            {(phase === "bet" || phase === "result") && (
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
          <div className="absolute left-1/2 top-[2%] w-[22%] -translate-x-1/2">
            <div className={cx(phase === "bet" || phase === "result" ? "animate-float" : "")}>
              <Image src={dealerPic} alt="딜러 라이언" width={dealerSize[0]} height={dealerSize[1]} sizes="200px" loading="eager" className="h-auto w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.5)]" />
            </div>
          </div>

          <div
            key={talk}
            className="animate-pop absolute left-[64%] top-[6%] max-w-[34%] whitespace-pre-line rounded-2xl rounded-bl-sm bg-white px-2.5 py-1.5 text-[11px] font-bold leading-snug text-ink shadow-lg sm:text-sm"
          >
            {talk}
          </div>

          {/* 딜러 주사위 (왼쪽) / 내 주사위 (오른쪽) */}
          {phase !== "bet" && (
            <>
              <DiceRow
                label="딜러"
                total={dealerSum}
                win={outcome?.result === "lose"}
                dim={outcome?.result === "win"}
                className="left-[8%]"
                cup={phase === "dealer" && !dealerSettled ? "shake" : dealerDice.length > 0 ? "lift" : "none"}
                motion=""
                faces={Array.from({ length: DICE }, (_, i) => dealerFace(i))}
                settledKey={dealerSettled ? "s" : "r"}
              />
              <DiceRow
                label="공주"
                total={userSum}
                win={outcome?.result === "win"}
                dim={outcome?.result === "lose"}
                className="right-[8%]"
                cup={holding ? "shake" : phase === "roll" || phase === "offer" || phase === "result" ? "lift" : "none"}
                motion={phase === "roll" && !userSettled ? "animate-dice-tumble" : ""}
                faces={Array.from({ length: DICE }, (_, i) => userFace(i))}
                settledKey={userSettled ? "s" : "r"}
              />
            </>
          )}
        </div>

        {/* 베팅 */}
        {phase === "bet" && (
          <div className="mt-4 flex flex-col gap-4">
            <div className="rounded-2xl bg-black/30 px-3 py-3 text-center text-sm text-white/80">
              <p>
                🎲 주사위 {DICE}개의 <b className="text-gold">합계</b>로 딜러와 대결해요
              </p>
              <p className="mt-1">
                이기면 <b className="text-gold">{MULTIPLIER}배</b> · 비기면 <b className="text-gold">본전</b> · 지면 건 금화는 사라져요
              </p>
            </div>
            <ItemPicker {...picks} />
            {lucky && <p className="text-center text-xs font-bold text-[#d9c4ff]">🎲 행운의 주사위 보유 중: 이기지 못하면 다시 굴릴지 물어볼게요</p>}
            {broke ? (
              <p className="rounded-2xl bg-white/10 px-3 py-4 text-center text-sm font-bold">금화가 하나도 없어요…</p>
            ) : (
              <>
                <BetAmount money={money} wanted={wanted} onChange={setWanted} hint={<span className="text-white/50"> → 이기면 {amount * MULTIPLIER * (picks.active.includes("charm") ? 2 : 1)}</span>} />
                <button
                  type="button"
                  onClick={start}
                  disabled={!canStart}
                  className="w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
                >
                  🎲 {amount} 금화 걸고 시작!
                </button>
              </>
            )}
          </div>
        )}

        {/* 딜러가 굴리는 중 / 내 차례 */}
        {(phase === "dealer" || phase === "user" || phase === "roll") && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="text-sm font-bold text-white/70">
              건 금화 <span className="font-hand text-2xl text-gold">{placed}</span>
            </p>
            <button
              type="button"
              disabled={phase !== "user"}
              onPointerDown={onDown}
              onPointerUp={release}
              onPointerCancel={release}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              onContextMenu={(e) => e.preventDefault()}
              style={{ touchAction: "none", WebkitTouchCallout: "none", userSelect: "none" }}
              className={cx(
                "w-full select-none rounded-full py-5 text-xl font-extrabold shadow-lg transition-transform sm:text-2xl",
                phase !== "user"
                  ? "bg-white/10 text-white/40"
                  : holding
                    ? "scale-95 bg-gradient-to-b from-[#ff9ec2] to-[#e46f97] text-white shadow-[0_0_24px_rgba(255,158,194,0.8)]"
                    : "animate-pulse bg-gradient-to-b from-[#f3cf6b] to-gold text-[#2a1636]",
              )}
            >
              {phase === "dealer" ? "딜러가 굴리는 중…" : phase === "roll" ? "굴러가는 중… 🎲" : holding ? "흔드는 중… 손을 떼면 굴러가요!" : "🎲 꾹 눌러서 흔들고, 떼면 굴리기!"}
            </button>
          </div>
        )}

        {/* 행운의 주사위를 쓸까요? */}
        {phase === "offer" && (
          <div className="animate-pop mt-4 flex flex-col gap-2 rounded-2xl border-2 border-dashed border-[#b98cff]/70 bg-[#3a2066]/50 p-3">
            <p className="text-center text-sm font-bold">
              딜러 {dealerSum} · 공주 {userSum} — 행운의 주사위를 쓸까요? <span className="text-white/60">(1회용)</span>
            </p>
            <button type="button" onClick={reroll} className="rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95">
              🍀 주사위 다시 굴리기
            </button>
            <button type="button" onClick={settle} className="rounded-full bg-white/15 py-3 font-bold active:scale-95">
              이대로 결과 보기
            </button>
          </div>
        )}

        {/* 결과 */}
        {phase === "result" && outcome && (
          <div className="animate-fade mt-4 flex flex-col gap-3">
            <div className={cx("rounded-2xl border-2 px-4 py-4", outcome.result === "win" ? "border-gold bg-gold/20" : "border-white/20 bg-black/30")}>
              <p className={cx("font-hand text-center text-4xl font-bold", outcome.result === "win" ? "text-gold" : "text-white/80")}>
                {outcome.result === "win" ? "🎉 이겼다!" : outcome.result === "tie" ? "🤝 무승부!" : "아쉬워요…"}
              </p>
              <p className={cx("animate-pop font-hand mt-1 text-center text-6xl font-bold", outcome.result === "win" ? "text-gold" : outcome.result === "tie" ? "text-white/80" : "text-cherry")}>
                {outcome.result === "win" ? `+${outcome.pay - placed}` : outcome.result === "tie" ? "±0" : `-${placed}`}
                <span className="ml-1 text-3xl">골드</span>
              </p>
              <dl className="mx-auto mt-3 grid max-w-xs grid-cols-2 gap-x-4 gap-y-1 text-sm text-white/80">
                <dt>딜러 합계</dt>
                <dd className="text-right font-bold tabular-nums">{outcome.dealer}</dd>
                <dt>내 합계</dt>
                <dd className="text-right font-bold tabular-nums">{outcome.user}</dd>
                <dt>건 금화</dt>
                <dd className="text-right font-bold tabular-nums">{placed}</dd>
                <dt>받은 금화</dt>
                <dd className="text-right font-bold tabular-nums">{outcome.pay}</dd>
                <dt className="border-t border-white/20 pt-1">남은 금화</dt>
                <dd className="border-t border-white/20 pt-1 text-right font-bold tabular-nums text-gold">{money}</dd>
              </dl>
              {outcome.result === "win" && outcome.pay > placed * MULTIPLIER && <p className="mt-2 text-center text-sm font-bold text-[#d9c4ff]">✨ 두 배 부적으로 금화를 두 배 받았어요!</p>}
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

function DiceRow({
  label,
  total,
  win,
  dim,
  className,
  motion,
  cup,
  faces,
  settledKey,
}: {
  label: string;
  total: number | null;
  win: boolean;
  dim: boolean;
  className: string;
  motion: string;
  cup: "none" | "shake" | "lift";
  faces: number[];
  settledKey: string;
}) {
  return (
    <div className={cx("absolute top-[52%] flex w-[40%] flex-col items-center gap-1.5", className)}>
      <div className="relative w-full">
        <div key={settledKey} className={cx("grid w-full grid-cols-3 gap-[6%] px-[6%]", settledKey === "s" && "animate-pop")}>
          {faces.map((f, i) => (
            // 컵을 씌울 땐 주사위가 가운데로 모여서 보이지 않아요
            <div
              key={i}
              className="transition-all duration-300"
              style={cup === "shake" ? { transform: `translateX(${(1 - i) * 115}%) scale(0.5)`, opacity: 0 } : undefined}
            >
              <div className={motion} style={{ animationDelay: `${-i * 0.09}s` }}>
                <Die value={f} />
              </div>
            </div>
          ))}
        </div>
        {cup !== "none" && (
          <div
            key={cup}
            className={cx(
              "pointer-events-none absolute bottom-[-10%] left-1/2 w-[42%] -translate-x-1/2",
              cup === "shake" ? "animate-cup-drop" : "animate-cup-lift",
            )}
          >
            <div className={cup === "shake" ? "animate-cup-shake" : ""}>
              <Cup />
            </div>
          </div>
        )}
      </div>
      <p
        className={cx(
          "rounded-full px-3 py-0.5 text-xs font-extrabold shadow sm:text-sm",
          win ? "animate-pulse bg-gold text-[#2a1636]" : dim ? "bg-black/60 text-white/50" : "bg-black/70 text-[#ffe9a8]",
        )}
      >
        {label} {total === null ? "" : `· 합계 ${total}`}
      </p>
    </div>
  );
}

/** 뒤집어 놓은 주사위 컵 */
function Cup() {
  return (
    <svg viewBox="0 0 100 112" className="h-auto w-full drop-shadow-[0_5px_4px_rgba(0,0,0,0.55)]" aria-hidden="true">
      <defs>
        <linearGradient id="cup-body" x1="0" x2="1">
          <stop offset="0" stopColor="#7a1d2e" />
          <stop offset="0.45" stopColor="#c23a4e" />
          <stop offset="1" stopColor="#661626" />
        </linearGradient>
      </defs>
      <path d="M22 8 Q50 -1 78 8 L96 98 L4 98 Z" fill="url(#cup-body)" stroke="#3b0c16" strokeWidth="2" strokeLinejoin="round" />
      <path d="M17 36 L83 36 L85 46 L15 46 Z" fill="#f2c14e" opacity="0.9" />
      <ellipse cx="50" cy="98" rx="46" ry="9" fill="#4a0f1c" stroke="#3b0c16" strokeWidth="2" />
      <path d="M30 14 L22 90" stroke="#fff" strokeOpacity="0.25" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
