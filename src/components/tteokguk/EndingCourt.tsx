"use client";

import { BACKGROUNDS } from "@/data/tteokguk/assets";
import type { CourtEndingKind } from "@/data/tteokguk/types";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

const COPY: Record<
  CourtEndingKind,
  { badge: string; title: string; epilogue: string; image: keyof typeof BACKGROUNDS }
> = {
  perfect: {
    badge: "PERFECT CLEAR",
    title: "완벽 무죄!",
    epilogue:
      "무죄 선고! 펭펭이 울먹이며 경단을 권하고, 공주님이 만두·경단 반반 신년 첫 접시를 제안했다. 올빼는 벽시계를 고치고, 라이언은 공주님에게 새해 선물을 건넸다.",
    image: "ending-perfect",
  },
  narrow: {
    badge: "NARROW WIN",
    title: "아슬아슬 무죄!",
    epilogue:
      "무죄 선고! 다만 공주님 머리에 혹이 몇 개… 라이언이 웃으며 말했다. “믿어 주셔서 감사해요… 다음엔 조금만 덜 틀려 주세요.”",
    image: "ending-narrow",
  },
  guilty: {
    badge: "BAD END",
    title: "유죄…",
    epilogue:
      "감옥에서 작은 떡국 한 그릇을 받은 라이언. “공주님… 내년엔 다시 변호해 주실 거죠?”",
    image: "ending-guilty",
  },
};

export function EndingCourt({
  kind,
  onRetryRound,
  onTitle,
}: {
  kind: CourtEndingKind;
  onRetryRound?: () => void;
  onTitle: () => void;
}) {
  const c = COPY[kind];
  const innocent = kind !== "guilty";

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop hintSrc={BACKGROUNDS[c.image]} />

      <div className="relative z-10 flex flex-1 flex-col gap-3 px-3 pb-4 pt-3 sm:px-4">
        <div className="animate-pop shrink-0 text-center">
          <span className="inline-block rounded-md border border-[#e8c56a] bg-[#0d1528]/90 px-3 py-1 text-[11px] font-extrabold tracking-[0.22em] text-[#f5d76e]">
            {c.badge}
          </span>
          <h2 className="font-hand mt-2 text-3xl font-bold text-[#fff8e7] drop-shadow-[0_2px_0_rgba(0,0,0,0.5)] sm:text-4xl">
            {c.title}
          </h2>
        </div>

        <div className="w-full shrink-0 animate-fade">
          <StageFrame src={BACKGROUNDS[c.image]} alt={c.title} priority />
        </div>

        <p className="shrink-0 animate-fade rounded-xl border border-[#c9a227]/50 bg-[#0d1528]/90 px-4 py-3 text-sm leading-relaxed text-[#f0e6c8] shadow-lg">
          {c.epilogue}
        </p>

        {innocent && (
          <div className="animate-pop shrink-0 rounded-xl border-2 border-[#f5d76e]/80 bg-gradient-to-b from-[#2a3d66]/90 to-[#1a2744]/90 px-4 py-3 text-center">
            <p className="font-hand text-2xl font-bold text-[#fff8e7]">새해 복 많이 받으세요!</p>
          </div>
        )}

        <div className="mt-auto flex shrink-0 flex-col gap-2.5 pt-1">
          {kind === "guilty" && onRetryRound && (
            <button
              type="button"
              onClick={onRetryRound}
              className="w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] py-3.5 font-extrabold text-[#fff8e7] active:scale-95"
            >
              현재 라운드 다시 도전 (하트 2개)
            </button>
          )}
          <button
            type="button"
            onClick={onTitle}
            className="w-full rounded-xl border border-[#8a7a5c] bg-[#1a1520]/70 py-3 font-bold text-[#d4c9a8] active:scale-95"
          >
            타이틀로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
