import {
  BAIT_PRESENT_LINES,
  COURT_CHOICES,
  COURT_OPENING,
  GENERIC_MISS_LINES,
  GUILTY_ENDING_LINES,
  NARROW_ENDING_LINES,
  PERFECT_ENDING_LINES,
  roundDef,
} from "@/data/tteokguk/court";
import {
  CORE_EVIDENCE_DAY1,
  CORE_EVIDENCE_DAY2,
  EVIDENCE_ORDER,
} from "@/data/tteokguk/evidence";
import { DAY2_COURT_OPENING, DESSERT_DRAFT_SUCCESS } from "@/data/tteokguk/day2";
import type {
  CourtEndingKind,
  CourtPresentHit,
  CourtRound,
  CourtState,
  CourtStatement,
  DialogueLine,
  EvidenceId,
  InvestigateState,
} from "@/data/tteokguk/types";
import { createInvestigateState } from "./investigate";

/** @deprecated v1 — 이어하기는 progress.ts v2 사용 */
export const COURT_STORAGE_KEY = "tteokguk-court-v1";
export const MAX_HEARTS = 5;
export const RETRY_HEARTS = 2;

/** 진행 순서: 1→2→3→(휴정)→6→4→5 */
export const COURT_ROUND_ORDER: CourtRound[] = [1, 2, 3, 6, 4, 5];

const BAIT_IDS: EvidenceId[] = ["scissors", "ladle", "candlestick", "pink-soup"];

export function nextCourtRound(round: CourtRound): CourtRound | null {
  const idx = COURT_ROUND_ORDER.indexOf(round);
  if (idx < 0 || idx >= COURT_ROUND_ORDER.length - 1) return null;
  return COURT_ROUND_ORDER[idx + 1]!;
}

export function createCourtReadyInvestigate(day: 1 | 2 = 2): InvestigateState {
  const base = createInvestigateState();
  const evidence = { ...base.evidence };

  if (day === 1) {
    for (const id of CORE_EVIDENCE_DAY1) {
      evidence[id] = { obtained: true, updated: true };
    }
    evidence.badge = { obtained: true, updated: false };
    evidence.ladle = { obtained: true, updated: false };
    evidence.scissors = { obtained: true, updated: false };
    evidence.candlestick = { obtained: true, updated: false };
    // 2차 증거는 미획득
    for (const id of CORE_EVIDENCE_DAY2) {
      evidence[id] = { obtained: false, updated: false };
    }
    return {
      ...base,
      day: 1,
      evidence,
      flags: {
        kitchenIntroDone: true,
        seenJamStickers: true,
        bottleSnowflakeMatched: true,
        wrapperTriangleMatched: false,
        owlClockTestimony: true,
        ribbonBoxChecked: true,
        chocoRibbonTopic: true,
      },
      dialogue: null,
      toast: null,
      mode: "idle",
      activeNpc: null,
      closeup: null,
    };
  }

  // day 2: 전체 증거 + 비교 완료
  for (const id of EVIDENCE_ORDER) {
    evidence[id] = { obtained: true, updated: true };
  }
  evidence.candlestick = { obtained: true, updated: false };
  evidence["pink-cover"] = { obtained: true, updated: true };
  evidence["dessert-draft"] = { obtained: true, updated: false };
  return {
    ...base,
    day: 2,
    locationId: "backyard",
    evidence,
    flags: {
      kitchenIntroDone: true,
      seenJamStickers: true,
      bottleSnowflakeMatched: true,
      wrapperTriangleMatched: true,
      owlClockTestimony: true,
      ribbonBoxChecked: true,
      chocoRibbonTopic: true,
    },
    dialogue: null,
    toast: null,
    mode: "idle",
    activeNpc: null,
    closeup: null,
  };
}

