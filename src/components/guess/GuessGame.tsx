"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { GameState, HintTier, LionMood, QuestionResult } from "@/data/guess/types";
import { cx } from "@/lib/engine";
import {
  GAME_TITLE,
  INITIAL,
  MAX_SCORE_PER_QUESTION,
  SSR,
  TIME_LIMIT_SEC,
  getServerSnapshot,
  getSnapshot,
  giveUp,
  gradeFor,
  guess,
  lionLine,
  newGame,
  nextQuestion,
  openHint,
  parseState,
  questionById,
  scoreIfSolvedNow,
  shareText,
  subscribe,
  timeUp,
  totalScore,
  writeState,
} from "@/lib/guess";

const LION_SRC: Record<LionMood, string> = {
  idea: "/characters/lion-hint.png",
  thinking: "/characters/guess/lion-thinking.png",
  troll: "/characters/guess/lion-troll.png",
  wrong: "/characters/guess/lion-wrong.png",
  correct: "/characters/guess/lion-correct.png",
  gameover: "/characters/guess/lion-gameover.png",
};

const TIER_LABEL: Record<HintTier, string> = { troll: "억까", vague: "애매", decisive: "결정적" };
const TIER_STYLE: Record<HintTier, string> = {
  troll: "bg-ink/10 text-ink/70",
  vague: "bg-[#dbeafe] text-[#1d4f91]",
  decisive: "bg-gold/40 text-ink",
};

/** 문제당 제한 시간. 마감 시각을 저장해 두니까 새로고침해도 이어져요 */
function Countdown({ deadline, paused, onTimeout }: { deadline: number; paused: boolean; onTimeout: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  const cb = useRef(onTimeout);
  useEffect(() => {
    cb.current = onTimeout;
  });
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const r = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(r);
      if (r <= 0) {
        clearInterval(id);
        cb.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [deadline, paused]);
  const sec = left ?? TIME_LIMIT_SEC;
  const mm = Math.floor(sec / 60);
  const ss = String(sec % 60).padStart(2, "0");
  return (
    <span className={cx("tabular-nums", sec <= 20 && !paused ? "animate-pulse text-cherry" : "text-ink/70")}>
      ⏱ {mm}:{ss}
    </span>
  );
}

function Lion({ mood, className }: { mood: LionMood; className?: string }) {
  return (
    <Image
      src={LION_SRC[mood]}
      alt="라이언"
      width={1024}
      height={1024}
      sizes="240px"
      loading="eager"
      draggable={false}
      className={cx("select-none mix-blend-multiply", className)}
    />
  );
}

/** 표정이 바뀔 때 깜빡이지 않게 미리 불러와요 */
function LionPreload() {
  return (
    <div className="hidden" aria-hidden="true">
      {Object.values(LION_SRC).map((src) => (
        <Image key={src} src={src} alt="" width={1024} height={1024} sizes="240px" loading="eager" />
      ))}
    </div>
  );
}

export default function GuessGame() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => (raw === SSR ? INITIAL : parseState(raw)), [raw]);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-gradient-to-b from-[#eaf3ff] to-[#fff6e6] text-ink shadow-xl">
      <LionPreload />
      {raw === SSR ? null : state.phase === "title" ? (
        <TitleScreen />
      ) : state.phase === "playing" ? (
        <PlayScreen key={state.questionIndex} state={state} />
      ) : (
        <FinalScreen results={state.results} />
      )}
    </main>
  );
}

