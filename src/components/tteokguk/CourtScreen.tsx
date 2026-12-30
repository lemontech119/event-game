"use client";

import { useEffect, useRef, useState } from "react";
import { BACKGROUNDS, evidenceImage } from "@/data/tteokguk/assets";
import { COURT_CHOICES, roundDef } from "@/data/tteokguk/court";
import { EVIDENCE_ORDER, evidenceById } from "@/data/tteokguk/evidence";
import type {
  CourtState,
  DialogueLine,
  EvidenceId,
  InvestigateState,
  PortraitKey,
  SpeakerId,
} from "@/data/tteokguk/types";
import {
  answerChoice,
  clearCutin,
  closePresent,
  currentStatement,
  finishDialogue,
  moveStatement,
  openCourtRecord,
  openPresent,
  presentEvidence,
  pressCurrent,
  selectCourtRecord,
  applyLionHint,
  visibleStatements,
} from "@/lib/tteokguk/court";
import { cx } from "@/lib/engine";
import { CourtRecordModal } from "./CourtRecordModal";
import { CutinOverlay } from "./CutinOverlay";
import { DialogueBox } from "./DialogueBox";
import { EndingCourt } from "./EndingCourt";
import { PortraitFrame } from "./PortraitFrame";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

export function CourtScreen({
  court,
  setCourt,
  invest,
  onTitle,
  onRetryRound,
  onRecess,
}: {
  court: CourtState;
  setCourt: (s: CourtState | ((prev: CourtState) => CourtState)) => void;
  invest: InvestigateState;
  onTitle: () => void;
  onRetryRound: () => void;
  /** 1일차 R3 휴정 완료 시 한 번 호출 */
  onRecess?: () => void;
}) {
  const def = roundDef(court.round);
  const stmts = visibleStatements(court);
  const stmt = currentStatement(court);
  const hasDialogue = Boolean(court.dialogue && court.dialogue.length > 0);
  const inTestimony = court.view === "testimony" && !hasDialogue;
  const isEnding =
    (court.view === "ending-guilty" && court.ending === "guilty") ||
    (court.view === "ending-innocent" && court.ending && court.ending !== "guilty");
  const recessFired = useRef(false);
  const [dlgPortrait, setDlgPortrait] = useState<PortraitKey | null>(null);

  // 휴정 감지: finishDialogue가 afterDialogue를 recess로 남김
  useEffect(() => {
    if (
      court.afterDialogue === "recess" &&
      !court.dialogue &&
      onRecess &&
      !recessFired.current
    ) {
      recessFired.current = true;
      onRecess();
    }
  }, [court.afterDialogue, court.dialogue, onRecess]);

  if (court.view === "ending-guilty" && court.ending === "guilty") {
    return <EndingCourt kind="guilty" onRetryRound={onRetryRound} onTitle={onTitle} />;
  }
  if (court.view === "ending-innocent" && court.ending && court.ending !== "guilty") {
    return <EndingCourt kind={court.ending} onTitle={onTitle} />;
  }

  const stagePortrait =
    (hasDialogue && dlgPortrait) ||
    portraitForView(court, stmt?.id, def.witnessPortrait);
  const stageSpeaker = speakerForPortrait(stagePortrait, def.witnessSpeaker);

  return (
    <div
      className={cx(
        "relative flex flex-1 flex-col overflow-hidden",
        court.shaking && "animate-shake",
        isEnding && "hidden",
      )}
    >
      <AmbientBackdrop hintSrc={BACKGROUNDS.courtroom} />

      {court.cutin && (
        <CutinOverlay cutin={court.cutin} onDone={() => setCourt((s) => clearCutin(s))} />
      )}

      <div className="relative z-10 flex flex-1 flex-col gap-3 px-2.5 pb-3 pt-2 sm:px-3">
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="min-w-0 flex-1 rounded-lg border border-[#c9a227]/70 bg-[#0d1528]/90 px-2 py-1.5">
            <p className="whitespace-nowrap text-xs font-extrabold leading-tight text-[#f5e6b8]">
              {def.title}
            </p>
          </div>
          <div
            className="shrink-0 rounded-lg border border-[#c9a227]/50 bg-[#1a2744]/90 px-2 py-1.5 text-sm tracking-tight"
            aria-label={`신뢰도 ${court.hearts}/5`}
          >
            {"❤️".repeat(court.hearts)}
            {"🖤".repeat(Math.max(0, 5 - court.hearts))}
          </div>
          <button
            type="button"
            onClick={() => setCourt((s) => openCourtRecord(s, true))}
            className="shrink-0 rounded-lg border border-[#c9a227] bg-[#1a2744] px-2 py-1.5 text-[11px] font-bold text-[#f5d76e]"
          >
            법정 기록
          </button>
        </div>

        <div className="relative shrink-0">
          <StageFrame src={BACKGROUNDS.courtroom} priority>
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <div className="bg-gradient-to-t from-black/40 via-black/15 to-transparent px-6 pb-1 pt-12">
                <PortraitFrame portrait={stagePortrait} speaker={stageSpeaker} size="md" />
              </div>
            </div>
          </StageFrame>
        </div>

        <div className="relative shrink-0">
          {hasDialogue ? (
            <CourtDialogueQueue
              key={court.dialogue![0]?.id + String(court.dialogue!.length)}
              lines={court.dialogue}
              onPortrait={setDlgPortrait}
              onDone={() => {
                setDlgPortrait(null);
                setCourt((s) => finishDialogue(s));
              }}
            />
          ) : court.view === "choice" && court.activeChoiceId ? (
            <ChoicePanel
              choiceId={court.activeChoiceId}
              onPick={(id) => setCourt((s) => answerChoice(s, id))}
            />
          ) : inTestimony && stmt ? (
            <TestimonyPanel
              text={stmt.text}
              index={court.statementIndex}
              total={stmts.length}
            />
          ) : (
            <DialogueBox
              line={{
                id: "court-wait",
                speaker: "narrator",
                text: "심문이 이어진다…",
              }}
              onNext={() => {}}
              className="pointer-events-none"
            />
          )}
        </div>

        {inTestimony && (
          <div className="flex shrink-0 flex-col gap-2">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={court.statementIndex <= 0}
                onClick={() => setCourt((s) => moveStatement(s, -1))}
                className="rounded-xl border-2 border-[#c9a227]/70 bg-[#1a2744]/90 py-2.5 text-sm font-extrabold text-[#f5e6b8] disabled:opacity-40 active:scale-95"
              >
                ◀ 이전
              </button>
              <p className="flex items-center justify-center text-sm font-bold text-[#a8e6c0]">
                {court.statementIndex + 1}/{stmts.length}
              </p>
              <button
                type="button"
                disabled={court.statementIndex >= stmts.length - 1}
                onClick={() => setCourt((s) => moveStatement(s, 1))}
                className="rounded-xl border-2 border-[#c9a227]/70 bg-[#1a2744]/90 py-2.5 text-sm font-extrabold text-[#f5e6b8] disabled:opacity-40 active:scale-95"
              >
                다음 ▶
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCourt((s) => pressCurrent(s))}
                className="rounded-xl border-2 border-[#7dffb0]/70 bg-gradient-to-b from-[#2a6b4a] to-[#1a3a2a] py-3 text-sm font-extrabold text-[#e8fff2] active:scale-95"
              >
                추궁하기
              </button>
              <button
                type="button"
                onClick={() => setCourt((s) => openPresent(s))}
                className="rounded-xl border-2 border-[#ff8a7a]/80 bg-gradient-to-b from-[#a04028] to-[#5a2010] py-3 text-sm font-extrabold text-[#fff0ee] active:scale-95"
              >
                제시하기
              </button>
            </div>
            <button
              type="button"
              disabled={court.hintUsed}
              onClick={() => setCourt((s) => applyLionHint(s))}
              className="rounded-xl border border-[#c9a227]/60 bg-[#1a2744]/80 py-2.5 text-sm font-bold text-[#f5d76e] disabled:opacity-40 active:scale-95"
            >
              {court.hintUsed ? "💡 힌트 사용됨" : "💡 라이언 힌트"}
            </button>
          </div>
        )}
      </div>

      {court.view === "present" && (
        <PresentModal
          invest={invest}
          onPick={(id) => setCourt((s) => presentEvidence(s, invest, id))}
          onClose={() => setCourt((s) => closePresent(s))}
        />
      )}

      {court.showRecord && (
        <CourtRecordModal
          state={{
            ...invest,
            showRecord: true,
            recordDetail: court.recordDetail,
          }}
          onClose={() => setCourt((s) => openCourtRecord(s, false))}
          onSelect={(id) => setCourt((s) => selectCourtRecord(s, id))}
          onCompare={() => setCourt((s) => openCourtRecord(s, false))}
        />
      )}
    </div>
  );
}

