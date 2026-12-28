"use client";

import { PortraitFrame } from "./PortraitFrame";
import { AmbientBackdrop } from "./StageFrame";

export function Chapter2Complete({
  onContinue,
  onTitle,
}: {
  onContinue: () => void;
  onTitle: () => void;
}) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop />
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-5 py-10 text-center">
        <div className="flex items-end gap-3">
          <PortraitFrame portrait="princess-pointing" speaker="princess" size="md" />
          <PortraitFrame portrait="lion-proud" speaker="lion" size="sm" />
        </div>
        <div className="animate-pop w-full max-w-sm rounded-2xl border-[3px] border-[#c9a227] bg-gradient-to-b from-[#1a2744]/95 to-[#0d1528]/95 px-5 py-6 shadow-2xl">
          <span className="inline-block rounded-md border border-[#e8c56a]/70 bg-[#0d1528] px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-[#f5d76e]">
            CHAPTER 2
          </span>
          <h2 className="font-hand mt-3 text-3xl font-bold text-[#fff8e7]">현장 조사 완료!</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#e8dcb8]">
            다음 3단계에서 5라운드 법정 심문이 시작됩니다.
          </p>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-2.5">
          <button
            type="button"
            onClick={onContinue}
            className="w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] py-3.5 font-extrabold text-[#fff8e7] active:scale-95"
          >
            계속 둘러보기
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full rounded-xl border border-[#8a7a5c] bg-[#1a1520]/70 py-3 font-bold text-[#d4c9a8] active:scale-95"
          >
            타이틀로
          </button>
        </div>
      </div>
    </div>
  );
}
