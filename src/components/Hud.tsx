"use client";

import { cx, fragments, LAST, puzzles } from "@/lib/engine";

interface HudProps {
  place: string;
  no: number;
  solved: number;
  hintsLeft: number;
  maxHints: number;
  /** 남은 기회 (하트) */
  heartsLeft: number;
  maxWrong: number;
  onMenu: () => void;
}

/** 위쪽 바: 장소 / 문제 번호 / 남은 기회 ❤️ / 힌트 n/3 / 메뉴 + 모은 조각 */
export function Hud({ place, no, solved, hintsLeft, maxHints, heartsLeft, maxWrong, onMenu }: HudProps) {
  return (
    <header className="relative z-30 px-4 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="rounded-full bg-white/80 px-3 py-1 text-sm font-bold text-pine shadow-sm">
          📍 {place} · {no}/{puzzles.length}
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="flex items-center rounded-full bg-white/80 px-2 py-1 text-sm leading-none shadow-sm"
            aria-label={"남은 기회 " + heartsLeft + "/" + maxWrong}
          >
            {Array.from({ length: maxWrong }, (_, i) => (
              <span key={i} className={i < heartsLeft ? "" : "opacity-25 grayscale"}>
                ❤️
              </span>
            ))}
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
              {got ? fragments[i] || "✦" : "?"}
            </span>
          );
        })}
      </div>
    </header>
  );
}