export function createCourtState(round: CourtRound = 1): CourtState {
  const def = roundDef(round);
  return {
    view: round === 1 ? "opening" : "dialogue",
    round,
    stage: def.initialStage ?? 1,
    hearts: MAX_HEARTS,
    statementIndex: 0,
    unlocked: [],
    pressed: [],
    hintUsed: false,
    reinforced: false,
    dialogue: round === 1 ? COURT_OPENING : def.introLines,
    afterDialogue: round === 1 ? "round-intro" : "testimony",
    activeChoiceId: null,
    cutin: null,
    shaking: false,
    showRecord: false,
    recordDetail: null,
    ending: null,
    failedRound: null,
    motiveDraftPresented: false,
  };
}

/** 2일차 재판 시작 (쪼꼬) — 이전 하트 유지 */
export function createDay2Court(previousHearts: number): CourtState {
  const def = roundDef(6);
  return {
    view: "opening",
    round: 6,
    stage: def.initialStage ?? 1,
    hearts: previousHearts,
    statementIndex: 0,
    unlocked: [],
    pressed: [],
    hintUsed: false,
    reinforced: false,
    dialogue: DAY2_COURT_OPENING,
    afterDialogue: "round-intro",
    activeChoiceId: null,
    cutin: null,
    shaking: false,
    showRecord: false,
    recordDetail: null,
    ending: null,
    failedRound: null,
    motiveDraftPresented: false,
  };
}

/** 특정 라운드 심문 직행 (QA) */
export function createCourtStateAtRound(round: CourtRound, hearts = MAX_HEARTS): CourtState {
  const def = roundDef(round);
  const isDay2Start = round === 6;
  return {
    ...createCourtState(round),
    view: "dialogue",
    hearts,
    dialogue: isDay2Start ? [...DAY2_COURT_OPENING, ...def.introLines] : def.introLines,
    afterDialogue: "testimony",
    stage: def.initialStage ?? 1,
    motiveDraftPresented: false,
  };
}

/** QA: 휴정 장면 — R3 직후 휴정 대사 */
export function createRecessCourtState(hearts = MAX_HEARTS): CourtState {
  const choice = COURT_CHOICES["r3-stove"];
  return {
    ...createCourtState(3),
    view: "dialogue",
    hearts,
    round: 3,
    stage: 1,
    dialogue: choice.correctLines,
    afterDialogue: "recess",
    motiveDraftPresented: false,
  };
}

export function visibleStatements(state: CourtState): CourtStatement[] {
  const def = roundDef(state.round);
  return def.statements.filter((s) => {
    if (state.round === 5) {
      const isA = s.id.startsWith("r5a-");
      const isB = s.id.startsWith("r5b-");
      if (state.stage === 1 && !isA) return false;
      if (state.stage >= 2 && !isB) return false;
    }
    if (s.hidden && !state.unlocked.includes(s.id)) return false;
    return true;
  });
}

export function currentStatement(state: CourtState): CourtStatement | null {
  const list = visibleStatements(state);
  return list[state.statementIndex] ?? null;
}

function clampIndex(state: CourtState): CourtState {
  const list = visibleStatements(state);
  const statementIndex = Math.min(state.statementIndex, Math.max(0, list.length - 1));
  return { ...state, statementIndex };
}

export function moveStatement(state: CourtState, dir: -1 | 1): CourtState {
  const list = visibleStatements(state);
  const next = Math.max(0, Math.min(list.length - 1, state.statementIndex + dir));
  return { ...state, statementIndex: next };
}

export function clearCutin(state: CourtState): CourtState {
  return { ...state, cutin: null, shaking: false };
}

function loseHeart(state: CourtState, lines: DialogueLine[]): CourtState {
  const hearts = Math.max(0, state.hearts - 1);
  if (hearts <= 0) {
    return {
      ...state,
      hearts: 0,
      cutin: null,
      shaking: true,
      dialogue: [...lines, ...GUILTY_ENDING_LINES],
      afterDialogue: "guilty",
      view: "dialogue",
      failedRound: state.round,
    };
  }
  return {
    ...state,
    hearts,
    cutin: null,
    shaking: true,
    dialogue: lines,
    afterDialogue: "testimony",
    view: "dialogue",
  };
}

