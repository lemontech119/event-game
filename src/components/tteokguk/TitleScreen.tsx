"use client";

import { useState } from "react";
import { BACKGROUNDS, GAME_BADGE, GAME_SUBTITLE, GAME_TITLE } from "@/data/tteokguk/assets";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

export function TitleScreen({
  onStart,
  onContinue,
}: {
  onStart: () => void;
  onContinue?: () => void;
}) {
  const [confirmNew, setConfirmNew] = useState(false);
  const hasSave = Boolean(onContinue);

  const handleStartClick = () => {
    if (hasSave) {
      setConfirmNew(true);
      return;
    }
    onStart();
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop hintSrc={BACKGROUNDS.title} />

      <div className="relative z-10 flex flex-1 flex-col items-center px-4 pb-7 pt-8 text-center sm:px-5">
        <span className="animate-fade rounded-md border border-[#e8c56a]/70 bg-[#0d1528]/85 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#f5e6b8] shadow-md">
          {GAME_BADGE}
        </span>

        <div className="animate-fade mt-3" style={{ animationDelay: "80ms" }}>
          <h1 className="font-hand text-[2.85rem] font-bold leading-none text-[#fff8e7] drop-shadow-[0_3px_0_rgba(40,20,0,0.55)] sm:text-5xl">
            {GAME_TITLE}
          </h1>
          <p className="mt-1.5 text-sm font-bold tracking-wide text-[#f5d76e] sm:text-base">
            {GAME_SUBTITLE}
          </p>
        </div>

        <div className="mt-5 w-full animate-fade" style={{ animationDelay: "140ms" }}>
          <StageFrame src={BACKGROUNDS.title} alt="역전 떡국 타이틀" priority />
        </div>

        <div className="flex-1" />

        <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5">
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="animate-pop w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#f5d76e] to-[#c9a227] py-3.5 text-lg font-extrabold text-[#1a1208] shadow-[0_8px_20px_rgba(0,0,0,0.4)] active:scale-95"
            >
              이어하기
            </button>
          )}
          <button
            type="button"
            onClick={handleStartClick}
            className="animate-pop w-full rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#2a3d66] to-[#121c33] py-3.5 text-lg font-extrabold text-[#f5e6b8] shadow-[0_8px_20px_rgba(0,0,0,0.4)] active:scale-95"
          >
            게임 시작
          </button>
        </div>
      </div>

      {confirmNew && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#0d1528]/80 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-game-confirm-title"
            className="animate-pop w-full max-w-sm rounded-2xl border-2 border-[#c9a227] bg-gradient-to-b from-[#1a2744] to-[#0d1528] p-5 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
          >
            <p
              id="new-game-confirm-title"
              className="font-hand text-center text-2xl font-bold text-[#f5d76e]"
            >
              이의 있음…?
            </p>
            <p className="mt-3 text-center text-sm leading-relaxed text-[#f5e6b8]">
              저장된 추리 기록이 있습니다.
              <br />
              처음부터 시작하면 지금까지의 진행이 사라집니다.
            </p>
            <p className="mt-2 text-center text-xs font-bold text-[#c9a227]/90">
              정말 새 게임을 시작할까요?
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmNew(false)}
                className="rounded-xl border-2 border-[#c9a227]/70 bg-[#121c33] py-3 text-sm font-extrabold text-[#f5e6b8] active:scale-95"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmNew(false);
                  onStart();
                }}
                className="rounded-xl border-2 border-[#f5d76e] bg-gradient-to-b from-[#f5d76e] to-[#c9a227] py-3 text-sm font-extrabold text-[#1a1208] active:scale-95"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
