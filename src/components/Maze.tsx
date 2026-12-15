"use client";

import { useState } from "react";
import { cx } from "@/lib/engine";

/** 칸을 눌러 길을 이어가요. 마지막 칸을 다시 누르면 한 칸 되돌아가요. */
export function Maze({ grid, onSolved }: { grid: string[]; onSolved: () => void }) {
  const rows = grid.length;
  const cols = grid[0].length;
  const find = (ch: string) => {
    for (let r = 0; r < rows; r++) {
      const c = grid[r].indexOf(ch);
      if (c >= 0) return r * cols + c;
    }
    return 0;
  };
  const start = find("S");
  const goal = find("G");
  const [path, setPath] = useState<number[]>([start]);
  const [msg, setMsg] = useState("");

  const tap = (idx: number) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    if (grid[r][c] === "#") {
      setMsg("앗, 막힌 길이야! 🌲");
      return;
    }
    const pos = path.indexOf(idx);
    if (pos >= 0) {
      setMsg("");
      setPath(pos === path.length - 1 ? (path.length > 1 ? path.slice(0, -1) : path) : path.slice(0, pos + 1));
      return;
    }
    const last = path[path.length - 1];
    const lr = Math.floor(last / cols);
    const lc = last % cols;
    if (Math.abs(lr - r) + Math.abs(lc - c) !== 1) {
      setMsg("지금 있는 칸 바로 옆 칸만 누를 수 있어!");
      return;
    }
    setMsg("");
    setPath([...path, idx]);
    if (idx === goal) onSolved();
  };

  return (
    <div>
      <div className="mx-auto grid max-w-xs gap-1" style={{ gridTemplateColumns: "repeat(" + cols + ", minmax(0, 1fr))" }}>
        {Array.from({ length: rows * cols }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const ch = grid[r][c];
          const onPath = path.includes(idx);
          const isHead = path[path.length - 1] === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => tap(idx)}
              className={cx(
                "flex aspect-square items-center justify-center rounded-lg text-xl shadow-sm transition",
                ch === "#" ? "bg-pine/80" : onPath ? "bg-gold" : "bg-white ring-1 ring-gold/40",
                isHead && "ring-4 ring-cherry",
              )}
              aria-label={ch === "#" ? "벽" : ch === "G" ? "트리" : ch === "S" ? "시작" : "길"}
            >
              {ch === "#" ? "🌲" : ch === "G" ? "🎄" : idx === start ? "🦁" : isHead ? "🦁" : ""}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-cherry">{msg}</span>
        <button type="button" onClick={() => { setPath([start]); setMsg(""); }} className="rounded-full bg-ink/10 px-3 py-1 text-ink/70">
          다시 시작
        </button>
      </div>
    </div>
  );
}
