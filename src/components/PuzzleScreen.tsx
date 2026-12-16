"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Puzzle } from "@/data/types";
import { answerText, config, cx, fill, normalize, texts } from "@/lib/engine";
import { Assemble } from "./Assemble";
import { Lion } from "./Lion";
import { LockAnswer, ShapeLock } from "./ShapeLock";
import { lockFeedback, type LockShape } from "@/lib/lock";
import { VisualView } from "./Visuals";
import { TreeCount } from "./TreeCount";

/** play: 푸는 중 / correct: 정답 / wrong: 오답(정답 공개, 다음으로) / retry: 마지막 퍼즐 조각 순서 틀림(다시 시도) */
type Phase = "play" | "correct" | "wrong" | "retry";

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
  hintUsed: boolean;
  hintsLeft: number;
  onUseHint: () => void;
  /** 정답을 맞혔거나, 오답 정답공개를 보고 "다음 쪽지로" 를 눌렀을 때 */
  onSolved: () => void;
  /** 이미 틀린 문제인지 (새로고침해도 한 번만 풀 수 있어요) */
  alreadyWrong: boolean;
  /** 이번에 틀렸다고 저장 */
  onWrong: () => void;
  /** 마지막 퍼즐에서 쓰는, 이번 엔딩 단계의 선물 위치 */
  location: string;
  /** 모양 자물쇠의 저장된 시도 기록 */
  lockTries: LockShape[][];
  /** 모양 자물쇠 시도 기록 저장 (failed = 이번 시도로 기회를 다 씀) */
  onLockTries: (tries: LockShape[][], failed: boolean) => void;
}

/** 처음 보여줄 상태 (새로고침해도 결과가 유지되게 저장된 기록으로 판단) */
function initialPhase(puzzle: Puzzle, alreadyWrong: boolean, lockTries: LockShape[][]): Phase {
  if (alreadyWrong) return "wrong";
  if (puzzle.kind === "lock") {
    if (lockTries.some((t) => lockFeedback(t, puzzle.answer).exact === puzzle.slots)) return "correct";
    if (lockTries.length >= puzzle.maxTries) return "wrong";
  }
  return "play";
}

