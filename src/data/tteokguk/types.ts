/** 역전 떡국 — 공통 타입 (2·3단계에서도 재사용) */

export type SpeakerId = "princess" | "lion" | "narrator";

export type GamePhase =
  | "title"
  | "prologue"
  | "choice"
  | "refuse-dialogue"
  | "ending-refuse"
  | "accept-dialogue"
  | "transform"
  | "chapter1-complete";

/** 캐릭터 포트레이트 에셋 키 */
export type PortraitKey =
  | "princess-dress-normal"
  | "princess-dress-surprised"
  | "princess-dress-determined"
  | "princess-lawyer"
  | "princess-pointing"
  | "lion-chef"
  | "lion-crying"
  | "lion-begging"
  | "lion-happy";

export type BackgroundKey = "title" | "detention" | "ending-refuse";

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  /** 화자 이름표에 표시 (내레이션이면 생략) */
  speakerLabel?: string;
  text: string;
  /** 이 대사에서 보여줄 포트레이트 (없으면 이전 유지 / 숨김) */
  portrait?: PortraitKey;
  /** 배경 전환 (없으면 이전 유지) */
  background?: BackgroundKey;
}

export interface ChoiceOption {
  id: "accept" | "refuse";
  label: string;
}

export interface EndingContent {
  badge: string;
  title: string;
  epilogue: string;
  image: BackgroundKey;
}
