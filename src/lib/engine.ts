import game from "@/data/game";
import type { Line, NoteData } from "@/data/types";

export const config = game.config;
export const texts = game.texts;
export const backstory = game.backstory;
export const puzzles = game.puzzles;
export const badEnding = game.badEnding;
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

/** finalLocation 의 글자(띄어쓰기 제외)를 문제 1~9 에 나눠주는 조각 */
function splitFragments(): string[] {
  const chars = Array.from(game.finalLocation.replace(/\s/g, ""));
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
export const fragments = splitFragments();
export const expectedLocation = game.finalLocation.replace(/\s/g, "");

// ---------------------------------------------------------------
// 진행 순서(스텝) 만들기
// ---------------------------------------------------------------
type Body =
  | { k: "title" }
  | { k: "date" }
  | { k: "talk"; lines: Line[] }
  | { k: "note"; note: NoteData }
  | { k: "puzzle"; i: number }
  | { k: "reveal" }
  | { k: "letter" };
/** pi: 지금 관련된 문제 번호, solved: 지금까지 푼 문제 수 */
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
    const lines = i === LAST ? [...p.after, ...backstory.endingLines] : p.after;
    add(i, i + 1, { k: "talk", lines });
    if (i < LAST && p.note) add(i + 1, i + 1, { k: "note", note: p.note });
  });
  add(LAST, puzzles.length, { k: "reveal" });
  add(LAST, puzzles.length, { k: "letter" });
  return s;
}
export const STEPS = buildSteps();

// ---------------------------------------------------------------
// 진행 저장 (localStorage) — useSyncExternalStore 용
// ---------------------------------------------------------------
export interface Progress {
  v: 1;
  step: number;
  /** 힌트를 쓴 문제 id 목록 (남은 힌트 = maxHints - 이 목록 길이) */
  hintsUsed: string[];
  /** 게임 전체에서 틀린 횟수 (maxWrong 이 되면 배드 엔딩) */
  wrongCount: number;
  /** 배드 엔딩 진행 중인지 */
  gameOver: boolean;
}
export const EMPTY: Progress = { v: 1, step: 0, hintsUsed: [], wrongCount: 0, gameOver: false };
export const SSR = "__ssr__";

export function parseProgress(raw: string): Progress {
  try {
    const o = JSON.parse(raw) as Partial<Progress>;
    const step = Number.isInteger(o.step) ? (o.step as number) : 0;
    const ids = new Set(puzzles.map((p) => p.id));
    const used = Array.isArray(o.hintsUsed)
      ? o.hintsUsed.filter((x): x is string => typeof x === "string" && ids.has(x))
      : [];
    return {
      v: 1,
      step: Math.min(Math.max(step, 0), STEPS.length - 1),
      hintsUsed: Array.from(new Set(used)).slice(0, config.maxHints),
      wrongCount: Number.isInteger(o.wrongCount) ? Math.min(Math.max(o.wrongCount as number, 0), config.maxWrong) : 0,
      gameOver: o.gameOver === true,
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
