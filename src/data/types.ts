// 게임 데이터의 타입 정의입니다. (내용 수정은 game.ts 에서 하세요!)

/** 라이언의 표정 = public/characters/lion-○○.png */
export type Mood =
  | "greeting" // 인사
  | "puzzle" // 문제 낼 때
  | "correct" // 정답
  | "wrong" // 오답 / 당황
  | "hint" // 힌트
  | "christmas" // 크리스마스 분위기
  | "finale"; // 엔딩

/** 라이언의 대사 한 줄 */
export interface Line {
  mood: Mood;
  text: string;
}

/** 쪽지 (술 취한 라이언이 남긴 글씨) */
export interface NoteData {
  /** 쪽지에 크게 적힌 글씨. 예: "장소 B로" */
  text: string;
  /** 쪽지 구석에 삐뚤빼뚤 적힌 작은 낙서 (술 취한 라이언의 속마음) */
  scribble?: string;
}

/** 모양 자물쇠에 쓰는 모양 */
export type LockShape = "circle" | "triangle" | "square" | "star" | "heart";

/** 문제에 같이 보여줄 그림/표 */
export type Visual =
  | { type: "statements"; items: { who: string; text: string }[] } // 용의자 진술
  | { type: "scales"; rows: { left: string; right: string }[] } // 저울
  | { type: "shapeScales" } // 도형 저울 비밀번호 (장소 C)
  | { type: "sequence"; items: string[] } // 숫자열 (마지막은 "?")
  | { type: "cipher"; text: string } // 암호문
  | { type: "clues"; items: string[]; seats?: number } // 단서 목록 (seats: 자리 수)
  | { type: "ring"; items: string[] } // 순환 숫자 원 (장소 H, "?" 가 빈칸)
  | { type: "tree" } // 크리스마스 트리 네모 세기 (장소 I)
  | { type: "cubes"; heights: number[][]; tiltDeg?: number; periodSec?: number }; // 도는 3D 큐브 더미 (heights: 기둥 높이 지도, 0 = 빈 칸)

interface PuzzleBase {
  /** 고유 ID (힌트 사용 기록에 쓰여요. 바꾸지 마세요) */
  id: string;
  /** 쪽지가 가리키는 장소 이름. 예: "장소 A" */
  place: string;
  /** 문제 제목 */
  title: string;
  /** 난이도 표시 */
  level: "쉬움" | "보통" | "어려움" | "마지막";
  /** 문제 시작 전 라이언의 한마디 */
  intro: string;
  /** 문제 내용 */
  question: string;
  visual?: Visual;
  /** 제한 시간(초). 0 또는 생략 = 제한 없음. 시간이 다 되면 오답으로 세요 */
  timeLimitSec?: number;
  /** 라이언의 힌트 (게임 전체에서 maxHints 번만 볼 수 있어요) */
  hint: string;
  /** 오답일 때 라이언의 말 (돌아가며 나와요) */
  wrongLines: string[];
  /** 정답일 때 라이언의 한마디 */
  correctLine: string;
  /** 정답 뒤 라이언의 대화 (마지막 문제는 ending 대사로 이어져요) */
  after: Line[];
  /** 틀렸을 때(정답 공개 뒤) 라이언의 대화. 없으면 after 의 첫 줄(축하)만 빼고 써요 */
  afterWrong?: Line[];
  /** 정답을 맞혔을 때와 정답을 공개할 때 보여주는 설명 (규칙, 예시 등). 줄마다 한 줄씩 */
  explain?: string[];
  /** 다음 장소를 알려주는 쪽지 (마지막 문제는 없음) */
  note?: NoteData;
}

/** 글자 입력형 */
export interface TextPuzzle extends PuzzleBase {
  kind: "text";
  /** true 면 숫자 입력 키보드가 떠요 */
  numeric?: boolean;
  /** 정답 목록 (띄어쓰기, 대소문자, 마침표 등은 무시하고 비교해요) */
  answers: string[];
  /** 틀렸을 때 보여줄 정답 글씨 (없으면 answers[0]) */
  answerLabel?: string;
  placeholder?: string;
}

