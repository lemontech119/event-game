"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/engine";
import { BetAmount } from "./BetAmount";
import { ItemPicker, useItemPicks, type ItemProps } from "./ItemPicker";

const SYMBOLS = [
  { id: "lion", name: "라이언 왕관", src: "/casino/slot/lion.png", w: 231, h: 240, mult: 5 },
  { id: "crown", name: "왕관", src: "/casino/slot/crown.png", w: 240, h: 198, mult: 2 },
  { id: "cherry", name: "체리", src: "/casino/slot/cherry.png", w: 224, h: 240, mult: 2 },
  { id: "clover", name: "클로버", src: "/casino/slot/clover.png", w: 215, h: 240, mult: 2 },
  { id: "coins", name: "금화", src: "/casino/slot/coins.png", w: 240, h: 207, mult: 2 },
] as const;
const LION = 0;
const CHERRY = 2;
/** 릴에 나오는 그림 (과일 제거권을 쓰면 체리가 빠져요) */
const ALL = SYMBOLS.map((_, i) => i);
const NO_FRUIT = ALL.filter((i) => i !== CHERRY);

/** 당첨 확률: 라이언 왕관 3개 8%, 나머지 그림 3개 22% (그림마다 5.5%) */
const P_LION = 0.08;
const P_OTHER = 0.22;
/** 그림이 5개에서 4개로 줄면 3개가 맞을 확률은 25/16배 */
const FRUIT_BOOST = 25 / 16;

/** 기계 그림(563×640)에서 릴 창 위치 (%) */
const WINDOWS = [
  { l: 10.1, r: 32.5 },
  { l: 33.9, r: 56.8 },
  { l: 58.3, r: 80.8 },
];
const WIN_TOP = 42.2;
const WIN_BOTTOM = 77.7;

/** 멈추는 시각 (ms). 앞의 두 릴이 같으면 마지막 릴을 더 끌어요 */
const STOP_AT = [900, 1500, 2200];
const SUSPENSE_STOP = 3300;

/** 릴마다 [위, 가운데, 아래] */
type Grid = number[][];
type Phase = "bet" | "spin" | "result";

/** 처음 화면은 랜덤 없이 보여 줘요 */
const IDLE_GRID: Grid = [
  [4, 0, 2],
  [3, 0, 1],
  [2, 0, 4],
];

const rnd = (n: number) => Math.floor(Math.random() * n);

/** 결과 뽑기 (레버를 당기는 이벤트 안에서만 불러요) */
function rollGrid(noFruit: boolean): Grid {
  const pool = noFruit ? NO_FRUIT : ALL;
  const boost = noFruit ? FRUIT_BOOST : 1;
  const any = () => pool[rnd(pool.length)];
  const r = Math.random();
  let mid: number[];
  if (r < P_LION * boost) mid = [LION, LION, LION];
  else if (r < (P_LION + P_OTHER) * boost) {
    const s = pool[1 + rnd(pool.length - 1)];
    mid = [s, s, s];
  } else {
    do mid = [any(), any(), any()];
    while (mid[0] === mid[1] && mid[1] === mid[2]);
  }
  return mid.map((m) => [any(), m, any()]);
}

const winOf = (g: Grid) => (g[0][1] === g[1][1] && g[1][1] === g[2][1] ? g[0][1] : null);

