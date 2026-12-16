"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { Ending, Line, NoteData } from "@/data/types";
import { config, texts } from "@/lib/engine";
import { DialogueBox } from "./Dialogue";
import { Lion } from "./Lion";

/** 화면 아무 데나 탭하면 다음으로 */
function Tap({ onTap, className, children }: { onTap: () => void; className?: string; children: ReactNode }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") onTap();
  };
  return (
    <div role="button" tabIndex={0} onClick={onTap} onKeyDown={onKey} className={className}>
      {children}
    </div>
  );
}

export function TitleScene({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
      <p className="font-hand text-xl text-pine">{config.subtitle}</p>
      <div className="animate-float w-60 rounded-[2.5rem] bg-paper p-2 shadow-xl ring-4 ring-gold/60">
        <Lion mood="christmas" className="h-auto w-full" />
      </div>
      <h1 className="font-hand text-4xl font-bold leading-tight text-cherry drop-shadow-sm">{config.title}</h1>
      <button
        type="button"
        onClick={onStart}
        className="mt-2 rounded-full bg-cherry px-10 py-4 text-xl font-bold text-white shadow-lg ring-4 ring-white/70 active:scale-95"
      >
        🎁 {texts.startButton}
      </button>
    </div>
  );
}

export function DateScene({ onNext }: { onNext: () => void }) {
  return (
    <Tap
      onTap={onNext}
      className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 bg-gradient-to-b from-[#6e1a16] to-[#2a1a12] px-6 text-center"
    >
      <p className="animate-fade font-hand text-2xl text-gold">그날, 크리스마스 아침</p>
      <p className="animate-pop font-hand text-6xl font-bold tracking-widest text-white" style={{ animationDelay: "0.6s" }}>
        {config.date}
      </p>
      <div className="animate-fade w-52 rounded-[2rem] bg-paper p-2 shadow-2xl" style={{ animationDelay: "2s" }}>
        <Lion mood="christmas" className="h-auto w-full" />
      </div>
      <p className="animate-fade animate-blink text-sm text-white/70" style={{ animationDelay: "3s" }}>
        탭해서 계속 ▼
      </p>
    </Tap>
  );
}

export function TalkScene({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [idx, setIdx] = useState(0);
  const line = lines[idx];
  const next = () => (idx < lines.length - 1 ? setIdx(idx + 1) : onDone());
  return (
    <div className="relative z-10 flex flex-1 flex-col">
      <div className="flex flex-1 items-center justify-center px-6 pt-2">
        <div className="animate-float w-64 max-w-[70vw] rounded-[2rem] bg-paper p-2 shadow-xl ring-4 ring-white/80">
          <Lion mood={line.mood} className="h-auto w-full" />
        </div>
      </div>
      <div className="px-4 pb-6 pt-4">
        <DialogueBox key={idx} text={line.text} onNext={next} />
      </div>
    </div>
  );
}

export function NoteScene({ note, onNext }: { note: NoteData; onNext: () => void }) {
  return (
    <Tap onTap={onNext} className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 px-6 py-10 text-center">
      <p className="text-sm text-ink/60">📜 쪽지가 있다!</p>
      <div className="animate-drop note-paper relative w-full max-w-xs -rotate-2 rounded-sm px-6 py-12 shadow-2xl">
        <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3 bg-gold/70" />
        <p className="font-hand text-6xl font-bold text-ink">{note.text}</p>
        {note.scribble && <p className="font-hand mt-8 rotate-1 text-2xl text-cherry/80">{note.scribble}</p>}
      </div>
      <p className="animate-blink text-sm text-ink/60">탭해서 계속 ▼</p>
    </Tap>
  );
}

export function GiftNoteScene({
  ending,
  no,
  total,
  correct,
  totalPuzzles,
  onNext,
}: {
  ending: Ending;
  no: number;
  total: number;
  correct: number;
  totalPuzzles: number;
  onNext: () => void;
}) {
  return (
    <Tap onTap={onNext} className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-5 py-8 text-center">
      <p className="animate-fade font-hand text-lg text-pine">
        🎄 선물 쪽지 · ENDING {no}/{total}
      </p>
      <div className="note-paper animate-drop relative w-full max-w-sm -rotate-1 rounded-sm px-6 pb-8 pt-10 text-center shadow-2xl">
        <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3 bg-gold/70" />
        <p className="absolute right-3 top-2 text-xl" aria-hidden>
          🎁
        </p>
        <p className="font-hand text-3xl font-bold leading-snug text-ink">
          공주님, {totalPuzzles}문제 중에 {correct}문제 맞혔어!
        </p>
        <p className="font-hand mt-5 text-3xl font-bold text-cherry">{ending.title}</p>
        <div className="mt-6 rounded-2xl border-2 border-dashed border-cherry/60 bg-white/70 px-4 py-4">
          <p className="font-hand whitespace-pre-line text-2xl leading-relaxed text-ink">🎁 {ending.gift}</p>
        </div>
        <p className="font-hand mt-6 text-right text-2xl text-ink/80">- 라이언이 🦁</p>
      </div>
      <p className="animate-blink text-sm text-ink/60">탭해서 계속 ▼</p>
    </Tap>
  );
}

export function LetterScene({ ending, correct, totalPuzzles, onReset }: { ending: Ending; correct: number; totalPuzzles: number; onReset: () => void }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center gap-5 px-5 py-8 text-center">
      <div className="animate-float w-44 rounded-[2rem] bg-paper p-2 shadow-xl ring-4 ring-white/80">
        <Lion mood="finale" className="h-auto w-full" />
      </div>
      <p className="rounded-full bg-white/80 px-4 py-1 text-sm font-bold text-pine shadow-sm">
        {totalPuzzles}문제 중에 {correct}문제 맞혔어!
      </p>
      <div className="note-paper w-full rounded-sm px-6 py-8 text-left shadow-2xl">
        <p className="font-hand whitespace-pre-line text-2xl leading-relaxed text-ink">{ending.finalMessage}</p>
      </div>
      <p className="font-hand text-3xl font-bold text-cherry">Merry Christmas 🎄</p>
      <button type="button" onClick={onReset} className="mt-2 text-sm text-ink/50 underline underline-offset-4">
        처음부터 다시 보기
      </button>
    </div>
  );
}
