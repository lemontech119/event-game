"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BACKGROUNDS, PORTRAITS } from "@/data/tteokguk/assets";
import { PortraitFrame } from "./PortraitFrame";

type Beat = "flash" | "sparkle" | "reveal";

/** 황금빛 플래시 → 스파클 → 변호사 복장 등장 */
export function TransformSequence({ onDone }: { onDone: () => void }) {
  const [beat, setBeat] = useState<Beat>("flash");

  useEffect(() => {
    const t1 = window.setTimeout(() => setBeat("sparkle"), 520);
    const t2 = window.setTimeout(() => setBeat("reveal"), 1180);
    const t3 = window.setTimeout(onDone, 2600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={BACKGROUNDS.detention}
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0d1528]/40" aria-hidden />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-4">
        {beat === "flash" && (
          <div className="relative">
            <PortraitFrame portrait="princess-dress-determined" speaker="princess" size="lg" />
            <div className="tteokguk-flash pointer-events-none absolute inset-[-20%] rounded-full" aria-hidden />
          </div>
        )}

        {beat === "sparkle" && (
          <div className="relative flex h-52 w-52 items-center justify-center">
            <div className="tteokguk-sparkle-burst absolute inset-0" aria-hidden />
            <p className="animate-pop font-hand text-3xl font-bold text-[#f5d76e] drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              ✨ 변신! ✨
            </p>
          </div>
        )}

        {beat === "reveal" && (
          <div className="animate-pop relative">
            <PortraitFrame portrait="princess-lawyer" speaker="princess" size="lg" />
            <div className="tteokguk-glow pointer-events-none absolute inset-[-8%] rounded-full" aria-hidden />
            <Image src={PORTRAITS["princess-pointing"]} alt="" width={1} height={1} className="hidden" />
          </div>
        )}
      </div>

      {/* 전체 화면 플래시 — 인물 실루엣이 살짝 비치도록 약하게 */}
      {beat === "flash" && <div className="tteokguk-screen-flash pointer-events-none absolute inset-0 z-20" aria-hidden />}
    </div>
  );
}
