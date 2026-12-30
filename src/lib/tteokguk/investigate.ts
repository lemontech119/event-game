import {
  CORE_EVIDENCE_DAY1,
  CORE_EVIDENCE_DAY2,
  EVIDENCE_LIST,
  EVIDENCE_ORDER,
  evidenceById,
} from "@/data/tteokguk/evidence";
import {
  DAY1_LUNCHBOX_HOTSPOT,
  DAY1_PACK_HOTSPOT,
  DAY2_LUNCHBOX_HOTSPOT,
  DAY2_PACK_HOTSPOT,
  DEPART_LINES_DAY2,
  LOCATION_ORDER_DAY2,
  NPCS_DAY2,
} from "@/data/tteokguk/day2";
import { LOCATIONS, LOCATION_ORDER } from "@/data/tteokguk/locations";
import { DEPART_LINES, KITCHEN_INTRO, NPCS } from "@/data/tteokguk/npcs";
import type {
  CommandMode,
  DialogueLine,
  EvidenceId,
  Hotspot,
  InvestigateFlags,
  InvestigateState,
  LocationDef,
  LocationId,
  NpcDef,
  NpcId,
} from "@/data/tteokguk/types";

function emptyEvidence(): InvestigateState["evidence"] {
  const e = {} as InvestigateState["evidence"];
  for (const def of EVIDENCE_LIST) {
    e[def.id] = { obtained: false, updated: false };
  }
  return e;
}

const DEFAULT_FLAGS: InvestigateFlags = {
  kitchenIntroDone: false,
  seenJamStickers: false,
  bottleSnowflakeMatched: false,
  wrapperTriangleMatched: false,
  owlClockTestimony: false,
  ribbonBoxChecked: false,
  chocoRibbonTopic: false,
};

export function createInvestigateState(): InvestigateState {
  const evidence = emptyEvidence();
  evidence.badge = { obtained: true, updated: false };
  return {
    day: 1,
    locationId: "kitchen",
    closeup: null,
    mode: "idle",
    evidence,
    flags: { ...DEFAULT_FLAGS },
    toast: "증거품 획득! 『변호사 배지』",
    dialogue: KITCHEN_INTRO,
    examineNote: null,
    activeNpc: "tori",
    presentEvidence: null,
    showRecord: false,
    recordDetail: null,
  };
}

/** 2차 조사 시작 — 증거·플래그·하트 관련 조사 상태 유지 */
export function startSecondInvestigation(prev: InvestigateState): InvestigateState {
  return {
    ...prev,
    day: 2,
    locationId: "backyard",
    closeup: null,
    mode: "idle",
    dialogue: null,
    examineNote: null,
    toast: null,
    activeNpc: null,
    presentEvidence: null,
    showRecord: false,
    recordDetail: null,
  };
}

export function locationOrderFor(state: InvestigateState): LocationId[] {
  return state.day === 2 ? LOCATION_ORDER_DAY2 : LOCATION_ORDER;
}

export function resolveNpc(state: InvestigateState, npcId: NpcId): NpcDef {
  if (state.day === 2 && NPCS_DAY2[npcId]) {
    return NPCS_DAY2[npcId]!;
  }
  return NPCS[npcId];
}

function patchHotspotList(list: Hotspot[], day: 1 | 2): Hotspot[] {
  return list.map((h) => {
    if (h.id === "c2-box") {
      return day === 1 ? DAY1_LUNCHBOX_HOTSPOT : DAY2_LUNCHBOX_HOTSPOT;
    }
    if (h.id === "c3-pack") {
      return day === 1 ? DAY1_PACK_HOTSPOT : DAY2_PACK_HOTSPOT;
    }
    return h;
  });
}

export function resolveLocation(state: InvestigateState): LocationDef {
  const base = LOCATIONS[state.locationId];
  if (state.locationId === "backyard") return base;

  const roomHotspots = patchHotspotList(base.roomHotspots, state.day);
  const closeups: LocationDef["closeups"] = {};
  for (const [key, cu] of Object.entries(base.closeups)) {
    if (!cu) continue;
    closeups[key as keyof LocationDef["closeups"]] = {
      ...cu,
      hotspots: patchHotspotList(cu.hotspots, state.day),
    };
  }

  // 2차 조사: 연회장에는 나비만 (쪼꼬는 뒷마당)
  let npcs = base.npcs;
  if (state.day === 2 && state.locationId === "banquet") {
    npcs = ["nabi"];
  }

  return { ...base, roomHotspots, closeups, npcs };
}

