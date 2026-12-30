"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ALL_IMAGE_SRCS } from "@/data/tteokguk/assets";
import { INVESTIGATION2_INTRO } from "@/data/tteokguk/day2";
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
  createCourtReadyInvestigate,
  createCourtState,
  createCourtStateAtRound,
  createDay2Court,
  createRecessCourtState,
  MAX_HEARTS,
  retryRound,
} from "@/lib/tteokguk/court";
import {
  createInvestigateState,
  departDialogue,
  startSecondInvestigation,
} from "@/lib/tteokguk/investigate";
import {
  clearProgress,
  getProgressSaveSnapshot,
  getServerProgressSaveSnapshot,
  loadProgress,
  saveProgress,
  subscribeProgressSave,
} from "@/lib/tteokguk/progress";
import { ChoiceScreen } from "./ChoiceScreen";
import { CourtScreen } from "./CourtScreen";
import { DialogueScene } from "./DialogueScene";
import { EndingRefuse } from "./EndingRefuse";
import { InvestigateScreen } from "./InvestigateScreen";
import { TitleScreen } from "./TitleScreen";
import { TransformSequence } from "./TransformSequence";

function parseHearts(q: URLSearchParams): number {
  const raw = Number(q.get("hearts") || "");
  if (raw >= 1 && raw <= 5) return raw;
  return MAX_HEARTS;
}

function detectQaParams(q: URLSearchParams): boolean {
  return (
    q.get("ch2") === "1" ||
    q.get("ch3") === "1" ||
    q.get("day2") === "1" ||
    q.get("inv2") === "1" ||
    q.get("recess") === "1"
  );
}

