"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { ALL_IMAGE_SRCS } from "@/data/tteokguk/assets";
import {
  ACCEPT_LINES,
  POST_TRANSFORM_LINES,
  PROLOGUE_LINES,
  REFUSE_LINES,
} from "@/data/tteokguk/scenario";
import type { ChoiceOption, GamePhase } from "@/data/tteokguk/types";
import { ChapterComplete } from "./ChapterComplete";
import { ChoiceScreen } from "./ChoiceScreen";
import { DialogueScene } from "./DialogueScene";
import { EndingRefuse } from "./EndingRefuse";
import { TitleScreen } from "./TitleScreen";
import { TransformSequence } from "./TransformSequence";

export default function TteokgukGame() {
  const [phase, setPhase] = useState<GamePhase>("title");
  /** 변신 직후 대사는 transform 완료 뒤에 이어서 재생 */
  const [postReady, setPostReady] = useState(false);

  const toTitle = useCallback(() => {
    setPostReady(false);
    setPhase("title");
  }, []);

  const toChoice = useCallback(() => {
    setPostReady(false);
    setPhase("choice");
  }, []);

  const onChoose = useCallback((id: ChoiceOption["id"]) => {
    setPostReady(false);
    setPhase(id === "accept" ? "accept-dialogue" : "refuse-dialogue");
  }, []);

  const onTransformDone = useCallback(() => {
    setPostReady(true);
  }, []);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-[#0d1528] text-[#f8f1dc] shadow-xl">
      <Preload />

      {phase === "title" && <TitleScreen onStart={() => setPhase("prologue")} />}

      {phase === "prologue" && (
        <DialogueScene key="prologue" lines={PROLOGUE_LINES} onComplete={() => setPhase("choice")} />
      )}

      {phase === "choice" && <ChoiceScreen onChoose={onChoose} />}

      {phase === "refuse-dialogue" && (
        <DialogueScene
          key="refuse"
          lines={REFUSE_LINES}
          onComplete={() => setPhase("ending-refuse")}
        />
      )}

      {phase === "ending-refuse" && (
        <EndingRefuse onRetryChoice={toChoice} onTitle={toTitle} />
      )}

      {phase === "accept-dialogue" && (
        <DialogueScene key="accept" lines={ACCEPT_LINES} onComplete={() => setPhase("transform")} />
      )}

      {phase === "transform" && !postReady && (
        <TransformSequence onDone={onTransformDone} />
      )}

      {phase === "transform" && postReady && (
        <DialogueScene
          key="post-transform"
          lines={POST_TRANSFORM_LINES}
          showLocation={false}
          onComplete={() => setPhase("chapter1-complete")}
        />
      )}

      {phase === "chapter1-complete" && (
        <ChapterComplete onRetryChoice={toChoice} onTitle={toTitle} />
      )}
    </main>
  );
}

function Preload() {
  return (
    <div className="hidden" aria-hidden="true">
      {ALL_IMAGE_SRCS.map((src) => (
        <Image key={src} src={src} alt="" width={64} height={64} sizes="64px" loading="eager" />
      ))}
    </div>
  );
}