export function obtainedCount(state: InvestigateState): number {
  return EVIDENCE_ORDER.filter((id) => state.evidence[id]?.obtained).length;
}

export function coreObtainedCount(state: InvestigateState): number {
  const cores = state.day === 2 ? CORE_EVIDENCE_DAY2 : CORE_EVIDENCE_DAY1;
  return cores.filter((id) => state.evidence[id]?.obtained).length;
}

export function canDepart(state: InvestigateState): boolean {
  if (state.day === 1) {
    const cores = CORE_EVIDENCE_DAY1.every((id) => state.evidence[id]?.obtained);
    return (
      cores &&
      state.flags.bottleSnowflakeMatched &&
      state.flags.owlClockTestimony &&
      state.evidence["slow-clock"].obtained
    );
  }
  // day 2
  const cores = CORE_EVIDENCE_DAY2.every((id) => state.evidence[id]?.obtained);
  return cores && state.flags.wrapperTriangleMatched;
}

export function missingCoreHints(state: InvestigateState): string {
  const missing: string[] = [];
  if (state.day === 1) {
    const map: Partial<Record<EvidenceId, string>> = {
      apron: "왕국 대주방 바닥 확대(찜기)",
      steamer: "왕국 대주방 바닥 확대(찜기)",
      wrapper: "왕국 대주방 바닥 확대(찜기)",
      "pink-soup": "왕국 대주방 솥",
      "glass-bottle": "왕국 대주방 바닥 확대(깨진 병)",
      bamboo: "얼음 창고 확대",
      ribbon: "얼음 창고 확대",
      menu: "신년 연회장 확대",
      "patrol-log": "경비 초소 확대",
      "slow-clock": "경비 초소 확대(시계 비교)",
    };
    for (const id of CORE_EVIDENCE_DAY1) {
      if (!state.evidence[id]?.obtained && map[id]) missing.push(map[id]!);
    }
    if (!state.flags.bottleSnowflakeMatched) missing.push("깨진 병 ↔ 디저트 냉동고 스티커 비교");
    if (!state.flags.owlClockTestimony) missing.push("올빼에게 『야간 순찰 일지』 제시");
  } else {
    const map: Partial<Record<EvidenceId, string>> = {
      "key-ledger": "창고에서 몽실에게 『차가운 찜기』 제시",
      lunchbox: "얼음 창고 확대(은색 도시락)",
      "pack-sample": "디저트 작업실 확대",
      "pink-cover": "왕궁 뒷마당 납품 수레 확대",
      "dessert-draft": "왕궁 뒷마당 처마 아래 상자",
    };
    for (const id of CORE_EVIDENCE_DAY2) {
      if (!state.evidence[id]?.obtained && map[id]) missing.push(map[id]!);
    }
    if (!state.flags.wrapperTriangleMatched) missing.push("황금 포장지 ↔ 삼각 견본 비교");
  }
  const uniq = [...new Set(missing)];
  if (uniq.length === 0) {
    return state.day === 2
      ? "공주님, 이제 2일차 법정에 가도 될 것 같아요!"
      : "공주님, 이제 법정에 가도 될 것 같아요!";
  }
  return `아직 이쪽을 확인해 보세요: ${uniq.slice(0, 2).join(" · ")}`;
}

function grant(
  state: InvestigateState,
  id: EvidenceId,
  opts?: { updated?: boolean; toast?: string },
): InvestigateState {
  const prev = state.evidence[id];
  const next = {
    ...state.evidence,
    [id]: {
      obtained: true,
      updated: opts?.updated ?? prev.updated,
    },
  };
  const toast =
    opts?.toast ??
    (prev.obtained
      ? opts?.updated
        ? `법정 기록이 갱신되었습니다! 『${evidenceById(id).name}』`
        : null
      : `증거품 획득! 『${evidenceById(id).name}』`);
  return { ...state, evidence: next, toast: toast ?? state.toast };
}

