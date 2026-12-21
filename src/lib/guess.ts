import { pickQuestions, questions, shuffleHintIds } from "@/data/guess/questions";
import type { GameState, LionMood, Question, QuestionResult } from "@/data/guess/types";

export const GAME_TITLE = "그래서 이게 뭔데";
export const MAX_SCORE_PER_QUESTION = 19;
/** 문제당 제한 시간 (초) */
export const TIME_LIMIT_SEC = 120;
const STORAGE_KEY = "guess-game-v1";

const byId = new Map(questions.map((q) => [q.id, q]));
export function questionById(id: string): Question {
  const q = byId.get(id);
  if (!q) throw new Error("unknown question " + id);
  return q;
}

// ---------------------------------------------------------------
// 정답 판정 & 점수
// ---------------------------------------------------------------
export const normalize = (s: string) =>
  s.normalize("NFC").toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");

export function isCorrect(input: string, q: Question): boolean {
  const guess = normalize(input);
  if (!guess) return false;
  return [q.answer, ...q.aliases].some((a) => normalize(a) === guess);
}

export function questionScore(hintsOpened: number, attempts: number, solved: boolean): number {
  if (!solved) return 0;
  return Math.max(0, 20 - (hintsOpened + attempts));
}

/** 지금 정답을 외쳐서 맞히면 받을 점수 */
export function scoreIfSolvedNow(s: GameState): number {
  return questionScore(s.openedHintIds.length, s.attempts + 1, true);
}

export function totalScore(results: QuestionResult[]): number {
  return results.reduce((a, r) => a + r.score, 0);
}

export const GRADES = [
  { min: 160, title: "억까 파괴자", comment: "힌트가 뭘 하든 그냥 맞혀버리네." },
  { min: 120, title: "눈치 빠른 탐정", comment: "억까 속에서도 단서를 잘 골라냈어." },
  { min: 80, title: "평범한 추리러", comment: "힌트 몇 개는 억까였지만 그래도 잘했어." },
  { min: 40, title: "힌트 수집가", comment: "맞히긴 했는데 힌트를 좀 많이 봤네?" },
  { min: 0, title: GAME_TITLE, comment: "제목이 곧 당신의 한마디." },
];
export function gradeFor(total: number) {
  return GRADES.find((g) => total >= g.min) ?? GRADES[GRADES.length - 1];
}

// ---------------------------------------------------------------
// 라이언 말풍선 (렌더 중엔 랜덤을 못 쓰니까 진행 상황으로 골라요)
// ---------------------------------------------------------------
const LINES: Record<LionMood, string[]> = {
  idea: ["오, 이건 좀 결정적인데?", "이거 보고도 모르면 섭섭해~", "이제 감 왔지?"],
  thinking: ["카드를 골라 봐. 뭐가 나올지는 나도 몰라~", "힌트를 더 볼까, 지금 찍을까?", "힌트 하나 열 때마다 1점씩 깎인다?"],
  troll: ["왜? 틀린 말은 아니잖아ㅋㅋ", "억까라니, 사실만 말했는데?", "이것도 다 힌트야~ 아마도?"],
  wrong: ["땡! 아니거든~", "아쉽다~ 다시 생각해 봐!", "에이, 그건 아니지~"],
  correct: ["정답! 어떻게 알았어?!", "대박, 맞혔어!", "역시 눈치 최고!"],
  gameover: ["앗… 이건 좀 어려웠나?", "괜찮아, 다음 문제는 쉬울 거야. 아마도…", "나도 이건 출제하면서 헷갈렸어ㅠㅠ"],
};
export function lionLine(s: GameState): string {
  const lines = LINES[s.mood];
  return lines[(s.openedHintIds.length + s.attempts + s.questionIndex) % lines.length];
}

// ---------------------------------------------------------------
// 진행 상태 변경 (랜덤은 버튼 클릭 같은 이벤트 안에서만 불러요)
// ---------------------------------------------------------------
export const INITIAL: GameState = {
  version: 1,
  phase: "title",
  questionOrder: [],
  questionIndex: 0,
  cardOrder: [],
  openedHintIds: [],
  wrongGuesses: [],
  attempts: 0,
  mood: "thinking",
  settled: null,
  deadline: 0,
  results: [],
};

function startQuestion(s: GameState, index: number): GameState {
  return {
    ...s,
    phase: "playing",
    questionIndex: index,
    cardOrder: shuffleHintIds(questionById(s.questionOrder[index])),
    openedHintIds: [],
    wrongGuesses: [],
    attempts: 0,
    mood: "thinking",
    settled: null,
    deadline: Date.now() + TIME_LIMIT_SEC * 1000,
  };
}

export function newGame(): GameState {
  return startQuestion({ ...INITIAL, questionOrder: pickQuestions().map((q) => q.id) }, 0);
}

export function openHint(s: GameState, hintId: string): GameState {
  if (s.settled || s.openedHintIds.includes(hintId)) return s;
  const hint = questionById(s.questionOrder[s.questionIndex]).hints.find((h) => h.id === hintId);
  if (!hint) return s;
  return { ...s, openedHintIds: [...s.openedHintIds, hintId], mood: hint.tier === "decisive" ? "idea" : "troll" };
}

