"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ENDINGS, GAME_TITLE, OPENING, type EndingId, type StoryScene } from "@/data/casino/story";
import { INITIAL, SSR, getServerSnapshot, getSnapshot, newGame, parseState, subscribe, writeState } from "@/lib/casino";
import { cx } from "@/lib/engine";
import { CasinoMap, PRINCESS_SRC } from "./CasinoMap";

const TYPING_MS = 45;
const SUITS = ["♠", "♥", "♦", "♣"];

export default function CasinoGame() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => (raw === SSR || !raw ? INITIAL : parseState(raw)), [raw]);
  /** 새로고침하면 타이틀부터. 맵까지 갔던 판은 "이어하기"로 돌아가요 */
  const [onTitle, setOnTitle] = useState(true);
  const toTitle = () => setOnTitle(true);
  const [ending, setEnding] = useState<EndingId | null>(null);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col sm:max-w-5xl overflow-hidden bg-gradient-to-b from-[#120c2c] via-[#1d1442] to-[#2a1636] text-white shadow-xl">
      <Preload />
      {raw === SSR ? null : ending ? (
        <StoryScreen
          key={ending}
          scenes={ENDINGS[ending]}
          doneLabel="처음 화면으로"
          canSkip={false}
          onDone={() => {
            writeState(INITIAL);
            setEnding(null);
            setOnTitle(true);
          }}
        />
      ) : onTitle || state.phase === "title" ? (
        <TitleScreen
          canContinue={state.phase === "map"}
          onStart={() => {
            writeState(newGame());
            setOnTitle(false);
          }}
          onContinue={() => setOnTitle(false)}
        />
      ) : state.phase === "story" ? (
        <StoryScreen scenes={OPENING} doneLabel="♠ 카지노 입장 ♥" onDone={() => writeState({ ...state, phase: "map" })} />
      ) : (
        <CasinoMap state={state} onExit={toTitle} onEnding={setEnding} />
      )}
    </main>
  );
}

/** 장면이 넘어갈 때 그림이 늦게 뜨지 않게 미리 불러와요 */
function Preload() {
  const images = [
    ...[...new Set([...OPENING, ...Object.values(ENDINGS).flat()].map((s) => s.image))].map((src) => ({ src, w: 1024, h: 576, sizes: "(min-width: 640px) 896px, 448px" })),
    { src: "/casino/lion-dealer-sm.png", w: 350, h: 409, sizes: "80px" },
    { src: "/casino/dealer/punch.png", w: 760, h: 659, sizes: "(min-width: 640px) 576px, 100vw" },
    { src: "/casino/dealer/stomp.png", w: 760, h: 760, sizes: "(min-width: 640px) 576px, 100vw" },
    { src: "/casino/dealer/knockout.png", w: 420, h: 295, sizes: "120px" },
    { src: "/casino/items/merchant.png", w: 362, h: 480, sizes: "80px" },
    ...Object.values(PRINCESS_SRC).map((src) => ({ src, w: 210, h: 408, sizes: "70px" })),
  ];
  return (
    <div className="hidden" aria-hidden="true">
      {images.map((m) => (
        <Image key={m.src} src={m.src} alt="" width={m.w} height={m.h} sizes={m.sizes} loading="eager" />
      ))}
    </div>
  );
}

