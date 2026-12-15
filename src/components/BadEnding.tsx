"use client";

import { useState } from "react";
import { badEnding } from "@/lib/engine";
import { TalkScene } from "./Scenes";

/** 배드 엔딩: 대화 → 타이틀 카드 + "처음부터 다시 도전" (모든 진행 초기화) */
export function BadEnding({ onRetry }: { onRetry: () => void }) {
  const [showCard, setShowCard] = useState(badEnding.lines.length === 0);
  if (!showCard) return <TalkScene lines={badEnding.lines} onDone={() => setShowCard(true)} />;
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 bg-gradient-to-b from-[#2a1a12] to-[#0f0a08] px-6 py-10 text-center">
      <div className="animate-pop">
        <p className="font-hand text-5xl font-bold tracking-widest text-cherry drop-shadow">{badEnding.cardTitle}</p>
        <p className="font-hand mt-3 text-3xl text-white/85">{badEnding.cardSubtitle}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="animate-fade rounded-full bg-cherry px-8 py-4 text-lg font-bold text-white shadow-lg ring-4 ring-white/30 active:scale-95"
        style={{ animationDelay: "1s" }}
      >
        🔄 {badEnding.retryButton}
      </button>
    </div>
  );
}