// ---------------------------------------------------------------
// 타이틀
// ---------------------------------------------------------------
function TitleScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
      <div className="animate-float w-48 rounded-[2rem] bg-white p-2 shadow-xl ring-4 ring-white/80">
        <Lion mood="idea" className="h-auto w-full" />
      </div>
      <div>
        <p className="text-sm font-bold tracking-widest text-[#1d4f91]">억까 스무고개</p>
        <h1 className="font-hand mt-1 text-5xl font-bold text-ink">{GAME_TITLE}</h1>
      </div>
      <div className="w-full rounded-3xl bg-white/80 p-4 text-left text-sm leading-relaxed shadow ring-1 ring-[#bcd4f5]">
        <p className="font-bold text-ink">🃏 규칙</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
          <li>문제는 10개. 뒤집힌 힌트 카드 15장 중에 골라서 열어.</li>
          <li>카드는 매번 섞여 있어서 억까 힌트만 나올 수도 있어!</li>
          <li>
            점수 = <b>20 − 본 힌트 수 − 정답 시도 수</b> (최고 19점)
          </li>
          <li>문제당 제한 시간은 2분! 시간이 지나거나 포기하면 0점.</li>
          <li>10문제 만점은 {10 * MAX_SCORE_PER_QUESTION}점이야.</li>
        </ul>
      </div>
      <button
        type="button"
        onClick={() => writeState(newGame())}
        className="w-full rounded-full bg-cherry py-4 text-xl font-bold text-white shadow-lg active:scale-95"
      >
        시작하기
      </button>
    </div>
  );
}