export function PuzzleScreen({
  puzzle,
  index,
  total,
  hintUsed,
  hintsLeft,
  onUseHint,
  onSolved,
  alreadyWrong,
  onWrong,
  location,
  lockTries,
  onLockTries,
}: Props) {
  const [phase, setPhase] = useState<Phase>(() => initialPhase(puzzle, alreadyWrong, lockTries));
  const [askHint, setAskHint] = useState(false);
  const [value, setValue] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [retries, setRetries] = useState(0);
  const limit = puzzle.timeLimitSec ?? 0;
  // 틀릴 수 있는 문제는 글자 입력형, 보기 선택형, 모양 자물쇠(기회 7번)예요. 조각 맞추기는 실패가 없어요.
  const failable = puzzle.kind === "text" || puzzle.kind === "choice" || puzzle.kind === "lock";

  const result = (ok: boolean, timeout = false) => {
    setTimedOut(timeout);
    if (ok) {
      setPhase("correct");
    } else if (failable) {
      onWrong();
      setPhase("wrong");
    } else {
      setRetries((n) => n + 1);
      setPhase("retry");
    }
  };

  const submitText = (e: FormEvent) => {
    e.preventDefault();
    if (puzzle.kind !== "text" || normalize(value) === "") return;
    result(puzzle.answers.some((a) => normalize(a) === normalize(value)));
  };

  const wrongLine =
    puzzle.wrongLines.length > 0
      ? puzzle.wrongLines[(phase === "retry" ? Math.max(0, retries - 1) : index) % puzzle.wrongLines.length]
      : "앗, 아닌가 봐! 다시 한번 해보자!";
  const comfort = texts.wrongComfort[index % texts.wrongComfort.length];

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
        {failable && (
          <p className="mb-2 text-xs font-bold text-cherry">
            {puzzle.kind === "lock" ? "🔒 기회는 " + puzzle.maxTries + "번! 잘 추리해봐~" : "☝️ 기회는 딱 한 번! 신중하게~"}
          </p>
        )}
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
                inputMode={puzzle.numeric ? "numeric" : undefined}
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
          {puzzle.kind === "lock" && (
            <ShapeLock
              puzzle={puzzle}
              tries={lockTries}
              onTries={(t, failed) => onLockTries(t, failed)}
              onSolved={() => setPhase("correct")}
              onFailed={() => setPhase("wrong")}
            />
          )}
          {puzzle.kind === "assemble" && <Assemble location={location} onResult={result} />}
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
        <div className="fixed inset-0 z-40 flex items-end justify-center overflow-y-auto bg-black/40 p-4">
          <div className={cx("max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 text-center shadow-2xl", phase === "correct" ? "animate-pop" : "animate-shake")}>
            <div className={cx("mx-auto rounded-3xl bg-paper p-1", puzzle.visual?.type === "tree" ? "w-24" : "w-40")}>
              <Lion mood={phase === "correct" ? "correct" : "wrong"} className="h-auto w-full" />
            </div>
            {phase === "correct" && (
              <>
                <p className="mt-3 text-xl font-bold text-pine">{puzzle.correctLine}</p>
                {puzzle.kind !== "assemble" && (
                  <p className="mt-2 rounded-xl bg-gold/30 px-3 py-2 text-ink">
                    🧩 비밀 조각 획득! <span className="text-xs text-ink/60">(장소 {String.fromCharCode(65 + index)})</span>
                  </p>
                )}
                {puzzle.explain && (
                  <div className="mt-2 rounded-xl bg-pine/10 px-3 py-2 text-left text-sm leading-relaxed text-ink">
                    {puzzle.explain.map((t, i) => (
                      <p key={i}>{t}</p>
                    ))}
                  </div>
                )}
                {puzzle.visual?.type === "tree" && <TreeCount reveal />}
                <button type="button" onClick={onSolved} className="mt-4 w-full rounded-full bg-cherry py-3 text-lg font-bold text-white shadow">
                  계속하기
                </button>
              </>
            )}
            {phase === "wrong" && (
              <>
                <p className="mt-3 leading-relaxed text-ink">
                  {timedOut ? texts.timeUp : puzzle.kind === "lock" ? "앗, 기회를 다 썼네! 괜찮아, 정답을 알려줄게~" : wrongLine}
                </p>
                <div className="mt-2 rounded-xl bg-gold/30 px-3 py-2 text-ink">
                  {texts.answerReveal.split("{answer}")[0]}
                  {puzzle.kind === "lock" ? <LockAnswer answer={puzzle.answer} /> : <b className="text-cherry">{answerText(puzzle)}</b>}
                  {texts.answerReveal.split("{answer}")[1]}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{comfort}</p>
                {puzzle.explain && (
                  <div className="mt-2 rounded-xl bg-pine/10 px-3 py-2 text-left text-sm leading-relaxed text-ink">
                    {puzzle.explain.map((t, i) => (
                      <p key={i}>{t}</p>
                    ))}
                  </div>
                )}
                {puzzle.visual?.type === "tree" && <TreeCount reveal />}
                <button type="button" onClick={onSolved} className="mt-4 w-full rounded-full bg-gold py-3 text-lg font-bold text-ink shadow">
                  {texts.wrongNext}
                </button>
              </>
            )}
            {phase === "retry" && (
              <>
                <p className="mt-3 leading-relaxed text-ink">{wrongLine}</p>
                <button type="button" onClick={() => setPhase("play")} className="mt-4 w-full rounded-full bg-gold py-3 text-lg font-bold text-ink shadow">
                  다시 풀어볼게
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
