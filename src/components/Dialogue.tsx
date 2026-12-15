"use client";

import { useEffect, useMemo, useState } from "react";
import { config } from "@/lib/engine";

/** 말풍선: 타이핑 효과 + 탭하면 전부 보이고, 다시 탭하면 다음으로 (부모에서 key 를 바꿔 새로 시작) */
export function DialogueBox({ text, onNext }: { text: string; onNext: () => void }) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [n, setN] = useState(0);
  const done = n >= chars.length;

  useEffect(() => {
    if (n >= chars.length) return;
    const id = setTimeout(() => setN((v) => v + 1), config.typingSpeedMs);
    return () => clearTimeout(id);
  }, [n, chars]);

  return (
    <button
      type="button"
      onClick={() => (done ? onNext() : setN(chars.length))}
      className="relative block min-h-[8.5rem] w-full rounded-3xl border-4 border-cherry/80 bg-white px-5 pb-6 pt-7 text-left shadow-xl active:scale-[0.99]"
    >
      <span className="absolute -top-4 left-5 rounded-full bg-cherry px-3 py-0.5 text-sm font-bold text-white shadow">
        라이언
      </span>
      <span className="block whitespace-pre-line text-[1.05rem] leading-relaxed text-ink">
        {chars.slice(0, n).join("")}
      </span>
      {done && <span className="animate-blink absolute bottom-2 right-4 text-cherry">▼</span>}
    </button>
  );
}
