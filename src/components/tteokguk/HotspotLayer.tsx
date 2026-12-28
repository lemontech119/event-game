"use client";

import { useCallback, useState, type PointerEvent } from "react";
import type { Hotspot } from "@/data/tteokguk/types";
import { cx } from "@/lib/engine";

type Ripple = { id: number; x: number; y: number };

/** 역전재판식 조사: 미발견 단서는 표시하지 않고, 터치한 곳만 파문 + 히트박스 판정 */
export function HotspotLayer({
  hotspots,
  onSelect,
  onEmpty,
  isDone,
}: {
  hotspots: Hotspot[];
  onSelect: (h: Hotspot) => void;
  onEmpty: () => void;
  /** 이미 조사를 끝낸 핫스팟인지 */
  isDone: (h: Hotspot) => boolean;
}) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const spawnRipple = useCallback((xPct: number, yPct: number) => {
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x: xPct, y: yPct }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 520);
  }, []);

  const handlePointer = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      spawnRipple(xPct, yPct);

      // z가 높은 것부터 (getActiveHotspots가 이미 정렬)
      const hit = hotspots.find(
        (h) =>
          xPct >= h.x &&
          xPct <= h.x + h.w &&
          yPct >= h.y &&
          yPct <= h.y + h.h,
      );
      if (hit) onSelect(hit);
      else onEmpty();
    },
    [hotspots, onEmpty, onSelect, spawnRipple],
  );

  return (
    <div
      className="absolute inset-0 z-10 cursor-crosshair touch-manipulation"
      onPointerDown={handlePointer}
      role="presentation"
    >
      {/* 완료된 조사 지점만 은은한 체크 배지 */}
      {hotspots.map((h) => {
        if (!isDone(h)) return null;
        const cxPct = h.x + h.w / 2;
        const cyPct = h.y + h.h / 2;
        return (
          <span
            key={h.id}
            aria-hidden
            className="pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#e8c56a]/55 bg-[#0d1528]/75 text-[11px] font-extrabold text-[#e8c56a]/90 shadow-sm"
            style={{ left: `${cxPct}%`, top: `${cyPct}%`, zIndex: (h.z ?? 1) + 5 }}
            title={h.label}
          >
            ✓
          </span>
        );
      })}

      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden
          className="tteokguk-tap-ripple pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${r.x}%`, top: `${r.y}%` }}
        />
      ))}
    </div>
  );
}

/** 개발·디버그용: 히트박스 윤곽 (기본 미사용) */
export function HotspotDebugOutline({ hotspots }: { hotspots: Hotspot[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {hotspots.map((h) => (
        <div
          key={h.id}
          className={cx("absolute border border-dashed border-red-400/50")}
          style={{
            left: `${h.x}%`,
            top: `${h.y}%`,
            width: `${h.w}%`,
            height: `${h.h}%`,
          }}
        />
      ))}
    </div>
  );
}
