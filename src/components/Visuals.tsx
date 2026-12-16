"use client";

import dynamic from "next/dynamic";
import type { Visual } from "@/data/types";
import { ShapeScales } from "./ShapeScales";
import { NumberRing } from "./NumberRing";
import { TreeCount } from "./TreeCount";

// three.js 는 브라우저에서만 불러와요 (서버 렌더링 X)
const CubeView = dynamic(() => import("./CubeView"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-white/60 text-sm text-ink/50">
      큐브를 쌓는 중…
    </div>
  ),
});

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
    case "ring":
      return <NumberRing items={v.items} />;
    case "tree":
      return <TreeCount />;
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
