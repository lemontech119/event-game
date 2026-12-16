"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  EMPTY,
  SSR,
  STEPS,
  afterLinesFor,
  config,
  endingFor,
  endingIndexFor,
  endings,
  getServerSnapshot,
  getSnapshot,
  parseProgress,
  puzzles,
  subscribe,
  texts,
  writeProgress,
} from "@/lib/engine";
import { Hud } from "./Hud";
import { LionPreload } from "./Lion";
import { PuzzleScreen } from "./PuzzleScreen";
import { DateScene, GiftNoteScene, LetterScene, NoteScene, TalkScene, TitleScene } from "./Scenes";
import { Snow } from "./Snow";

export default function Game() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const progress = useMemo(() => (raw === SSR ? EMPTY : parseProgress(raw)), [raw]);
  const [menu, setMenu] = useState(false);

  const stepNo = progress.step;
  const step = STEPS[stepNo];
  const hintsLeft = Math.max(0, config.maxHints - progress.hintsUsed.length);
  const wrongCount = progress.wrong.length;
  const endingNo = endingIndexFor(wrongCount);
  const ending = endingFor(wrongCount);
  const go = (n: number) => writeProgress({ ...progress, step: n });
  const next = () => go(Math.min(stepNo + 1, STEPS.length - 1));
  const reset = () => {
    writeProgress(null);
    setMenu(false);
  };

  let scene = null;
  if (raw !== SSR) {
    switch (step.k) {
      case "title":
        scene = <TitleScene key={stepNo} onStart={next} />;
        break;
      case "date":
        scene = <DateScene key={stepNo} onNext={next} />;
        break;
      case "talk": {
        // 틀린 문제 뒤에는 "틀렸을 때" 대사로 이어져요
        const lines =
          step.afterOf !== undefined
            ? afterLinesFor(step.afterOf, progress.wrong.includes(puzzles[step.afterOf].id))
            : step.lines;
        scene = <TalkScene key={stepNo} lines={lines} onDone={next} />;
        break;
      }
      case "endingTalk":
        scene = <TalkScene key={stepNo} lines={ending.lines} onDone={next} />;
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
            hintUsed={progress.hintsUsed.includes(p.id)}
            hintsLeft={hintsLeft}
            onUseHint={() => {
              if (!progress.hintsUsed.includes(p.id) && hintsLeft > 0) {
                writeProgress({ ...progress, hintsUsed: [...progress.hintsUsed, p.id] });
              }
            }}
            onSolved={next}
            alreadyWrong={progress.wrong.includes(p.id)}
            onWrong={() => {
              if (!progress.wrong.includes(p.id)) writeProgress({ ...progress, wrong: [...progress.wrong, p.id] });
            }}
            lockTries={progress.lockTries}
            sudoku={progress.sudoku}
            onSudoku={(grid) => writeProgress({ ...progress, sudoku: grid })}
            onLockTries={(tries, failed) => {
              const wrong = failed && !progress.wrong.includes(p.id) ? [...progress.wrong, p.id] : progress.wrong;
              writeProgress({ ...progress, lockTries: tries, wrong });
            }}
          />
        );
        break;
      }
      case "giftNote":
        scene = (
          <GiftNoteScene
            key={stepNo}
            ending={ending}
            no={endingNo + 1}
            total={endings.length}
            correct={puzzles.length - wrongCount}
            totalPuzzles={puzzles.length}
            onNext={next}
          />
        );
        break;
      case "letter":
        scene = <LetterScene key={stepNo} ending={ending} correct={puzzles.length - wrongCount} totalPuzzles={puzzles.length} onReset={reset} />;
        break;
    }
  }

  const showHud = raw !== SSR && stepNo >= 2;

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-gradient-to-b from-[#fff3dc] to-[#ffe4d0] text-ink shadow-xl">
      <LionPreload />
      <Snow />
      {showHud && (
        <Hud
          place={puzzles[step.pi].place}
          no={step.pi + 1}
          hintsLeft={hintsLeft}
          maxHints={config.maxHints}
          wrongCount={wrongCount}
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