function flagsOk(
  invest: InvestigateState,
  hit: CourtPresentHit,
): "ok" | "incomplete" | "missing" {
  if (hit.requireObtained !== false) {
    if (!invest.evidence[hit.evidenceId]?.obtained) return "missing";
  }
  if (hit.requireFlags) {
    for (const f of hit.requireFlags) {
      if (!invest.flags[f]) return "incomplete";
    }
  }
  if (hit.evidenceId === "slow-clock" && !invest.evidence["slow-clock"]?.obtained) {
    return "incomplete";
  }
  if (hit.evidenceId === "glass-bottle" && !invest.flags.bottleSnowflakeMatched) {
    return "incomplete";
  }
  if (
    (hit.evidenceId === "wrapper" || hit.evidenceId === "pack-sample") &&
    !invest.flags.wrapperTriangleMatched
  ) {
    return "incomplete";
  }
  return "ok";
}

function applySuccess(state: CourtState, hit: CourtPresentHit): CourtState {
  const { onSuccess } = hit;
  const base = {
    ...state,
    cutin: state.cutin ?? ("objection" as const),
    shaking: true,
    dialogue: hit.successLines,
    view: "dialogue" as const,
  };
  if (onSuccess.kind === "next-round") {
    return { ...base, afterDialogue: "next-round" };
  }
  if (onSuccess.kind === "choice") {
    return {
      ...base,
      afterDialogue: "choice",
      activeChoiceId: onSuccess.choiceId,
    };
  }
  if (onSuccess.kind === "advance-stage") {
    const stageChanged = onSuccess.stage !== state.stage;
    return {
      ...base,
      stage: onSuccess.stage,
      afterDialogue: "testimony",
      statementIndex: 0,
      unlocked: stageChanged ? [] : state.unlocked,
      pressed: stageChanged ? [] : state.pressed,
      hintUsed: stageChanged ? false : state.hintUsed,
    };
  }
  if (onSuccess.kind === "to-choice-culprit") {
    return {
      ...base,
      afterDialogue: "choice",
      activeChoiceId: "culprit",
    };
  }
  if (onSuccess.kind === "to-choice-motive") {
    return {
      ...base,
      afterDialogue: "choice",
      activeChoiceId: "motive",
    };
  }
  return { ...base, afterDialogue: "ending" };
}

export function pressCurrent(state: CourtState): CourtState {
  const stmt = currentStatement(state);
  if (!stmt?.press) {
    return {
      ...state,
      dialogue: [
        {
          id: "press-empty",
          speaker: "princess",
          speakerLabel: "공주님",
          portrait: "princess-thinking",
          text: "이 증언은… 더 파고들 구석이 없네.",
          background: "courtroom",
        },
      ],
      afterDialogue: "testimony",
      view: "dialogue",
      cutin: "hold-it",
      shaking: true,
    };
  }
  const unlocked = [...state.unlocked];
  if (stmt.press.unlockId && !unlocked.includes(stmt.press.unlockId)) {
    unlocked.push(stmt.press.unlockId);
  }
  const pressed = state.pressed.includes(stmt.id) ? state.pressed : [...state.pressed, stmt.id];
  return {
    ...state,
    unlocked,
    pressed,
    cutin: "hold-it",
    shaking: true,
    dialogue: stmt.press.lines,
    afterDialogue: "testimony",
    view: "dialogue",
  };
}

export function openPresent(state: CourtState): CourtState {
  return { ...state, view: "present" };
}

export function closePresent(state: CourtState): CourtState {
  return { ...state, view: "testimony" };
}

