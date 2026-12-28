"use client";

import { BACKGROUNDS } from "@/data/tteokguk/assets";
import { CHOICE_OPTIONS, CHOICE_PROMPT } from "@/data/tteokguk/scenario";
import type { ChoiceOption } from "@/data/tteokguk/types";
import { PortraitFrame } from "./PortraitFrame";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

export function ChoiceScreen({ onChoose }: { onChoose: (id: ChoiceOption["id"]) => void }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop hintSrc={BACKGROUNDS.detention} />

      <div className="relative z-10 flex flex-1 flex-col px-3 pb-6 pt-4 sm:px-4">
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-3">
          <StageFrame src={BACKGROUNDS.detention} priority />
          <div className="-mt-10 flex items-end justify-center gap-3 sm:-mt-12">
            <PortraitFrame portrait="princess-dress-surprised" speaker="princess" size="sm" />
            <PortraitFrame portrait="lion-begging" speaker="lion" size="sm" />
          </div>
        </div>

        <div className="mt-2 shrink-0 animate-pop">
          <div className="w-full rounded-2xl border-[3px] border-[#c9a227] bg-gradient-to-b from-[#1a2744]/95 to-[#0d1528]/95 px-4 py-5 text-center shadow-2xl">
            <p className="text-base font-extrabold leading-snug text-[#f5e6b8] sm:text-lg">{CHOICE_PROMPT}</p>

            <div className="mt-5 flex flex-col gap-3">
              {CHOICE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChoose(opt.id)}
                  className={
                    opt.id === "accept"
                      ? "w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] py-3.5 text-[0.95rem] font-bold text-[#fff8e7] shadow-md active:scale-95"
                      : "w-full rounded-xl border-2 border-[#8a7a5c] bg-[#1a1520]/80 py-3.5 text-[0.95rem] font-bold text-[#d4c9a8] active:scale-95"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