export function SlotGame({ money, onMoney, onClose, ...itemProps }: { money: number; onMoney: (n: number) => void; onClose: () => void } & ItemProps) {
  const picks = useItemPicks("slot", itemProps);
  /** 이번 판에 쓴 아이템 */
  const [used, setUsed] = useState({ fruit: false, charm: false });
  const [phase, setPhase] = useState<Phase>("bet");
  const [wanted, setWanted] = useState(10);
  const [placed, setPlaced] = useState(0);
  const [grid, setGrid] = useState<Grid>(IDLE_GRID);
  const [stopped, setStopped] = useState([true, true, true]);
  const [pay, setPay] = useState(0);

  const latest = useRef({ money, onMoney });
  useEffect(() => {
    latest.current = { money, onMoney };
  });
  const round = useRef({ grid: IDLE_GRID, amount: 0, charm: false });

  const amount = Math.max(0, Math.min(wanted, money));
  const broke = money < 1;
  const suspense = phase === "spin" && stopped[0] && stopped[1] && !stopped[2] && grid[0][1] === grid[1][1];
  const win = phase === "result" ? winOf(grid) : null;

  const spin = (bet: number) => {
    if (phase === "spin" || bet < 1 || bet > latest.current.money) return;
    const spent = picks.consume();
    const fruit = spent.includes("fruit");
    const charm = spent.includes("charm");
    setUsed({ fruit, charm });
    const g = rollGrid(fruit);
    round.current = { grid: g, amount: bet, charm };
    setGrid(g);
    setStopped([false, false, false]);
    setPay(0);
    setPlaced(bet);
    // 걸어 둔 금화는 레버를 당길 때 바로 빠져요
    latest.current.onMoney(latest.current.money - bet);
    setPhase("spin");
  };

  useEffect(() => {
    if (phase !== "spin") return;
    const g = round.current.grid;
    const last = g[0][1] === g[1][1] ? SUSPENSE_STOP : STOP_AT[2];
    const ids = [
      setTimeout(() => setStopped([true, false, false]), STOP_AT[0]),
      setTimeout(() => setStopped([true, true, false]), STOP_AT[1]),
      setTimeout(() => setStopped([true, true, true]), last),
      setTimeout(() => {
        const w = winOf(g);
        const p = w === null ? 0 : round.current.amount * SYMBOLS[w].mult * (round.current.charm ? 2 : 1);
        if (p > 0) latest.current.onMoney(latest.current.money + p);
        setPay(p);
        setPhase("result");
      }, last + 600),
    ];
    return () => ids.forEach(clearTimeout);
  }, [phase]);

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "spin") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, onClose]);

  /** 지금 화면에 적용되는 과일 제거 (시작 전에는 켜 둔 것, 그 뒤에는 쓴 것) */
  const noFruit = phase === "bet" ? picks.active.includes("fruit") : used.fruit;
  const strip = noFruit ? [...NO_FRUIT, NO_FRUIT[1]] : ALL;
  /** 과일 제거권을 켜면 대기 화면의 체리도 왕관으로 바꿔 보여 줘요 */
  const reels = noFruit ? grid.map((col) => col.map((s) => (s === CHERRY ? 1 : s))) : grid;
  const talk =
    phase === "bet"
      ? "가운데 줄 그림 3개가 같으면 당첨!"
      : phase === "spin"
        ? suspense
          ? "두근두근… 하나만 더…!! 🥶"
          : "돌아간다~ 🎰"
        : win === LION
          ? "🦁👑 잭팟!! 라이언 왕관 3개!"
          : win !== null
            ? `🎉 ${SYMBOLS[win].name} 3개! 당첨!`
            : "아쉽다… 다시 당겨 볼까? 😢";

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-xl sm:p-6">
        {/* 머리글 */}
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🎰 슬롯머신</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {money.toLocaleString("ko-KR")}
            </span>
            {phase !== "spin" && (
              <button type="button" onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full bg-white/15 text-lg font-bold active:scale-95">
                ✕
              </button>
            )}
          </div>
        </div>

        <p
          key={talk}
          className={cx(
            "animate-pop mt-3 text-center font-bold",
            win === LION ? "font-hand text-3xl text-gold" : win !== null ? "text-xl text-gold" : suspense ? "animate-pulse text-lg text-cherry" : "text-white/80",
          )}
        >
          {talk}
        </p>

        {/* 기계 */}
        <div className={cx("relative mx-auto mt-2 w-full max-w-[22rem]", win === LION && "animate-shake")} style={{ aspectRatio: "563 / 640" }}>
          {/* 릴 (기계 그림 뒤에 깔고 창으로 보여요) */}
          {WINDOWS.map((w, i) => (
            <div
              key={i}
              className="absolute overflow-hidden bg-white"
              style={{ left: `${w.l - 0.6}%`, width: `${w.r - w.l + 1.2}%`, top: `${WIN_TOP - 0.6}%`, height: `${WIN_BOTTOM - WIN_TOP + 1.2}%` }}
            >
              {stopped[i] ? (
                <div key={`stop-${phase}`} className={cx("flex h-full flex-col", phase !== "bet" && "animate-reel-stop")}>
                  {reels[i].map((s, row) => (
                    <Cell key={row} s={s} dim={row !== 1} glow={row === 1 && win !== null} />
                  ))}
                </div>
              ) : (
                <div className="animate-reel-spin flex h-[333.333%] flex-col blur-[1.5px]" style={{ animationDuration: `${0.32 + i * 0.04}s` }}>
                  {[...strip, ...strip].map((_, k) => (
                    <Cell key={k} s={strip[(k + i * 2) % strip.length]} tall />
                  ))}
                </div>
              )}
            </div>
          ))}
          {/* 마지막 릴 두근두근 */}
          {suspense && (
            <div
              className="pointer-events-none absolute animate-pulse rounded-md ring-4 ring-cherry"
              style={{ left: `${WINDOWS[2].l}%`, width: `${WINDOWS[2].r - WINDOWS[2].l}%`, top: `${WIN_TOP}%`, height: `${WIN_BOTTOM - WIN_TOP}%` }}
            />
          )}

          <Image src="/casino/slot/machine.png" alt="라이언 슬롯머신" fill sizes="(min-width: 640px) 352px, 90vw" loading="eager" className="pointer-events-none object-contain" />

          {/* 당첨 줄 */}
          <div
            className={cx("pointer-events-none absolute h-[3px] -translate-y-1/2 rounded-full", win !== null ? "bg-gold shadow-[0_0_10px_rgba(255,214,102,0.9)]" : "bg-cherry/70")}
            style={{ left: "8%", right: "17%", top: `${(WIN_TOP + WIN_BOTTOM) / 2}%` }}
          />
          <span className="pointer-events-none absolute -translate-y-1/2 text-xs text-cherry" style={{ left: "4.5%", top: `${(WIN_TOP + WIN_BOTTOM) / 2}%` }} aria-hidden="true">
            ▶
          </span>

          {/* 레버도 눌러져요 */}
          <button
            type="button"
            aria-label="레버 당기기"
            disabled={phase === "spin" || broke || (phase === "bet" ? amount < 1 : placed > money)}
            onClick={() => spin(phase === "bet" ? amount : placed)}
            className="absolute rounded-full disabled:cursor-default"
            style={{ left: "83%", width: "15%", top: "36%", height: "34%" }}
          />
        </div>

        {/* 배당표 */}
        <div className="mt-3 flex items-center justify-center gap-3 rounded-2xl bg-black/30 px-3 py-2 text-sm font-bold">
          <span className="flex items-center gap-1">
            <Image src={SYMBOLS[LION].src} alt="" width={SYMBOLS[LION].w} height={SYMBOLS[LION].h} sizes="28px" className="h-6 w-auto" />
            ×3 = <span className="text-gold">5배</span>
          </span>
          <span className="text-white/30">|</span>
          <span className="flex items-center gap-0.5">
            {SYMBOLS.filter((s) => s.id !== "lion" && !(noFruit && s.id === "cherry")).map((s) => (
              <Image key={s.id} src={s.src} alt="" width={s.w} height={s.h} sizes="24px" className="h-5 w-auto" />
            ))}
            <span className="ml-1">×3 = <span className="text-gold">2배</span></span>
          </span>
        </div>

        {/* 베팅 */}
        {phase === "bet" &&
          (broke ? (
            <p className="mt-4 rounded-2xl bg-white/10 px-3 py-4 text-center text-sm font-bold">금화가 하나도 없어요…</p>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              <ItemPicker {...picks} />
              <BetAmount money={money} wanted={wanted} onChange={setWanted} hint={<span className="text-white/50"> → 잭팟이면 {amount * 5 * (picks.active.includes("charm") ? 2 : 1)}</span>} />
              <button
                type="button"
                onClick={() => spin(amount)}
                disabled={amount < 1}
                className="rounded-full bg-gradient-to-b from-gold to-[#d9a428] py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
              >
                🎰 {amount} 금화 걸고 레버 당기기!
              </button>
            </div>
          ))}

        {phase === "spin" && (
          <p className="mt-4 text-center text-sm font-bold text-white/70">
            건 금화 <span className="font-hand text-2xl text-gold">{placed}</span>
          </p>
        )}

        {/* 결과 */}
        {phase === "result" && (
          <div className="mt-4 flex flex-col gap-3">
            <div className={cx("rounded-2xl border-2 px-4 py-3 text-center", win !== null ? "border-gold bg-gold/20" : "border-white/20 bg-black/30")}>
              <p className={cx("animate-pop font-hand text-5xl font-bold", win !== null ? "text-gold" : "text-cherry")}>
                {win !== null ? `+${pay - placed}` : `-${placed}`}
                <span className="ml-1 text-2xl">골드</span>
              </p>
              <p className="mt-1 text-sm text-white/70">
                건 금화 {placed} · 받은 금화 {pay} · 남은 금화 <b className="text-gold">{money}</b>
              </p>
              {used.charm && win !== null && <p className="mt-1 text-sm font-bold text-[#d9c4ff]">✨ 두 배 부적으로 금화를 두 배 받았어요!</p>}
            </div>
            <ItemPicker {...picks} />
            <button
              type="button"
              onClick={() => spin(placed)}
              disabled={placed > money}
              className="rounded-full bg-gradient-to-b from-gold to-[#d9a428] py-3.5 text-lg font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
            >
              {placed > money ? "금화가 모자라요" : `🎰 한 번 더! (${placed} 금화)`}
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPhase("bet")} className="flex-1 rounded-full bg-white/15 py-3 font-bold active:scale-95">
                금액 바꾸기
              </button>
              <button type="button" onClick={onClose} className="flex-1 rounded-full bg-white/15 py-3 font-bold active:scale-95">
                카지노로 돌아가기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Cell({ s, dim, glow, tall }: { s: number; dim?: boolean; glow?: boolean; tall?: boolean }) {
  const sym = SYMBOLS[s];
  return (
    <div className={cx("relative shrink-0", tall ? "h-[10%]" : "h-1/3", glow && "animate-pulse bg-gold/40")}>
      <div className="absolute inset-[9%]">
        <Image src={sym.src} alt={sym.name} fill sizes="96px" loading="eager" className={cx("object-contain", dim && "opacity-45")} />
      </div>
    </div>
  );
}