function tryMatchBottle(state: InvestigateState): InvestigateState {
  if (!state.evidence["glass-bottle"].obtained) return state;
  if (!state.flags.seenJamStickers) return state;
  if (state.flags.bottleSnowflakeMatched) return state;
  return grant(
    {
      ...state,
      flags: { ...state.flags, bottleSnowflakeMatched: true },
    },
    "glass-bottle",
    { updated: true, toast: "법정 기록이 갱신되었습니다! 파란 눈송이 스티커 일치!" },
  );
}

function tryMatchWrapper(state: InvestigateState): InvestigateState {
  if (!state.evidence.wrapper.obtained || !state.evidence["pack-sample"].obtained) return state;
  if (state.flags.wrapperTriangleMatched) return state;
  return grant(
    {
      ...state,
      flags: { ...state.flags, wrapperTriangleMatched: true },
    },
    "wrapper",
    { updated: true, toast: "법정 기록이 갱신되었습니다! 삼각 칼선 일치!" },
  );
}

/** pink-cover는 획득 시 바로 갱신 설명 적용 (디저트 작업실 천 추정, 범인 단정 없음) */
function grantPinkCover(state: InvestigateState): InvestigateState {
  return grant(state, "pink-cover", {
    updated: true,
    toast: "증거품 획득! 『딸기 무늬 수레 덮개』",
  });
}

export function setMode(state: InvestigateState, mode: CommandMode): InvestigateState {
  return {
    ...state,
    mode,
    activeNpc: mode === "talk" || mode === "present" ? state.activeNpc : null,
    presentEvidence: null,
    dialogue: null,
    examineNote: null,
  };
}

export function moveTo(state: InvestigateState, locationId: LocationId): InvestigateState {
  const allowed = locationOrderFor(state);
  if (!allowed.includes(locationId)) return state;
  if (state.day === 1 && locationId === "backyard") return state;
  return {
    ...state,
    locationId,
    closeup: null,
    mode: "idle",
    dialogue: null,
    examineNote: null,
    activeNpc: null,
    presentEvidence: null,
  };
}

export function exitCloseup(state: InvestigateState): InvestigateState {
  return { ...state, closeup: null, mode: "idle", dialogue: null, examineNote: null };
}

export function clearToast(state: InvestigateState): InvestigateState {
  return { ...state, toast: null };
}

export function clearDialogue(state: InvestigateState): InvestigateState {
  return {
    ...state,
    dialogue: null,
    mode: state.closeup || state.mode === "examine" ? "examine" : "idle",
    flags: { ...state.flags, kitchenIntroDone: true },
    activeNpc: null,
    presentEvidence: null,
  };
}

export function observeEmpty(state: InvestigateState, text: string): InvestigateState {
  return {
    ...state,
    mode: "examine",
    examineNote: {
      id: `obs-${Date.now()}`,
      text,
    },
    activeNpc: null,
  };
}

export function showExamineHint(state: InvestigateState, text: string): InvestigateState {
  return {
    ...state,
    mode: "examine",
    examineNote: {
      id: `hint-${Date.now()}`,
      text,
    },
    activeNpc: null,
  };
}

export function isHotspotDone(state: InvestigateState, hotspot: Hotspot): boolean {
  if (hotspot.evidenceId) {
    return Boolean(state.evidence[hotspot.evidenceId]?.obtained);
  }
  if (hotspot.id === "c3-jam") return state.flags.seenJamStickers;
  if (hotspot.id === "c4-box") return state.flags.ribbonBoxChecked;
  // day1 examine-only placeholders: revisit still shows done? no check until obtained on day2
  if (hotspot.id === "c2-box" && state.day === 1) return false;
  if (hotspot.id === "c3-pack" && state.day === 1) return false;
  if (hotspot.kind === "closeup" && hotspot.closeup) {
    const loc = resolveLocation(state);
    const nested = loc.closeups[hotspot.closeup]?.hotspots ?? [];
    if (nested.length === 0) return false;
    return nested.every((h) => isHotspotDone(state, h));
  }
  return false;
}

export function openRecord(state: InvestigateState, open: boolean): InvestigateState {
  return {
    ...state,
    showRecord: open,
    recordDetail: open ? state.recordDetail : null,
    mode: open ? state.mode : state.mode,
  };
}

