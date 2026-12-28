"use client";

import type { Hotspot } from "@/data/tteokguk/types";
import { cx } from "@/lib/engine";

/** 금색 돋보기 핫스팟 — 영역 중심의 고정 크기 버튼 (겹침·오탭 방지) */
export function HotspotLayer({
  hotspots,
  onSelect,
  obtained,
}: {
  hotspots: Hotspot[];
  onSelect: (h: Hotspot) => void;
  obtained?: Set<string>;
}) {
  return (
    <div className="absolute inset-0 z-10">
      {hotspots.map((h) => {
        const done = h.evidenceId ? obtained?.has(h.evidenceId) : false;
        const cxPct = h.x + h.w / 2;
        const cyPct = h.y + h.h / 2;
        return (
          <button
            key={h.id}
            type="button"
            aria-label={h.label}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(h);
            }}
            className={cx(
              "absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-lg transition active:scale-90",
              done
                ? "border-[#e8c56a]/45 bg-[#1a2744]/40 text-[#e8c56a]/55"
                : "animate-tteokguk-pulse border-[#f5d76e] bg-[#f5d76e]/35 text-[#fff8e7] shadow-[0_0_14px_rgba(245,215,110,0.65)]",
            )}
            style={{
              left: `${cxPct}%`,
              top: `${cyPct}%`,
              zIndex: h.z ?? 1,
            }}
            title={h.label}
          >
            <span className="pointer-events-none drop-shadow">{h.kind === "closeup" ? "🔍" : "✨"}</span>
          </button>
        );
      })}
    </div>
  );
}