export function presentEvidence(
  state: CourtState,
  invest: InvestigateState,
  evidenceId: EvidenceId,
): CourtState {
  const stmt = currentStatement(state);
  if (!stmt) return closePresent(state);

  const hits = [...(stmt.presentHits ?? [])];
  const reinforce = [...(stmt.reinforceHits ?? [])];

  // R5: dessert-draft — motiveDraftPresented만 설정, 스테이지 유지
  if (evidenceId === "dessert-draft" && state.round === 5 && state.stage >= 2) {
    const draftHit = hits.find((h) => h.evidenceId === "dessert-draft");
    if (draftHit && flagsOk(invest, draftHit) === "ok") {
      return {
        ...closePresent(state),
        cutin: "objection",
        shaking: true,
        motiveDraftPresented: true,
        dialogue: DESSERT_DRAFT_SUCCESS,
        afterDialogue: "testimony",
        view: "dialogue",
      };
    }
  }

  const apronHit = hits.find((h) => h.evidenceId === "apron");
  if (apronHit && evidenceId === "apron" && state.round === 5 && state.stage === 2) {
    const check = flagsOk(invest, apronHit);
    if (check === "ok") {
      return applySuccess(
        { ...closePresent(state), cutin: "objection" },
        {
          ...apronHit,
          onSuccess: { kind: "advance-stage", stage: 3 },
        },
      );
    }
  }

  // 라운드 5: 도시락 — stage>=3 그리고 motiveDraftPresented
  if (evidenceId === "lunchbox" && state.round === 5) {
    if (state.stage < 3) {
      return loseHeart(closePresent({ ...state, cutin: "objection" }), [
        {
          id: "lunch-early",
          speaker: "fox",
          speakerLabel: "여울 검사",
          portrait: "fox-smug",
          text: "아직 앞치마의 모순부터 정리하지 않으셨소.",
          background: "courtroom",
        },
        ...GENERIC_MISS_LINES,
      ]);
    }
    if (!state.motiveDraftPresented) {
      return {
        ...closePresent(state),
        cutin: "objection",
        shaking: true,
        dialogue: [
          {
            id: "lunch-need-draft",
            speaker: "judge",
            speakerLabel: "거북이 판사",
            portrait: "turtle-judge",
            text: "첫 접시에 관한 증언부터 정리하시오.",
            background: "courtroom",
          },
        ],
        afterDialogue: "testimony",
        view: "dialogue",
      };
    }
  }

  if (evidenceId === "key-ledger" && state.round === 4 && state.stage < 2) {
    return loseHeart(closePresent({ ...state, cutin: "objection" }), [
      {
        id: "key-early",
        speaker: "mongsil",
        speakerLabel: "몽실",
        portrait: "raccoon-panicked",
        text: "장부요? 그, 그보다 창고 바닥에 대해… 뭔가 더 있지 않나요?",
        background: "courtroom",
      },
      ...GENERIC_MISS_LINES,
    ]);
  }

  const allHits = [...hits, ...reinforce];
  const hit = allHits.find((h) => h.evidenceId === evidenceId);
  const isReinforce = Boolean(reinforce.find((h) => h.evidenceId === evidenceId));

  if (hit) {
    // dessert-draft는 위에서 처리. 여기로 오면 잘못된 문장
    if (hit.evidenceId === "dessert-draft" && state.round === 5) {
      return {
        ...closePresent(state),
        cutin: "objection",
        shaking: true,
        dialogue: GENERIC_MISS_LINES,
        afterDialogue: "testimony",
        view: "dialogue",
      };
    }

    const check = flagsOk(invest, hit);
    if (check === "ok") {
      if (isReinforce) {
        return {
          ...closePresent(state),
          cutin: "objection",
          shaking: true,
          reinforced: true,
          dialogue: hit.successLines,
          afterDialogue: "testimony",
          view: "dialogue",
        };
      }
      let nextHit = hit;
      if (hit.evidenceId === "apron" && state.round === 5) {
        nextHit = { ...hit, onSuccess: { kind: "advance-stage", stage: 3 } };
      }
      if (hit.evidenceId === "bamboo" && state.round === 4) {
        nextHit = { ...hit, onSuccess: { kind: "advance-stage", stage: 2 } };
      }
      return applySuccess({ ...closePresent(state), cutin: "objection" }, nextHit);
    }
    if (check === "incomplete" || check === "missing") {
      const lines = hit.incompleteLines ?? GENERIC_MISS_LINES;
      if (isReinforce) {
        return {
          ...closePresent(state),
          cutin: "objection",
          shaking: true,
          dialogue: lines,
          afterDialogue: "testimony",
          view: "dialogue",
        };
      }
      return loseHeart(closePresent({ ...state, cutin: "objection" }), lines);
    }
  }

  if (evidenceId === "badge") {
    return {
      ...closePresent(state),
      cutin: "objection",
      shaking: true,
      dialogue: BAIT_PRESENT_LINES.badge ?? GENERIC_MISS_LINES,
      afterDialogue: "testimony",
      view: "dialogue",
    };
  }

  if (BAIT_IDS.includes(evidenceId)) {
    const lines = BAIT_PRESENT_LINES[evidenceId] ?? GENERIC_MISS_LINES;
    return loseHeart(closePresent({ ...state, cutin: "objection" }), lines);
  }

  if (
    state.round === 5 &&
    state.stage >= 3 &&
    (stmt.id === "r5b-s3" || stmt.id === "r5b-s4") &&
    reinforce.length > 0
  ) {
    return {
      ...closePresent(state),
      cutin: "objection",
      shaking: true,
      dialogue: GENERIC_MISS_LINES,
      afterDialogue: "testimony",
      view: "dialogue",
    };
  }

  return loseHeart(closePresent({ ...state, cutin: "objection" }), GENERIC_MISS_LINES);
}

