"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BET_TYPES,
  CONDITIONS,
  DT,
  EVENT_INFO,
  FLAG_AT,
  RUNNERS,
  TRACK,
  betOdds,
  betWon,
  isDone,
  makeRng,
  makeRound,
  newSim,
  payout,
  rollSeed,
  stepSim,
  START_STAGGER,
  trackPoint,
  type BetType,
  type EventKind,
  type Rng,
  type Sim,
} from "@/data/casino/race";
import { cx } from "@/lib/engine";
import { BetAmount } from "./BetAmount";
import { ItemPicker, useItemPicks, type ItemProps } from "./ItemPicker";

const LANE_COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f"];
const COUNTDOWN_SEC = 3;
const FLAG_SRC = "/casino/items/flag.png";
/** wait: 앞에 꽂혀 있음, boost: 깃발 효과로 빨라지는 중, done: 끝 */
type FlagState = "wait" | "boost" | "done";
interface Popup {
  id: number;
  runner: number;
  kind: EventKind;
  until: number;
}

interface Mark {
  runner: number;
  at: number;
  kind: EventKind;
}

interface View {
  /** 3, 2, 1 (0 이면 달리는 중) */
  count: number;
  go: boolean;
  slow: boolean;
  ps: number[];
  rank: (number | null)[];
  popups: Popup[];
  marks: Mark[];
  flag: FlagState;
}

const START_VIEW: View = { count: 0, go: false, slow: false, ps: new Array<number>(RUNNERS).fill(0), rank: new Array<number | null>(RUNNERS).fill(null), popups: [], marks: [], flag: "wait" };

interface Outcome {
  order: number[];
  won: boolean;
  pay: number;
  photo: boolean;
}

interface Bet {
  type: BetType;
  picks: number[];
  amount: number;
  odds: number;
  /** 금화 두 배 부적을 썼는지 */
  charm: boolean;
  /** 응원 깃발을 받은 동물 번호 (안 썼으면 null) */
  flag: number | null;
}

type Phase = "bet" | "race" | "result";

