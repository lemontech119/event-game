"use client";

import { useState } from "react";
import { compactLocation, cx, fragmentsOf } from "@/lib/engine";

/** 마지막 문제: 모은 조각을 장소 순서대로 눌러서 선물 위치를 완성 (location = 이번 엔딩 단계의 선물 위치) */
export function Assemble({ location, onResult }: { location: string; onResult: (ok: boolean) => void }) {
  const fragments = fragmentsOf(location);
  const expected = compactLocation(location);
  const chips = fragments.map((f, i) => ({ i, f })).filter((x) => x.f !== "");
  // 눈에 띄게 뒤섞은 순서 (랜덤 없이 고정)
  const shuffled = [...chips].sort((a, b) => ((a.i * 5 + 2) % 11) - ((b.i * 5 + 2) % 11));
  const [picked, setPicked] = useState<number[]>([]);
  const complete = picked.length === chips.length;
  const letter = (i: number) => String.fromCharCode(65 + i);
  const joined = picked.map((i) => fragments[i]).join("");

  return (
    <div>
      <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-2xl bg-white p-2 shadow-inner ring-1 ring-gold/40">
        {picked.length === 0 && <span className="px-2 text-sm text-ink/40">여기에 조각이 쌓여요</span>}
        {picked.map((i, n) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked(picked.filter((_, k) => k !== n))}
            className="rounded-xl bg-cherry px-3 py-2 text-lg font-bold text-white shadow"
          >
            {fragments[i]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {shuffled.map(({ i, f }) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={used}
              onClick={() => setPicked([...picked, i])}
              className={cx(
                "flex flex-col items-center rounded-xl px-3 py-1 shadow ring-1 ring-gold/50 transition",
                used ? "bg-ink/10 opacity-40" : "bg-gold/80 active:scale-95",
              )}
            >
              <span className="text-[0.65rem] font-bold text-ink/70">장소 {letter(i)}</span>
              <span className="text-xl font-bold text-ink">{f}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button type="button" onClick={() => setPicked([])} className="rounded-full bg-ink/10 px-4 py-2 text-sm text-ink/70">
          지우기
        </button>
        <button
          type="button"
          disabled={!complete}
          onClick={() => onResult(joined === expected)}
          className="rounded-full bg-cherry px-6 py-2 font-bold text-white shadow disabled:opacity-40"
        >
          확인
        </button>
      </div>
    </div>
  );
}
