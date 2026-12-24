"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import {
  LAYOUTS,
  SPOTS,
  dist,
  placeAt,
  snapToRail,
  spotById,
  standPos,
  stepOnRail,
  walkPath,
  type Dir,
  type MapLayout,
  type Place,
  type Point,
  type SpotId,
} from "@/data/casino/map";
import { itemById } from "@/data/casino/items";
import { PUNCH_GOLD, START_MONEY, STOMP_GOLD, buyItem, formatMoney, ownedItems, revive, spendItem, updateState, writeState, type CasinoState } from "@/lib/casino";
import { cx } from "@/lib/engine";
import { HAPPY_MONEY, JACKPOT_MONEY, type EndingId } from "@/data/casino/story";
import { rollSeed } from "@/data/casino/race";
import { CardGame } from "./CardGame";
import { DiceGame } from "./DiceGame";
import { FeatherModal, MERCHANT_SRC, ShopModal } from "./Merchant";
import { MinesGame } from "./MinesGame";
import { RaceGame } from "./RaceGame";
import { SlotGame } from "./SlotGame";
import { Bulbs, Chip, FLOOR_STYLE, TABLE_ART, VelvetRope } from "./CasinoArt";

type Facing = "front" | "back" | "left" | "right";

export const PRINCESS_SRC: Record<Facing, string> = {
  front: "/casino/princess-front.png",
  back: "/casino/princess-back.png",
  left: "/casino/princess-left.png",
  right: "/casino/princess-right.png",
};

const DIR_FACING: Record<Dir, Facing> = { up: "back", down: "front", left: "left", right: "right" };
const KEY_DIR: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

/** 걷는 속도: 1초에 맵 가로의 몇 % */
const SPEED = 34;

/** 두 번 누른 것으로 치는 간격 (ms) */
const DOUBLE_TAP_MS = 450;

/** 레드 카펫 통로 두께 (%) */
const AISLE_HALF_W = 6;
const CROSS_HALF_H = 2.6;
const CARPET_EDGE = 0.9;

