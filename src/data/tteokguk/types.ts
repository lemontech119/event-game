/** 역전 떡국 — 공통 타입 (2·3단계에서도 재사용) */

export type SpeakerId =
  | "princess"
  | "lion"
  | "tori"
  | "mongsil"
  | "pengpeng"
  | "choco"
  | "nabi"
  | "owl"
  | "judge"
  | "fox"
  | "narrator";

export type GamePhase =
  | "title"
  | "prologue"
  | "choice"
  | "refuse-dialogue"
  | "ending-refuse"
  | "accept-dialogue"
  | "transform"
  | "investigate"
  | "investigation2-intro"
  | "court"
  | "ending-court";

export type PortraitKey =
  | "princess-dress-normal"
  | "princess-dress-surprised"
  | "princess-dress-determined"
  | "princess-lawyer"
  | "princess-pointing"
  | "princess-happy"
  | "princess-thinking"
  | "princess-confident"
  | "princess-shocked"
  | "princess-sweating"
  | "lion-chef"
  | "lion-crying"
  | "lion-begging"
  | "lion-happy"
  | "lion-thinking"
  | "lion-proud"
  | "lion-shocked"
  | "turtle-judge"
  | "turtle-gavel"
  | "turtle-surprised"
  | "fox-prosecutor"
  | "fox-smug"
  | "fox-shocked"
  | "owl-captain"
  | "owl-serious"
  | "owl-sweating"
  | "bunny-tori"
  | "bunny-excited"
  | "bunny-flustered"
  | "raccoon-mongsil"
  | "raccoon-panicked"
  | "raccoon-relieved"
  | "cat-nabi"
  | "cat-nervous"
  | "cat-confessing"
  | "penguin-pengpeng"
  | "penguin-sweating"
  | "penguin-breakdown"
  | "squirrel-choco"
  | "squirrel-surprised"
  | "squirrel-happy";

export type BackgroundKey =
  | "title"
  | "detention"
  | "ending-refuse"
  | "kitchen"
  | "storeroom"
  | "dessert"
  | "banquet"
  | "guard"
  | "backyard"
  | "courtroom"
  | "ending-perfect"
  | "ending-narrow"
  | "ending-guilty";

export type CloseupKey =
  | "kitchen"
  | "storeroom"
  | "dessert"
  | "banquet"
  | "guard"
  | "backyard";

export type LocationId =
  | "detention"
  | "kitchen"
  | "storeroom"
  | "dessert"
  | "banquet"
  | "guard"
  | "backyard";

export type EvidenceId =
  | "badge"
  | "apron"
  | "steamer"
  | "wrapper"
  | "pink-soup"
  | "glass-bottle"
  | "ladle"
  | "bamboo"
  | "ribbon"
  | "key-ledger"
  | "lunchbox"
  | "pack-sample"
  | "menu"
  | "patrol-log"
  | "slow-clock"
  | "scissors"
  | "candlestick"
  | "pink-cover"
  | "dessert-draft";

export type NpcId = "lion" | "tori" | "mongsil" | "pengpeng" | "choco" | "nabi" | "owl";

export type CommandMode = "idle" | "examine" | "talk" | "present" | "move";

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  speakerLabel?: string;
  text: string;
  portrait?: PortraitKey;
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

/** 핫스팟: StageFrame 기준 % 좌표 */
export interface Hotspot {
  id: string;
  label: string;
  /** left % */
  x: number;
  /** top % */
  y: number;
  /** width % */
  w: number;
  /** height % */
  h: number;
  z?: number;
  kind: "evidence" | "closeup" | "examine";
  evidenceId?: EvidenceId;
  closeup?: CloseupKey;
  /** 조사 시 재생할 짧은 대사 */
  lines?: DialogueLine[];
  /** 이미 획득한 뒤에도 다시 볼 수 있는 설명 대사 */
  alreadyLines?: DialogueLine[];
}

export interface TalkTopic {
  id: string;
  label: string;
  lines: DialogueLine[];
  /** 해금 조건 플래그 */
  requiresFlag?: keyof InvestigateFlags;
  /** 해금에 필요한 증거 */
  requiresEvidence?: EvidenceId;
}

export interface PresentReaction {
  evidenceId: EvidenceId;
  lines: DialogueLine[];
  /** 제시 성공 시 얻는 증거 */
  grantEvidence?: EvidenceId;
  /** 제시 성공 시 갱신할 증거 */
  updateEvidence?: EvidenceId;
  setFlag?: keyof InvestigateFlags;
}

export interface NpcDef {
  id: NpcId;
  name: string;
  defaultPortrait: PortraitKey;
  topics: TalkTopic[];
  presents: PresentReaction[];
  /** 맞는 제시가 없을 때 */
  presentMiss: DialogueLine[];
}

export interface LocationDef {
  id: LocationId;
  name: string;
  background: BackgroundKey;
  npcs: NpcId[];
  roomHotspots: Hotspot[];
  closeups: Partial<Record<CloseupKey, { image: CloseupKey; hotspots: Hotspot[] }>>;
}

export interface EvidenceDef {
  id: EvidenceId;
  number: number;
  name: string;
  /** 미끼 증거 */
  bait?: boolean;
  /** 핵심 단서 (완료 조건) */
  core?: boolean;
  description: string;
  updatedDescription?: string;
}

