"use client";

import type { CourtCutin } from "@/data/tteokguk/types";

/** 「잠깐!」 / 「이의 있음!」 컷인 */
export function CutinOverlay({
  cutin,
  onDone,
}: {
  cutin: CourtCutin;
  onDone: () => void;
}) {
  if (!cutin) return null;
  const label = cutin === "hold-it" ? "잠깐!" : "이의 있음!";
  const tone =
    cutin === "hold-it"
      ? "from-[#3d9a6a] to-[#1a5a3a] border-[#7dffb0] text-[#e8fff2]"
      : "from-[#c0392b] to-[#6b1510] border-[#ff8a7a] text-[#fff0ee]";

  return (
    <button
      type="button"
      onClick={onDone}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px]"
      aria-label={label}
    >
      <span
        className={`animate-pop inline-block -rotate-6 rounded-2xl border-[4px] bg-gradient-to-b px-8 py-5 text-4xl font-black tracking-wider shadow-2xl sm:text-5xl ${tone}`}
      >
        {label}
      </span>
    </button>
  );
}
