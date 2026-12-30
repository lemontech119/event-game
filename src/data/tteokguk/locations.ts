import {
  BACKYARD_LOCATION,
  DAY2_EMPTY_OBSERVATIONS,
  DAY2_EXAMINE_HINTS,
} from "./day2";
import type { DialogueLine, Hotspot, LocationDef, LocationId } from "./types";

const line = (
  id: string,
  text: string,
  speaker: DialogueLine["speaker"] = "princess",
  label = "공주님",
  portrait: DialogueLine["portrait"] = "princess-thinking",
): DialogueLine => ({ id, speaker, speakerLabel: label, portrait, text });

const narr = (id: string, text: string): DialogueLine => ({
  id,
  speaker: "narrator",
  text,
});

/** 방/클로즈업 핫스팟 — closeup 이미지 기준으로 % 맞춤 */
export const LOCATIONS: Record<LocationId, LocationDef> = {
  backyard: BACKYARD_LOCATION,

  detention: {
    id: "detention",
    name: "왕궁 구치소 면회실",
    background: "detention",
    npcs: ["lion"],
    roomHotspots: [],
    closeups: {},
  },

  kitchen: {
    id: "kitchen",
    name: "왕국 대주방",
    background: "kitchen",
    npcs: ["tori"],
    roomHotspots: [
      {
        id: "k-pot",
        label: "분홍 떡국 솥",
        x: 42,
        y: 48,
        w: 14,
        h: 18,
        z: 3,
        kind: "evidence",
        evidenceId: "pink-soup",
        lines: [
          line("k-pot-1", "솥이 분홍색으로 물들어 있어… 딸기잼 같은 냄새가 나는데?"),
          narr("k-pot-2", "『분홍 떡국』을 법정 기록에 추가했다."),
        ],
        alreadyLines: [line("k-pot-a", "분홍 떡국 솥… 이미 기록해 뒀어.")],
      },
      {
        id: "k-ladle",
        label: "주방 조리대",
        x: 8,
        y: 32,
        w: 26,
        h: 20,
        z: 2,
        kind: "evidence",
        evidenceId: "ladle",
        lines: [
          line("k-ladle-1", "조리대에 국자가 있네. 손잡이에… ‘나비’라고 적혀 있어."),
          narr("k-ladle-2", "『나비의 국자』를 획득했다. (…범행과 관련 있을까?)"),
        ],
        alreadyLines: [line("k-ladle-a", "나비의 국자. 범행과 관련 있을까…")],
      },
      {
        id: "k-zoom-bottle",
        label: "깨진 병·바닥 확대",
        x: 6,
        y: 68,
        w: 28,
        h: 26,
        z: 2,
        kind: "closeup",
        closeup: "kitchen",
        lines: [line("k-zoom-b", "깨진 병이랑 바닥을 자세히 보자!", "princess", "공주님", "princess-confident")],
      },
      {
        id: "k-zoom-steam",
        label: "찜기·화덕 확대",
        x: 62,
        y: 58,
        w: 30,
        h: 32,
        z: 2,
        kind: "closeup",
        closeup: "kitchen",
        lines: [line("k-zoom-s", "성에 낀 찜기를 확대해 보자!", "princess", "공주님", "princess-confident")],
      },
    ],
    closeups: {
      kitchen: {
        image: "kitchen",
        hotspots: [
          {
            id: "c1-apron",
            label: "찜기 속 앞치마",
            x: 8,
            y: 38,
            w: 26,
            h: 32,
            z: 3,
            kind: "evidence",
            evidenceId: "apron",
            lines: [
              line("c1-ap-1", "이건… 라이언의 앞치마! 회색 방수 솜털이 묻어 있어."),
              narr("c1-ap-2", "『라이언의 앞치마』를 획득했다."),
            ],
            alreadyLines: [line("c1-ap-a", "앞치마의 회색 솜털… 기억해 두자.")],
          },
          {
            id: "c1-wrap",
            label: "삼각형 포장지",
            x: 30,
            y: 34,
            w: 18,
            h: 36,
            z: 3,
            kind: "evidence",
            evidenceId: "wrapper",
            lines: [
              line("c1-wr-1", "삼각형으로 접힌 황금 포장지… 만두를 싸던 거야!"),
              narr("c1-wr-2", "『황금 포장지』를 획득했다."),
            ],
            alreadyLines: [line("c1-wr-a", "황금 포장지. 다른 견본이랑 비교해 보면 좋겠어.")],
          },
          {
            id: "c1-steam",
            label: "성에 낀 찜기",
            x: 4,
            y: 4,
            w: 44,
            h: 28,
            z: 1,
            kind: "evidence",
            evidenceId: "steamer",
            lines: [
              line("c1-st-1", "찜기에 성에가 잔뜩… 여긴 주방이 아닌, 훨씬 추운 곳에 있었어."),
              narr("c1-st-2", "『차가운 찜기』를 획득했다."),
            ],
            alreadyLines: [line("c1-st-a", "성에 낀 찜기. 창고 쪽이 의심스러워.")],
          },
          {
            id: "c1-bottle",
            label: "깨진 유리병",
            x: 58,
            y: 34,
            w: 38,
            h: 56,
            z: 2,
            kind: "evidence",
            evidenceId: "glass-bottle",
            lines: [
              line("c1-bo-1", "깨진 병… 분홍 액체가 흘렀고, 파란 눈송이 스티커가 있어!"),
              narr("c1-bo-2", "『깨진 유리병』을 획득했다."),
            ],
            alreadyLines: [line("c1-bo-a", "파란 눈송이 스티커… 같은 병이 더 있을지도.")],
          },
        ],
      },
    },
  },

  storeroom: {
    id: "storeroom",
    name: "얼음 식재료 창고",
    background: "storeroom",
    npcs: ["mongsil"],
    roomHotspots: [
      {
        id: "s-zoom",
        label: "얼음 블록·구석 확대",
        x: 52,
        y: 38,
        w: 46,
        h: 55,
        kind: "closeup",
        closeup: "storeroom",
        lines: [line("s-zoom-1", "얼음 쪽을 자세히 살펴보자.")],
      },
    ],
    closeups: {
      storeroom: {
        image: "storeroom",
        hotspots: [
          {
            id: "c2-bamboo",
            label: "물웅덩이 옆",
            x: 24,
            y: 60,
            w: 32,
            h: 28,
            z: 2,
            kind: "evidence",
            evidenceId: "bamboo",
            lines: [
              line("c2-ba-1", "대나무 부스러기… 성에 낀 찜기랑 같은 재질이야!"),
              narr("c2-ba-2", "『대나무 부스러기』를 획득했다."),
            ],
            alreadyLines: [line("c2-ba-a", "대나무 부스러기. 찜기가 여기 있었던 증거야.")],
          },
          {
            id: "c2-ribbon",
            label: "얼음 틈",
            x: 54,
            y: 40,
            w: 20,
            h: 38,
            z: 2,
            kind: "evidence",
            evidenceId: "ribbon",
            lines: [
              line("c2-ri-1", "끊어진 빨간 봉인 리본이 얼음에 끼어 있어!"),
              narr("c2-ri-2", "『끊어진 빨간 봉인 리본』을 획득했다."),
            ],
            alreadyLines: [line("c2-ri-a", "빨간 봉인 리본. 연회 장식이랑 닮았어.")],
          },
          {
            id: "c2-box",
            label: "선반 구석",
            x: 70,
            y: 34,
            w: 28,
            h: 44,
            z: 2,
            kind: "evidence",
            evidenceId: "lunchbox",
            lines: [
              line("c2-lu-1", "은색 디저트 도시락…? 여기에 왜?"),
              narr("c2-lu-2", "『은색 디저트 도시락』을 획득했다."),
            ],
            alreadyLines: [line("c2-lu-a", "은색 도시락. 디저트 작업실 냄새가 나.")],
          },
        ],
      },
    },
  },

  dessert: {
    id: "dessert",
    name: "디저트 작업실",
    background: "dessert",
    npcs: ["pengpeng"],
    roomHotspots: [
      {
        id: "d-zoom",
        label: "냉동고·작업대 확대",
        x: 40,
        y: 30,
        w: 48,
        h: 55,
        kind: "closeup",
        closeup: "dessert",
        lines: [line("d-zoom-1", "냉동고랑 작업대를 열어 보자!")],
      },
    ],
    closeups: {
      dessert: {
        image: "dessert",
        hotspots: [
          {
            id: "c3-jam",
            label: "냉동고 딸기잼",
            x: 54,
            y: 38,
            w: 26,
            h: 32,
            z: 2,
            kind: "examine",
            lines: [
              // 엔진에서 병 비교 분기를 처리
              line("c3-jam-1", "냉동고 안 딸기잼 병들… 파란 눈송이 스티커가 붙어 있어!"),
            ],
          },
          {
            id: "c3-pack",
            label: "작업대 포장 견본",
            x: 19,
            y: 64,
            w: 28,
            h: 26,
            z: 2,
            kind: "evidence",
            evidenceId: "pack-sample",
            lines: [
              line("c3-pa-1", "삼각형 포장 견본이다. 황금 포장지랑 비교할 수 있겠어!"),
              narr("c3-pa-2", "『삼각형 포장 견본』을 획득했다."),
            ],
            alreadyLines: [line("c3-pa-a", "삼각 포장 견본. 칼선 비교가 중요해.")],
          },
        ],
      },
    },
  },

  banquet: {
    id: "banquet",
    name: "신년 연회장",
    background: "banquet",
    npcs: ["choco", "nabi"],
    roomHotspots: [
      {
        id: "b-candle",
        label: "구석 테이블",
        x: 0,
        y: 70,
        w: 18,
        h: 28,
        kind: "evidence",
        evidenceId: "candlestick",
        lines: [
          line("b-ca-1", "부러진 촛대… 장식이 깨진 것뿐인가?"),
          narr("b-ca-2", "『부러진 촛대』를 획득했다."),
        ],
        alreadyLines: [line("b-ca-a", "부러진 촛대. 범행과는 거리 있어 보여.")],
      },
      {
        id: "b-zoom",
        label: "연회 테이블·리본 상자",
        x: 20,
        y: 35,
        w: 70,
        h: 50,
        kind: "closeup",
        closeup: "banquet",
        lines: [line("b-zoom-1", "테이블 위의 상자를 살펴보자.")],
      },
    ],
    closeups: {
      banquet: {
        image: "banquet",
        hotspots: [
          {
            id: "c4-box",
            label: "리본 상자",
            x: 16,
            y: 14,
            w: 38,
            h: 70,
            z: 1,
            kind: "examine",
            lines: [
              line("c4-box-1", "여분 리본 상자… 실패작 2개, 그리고 빈 칸이 하나!"),
              line("c4-box-2", "쪼꼬에게 여분 리본에 대해 물어봐야겠어.", "princess", "공주님", "princess-confident"),
            ],
          },
          {
            id: "c4-sci",
            label: "장식용 가위",
            x: 51,
            y: 50,
            w: 14,
            h: 35,
            z: 2,
            kind: "evidence",
            evidenceId: "scissors",
            lines: [
              line("c4-sc-1", "예쁜 장식용 가위네. 범행 도구로는… 아닌 듯."),
              narr("c4-sc-2", "『장식용 가위』를 획득했다."),
            ],
            alreadyLines: [line("c4-sc-a", "장식용 가위. 범행 도구로는 아닌 듯.")],
          },
          {
            id: "c4-menu",
            label: "신년 차림표",
            x: 62,
            y: 14,
            w: 24,
            h: 58,
            z: 2,
            kind: "evidence",
            evidenceId: "menu",
            lines: [
              line("c4-me-1", "차림표 첫 접시가 황금 만두 떡국…! 그래서 범행 동기가."),
              narr("c4-me-2", "『신년 잔치 차림표』를 획득했다."),
            ],
            alreadyLines: [line("c4-me-a", "황금 만두 떡국이 첫 접시였어.")],
          },
        ],
      },
    },
  },

  guard: {
    id: "guard",
    name: "왕궁 경비 초소",
    background: "guard",
    npcs: ["owl"],
    roomHotspots: [
      {
        id: "g-zoom",
        label: "책상·벽시계 확대",
        x: 15,
        y: 5,
        w: 55,
        h: 88,
        kind: "closeup",
        closeup: "guard",
        lines: [line("g-zoom-1", "일지랑 시계를 확인하자.")],
      },
    ],
    closeups: {
      guard: {
        image: "guard",
        hotspots: [
          {
            id: "c5-log",
            label: "야간 순찰 일지",
            x: 18,
            y: 64,
            w: 42,
            h: 28,
            z: 2,
            kind: "evidence",
            evidenceId: "patrol-log",
            lines: [
              line("c5-lo-1", "00:50 주방 순찰 — 이상 무…? 그 시각이 맞아?"),
              narr("c5-lo-2", "『야간 순찰 일지』를 획득했다."),
            ],
            alreadyLines: [line("c5-lo-a", "순찰 일지. 올빼에게 제시해 보면?")],
          },
          {
            id: "c5-clock",
            label: "벽시계와 회중시계",
            x: 23,
            y: 3,
            w: 55,
            h: 75,
            z: 1,
            kind: "evidence",
            evidenceId: "slow-clock",
            lines: [
              line("c5-cl-1", "벽시계는 약 12:50, 회중시계는 약 1:05… 15분이나 차이가 나!"),
              narr("c5-cl-2", "『15분 느린 벽시계』를 획득했다."),
            ],
            alreadyLines: [line("c5-cl-a", "벽시계가 15분 느려. 일지 시각도 의심돼.")],
          },
        ],
      },
    },
  },
};