function TestimonyPanel({
  text,
  index,
  total,
}: {
  text: string;
  index: number;
  total: number;
}) {
  return (
    <div className="relative flex min-h-[7.5rem] w-full flex-col rounded-2xl border-[3px] border-[#3d9a6a] bg-gradient-to-b from-[#143528] to-[#0d1528] px-4 pb-6 pt-5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:min-h-[8.5rem]">
      <span
        className="pointer-events-none absolute inset-1 rounded-xl border border-[#7dffb0]/30"
        aria-hidden
      />
      <span className="absolute -top-3.5 left-4 rounded-md border-2 border-[#3d9a6a] bg-gradient-to-b from-[#2a6b4a] to-[#143528] px-3 py-0.5 text-sm font-extrabold tracking-wide text-[#e8fff2] shadow-md">
        증언 {index + 1}/{total}
      </span>
      <p className="relative whitespace-pre-line break-keep text-[1.02rem] leading-relaxed text-[#b8f5d0] sm:text-[1.08rem]">
        “{text}”
      </p>
    </div>
  );
}

function CourtDialogueQueue({
  lines,
  onDone,
  onPortrait,
}: {
  lines: DialogueLine[] | null;
  onDone: () => void;
  onPortrait?: (p: PortraitKey | null) => void;
}) {
  const [i, setI] = useState(0);
  const line = lines![i];

  useEffect(() => {
    onPortrait?.(line?.portrait ?? null);
  }, [line?.portrait, line?.id, onPortrait]);

  return (
    <div className="flex shrink-0 flex-col gap-2">
      <DialogueBox
        key={line.id}
        line={line}
        onNext={() => {
          if (i >= lines!.length - 1) onDone();
          else setI(i + 1);
        }}
      />
    </div>
  );
}

