"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Puzzle } from "@/data/types";
import { config, cx, fill, normalize, texts } from "@/lib/engine";
import { Assemble } from "./Assemble";
import { Lion } from "./Lion";
import { Maze } from "./Maze";
import { VisualView } from "./Visuals";

type Phase = "play" | "wrong" | "correct";

/** 제한 시간 카운트다운 (풀이 중일 때만 렌더링 → 다시 풀 때마다 처음부터) */
function Countdown({ limit, onTimeout }: { limit: number; onTimeout: () => void }) {
  const [left, setLeft] = useState(limit);
  const cb = useRef(onTimeout);
  useEffect(() => {
    cb.current = onTimeout;
  });
  useEffect(() => {
    const end = Date.now() + limit * 1000;
    const id = setInterval(() => {
      const r = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(r);
      if (r <= 0) {
        clearInterval(id);
        cb.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [limit]);
  return <p className={"mt-3 text-center text-sm font-bold " + (left <= 10 ? "text-cherry" : "text-ink/70")}>⏱ 남은 시간 {left}초</p>;
}

interface Props {
  puzzle: Puzzle;
  index: number;
  total: number;
  /** 이 문제를 풀면 받는 조각 ("" 이면 조각 없음) */
  fragment: string;
  hintUsed: boolean;
  hintsLeft: number;
  onUseHint: () => void;
  onSolved: () => void;
  /** 지금 남아 있는 기회 (하트) */
  heartsLeft: number;
  /** 오답이 하나 늘었을 때 호출. 이번 오답으로 게임이 끝나면 true 를 돌려줘요 */
  onWrong: () => boolean;
  /** 마지막 오답 피드백을 닫은 뒤 배드 엔딩으로 */
  onGameOver: () => void;
}

export function PuzzleScreen({
  puzzle,
  index,
  total,
  fragment,
  hintUsed,
  hintsLeft,
  onUseHint,
  onSolved,
  heartsLeft,
  onWrong,
  onGameOver,
}: Props) {
  const [phase, setPhase] = useState<Phase>("play");
  const [wrongCount, setWrongCount] = useState(0);
  const [askHint, setAskHint] = useState(false);
  const [value, setValue] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  // 이번 오답이 마지막 기회였는지 / 기회가 1번 남았는지 (오답 창에 표시)
  const [fatal, setFatal] = useState(false);
  const [warn, setWarn] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const limit = puzzle.timeLimitSec ?? 0;

  const result = (ok: boolean, timeout = false) => {
    setTimedOut(timeout);
    if (ok) {
      setPhase("correct");
    } else {
      // 미로는 result(true) 만 부르므로 오답으로 세지 않아요
      const gameOver = onWrong();
      setFatal(gameOver);
      setWarn(!gameOver && heartsLeft - 1 === 1);
      setWrongCount((n) => n + 1);
      setPhase("wrong");
    }
  };

  const submitText = (e: FormEvent) => {
    e.preventDefault();
    if (puzzle.kind !== "text" || normalize(value) === "") return;
    result(puzzle.answers.some((a) => normalize(a) === normalize(value)));
  };

  const wrongLine =
    puzzle.wrongLines.length > 0
      ? puzzle.wrongLines[(wrongCount - 1 + puzzle.wrongLines.length) % puzzle.wrongLines.length]
      : "앗, 아닌가 봐! 다시 한번 해보자!";

  return (
    <div className="relative z-10 flex flex-1 flex-col gap-3 px-4 pb-8 pt-3">
      <div className="flex items-end gap-2">
        <div className="w-24 shrink-0 rounded-2xl bg-paper p-1 shadow">
          <Lion mood="puzzle" className="h-auto w-full" />
        </div>
        <div className="flex-1 rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm leading-relaxed shadow ring-1 ring-cherry/20">
          {puzzle.intro}
        </div>
      </div>

      <section className="rounded-3xl bg-paper p-4 shadow-lg ring-1 ring-gold/40">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full bg-pine px-2 py-0.5 text-xs font-bold text-white">{puzzle.level}</span>
          <h2 className="font-bold text-ink">
            {index + 1}/{total} · {puzzle.title}
          </h2>
        </div>
        <p className="whitespace-pre-line leading-relaxed text-ink">{puzzle.question}</p>
        {puzzle.visual && <VisualView v={puzzle.visual} />}
        {limit > 0 && phase === "play" && <Countdown limit={limit} onTimeout={() => result(false, true)} />}

        <div className="mt-4">
          {puzzle.kind === "text" && (
            <form onSubmit={submitText} className="flex gap-2">
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={puzzle.placeholder ?? "정답을 입력해줘"}
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="done"
                className="min-w-0 flex-1 rounded-xl border-2 border-gold bg-white px-4 py-3 text-lg text-ink outline-none focus:border-cherry"
              />
              <button type="submit" className="shrink-0 rounded-xl bg-cherry px-5 font-bold text-white shadow active:scale-95">
                확인
              </button>
            </form>
          )}
          {puzzle.kind === "choice" && (
            <div>
              <div className="grid grid-cols-2 gap-2">
                {puzzle.choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPicked(c)}
                    className={cx(
                      "rounded-xl border-2 px-3 py-3 text-lg font-bold shadow-sm transition active:scale-95",
                      picked === c ? "border-cherry bg-cherry text-white" : "border-gold bg-white text-ink",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={picked === null}
                onClick={() => picked !== null && result(picked === puzzle.answer)}
                className="mt-3 w-full rounded-xl bg-cherry py-3 text-lg font-bold text-white shadow disabled:opacity-40"
              >
                이걸로 할래!
              </button>
            </div>
          )}
          {puzzle.kind === "maze" && <Maze grid={puzzle.grid} onSolved={() => result(true)} />}
          {puzzle.kind === "assemble" && <Assemble onResult={result} />}
        </div>
      </section>

      {/* 힌트: 게임 전체에서 config.maxHints 번만! 이미 본 문제의 힌트는 다시 봐도 안 줄어요 */}
      <section className="rounded-3xl bg-white/70 p-3 ring-1 ring-gold/40">
        {hintUsed ? (
          <div className="flex items-center gap-3">
            <div className="w-16 shrink-0 rounded-xl bg-paper p-1">
              <Lion mood="hint" className="h-auto w-full" />
            </div>
            <p className="text-sm leading-relaxed text-ink">💡 {puzzle.hint}</p>
          </div>
        ) : hintsLeft <= 0 ? (
          <div className="flex items-center gap-3">
            <div className="w-16 shrink-0 rounded-xl bg-paper p-1">
              <Lion mood="wrong" className="h-auto w-full" />
            </div>
            <div className="min-w-0 flex-1">
              <button type="button" disabled className="rounded-full bg-ink/15 px-4 py-1.5 text-sm font-bold text-ink/40">
                💡 힌트 0/{config.maxHints}
              </button>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{texts.hintNone}</p>
            </div>
          </div>
        ) : askHint ? (
          <div>
            <p className="text-sm text-ink">{fill(texts.hintAsk)}</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onUseHint();
                  setAskHint(false);
                }}
                className="rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink shadow"
              >
                응, 쓸래 (남은 {hintsLeft}/{config.maxHints})
              </button>
              <button type="button" onClick={() => setAskHint(false)} className="rounded-full bg-ink/10 px-4 py-1.5 text-sm text-ink/70">
                아니야
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAskHint(true)}
            className="w-full rounded-full bg-gold px-4 py-2 font-bold text-ink shadow active:scale-95"
          >
            💡 힌트 보기 ({hintsLeft}/{config.maxHints})
          </button>
        )}
      </section>

      {config.allowSkip && (
        <button type="button" onClick={onSolved} className="self-center text-xs text-ink/40 underline">
          [테스트] 이 문제 건너뛰기
        </button>
      )}

      {phase !== "play" && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4">
          <div className={cx("w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl", phase === "wrong" ? "animate-shake" : "animate-pop")}>
            <div className="mx-auto w-40 rounded-3xl bg-paper p-1">
              <Lion mood={phase === "correct" ? "correct" : "wrong"} className="h-auto w-full" />
            </div>
            {phase === "correct" ? (
              <>
                <p className="mt-3 text-xl font-bold text-pine">{puzzle.correctLine}</p>
                {puzzle.kind !== "assemble" && (
                  <p className="mt-2 rounded-xl bg-gold/30 px-3 py-2 text-ink">
                    🧩 조각 획득! <b className="text-cherry">{fragment || "✦"}</b> <span className="text-xs text-ink/60">(장소 {String.fromCharCode(65 + index)})</span>
                  </p>
                )}
                <button type="button" onClick={onSolved} className="mt-4 w-full rounded-full bg-cherry py-3 text-lg font-bold text-white shadow">
                  계속하기
                </button>
              </>
            ) : (
              <>
                <p className="mt-3 leading-relaxed text-ink">{timedOut ? texts.timeUp : wrongLine}</p>
                {warn && (
                  <p className="mt-3 rounded-xl bg-cherry/10 px-3 py-2 text-sm font-bold text-cherry">💔 {texts.lastChanceWarning}</p>
                )}
                <p className="mt-2 text-xs text-ink/50">
                  남은 기회{" "}
                  {Array.from({ length: config.maxWrong }, (_, i) => (
                    <span key={i} className={i < (fatal ? 0 : heartsLeft - 1) ? "" : "opacity-25 grayscale"}>
                      ❤️
                    </span>
                  ))}
                </p>
                <button
                  type="button"
                  onClick={() => (fatal ? onGameOver() : setPhase("play"))}
                  className="mt-4 w-full rounded-full bg-gold py-3 text-lg font-bold text-ink shadow"
                >
                  {fatal ? texts.gameOverButton : "다시 풀어볼게"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
