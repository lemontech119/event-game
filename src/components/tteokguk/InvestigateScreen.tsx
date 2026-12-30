"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BACKGROUNDS, CLOSEUPS, evidenceImage } from "@/data/tteokguk/assets";
import { EVIDENCE_LIST, EVIDENCE_ORDER, evidenceById } from "@/data/tteokguk/evidence";
import {
  getActiveHotspots,
  getEmptyObservations,
  getExamineHint,
} from "@/data/tteokguk/locations";
import type {
  DialogueLine,
  EvidenceId,
  InvestigateState,
  LocationId,
  NpcId,
} from "@/data/tteokguk/types";
import {
  canDepart,
  clearDialogue,
  clearToast,
  compareEvidence,
  examineHotspot,
  exitCloseup,
  investigationLabel,
  isHotspotDone,
  locationName,
  locationOrderFor,
  moveTo,
  observeEmpty,
  openRecord,
  presentToNpc,
  resolveLocation,
  resolveNpc,
  selectRecordDetail,
  setMode,
  showExamineHint,
  startPresent,
  startTalk,
  talkTopic,
} from "@/lib/tteokguk/investigate";
import { cx } from "@/lib/engine";
import { CourtRecordModal } from "./CourtRecordModal";
import { DialogueBox } from "./DialogueBox";
import { HotspotLayer } from "./HotspotLayer";
import { PortraitFrame } from "./PortraitFrame";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

