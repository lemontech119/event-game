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
  | "chapter2-complete";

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
  | "guard";

export type CloseupKey =
  | "kitchen"
  | "storeroom"
  | "dessert"
  | "banquet"
  | "guard";

export type LocationId =
  | "detention"
  | "kitchen"
  | "storeroom"
  | "dessert"
  | "banquet"
  | "guard";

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
  | "candlestick";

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

export interface InvestigateState {
  locationId: LocationId;
  closeup: CloseupKey | null;
  mode: CommandMode;
  evidence: Record<EvidenceId, EvidenceProgress>;
  flags: InvestigateFlags;
  toast: string | null;
  dialogue: DialogueLine[] | null;
  /** 대화/제시 중 선택된 NPC */
  activeNpc: NpcId | null;
  /** 제시 모드에서 고른 증거 */
  presentEvidence: EvidenceId | null;
  showRecord: boolean;
  recordDetail: EvidenceId | null;
}