const WIDE_QUERY = "(min-width: 640px)";
function subscribeWide(cb: () => void) {
  const m = window.matchMedia(WIDE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

function facingToward(L: MapLayout, from: Point, to: Point): Facing {
  const dx = to.x - from.x;
  const dy = (to.y - from.y) / L.ratio;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "back" : "front";
}

/** 넓은 화면이면 가로 맵, 휴대폰이면 세로 맵 */
export function CasinoMap({ state, onExit, onEnding }: { state: CasinoState; onExit: () => void; onEnding: (id: EndingId) => void }) {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);
  const L = wide ? LAYOUTS.landscape : LAYOUTS.portrait;
  return <MapView key={wide ? "wide" : "narrow"} L={L} wide={wide} state={state} onExit={onExit} onEnding={onEnding} />;
}

function MapView({ L, wide, state, onExit, onEnding }: { L: MapLayout; wide: boolean; state: CasinoState; onExit: () => void; onEnding: (id: EndingId) => void }) {
  /** 멈춰 있을 때의 위치 (걷는 동안은 아래 rAF 가 DOM 을 직접 움직여요) */
  const [restPos, setRestPos] = useState<Point>(() => standPos(L, state.place));
  const [facing, setFacing] = useState<Facing>("front");
  const [moving, setMoving] = useState(false);
  const [near, setNear] = useState<Place | null>(state.place);
  const [confirmExit, setConfirmExit] = useState(false);
  const [openGame, setOpenGame] = useState<{ id: SpotId; seed: number } | null>(null);
  const [punchOpen, setPunchOpen] = useState(false);
  const [stompOpen, setStompOpen] = useState(false);
  const lastDealerTap = useRef(-Infinity);
  const lastKnockTap = useRef(-Infinity);
  const [shopOpen, setShopOpen] = useState(false);
  const owned = ownedItems(state);
  /** 이 판에서 맵 안내를 아직 안 봤으면 처음 한 번 띄워요 */
  const guideOpen = !state.guideSeen;

  const princess = useRef<HTMLDivElement>(null);
  const pos = useRef(restPos);
  const queue = useRef<Point[]>([]);
  const keys = useRef<Dir[]>([]);
  const facingRef = useRef(facing);
  /** 창이 떠 있는 동안에는 공주가 움직이지 않아요 */
  const blocked = !!openGame || confirmExit || punchOpen || stompOpen || shopOpen || guideOpen || state.money < 1;
  const latest = useRef({ state, near, moving, blocked });
  useEffect(() => {
    latest.current = { state, near, moving, blocked };
  });

  // 걷기: 방향키를 누르고 있거나, 클릭한 곳까지 경로가 남아 있으면 매 프레임 조금씩
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let wasMoving = false;
    const turn = (f: Facing) => {
      if (facingRef.current === f) return;
      facingRef.current = f;
      setFacing(f);
    };
    const frame = (now: number) => {
      const step = SPEED * Math.min(0.05, (now - last) / 1000);
      last = now;
      let p = pos.current;
      let moved = false;
      const dir = keys.current[keys.current.length - 1];
      if (dir) {
        queue.current = [];
        const r = stepOnRail(L, p, dir, step);
        if (r.pos.x !== p.x || r.pos.y !== p.y) {
          p = r.pos;
          moved = true;
          turn(DIR_FACING[r.facing]);
        }
      } else if (queue.current.length) {
        const t = queue.current[0];
        const d = dist(L, p, t);
        if (d > 0) turn(facingToward(L, p, t));
        if (d <= step) {
          p = t;
          queue.current.shift();
        } else {
          const k = step / d;
          p = { x: p.x + (t.x - p.x) * k, y: p.y + (t.y - p.y) * k };
        }
        moved = true;
      }
      if (moved) {
        pos.current = p;
        const el = princess.current;
        if (el) {
          el.style.left = `${p.x}%`;
          el.style.top = `${p.y}%`;
        }
      }
      if (moved !== wasMoving) {
        wasMoving = moved;
        setMoving(moved);
        if (!moved) {
          setRestPos(p);
          const place = placeAt(L, p);
          setNear(place);
          if (place === "entrance") setConfirmExit(true);
          if (place) {
            turn("front");
            const s = latest.current.state;
            if (place !== s.place) writeState({ ...s, place });
          }
        } else {
          setNear(null);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [L]);

  // 키보드: 방향키 / WASD 로 걷고, 테이블 옆에서 Enter·Space 로 게임 열기
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (latest.current.blocked) return;
      const dir = KEY_DIR[e.key];
      if (dir) {
        e.preventDefault();
        if (!keys.current.includes(dir)) keys.current.push(dir);
        return;
      }
      const { near: n, moving: m } = latest.current;
      if ((e.key === "Enter" || e.key === " ") && !m && n && n !== "entrance") {
        e.preventDefault();
        setOpenGame({ id: n, seed: rollSeed() });
      }
    };
    const up = (e: KeyboardEvent) => {
      const dir = KEY_DIR[e.key];
      if (dir) keys.current = keys.current.filter((d) => d !== dir);
    };
    const reset = () => {
      keys.current = [];
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
    };
  }, []);

  // 금화가 0개가 되거나 5000개를 넘으면 게임이 끝나요 (게임 창을 닫은 뒤에)
  const hasFeather = owned.includes("feather");
  const askFeather = !openGame && !punchOpen && !stompOpen && state.money < 1 && hasFeather;
  useEffect(() => {
    if (openGame || punchOpen || stompOpen) return;
    if (state.money < 1) {
      // 부활의 깃털이 있으면 끝내기 전에 먼저 물어봐요
      if (!hasFeather) onEnding("bankrupt");
    } else if (state.money >= JACKPOT_MONEY) onEnding("jackpot");
  }, [openGame, punchOpen, stompOpen, state.money, hasFeather, onEnding]);

  const goTo = (target: Point) => {
    keys.current = [];
    queue.current = walkPath(L, pos.current, target);
  };

  // 딜러 라이언 더블 클릭 (휴대폰에서는 두 번 톡톡)
  const tapDealer = (e: MouseEvent<HTMLButtonElement>) => {
    const gap = e.timeStamp - lastDealerTap.current;
    lastDealerTap.current = e.timeStamp;
    if (gap > DOUBLE_TAP_MS || state.punched) return;
    keys.current = [];
    queue.current = [];
    writeState({ ...state, money: state.money + PUNCH_GOLD, punched: true });
    setPunchOpen(true);
  };

  // 뻗은 딜러: 두 번 → 밟기(+10), 또 두 번 → 쫓겨나기 숨겨진 엔딩
  const tapKnockedDealer = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const gap = e.timeStamp - lastKnockTap.current;
    lastKnockTap.current = e.timeStamp;
    if (gap > DOUBLE_TAP_MS) return;
    keys.current = [];
    queue.current = [];
    if (!state.stomped) {
      writeState({ ...state, money: state.money + STOMP_GOLD, stomped: true });
      setStompOpen(true);
      return;
    }
    onEnding("kicked");
  };

  const openShop = () => {
    keys.current = [];
    queue.current = [];
    setShopOpen(true);
  };

  /** 게임 창에 넘겨 주는 것들 — 배팅/정산으로 금화가 바뀌면 이 판에 플레이한 걸로 표시 */
  const gameProps = {
    money: state.money,
    onMoney: (money: number) => updateState((s) => ({ ...s, money, played: true })),
    onClose: () => setOpenGame(null),
    items: owned,
    onUseItem: (id: Parameters<typeof spendItem>[1]) => updateState((s) => spendItem(s, id)),
  };

  /** 출구로 나갈 때: 노도박이면 숨겨진 건전 엔딩, 아니면 금화로 해피/새드 */
  const exitEnding = (): EndingId => {
    if (!state.played && state.money === START_MONEY && !state.punched && !state.stomped) return "wholesome";
    return state.money >= HAPPY_MONEY ? "happy" : "sad";
  };

  const clickTable = (id: SpotId) => {
    if (!moving && near === id) setOpenGame({ id, seed: rollSeed() });
    else goTo(L.spots[id].stand);
  };

  /** 출구 문: 입구에 서 있으면 바로 확인 창, 아니면 입구까지 걸어가요 */
  const clickDoor = () => {
    if (!moving && near === "entrance") setConfirmExit(true);
    else goTo(L.entrance);
  };

  const dismissGuide = () => updateState((s) => ({ ...s, guideSeen: true }));

  const clickFloor = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    goTo(snapToRail(L, { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }));
  };

  const arrived = !moving && near && near !== "entrance" ? spotById(near) : null;
  const carpet = [
    { x: L.aisleX - AISLE_HALF_W, y: L.cross[0].y - CROSS_HALF_H, w: AISLE_HALF_W * 2, h: 100 },
    ...L.cross.map((c) => ({ x: c.from, y: c.y - CROSS_HALF_H, w: c.to - c.from, h: CROSS_HALF_H * 2 })),
  ];

  return (
    <div
      className="mx-auto flex w-full flex-1 flex-col justify-center gap-3 px-3 pb-6 pt-3"
      style={{ maxWidth: `min(100%, calc((100dvh - 13rem) * ${L.ratio}))` }}
    >
      {/* 지갑 */}
      <div className="flex items-center justify-between rounded-2xl border-2 border-gold/60 bg-black/40 px-4 py-2.5 shadow-lg">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            👛
          </span>
          <span className="text-xs font-bold leading-tight text-gold/80">
            공주의
            <br />
            남은 돈
          </span>
        </div>
        {owned.length > 0 && (
          <ul className="mx-1 flex min-w-0 flex-1 flex-wrap justify-center gap-0.5" aria-label="가진 아이템">
            {owned.map((id) => (
              <li key={id} className="relative size-6 sm:size-9" title={`${itemById(id).name}: ${itemById(id).desc}`}>
                <Image src={itemById(id).src} alt={itemById(id).name} fill sizes="36px" loading="eager" className="object-contain" />
              </li>
            ))}
          </ul>
        )}
        <p className="font-hand flex items-center gap-2 text-4xl font-bold tabular-nums text-gold"><span className="text-3xl" aria-hidden="true">🪙</span>{formatMoney(state.money)}</p>
      </div>

      {/* 카지노 맵 */}
      <div
        onClick={clickFloor}
        className="relative w-full cursor-pointer overflow-hidden rounded-3xl shadow-2xl ring-4 ring-gold/70"
        style={{ ...FLOOR_STYLE, aspectRatio: L.ratio }}
      >
        {/* 벽 + 네온 간판 */}
        <div
          className="absolute inset-x-0 top-0 border-b-4 border-gold/80 bg-gradient-to-b from-[#14060c] to-[#2e0b16] shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
          style={{ height: `${L.sign.h}%` }}
        >
          <Bulbs count={L.sign.bulbs} className="px-3 pt-1.5" />
          <p
            className="font-hand mt-0.5 text-center font-bold leading-none tracking-wider text-[#ffe9a8]"
            style={{ fontSize: L.sign.font, textShadow: "0 0 6px #ffcf4a, 0 0 14px #e9b44c, 0 0 24px #c0392b" }}
          >
            ♠ LION CASINO ♥
          </p>
          <Bulbs count={L.sign.bulbs} className="absolute inset-x-0 bottom-1.5 px-3" />
        </div>

        {/* 레드 카펫 통로 */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {carpet.map((c, i) => (
            <rect key={`edge-${i}`} x={c.x - CARPET_EDGE} y={c.y - CARPET_EDGE} width={c.w + CARPET_EDGE * 2} height={c.h + CARPET_EDGE * 2} fill="#e9b44c" />
          ))}
          {carpet.map((c, i) => (
            <rect key={`run-${i}`} x={c.x} y={c.y} width={c.w} height={c.h} fill="#b3122e" />
          ))}
        </svg>

        {/* 바닥 칩 */}
        {L.chips.map((c, i) => (
          <Chip
            key={i}
            color={c.color}
            className="pointer-events-none absolute"
            style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, transform: `rotate(${c.rotate}deg)` }}
          />
        ))}

        {/* 테이블 조명 */}
        {SPOTS.map((s) => (
          <div
            key={`light-${s.id}`}
            className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${L.spots[s.id].x}%`,
              top: `${L.spots[s.id].y}%`,
              width: `${L.tableW * 1.35}%`,
              background: "radial-gradient(circle, rgba(255,214,102,0.28), transparent 65%)",
            }}
          />
        ))}

        {/* 입구 · 출구 (눌러서 나가기) — 라벨은 문 안쪽에 두어 공주 발과 안 겹치게 */}
        <button
          type="button"
          onClick={clickDoor}
          aria-label={!moving && near === "entrance" ? "나가기 확인" : "출구로 이동"}
          className="absolute bottom-0 left-1/2 z-20 h-[8%] -translate-x-1/2 touch-manipulation active:scale-95"
          style={{ width: `${L.door.w}%` }}
        >
          <span className="flex h-full w-full overflow-hidden rounded-t-[40%] border-x-4 border-t-4 border-gold bg-gradient-to-b from-[#ffcf4a] to-[#a87b22] shadow-[0_0_18px_rgba(255,214,102,0.6)]">
            <span className="flex flex-1 items-center justify-end border-r-2 border-[#6b4a12] pr-1">
              <span className="block h-[40%] w-1 rounded-full bg-[#6b4a12]" />
            </span>
            <span className="flex flex-1 items-center pl-1">
              <span className="block h-[40%] w-1 rounded-full bg-[#6b4a12]" />
            </span>
          </span>
          <span className="pointer-events-none absolute left-1/2 top-[42%] z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-gold/70 bg-black/80 px-2 py-0.5 text-[10px] font-bold text-[#ffe9a8] shadow sm:text-xs">
            출구 · 나가기
          </span>
        </button>
        <VelvetRope className="pointer-events-none absolute bottom-[1%]" style={{ left: `${50 - L.door.w / 2 - L.door.rope - 1}%`, width: `${L.door.rope}%` }} />
        <VelvetRope className="pointer-events-none absolute bottom-[1%]" style={{ left: `${50 + L.door.w / 2 + 1}%`, width: `${L.door.rope}%` }} />

        {/* 딜러 라이언: 뻗은 뒤에도 두 번 누르면 밟기 → 또 두 번이면 쫓겨나기 */}
        <div className="absolute z-20" style={{ left: `${L.dealer.left}%`, top: `${L.dealer.top}%`, width: `${state.punched ? L.dealer.w * 1.5 : L.dealer.w}%` }}>
          {state.punched ? (
            <button type="button" onClick={tapKnockedDealer} aria-label="뻗어 버린 딜러 라이언" className="block w-full touch-manipulation select-none">
              <Image src="/casino/dealer/knockout.png" alt="뻗어 버린 딜러 라이언" width={420} height={295} sizes="120px" loading="eager" draggable={false} className="h-auto w-full drop-shadow-[0_4px_3px_rgba(0,0,0,0.5)]" />
            </button>
          ) : (
            <>
              {near === "entrance" && !moving && (
                <div
                  className={cx(
                    "animate-pop pointer-events-none absolute whitespace-nowrap rounded-2xl bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink shadow-lg",
                    L.dealer.bubble === "below" ? "left-0 top-full mt-0.5 rounded-tl-sm" : "left-full top-[15%] ml-1 rounded-bl-sm",
                  )}
                >
                  어서 오세요, 공주님! ♠
                </div>
              )}
              <button type="button" onClick={tapDealer} aria-label="딜러 라이언" className="block w-full touch-manipulation select-none">
                <Image src="/casino/lion-dealer-sm.png" alt="" width={350} height={409} sizes="80px" loading="eager" draggable={false} className="h-auto w-full drop-shadow-[0_4px_3px_rgba(0,0,0,0.5)]" />
              </button>
            </>
          )}
        </div>

        {/* 아이템 상인 */}
        <button
          type="button"
          onClick={openShop}
          aria-label="아이템 상인"
          className="absolute z-20 flex flex-col items-center active:scale-95"
          style={{ right: `${L.merchant.right}%`, top: `${L.merchant.top}%`, width: `${L.merchant.w}%` }}
        >
          <Image src={MERCHANT_SRC} alt="" width={362} height={480} sizes="80px" loading="eager" className="h-auto w-full drop-shadow-[0_0_8px_rgba(185,140,255,0.8)]" />
          <span className="-mt-1 whitespace-nowrap rounded-full border border-[#b98cff] bg-black/80 px-2 py-0.5 text-[10px] font-bold text-[#e6d8ff] shadow sm:text-xs">아이템 상인</span>
        </button>

        {/* 게임 테이블 */}
        {SPOTS.map((s) => {
          const active = arrived?.id === s.id;
          const Art = TABLE_ART[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => clickTable(s.id)}
              aria-label={active ? `${s.name} 열기` : `${s.name}(으)로 이동`}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center active:scale-95"
              style={{ left: `${L.spots[s.id].x}%`, top: `${L.spots[s.id].y}%`, width: `${L.tableW}%` }}
            >
              <span
                className={cx(
                  "block aspect-square w-[80%] transition",
                  active ? "drop-shadow-[0_0_10px_rgba(255,214,102,0.95)]" : "drop-shadow-[0_6px_4px_rgba(0,0,0,0.55)]",
                )}
              >
                <Art />
              </span>
              <span
                className={cx(
                  "-mt-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold shadow sm:text-xs",
                  active ? "animate-pulse border-white bg-gold text-[#2a1636]" : "border-gold/70 bg-black/75 text-[#ffe9a8]",
                )}
              >
                {s.name}
              </span>
            </button>
          );
        })}

        {/* 공주 */}
        <div
          ref={princess}
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: `${restPos.x}%`, top: `${restPos.y}%`, width: `${L.princessW}%` }}
        >
          <div className={cx("drop-shadow-[0_4px_3px_rgba(0,0,0,0.45)]", moving && "animate-walk")}>
            <Image src={PRINCESS_SRC[facing]} alt="공주" width={210} height={408} sizes="70px" loading="eager" className="h-auto w-full" />
          </div>
        </div>
      </div>

      {/* 도착한 테이블 안내 */}
      <div className="min-h-[4.5rem]">
        {arrived ? (
          <div key={arrived.id} className="animate-fade flex items-center gap-3 rounded-2xl border-2 border-gold/60 bg-black/40 px-4 py-3">
            <span className="text-3xl" aria-hidden="true">
              {arrived.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-gold">{arrived.name}</p>
              <p className="truncate text-xs text-white/70">{arrived.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpenGame({ id: arrived.id, seed: rollSeed() })}
              className="shrink-0 rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold px-4 py-2 font-extrabold text-[#2a1636] shadow active:scale-95"
            >
              게임 열기{wide && <span className="ml-1 text-xs font-bold opacity-60">Enter</span>}
            </button>
          </div>
        ) : (
          <p className="pt-3 text-center text-sm text-white/50">
            {moving ? "총총총…" : wide ? "테이블이나 카펫을 클릭하거나, 방향키로 공주를 움직여 봐요" : "테이블이나 카펫을 누르면 공주가 걸어가요"}
          </p>
        )}
      </div>

      <button type="button" onClick={onExit} className="self-center text-xs text-white/40 underline underline-offset-4">
        처음 화면으로
      </button>

      {guideOpen && <GuideModal onClose={dismissGuide} />}

      {confirmExit && !openGame && !guideOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
          <div className="animate-pop w-full max-w-sm rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-6 text-center text-white shadow-2xl">
            <p className="text-5xl" aria-hidden="true">
              🚪
            </p>
            <p className="font-hand mt-2 text-4xl font-bold text-gold">게임을 종료하겠습니까?</p>
            <p className="mt-2 break-keep text-sm text-white/70">
              지금 가진 금화 <b className="text-gold">{state.money.toLocaleString("ko-KR")}개</b>로 카지노를 나가요. 나가면 결말이 나와요.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmExit(false)} className="rounded-full bg-white/15 py-3 font-bold active:scale-95">
                더 할래요
              </button>
              <button
                type="button"
                onClick={() => onEnding(exitEnding())}
                className="rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3 font-extrabold text-[#2a1636] active:scale-95"
              >
                나갈래요
              </button>
            </div>
          </div>
        </div>
      )}

      {punchOpen && <PunchModal onClose={() => setPunchOpen(false)} />}

      {stompOpen && <StompModal onClose={() => setStompOpen(false)} />}

      {shopOpen && <ShopModal state={state} onBuy={(id) => updateState((s) => buyItem(s, id))} onClose={() => setShopOpen(false)} />}

      {askFeather && <FeatherModal onUse={() => updateState(revive)} onGiveUp={() => onEnding("bankrupt")} />}

      {openGame &&
        (openGame.id === "race" ? (
          <RaceGame initialSeed={openGame.seed} {...gameProps} />
        ) : openGame.id === "dice" ? (
          <DiceGame {...gameProps} />
        ) : openGame.id === "card" ? (
          <CardGame {...gameProps} />
        ) : openGame.id === "slot" ? (
          <SlotGame {...gameProps} />
        ) : openGame.id === "mines" ? (
          <MinesGame {...gameProps} />
        ) : (
          <GameModal id={openGame.id} onClose={() => setOpenGame(null)} />
        ))}
    </div>
  );
}

/** 카지노 맵에 처음 들어올 때 한 번 보여주는 안내 */
function GuideModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="카지노 안내">
      <div className="animate-pop w-full max-w-sm rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-6 text-center text-white shadow-2xl">
        <p className="text-5xl" aria-hidden="true">
          ♠
        </p>
        <p className="font-hand mt-2 text-4xl font-bold text-gold">라이언 카지노</p>
        <ul className="mt-4 space-y-2.5 break-keep text-left text-sm leading-relaxed text-white/80">
          <li className="flex gap-2">
            <span className="shrink-0 text-gold" aria-hidden="true">
              ·
            </span>
            <span>테이블을 눌러 게임을 하고 금화를 모아 보세요.</span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-gold" aria-hidden="true">
              ·
            </span>
            <span>
              아래쪽 <b className="text-gold">출구 · 나가기</b> 문으로 나가면 게임이 끝나고, 지금 가진 금화로 결말이 나와요.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-gold" aria-hidden="true">
              ·
            </span>
            <span>금화가 0개가 되거나 5,000개에 도달하면 자동으로 끝나요.</span>
          </li>
        </ul>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="mt-5 w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3 font-extrabold text-[#2a1636] shadow-lg active:scale-95"
        >
          알겠어요
        </button>
      </div>
    </div>
  );
}

/** 공주님의 한 방 */
function PunchModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4" role="dialog" aria-modal="true">
      <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
        <div className="animate-pop w-full">
          <div className="animate-shake">
            <Image src="/casino/dealer/punch.png" alt="공주님이 딜러 라이언을 때리는 모습" width={760} height={659} sizes="(min-width: 640px) 576px, 100vw" loading="eager" className="mx-auto h-auto max-h-[60dvh] w-full object-contain" />
          </div>
        </div>
        <p className="animate-pop break-keep rounded-2xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] px-5 py-4 text-lg font-bold text-white shadow-2xl">
          공주님이 라이언을 때려서 금화를 얻었습니다. <span className="whitespace-nowrap text-gold">(+{PUNCH_GOLD})</span>
        </p>
        <button type="button" onClick={onClose} autoFocus className="w-full max-w-xs rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3 font-extrabold text-[#2a1636] shadow-lg active:scale-95">
          확인
        </button>
      </div>
    </div>
  );
}

/** 공주님의 추가 한 발 */
function StompModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4" role="dialog" aria-modal="true">
      <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
        <div className="animate-pop w-full">
          <div className="animate-shake">
            <Image src="/casino/dealer/stomp.png" alt="공주님이 쓰러진 딜러 라이언을 밟는 모습" width={760} height={760} sizes="(min-width: 640px) 576px, 100vw" loading="eager" className="mx-auto h-auto max-h-[60dvh] w-full object-contain" />
          </div>
        </div>
        <p className="animate-pop break-keep rounded-2xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] px-5 py-4 text-lg font-bold text-white shadow-2xl">
          공주님이 쓰러진 라이언을 밟아 숨겨둔 금화를 더 챙겼습니다. <span className="whitespace-nowrap text-gold">(+{STOMP_GOLD})</span>
        </p>
        <button type="button" onClick={onClose} autoFocus className="w-full max-w-xs rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-3 font-extrabold text-[#2a1636] shadow-lg active:scale-95">
          확인
        </button>
      </div>
    </div>
  );
}

/** 게임 자리 (게임은 하나씩 여기에 붙여요) */
function GameModal({ id, onClose }: { id: SpotId; onClose: () => void }) {
  const s = spotById(id);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="animate-pop w-full max-w-sm rounded-3xl border-4 border-gold bg-gradient-to-b from-[#2a1636] to-[#120c2c] p-6 text-center text-white shadow-2xl">
        <p className="text-6xl" aria-hidden="true">
          {s.emoji}
        </p>
        <p className="font-hand mt-2 text-4xl font-bold text-gold">{s.name}</p>
        <p className="mt-1 text-sm text-white/70">{s.desc}</p>
        <p className="mt-5 rounded-2xl bg-white/10 px-3 py-3 text-sm">🚧 아직 준비 중인 게임이에요</p>
        <button type="button" onClick={onClose} className="mt-5 w-full rounded-full bg-white/15 py-3 font-bold active:scale-95">
          닫기
        </button>
      </div>
    </div>
  );
}
