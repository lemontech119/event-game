import game from "@/data/game";
import type { Ending, Line, LockShape, NoteData, Puzzle } from "@/data/types";
import { LOCK_SHAPES } from "./lock";

export const config = game.config;
export const texts = game.texts;
export const backstory = game.backstory;
export const puzzles = game.puzzles;
export const endings = game.endings;
export const LAST = puzzles.length - 1;

/** className 합치기 */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/** 정답 비교용: 공백/대소문자/자주 쓰는 기호 무시 */
export function normalize(s: string): string {
  return s.normalize("NFC").toLowerCase().replace(/[\s.,!?~\-_/·:;'"()]/g, "");
}

export function fill(t: string): string {
  return t.replace("{max}", String(config.maxHints));
}

/** 틀렸을 때 보여줄 정답 글씨 */
export function answerText(p: Puzzle): string {
  if (p.kind === "text") return p.answerLabel ?? p.answers[0];
  if (p.kind === "choice") return p.answer;
  return "";
}

/** 틀린 문제 수에 맞는 엔딩 (범위를 벗어나면 가장 가까운 단계) */
export function endingIndexFor(wrong: number): number {
  const i = endings.findIndex((e) => wrong >= e.minWrong && wrong <= e.maxWrong);
  if (i >= 0) return i;
  return wrong < endings[0].minWrong ? 0 : endings.length - 1;
}
export function endingFor(wrong: number): Ending {
  return endings[endingIndexFor(wrong)];
}

/** 선물 위치의 글자(띄어쓰기 제외)를 문제 1~9 에 나눠주는 조각 */
export function fragmentsOf(location: string): string[] {
  const chars = Array.from(location.replace(/\s/g, ""));
  const n = LAST;
  const base = Math.floor(chars.length / n);
  const extra = chars.length % n;
  const out: string[] = [];
  let p = 0;
  for (let i = 0; i < n; i++) {
    const size = base + (i < extra ? 1 : 0);
    out.push(chars.slice(p, p + size).join(""));
    p += size;
  }
  return out;
}
export function compactLocation(location: string): string {
  return location.replace(/\s/g, "");
}

// ---------------------------------------------------------------
// 진행 순서(스텝) 만들기
// ---------------------------------------------------------------
type Body =
  | { k: "title" }
  | { k: "date" }
  /** afterOf: 이 대화가 문제 afterOf 를 푼 뒤의 대화라는 뜻 (틀렸으면 afterWrong 대사로 바뀌어요) */
  | { k: "talk"; lines: Line[]; afterOf?: number }
  | { k: "endingTalk" }
  | { k: "note"; note: NoteData }
  | { k: "puzzle"; i: number }
  | { k: "reveal" }
  | { k: "letter" };
/** pi: 지금 관련된 문제 번호, solved: 지금까지 지나온 문제 수 */
export type Step = Body & { pi: number; solved: number };

function buildSteps(): Step[] {
  const s: Step[] = [];
  const add = (pi: number, solved: number, b: Body) => s.push({ ...b, pi, solved });
  add(0, 0, { k: "title" });
  add(0, 0, { k: "date" });
  add(0, 0, { k: "talk", lines: backstory.openingLines });
  add(0, 0, { k: "note", note: backstory.startNote });
  add(0, 0, { k: "talk", lines: backstory.afterStartNote });
  puzzles.forEach((p, i) => {
    add(i, i, { k: "puzzle", i });
    if (i === LAST) add(i, i + 1, { k: "talk", lines: [...p.after, ...backstory.endingLines] });
    else add(i, i + 1, { k: "talk", lines: p.after, afterOf: i });
    if (i < LAST && p.note) add(i + 1, i + 1, { k: "note", note: p.note });
  });
  add(LAST, puzzles.length, { k: "endingTalk" });
  add(LAST, puzzles.length, { k: "reveal" });
  add(LAST, puzzles.length, { k: "letter" });
  return s;
}
export const STEPS = buildSteps();

/** 틀렸을 때의 대화: afterWrong 이 있으면 그것, 없으면 첫 줄(축하)만 빼고 */
export function afterLinesFor(i: number, wasWrong: boolean): Line[] {
  const p = puzzles[i];
  if (!wasWrong) return p.after;
  const lines = p.afterWrong ?? p.after.slice(1);
  return lines.length > 0 ? lines : p.after.slice(-1);
}

// ---------------------------------------------------------------
// 진행 저장 (localStorage) — useSyncExternalStore 용
// ---------------------------------------------------------------
export interface Progress {
  v: 2;
  step: number;
  /** 힌트를 쓴 문제 id 목록 (남은 힌트 = maxHints - 이 목록 길이) */
  hintsUsed: string[];
  /** 틀린 문제 id 목록 (엔딩 단계는 이 개수로 정해져요) */
  wrong: string[];
  /** 모양 자물쇠(장소 G)에서 지금까지 확인한 시도들 (새로고침해도 남아요) */
  lockTries: LockShape[][];
}
export const EMPTY: Progress = { v: 2, step: 0, hintsUsed: [], wrong: [], lockTries: [] };
export const SSR = "__ssr__";

export function parseProgress(raw: string): Progress {
  try {
    const o = JSON.parse(raw) as Partial<Progress>;
    // 예전(v1) 저장본: 저장 키가 바뀌어서 여기까지 오지 않지만, 혹시 와도 안전하게 불러와요
    const step = Number.isInteger(o.step) ? (o.step as number) : 0;
    const ids = new Set(puzzles.map((p) => p.id));
    const lock = puzzles.find((p) => p.kind === "lock");
    const maxTries = lock && lock.kind === "lock" ? lock.maxTries : 0;
    const slots = lock && lock.kind === "lock" ? lock.slots : 0;
    const lockTries: LockShape[][] = Array.isArray((o as { lockTries?: unknown }).lockTries)
      ? ((o as { lockTries: unknown[] }).lockTries)
          .filter((t): t is LockShape[] => Array.isArray(t) && t.length === slots && t.every((x) => LOCK_SHAPES.includes(x as LockShape)))
          .slice(0, maxTries)
      : [];
    const ids2 = (x: unknown): string[] =>
      Array.isArray(x) ? Array.from(new Set(x.filter((v): v is string => typeof v === "string" && ids.has(v)))) : [];
    return {
      v: 2,
      step: Math.min(Math.max(step, 0), STEPS.length - 1),
      hintsUsed: ids2(o.hintsUsed).slice(0, config.maxHints),
      wrong: ids2(o.wrong),
      lockTries,
    };
  } catch {
    return EMPTY;
  }
}

let mem = "";
const listeners = new Set<() => void>();

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const h = (e: StorageEvent) => {
    if (e.key === null || e.key === config.storageKey) cb();
  };
  window.addEventListener("storage", h);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", h);
  };
}
export function getSnapshot(): string {
  try {
    return window.localStorage.getItem(config.storageKey) ?? "";
  } catch {
    return mem;
  }
}
export function getServerSnapshot(): string {
  return SSR;
}
/** null 이면 진행 초기화 */
export function writeProgress(p: Progress | null): void {
  mem = p ? JSON.stringify(p) : "";
  try {
    if (p) window.localStorage.setItem(config.storageKey, mem);
    else window.localStorage.removeItem(config.storageKey);
  } catch {
    /* 저장 불가 환경에서는 메모리로만 */
  }
  listeners.forEach((l) => l());
}