function Marquee() {
  return (
    <div className="flex justify-center gap-3 text-lg" aria-hidden="true">
      {SUITS.map((s, i) => (
        <span key={s} className={cx("animate-blink", i % 2 ? "text-cherry" : "text-gold")} style={{ animationDelay: `${i * 0.3}s` }}>
          {s}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------
// 타이틀
// ---------------------------------------------------------------
function TitleScreen({ canContinue, onStart, onContinue }: { canContinue: boolean; onStart: () => void; onContinue: () => void }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 sm:max-w-3xl sm:gap-8 px-6 py-10 text-center">
      <div className="w-full overflow-hidden rounded-3xl shadow-2xl ring-4 ring-gold/70">
        <Image
          src="/casino/story-casino.jpg"
          alt="라이언 카지노 입구에 선 공주"
          width={1024}
          height={576}
          sizes="(min-width: 640px) 896px, 448px"
          loading="eager"
          className="h-auto w-full"
        />
      </div>
      <div>
        <Marquee />
        <p className="mt-2 text-sm font-bold tracking-[0.3em] text-gold/80">신도림 왕국 재건 프로젝트</p>
        <h1 className="font-hand mt-1 text-6xl font-bold sm:text-7xl text-gold drop-shadow-[0_3px_0_rgba(0,0,0,0.5)]">{GAME_TITLE}</h1>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold sm:text-2xl text-[#2a1636] shadow-lg shadow-black/40 active:scale-95"
      >
        {canContinue ? "처음부터 하기" : "게임 시작"}
      </button>
      {canContinue && (
        <button
          type="button"
          onClick={onContinue}
          className="-mt-2 w-full rounded-full border-2 border-gold/70 py-3 text-lg font-bold text-gold active:scale-95"
        >
          이어하기
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------
// 오프닝 스토리
// ---------------------------------------------------------------
function StoryScreen({ scenes, doneLabel, onDone, canSkip = true }: { scenes: StoryScene[]; doneLabel: string; onDone: () => void; canSkip?: boolean }) {
  const [index, setIndex] = useState(0);
  const scene = scenes[index];
  const last = index === scenes.length - 1;
  const next = () => (last ? onDone() : setIndex(index + 1));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:max-w-4xl sm:gap-6 sm:pt-6">
      <div className="flex items-center justify-between text-xs font-bold text-white/60">
        <div className="flex gap-1.5">
          {scenes.map((_, i) => (
            <span key={i} className={cx("h-1.5 w-6 rounded-full", i <= index ? "bg-gold" : "bg-white/20")} />
          ))}
        </div>
        {canSkip && (
          <button type="button" onClick={onDone} className="underline underline-offset-4">
            건너뛰기
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4">
        <div className="relative overflow-hidden rounded-3xl shadow-2xl ring-2 ring-gold/50">
          {scene.caption && (
            <p className="animate-pop font-hand absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-center text-3xl font-bold text-gold drop-shadow sm:text-5xl">
              {scene.caption}
            </p>
          )}
          <Image
            key={scene.image}
            src={scene.image}
            alt=""
            width={1024}
            height={576}
            sizes="(min-width: 640px) 896px, 448px"
            loading="eager"
            className="animate-fade h-auto w-full"
          />
        </div>

        <Narration key={index} scene={scene} onNext={next} />

        {/* 버튼이 나타날 때 화면이 밀리지 않게 자리를 미리 잡아 둬요 */}
        <div className="h-16">
          {last && (
            <button
              type="button"
              onClick={onDone}
              className="animate-pop w-full rounded-full bg-gradient-to-b from-[#f3cf6b] to-gold py-4 text-xl font-extrabold sm:text-2xl text-[#2a1636] shadow-lg shadow-black/40 active:scale-95"
            >
              {doneLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** 타이핑 효과. 탭하면 전부 보이고, 다시 탭하면 다음 장면 (부모에서 key 를 바꿔 새로 시작) */
function Narration({ scene, onNext }: { scene: StoryScene; onNext: () => void }) {
  const chars = useMemo(() => Array.from(scene.text), [scene.text]);
  const [n, setN] = useState(0);
  const done = n >= chars.length;

  useEffect(() => {
    if (n >= chars.length) return;
    const id = setTimeout(() => setN((v) => v + 1), TYPING_MS);
    return () => clearTimeout(id);
  }, [n, chars]);

  const shown = chars.slice(0, n).join("");
  return (
    <button
      type="button"
      onClick={() => (done ? onNext() : setN(chars.length))}
      className={cx(
        "relative block min-h-[8.5rem] w-full rounded-3xl px-5 pb-7 pt-6 sm:min-h-[10rem] sm:px-8 sm:pt-8 text-left shadow-xl active:scale-[0.99]",
        scene.speaker ? "border-4 border-[#f29bb6] bg-[#fff0f5] text-ink" : "border-2 border-gold/60 bg-black/40 text-white",
      )}
    >
      {scene.speaker && (
        <span className="absolute -top-4 left-5 rounded-full bg-[#e46f97] px-3 py-0.5 text-sm font-bold text-white shadow">
          {scene.speaker}
        </span>
      )}
      <span
        className={cx(
          "block whitespace-pre-line break-keep leading-relaxed",
          scene.speaker ? "font-hand text-center text-4xl font-bold sm:text-6xl" : "text-[1.05rem] sm:text-2xl",
        )}
      >
        {scene.speaker ? `“${shown}”` : shown}
      </span>
      {done && <span className={cx("animate-blink absolute bottom-2 right-4", scene.speaker ? "text-[#e46f97]" : "text-gold")}>▼</span>}
    </button>
  );
}
