"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  EMPTY,
  LAST,
  SSR,
  STEPS,
  config,
  fragments,
  getServerSnapshot,
  getSnapshot,
  parseProgress,
  puzzles,
  subscribe,
  texts,
  writeProgress,
} from "@/lib/engine";
import { BadEnding } from "./BadEnding";
import { Hud } from "./Hud";
import { LionPreload } from "./Lion";
import { PuzzleScreen } from "./PuzzleScreen";
import { DateScene, LetterScene, NoteScene, RevealScene, TalkScene, TitleScene } from "./Scenes";
import { Snow } from "./Snow";

export default function Game() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const progress = useMemo(() => (raw === SSR ? EMPTY : parseProgress(raw)), [raw]);
  const [menu, setMenu] = useState(false);

  const stepNo = progress.step;
  const step = STEPS[stepNo];
  const hintsLeft = Math.max(0, config.maxHints - progress.hintsUsed.length);
  const heartsLeft = Math.max(0, config.maxWrong - progress.wrongCount);
  // 마지막 오답 뒤에도 피드백을 먼저 보여줘야 해서, 배드 엔딩은 gameOver 플래그로만 판단해요
  const gameOver = progress.gameOver;
  const go = (n: number) => writeProgress({ ...progress, step: n });
  const next = () => go(Math.min(stepNo + 1, STEPS.length - 1));
  const reset = () => {
    writeProgress(null);
    setMenu(false);
  };

  let scene = null;
  if (raw !== SSR && gameOver) {
    scene = <BadEnding onRetry={reset} />;
  } else if (raw !== SSR) {
    switch (step.k) {
      case "title":
        scene = <TitleScene key={stepNo} onStart={next} />;
        break;
      case "date":
        scene = <DateScene key={stepNo} onNext={next} />;
        break;
      case "talk":
        scene = <TalkScene key={stepNo} lines={step.lines} onDone={next} />;
        break;
      case "note":
        scene = <NoteScene key={stepNo} note={step.note} onNext={next} />;
        break;
      case "puzzle": {
        const p = puzzles[step.i];
        scene = (
          <PuzzleScreen
            key={stepNo}
            puzzle={p}
            index={step.i}
            total={puzzles.length}
            fragment={step.i < LAST ? fragments[step.i] : ""}
            hintUsed={progress.hintsUsed.includes(p.id)}
            hintsLeft={hintsLeft}
            onUseHint={() => {
              if (!progress.hintsUsed.includes(p.id) && hintsLeft > 0) {
                writeProgress({ ...progress, hintsUsed: [...progress.hintsUsed, p.id] });
              }
            }}
            onSolved={next}
            heartsLeft={heartsLeft}
            onWrong={() => {
              const n = progress.wrongCount + 1;
              const over = n >= config.maxWrong;
              // 마지막 기회면 피드백을 먼저 보여주고, 닫을 때 배드 엔딩으로 가요
              writeProgress({ ...progress, wrongCount: Math.min(n, config.maxWrong) });
              return over;
            }}
            onGameOver={() => writeProgress({ ...progress, wrongCount: config.maxWrong, gameOver: true })}
          />
        );
        break;
      }
      case "reveal":
        scene = <RevealScene key={stepNo} onNext={next} />;
        break;
      case "letter":
        scene = <LetterScene key={stepNo} onReset={reset} />;
        break;
    }
  }

  const showHud = raw !== SSR && stepNo >= 2 && !gameOver;

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-gradient-to-b from-[#fff3dc] to-[#ffe4d0] text-ink shadow-xl">
      <LionPreload />
      <Snow />
      {showHud && (
        <Hud
          place={puzzles[step.pi].place}
          no={step.pi + 1}
          solved={step.solved}
          hintsLeft={hintsLeft}
          maxHints={config.maxHints}
          heartsLeft={heartsLeft}
          maxWrong={config.maxWrong}
          onMenu={() => setMenu(true)}
        />
      )}
      {scene}
      {menu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
          <div className="animate-pop w-full max-w-xs rounded-3xl bg-white p-5 text-center shadow-2xl">
            <p className="text-lg font-bold text-ink">{texts.resetTitle}</p>
            <p className="mt-2 text-sm text-ink/70">{texts.resetBody}</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setMenu(false)} className="flex-1 rounded-full bg-ink/10 py-2 text-ink">
                계속 할래
              </button>
              <button type="button" onClick={reset} className="flex-1 rounded-full bg-cherry py-2 font-bold text-white">
                처음부터
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