function ChoicePanel({
  choiceId,
  onPick,
}: {
  choiceId: string;
  onPick: (id: string) => void;
}) {
  const choice = COURT_CHOICES[choiceId];
  if (!choice) return null;
  return (
    <div className="shrink-0 rounded-2xl border-[3px] border-[#c9a227] bg-gradient-to-b from-[#1a2744] to-[#0d1528] p-3 shadow-xl">
      <p className="mb-3 text-center text-sm font-extrabold text-[#f5d76e]">{choice.prompt}</p>
      <div className="flex flex-col gap-2">
        {choice.options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onPick(o.id)}
            className="rounded-xl border border-[#c9a227]/60 bg-[#0d1528] px-3 py-3 text-left text-sm font-bold text-[#f5e6b8] active:scale-95"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PresentModal({
  invest,
  onPick,
  onClose,
}: {
  invest: InvestigateState;
  onPick: (id: EvidenceId) => void;
  onClose: () => void;
}) {
  const owned = EVIDENCE_ORDER.filter((id) => invest.evidence[id]?.obtained);
  if (invest.evidence.candlestick?.obtained) owned.push("candlestick");

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#0d1528]/92 p-3 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-[#f5d76e]">제시할 증거품</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#c9a227]/70 px-3 py-1.5 text-sm font-bold text-[#f5e6b8]"
        >
          닫기
        </button>
      </div>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl border border-[#c9a227]/40 bg-[#121c33]/90 p-2">
        <ul className="space-y-1.5">
          {owned.map((id, index) => {
            const e = evidenceById(id);
            const desc =
              invest.evidence[id]?.updated && e.updatedDescription
                ? e.updatedDescription
                : e.description;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onPick(id)}
                  className="flex w-full items-start gap-2.5 rounded-lg border border-[#c9a227]/40 bg-[#0d1528] px-2.5 py-2 text-left active:scale-95"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={evidenceImage(id)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg border border-amber-400/40 object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#f5e6b8]">
                        {index + 1}. {e.name}
                      </span>
                      {invest.evidence[id]?.updated && (
                        <span className="shrink-0 rounded bg-[#f5d76e]/20 px-1.5 text-[10px] font-bold text-[#f5d76e]">
                          갱신
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[11px] font-normal leading-snug text-[#d4c9a8]">
                      {desc}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function portraitForView(
  court: CourtState,
  stmtId: string | undefined,
  fallback: PortraitKey,
): PortraitKey {
  if (court.dialogue && court.dialogue.length > 0) {
    for (let i = court.dialogue.length - 1; i >= 0; i--) {
      if (court.dialogue[i].portrait) return court.dialogue[i].portrait!;
    }
  }
  if (court.round === 5 && court.stage >= 3 && stmtId === "r5b-s5") {
    return "penguin-sweating";
  }
  return fallback;
}

function speakerForPortrait(portrait: PortraitKey, fallback: SpeakerId): SpeakerId {
  if (portrait.startsWith("princess")) return "princess";
  if (portrait.startsWith("lion")) return "lion";
  if (portrait.startsWith("turtle")) return "judge";
  if (portrait.startsWith("fox")) return "fox";
  if (portrait.startsWith("owl")) return "owl";
  if (portrait.startsWith("bunny")) return "tori";
  if (portrait.startsWith("raccoon")) return "mongsil";
  if (portrait.startsWith("cat")) return "nabi";
  if (portrait.startsWith("penguin")) return "pengpeng";
  if (portrait.startsWith("squirrel")) return "choco";
  return fallback;
}
