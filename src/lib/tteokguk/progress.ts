import type {
  CourtState,
  GamePhase,
  InvestigateState,
} from "@/data/tteokguk/types";
import { createCourtStateAtRound } from "./court";
import { startSecondInvestigation } from "./investigate";

export const PROGRESS_STORAGE_KEY = "tteokguk-progress-v2";
const PROGRESS_EVENT = "tteokguk-progress";

export interface ProgressBlob {
  version: 2;
  phase: GamePhase;
  invest: InvestigateState | null;
  court: CourtState | null;
  /** 구간 전환 대화 중인지 (depart 등) */
  departTalk?: boolean;
  /** 1일차→2일차로 넘긴 하트 */
  carriedHearts?: number;
  savedAt: number;
}

function notifyProgressListeners(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

/** useSyncExternalStore용 — SSR 스냅샷은 항상 false */
export function subscribeProgressSave(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener(PROGRESS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function getProgressSaveSnapshot(): boolean {
  return hasProgressSave();
}

export function getServerProgressSaveSnapshot(): boolean {
  return false;
}

export function hasProgressSave(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as ProgressBlob;
    return parsed?.version === 2 && Boolean(parsed.phase) && parsed.phase !== "title";
  } catch {
    return false;
  }
}

export function saveProgress(blob: Omit<ProgressBlob, "version" | "savedAt">): void {
  if (typeof window === "undefined") return;
  // QA 딥링크 세션은 호출측에서 막음 — 일반 저장을 덮어쓰지 않음
  try {
    const cleaned: ProgressBlob = {
      version: 2,
      phase: blob.phase,
      invest: blob.invest
        ? {
            ...blob.invest,
            dialogue: null,
            examineNote: null,
            toast: null,
            showRecord: false,
            mode:
              blob.invest.mode === "talk" ||
              blob.invest.mode === "present" ||
              blob.invest.mode === "move"
                ? "idle"
                : blob.invest.mode,
            activeNpc: null,
            presentEvidence: null,
            closeup: null,
          }
        : null,
      court: blob.court
        ? {
            ...blob.court,
            cutin: null,
            shaking: false,
            dialogue: null,
            showRecord: false,
            afterDialogue: null,
            view:
              blob.court.view === "present" ||
              blob.court.view === "choice" ||
              blob.court.view === "ending-guilty" ||
              blob.court.view === "ending-innocent"
                ? blob.court.view
                : "testimony",
          }
        : null,
      departTalk: false,
      carriedHearts: blob.carriedHearts,
      savedAt: Date.now(),
    };
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(cleaned));
    notifyProgressListeners();
  } catch {
    /* ignore quota */
  }
}

/**
 * 체크포인트 복원:
 * - 법정이면 현재 라운드 시작(라운드 시작 하트 유지)
 * - 휴정 직후면 2차 조사 시작으로
 * - 조사이면 해당 day 조사 상태
 */
export function loadProgress(): ProgressBlob | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProgressBlob;
    if (parsed.version !== 2) return null;

    // 휴정 잔여 상태 → 2차 조사
    if (parsed.court?.afterDialogue === "recess" && parsed.invest) {
      return {
        ...parsed,
        phase: "investigation2-intro",
        court: null,
        invest: startSecondInvestigation(parsed.invest),
      };
    }

    // 법정: 라운드 시작으로 스냅
    if (parsed.phase === "court" && parsed.court && parsed.invest) {
      const hearts = parsed.court.hearts;
      const round = parsed.court.round;
      if (
        parsed.court.view === "ending-guilty" ||
        parsed.court.view === "ending-innocent"
      ) {
        return parsed;
      }
      return {
        ...parsed,
        court: {
          ...createCourtStateAtRound(round, hearts),
          hearts,
          motiveDraftPresented: parsed.court.motiveDraftPresented ?? false,
          reinforced: parsed.court.reinforced,
          stage: parsed.court.stage,
        },
      };
    }

    return parsed;
  } catch {
    return null;
  }
}

export function clearProgress(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  notifyProgressListeners();
}