export interface InvestigateFlags {
  kitchenIntroDone: boolean;
  /** 디저트 냉동고에서 눈송이 스티커를 확인함 (병 없이도) */
  seenJamStickers: boolean;
  bottleSnowflakeMatched: boolean;
  wrapperTriangleMatched: boolean;
  owlClockTestimony: boolean;
  ribbonBoxChecked: boolean;
  chocoRibbonTopic: boolean;
}

export interface EvidenceProgress {
  obtained: boolean;
  updated: boolean;
}

/** 조사 모드 상시 대사창에만 보이는 논블로킹 안내 (빈 곳 관찰·힌트) */
export interface ExamineNote {
  id: string;
  text: string;
}

export interface InvestigateState {
  /** 1 = 1차 조사, 2 = 2차 조사 */
  day: 1 | 2;
  locationId: LocationId;
  closeup: CloseupKey | null;
  mode: CommandMode;
  evidence: Record<EvidenceId, EvidenceProgress>;
  flags: InvestigateFlags;
  toast: string | null;
  dialogue: DialogueLine[] | null;
  /**
   * 조사 모드 안내 문구 (빈 곳 관찰·힌트).
   * dialogue 와 달리 터치/커맨드를 잠그지 않는다.
   */
  examineNote: ExamineNote | null;
  /** 대화/제시 중 선택된 NPC */
  activeNpc: NpcId | null;
  /** 제시 모드에서 고른 증거 */
  presentEvidence: EvidenceId | null;
  showRecord: boolean;
  recordDetail: EvidenceId | null;
}

/** 법정 라운드 — 내부 번호. 진행 순서는 1→2→3→6→4→5 */
export type CourtRound = 1 | 2 | 3 | 4 | 5 | 6;

export type CourtView =
  | "opening"
  | "testimony"
  | "dialogue"
  | "choice"
  | "present"
  | "ending-guilty"
  | "ending-innocent";

export type CourtEndingKind = "perfect" | "narrow" | "guilty";

export type CourtCutin = "hold-it" | "objection" | null;

export interface CourtChoiceOption {
  id: string;
  label: string;
  correct?: boolean;
}

export interface CourtChoiceDef {
  id: string;
  prompt: string;
  options: CourtChoiceOption[];
  correctLines: DialogueLine[];
  wrongLines: DialogueLine[];
}

export interface CourtPressDef {
  lines: DialogueLine[];
  /** 추궁 후 해금되는 숨은 증언 id */
  unlockId?: string;
}

export interface CourtPresentHit {
  evidenceId: EvidenceId;
  /** 조사 플래그 조건 (모두 충족해야 완전 성공) */
  requireFlags?: (keyof InvestigateFlags)[];
  /** 해당 증거가 획득되어 있어야 함 (기본 true) */
  requireObtained?: boolean;
  /** 조건 미충족 시 전용 대사 + 하트 감소 */
  incompleteLines?: DialogueLine[];
  successLines: DialogueLine[];
  /** 성공 후 처리 */
  onSuccess: CourtPresentSuccess;
}

export type CourtPresentSuccess =
  | { kind: "next-round" }
  | { kind: "choice"; choiceId: string }
  | { kind: "advance-stage"; stage: number }
  | { kind: "to-choice-culprit" }
  | { kind: "to-choice-motive" }
  | { kind: "innocent-ending" };

export interface CourtStatement {
  id: string;
  text: string;
  /** 처음부터 보이지 않고 추궁으로 해금 */
  hidden?: boolean;
  press?: CourtPressDef;
  /** 이 문장에 제시 가능한 정답 히트 */
  presentHits?: CourtPresentHit[];
  /** 보강 제시: 틀려도 하트 감소 없음, 성공해도 스테이지 유지/진행만 */
  reinforceHits?: CourtPresentHit[];
}

export interface CourtRoundDef {
  round: CourtRound;
  witnessName: string;
  witnessPortrait: PortraitKey;
  witnessSpeaker: SpeakerId;
  title: string;
  introLines: DialogueLine[];
  statements: CourtStatement[];
  hint: string;
  /** 라운드 시작 시 스테이지 번호 (라운드 5 멀티 스테이지) */
  initialStage?: number;
}

export interface CourtState {
  view: CourtView;
  round: CourtRound;
  /**
   * 라운드 내 진행도
   * - R4: 1=기본, 2=대나무 제시 후
   * - R5: 1=1차 증언, 2=2차 증언, 3=앞치마 논파 후(도시락·보강 가능)
   */
  stage: number;
  hearts: number;
  statementIndex: number;
  unlocked: string[];
  pressed: string[];
  hintUsed: boolean;
  /** 보강 제시(포장지) 완료 */
  reinforced: boolean;
  dialogue: DialogueLine[] | null;
  /** 대화 종료 후 복귀/전이 */
  afterDialogue:
    | "testimony"
    | "choice"
    | "next-round"
    | "round-intro"
    | "recess"
    | "ending"
    | "guilty"
    | null;
  activeChoiceId: string | null;
  cutin: CourtCutin;
  shaking: boolean;
  showRecord: boolean;
  recordDetail: EvidenceId | null;
  ending: CourtEndingKind | null;
  /** 하트 0이 된 라운드 (재도전용) */
  failedRound: CourtRound | null;
  /** R5: 딸기 경단 시안(dessert-draft) 제시 완료 */
  motiveDraftPresented?: boolean;
}