export default function TteokgukGame() {
  const [phase, setPhase] = useState<GamePhase>("title");
  const [postReady, setPostReady] = useState(false);
  const [invest, setInvest] = useState<InvestigateState | null>(null);
  const [court, setCourt] = useState<CourtState | null>(null);
  const [departTalk, setDepartTalk] = useState(false);
  // SSR 스냅샷 false → 하이드레이션 불일치 없음. 저장/삭제는 progress 이벤트로 동기화
  const hasSave = useSyncExternalStore(
    subscribeProgressSave,
    getProgressSaveSnapshot,
    getServerProgressSaveSnapshot,
  );
  /** 1일차→2일차로 넘긴 하트 */
  const [carriedHearts, setCarriedHearts] = useState(MAX_HEARTS);
  /** QA 딥링크 세션 — 페이지 수명 동안 일반 저장을 덮어쓰거나 지우지 않음 */
  const qaSessionRef = useRef(false);
  const recessOnce = useRef(false);

  /** QA URL / 이어하기 */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const hearts = parseHearts(q);

    const boot = (fn: () => void) => {
      const id = window.setTimeout(() => {
        fn();
        // QA는 시작 장면만 점프. URL만 정리하고, 세션 플래그는 유지해 저장을 건드리지 않음.
        if (qaSessionRef.current) {
          const url = new URL(window.location.href);
          if (url.search) {
            url.search = "";
            window.history.replaceState({}, "", `${url.pathname}${url.hash}`);
          }
        }
      }, 0);
      return () => window.clearTimeout(id);
    };

    // 우선순위: day2 → inv2 → recess → ch3 → ch2
    if (!detectQaParams(q)) return;

    if (q.get("day2") === "1") {
      qaSessionRef.current = true;
      const roundRaw = Number(q.get("round") || "6");
      const allowed: CourtRound[] = [6, 4, 5];
      const round = (allowed.includes(roundRaw as CourtRound)
        ? roundRaw
        : 6) as CourtRound;
      const endingQ = q.get("ending");
      const ready = createCourtReadyInvestigate(2);
      let courtState = createCourtStateAtRound(round, hearts);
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
      return boot(() => {
        setInvest(ready);
        setCourt(courtState);
        setDepartTalk(false);
        setPhase("court");
      });
    }

    if (q.get("inv2") === "1") {
      qaSessionRef.current = true;
      const day1 = createCourtReadyInvestigate(1);
      // 1차 완료 상태로 만든 뒤 2차 시작 — day2 증거는 아직 없음
      const ready = startSecondInvestigation({
        ...day1,
        day: 1,
        evidence: {
          ...day1.evidence,
          "key-ledger": { obtained: false, updated: false },
          lunchbox: { obtained: false, updated: false },
          "pack-sample": { obtained: false, updated: false },
          "pink-cover": { obtained: false, updated: false },
          "dessert-draft": { obtained: false, updated: false },
        },
        flags: {
          ...day1.flags,
          wrapperTriangleMatched: false,
        },
      });
      return boot(() => {
        setInvest({
          ...ready,
          mode: q.get("examine") === "1" ? "examine" : "idle",
        });
        setDepartTalk(false);
        setPhase("investigate");
      });
    }

    if (q.get("recess") === "1") {
      qaSessionRef.current = true;
      const ready = createCourtReadyInvestigate(1);
      return boot(() => {
        setInvest(ready);
        setCourt(createRecessCourtState(hearts));
        setDepartTalk(false);
        setPhase("court");
      });
    }

    if (q.get("ch3") === "1") {
      qaSessionRef.current = true;
      const roundRaw = Number(q.get("round") || "0");
      const endingQ = q.get("ending");
      // 기존 호환: round 4/5는 2일차 전체 증거, 1~3은 1일차 증거
      let round: CourtRound | 0 = 0;
      if (roundRaw >= 1 && roundRaw <= 6) round = roundRaw as CourtRound;

      const day: 1 | 2 =
        round === 4 || round === 5 || round === 6 ? 2 : 1;
      const ready = createCourtReadyInvestigate(day === 2 ? 2 : 1);
      let courtState =
        round === 0
          ? createCourtState(1)
          : createCourtStateAtRound(round as CourtRound, hearts);
      if (round === 0) {
        courtState = { ...courtState, hearts };
      }
      if (endingQ === "perfect" || endingQ === "narrow" || endingQ === "guilty") {
        const ready2 = createCourtReadyInvestigate(2);
        courtState = {
          ...createCourtStateAtRound(5, hearts),
          view: endingQ === "guilty" ? "ending-guilty" : "ending-innocent",
          ending: endingQ,
          hearts: endingQ === "perfect" ? 5 : endingQ === "narrow" ? 2 : 0,
          dialogue: null,
          afterDialogue: null,
        };
        return boot(() => {
          setInvest(ready2);
          setCourt(courtState);
          setDepartTalk(false);
          setPhase("court");
        });
      }
      return boot(() => {
        setInvest(ready);
        setCourt(courtState);
        setDepartTalk(false);
        setPhase("court");
      });
    }

    if (q.get("ch2") === "1") {
      qaSessionRef.current = true;
      const base = createInvestigateState();
      const next: InvestigateState = {
        ...base,
        dialogue: null,
        toast: null,
        activeNpc: null,
        mode: q.get("examine") === "1" ? "examine" : "idle",
        flags: { ...base.flags, kitchenIntroDone: true },
      };
      return boot(() => {
        setInvest(next);
        setDepartTalk(false);
        setPhase("investigate");
      });
    }

  }, []);

  // 자동 저장 (QA 세션은 일반 저장을 절대 건드리지 않음)
  useEffect(() => {
    if (qaSessionRef.current) return;
    if (phase === "title" || phase === "prologue" || phase === "choice") return;
    if (phase === "ending-refuse") {
      clearProgress();
      return;
    }
    if (phase === "court" && court?.view === "ending-innocent") {
      clearProgress();
      return;
    }
    if (phase === "investigate" || phase === "court" || phase === "investigation2-intro") {
      saveProgress({
        phase,
        invest,
        court,
        departTalk,
        carriedHearts,
      });
    }
  }, [phase, invest, court, departTalk, carriedHearts]);

  const toTitle = useCallback(() => {
    setPostReady(false);
    setInvest(null);
    setCourt(null);
    setDepartTalk(false);
    recessOnce.current = false;
    setPhase("title");
  }, []);

  const toTitleClear = useCallback(() => {
    if (!qaSessionRef.current) {
      clearProgress();
    }
    toTitle();
  }, [toTitle]);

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

  const startNewGame = useCallback(() => {
    if (!qaSessionRef.current) {
      clearProgress();
    }
    setPostReady(false);
    setInvest(null);
    setCourt(null);
    setDepartTalk(false);
    setCarriedHearts(MAX_HEARTS);
    recessOnce.current = false;
    setPhase("prologue");
  }, []);

  const continueGame = useCallback(() => {
    const saved = loadProgress();
    if (!saved) return;
    if (typeof saved.carriedHearts === "number") {
      setCarriedHearts(saved.carriedHearts);
    }
    setInvest(saved.invest);
    setCourt(saved.court);
    setDepartTalk(Boolean(saved.departTalk));
    setPhase(saved.phase);
  }, []);

  const onDepart = useCallback(() => {
    setDepartTalk(true);
  }, []);

  const enterCourt = useCallback(() => {
    setDepartTalk(false);
    setCourt(createCourtState(1));
    setPhase("court");
  }, []);

  const onRecess = useCallback(() => {
    if (recessOnce.current) return;
    recessOnce.current = true;
    setCarriedHearts(court?.hearts ?? MAX_HEARTS);
    setCourt(null);
    setInvest((prev) => (prev ? startSecondInvestigation(prev) : prev));
    setDepartTalk(false);
    setPhase("investigation2-intro");
  }, [court?.hearts]);

  const afterInv2Intro = useCallback(() => {
    setPhase("investigate");
  }, []);

  const enterDay2Court = useCallback(() => {
    setDepartTalk(false);
    setCourt(createDay2Court(carriedHearts));
    setPhase("court");
  }, [carriedHearts]);

  const onRetryRound = useCallback(() => {
    setCourt((prev) => (prev ? retryRound(prev) : prev));
  }, []);

  const onInnocentEndingTitle = useCallback(() => {
    if (!qaSessionRef.current) {
      clearProgress();
    }
    toTitle();
  }, [toTitle]);

  const departLines = invest ? departDialogue(invest) : [];

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-[#0d1528] text-[#f8f1dc] shadow-xl">
      <Preload />

      {phase === "title" && (
        <TitleScreen
          onStart={startNewGame}
          onContinue={hasSave ? continueGame : undefined}
        />
      )}

      {phase === "prologue" && (
        <DialogueScene key="prologue" lines={PROLOGUE_LINES} onComplete={() => setPhase("choice")} />
      )}

      {phase === "choice" && <ChoiceScreen onChoose={onChoose} />}

      {phase === "refuse-dialogue" && (
        <DialogueScene
          key="refuse"
          lines={REFUSE_LINES}
          onComplete={() => {
            if (!qaSessionRef.current) {
              clearProgress();
            }
            setPhase("ending-refuse");
          }}
        />
      )}

      {phase === "ending-refuse" && (
        <EndingRefuse onRetryChoice={toChoice} onTitle={toTitleClear} />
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

      {phase === "investigation2-intro" && (
        <DialogueScene
          key="inv2-intro"
          lines={INVESTIGATION2_INTRO}
          locationText="2027년 1월 1일 오후 · 왕궁 구치소 면회실"
          onComplete={afterInv2Intro}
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
          hearts={invest.day === 2 ? carriedHearts : undefined}
        />
      )}

      {phase === "investigate" && invest && departTalk && (
        <DialogueScene
          key={`depart-${invest.day}`}
          lines={departLines}
          showLocation={false}
          onComplete={invest.day === 2 ? enterDay2Court : enterCourt}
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
          onTitle={
            court.view === "ending-innocent" ? onInnocentEndingTitle : toTitle
          }
          onRetryRound={onRetryRound}
          onRecess={onRecess}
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
