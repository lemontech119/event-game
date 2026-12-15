"use client";

import dynamic from "next/dynamic";
import type { Visual } from "@/data/types";
import { ShapeScales } from "./ShapeScales";

// three.js 는 브라우저에서만 불러와요 (서버 렌더링 X)
const CubeView = dynamic(() => import("./CubeView"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-white/60 text-sm text-ink/50">
      큐브를 쌓는 중…
    </div>
  ),
});

// ---------- 성냥개비 (7-세그먼트) ----------
const SEG: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};
// [x, y, width, height] (숫자 한 칸 = 56 x 100)
const GEO: Record<string, [number, number, number, number]> = {
  a: [10, 2, 36, 8],
  d: [10, 90, 36, 8],
  g: [10, 46, 36, 8],
  f: [2, 10, 8, 36],
  b: [46, 10, 8, 36],
  e: [2, 54, 8, 36],
  c: [46, 54, 8, 36],
};

function Stick({ r }: { r: [number, number, number, number] }) {
  const [x, y, w, h] = r;
  const horizontal = w > h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="#e2b06c" stroke="#a9733a" strokeWidth={1} />
      <circle cx={horizontal ? x + 5 : x + w / 2} cy={horizontal ? y + h / 2 : y + 5} r={5} fill="#d63a2f" />
    </g>
  );
}

function Matchsticks({ equation }: { equation: string }) {
  const chars = Array.from(equation);
  const width = chars.length * 70 - 14;
  return (
    <svg viewBox={"0 0 " + width + " 100"} className="mx-auto h-24 w-full max-w-xs" role="img" aria-label={"성냥개비 식 " + equation}>
      {chars.map((ch, i) => {
        const sticks: [number, number, number, number][] = [];
        if (SEG[ch]) {
          Array.from(SEG[ch]).forEach((s) => sticks.push(GEO[s]));
        } else if (ch === "+") {
          sticks.push([12, 46, 32, 8], [24, 30, 8, 40]);
        } else if (ch === "-") {
          sticks.push([12, 46, 32, 8]);
        } else if (ch === "=") {
          sticks.push([12, 34, 32, 8], [12, 58, 32, 8]);
        }
        return (
          <g key={i} transform={"translate(" + i * 70 + ",0)"}>
            {sticks.map((r, j) => (
              <Stick key={j} r={r} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- 나머지 그림들 ----------
export function VisualView({ v }: { v: Visual }) {
  switch (v.type) {
    case "statements":
      return (
        <ul className="mt-3 space-y-2">
          {v.items.map((it) => (
            <li key={it.who} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-gold/40">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cherry font-bold text-white">
                {it.who}
              </span>
              <span>{it.text}</span>
            </li>
          ))}
        </ul>
      );
    case "shapeScales":
      return <ShapeScales />;
    case "scales":
      return (
        <div className="mt-3 space-y-2">
          {v.rows.map((row, i) => (
            <div key={i} className="flex items-center justify-center gap-2 rounded-2xl bg-white px-3 py-3 shadow-sm ring-1 ring-gold/40">
              <span className="min-w-0 flex-1 text-center text-2xl tracking-wide">{row.left}</span>
              <span className="text-xl">⚖️</span>
              <span className="min-w-0 flex-1 text-center text-2xl tracking-wide">{row.right}</span>
            </div>
          ))}
        </div>
      );
    case "matchsticks":
      return (
        <div className="mt-3 rounded-2xl bg-[#3b2a22] px-3 py-4 shadow-inner">
          <Matchsticks equation={v.equation} />
        </div>
      );
    case "sequence":
      return (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {v.items.map((it, i) => (
            <span
              key={i}
              className={
                "flex h-12 min-w-12 items-center justify-center rounded-xl px-2 text-xl font-bold shadow-sm " +
                (it === "?" ? "bg-cherry text-white" : "bg-white text-ink ring-1 ring-gold/40")
              }
            >
              {it}
            </span>
          ))}
        </div>
      );
    case "cipher":
      return (
        <div className="mt-3 rounded-2xl bg-[#3b2a22] px-3 py-4 text-center shadow-inner">
          <p className="font-mono text-3xl font-bold tracking-[0.35em] text-gold">{v.text}</p>
          <p className="mt-3 break-all font-mono text-[0.7rem] tracking-widest text-white/50">ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
        </div>
      );
    case "cubes":
      return (
        <div className="mt-3">
          <CubeView heights={v.heights} tiltDeg={v.tiltDeg} periodSec={v.periodSec} />
        </div>
      );
    case "clues":
      return (
        <div className="mt-3">
          {v.seats ? (
            <div className="mb-3">
              <div className="flex gap-1">
                {Array.from({ length: v.seats }, (_, i) => (
                  <span key={i} className="flex h-12 flex-1 items-center justify-center rounded-xl bg-white font-bold text-ink/60 shadow-sm ring-1 ring-gold/40">
                    {i + 1}
                  </span>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-xs text-ink/50">
                <span>← 왼쪽</span>
                <span>오른쪽 →</span>
              </div>
            </div>
          ) : null}
          <ol className="space-y-2">
            {v.items.map((it, i) => (
              <li key={i} className="rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-gold/40">
                <span className="mr-2 font-bold text-cherry">단서 {i + 1}</span>
                {it}
              </li>
            ))}
          </ol>
        </div>
      );
  }
}
