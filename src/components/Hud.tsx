"use client";

import { cx, LAST, puzzles } from "@/lib/engine";

interface HudProps {
  place: string;
  no: number;
  solved: number;
  hintsLeft: number;
  maxHints: number;
  /** 지금까지 틀린 문제 수 */
  wrongCount: number;
  /** 선물 위치 조각 (마지막 문제부터 글자가 보여요. 그 전에는 null) */
  letters: string[] | null;
  onMenu: () => void;
}

/** 위쪽 바: 장소 / 문제 번호 / 오답 수 / 힌트 n/3 / 메뉴 + 모은 조각 */
export function Hud({ place, no, solved, hintsLeft, maxHints, wrongCount, letters, onMenu }: HudProps) {
  return (
    <header className="relative z-30 px-4 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="rounded-full bg-white/80 px-3 py-1 text-sm font-bold text-pine shadow-sm">
          📍 {place} · {no}/{puzzles.length}
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="rounded-full bg-white/80 px-2.5 py-1 text-sm font-bold text-cherry shadow-sm"
            aria-label={"틀린 문제 " + wrongCount + "개"}
          >
            ✖ {wrongCount}
          </span>
          <span
            className={cx(
              "rounded-full px-3 py-1 text-sm font-bold shadow-sm",
              hintsLeft > 0 ? "bg-gold text-ink" : "bg-ink/20 text-ink/60",
            )}
          >
            💡 힌트 {hintsLeft}/{maxHints}
          </span>
          <button
            type="button"
            onClick={onMenu}
            aria-label="메뉴"
            className="h-8 w-8 rounded-full bg-white/80 text-lg leading-none text-ink shadow-sm"
          >
            ⋯
          </button>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-1">
        <span className="mr-1 text-xs text-ink/60">🧩</span>
        {Array.from({ length: LAST }, (_, i) => {
          const got = i < solved;
          return (
            <span
              key={i}
              className={cx(
                "flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-xs font-bold",
                got ? "bg-cherry text-white" : "bg-white/60 text-ink/30",
              )}
            >
              {got ? (letters ? letters[i] || "✦" : "🧩") : "?"}
            </span>
          );
        })}
      </div>
    </header>
  );
}