export function selectRecordDetail(
  state: InvestigateState,
  id: EvidenceId | null,
): InvestigateState {
  return { ...state, recordDetail: id };
}

function jamExamineLines(state: InvestigateState): { state: InvestigateState; lines: DialogueLine[] } {
  let next: InvestigateState = {
    ...state,
    flags: { ...state.flags, seenJamStickers: true },
  };
  if (!next.evidence["glass-bottle"].obtained) {
    return {
      state: next,
      lines: [
        {
          id: "jam-need",
          speaker: "princess",
          speakerLabel: "공주님",
          portrait: "princess-thinking",
          text: "파란 눈송이 스티커… 대주방에서 본 깨진 병이랑 같은지 비교하려면, 먼저 그 병을 확인해야 해!",
        },
      ],
    };
  }
  next = tryMatchBottle(next);
  return {
    state: next,
    lines: [
      {
        id: "jam-ok",
        speaker: "princess",
        speakerLabel: "공주님",
        portrait: "princess-shocked",
        text: "대주방 깨진 병과 같은 파란 눈송이 스티커 확인!",
      },
    ],
  };
}

export function examineHotspot(state: InvestigateState, hotspot: Hotspot): InvestigateState {
  if (hotspot.kind === "closeup" && hotspot.closeup) {
    return {
      ...state,
      closeup: hotspot.closeup,
      mode: "examine",
      dialogue: hotspot.lines ?? null,
      examineNote: null,
      activeNpc: null,
    };
  }

  if (hotspot.id === "c4-box") {
    return {
      ...state,
      flags: { ...state.flags, ribbonBoxChecked: true, chocoRibbonTopic: true },
      dialogue: hotspot.lines ?? null,
      examineNote: null,
      toast: "쪼꼬와 ‘여분 리본’에 대해 대화할 수 있게 되었다!",
      mode: state.closeup ? "examine" : "idle",
    };
  }

  if (hotspot.id === "c3-jam") {
    const { state: next, lines } = jamExamineLines(state);
    return {
      ...next,
      dialogue: lines,
      examineNote: null,
      mode: state.closeup ? "examine" : "idle",
    };
  }

  // 클로즈업 안에서는 조사 모드를 유지해 연속 클릭이 끊기지 않게 한다.
  const afterExamineMode = state.closeup ? ("examine" as const) : ("idle" as const);

  if (hotspot.evidenceId) {
    const id = hotspot.evidenceId;
    const already = state.evidence[id]?.obtained;
    if (already) {
      return {
        ...state,
        dialogue: hotspot.alreadyLines ?? hotspot.lines ?? null,
        examineNote: null,
        mode: afterExamineMode,
      };
    }
    let next =
      id === "pink-cover" ? grantPinkCover(state) : grant(state, id);
    if (id === "pack-sample" || id === "wrapper") next = tryMatchWrapper(next);
    if (id === "glass-bottle") next = tryMatchBottle(next);
    return {
      ...next,
      dialogue: hotspot.lines ?? null,
      examineNote: null,
      mode: afterExamineMode,
    };
  }

  return {
    ...state,
    dialogue: hotspot.lines ?? null,
    examineNote: null,
    mode: afterExamineMode,
  };
}

export function startTalk(state: InvestigateState, npcId: NpcId): InvestigateState {
  return { ...state, mode: "talk", activeNpc: npcId, dialogue: null, presentEvidence: null };
}

export function talkTopic(state: InvestigateState, topicId: string): InvestigateState {
  const npc = state.activeNpc ? resolveNpc(state, state.activeNpc) : null;
  if (!npc) return state;
  if (topicId === "hint" && npc.id === "lion") {
    const hint = missingCoreHints(state);
    return {
      ...state,
      dialogue: [
        {
          id: "lion-hint-dyn",
          speaker: "lion",
          speakerLabel: "라이언",
          portrait: "lion-thinking",
          text: hint,
        },
      ],
    };
  }
  const topic = npc.topics.find((t) => t.id === topicId);
  if (!topic) return state;
  if (topic.requiresFlag && !state.flags[topic.requiresFlag]) return state;
  if (topic.requiresEvidence && !state.evidence[topic.requiresEvidence]?.obtained) return state;
  return { ...state, dialogue: topic.lines };
}