/** 1차 조사 이동 목록 (뒷마당 없음) */
export const LOCATION_ORDER: LocationId[] = [
  "detention",
  "kitchen",
  "storeroom",
  "dessert",
  "banquet",
  "guard",
];

export function getActiveHotspots(
  loc: LocationDef,
  closeup: LocationDef["closeups"][keyof LocationDef["closeups"]] | undefined,
): Hotspot[] {
  const list = closeup ? closeup.hotspots : loc.roomHotspots;
  return [...list].sort((a, b) => (b.z ?? 0) - (a.z ?? 0));
}

/** 빈 곳 터치 시 순환되는 관찰 대사 (방 / 클로즈업) */
export const EMPTY_OBSERVATIONS: Record<string, string[]> = {
  "kitchen:room": [
    "평범한 조리대야. 별다른 단서는 없어 보이네.",
    "여긴 깨끗한 바닥이야. 좀 더 수상한 곳을 눌러보자.",
    "수증기가 피어오르지만… 수상한 건 없어.",
    "냄비 뚜껑을 열어봤자 남는 건 김뿐이겠지.",
  ],
  "kitchen:kitchen": [
    "확대해도 평범한 타일뿐이야.",
    "그림자에 가려진 구석… 하지만 아무것도 없네.",
    "깨진 유리 조각은 이미 쓸어 담은 자리 같아.",
    "여긴 빈 공간이야. 다른 곳을 살펴보자.",
  ],
  "storeroom:room": [
    "차가운 공기가 감돌 뿐, 특별한 건 없어.",
    "얼음이 반짝이지만 단서는 아닌 것 같아.",
    "선반 아래는 먼지뿐이야.",
    "평범한 창고 구석이네. 더 수상한 곳을 찾아보자.",
  ],
  "storeroom:storeroom": [
    "얼음 블록 사이… 아무것도 끼어 있지 않아.",
    "차가운 바닥이야. 발자국도 없네.",
    "여기선 더 이상 찾을 게 없어 보여.",
    "평범한 얼음이야. 다른 곳을 눌러보자.",
  ],
  "dessert:room": [
    "달콤한 냄새만 가득해. 단서는 아닌 듯.",
    "작업대 모서리는 깨끗하게 닦여 있어.",
    "선반 위 케이크가 예쁘지만… 범행과는 무관해.",
    "여긴 평범한 디저트 작업실 풍경이야.",
  ],
  "dessert:dessert": [
    "선반 사이 빈자리… 수상한 건 없네.",
    "서리가 끼었을 뿐, 특별한 건 없어.",
    "분홍 반죽 덩이들이 가지런히 놓여 있을 뿐이야.",
    "여기엔 더 볼 게 없어. 다른 곳을 살펴보자.",
  ],
  "banquet:room": [
    "화려한 장식뿐이네. 단서는 아닌 것 같아.",
    "식탁보는 깔끔하게 펴져 있어.",
    "연회장 구석… 먼지 말고는 없어.",
    "평범한 연회 풍경이야. 수상한 곳을 찾아보자.",
  ],
  "banquet:banquet": [
    "식탁보 위… 특별한 흔적은 없어.",
    "리본 장식이 예쁘지만 단서는 아니야.",
    "등불이 따뜻하게 빛날 뿐이야.",
    "여긴 빈자리야. 다른 곳을 눌러보자.",
  ],
  "guard:room": [
    "경비 초소의 평범한 벽이야.",
    "창밖 궁궐 풍경… 단서는 아니야.",
    "바닥은 깨끗하게 닦여 있네.",
    "여긴 수상한 게 없어. 책상 쪽을 살펴볼까?",
  ],
  "guard:guard": [
    "랜턴 불빛만 흔들릴 뿐이야.",
    "창밖 밤풍경. 범행과는 무관해 보여.",
    "책상 위 빈자리… 특별한 건 없어.",
    "평범한 초소 책상이야. 다른 곳을 눌러보자.",
  ],
  "detention:room": [
    "투명 유리 칸막이야. 말소리가 잘 들리게 작은 구멍이 뚫려 있네.",
    "나무 의자가 마주 보고 있을 뿐이야. 단서는 아니야.",
    "창문으로 햇살이 들어오네. 여긴 이미 잘 아는 장소야.",
    "화분이랑 나무 바닥… 구치소에는 더 볼 게 없어. 현장으로 가자.",
  ],
  ...DAY2_EMPTY_OBSERVATIONS,
};

