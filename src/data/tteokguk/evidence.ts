import type { EvidenceDef, EvidenceId } from "./types";

export const EVIDENCE_LIST: EvidenceDef[] = [
  {
    id: "badge",
    number: 1,
    name: "변호사 배지",
    description: "공주님의 황금 변호사 배지. 현장 조사와 법정 변론의 자격 증명이다.",
  },
  {
    id: "apron",
    number: 2,
    name: "라이언의 앞치마",
    core: true,
    description: "찜기 안에서 발견된 라이언의 앞치마. 회색 방수 솜털이 묻어 있다.",
  },
  {
    id: "steamer",
    number: 3,
    name: "차가운 찜기",
    core: true,
    description: "성에가 잔뜩 낀 대나무 찜기. 주방보다 훨씬 추운 곳에 있었다.",
  },
  {
    id: "wrapper",
    number: 4,
    name: "황금 포장지",
    core: true,
    description: "찜기 속에서 나온 삼각형 황금 포장지. 황금 만두를 감싸던 것으로 보인다.",
    updatedDescription:
      "디저트 작업실의 삼각 포장 견본과 칼선이 정확히 일치한다! 같은 방식으로 접은 포장지다.",
  },
  {
    id: "pink-soup",
    number: 5,
    name: "분홍 떡국",
    core: true,
    description: "왕실 떡국 솥이 분홍색으로 물들어 있다. 뭔가 이상한 재료가 들어간 듯하다.",
  },
  {
    id: "glass-bottle",
    number: 6,
    name: "깨진 유리병",
    core: true,
    description: "대주방 바닥에 깨진 유리병. 분홍 액체가 흘렀고, 파란 눈송이 스티커가 붙어 있다.",
    updatedDescription:
      "디저트 작업실 딸기잼 병과 같은 파란 눈송이 스티커가 확인되었다! 같은 병이다.",
  },
  {
    id: "ladle",
    number: 7,
    name: "나비의 국자",
    bait: true,
    description: "고양이 나비의 이름이 새겨진 국자. 범행과 직접 관련은… 없는 것 같다.",
  },
  {
    id: "bamboo",
    number: 8,
    name: "대나무 부스러기",
    core: true,
    description: "얼음 창고 물웅덩이 옆의 대나무 부스러기. 성에 낀 찜기와 같은 재질이다.",
  },
  {
    id: "ribbon",
    number: 9,
    name: "끊어진 빨간 봉인 리본",
    core: true,
    description: "얼음 틈에 끼어 있던 끊어진 빨간 봉인 리본. 누군가 급히 풀었다.",
  },
  {
    id: "key-ledger",
    number: 10,
    name: "창고 열쇠 대출 장부",
    core: true,
    description:
      '야간 디저트 반입용으로 "23:00~06:35"만 적혀 있고, 이름은 비어 있다. 누군가는 몰래 열쇠를 빌렸다.',
  },
  {
    id: "lunchbox",
    number: 11,
    name: "은색 디저트 도시락",
    core: true,
    description: "창고 선반 구석의 은색 도시락. 차갑게 식은 디저트 냄새가 난다.",
  },
  {
    id: "pack-sample",
    number: 12,
    name: "삼각형 포장 견본",
    core: true,
    description: "디저트 작업대 위의 삼각형 포장 견본. 황금 만두 포장과 비교할 수 있다.",
  },
  {
    id: "menu",
    number: 13,
    name: "신년 잔치 차림표",
    core: true,
    description: "신년 잔치 차림표. 첫 접시가 황금 만두 떡국으로 적혀 있다.",
  },
  {
    id: "patrol-log",
    number: 14,
    name: "야간 순찰 일지",
    core: true,
    description: "00:50 주방 순찰 — 이상 무. 그 시각에 정말 아무 일도 없었을까?",
    updatedDescription:
      "올빼 대장의 증언: 일지는 항상 초소 벽시계를 보고 적는다. 시계가 틀렸다면 시각도 틀렸다!",
  },
  {
    id: "slow-clock",
    number: 15,
    name: "15분 느린 벽시계",
    core: true,
    description:
      "초소 벽시계(~12:50)와 회중시계(~1:05)를 비교하니 벽시계가 약 15분 느리다!",
  },
  {
    id: "scissors",
    number: 16,
    name: "장식용 가위",
    bait: true,
    description: "연회 상자 옆의 장식용 가위. 예쁘긴 한데… 범행 도구는 아닌 듯하다.",
  },
  {
    id: "candlestick",
    number: 17,
    name: "부러진 촛대",
    bait: true,
    description: "연회장 구석의 부러진 촛대. 새해 장식이 부서진 것뿐일지도.",
  },
  {
    id: "pink-cover",
    number: 18,
    name: "딸기 무늬 수레 덮개",
    core: true,
    description:
      "뒷마당 납품 수레를 덮고 있던 딸기 무늬 분홍 천. 안쪽에 대나무 부스러기와 황금빛 가루가 묻어 있다. 디저트 작업실에서 쓰던 천 같다.",
    updatedDescription:
      "딸기 무늬는 디저트 작업실에서 쓰던 천과 닮았다. 대주방 수레를 썼다고 해서 라이언이 끈 것은 아니다!",
  },
  {
    id: "dessert-draft",
    number: 19,
    name: "딸기 경단 첫 접시 시안",
    core: true,
    description:
      "뒷마당 처마 아래 상자에서 찾은 구겨진 차림표 시안. 첫 접시 그림이 딸기 경단으로 바뀌어 있고, 황금 만두 그림에는 줄이 그어져 있다. 모서리에는 파란 눈송이 스티커가 붙어 있다. 어디선가 본 듯한 표식이다.",
  },
];