export function finishDialogue(state: CourtState): CourtState {
  const after = state.afterDialogue;
  const cleared: CourtState = {
    ...state,
    dialogue: null,
    cutin: null,
    shaking: false,
    afterDialogue: null,
  };

  if (after === "guilty") {
    return {
      ...cleared,
      view: "ending-guilty",
      ending: "guilty",
    };
  }
  if (after === "ending") {
    const kind: CourtEndingKind = state.ending ?? (state.hearts >= 4 ? "perfect" : "narrow");
    return {
      ...cleared,
      view: "ending-innocent",
      ending: kind,
      dialogue: null,
      afterDialogue: null,
    };
  }
  if (after === "recess") {
    // 부모 onRecess가 처리. 상태만 정리.
    return {
      ...cleared,
      view: "testimony",
      afterDialogue: "recess",
    };
  }
  if (after === "round-intro") {
    const def = roundDef(state.round);
    return {
      ...cleared,
      view: "dialogue",
      dialogue: def.introLines,
      afterDialogue: "testimony",
    };
  }
  if (after === "choice" && state.activeChoiceId) {
    return { ...cleared, view: "choice" };
  }
  if (after === "next-round") {
    const nxt = nextCourtRound(state.round);
    if (!nxt) {
      const kind: CourtEndingKind = state.hearts >= 4 ? "perfect" : "narrow";
      return {
        ...cleared,
        view: "ending-innocent",
        ending: kind,
        dialogue: kind === "perfect" ? PERFECT_ENDING_LINES : NARROW_ENDING_LINES,
      };
    }
    const def = roundDef(nxt);
    return {
      ...cleared,
      round: nxt,
      stage: def.initialStage ?? 1,
      statementIndex: 0,
      unlocked: [],
      pressed: [],
      hintUsed: false,
      reinforced: false,
      motiveDraftPresented: false,
      view: "dialogue",
      dialogue: def.introLines,
      afterDialogue: "testimony",
    };
  }
  return clampIndex({ ...cleared, view: "testimony" });
}

