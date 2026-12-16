"use client";

import { useState } from "react";
import type { LockPuzzle } from "@/data/types";
import { cx } from "@/lib/engine";
import { LOCK_SHAPES, SHAPE_NAMES, lockFeedback, type LockShape } from "@/lib/lock";

/** 손으로 그린 듯한 모양 (테두리를 살짝 진하게) */
export function ShapeIcon({ s, size = 30 }: { s: LockShape; size?: number }) {
  const common = { strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label={SHAPE_NAMES[s]} className="block">
      {s === "circle" && <circle cx="16" cy="16" r="11.5" fill="#3b82f6" stroke="#1e4fa8" {...common} />}
      {s === "triangle" && <path d="M16.3 4.2 L29 26.6 Q29.4 27.6 28.2 27.6 L4 27.6 Q2.7 27.6 3.2 26.5 Z" fill="#22a55b" stroke="#146c39" {...common} />}
      {s === "square" && <rect x="5" y="5" width="22" height="22" rx="3.5" fill="#f28c1e" stroke="#a95a08" {...common} />}
      {s === "star" && (
        <path
          d="M16 3.2 L19.7 11.6 L28.9 12.5 L22 18.6 L24 27.6 L16 22.9 L8 27.6 L10 18.6 L3.1 12.5 L12.3 11.6 Z"
          fill="#8b5cf6"
          stroke="#5b34b8"
          {...common}
        />
      )}
      {s === "heart" && (
        <path
          d="M16 27.6 C4.5 19 2.2 12.2 6.2 7.7 C9.6 4.1 14 5.6 16 9.1 C18 5.6 22.4 4.1 25.8 7.7 C29.8 12.2 27.5 19 16 27.6 Z"
          fill="#e63946"
          stroke="#9e1f2b"
          {...common}
        />
      )}
    </svg>
  );
}

function Slot({ s, size = 30 }: { s?: LockShape; size?: number }) {
  return (
    <div
      className={cx(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
        s ? "bg-[#fff8ee] shadow-sm ring-1 ring-gold/60" : "border-2 border-dashed border-ink/25 bg-ink/5",
      )}
    >
      {s && <ShapeIcon s={s} size={size} />}
    </div>
  );
}

function Feedback({ guess, answer }: { guess: LockShape[]; answer: LockShape[] }) {
  const { exact, shape } = lockFeedback(guess, answer);
  return (
    <div className="ml-auto min-w-0 flex-1 text-right text-[11px] font-bold leading-snug">
      {exact + shape === 0 ? (
        <div className="text-ink/50">맞는 모양이 하나도 없어</div>
      ) : (
        <>
          {exact > 0 && <div className="text-[#1f8a4c]">● {exact}개는 모양도 자리도 맞음</div>}
          {shape > 0 && <div className="text-[#b8860b]">○ {shape}개는 모양만 맞음</div>}
        </>
      )}
    </div>
  );
}

interface Props {
  puzzle: LockPuzzle;
  /** 저장된 시도 기록 (새로고침해도 남아 있어요) */
  tries: LockShape[][];
  onTries: (tries: LockShape[][], failed: boolean) => void;
  /** 정답을 맞혔을 때 */
  onSolved: () => void;
  /** 기회를 다 썼을 때 */
  onFailed: () => void;
}

export function ShapeLock({ puzzle, tries, onTries, onSolved, onFailed }: Props) {
  const { slots, maxTries, answer } = puzzle;
  const [cur, setCur] = useState<LockShape[]>([]);
  const solved = tries.some((t) => lockFeedback(t, answer).exact === slots);
  const failed = !solved && tries.length >= maxTries;
  const done = solved || failed;
  const left = Math.max(0, maxTries - tries.length);

  const submit = () => {
    if (cur.length !== slots || done) return;
    const next = [...tries, cur];
    onTries(next, lockFeedback(cur, answer).exact !== slots && next.length >= maxTries);
    setCur([]);
    if (lockFeedback(cur, answer).exact === slots) onSolved();
    else if (next.length >= maxTries) onFailed();
  };

  return (
    <div>
      {/* 지금까지의 시도 */}
      {tries.length > 0 && (
        <ol className="flex flex-col gap-1.5">
          {tries.map((t, i) => (
            <li key={i} className="flex items-center gap-1.5 rounded-2xl bg-white/70 px-2 py-1.5 ring-1 ring-gold/40">
              <span className="w-4 shrink-0 text-center text-xs font-bold text-ink/50">{i + 1}</span>
              <div className="flex gap-1">
                {t.map((s, k) => (
                  <div key={k} className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff8ee] ring-1 ring-gold/50">
                    <ShapeIcon s={s} size={24} />
                  </div>
                ))}
              </div>
              <Feedback guess={t} answer={answer} />
            </li>
          ))}
        </ol>
      )}

      {!done && (
        <>
          <p className="my-2 text-center text-sm font-bold text-cherry">남은 기회 {left}번</p>
          {/* 지금 채우는 줄 */}
          <div className="flex items-center gap-1.5 rounded-2xl bg-white/70 px-2 py-2 ring-1 ring-gold/40">
            <span className="w-4 shrink-0 text-center text-xs font-bold text-ink/50">{tries.length + 1}</span>
            <div className="flex flex-1 justify-center gap-2">
              {Array.from({ length: slots }, (_, k) => (
                <Slot key={k} s={cur[k]} />
              ))}
            </div>
            <span className="w-4 shrink-0" />
          </div>

          {/* 모양 버튼 */}
          <div className="mt-3 grid grid-cols-5 gap-2">
            {LOCK_SHAPES.map((s) => (
              <button
                key={s}
                type="button"
                aria-label={SHAPE_NAMES[s]}
                disabled={cur.length >= slots}
                onClick={() => setCur((c) => (c.length < slots ? [...c, s] : c))}
                className="flex aspect-square w-full items-center justify-center rounded-2xl bg-[#fff8ee] shadow-[0_3px_0_#d9c39a] ring-1 ring-gold/60 transition active:translate-y-0.5 active:shadow-none disabled:opacity-50"
              >
                <ShapeIcon s={s} size={38} />
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={cur.length === 0}
              onClick={() => setCur((c) => c.slice(0, -1))}
              className="flex-1 rounded-xl bg-ink/10 py-3.5 text-lg font-bold text-ink/80 active:scale-95 disabled:opacity-40"
            >
              ⌫ 지우기
            </button>
            <button
              type="button"
              disabled={cur.length !== slots}
              onClick={submit}
              className="flex-1 rounded-xl bg-cherry py-3.5 text-lg font-bold text-white shadow active:scale-95 disabled:opacity-40"
            >
              확인
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** 정답 공개용: 정답 모양 4개 */
export function LockAnswer({ answer }: { answer: LockShape[] }) {
  return (
    <span className="mt-1 inline-flex items-center justify-center gap-1.5 align-middle">
      {answer.map((s, k) => (
        <span key={k} className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-gold/60">
          <ShapeIcon s={s} size={30} />
        </span>
      ))}
    </span>
  );
}