/** 보기 선택형 */
export interface ChoicePuzzle extends PuzzleBase {
  kind: "choice";
  choices: string[];
  /** choices 중 정답 (글자가 똑같아야 해요) */
  answer: string;
}

/** 모양 자물쇠 (마스터마인드). 정해진 횟수 안에 모양 순서를 맞혀요 */
export interface LockPuzzle extends PuzzleBase {
  kind: "lock";
  /** 칸 수 */
  slots: number;
  /** 기회 수. 이만큼 다 틀리면 이 문제는 "틀림"이 돼요 */
  maxTries: number;
  /** ✅ 정답 모양 순서 (여기서 바꿀 수 있어요): circle=동그라미, triangle=세모, square=네모, star=별, heart=하트 */
  answer: LockShape[];
}

/** 마지막 문제: 6×6 스도쿠 (박스 = 2줄 × 3칸). 0 = 빈칸 */
export interface SudokuPuzzle extends PuzzleBase {
  kind: "sudoku";
  /** 처음 주어지는 숫자 36칸 (줄 순서대로) */
  givens: number[];
  /** ✅ 정답 36칸 */
  solution: number[];
}

export type Puzzle = TextPuzzle | ChoicePuzzle | LockPuzzle | SudokuPuzzle;

/** 틀린 문제 수에 따라 나뉘는 엔딩 한 단계 */
export interface Ending {
  id: string;
  /** 이 단계가 되는 틀린 문제 수 범위 (둘 다 포함) */
  minWrong: number;
  maxWrong: number;
  /** 엔딩 제목 */
  title: string;
  /** 공통 고백 대사 뒤에 나오는 라이언의 단계별 대사 */
  lines: Line[];
  /** ✅ 이 단계의 선물 (선물 쪽지에 "🎁 ..." 로 나와요) */
  gift: string;
  /** 이 단계의 엔딩 편지. 줄바꿈은 \n */
  finalMessage: string;
}

export interface GameData {
  config: {
    title: string;
    subtitle: string;
    date: string;
    /** 게임 전체에서 쓸 수 있는 힌트 횟수 */
    maxHints: number;
    /** true 면 문제 화면에 "건너뛰기" 버튼이 보여요 (테스트용! 선물할 땐 false) */
    allowSkip: boolean;
    /** localStorage 키. 게임을 크게 바꿔서 저장된 진행을 무효화하고 싶을 때 바꾸세요 */
    storageKey: string;
    /** 타이핑 속도 (ms/글자) */
    typingSpeedMs: number;
  };
  texts: {
    startButton: string;
    hintAsk: string;
    hintNone: string;
    resetTitle: string;
    resetBody: string;
    /** 제한 시간이 지났을 때 오답 창에 나오는 말 */
    timeUp: string;
    /** 틀렸을 때 정답 공개 문구 ({answer} 가 정답으로 바뀌어요) */
    answerReveal: string;
    /** 틀렸을 때 라이언의 위로 (문제 번호 순서대로 돌려가며 나와요) */
    wrongComfort: string[];
    /** 틀렸을 때 다음으로 가는 버튼 글씨 */
    wrongNext: string;
  };
  backstory: {
    /** 오프닝 1~2번째 화면 (사용자가 정한 대사 그대로!) */
    openingLines: Line[];
    /** 첫 쪽지 "장소 A로" */
    startNote: NoteData;
    /** 첫 쪽지 뒤, 문제 1 전에 나오는 라이언의 혼잣말 (사건의 원인을 살짝 암시) */
    afterStartNote: Line[];
    /** 마지막 문제를 푼 뒤 모든 엔딩에 공통으로 나오는 대사 (사건의 진짜 원인 + 정해진 고백 대사) */
    endingLines: Line[];
  };
  /** 틀린 문제 수에 따른 엔딩 단계 (0~10 을 빈틈/겹침 없이 나눠야 해요) */
  endings: Ending[];
  puzzles: Puzzle[];
}