/** 법정 기록 표시 순서 (획득분만 노출) */
export const COURT_RECORD_IDS: EvidenceId[] = [
  "badge",
  "apron",
  "steamer",
  "wrapper",
  "pink-soup",
  "glass-bottle",
  "ladle",
  "bamboo",
  "ribbon",
  "key-ledger",
  "lunchbox",
  "pack-sample",
  "menu",
  "patrol-log",
  "slow-clock",
  "scissors",
  "pink-cover",
  "dessert-draft",
];

export const EVIDENCE_ORDER: EvidenceId[] = [
  "badge",
  "apron",
  "steamer",
  "wrapper",
  "pink-soup",
  "glass-bottle",
  "ladle",
  "bamboo",
  "ribbon",
  "key-ledger",
  "lunchbox",
  "pack-sample",
  "menu",
  "patrol-log",
  "slow-clock",
  "scissors",
  "pink-cover",
  "dessert-draft",
];

/** 부러진 촛대는 보너스 미끼 */
export const BONUS_BAIT: EvidenceId = "candlestick";

/** 1차 조사 핵심 증거 (10개) */
export const CORE_EVIDENCE_DAY1: EvidenceId[] = [
  "apron",
  "steamer",
  "wrapper",
  "pink-soup",
  "glass-bottle",
  "bamboo",
  "ribbon",
  "menu",
  "patrol-log",
  "slow-clock",
];

/** 2차 조사 핵심 증거 (5개) */
export const CORE_EVIDENCE_DAY2: EvidenceId[] = [
  "key-ledger",
  "pack-sample",
  "lunchbox",
  "pink-cover",
  "dessert-draft",
];

/** 전체 핵심 (레거시·완료 집계용) */
export const CORE_EVIDENCE_IDS: EvidenceId[] = [
  ...CORE_EVIDENCE_DAY1,
  ...CORE_EVIDENCE_DAY2,
];

export function evidenceById(id: EvidenceId): EvidenceDef {
  return EVIDENCE_LIST.find((e) => e.id === id)!;
}