export function InvestigateScreen({
  state,
  setState,
  onDepart,
  hearts,
}: {
  state: InvestigateState;
  setState: (s: InvestigateState | ((prev: InvestigateState) => InvestigateState)) => void;
  onDepart: () => void;
  /** 2차 조사에서 표시할 이어진 하트 (선택) */
  hearts?: number;
}) {
  const loc = resolveLocation(state);
  const closeupDef = state.closeup ? loc.closeups[state.closeup] : undefined;
  const stageSrc = closeupDef ? CLOSEUPS[closeupDef.image] : BACKGROUNDS[loc.background];
  const hotspots = useMemo(() => getActiveHotspots(loc, closeupDef), [loc, closeupDef]);
  const observeCursor = useRef<Record<string, number>>({});
  const moveOrder = locationOrderFor(state);

  const ready = canDepart(state);
  const hasDialogue = Boolean(state.dialogue && state.dialogue.length > 0);
  const examining = state.mode === "examine";

  // 토스트 자동 숨김
  useEffect(() => {
    if (!state.toast) return;
    const t = window.setTimeout(() => setState((s) => clearToast(s)), 2600);
    return () => window.clearTimeout(t);
  }, [state.toast, setState]);

  const guideLine = useMemo((): DialogueLine => {
    if (examining && state.examineNote) {
      return {
        id: state.examineNote.id,
        speaker: "princess",
        speakerLabel: "공주님",
        text: state.examineNote.text,
      };
    }
    if (examining) {
      return {
        id: "guide-examine",
        speaker: "princess",
        speakerLabel: "공주님",
        portrait: "princess-confident",
        text: state.closeup
          ? "확대된 장면을 살펴보자. 수상한 곳을 직접 터치해!"
          : "어디를 조사해볼까? 수상한 곳을 직접 터치해보자!",
      };
    }
    const ambience: Record<LocationId, string> = {
      detention: "라이언이 기다려. 현장으로 가서 단서를 모으자.",
      kitchen: "왕국 대주방… 분홍빛 수증기와 달콤한 냄새가 뒤섞여 있어.",
      storeroom: "얼음 창고의 차가운 공기가 볼을 스친다.",
      dessert: "달콤한 향이 가득한 디저트 작업실이야.",
      banquet: "신년 연회장. 화려하지만 어딘가 수상해.",
      guard: "경비 초소. 일지와 시계가 진실을 말해 줄지도.",
      backyard: "왕궁 뒷마당. 납품 수레와 바퀴 자국이 눈 위에 남아 있어.",
    };
    return {
      id: "guide-idle",
      speaker: "princess",
      speakerLabel: "공주님",
      portrait: "princess-thinking",
      text: ambience[state.locationId] ?? "커맨드를 골라 조사를 이어가자.",
    };
  }, [examining, state.closeup, state.examineNote, state.locationId]);

  const onEmptyTap = () => {
    const key = `${state.locationId}:${state.closeup ?? "room"}`;
    const pool = getEmptyObservations(state.locationId, state.closeup);
    const idx = observeCursor.current[key] ?? 0;
    observeCursor.current[key] = (idx + 1) % pool.length;
    const text = pool[idx] ?? pool[0];
    setState((s) => observeEmpty(s, text));
  };

  const onHint = () => {
    const text = getExamineHint(state.locationId, state.closeup);
    setState((s) => showExamineHint(s, text));
  };

  const showCommands =
    !hasDialogue &&
    state.mode !== "talk" &&
    state.mode !== "present" &&
    state.mode !== "move";

  const showSubPanel =
    !hasDialogue &&
    (state.mode === "talk" || state.mode === "present" || state.mode === "move");

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop hintSrc={stageSrc} />

      <div className="relative z-10 flex flex-1 flex-col gap-3 px-2.5 pb-3 pt-2 sm:px-3">
        {/* 상단 바 — 출발 버튼은 명령 영역으로 내려 좁은 폭에서도 잘리지 않게 */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="min-w-0 flex-1 rounded-lg border border-[#c9a227]/70 bg-[#0d1528]/90 px-2 py-1.5">
            <p className="truncate text-[10px] font-bold tracking-wide text-[#c9a227]/90">
              {investigationLabel(state)}
            </p>
            <p className="truncate text-xs font-extrabold text-[#f5e6b8]">
              {locationName(state.locationId)}
            </p>
          </div>
          {typeof hearts === "number" && (
            <div
              className="shrink-0 rounded-lg border border-[#c9a227]/50 bg-[#1a2744]/90 px-2 py-1.5 text-sm tracking-tight"
              aria-label={`신뢰도 ${hearts}/5`}
            >
              {"❤️".repeat(hearts)}
              {"🖤".repeat(Math.max(0, 5 - hearts))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setState((s) => openRecord(s, true))}
            className="shrink-0 rounded-lg border border-[#c9a227] bg-[#1a2744] px-2 py-1.5 text-[11px] font-bold text-[#f5d76e]"
          >
            법정 기록
          </button>
        </div>

        {/* 스테이지 — 16:9 유지, 잘림 없음 */}
        <div className="relative shrink-0">
          <StageFrame src={stageSrc} priority>
            {examining && !hasDialogue && (
              <HotspotLayer
                hotspots={hotspots}
                isDone={(h) => isHotspotDone(state, h)}
                onSelect={(h) => setState((s) => examineHotspot(s, h))}
                onEmpty={onEmptyTap}
              />
            )}
          </StageFrame>
        </div>

        {/* 토스트 */}
        {state.toast && (
          <EvidenceToast message={state.toast} />
        )}

        {/* 대사창 — 장면 바로 아래 상시 표시 (중간 공백 없음) */}
        <div className="relative shrink-0">
          {hasDialogue ? (
            <DialogueQueue
              key={state.dialogue![0].id}
              lines={state.dialogue}
              onDone={() => setState((s) => clearDialogue(s))}
            />
          ) : (
            <GuidePanel
              line={guideLine}
              showHint={examining}
              onHint={onHint}
              statusNote={Boolean(state.examineNote)}
            />
          )}
        </div>

        {/* 커맨드 — 대사창 바로 아래 gap-3 밀착 (1·2차 조사 동일: 출발은 명령 아래) */}
        {showCommands && (
          <>
            <CommandBar
              mode={state.mode}
              closeup={Boolean(state.closeup)}
              onCommand={(m) => {
                if (m === "talk" || m === "present") {
                  if (loc.npcs.length === 1) {
                    setState((s) =>
                      m === "talk" ? startTalk(s, loc.npcs[0]) : startPresent(s, loc.npcs[0]),
                    );
                  } else {
                    setState((s) => setMode(s, m));
                  }
                } else {
                  setState((s) => setMode(s, m));
                }
              }}
              onEndExamine={() => setState((s) => setMode(s, "idle"))}
              onExitCloseup={() => setState((s) => exitCloseup(s))}
            />
            {state.mode === "idle" && (
              <button
                type="button"
                disabled={!ready}
                onClick={onDepart}
                className={cx(
                  "w-full shrink-0 rounded-xl px-3 py-3 text-sm font-extrabold active:scale-95",
                  ready
                    ? "border-2 border-[#f5d76e] bg-gradient-to-b from-[#f5d76e] to-[#c9a227] text-[#1a1208] shadow-[0_0_12px_rgba(245,215,110,0.5)]"
                    : "border border-[#5a5040] bg-[#1a1520]/60 text-[#6a6050]",
                )}
              >
                법정으로 출발!
              </button>
            )}
          </>
        )}

        {showSubPanel && state.mode === "talk" && state.activeNpc && (
          <TalkPanel
            npcId={state.activeNpc}
            state={state}
            onTopic={(id) => setState((s) => talkTopic(s, id))}
            onBack={() => setState((s) => setMode(s, "idle"))}
          />
        )}
        {showSubPanel && state.mode === "present" && state.activeNpc && (
          <PresentPanel
            state={state}
            onPick={(id) => setState((s) => presentToNpc(s, id))}
            onBack={() => setState((s) => setMode(s, "idle"))}
          />
        )}
        {showSubPanel && state.mode === "move" && (
          <MovePanel
            current={state.locationId}
            order={moveOrder}
            day={state.day}
            onMove={(id) => setState((s) => moveTo(s, id))}
            onBack={() => setState((s) => setMode(s, "idle"))}
          />
        )}
        {showSubPanel && (state.mode === "talk" || state.mode === "present") && !state.activeNpc && (
          <NpcPickPanel
            npcIds={loc.npcs}
            state={state}
            mode={state.mode}
            onPick={(id) =>
              setState((s) => (state.mode === "talk" ? startTalk(s, id) : startPresent(s, id)))
            }
            onBack={() => setState((s) => setMode(s, "idle"))}
          />
        )}
      </div>

      {state.showRecord && (
        <CourtRecordModal
          state={state}
          onClose={() => setState((s) => openRecord(s, false))}
          onSelect={(id) => setState((s) => selectRecordDetail(s, id))}
          onCompare={(id) => setState((s) => compareEvidence(s, id))}
        />
      )}
    </div>
  );
}

function GuidePanel({
  line,
  showHint,
  onHint,
  statusNote,
}: {
  line: DialogueLine;
  showHint: boolean;
  onHint: () => void;
  /** 빈 곳 관찰·힌트 등 논블로킹 안내 — ▼ 숨김 */
  statusNote?: boolean;
}) {
  return (
    <div className="relative">
      {showHint && (
        <button
          type="button"
          onClick={onHint}
          className="absolute -top-3 right-3 z-10 rounded-md border-2 border-[#c9a227] bg-gradient-to-b from-[#2a3d66] to-[#1a2744] px-2.5 py-0.5 text-[11px] font-extrabold text-[#f5d76e] shadow-md active:scale-95"
        >
          💡 힌트
        </button>
      )}
      <DialogueBox
        key={line.id + line.text}
        line={line}
        onNext={() => {}}
        showAdvance={!statusNote}
        className="pointer-events-none select-none"
      />
    </div>
  );
}

function DialogueQueue({
  lines,
  onDone,
}: {
  lines: InvestigateState["dialogue"];
  onDone: () => void;
}) {
  const [i, setI] = useState(0);
  const line = lines![i];
  const portrait = line.portrait;

  return (
    <div className="flex shrink-0 flex-col gap-2">
      {portrait && line.speaker !== "narrator" && (
        <div className="flex justify-center">
          <PortraitFrame portrait={portrait} speaker={line.speaker} size="sm" />
        </div>
      )}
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

function CommandBar({
  mode,
  closeup,
  onCommand,
  onEndExamine,
  onExitCloseup,
}: {
  mode: InvestigateState["mode"];
  closeup: boolean;
  onCommand: (m: InvestigateState["mode"]) => void;
  onEndExamine: () => void;
  onExitCloseup: () => void;
}) {
  if (mode === "examine") {
    return (
      <div className="grid shrink-0 grid-cols-2 gap-3">
        {closeup ? (
          <button
            type="button"
            onClick={onExitCloseup}
            className="col-span-2 rounded-xl border-2 border-[#c9a227] bg-[#1a2744]/95 py-3 text-sm font-extrabold text-[#f5e6b8] active:scale-95"
          >
            ← 방으로 돌아가기
          </button>
        ) : (
          <button
            type="button"
            onClick={onEndExamine}
            className="col-span-2 rounded-xl border-2 border-[#c9a227] bg-[#1a2744]/95 py-3 text-sm font-extrabold text-[#f5e6b8] active:scale-95"
          >
            조사 끝내기
          </button>
        )}
      </div>
    );
  }

  const cmds: { id: InvestigateState["mode"]; label: string }[] = [
    { id: "examine", label: "조사하기" },
    { id: "talk", label: "대화하기" },
    { id: "present", label: "제시하기" },
    { id: "move", label: "이동하기" },
  ];
  return (
    <div className="grid shrink-0 grid-cols-2 gap-3">
      {cmds.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onCommand(c.id)}
          className={cx(
            "rounded-xl border-2 py-3 text-sm font-extrabold active:scale-95",
            mode === c.id
              ? "border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] text-[#fff8e7]"
              : "border-[#c9a227]/70 bg-[#1a2744]/90 text-[#f5e6b8]",
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

function NpcPickPanel({
  npcIds,
  state,
  mode,
  onPick,
  onBack,
}: {
  npcIds: NpcId[];
  state: InvestigateState;
  mode: "talk" | "present";
  onPick: (id: NpcId) => void;
  onBack: () => void;
}) {
  return (
    <div className="shrink-0 rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <p className="mb-2 text-center text-sm font-bold text-[#f5d76e]">
        {mode === "talk" ? "누구와 대화할까요?" : "누구에게 제시할까요?"}
      </p>
      <div className="flex flex-col gap-2">
        {npcIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            className="rounded-lg border border-[#c9a227]/60 bg-[#0d1528] py-2.5 font-bold text-[#f5e6b8] active:scale-95"
          >
            {resolveNpc(state, id).name}
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          취소
        </button>
      </div>
    </div>
  );
}

function TalkPanel({
  npcId,
  state,
  onTopic,
  onBack,
}: {
  npcId: NpcId;
  state: InvestigateState;
  onTopic: (id: string) => void;
  onBack: () => void;
}) {
  const npc = resolveNpc(state, npcId);
  const topics = npc.topics.filter((t) => {
    if (t.requiresFlag && !state.flags[t.requiresFlag]) return false;
    if (t.requiresEvidence && !state.evidence[t.requiresEvidence]?.obtained) return false;
    return true;
  });
  return (
    <div className="shrink-0 rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <div className="mb-2 flex items-center gap-2">
        <PortraitFrame
          portrait={npc.defaultPortrait}
          speaker={
            npcId === "lion"
              ? "lion"
              : npcId === "tori"
                ? "tori"
                : npcId === "mongsil"
                  ? "mongsil"
                  : npcId === "pengpeng"
                    ? "pengpeng"
                    : npcId === "choco"
                      ? "choco"
                      : npcId === "nabi"
                        ? "nabi"
                        : "owl"
          }
          size="sm"
        />
        <p className="font-bold text-[#f5e6b8]">{npc.name}</p>
      </div>
      <div className="flex flex-col gap-2">
        {topics.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTopic(t.id)}
            className="rounded-lg border border-[#c9a227]/60 bg-[#0d1528] py-2.5 text-sm font-bold text-[#f5e6b8] active:scale-95"
          >
            {t.label}
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          돌아가기
        </button>
      </div>
    </div>
  );
}

function PresentPanel({
  state,
  onPick,
  onBack,
}: {
  state: InvestigateState;
  onPick: (id: EvidenceId) => void;
  onBack: () => void;
}) {
  const owned = EVIDENCE_ORDER.filter((id) => state.evidence[id]?.obtained);
  if (state.evidence.candlestick?.obtained) owned.push("candlestick");
  return (
    <div className="max-h-56 shrink-0 overflow-y-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <p className="mb-2 text-center text-sm font-bold text-[#f5d76e]">제시할 증거품</p>
      <div className="flex flex-col gap-1.5">
        {owned.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            className="flex items-center gap-2 rounded-lg border border-[#c9a227]/50 bg-[#0d1528] px-2 py-2 text-left text-sm font-bold text-[#f5e6b8] active:scale-95"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={evidenceImage(id)}
              alt=""
              className="h-10 w-10 shrink-0 rounded-md border border-amber-400/40 object-cover"
            />
            <span className="min-w-0 flex-1">{evidenceById(id).name}</span>
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          취소
        </button>
      </div>
    </div>
  );
}

function evidenceIdFromToast(message: string): EvidenceId | null {
  for (const e of EVIDENCE_LIST) {
    if (message.includes(`『${e.name}』`)) return e.id;
  }
  return null;
}

function EvidenceToast({ message }: { message: string }) {
  const id = evidenceIdFromToast(message);
  return (
    <div className="animate-pop pointer-events-none absolute left-1/2 top-24 z-30 flex w-[90%] max-w-sm -translate-x-1/2 items-center gap-2.5 rounded-xl border-2 border-[#f5d76e] bg-[#1a2744]/95 px-3 py-2 text-sm font-bold text-[#fff8e7] shadow-xl">
      {id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={evidenceImage(id)}
          alt=""
          className="h-10 w-10 shrink-0 rounded-md border border-amber-400/50 object-cover"
        />
      ) : null}
      <span className="min-w-0 flex-1 text-left leading-snug">{message}</span>
    </div>
  );
}

function MovePanel({
  current,
  order,
  day,
  onMove,
  onBack,
}: {
  current: LocationId;
  order: LocationId[];
  day: 1 | 2;
  onMove: (id: LocationId) => void;
  onBack: () => void;
}) {
  return (
    <div className="max-h-56 shrink-0 overflow-y-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <p className="mb-2 text-center text-sm font-bold text-[#f5d76e]">어디로 이동할까요?</p>
      <div className="flex flex-col gap-1.5">
        {order.map((id) => (
          <button
            key={id}
            type="button"
            disabled={id === current}
            onClick={() => onMove(id)}
            className={cx(
              "rounded-lg border px-2 py-2 text-left text-sm font-bold active:scale-95",
              id === current
                ? "border-[#5a5040] text-[#6a6050]"
                : "border-[#c9a227]/50 bg-[#0d1528] text-[#f5e6b8]",
            )}
          >
            {locationName(id)}
            {id === current ? " (현재)" : ""}
            {day === 2 && id === "backyard" && current !== "backyard" ? " · NEW" : ""}
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          취소
        </button>
      </div>
    </div>
  );
}