function settle(s: GameState, solved: boolean, attempts: number, wrongGuesses: string[], timedOut = false): GameState {
  const result: QuestionResult = {
    questionId: s.questionOrder[s.questionIndex],
    hintsOpened: s.openedHintIds.length,
    attempts,
    solved,
    ...(timedOut ? { timedOut } : {}),
    score: questionScore(s.openedHintIds.length, attempts, solved),
    openedHintIds: s.openedHintIds,
    wrongGuesses,
  };
  return {
    ...s,
    attempts,
    wrongGuesses,
    settled: result,
    results: [...s.results, result],
    mood: solved && result.score > 0 ? "correct" : "gameover",
  };
}

export type GuessOutcome = "empty" | "duplicate" | "wrong" | "correct";

/** 빈 입력과 이미 틀린 답은 시도로 세지 않아요 */
export function guess(s: GameState, input: string): { state: GameState; outcome: GuessOutcome } {
  if (s.settled) return { state: s, outcome: "empty" };
  const n = normalize(input);
  if (!n) return { state: s, outcome: "empty" };
  if (s.wrongGuesses.some((w) => normalize(w) === n)) return { state: { ...s, mood: "wrong" }, outcome: "duplicate" };
  const attempts = s.attempts + 1;
  const q = questionById(s.questionOrder[s.questionIndex]);
  if (isCorrect(input, q)) return { state: settle(s, true, attempts, s.wrongGuesses), outcome: "correct" };
  return { state: { ...s, attempts, wrongGuesses: [...s.wrongGuesses, input.trim()], mood: "wrong" }, outcome: "wrong" };
}

export function giveUp(s: GameState): GameState {
  if (s.settled) return s;
  return settle(s, false, s.attempts, s.wrongGuesses);
}

/** 제한 시간이 다 됐을 때: 포기와 같이 0점 처리 */
export function timeUp(s: GameState): GameState {
  if (s.settled) return s;
  return settle(s, false, s.attempts, s.wrongGuesses, true);
}

export function nextQuestion(s: GameState): GameState {
  if (!s.settled) return s;
  const next = s.questionIndex + 1;
  if (next >= s.questionOrder.length) return { ...s, phase: "final", settled: null };
  return startQuestion(s, next);
}

// ---------------------------------------------------------------
// 저장 (localStorage) — useSyncExternalStore 용
// ---------------------------------------------------------------
export const SSR = "__ssr__";

export function parseState(raw: string): GameState {
  try {
    const o = JSON.parse(raw) as GameState;
    const valid =
      o?.version === 1 &&
      ["title", "playing", "final"].includes(o.phase) &&
      Array.isArray(o.questionOrder) &&
      o.questionOrder.every((id) => byId.has(id)) &&
      Number.isInteger(o.questionIndex) &&
      Array.isArray(o.cardOrder) &&
      Array.isArray(o.openedHintIds) &&
      Array.isArray(o.wrongGuesses) &&
      Array.isArray(o.results) &&
      (o.phase !== "playing" || typeof o.deadline === "number");
    if (!valid) return INITIAL;
    if (o.phase !== "title" && (o.questionOrder.length === 0 || o.questionIndex >= o.questionOrder.length)) return INITIAL;
    if (o.phase === "playing") {
      const hintIds = new Set(questionById(o.questionOrder[o.questionIndex]).hints.map((h) => h.id));
      if (o.cardOrder.length !== hintIds.size || !o.cardOrder.every((id) => hintIds.has(id))) return INITIAL;
    }
    return o;
  } catch {
    return INITIAL;
  }
}

let mem = "";
const listeners = new Set<() => void>();

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const h = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", h);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", h);
  };
}
export function getSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return mem;
  }
}
export function getServerSnapshot(): string {
  return SSR;
}
/** null 이면 처음 화면으로 */
export function writeState(s: GameState | null): void {
  mem = s ? JSON.stringify(s) : "";
  try {
    if (s) window.localStorage.setItem(STORAGE_KEY, mem);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* 저장 불가 환경에서는 메모리로만 */
  }
  listeners.forEach((l) => l());
}

function scoreMark(r: QuestionResult): string {
  if (!r.solved || r.score <= 0) return "⬛";
  if (r.score >= 16) return "🟩";
  if (r.score >= 10) return "🟨";
  return "🟧";
}

/** 결과 공유 문구. 정답은 넣지 않아서 아직 안 푼 사람에게도 보낼 수 있어요 */
export function shareText(results: QuestionResult[], url?: string): string {
  const total = totalScore(results);
  const max = results.length * MAX_SCORE_PER_QUESTION;
  const marks = results.map(scoreMark);
  const rows: string[] = [];
  for (let i = 0; i < marks.length; i += 5) rows.push(marks.slice(i, i + 5).join(""));
  const lines = [`${GAME_TITLE} ${total}/${max}`, gradeFor(total).title, "", ...rows];
  if (url) lines.push("", url);
  return lines.join("\n");
}
