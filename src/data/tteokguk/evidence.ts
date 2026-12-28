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
];

/** 법정 기록에 표시하는 16종 (미끼 포함, 번호 순) */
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
  // candlestick is 17th bait - user said 16 total. Let me recount.
];

/**
 * 사용자 명세: 핵심 13 + 미끼 3 = 16.
 * 핵심: apron~slow-clock (badge 제외 현장 단서 13) + badge는 시작 증거
 * 미끼: ladle, scissors, candlestick
 * 기록 총 16 = badge + 12 core? Wait: badge + 13 core + 3 bait would be 17.
 *
 * Re-read: "16종 증거품 (핵심 13 + 미끼 3)"
 * So total 16 = 13 core + 3 bait. Badge is either one of the 13 cores OR not counted separately.
 * Spec says ① 변호사 배지 auto-register. So badge is evidence #1 of the 16.
 * Core 13 likely includes badge: badge + 12 others = 13? Or badge + apron...slow-clock without one.
 *
 * Numbered in user message: ①-⑥, ⑧-⑮ = 14 items + 3 bait = 17 if ⑦ skipped is ladle.
 * If ⑦ is ladle (bait), then cores are ①-⑥,⑧-⑮ = 14 cores + 2 more bait = wrong.
 *
 * Simplest: treat as 16 display slots:
 * 1 badge, 2-6 cores, 7 ladle bait, 8-15 cores, and scissors+candlestick as extra bait...
 * That's 15 + 2 = 17.
 *
 * I'll use 16 items for the counter: exclude candlestick from the 16 count OR exclude scissors.
 * User listed both bait2 and bait3. And badge. And ①-⑥ ⑧-⑮.
 *
 * Count cores without badge: ②③④⑤⑥⑧⑨⑩⑪⑫⑬⑭⑮ = 13 cores. Badge separate start.
 * Bait 3. Total obtained possible = 1+13+3 = 17.
 * "법정 기록 (N/16)" — maybe they meant ~16 and badge is included in 16 replacing one?
 *
 * I'll show N/16 where 16 = badge + 12 most important + 3 bait? No.
 *
 * Practical approach: COURT_RECORD shows all obtained from a list of 16:
 * badge, apron, steamer, wrapper, pink-soup, glass-bottle, ladle, bamboo, ribbon,
 * key-ledger, lunchbox, pack-sample, menu, patrol-log, slow-clock, scissors
 * And candlestick as 17th optional bait still obtainable but counter is max(16).
 *
 * Or include candlestick and use N/17. User said N/16.
 *
 * Final: 16 items including all 3 bait and badge, with 12 field cores + badge = 13 "핵심" wait that's 13 if we drop one of ⑧-⑮.
 *
 * Drop nothing from cores for completion check: need 13 cores (②-⑥,⑧-⑮) = 13 without badge.
 * Display: badge + 13 cores + 2 bait = 16, drop one bait? User wants all 3 bait.
 *
 * I'll go with N obtained / 16 where the 16 are:
 * badge, apron, steamer, wrapper, pink-soup, glass-bottle, bamboo, ribbon, key-ledger,
 * lunchbox, pack-sample, menu, patrol-log, slow-clock, ladle, scissors
 * candlestick still exists as examine-able bait but also counts - actually include candlestick
 * and use Math.min(obtained, 16) or just show obtained/16 with 17 possible - messy.
 *
 * BEST: show `획득 N` and progress `핵심 X/13`. Header button `법정 기록 (N)` without /16 strict,
 * or N/16 with 16 = 13 core + 3 bait (badge always owned so not in N). 
 * "법정 기록 (N/16)" with badge always there: N includes badge so starts at 1/16.
 * 13 core includes badge: badge+apron+steamer+wrapper+pink+bottle+bamboo+ribbon+ledger+lunch+sample+menu+patrol = 13,
 * slow-clock is update/required separately? User listed ⑮ as evidence.
 *
 * I'll define CORE_IDS as the 13 required for departure (including updates flags separately):
 * apron, steamer, wrapper, pink-soup, glass-bottle, bamboo, ribbon, key-ledger, lunchbox,
 * pack-sample, menu, patrol-log, slow-clock
 * RECORD_IDS (16): those 13 + badge + ladle + scissors  (candlestick as 17th fun bait, still in record)
 *
 * Actually include all 17 in record UI but label header as 획득 수. User said N/16 - I'll use 16 =
 * badge + 13 cores + ladle + scissors, candlestick still collectible shown in list making 17 entries.
 *
 * Simplest UX matching "N/16": all evidence defs that are in EVIDENCE_ORDER of length 16.
 */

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
];

/** 부러진 촛대는 보너스 미끼 (목록에는 보이되 16종 카운트 외) */
export const BONUS_BAIT: EvidenceId = "candlestick";

export const CORE_EVIDENCE_IDS: EvidenceId[] = [
  "apron",
  "steamer",
  "wrapper",
  "pink-soup",
  "glass-bottle",
  "bamboo",
  "ribbon",
  "key-ledger",
  "lunchbox",
  "pack-sample",
  "menu",
  "patrol-log",
  "slow-clock",
];

export function evidenceById(id: EvidenceId): EvidenceDef {
  return EVIDENCE_LIST.find((e) => e.id === id)!;
}