/** 조사 모드 💡 힌트 (방 / 클로즈업) — 버튼을 눌렀을 때만 표시 */
export const EXAMINE_HINTS: Record<string, string> = {
  "kitchen:room": "저쪽 냄비나 깨진 병 근처가 수상해 보여…",
  "kitchen:kitchen": "앞치마, 성에 낀 찜기, 깨진 병을 하나씩 눌러봐!",
  "storeroom:room": "얼음 블록이랑 구석 선반 쪽이 신경 쓰여…",
  "storeroom:storeroom": "물웅덩이, 얼음 틈, 선반 구석을 살펴보자.",
  "dessert:room": "냉동고랑 작업대 쪽이 수상해…",
  "dessert:dessert": "잼 병이랑 포장 견본을 확인해 봐!",
  "banquet:room": "구석 테이블이랑 연회 상자 쪽을 봐둘까…",
  "banquet:banquet": "리본 상자, 가위, 차림표를 빠짐없이!",
  "guard:room": "책상이랑 벽시계 쪽이 중요해 보여.",
  "guard:guard": "순찰 일지랑 시계를 비교해 보자!",
  "detention:room": "단서는 현장에 있어. 주방으로 이동해 보자.",
  ...DAY2_EXAMINE_HINTS,
};

export function observationKey(
  locationId: LocationId,
  closeup: string | null,
): string {
  return `${locationId}:${closeup ?? "room"}`;
}

export function getEmptyObservations(
  locationId: LocationId,
  closeup: string | null,
): string[] {
  return (
    EMPTY_OBSERVATIONS[observationKey(locationId, closeup)] ?? [
      "여긴 평범한 자리야. 다른 곳을 살펴보자.",
      "특별한 건 없어 보이네.",
      "단서는 아닌 것 같아.",
    ]
  );
}

export function getExamineHint(
  locationId: LocationId,
  closeup: string | null,
): string {
  return (
    EXAMINE_HINTS[observationKey(locationId, closeup)] ??
    "수상해 보이는 곳을 직접 터치해 봐…!"
  );
}
