"use client";

import type { DialogueLine } from "@/data/tteokguk/types";
import { cx } from "@/lib/engine";
import { useTypewriter } from "./Typewriter";

/** 네이비&골드 역전재판풍 대화창. 탭하면 전부 출력 → 한 번 더 탭하면 다음 */
export function DialogueBox({
  line,
  onNext,
  className,
  showAdvance = true,
}: {
  line: DialogueLine;
  onNext: () => void;
  className?: string;
  /** false면 ▼ 진행 화살표를 숨김 (조사 모드 안내 문구 등) */
  showAdvance?: boolean;
}) {
  const { shown, done, reveal } = useTypewriter(line.text, 34);
  const hasSpeaker = Boolean(line.speakerLabel);

  return (
    <button
      type="button"
      onClick={() => (done ? onNext() : reveal())}
      className={cx(
        "relative flex w-full min-h-[7.5rem] flex-col rounded-2xl border-[3px] border-[#c9a227] bg-gradient-to-b from-[#1a2744] to-[#0d1528] px-4 pb-6 pt-5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.45)] active:scale-[0.99] sm:min-h-[8.5rem] sm:px-5 sm:pt-6",
        className,
      )}
    >
      {/* 안쪽 금테 */}
      <span
        className="pointer-events-none absolute inset-1 rounded-xl border border-[#e8c56a]/35"
        aria-hidden
      />

      {hasSpeaker && (
        <span className="absolute -top-3.5 left-4 rounded-md border-2 border-[#c9a227] bg-gradient-to-b from-[#2a3d66] to-[#1a2744] px-3 py-0.5 text-sm font-extrabold tracking-wide text-[#f5e6b8] shadow-md">
          {line.speakerLabel}
        </span>
      )}

      <span className="relative block whitespace-pre-line break-keep text-[1.02rem] leading-relaxed text-[#f8f1dc] sm:text-[1.08rem]">
        {shown}
        {!done && <span className="animate-blink ml-0.5 inline-block text-gold">▌</span>}
      </span>

      {done && showAdvance && (
        <span className="animate-blink absolute bottom-2 right-4 text-lg text-[#e8c56a]" aria-hidden>
          ▼
        </span>
      )}
    </button>
  );
}
