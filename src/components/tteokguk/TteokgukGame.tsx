"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ALL_IMAGE_SRCS } from "@/data/tteokguk/assets";
import { DEPART_LINES } from "@/data/tteokguk/npcs";
import {
  ACCEPT_LINES,
  POST_TRANSFORM_LINES,
  PROLOGUE_LINES,
  REFUSE_LINES,
} from "@/data/tteokguk/scenario";
import type {
  ChoiceOption,
  CourtRound,
  CourtState,
  GamePhase,
  InvestigateState,
} from "@/data/tteokguk/types";
import {
  clearCourtProgress,
  createCourtReadyInvestigate,
  createCourtState,
  createCourtStateAtRound,
  retryRound,
} from "@/lib/tteokguk/court";
import { createInvestigateState } from "@/lib/tteokguk/investigate";
import { ChoiceScreen } from "./ChoiceScreen";
import { CourtScreen } from "./CourtScreen";
import { DialogueScene } from "./DialogueScene";
import { EndingRefuse } from "./EndingRefuse";
import { InvestigateScreen } from "./InvestigateScreen";
import { TitleScreen } from "./TitleScreen";
import { TransformSequence } from "./TransformSequence";

export default function TteokgukGame() {
  const [phase, setPhase] = useState<GamePhase>("title");
  const [postReady, setPostReady] = useState(false);
  const [invest, setInvest] = useState<InvestigateState | null>(null);
  const [court, setCourt] = useState<CourtState | null>(null);
  const [departTalk, setDepartTalk] = useState(false);

  /** QA: /tteokguk?ch2=1 | ?ch3=1 | ?ch3=1&round=N */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ch3 = q.get("ch3");
    const ch2 = q.get("ch2");

    if (ch3 === "1") {
      const roundRaw = Number(q.get("round") || "0");
      const round = (roundRaw >= 1 && roundRaw <= 5 ? roundRaw : 0) as CourtRound | 0;
      const endingQ = q.get("ending");
      const ready = createCourtReadyInvestigate();
      let courtState =
        round === 0 ? createCourtState(1) : createCourtStateAtRound(round as CourtRound);
      if (endingQ === "perfect" || endingQ === "narrow" || endingQ === "guilty") {
        courtState = {
          ...courtState,
          view: endingQ === "guilty" ? "ending-guilty" : "ending-innocent",
          ending: endingQ,
          hearts: endingQ === "perfect" ? 5 : endingQ === "narrow" ? 2 : 0,
          dialogue: null,
          afterDialogue: null,
        };
      }
      const id = window.setTimeout(() => {
        setInvest(ready);
        setCourt(courtState);
        setDepartTalk(false);
        setPhase("court");
      }, 0);
      return () => window.clearTimeout(id);
    }

    if (ch2 !== "1") return;
    const base = createInvestigateState();
    const next: InvestigateState = {
      ...base,
      dialogue: null,
      toast: null,
      activeNpc: null,
      mode: q.get("examine") === "1" ? "examine" : "idle",
      flags: { ...base.flags, kitchenIntroDone: true },
    };
    const id = window.setTimeout(() => {
      setInvest(next);
      setDepartTalk(false);
      setPhase("investigate");
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const toTitle = useCallback(() => {
    setPostReady(false);
    setInvest(null);
    setCourt(null);
    setDepartTalk(false);
    clearCourtProgress();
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

  const startInvestigation = useCallback(() => {
    setInvest(createInvestigateState());
    setDepartTalk(false);
    setPhase("investigate");
  }, []);

  const onDepart = useCallback(() => {
    setDepartTalk(true);
  }, []);

  const enterCourt = useCallback(() => {
    setDepartTalk(false);
    setCourt(createCourtState(1));
    setPhase("court");
  }, []);

  const onRetryRound = useCallback(() => {
    setCourt((prev) => (prev ? retryRound(prev) : prev));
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
        <TransformSequence onDone={() => setPostReady(true)} />
      )}

      {phase === "transform" && postReady && (
        <DialogueScene
          key="post-transform"
          lines={POST_TRANSFORM_LINES}
          showLocation={false}
          onComplete={startInvestigation}
        />
      )}

      {phase === "investigate" && invest && !departTalk && (
        <InvestigateScreen
          state={invest}
          setState={(s) =>
            setInvest((prev) => {
              if (!prev) return prev;
              return typeof s === "function" ? s(prev) : s;
            })
          }
          onDepart={onDepart}
        />
      )}

      {phase === "investigate" && invest && departTalk && (
        <DialogueScene
          key="depart"
          lines={DEPART_LINES}
          showLocation={false}
          onComplete={enterCourt}
        />
      )}

      {phase === "court" && court && invest && (
        <CourtScreen
          court={court}
          setCourt={(s) =>
            setCourt((prev) => {
              if (!prev) return prev;
              return typeof s === "function" ? s(prev) : s;
            })
          }
          invest={invest}
          onTitle={toTitle}
          onRetryRound={onRetryRound}
        />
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
