"use client";

import { useEffect, useState } from "react";
import { TREE_COLS, TREE_TARGET, findRects, treeCells } from "@/lib/tree";
import { cx } from "@/lib/engine";



function bg(kind: "top" | "leaf" | "trunk", r: number, c: number): string {
  if (kind === "top") return "#e0a800";
  if (kind === "trunk") return "#8b5a2b";
  return (r + c) % 2 === 0 ? "#2e7d32" : "#388e3c";
}

interface Props {
  /** 정답을 보여주며 5개의 네모를 하나씩 강조할지 */
  reveal?: boolean;
}

/** 크리스마스 트리 네모 세기. 칸을 누르면 표시되고, 표시한 칸의 합을 보여줘요 */
export function TreeCount({ reveal = false }: Props) {
  const SIZE = reveal ? 32 : 40; // 칸 크기
  const GAP = 3;
  const STEP = SIZE + GAP;
  const TOP = reveal ? 28 : 34; // 별 자리
  const cells = treeCells();
  const rects = findRects(TREE_TARGET);
  const [on, setOn] = useState<Set<string>>(new Set());
  const [show, setShow] = useState(0);

  useEffect(() => {
    if (!reveal) return;
    const id = setInterval(() => setShow((n) => (n + 1) % rects.length), 1600);
    return () => clearInterval(id);
  }, [reveal, rects.length]);

  const sum = cells.filter((c) => on.has(c.r + "," + c.c)).reduce((a, c) => a + c.v, 0);
  const cur = rects[show];
  const inRect = (r: number, c: number) => reveal && r >= cur.r1 && r <= cur.r2 && c >= cur.c1 && c <= cur.c2;
  const width = TREE_COLS * STEP - GAP;
  const height = TOP + 6 * STEP - GAP;

  const rectSum = reveal
    ? cells.filter((c) => inRect(c.r, c.c)).reduce((a, c) => a + c.v, 0)
    : 0;

  return (
    <div className="mt-3">
      <div className="relative mx-auto" style={{ width, height }}>
        <div className="absolute left-1/2 top-0 -translate-x-1/2 text-2xl leading-none" aria-hidden>
          ⭐
        </div>
        {cells.map((cell) => {
          const key = cell.r + "," + cell.c;
          const picked = on.has(key);
          const lit = inRect(cell.r, cell.c);
          return (
            <button
              key={key}
              type="button"
              disabled={reveal}
              aria-pressed={picked}
              aria-label={"숫자 " + cell.v}
              onClick={() =>
                setOn((prev) => {
                  const next = new Set(prev);
                  if (next.has(key)) next.delete(key);
                  else next.add(key);
                  return next;
                })
              }
              className={cx(
                "absolute flex items-center justify-center rounded-lg font-extrabold text-white transition", reveal ? "text-base" : "text-lg",
                picked && !reveal && "outline-4 outline-cherry brightness-125",
                reveal && !lit && "opacity-35",
                lit && "ring-4 ring-cherry",
              )}
              style={{
                left: cell.c * STEP,
                top: TOP + cell.r * STEP,
                width: SIZE,
                height: SIZE,
                background: bg(cell.kind, cell.r, cell.c),
                boxShadow: "inset 0 -2px 0 rgba(0,0,0,.18)",
              }}
            >
              {cell.v}
              {picked && !reveal && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cherry ring-2 ring-white" />}
            </button>
          );
        })}
      </div>

      {reveal ? (
        <div className="mt-3 rounded-2xl bg-white px-3 py-2 text-center text-sm text-ink ring-1 ring-gold/40">
          <p className="font-bold text-cherry">
            네모 {show + 1}/{rects.length} · 합 {rectSum}
          </p>
          <p className="mt-1 text-xs text-ink/70">
            {rects.map((_, i) => (i === show ? "●" : "○")).join(" ")}
          </p>
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-center gap-2">
          <p className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink shadow-sm ring-1 ring-gold/40">
            표시한 칸의 합: <span className={cx("text-lg", sum === TREE_TARGET ? "text-pine" : "text-cherry")}>{sum}</span>
            {sum === TREE_TARGET && on.size > 0 && <span className="ml-1 text-pine">= {TREE_TARGET}!</span>}
          </p>
          <button
            type="button"
            onClick={() => setOn(new Set())}
            disabled={on.size === 0}
            className="rounded-full bg-ink/10 px-3 py-1.5 text-sm text-ink/70 disabled:opacity-40"
          >
            표시 지우기
          </button>
        </div>
      )}
      {!reveal && <p className="mt-2 text-center text-xs text-ink/60">칸을 눌러서 네모를 표시해볼 수 있어</p>}
    </div>
  );
}
