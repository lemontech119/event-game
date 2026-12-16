"use client";

import type { SudokuPuzzle } from "@/data/types";
import { cx } from "@/lib/engine";

/** 6×6 스도쿠. 박스 = 2줄 × 3칸 */
export const SUDO_N = 6;

/** 같은 줄/칸/박스 안에서 같은 숫자가 겹친 칸들 */
export function sudokuConflicts(grid: number[]): Set<number> {
  const bad = new Set<number>();
  const groups: number[][] = [];
  for (let r = 0; r < 6; r++) groups.push([0, 1, 2, 3, 4, 5].map((c) => r * 6 + c));
  for (let c = 0; c < 6; c++) groups.push([0, 1, 2, 3, 4, 5].map((r) => r * 6 + c));
  for (let b = 0; b < 6; b++) {
    const br = Math.floor(b / 2) * 2;
    const bc = (b % 2) * 3;
    const g: number[] = [];
    for (let a = 0; a < 2; a++) for (let k = 0; k < 3; k++) g.push((br + a) * 6 + bc + k);
    groups.push(g);
  }
  for (const g of groups) {
    for (let i = 0; i < g.length; i++)
      for (let j = i + 1; j < g.length; j++) {
        if (grid[g[i]] !== 0 && grid[g[i]] === grid[g[j]]) {
          bad.add(g[i]);
          bad.add(g[j]);
        }
      }
  }
  return bad;
}

interface Props {
  puzzle: SudokuPuzzle;
  /** 지금 칸 값 (36칸, 0 = 빈칸). 주어진 숫자 포함 */
  grid: number[];
  selected: number | null;
  onSelect: (i: number | null) => void;
  onChange: (grid: number[]) => void;
  onSubmit: (ok: boolean) => void;
}

export function Sudoku({ puzzle, grid, selected, onSelect, onChange, onSubmit }: Props) {
  const given = puzzle.givens;
  const bad = sudokuConflicts(grid);
  const full = grid.every((v) => v !== 0);

  const put = (v: number) => {
    if (selected === null || given[selected] !== 0) return;
    const next = grid.slice();
    next[selected] = v;
    onChange(next);
  };

  return (
    <div>
      <div className="relative mx-auto w-full max-w-[348px] rounded-2xl bg-white p-1.5 shadow-inner ring-2 ring-pine/40">
        <span className="pointer-events-none absolute -left-2 -top-3 text-lg" aria-hidden>🎄</span>
        <span className="pointer-events-none absolute -right-2 -top-3 text-lg" aria-hidden>🎁</span>
        <div className="grid grid-cols-6 overflow-hidden rounded-xl border-[3px] border-pine">
          {grid.map((v, i) => {
            const r = Math.floor(i / 6);
            const c = i % 6;
            const isGiven = given[i] !== 0;
            const sel = selected === i;
            const conflict = bad.has(i);
            // 박스 경계: 3칸마다 세로 굵은 선, 2줄마다 가로 굵은 선
            return (
              <button
                key={i}
                type="button"
                aria-label={(r + 1) + "줄 " + (c + 1) + "칸" + (v ? " " + v : " 빈칸")}
                disabled={isGiven}
                onClick={() => onSelect(sel ? null : i)}
                className={cx(
                  "flex aspect-square items-center justify-center text-2xl transition",
                  "border-gold/60",
                  c % 3 === 2 && c !== 5 ? "border-r-[3px] border-r-pine" : "border-r",
                  r % 2 === 1 && r !== 5 ? "border-b-[3px] border-b-pine" : "border-b",
                  isGiven ? "bg-[#f3e3c3] font-extrabold text-ink" : "bg-[#fffdf6] font-bold text-[#1d5fa8]",
                  sel && "bg-gold/50 ring-4 ring-inset ring-cherry",
                  conflict && "bg-cherry/20 !text-cherry",
                )}
              >
                {v !== 0 ? v : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* 숫자 패드 */}
      <div className="mx-auto mt-3 grid max-w-[348px] grid-cols-7 gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            type="button"
            disabled={selected === null}
            onClick={() => put(n)}
            className="flex h-12 items-center justify-center rounded-xl bg-white text-2xl font-extrabold text-ink shadow ring-1 ring-gold/60 active:scale-95 disabled:opacity-40"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          disabled={selected === null}
          onClick={() => put(0)}
          aria-label="지우기"
          className="flex h-12 items-center justify-center rounded-xl bg-ink/10 text-xl font-bold text-ink/80 active:scale-95 disabled:opacity-40"
        >
          ⌫
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-ink/60">빈칸을 누른 다음 숫자를 골라줘!</p>

      <button
        type="button"
        disabled={!full}
        onClick={() => onSubmit(grid.every((v, i) => v === puzzle.solution[i]))}
        className="mt-3 w-full rounded-xl bg-cherry py-3 text-lg font-bold text-white shadow disabled:opacity-40"
      >
        다 채웠어! 확인
      </button>
    </div>
  );
}

/** 정답 공개용: 완성된 스도쿠 */
export function SudokuSolution({ puzzle }: { puzzle: SudokuPuzzle }) {
  return (
    <div className="mx-auto mt-2 grid w-full max-w-[240px] grid-cols-6 overflow-hidden rounded-lg border-2 border-pine bg-white">
      {puzzle.solution.map((v, i) => {
        const r = Math.floor(i / 6);
        const c = i % 6;
        return (
          <span
            key={i}
            className={cx(
              "flex aspect-square items-center justify-center border-gold/60 text-base",
              c % 3 === 2 && c !== 5 ? "border-r-2 border-r-pine" : "border-r",
              r % 2 === 1 && r !== 5 ? "border-b-2 border-b-pine" : "border-b",
              puzzle.givens[i] !== 0 ? "bg-[#f3e3c3] font-extrabold text-ink" : "font-bold text-[#1d5fa8]",
            )}
          >
            {v}
          </span>
        );
      })}
    </div>
  );
}