// ---------------------------------------------------------------
// 플레이
// ---------------------------------------------------------------
function PlayScreen({ state }: { state: GameState }) {
  const q = questionById(state.questionOrder[state.questionIndex]);
  const hints = new Map(q.hints.map((h) => [h.id, h]));
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const total = totalScore(state.results);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const { state: next, outcome } = guess(state, value);
    if (outcome === "empty") return;
    if (outcome === "duplicate") {
      setNotice("그건 아까 틀렸던 답이야! 점수는 안 깎았어~");
    } else {
      setNotice(null);
      setValue("");
    }
    writeState(next);
  };

  return (
    <div className="flex flex-1 flex-col gap-3 px-4 pb-8 pt-4">
      {/* HUD */}
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/80 px-3 py-2 text-xs font-bold shadow-sm ring-1 ring-[#bcd4f5]">
        <span className="rounded-full bg-[#1d4f91] px-2 py-0.5 text-white">
          {state.questionIndex + 1} / {state.questionOrder.length}
        </span>
        <span className="text-cherry">
          {state.settled ? `+${state.settled.score}점 획득` : `지금 맞히면 ${scoreIfSolvedNow(state)}점`}
        </span>
        <Countdown deadline={state.deadline} paused={state.settled !== null} onTimeout={() => writeState(timeUp(state))} />
        <span className="text-ink/70">
          힌트 {state.openedHintIds.length} · 시도 {state.attempts}
        </span>
        <span className="text-ink/70">총 {total}점</span>
      </div>

      {/* 라이언 */}
      <div className="flex items-end gap-2">
        <div className="w-24 shrink-0 rounded-2xl bg-white p-1 shadow">
          <Lion mood={state.mood} className="h-auto w-full" />
        </div>
        <div className="flex-1 rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm leading-relaxed shadow ring-1 ring-[#bcd4f5]">
          {lionLine(state)}
        </div>
      </div>

      {/* 힌트 카드 보드 */}
      <section className="rounded-3xl bg-white/70 p-3 shadow ring-1 ring-[#bcd4f5]">
        <p className="mb-2 text-center text-sm font-bold text-ink">이건 뭘까? 카드를 골라 힌트를 열어 봐!</p>
        <div className="grid grid-cols-5 gap-2">
          {state.cardOrder.map((id, i) => {
            const opened = state.openedHintIds.includes(id);
            return (
              <button
                key={id}
                type="button"
                disabled={opened}
                onClick={() => writeState(openHint(state, id))}
                aria-label={opened ? `${i + 1}번 카드 (열림)` : `${i + 1}번 카드 열기`}
                className={cx(
                  "flex aspect-[3/4] items-center justify-center rounded-xl text-lg font-extrabold shadow transition active:scale-95",
                  opened
                    ? "bg-paper text-ink/30 ring-1 ring-ink/10"
                    : "bg-gradient-to-br from-[#2b64b5] to-[#1d4f91] text-white ring-2 ring-white",
                )}
              >
                {opened ? "✓" : i + 1}
              </button>
            );
          })}
        </div>
      </section>

      {/* 열린 힌트 로그 (최근 것이 위) */}
      {state.openedHintIds.length > 0 && (
        <section className="max-h-56 overflow-y-auto rounded-3xl bg-paper p-3 shadow ring-1 ring-gold/40">
          <ol className="space-y-1.5">
            {[...state.openedHintIds].reverse().map((id) => (
              <li key={id} className="animate-fade flex gap-2 text-[15px] leading-snug">
                <span className="shrink-0 font-bold text-[#1d4f91]">#{state.cardOrder.indexOf(id) + 1}</span>
                <span>{hints.get(id)?.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* 정답 입력 */}
      <section className="rounded-3xl bg-white p-3 shadow ring-1 ring-[#bcd4f5]">
        <form onSubmit={submit} className="flex gap-2">
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setNotice(null);
            }}
            placeholder="정답을 외쳐 봐!"
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="done"
            className="min-w-0 flex-1 rounded-xl border-2 border-[#bcd4f5] bg-white px-4 py-3 text-lg outline-none focus:border-cherry"
          />
          <button type="submit" className="shrink-0 rounded-xl bg-cherry px-4 font-bold text-white shadow active:scale-95">
            정답!
          </button>
        </form>
        {notice && <p className="mt-2 text-sm font-bold text-cherry">{notice}</p>}
        {state.wrongGuesses.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {state.wrongGuesses.map((w) => (
              <span key={w} className="rounded-full bg-ink/10 px-2.5 py-0.5 text-sm text-ink/60 line-through">
                {w}
              </span>
            ))}
          </div>
        )}
        <div className="mt-3 text-right">
          {confirmGiveUp ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <span className="text-ink/70">진짜 포기? 0점이야!</span>
              <button type="button" onClick={() => writeState(giveUp(state))} className="rounded-full bg-ink px-3 py-1 font-bold text-white">
                포기
              </button>
              <button type="button" onClick={() => setConfirmGiveUp(false)} className="rounded-full bg-ink/10 px-3 py-1 text-ink/70">
                아니
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmGiveUp(true)} className="text-sm text-ink/50 underline underline-offset-4">
              모르겠어, 포기할래
            </button>
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={() => writeState(null)}
        className="self-center text-xs text-ink/40 underline underline-offset-4"
      >
        처음 화면으로
      </button>

      {state.settled && <SettleModal state={state} result={state.settled} />}
    </div>
  );
}

// ---------------------------------------------------------------
// 문제 정산
// ---------------------------------------------------------------
function SettleModal({ state, result }: { state: GameState; result: QuestionResult }) {
  const q = questionById(result.questionId);
  const opened = result.openedHintIds.map((id) => q.hints.find((h) => h.id === id)!);
  const missedDecisive = q.hints.filter((h) => h.tier === "decisive" && !result.openedHintIds.includes(h.id));
  const last = state.questionIndex + 1 >= state.questionOrder.length;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center overflow-y-auto bg-black/40 p-3">
      <div className={cx("max-h-[96dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-4 text-center shadow-2xl", result.solved ? "animate-pop" : "animate-shake")}>
        <div className="mx-auto w-32 rounded-3xl bg-paper p-1">
          <Lion mood={state.mood} className="h-auto w-full" />
        </div>
        <p className="mt-2 text-sm text-ink/60">{result.solved ? "정답!" : result.timedOut ? "시간 초과!" : "포기했어…"} 정답은</p>
        <p className="font-hand text-4xl font-bold text-cherry">{q.answer}</p>
        {q.reveal && <p className="mt-1 text-sm text-ink/70">{q.reveal}</p>}

        <div className="mt-3 rounded-2xl bg-[#eaf3ff] px-3 py-2">
          <p className="text-2xl font-extrabold text-ink">+{result.score}점</p>
          <p className="text-xs text-ink/60">
            {result.solved
              ? `20 − 힌트 ${result.hintsOpened}개 − 시도 ${result.attempts}번 = ${result.score}점`
              : result.timedOut
                ? "제한 시간 2분이 지나서 0점"
                : "포기하면 0점"}
          </p>
        </div>

        {opened.length > 0 && (
          <div className="mt-3 text-left">
            <p className="text-xs font-bold text-ink/60">내가 연 힌트</p>
            <ul className="mt-1 space-y-1">
              {opened.map((h) => (
                <li key={h.id} className="flex items-start gap-2 text-sm">
                  <span className={cx("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold", TIER_STYLE[h.tier])}>{TIER_LABEL[h.tier]}</span>
                  <span>{h.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {missedDecisive.length > 0 && (
          <div className="mt-3 text-left">
            <p className="text-xs font-bold text-ink/60">못 뽑은 결정적 힌트</p>
            <ul className="mt-1 space-y-1">
              {missedDecisive.map((h) => (
                <li key={h.id} className="text-sm text-ink/70">
                  💡 {h.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => writeState(nextQuestion(state))}
          className="mt-4 w-full rounded-full bg-cherry py-3 text-lg font-bold text-white shadow"
        >
          {last ? "최종 결과 보기" : "다음 문제"}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// 최종 결과
// ---------------------------------------------------------------
function FinalScreen({ results }: { results: QuestionResult[] }) {
  const total = totalScore(results);
  const max = results.length * MAX_SCORE_PER_QUESTION;
  const grade = gradeFor(total);
  const mood: LionMood = total >= 120 ? "correct" : total >= 40 ? "troll" : "gameover";
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState<string | null>(null);

  const share = async () => {
    const url = `${window.location.origin}/guess`;
    const text = shareText(results, url);
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    // 휴대폰에서는 공유 창, 컴퓨터에서는 복사가 더 자연스러워요
    if (coarse && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: GAME_TITLE, text });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    if (await copyText(text)) {
      setFallback(null);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      return;
    }
    setFallback(text);
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-4 px-4 py-8 text-center">
      <div className="animate-float w-40 rounded-[2rem] bg-white p-2 shadow-xl ring-4 ring-white/80">
        <Lion mood={mood} className="h-auto w-full" />
      </div>
      <p className="text-sm font-bold text-[#1d4f91]">최종 결과</p>
      <p className="text-5xl font-extrabold text-ink">
        {total}
        <span className="text-2xl text-ink/50"> / {max}</span>
      </p>
      <div>
        <p className="font-hand text-4xl font-bold text-cherry">{grade.title}</p>
        <p className="mt-1 text-sm text-ink/70">{grade.comment}</p>
      </div>

      <table className="w-full overflow-hidden rounded-2xl bg-white text-sm shadow ring-1 ring-[#bcd4f5]">
        <thead className="bg-[#eaf3ff] text-xs text-ink/60">
          <tr>
            <th className="py-2">#</th>
            <th className="py-2 text-left">정답</th>
            <th className="py-2">힌트</th>
            <th className="py-2">시도</th>
            <th className="py-2">점수</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={r.questionId} className="border-t border-ink/5">
              <td className="py-1.5 text-ink/50">{i + 1}</td>
              <td className="py-1.5 text-left font-bold">
                {questionById(r.questionId).answer}
                {!r.solved && <span className="ml-1 text-xs font-normal text-ink/50">({r.timedOut ? "시간 초과" : "포기"})</span>}
              </td>
              <td className="py-1.5">{r.hintsOpened}</td>
              <td className="py-1.5">{r.attempts}</td>
              <td className="py-1.5 font-bold text-cherry">{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex w-full gap-2">
        <button type="button" onClick={share} className="flex-1 rounded-full bg-white py-3 font-bold text-ink shadow ring-1 ring-[#bcd4f5]">
          {copied ? "복사했어!" : "결과 공유"}
        </button>
        <button type="button" onClick={() => writeState(newGame())} className="flex-1 rounded-full bg-cherry py-3 font-bold text-white shadow">
          다시 하기
        </button>
      </div>
      {fallback && (
        <label className="w-full text-left text-xs font-bold text-ink/60">
          아래 글을 길게 눌러 복사해 주세요
          <textarea
            readOnly
            value={fallback}
            rows={7}
            className="mt-1 w-full resize-none rounded-2xl bg-white px-3 py-2 text-sm font-medium text-ink shadow ring-1 ring-[#bcd4f5]"
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* 클립보드 권한이 없으면 예전 방식으로 */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
