"use client";

import { useEffect, useMemo, useState } from "react";
import { BACKGROUNDS, CLOSEUPS } from "@/data/tteokguk/assets";
import { EVIDENCE_ORDER, evidenceById } from "@/data/tteokguk/evidence";
import { getActiveHotspots } from "@/data/tteokguk/locations";
import type {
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
  LOCATIONS,
  LOCATION_ORDER,
  locationName,
  moveTo,
  NPCS,
  obtainedCount,
  openRecord,
  presentToNpc,
  selectRecordDetail,
  setMode,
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
}: {
  state: InvestigateState;
  setState: (s: InvestigateState | ((prev: InvestigateState) => InvestigateState)) => void;
  onDepart: () => void;
}) {
  const loc = LOCATIONS[state.locationId];
  const closeupDef = state.closeup ? loc.closeups[state.closeup] : undefined;
  const stageSrc = closeupDef ? CLOSEUPS[closeupDef.image] : BACKGROUNDS[loc.background];
  const hotspots = useMemo(() => getActiveHotspots(loc, closeupDef), [loc, closeupDef]);
  const obtained = useMemo(() => {
    const s = new Set<string>();
    for (const id of [...EVIDENCE_ORDER, "candlestick" as EvidenceId]) {
      if (state.evidence[id]?.obtained) s.add(id);
    }
    return s;
  }, [state.evidence]);

  const ready = canDepart(state);
  const n = obtainedCount(state);

  // 토스트 자동 숨김
  useEffect(() => {
    if (!state.toast) return;
    const t = window.setTimeout(() => setState((s) => clearToast(s)), 2600);
    return () => window.clearTimeout(t);
  }, [state.toast, setState]);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientBackdrop hintSrc={stageSrc} />

      <div className="relative z-10 flex flex-1 flex-col px-2.5 pb-3 pt-2 sm:px-3">
        {/* 상단 바 */}
        <div className="mb-2 flex items-center gap-1.5">
          <div className="min-w-0 flex-1 rounded-lg border border-[#c9a227]/70 bg-[#0d1528]/90 px-2 py-1.5">
            <p className="truncate text-xs font-extrabold text-[#f5e6b8]">{locationName(state.locationId)}</p>
          </div>
          <button
            type="button"
            onClick={() => setState((s) => openRecord(s, true))}
            className="shrink-0 rounded-lg border border-[#c9a227] bg-[#1a2744] px-2 py-1.5 text-[11px] font-bold text-[#f5d76e]"
          >
            법정 기록 ({n}/16)
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={onDepart}
            className={cx(
              "shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-extrabold",
              ready
                ? "border-2 border-[#f5d76e] bg-gradient-to-b from-[#f5d76e] to-[#c9a227] text-[#1a1208] shadow-[0_0_12px_rgba(245,215,110,0.5)]"
                : "border border-[#5a5040] bg-[#1a1520]/60 text-[#6a6050]",
            )}
          >
            법정으로 출발!
          </button>
        </div>

        {/* 스테이지 */}
        <div className="relative shrink-0">
          <StageFrame src={stageSrc} priority>
            {state.mode === "examine" && !state.dialogue && (
              <HotspotLayer
                hotspots={hotspots}
                obtained={obtained}
                onSelect={(h) => setState((s) => examineHotspot(s, h))}
              />
            )}
          </StageFrame>
          {state.closeup && (
            <button
              type="button"
              onClick={() => setState((s) => exitCloseup(s))}
              className="absolute right-2 top-2 z-20 rounded-md border border-[#c9a227] bg-[#0d1528]/90 px-2 py-1 text-[11px] font-bold text-[#f5e6b8] shadow"
            >
              ← 방으로 돌아가기
            </button>
          )}
        </div>

        {/* 토스트 */}
        {state.toast && (
          <div className="animate-pop pointer-events-none absolute left-1/2 top-24 z-30 w-[90%] max-w-sm -translate-x-1/2 rounded-xl border-2 border-[#f5d76e] bg-[#1a2744]/95 px-3 py-2 text-center text-sm font-bold text-[#fff8e7] shadow-xl">
            {state.toast}
          </div>
        )}

        {/* 하단 영역 */}
        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          {state.dialogue && state.dialogue.length > 0 ? (
            <DialogueQueue
              key={state.dialogue[0].id}
              lines={state.dialogue}
              onDone={() => setState((s) => clearDialogue(s))}
            />
          ) : state.mode === "talk" && state.activeNpc ? (
            <TalkPanel
              npcId={state.activeNpc}
              state={state}
              onTopic={(id) => setState((s) => talkTopic(s, id))}
              onBack={() => setState((s) => setMode(s, "idle"))}
            />
          ) : state.mode === "present" && state.activeNpc ? (
            <PresentPanel
              state={state}
              onPick={(id) => setState((s) => presentToNpc(s, id))}
              onBack={() => setState((s) => setMode(s, "idle"))}
            />
          ) : state.mode === "move" ? (
            <MovePanel
              current={state.locationId}
              onMove={(id) => setState((s) => moveTo(s, id))}
              onBack={() => setState((s) => setMode(s, "idle"))}
            />
          ) : state.mode === "talk" || state.mode === "present" ? (
            <NpcPickPanel
              npcIds={loc.npcs}
              mode={state.mode}
              onPick={(id) =>
                setState((s) => (state.mode === "talk" ? startTalk(s, id) : startPresent(s, id)))
              }
              onBack={() => setState((s) => setMode(s, "idle"))}
            />
          ) : (
            <CommandBar
              mode={state.mode}
              onCommand={(m) => {
                if (m === "talk" || m === "present") {
                  if (loc.npcs.length === 1) {
                    setState((s) => (m === "talk" ? startTalk(s, loc.npcs[0]) : startPresent(s, loc.npcs[0])));
                  } else {
                    setState((s) => setMode(s, m));
                  }
                } else {
                  setState((s) => setMode(s, m));
                }
              }}
            />
          )}
        </div>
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
    <div className="flex flex-col gap-2">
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
  onCommand,
}: {
  mode: InvestigateState["mode"];
  onCommand: (m: InvestigateState["mode"]) => void;
}) {
  const cmds: { id: InvestigateState["mode"]; label: string }[] = [
    { id: "examine", label: "조사하기" },
    { id: "talk", label: "대화하기" },
    { id: "present", label: "제시하기" },
    { id: "move", label: "이동하기" },
  ];
  return (
    <div className="mt-auto grid grid-cols-2 gap-2">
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
  mode,
  onPick,
  onBack,
}: {
  npcIds: NpcId[];
  mode: "talk" | "present";
  onPick: (id: NpcId) => void;
  onBack: () => void;
}) {
  return (
    <div className="mt-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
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
            {NPCS[id].name}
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
  const npc = NPCS[npcId];
  const topics = npc.topics.filter((t) => {
    if (t.requiresFlag && !state.flags[t.requiresFlag]) return false;
    if (t.requiresEvidence && !state.evidence[t.requiresEvidence]?.obtained) return false;
    return true;
  });
  return (
    <div className="mt-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <div className="mb-2 flex items-center gap-2">
        <PortraitFrame portrait={npc.defaultPortrait} speaker={npcId === "lion" ? "lion" : npcId === "tori" ? "tori" : npcId === "mongsil" ? "mongsil" : npcId === "pengpeng" ? "pengpeng" : npcId === "choco" ? "choco" : npcId === "nabi" ? "nabi" : "owl"} size="sm" />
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
    <div className="mt-auto max-h-56 overflow-y-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <p className="mb-2 text-center text-sm font-bold text-[#f5d76e]">제시할 증거품</p>
      <div className="flex flex-col gap-1.5">
        {owned.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            className="rounded-lg border border-[#c9a227]/50 bg-[#0d1528] px-2 py-2 text-left text-sm font-bold text-[#f5e6b8] active:scale-95"
          >
            {evidenceById(id).name}
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          취소
        </button>
      </div>
    </div>
  );
}

function MovePanel({
  current,
  onMove,
  onBack,
}: {
  current: LocationId;
  onMove: (id: LocationId) => void;
  onBack: () => void;
}) {
  return (
    <div className="mt-auto max-h-56 overflow-y-auto rounded-xl border border-[#c9a227] bg-[#1a2744]/95 p-3">
      <p className="mb-2 text-center text-sm font-bold text-[#f5d76e]">어디로 이동할까요?</p>
      <div className="flex flex-col gap-1.5">
        {LOCATION_ORDER.map((id) => (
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
            {LOCATIONS[id].name}
            {id === current ? " (현재)" : ""}
          </button>
        ))}
        <button type="button" onClick={onBack} className="py-1 text-xs text-[#8a7a5c] underline">
          취소
        </button>
      </div>
    </div>
  );
}