export function startPresent(state: InvestigateState, npcId: NpcId): InvestigateState {
  return {
    ...state,
    mode: "present",
    activeNpc: npcId,
    presentEvidence: null,
    dialogue: null,
  };
}

export function presentToNpc(state: InvestigateState, evidenceId: EvidenceId): InvestigateState {
  const npc = state.activeNpc ? resolveNpc(state, state.activeNpc) : null;
  if (!npc) return state;
  const hit = npc.presents.find((p) => p.evidenceId === evidenceId);
  if (!hit) {
    return { ...state, dialogue: npc.presentMiss, presentEvidence: evidenceId };
  }
  let next = state;
  if (hit.grantEvidence) next = grant(next, hit.grantEvidence);
  if (hit.updateEvidence) {
    next = grant(next, hit.updateEvidence, {
      updated: true,
      toast: `법정 기록이 갱신되었습니다! 『${evidenceById(hit.updateEvidence).name}』`,
    });
  }
  if (hit.setFlag) {
    next = { ...next, flags: { ...next.flags, [hit.setFlag]: true } };
  }
  return { ...next, dialogue: hit.lines, presentEvidence: evidenceId };
}

export function compareEvidence(state: InvestigateState, id: EvidenceId): InvestigateState {
  if (id === "wrapper" || id === "pack-sample") {
    if (!state.evidence.wrapper.obtained || !state.evidence["pack-sample"].obtained) {
      return {
        ...state,
        dialogue: [
          {
            id: "cmp-w-need",
            speaker: "princess",
            speakerLabel: "공주님",
            portrait: "princess-thinking",
            text: "황금 포장지와 삼각 포장 견본이 둘 다 있어야 비교할 수 있어!",
          },
        ],
      };
    }
    const s = tryMatchWrapper(state);
    return {
      ...s,
      showRecord: false,
      dialogue: [
        {
          id: "cmp-w",
          speaker: "princess",
          speakerLabel: "공주님",
          portrait: "princess-confident",
          text: "황금 포장지와 삼각 견본의 칼선이 일치해!",
        },
      ],
    };
  }

  if (id === "glass-bottle") {
    if (!state.evidence["glass-bottle"].obtained) {
      return {
        ...state,
        dialogue: [
          {
            id: "cmp-b-need-bot",
            speaker: "princess",
            speakerLabel: "공주님",
            portrait: "princess-thinking",
            text: "먼저 대주방에서 깨진 유리병을 확보해야 해!",
          },
        ],
      };
    }
    if (state.flags.bottleSnowflakeMatched) {
      return {
        ...state,
        dialogue: [
          {
            id: "cmp-b-done",
            speaker: "princess",
            speakerLabel: "공주님",
            portrait: "princess-thinking",
            text: "이미 파란 눈송이 스티커를 비교해 두었어.",
          },
        ],
      };
    }
    if (!state.flags.seenJamStickers) {
      return {
        ...state,
        dialogue: [
          {
            id: "cmp-b-need",
            speaker: "princess",
            speakerLabel: "공주님",
            portrait: "princess-thinking",
            text: "디저트 작업실 냉동고의 잼 병이랑 비교해 봐야 해!",
          },
        ],
      };
    }
    const updated = tryMatchBottle(state);
    return {
      ...updated,
      showRecord: false,
      dialogue: [
        {
          id: "cmp-b-ok",
          speaker: "princess",
          speakerLabel: "공주님",
          portrait: "princess-shocked",
          text: "대주방 깨진 병과 같은 파란 눈송이 스티커 확인!",
        },
      ],
    };
  }

  return {
    ...state,
    dialogue: [
      {
        id: "cmp-no",
        speaker: "princess",
        speakerLabel: "공주님",
        portrait: "princess-thinking",
        text: "지금은 이 단서를 비교할 상대가 없어.",
      },
    ],
  };
}

export function departDialogue(state: InvestigateState): DialogueLine[] {
  return state.day === 2 ? DEPART_LINES_DAY2 : DEPART_LINES;
}

export function locationName(id: LocationId): string {
  return LOCATIONS[id].name;
}

export function investigationLabel(state: InvestigateState): string {
  return state.day === 2 ? "2차 조사" : "1차 조사";
}

export { LOCATIONS, LOCATION_ORDER, LOCATION_ORDER_DAY2, NPCS };
