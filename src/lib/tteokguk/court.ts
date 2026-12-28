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
import { EVIDENCE_ORDER } from "@/data/tteokguk/evidence";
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

export const COURT_STORAGE_KEY = "tteokguk-court-v1";
export const MAX_HEARTS = 5;
export const RETRY_HEARTS = 2;

const BAIT_IDS: EvidenceId[] = ["scissors", "ladle", "candlestick", "pink-soup"];

export function createCourtReadyInvestigate(): InvestigateState {
  const base = createInvestigateState();
  const evidence = { ...base.evidence };
  for (const id of EVIDENCE_ORDER) {
    evidence[id] = { obtained: true, updated: true };
  }
  evidence.candlestick = { obtained: true, updated: false };
  return {
    ...base,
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
    /** 오프닝 끝나면 라운드 1 인트로로 이어짐 */
    afterDialogue: round === 1 ? "round-intro" : "testimony",
    activeChoiceId: null,
    cutin: null,
    shaking: false,
    showRecord: false,
    recordDetail: null,
    ending: null,
    failedRound: null,
  };
}

/** 특정 라운드 심문 직행 (QA) */
export function createCourtStateAtRound(round: CourtRound, hearts = MAX_HEARTS): CourtState {
  const def = roundDef(round);
  return {
    ...createCourtState(round),
    view: "dialogue",
    hearts,
    dialogue: def.introLines,
    afterDialogue: "testimony",
    stage: def.initialStage ?? 1,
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
  // 벽시계: 획득 = 비교 완료. 미획득이면 missing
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

function applySuccess(
  state: CourtState,
  hit: CourtPresentHit,
): CourtState {
  const { onSuccess } = hit;
  const base = {
    ...state,
    /** 제시 성공 시 컷인 유지 (이의 있음!) */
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
  // innocent-ending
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

  // 라운드 4: 열쇠 장부는 대나무 제시(stage>=2) 후에만 완전 성공
  const hits = [...(stmt.presentHits ?? [])];
  const reinforce = [...(stmt.reinforceHits ?? [])];

  // 라운드 5: 앞치마 성공 시 stage 3으로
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

  // 라운드 5: 도시락은 stage>=3 (앞치마 논파 후)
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
  }

  // 라운드 4: key-ledger는 stage>=2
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
    const check = flagsOk(invest, hit);
    if (check === "ok") {
      // 보강 제시 성공 — 스테이지 유지, 하트 변동 없음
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
      // 라운드 5 앞치마 → stage 3
      if (hit.evidenceId === "apron" && state.round === 5) {
        nextHit = { ...hit, onSuccess: { kind: "advance-stage", stage: 3 } };
      }
      // 라운드 4 대나무 → stage 2
      if (hit.evidenceId === "bamboo" && state.round === 4) {
        nextHit = { ...hit, onSuccess: { kind: "advance-stage", stage: 2 } };
      }
      return applySuccess({ ...closePresent(state), cutin: "objection" }, nextHit);
    }
    if (check === "incomplete" || check === "missing") {
      const lines = hit.incompleteLines ?? GENERIC_MISS_LINES;
      if (isReinforce) {
        // 보강 제시는 하트 감소 없음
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

  // 배지: 개그, 하트 유지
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

  // 미끼
  if (BAIT_IDS.includes(evidenceId)) {
    const lines = BAIT_PRESENT_LINES[evidenceId] ?? GENERIC_MISS_LINES;
    return loseHeart(closePresent({ ...state, cutin: "objection" }), lines);
  }

  // 보강 슬롯에서 엉뚱한 증거: 앞치마 논파 후 s3/s4면 하트 감소 없음 옵션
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
    const nextRound = (state.round + 1) as CourtRound;
    if (nextRound > 5) {
      const kind: CourtEndingKind = state.hearts >= 4 ? "perfect" : "narrow";
      return {
        ...cleared,
        view: "ending-innocent",
        ending: kind,
        dialogue: kind === "perfect" ? PERFECT_ENDING_LINES : NARROW_ENDING_LINES,
      };
    }
    const def = roundDef(nextRound);
    return {
      ...cleared,
      round: nextRound,
      stage: def.initialStage ?? 1,
      statementIndex: 0,
      unlocked: [],
      pressed: [],
      hintUsed: false,
      reinforced: false,
      view: "dialogue",
      dialogue: def.introLines,
      afterDialogue: "testimony",
    };
  }
  // testimony
  return clampIndex({ ...cleared, view: "testimony" });
}

export function answerChoice(
  state: CourtState,
  optionId: string,
): CourtState {
  const choice = state.activeChoiceId ? COURT_CHOICES[state.activeChoiceId] : null;
  if (!choice) return { ...state, view: "testimony" };
  const opt = choice.options.find((o) => o.id === optionId);
  const correct = Boolean(opt?.correct);

  if (!correct) {
    const next = loseHeart(
      { ...state, view: "dialogue", activeChoiceId: state.activeChoiceId },
      choice.wrongLines,
    );
    // 유죄가 아니면 대사 후 같은 선택지로 복귀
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
      afterDialogue: "next-round",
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
        text: def.hint,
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
  };
}

export function openCourtRecord(state: CourtState, open: boolean): CourtState {
  return { ...state, showRecord: open, recordDetail: open ? state.recordDetail : null };
}

export function selectCourtRecord(state: CourtState, id: EvidenceId | null): CourtState {
  return { ...state, recordDetail: id };
}

export interface CourtSaveBlob {
  court: CourtState;
  invest: InvestigateState;
  savedAt: number;
}

export function saveCourtProgress(court: CourtState, invest: InvestigateState): void {
  if (typeof window === "undefined") return;
  // 라운드 시작 시점 위주로 저장 — 심문 중에도 주기적으로 가능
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
    /* ignore quota */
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

/** 라운드 진입 시 자동 저장 */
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
