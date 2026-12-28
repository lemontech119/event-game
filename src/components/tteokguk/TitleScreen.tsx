"use client";

import Image from "next/image";
import { BACKGROUNDS, GAME_BADGE, GAME_SUBTITLE, GAME_TITLE } from "@/data/tteokguk/assets";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* 풀블리드 타이틀 배경 */}
      <div className="absolute inset-0">
        <Image
          src={BACKGROUNDS.title}
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-[center_58%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1a1208]/60 via-[#1a1208]/10 to-[#1a1208]/78"
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center px-5 pb-8 pt-10 text-center">
        <span className="animate-fade rounded-md border border-[#e8c56a]/70 bg-[#0d1528]/75 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#f5e6b8] shadow-md backdrop-blur-sm">
          {GAME_BADGE}
        </span>

        <div className="animate-fade mt-5" style={{ animationDelay: "120ms" }}>
          <h1 className="font-hand text-[3.35rem] font-bold leading-none text-[#fff8e7] drop-shadow-[0_3px_0_rgba(40,20,0,0.55)] sm:text-6xl">
            {GAME_TITLE}
          </h1>
          <p className="mt-2 text-base font-bold tracking-wide text-[#f5d76e] drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] sm:text-lg">
            {GAME_SUBTITLE}
          </p>
        </div>

        {/* 중앙 일러스트가 보이게 여백 */}
        <div className="flex-1" />

        <button
          type="button"
          onClick={onStart}
          className="animate-pop w-full max-w-xs rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#2a3d66] to-[#121c33] py-3.5 text-lg font-extrabold text-[#f5e6b8] shadow-[0_8px_20px_rgba(0,0,0,0.4)] active:scale-95"
        >
          게임 시작
        </button>
      </div>
    </div>
  );
}
