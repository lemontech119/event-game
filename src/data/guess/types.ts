/**
 * "그래서 이게 뭔데" — 랜덤 힌트 카드 스무고개 데이터 타입
 *  문제 점수 = max(0, 20 - (본 힌트 수 + 정답 시도 횟수)), 포기하면 0점
 */

/** troll: 맞는 말이지만 쓸모없는 억까 / vague: 범위를 좁히는 애매한 힌트 / decisive: 거의 정답인 결정적 힌트 */
export type HintTier = "troll" | "vague" | "decisive";

export interface HintItem {
  /** 예: "q01-t1" */
  id: string;
  tier: HintTier;
  /** 힌트 문구 (억까라도 항상 사실이어야 해요) */
  text: string;
}

export type Category = "food" | "object" | "animal" | "place" | "culture" | "character" | "concept" | "idiom" | "country" | "company" | "job";

export type Level = "easy" | "normal" | "hard";

export interface Question {
  /** "q01" */
  id: string;
  category: Category;
  level: Level;
  /** 대표 정답 (정답 공개 화면에 표시) */
  answer: string;
  /** 정답으로 인정할 동의어·줄임말·외래어 표기 */
  aliases: string[];
  /** 15장 — 쉬움: troll 6 / vague 7 / decisive 2, 보통·어려움: troll 6 / vague 6 / decisive 3 */
  hints: HintItem[];
  /** 정답 공개 때 한 줄 설명 (선택) */
  reveal?: string;
}

/** idea: 전구 라이언 (타이틀, 결정적 힌트) */
export type LionMood = "idea" | "thinking" | "troll" | "wrong" | "correct" | "gameover";

export interface QuestionResult {
  questionId: string;
  hintsOpened: number;
  /** 정답을 외친 횟수 (맞힌 시도 포함) */
  attempts: number;
  /** 포기하거나 시간이 다 되면 false */
  solved: boolean;
  /** 제한 시간이 지나서 끝났으면 true */
  timedOut?: boolean;
  /** 0 ~ 19 */
  score: number;
  openedHintIds: string[];
  wrongGuesses: string[];
}

export interface GameState {
  version: 1;
  phase: "title" | "playing" | "final";
  /** 이번 판의 문제 id 순서 */
  questionOrder: string[];
  questionIndex: number;
  /** 지금 문제의 힌트 id를 섞은 카드 배치 */
  cardOrder: string[];
  openedHintIds: string[];
  wrongGuesses: string[];
  attempts: number;
  mood: LionMood;
  /** 지금 문제를 끝냈으면 정산 모달을 띄워요 */
  settled: QuestionResult | null;
  /** 지금 문제의 마감 시각 (epoch ms). 새로고침해도 시간이 이어져요 */
  deadline: number;
  results: QuestionResult[];
}