export function answerChoice(state: CourtState, optionId: string): CourtState {
  const choice = state.activeChoiceId ? COURT_CHOICES[state.activeChoiceId] : null;
  if (!choice) return { ...state, view: "testimony" };
  const opt = choice.options.find((o) => o.id === optionId);
  const correct = Boolean(opt?.correct);

  if (!correct) {
    const next = loseHeart(
      { ...state, view: "dialogue", activeChoiceId: state.activeChoiceId },
      choice.wrongLines,
    );
    if (next.afterDialogue === "testimony") {
      return { ...next, afterDialogue: "choice" };
    }
    return next;
  }

  if (choice.id === "r3-stove") {
    return {
      ...state,
      view: "dialogue",
      dialogue: choice.correctLines,
      afterDialogue: "recess",
      activeChoiceId: null,
      shaking: true,
    };
  }
  if (choice.id === "culprit") {
    return {
      ...state,
      view: "dialogue",
      dialogue: choice.correctLines,
      afterDialogue: "choice",
      activeChoiceId: "motive",
      shaking: true,
    };
  }
  if (choice.id === "motive") {
    const kind: CourtEndingKind = state.hearts >= 4 ? "perfect" : "narrow";
    return {
      ...state,
      view: "dialogue",
      dialogue: choice.correctLines,
      afterDialogue: "ending",
      activeChoiceId: null,
      ending: kind,
      shaking: true,
    };
  }
  return { ...state, view: "testimony", activeChoiceId: null };
}

export function applyLionHint(state: CourtState): CourtState {
  if (state.hintUsed) return state;
  const def = roundDef(state.round);
  let hint = def.hint;
  if (
    state.round === 5 &&
    state.stage >= 3 &&
    !state.motiveDraftPresented
  ) {
    hint =
      "새해 첫 접시에 관심이 없었다는 말… 뒷마당에서 찾은 차림표 시안을 떠올려 봐!";
  }
  return {
    ...state,
    hintUsed: true,
    view: "dialogue",
    dialogue: [
      {
        id: `hint-r${state.round}`,
        speaker: "lion",
        speakerLabel: "라이언",
        portrait: "lion-thinking",
        text: hint,
        background: "courtroom",
      },
    ],
    afterDialogue: "testimony",
  };
}

export function retryRound(state: CourtState): CourtState {
  const round = state.failedRound ?? state.round;
  const def = roundDef(round);
  return {
    ...createCourtStateAtRound(round, RETRY_HEARTS),
    hearts: RETRY_HEARTS,
    view: "dialogue",
    dialogue: def.introLines,
    afterDialogue: "testimony",
    failedRound: null,
    ending: null,
    motiveDraftPresented: false,
  };
}

export function openCourtRecord(state: CourtState, open: boolean): CourtState {
  return { ...state, showRecord: open, recordDetail: open ? state.recordDetail : null };
}

export function selectCourtRecord(state: CourtState, id: EvidenceId | null): CourtState {
  return { ...state, recordDetail: id };
}

/** @deprecated v1 저장 — progress.ts 사용 */
export interface CourtSaveBlob {
  court: CourtState;
  invest: InvestigateState;
  savedAt: number;
}

export function saveCourtProgress(court: CourtState, invest: InvestigateState): void {
  if (typeof window === "undefined") return;
  const blob: CourtSaveBlob = {
    court: {
      ...court,
      cutin: null,
      shaking: false,
      dialogue: null,
      view: court.view === "present" || court.view === "choice" ? court.view : "testimony",
      afterDialogue: null,
      showRecord: false,
    },
    invest,
    savedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(COURT_STORAGE_KEY, JSON.stringify(blob));
  } catch {
    /* ignore */
  }
}

export function loadCourtProgress(): CourtSaveBlob | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COURT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CourtSaveBlob;
  } catch {
    return null;
  }
}

export function clearCourtProgress(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(COURT_STORAGE_KEY);
}

export function persistRoundStart(court: CourtState, invest: InvestigateState): void {
  saveCourtProgress(
    {
      ...court,
      view: "testimony",
      dialogue: null,
      afterDialogue: null,
      cutin: null,
      statementIndex: 0,
    },
    invest,
  );
}
