"use client";

import Image from "next/image";
import { BACKGROUNDS } from "@/data/tteokguk/assets";
import { REFUSE_ENDING } from "@/data/tteokguk/scenario";

export function EndingRefuse({
  onRetryChoice,
  onTitle,
}: {
  onRetryChoice: () => void;
  onTitle: () => void;
}) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={BACKGROUNDS[REFUSE_ENDING.image]}
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-[center_48%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1a1208]/45 via-transparent to-[#0d1528]/90"
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-5 pb-7 pt-8">
        <div className="animate-pop text-center">
          <span className="inline-block rounded-md border border-[#e8c56a] bg-[#0d1528]/85 px-3 py-1 text-[11px] font-extrabold tracking-[0.22em] text-[#f5d76e]">
            {REFUSE_ENDING.badge}
          </span>
          <h2 className="font-hand mt-3 text-4xl font-bold text-[#fff8e7] drop-shadow-[0_2px_0_rgba(0,0,0,0.5)] sm:text-5xl">
            {REFUSE_ENDING.title}
          </h2>
        </div>

        <div className="flex-1" />

        <p className="animate-fade rounded-xl border border-[#c9a227]/50 bg-[#0d1528]/82 px-4 py-3 text-sm leading-relaxed text-[#f0e6c8] shadow-lg backdrop-blur-sm">
          {REFUSE_ENDING.epilogue}
        </p>

        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetryChoice}
            className="w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] py-3.5 font-extrabold text-[#fff8e7] active:scale-95"
          >
            다시 선택하기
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