export function RaceGame({ initialSeed, money, onMoney, onClose, ...itemProps }: { initialSeed: number; money: number; onMoney: (n: number) => void; onClose: () => void } & ItemProps) {
  const itemPicks = useItemPicks("race", itemProps);
  const [seed, setSeed] = useState(initialSeed);
  const round = useMemo(() => makeRound(seed), [seed]);
  const [phase, setPhase] = useState<Phase>("bet");
  const [type, setType] = useState<BetType>("win");
  const [picks, setPicks] = useState<number[]>([]);
  const [wanted, setWanted] = useState(10);
  const [view, setView] = useState<View>(START_VIEW);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [placed, setPlaced] = useState<Bet | null>(null);

  const sim = useRef<Sim | null>(null);
  const rng = useRef<Rng | null>(null);
  const bet = useRef<Bet | null>(null);
  const latest = useRef({ money, onMoney });
  useEffect(() => {
    latest.current = { money, onMoney };
  });

  const betInfo = BET_TYPES.find((b) => b.id === type)!;
  const amount = Math.max(0, Math.min(wanted, money));
  const odds = betOdds(round, type, picks);
  const canStart = phase === "bet" && odds !== null && amount >= 1;

  const pick = (i: number) => {
    if (phase !== "bet") return;
    setPicks((cur) => (cur.includes(i) ? cur.filter((p) => p !== i) : [...cur.slice(0, betInfo.picks - (cur.length >= betInfo.picks ? 1 : 0)), i]));
  };

  const changeType = (t: BetType) => {
    setType(t);
    setPicks([]);
  };

  const start = () => {
    if (!canStart || odds === null) return;
    const spent = itemPicks.consume();
    // 응원 깃발: 내가 고른 동물(쌍승은 1등으로 고른 동물)
    const flag = spent.includes("flag") ? picks[0] : null;
    bet.current = { type, picks, amount, odds, charm: spent.includes("charm"), flag };
    setPlaced(bet.current);
    // 걸어 둔 금화는 출발할 때 바로 빠져요
    latest.current.onMoney(money - amount);
    const r = makeRng(rollSeed());
    rng.current = r;
    sim.current = newSim(
      round.entries.map((e) => CONDITIONS[e.real].mult),
      r,
      flag,
    );
    setView(START_VIEW);
    setOutcome(null);
    setPhase("race");
  };

  // 경주 진행: 카운트다운 → 달리기 → 결과
  useEffect(() => {
    if (phase !== "race") return;
    const s = sim.current;
    const r = rng.current;
    const b = bet.current;
    if (!s || !r || !b) return;

    let raf = 0;
    let last = -1;
    let t0 = -1;
    let acc = 0;
    let prev = s.runners.map((x) => x.p);
    let popupId = 0;
    let popups: Popup[] = [];
    let doneAt: number | null = null;
    let lastCount = -1;

    const frame = (now: number) => {
      if (t0 < 0) {
        t0 = now;
        last = now;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - t0) / 1000;

      if (elapsed < COUNTDOWN_SEC) {
        const count = Math.ceil(COUNTDOWN_SEC - elapsed);
        if (count !== lastCount) {
          lastCount = count;
          setView({ ...START_VIEW, count });
        }
        raf = requestAnimationFrame(frame);
        return;
      }

      const leader = Math.max(...s.runners.map((x) => x.p));
      // 결승선 직전에는 슬로모션
      const slow = s.order.length === 0 && leader > 0.9;
      acc += dt * (slow ? 0.4 : 1);
      while (acc >= DT && !isDone(s)) {
        prev = s.runners.map((x) => x.p);
        for (const t of stepSim(s, r)) popups.push({ id: popupId++, runner: t.runner, kind: t.kind, until: now + 1100 });
        acc -= DT;
      }
      const alpha = isDone(s) ? 1 : acc / DT;
      popups = popups.filter((p) => p.until > now);

      const cheered = b.flag === null ? null : s.runners[b.flag];
      setView({
        flag: !cheered || cheered.flag ? "wait" : cheered.flagLeft > 0 ? "boost" : "done",
        count: 0,
        go: s.t < 0.8,
        slow,
        ps: s.runners.map((x, i) => (x.finish !== null ? 1 : prev[i] + (x.p - prev[i]) * alpha)),
        rank: s.runners.map((_, i) => (s.order.includes(i) ? s.order.indexOf(i) + 1 : null)),
        popups,
        marks: s.runners.flatMap((x, i) => x.events.filter((e) => !e.done && e.at - x.p < 0.16).map((e) => ({ runner: i, at: e.at, kind: e.kind }))),
      });

      if (isDone(s)) {
        if (doneAt === null) doneAt = now;
        if (now - doneAt > 1400) {
          const won = betWon(b.type, b.picks, s.order);
          const pay = won ? payout(b.amount, b.odds) * (b.charm ? 2 : 1) : 0;
          const f = (i: number) => s.runners[i].finish ?? 0;
          if (pay > 0) latest.current.onMoney(latest.current.money + pay);
          setOutcome({ order: [...s.order], won, pay, photo: f(s.order[1]) - f(s.order[0]) < 0.25 });
          setPhase("result");
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Esc 로 닫기 (달리는 중에는 안 돼요)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "race") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, onClose]);

  const again = () => {
    setSeed(rollSeed());
    setPicks([]);
    setView(START_VIEW);
    setOutcome(null);
    setPhase("bet");
  };

  /** 깃발이 붙은 동물: 고르는 중에도 미리 보여 줘요 */
  const flagRunner = phase === "bet" ? (itemPicks.active.includes("flag") ? (picks[0] ?? null) : null) : (placed?.flag ?? null);
  const flagName = flagRunner === null ? "" : round.entries[flagRunner].animal.name;

  const broke = money < 1;
  const dropped = placed?.amount ?? 0;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/70 p-3 sm:p-6">
      <div className="animate-pop mx-auto w-full max-w-md rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-4 text-white shadow-2xl sm:max-w-3xl sm:p-6">
        {/* 머리글 */}
        <div className="flex items-center justify-between gap-3">
          <p className="font-hand text-3xl font-bold text-gold sm:text-4xl">🏇 동물 경주</p>
          <div className="flex items-center gap-2">
            <span className="font-hand flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-2xl font-bold tabular-nums text-gold">
              <span className="text-xl" aria-hidden="true">
                🪙
              </span>
              {money.toLocaleString("ko-KR")}
            </span>
            {phase !== "race" && (
              <button type="button" onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full bg-white/15 text-lg font-bold active:scale-95">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 트랙 */}
        <Track view={view} round={round} picks={placed && phase !== "bet" ? placed.picks : picks} flagRunner={flagRunner} />

        {/* 응원 깃발을 쓰고 있다는 안내 */}
        {phase !== "result" && (flagRunner !== null || (phase === "bet" && itemPicks.active.includes("flag"))) && (
          <p
            className={cx(
              "mt-2 flex items-center justify-center gap-2 rounded-full border-2 px-3 py-1 text-sm font-extrabold",
              view.flag === "boost" ? "animate-pulse border-white bg-gold text-[#2a1636]" : "border-gold/70 bg-gold/15 text-gold",
            )}
          >
            <span className="relative size-6 shrink-0">
              <Image src={FLAG_SRC} alt="" fill sizes="24px" loading="eager" className="object-contain" />
            </span>
            {flagRunner === null
              ? "동물을 고르면 그 앞에 깃발을 꽂아요"
              : view.flag === "boost"
                ? `깃발 효과! ${flagName} 질주 중!`
                : view.flag === "done"
                  ? `깃발 효과가 끝났어요`
                  : `${flagName} 앞에 깃발! 닿으면 빨라져요`}
          </p>
        )}

        {/* 실시간 순위 전광판 */}
        {phase === "race" && <Scoreboard view={view} round={round} picks={placed?.picks ?? []} flagRunner={flagRunner} />}

        {/* 베팅 */}
        {phase === "bet" && (
          <div className="mt-4 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              {BET_TYPES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => changeType(b.id)}
                  className={cx(
                    "rounded-2xl border-2 px-2 py-2 text-center active:scale-95",
                    type === b.id ? "border-gold bg-gold/20 text-gold" : "border-white/20 bg-white/5 text-white/70",
                  )}
                >
                  <span className="block font-bold">{b.name}</span>
                  <span className="block text-[11px] leading-tight">{b.desc}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {round.entries.map((e, i) => {
                const idx = picks.indexOf(i);
                const c = CONDITIONS[e.shown];
                const cardOdds = type === "win" ? round.win[i] : type === "place" ? round.place[i] : null;
                return (
                  <button
                    key={e.animal.id}
                    type="button"
                    onClick={() => pick(i)}
                    className={cx(
                      "relative flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center active:scale-95",
                      idx >= 0 ? "border-gold bg-gold/20 shadow-[0_0_14px_rgba(255,214,102,0.5)]" : "border-white/20 bg-white/5",
                    )}
                  >
                    <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-full text-xs font-extrabold text-black" style={{ background: LANE_COLORS[i] }}>
                      {i + 1}
                    </span>
                    {idx >= 0 && (
                      <span className="absolute right-2 top-2 rounded-full bg-gold px-2 py-0.5 text-xs font-extrabold text-[#2a1636]">
                        {betInfo.picks === 2 ? `${idx + 1}등` : "선택"}
                      </span>
                    )}
                    <span className="mt-3 flex h-16 w-full items-center justify-center">
                      <Image src={e.animal.src} alt="" width={e.animal.w} height={e.animal.h} sizes="96px" className="h-auto max-h-16 w-auto max-w-[5rem]" />
                    </span>
                    <span className="font-bold">{e.animal.name}</span>
                    <span className="rounded-full bg-black/40 px-2 py-0.5 text-xs font-bold">
                      {c.emoji} {c.label}
                    </span>
                    <span className="text-[11px] leading-tight text-white/60">{c.hint}</span>
                    <span className="font-hand text-2xl font-bold text-gold">{cardOdds ? `${cardOdds.toFixed(1)}배` : "—"}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-black/30 p-3">
              <p className="text-center text-sm text-white/70">
                {betInfo.picks === 2
                  ? picks.length === 0
                    ? "1등으로 올 동물을 먼저 고르고, 이어서 2등을 골라요"
                    : picks.length === 1
                      ? `1등 ${round.entries[picks[0]].animal.name} → 2등을 골라요`
                      : `1등 ${round.entries[picks[0]].animal.name} → 2등 ${round.entries[picks[1]].animal.name}`
                  : picks.length === 0
                    ? "동물을 골라요"
                    : `${round.entries[picks[0]].animal.name}에게 걸어요`}
              </p>
              {odds !== null && (
                <p className="mt-1 text-center">
                  배당 <b className="font-hand text-3xl text-gold">{odds.toFixed(1)}배</b>
                </p>
              )}
            </div>

            {broke ? (
              <p className="rounded-2xl bg-white/10 px-3 py-4 text-center text-sm font-bold">금화가 하나도 없어요…</p>
            ) : (
              <>
                <ItemPicker {...itemPicks} />
                <BetAmount money={money} wanted={wanted} onChange={setWanted} />
                <button
                  type="button"
                  onClick={start}
                  disabled={!canStart}
                  className="w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold text-[#2a1636] shadow-lg active:scale-95 disabled:opacity-40"
                >
                  {odds === null ? "동물을 골라 주세요" : `🏁 ${amount} 금화 걸고 출발!`}
                </button>
              </>
            )}
          </div>
        )}

        {/* 결과 */}
        {phase === "result" && outcome && (
          <div className="animate-fade mt-4 flex flex-col gap-3">
            {outcome.photo && <p className="text-center text-sm font-bold text-[#9ad7ff]">📸 사진 판정까지 갔던 아슬아슬한 승부!</p>}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {outcome.order.map((runner, place) => {
                const e = round.entries[runner];
                const mine = placed?.picks.includes(runner);
                return (
                  <div key={runner} className={cx("flex items-center gap-2 rounded-2xl border-2 px-2 py-2", mine ? "border-gold bg-gold/15" : "border-white/15 bg-white/5")}>
                    <span className="text-2xl" aria-hidden="true">
                      {["🥇", "🥈", "🥉", "4️⃣"][place]}
                    </span>
                    <Image src={e.animal.src} alt="" width={e.animal.w} height={e.animal.h} sizes="48px" className="h-auto max-h-9 w-auto max-w-[3rem]" />
                    <span className="text-sm font-bold">{e.animal.name}</span>
                  </div>
                );
              })}
            </div>
            <div className={cx("rounded-2xl border-2 px-4 py-4", outcome.won ? "border-gold bg-gold/20" : "border-white/20 bg-black/30")}>
              <p className={cx("font-hand text-center text-4xl font-bold", outcome.won ? "text-gold" : "text-white/80")}>{outcome.won ? "🎉 적중!" : "아쉬워요…"}</p>
              <p key={outcome.pay} className={cx("animate-pop font-hand mt-1 text-center text-6xl font-bold", outcome.won ? "text-gold" : "text-cherry")}>
                {outcome.won ? `+${outcome.pay - dropped}` : `-${dropped}`}
                <span className="ml-1 text-3xl">골드</span>
              </p>
              <dl className="mx-auto mt-3 grid max-w-xs grid-cols-2 gap-x-4 gap-y-1 text-sm text-white/80">
                <dt>건 금화</dt>
                <dd className="text-right font-bold tabular-nums">{dropped}</dd>
                <dt>배당</dt>
                <dd className="text-right font-bold tabular-nums">{placed?.odds.toFixed(1)}배</dd>
                <dt>받은 금화</dt>
                <dd className="text-right font-bold tabular-nums">{outcome.pay}</dd>
                <dt className="border-t border-white/20 pt-1">남은 금화</dt>
                <dd className="border-t border-white/20 pt-1 text-right font-bold tabular-nums text-gold">{money}</dd>
              </dl>
              {placed?.charm && outcome.won && <p className="mt-2 text-center text-sm font-bold text-[#d9c4ff]">✨ 두 배 부적으로 금화를 두 배 받았어요!</p>}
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

// ---------------------------------------------------------------
// 트랙
// ---------------------------------------------------------------
function stadium(r: number) {
  const { cx, cy, half } = TRACK;
  return `M ${cx - half} ${cy + r} H ${cx + half} A ${r} ${r} 0 0 0 ${cx + half} ${cy - r} H ${cx - half} A ${r} ${r} 0 0 0 ${cx - half} ${cy + r} Z`;
}

function Track({ view, round, picks, flagRunner }: { view: View; round: ReturnType<typeof makeRound>; picks: number[]; flagRunner: number | null }) {
  const { w, h, cx: midX, cy, rIn, laneW } = TRACK;
  const mid = rIn + 1.5 * laneW;
  return (
    <div className="relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#2f6b3a] to-[#1f4d2a] ring-2 ring-gold/60" style={{ aspectRatio: `${w} / ${h}` }}>
      <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* 트랙 바닥 */}
        <path d={stadium(mid)} fill="none" stroke="#e9b44c" strokeWidth={4 * laneW + 1.6} strokeLinejoin="round" />
        <path d={stadium(mid)} fill="none" stroke="#b9683a" strokeWidth={4 * laneW} strokeLinejoin="round" />
        {[1, 2, 3].map((k) => (
          <path key={k} d={stadium(rIn + (k - 0.5) * laneW)} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.35" strokeDasharray="1.6 1.4" />
        ))}
        {/* 안쪽 잔디 */}
        <path d={stadium(rIn - laneW / 2 - 0.2)} fill="#3f8f4d" />
        <text x={midX} y={cy + 1.6} textAnchor="middle" fontSize="5" fill="#fff" fillOpacity="0.55" fontWeight="bold">
          LION DERBY
        </text>
        {/* 레인별 출발선 (바깥 레인은 조금 앞에서 출발) */}
        {[1, 2, 3].map((k) => (
          <rect key={`s${k}`} x={midX - 0.2 + k * START_STAGGER} y={cy + rIn + (k - 0.5) * laneW} width="0.5" height={laneW} fill="#fff" fillOpacity="0.9" />
        ))}
        {/* 결승선 */}
        {Array.from({ length: 8 }, (_, k) => (
          <rect key={k} x={midX - 0.7 + (k % 2) * 0.7} y={cy + rIn - laneW / 2 + (k * 4 * laneW) / 8} width="0.7" height={(4 * laneW) / 8} fill={k % 2 ? "#fff" : "#111"} />
        ))}
        {Array.from({ length: 8 }, (_, k) => (
          <rect key={`b${k}`} x={midX} y={cy + rIn - laneW / 2 + (k * 4 * laneW) / 8} width="0.7" height={(4 * laneW) / 8} fill={k % 2 ? "#111" : "#fff"} />
        ))}
      </svg>

      <p className="pointer-events-none absolute left-[3%] top-[3%] text-[10px] font-bold text-white/70 sm:text-xs">📣🎉🙌📣🎉🙌</p>
      <p className="pointer-events-none absolute right-[3%] top-[3%] text-[10px] font-bold text-white/70 sm:text-xs">🙌🎉📣🙌🎉📣</p>

      {/* 길 위의 이벤트 (가까워지면 보여요) */}
      {view.marks.map((m, i) => {
        const pt = trackPoint(m.runner, m.at);
        return (
          <span key={i} className="animate-pop pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[min(4vw,1.5rem)]" style={{ left: `${(pt.x / w) * 100}%`, top: `${(pt.y / h) * 100}%` }}>
            {EVENT_INFO[m.kind].emoji}
          </span>
        );
      })}

      {/* 꽂아 둔 응원 깃발 (닿기 전까지) */}
      {flagRunner !== null && view.flag === "wait" && (
        <span
          className="pointer-events-none absolute z-[5] aspect-square w-[9%] -translate-x-1/2 -translate-y-[80%]"
          style={{ left: `${(trackPoint(flagRunner, FLAG_AT).x / w) * 100}%`, top: `${(trackPoint(flagRunner, FLAG_AT).y / h) * 100}%` }}
        >
          <span className="absolute inset-0 animate-pulse rounded-full bg-gold/60 blur-md" />
          <Image src={FLAG_SRC} alt="응원 깃발" fill sizes="72px" loading="eager" className="animate-float object-contain" />
          {/* 어느 동물의 깃발인지 번호표 */}
          <span
            className="absolute -bottom-[8%] right-0 grid size-[1.2em] place-items-center rounded-full text-[min(2.6vw,0.8rem)] font-extrabold leading-none text-black ring-2 ring-white"
            style={{ background: LANE_COLORS[flagRunner] }}
          >
            {flagRunner + 1}
          </span>
        </span>
      )}

      {/* 달리는 동물들 */}
      {round.entries.map((e, i) => {
        const pt = trackPoint(i, view.ps[i]);
        const a = pt.angle;
        const flip = Math.abs(a) > 90;
        const rot = flip ? (a > 0 ? a - 180 : a + 180) : a;
        const running = view.count === 0 && view.rank[i] === null && view.ps[i] > 0;
        const mine = picks.includes(i);
        const cheered = flagRunner === i && view.flag === "boost";
        return (
          <div key={e.animal.id} className="pointer-events-none absolute z-10 w-[7%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${(pt.x / w) * 100}%`, top: `${(pt.y / h) * 100}%` }}>
            <div style={{ transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})` }}>
              <div className={cx(running && "animate-walk", "relative")}>
                {running && <span className="absolute -left-[45%] top-1/2 -translate-y-1/2 animate-pulse text-[min(3vw,1rem)] opacity-70">💨</span>}
                <Image src={e.animal.src} alt={e.animal.name} width={e.animal.w} height={e.animal.h} sizes="72px" loading="eager" className="h-auto w-full drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]" />
              </div>
            </div>
            {/* 깃발 효과 중에는 동물이 깃발을 들고 빛나요 */}
            {cheered && (
              <>
                <span className="absolute inset-[-25%] -z-10 animate-pulse rounded-full bg-gold/80 blur-md" />
                <span className="absolute -left-[55%] -top-[75%] aspect-square w-full">
                  <Image src={FLAG_SRC} alt="응원 깃발" fill sizes="72px" loading="eager" className="object-contain" />
                </span>
              </>
            )}
            <span
              className={cx("absolute left-1/2 top-0 grid size-[1.1em] -translate-x-1/2 -translate-y-[90%] place-items-center rounded-full text-[min(2.6vw,0.8rem)] font-extrabold leading-none text-black", mine && "ring-2 ring-white")}
              style={{ background: LANE_COLORS[i] }}
            >
              {view.rank[i] ?? i + 1}
            </span>
          </div>
        );
      })}

      {/* 이벤트 말풍선 */}
      {view.popups.map((p) => {
        const pt = trackPoint(p.runner, view.ps[p.runner]);
        const info = EVENT_INFO[p.kind];
        return (
          <span
            key={p.id}
            className={cx(
              "animate-pop pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[160%] whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow sm:text-xs",
              // 아이템으로 생긴 말풍선은 기본 이벤트와 다른 색이에요
              p.kind === "flag" ? "bg-[#d6203f] text-white ring-2 ring-gold" : "bg-white text-ink",
            )}
            style={{ left: `${(pt.x / w) * 100}%`, top: `${(pt.y / h) * 100}%` }}
          >
            {info.emoji} {p.kind === "flag" ? "아이템! " : ""}
            {info.text}
          </span>
        );
      })}

      {/* 카운트다운 / 출발 / 슬로모션 */}
      {view.count > 0 && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-black/35">
          <span key={view.count} className="animate-pop font-hand text-8xl font-bold text-gold drop-shadow-[0_4px_0_rgba(0,0,0,0.5)]">
            {view.count}
          </span>
        </div>
      )}
      {view.go && (
        <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
          <span className="animate-pop font-hand text-7xl font-bold text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.6)]">출발!</span>
        </div>
      )}
      {view.slow && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[6%] z-30 grid place-items-center">
          <span className="animate-blink rounded-full bg-black/60 px-4 py-1 text-sm font-extrabold text-[#ffe9a8]">🏁 결승선 앞! 슬로우 모션</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------
// 실시간 순위 전광판
// ---------------------------------------------------------------
const ROW_H = 2.1;

function Scoreboard({ view, round, picks, flagRunner }: { view: View; round: ReturnType<typeof makeRound>; picks: number[]; flagRunner: number | null }) {
  // 결승선을 넘은 동물은 도착 순서대로, 나머지는 달린 거리 순서대로
  const order = round.entries
    .map((_, i) => i)
    .sort((a, b) => {
      const ra = view.rank[a];
      const rb = view.rank[b];
      if (ra !== null && rb !== null) return ra - rb;
      if (ra !== null) return -1;
      if (rb !== null) return 1;
      return view.ps[b] - view.ps[a];
    });
  return (
    <div className="mt-3 rounded-2xl border-2 border-gold/60 bg-black/60 px-3 py-2 shadow-[inset_0_0_14px_rgba(255,214,102,0.15)]">
      <p className="mb-1 text-center text-[11px] font-bold tracking-widest text-gold/80">LIVE 순위</p>
      <div className="relative" style={{ height: `${ROW_H * RUNNERS}rem` }}>
        {round.entries.map((e, i) => {
          const rank = order.indexOf(i);
          const mine = picks.includes(i);
          return (
            <div
              key={e.animal.id}
              className={cx("absolute inset-x-0 flex items-center gap-2 rounded-lg px-2 transition-[top] duration-300 ease-out", mine && "bg-gold/20")}
              style={{ top: `${rank * ROW_H}rem`, height: `${ROW_H - 0.15}rem` }}
            >
              <span className="w-6 text-center font-hand text-xl font-bold text-gold">{rank + 1}</span>
              <span className="size-3 shrink-0 rounded-full" style={{ background: LANE_COLORS[i] }} />
              <Image src={e.animal.src} alt="" width={e.animal.w} height={e.animal.h} sizes="32px" className="h-auto max-h-5 w-auto max-w-[2rem]" />
              <span className="flex-1 truncate text-sm font-bold">
                {e.animal.name}
                {mine && <span className="ml-1 text-[11px] text-gold">내 선택</span>}
                {flagRunner === i && <span className="ml-1 text-[11px]">🚩</span>}
              </span>
              <span className="h-1.5 w-1/3 overflow-hidden rounded-full bg-white/15">
                <span className="block h-full rounded-full" style={{ width: `${Math.min(100, view.ps[i] * 100)}%`, background: LANE_COLORS[i] }} />
              </span>
              {view.rank[i] !== null && <span aria-hidden="true">🏁</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
