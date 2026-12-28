"use client";

import { useTypewriter } from "./Typewriter";

/** 역전재판풍 장소/시각 배너 — 타자기로 찍혀 나와요 */
export function LocationBanner({ text }: { text: string }) {
  const { shown, done } = useTypewriter(text, 28);

  return (
    <div className="pointer-events-none absolute left-3 top-3 z-20 max-w-[92%] sm:left-4 sm:top-4">
      <div className="rounded-sm border border-[#c9a227]/80 bg-[#0d1528]/88 px-3 py-1.5 shadow-lg backdrop-blur-[2px]">
        <p className="font-mono text-[11px] font-bold tracking-wide text-[#f5e6b8] sm:text-xs">
          {shown}
          {!done && <span className="animate-blink ml-0.5 text-gold">▌</span>}
        </p>
      </div>
    </div>
  );
}
