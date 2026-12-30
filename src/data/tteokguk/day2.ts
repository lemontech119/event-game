/**
 * 2일 재판 구조 — 휴정·2차 조사·쪼꼬 라운드·재방문 대사
 * court.ts를 import하지 않음 (순환 방지).
 */
import type {
  CourtRoundDef,
  DialogueLine,
  Hotspot,
  LocationDef,
  LocationId,
  NpcDef,
  NpcId,
  PortraitKey,
  SpeakerId,
} from "./types";

const L = (
  id: string,
  speaker: SpeakerId,
  label: string | undefined,
  portrait: PortraitKey | undefined,
  text: string,
  background?: DialogueLine["background"],
): DialogueLine => ({
  id,
  speaker,
  speakerLabel: label,
  portrait,
  text,
  background,
});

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

const courtL = (
  id: string,
  speaker: SpeakerId,
  label: string,
  portrait: PortraitKey | undefined,
  text: string,
): DialogueLine => L(id, speaker, label, portrait, text, "courtroom");

/** 2차 조사 이동 순서 — 뒷마당이 맨 앞 */
export const LOCATION_ORDER_DAY2: LocationId[] = [
  "backyard",
  "kitchen",
  "storeroom",
  "dessert",
  "banquet",
  "guard",
  "detention",
];

/** 왕궁 뒷마당 */
export const BACKYARD_LOCATION: LocationDef = {
  id: "backyard",
  name: "왕궁 뒷마당",
  background: "backyard",
  npcs: ["choco"],
  roomHotspots: [
    {
      id: "by-crate",
      label: "처마 아래 바구니",
      // 왼쪽 아래 열린 바구니 + 구겨진 종이 (실측 맞춤)
      x: 2,
      y: 57,
      w: 20,
      h: 30,
      z: 2,
      kind: "evidence",
      evidenceId: "dessert-draft",
      lines: [
        line(
          "by-dr-1",
          "구겨진 차림표 시안…? 첫 접시가 딸기 경단으로 그려져 있어. 황금 만두에는 줄이 그어져 있고.",
        ),
        line(
          "by-dr-2",
          "모서리에 파란 눈송이 스티커도 있네. …어디서 본 것 같은데.",
          "princess",
          "공주님",
          "princess-thinking",
        ),
        narr("by-dr-3", "『딸기 경단 첫 접시 시안』을 획득했다."),
      ],
      alreadyLines: [
        line("by-dr-a", "딸기 경단을 첫 접시로 바꾸려던 시안. 모서리 스티커가 눈에 밟혀."),
      ],
    },
    {
      id: "by-tracks",
      label: "눈 위 바퀴 자국",
      // 가운데 눈밭을 가로지르는 곡선 자국 (왼쪽 호 포함)
      x: 22,
      y: 50,
      w: 28,
      h: 19,
      z: 1,
      kind: "examine",
      lines: [
        line(
          "by-tr-1",
          "대주방 옆문에서 얼음 창고 쪽으로 바퀴 자국이 이어져. 찜기를 이 길로 옮겼을지도 몰라.",
        ),
      ],
    },
    {
      id: "by-dessert-door",
      label: "디저트 작업실 문",
      // 오른쪽 건물 문 + 컵케이크·딸기 장식 (수레와 겹치지 않게 y≤45)
      x: 71,
      y: 21,
      w: 11,
      h: 24,
      z: 1,
      kind: "examine",
      lines: [
        line("by-dd-1", "이 문은 디저트 작업실로 이어지네. 이동하기로 갈 수 있겠어."),
      ],
    },
    {
      id: "by-cart",
      label: "납품 수레",
      // 오른쪽 앞 딸기 무늬 덮개 수레 (문과 겹침 제거)
      x: 67,
      y: 46,
      w: 33,
      h: 53,
      z: 2,
      kind: "closeup",
      closeup: "backyard",
      lines: [line("by-cart-1", "국자 문양이 새겨진 납품 수레야. 위를 자세히 보자!")],
    },
  ],
  closeups: {
    backyard: {
      image: "backyard",
      hotspots: [
        {
          id: "c6-cover",
          label: "딸기 무늬 덮개",
          // 클로즈업 왼쪽 분홍 천 (접힌 모서리에 대나무·금가루)
          x: 0,
          y: 6,
          w: 41,
          h: 62,
          z: 2,
          kind: "evidence",
          evidenceId: "pink-cover",
          lines: [
            line(
              "c6-pc-1",
              "딸기 무늬 덮개네. 안쪽에 대나무 부스러기랑 황금빛 가루가 묻어 있어.",
            ),
            line(
              "c6-pc-2",
              "이 무늬… 디저트 작업실에서 쓰던 천 같지 않아?",
              "princess",
              "공주님",
              "princess-thinking",
            ),
            L(
              "c6-pc-3",
              "choco",
              "쪼꼬",
              "squirrel-choco",
              "음? 전 자세히 안 봤어요. 그냥 수레에 덮여 있던 천인 줄만 알았는데요.",
            ),
            narr("c6-pc-4", "『딸기 무늬 수레 덮개』를 획득했다."),
          ],
          alreadyLines: [
            line(
              "c6-pc-a",
              "딸기 무늬 천… 디저트 작업실에서 본 것 같기도 해. 대주방 수레를 라이언만 쓴 건 아니야.",
            ),
          ],
        },
        {
          id: "c6-gold",
          label: "황금빛 가루",
          x: 39,
          y: 29,
          w: 25,
          h: 29,
          z: 1,
          kind: "examine",
          lines: [
            line(
              "c6-g-1",
              "수레 위에 황금빛 가루가 흩어져 있어. 황금 만두 포장지에서 떨어진 것 같아.",
            ),
          ],
        },
        {
          id: "c6-ring",
          label: "둥근 물자국",
          x: 66,
          y: 29,
          w: 33,
          h: 32,
          z: 1,
          kind: "examine",
          lines: [
            line(
              "c6-r-1",
              "둥근 물자국… 차가운 것을 올려두었다가 녹은 자리 같아.",
            ),
          ],
        },
        {
          id: "c6-ladle",
          label: "나무 국자",
          x: 37,
          y: 75,
          w: 30,
          h: 24,
          z: 1,
          kind: "examine",
          lines: [
            line(
              "c6-ld-1",
              "수레 아래쪽에 나무 국자가 걸쳐져 있어. 대주방 문양이랑 같은 느낌이야.",
            ),
          ],
        },
      ],
    },
  },
};

/** 1일차: 도시락 — 대사만 (증거 없음) */
export const DAY1_LUNCHBOX_HOTSPOT: Hotspot = {
  id: "c2-box",
  label: "선반 구석",
  x: 70,
  y: 34,
  w: 28,
  h: 44,
  z: 2,
  kind: "examine",
  lines: [
    line("c2-lu-d1a", "선반 구석에 은색 도시락이 있네."),
    L(
      "c2-lu-d1b",
      "mongsil",
      "몽실",
      "raccoon-panicked",
      "그건 다른 사람이 맡긴 개인 보관품이에요. 법원의 허가 없이는 꺼낼 수 없어요!",
    ),
  ],
};

/** 2일차: 도시락 — 증거 획득 */
export const DAY2_LUNCHBOX_HOTSPOT: Hotspot = {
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
    line(
      "c2-lu-d2a",
      "이제 법원의 허가가 났어. 은색 도시락… 차가운 디저트 냄새가 나.",
      "princess",
      "공주님",
      "princess-confident",
    ),
    L(
      "c2-lu-d2b",
      "mongsil",
      "몽실",
      "raccoon-panicked",
      "그, 그 도시락은 누가 맡겼는지 저도 얼굴은 못 봤어요. 밤에 열쇠를 빌려 간 사람 짐인 것 같아요…",
    ),
    narr("c2-lu-d2c", "『은색 디저트 도시락』을 획득했다."),
  ],
  alreadyLines: [line("c2-lu-a", "은색 도시락. 디저트 작업실 냄새가 나.")],
};

/** 1일차: 포장 견본 — 대사만 */
export const DAY1_PACK_HOTSPOT: Hotspot = {
  id: "c3-pack",
  label: "작업대 포장 견본",
  x: 19,
  y: 64,
  w: 28,
  h: 26,
  z: 2,
  kind: "examine",
  lines: [
    line("c3-pa-d1a", "작업대에 삼각형 포장 견본이 있네."),
    L(
      "c3-pa-d1b",
      "pengpeng",
      "펭펭",
      "penguin-sweating",
      "그건 제 작업실 개인 물품이에요. 법원 허가가 있으면 모를까, 지금은 드릴 수 없어요.",
    ),
  ],
};

/** 2일차: 포장 견본 — 증거 획득 */
export const DAY2_PACK_HOTSPOT: Hotspot = {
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
    L(
      "c3-pa-d2a",
      "pengpeng",
      "펭펭",
      "penguin-sweating",
      "법원이 허가했다니 할 수 없죠. 가져가세요.",
    ),
    line(
      "c3-pa-d2b",
      "삼각형 포장 견본이다. 아까 찾은 황금 포장지랑 비교해 봐야겠어!",
      "princess",
      "공주님",
      "princess-confident",
    ),
    narr("c3-pa-d2c", "『삼각형 포장 견본』을 획득했다."),
  ],
  alreadyLines: [line("c3-pa-a", "삼각 포장 견본. 칼선 비교가 중요해.")],
};

/** 2차 조사 빈 곳 관찰 — 실제 배경/클로즈업에 보이는 것만 */
export const DAY2_EMPTY_OBSERVATIONS: Record<string, string[]> = {
  "backyard:room": [
    "돌바닥에 눈이 얇게 쌓여 있고, 수레바퀴 자국이 선명해.",
    "왼쪽 처마 아래 등불이 따뜻하게 빛나고 있어.",
    "가운데 문 위로 고드름이 잔뜩 매달려 있네. 얼음 창고 쪽인가?",
    "왼쪽 문 옆에는 나무 상자가 쌓여 있어. 수상한 건 바구니 쪽인 듯.",
  ],
  "backyard:backyard": [
    "거친 나무결 위에 뭔가 올려뒀던 자국이 남아 있어.",
    "수레 가장자리에 나무 국자가 걸쳐져 있네.",
    "뒤로 눈이 쌓인 돌담과 화분이 흐릿하게 보여.",
    "여긴 이미 살펴본 자리야. 딸기 무늬 분홍 덮개 쪽을 다시 볼까?",
  ],
};

export const DAY2_EXAMINE_HINTS: Record<string, string> = {
  "backyard:room": "왼쪽 바구니랑 오른쪽 납품 수레를 꼭 확인해 봐!",
  "backyard:backyard": "딸기 무늬 분홍 덮개를 자세히 살펴보자.",
};

/** 휴정 대사 — r3-c-ok1/ok2 뒤에 이어짐 (r3-c-ok3 대체) */
export const RECESS_LINES: DialogueLine[] = [
  courtL(
    "rec-1",
    "fox",
    "여울 검사",
    "fox-prosecutor",
    "나비의 혐의는 해제하겠소. …하지만 라이언이 무죄라는 뜻은 아니오.",
  ),
  courtL(
    "rec-2",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "그렇다면 찜기가 어디로 옮겨졌는지가 중요하겠군.",
  ),
  courtL(
    "rec-3",
    "narrator",
    "",
    undefined,
    "그때 법정 문이 벌컥 열리고, 경비대장 올빼가 뛰어 들어왔다.",
  ),
  courtL(
    "rec-4",
    "owl",
    "올빼",
    "owl-serious",
    "판사님, 긴급 보고입니다! 제 야간 순찰 코스에서 벗어나 있던 왕궁 뒷마당을 조금 전 확인했습니다. 납품 수레 위에서 황금빛 가루가 나왔습니다.",
  ),
  courtL(
    "rec-5",
    "owl",
    "올빼",
    "owl-serious",
    "그 수레에는 대주방을 뜻하는 국자 문양이 새겨져 있습니다. 오늘 아침 조사는 실내로 한정되어 있어, 뒷마당은 아직 아무도 조사하지 않았습니다.",
  ),
  courtL(
    "rec-6",
    "fox",
    "여울 검사",
    "fox-smug",
    "들었소? 대주방 수레! 만두를 옮긴 것도 결국 주방장 라이언이오. 판사님, 지금 유죄를 선고해 주시오!",
  ),
  courtL(
    "rec-7",
    "lion",
    "라이언",
    "lion-shocked",
    "그 수레는 뒷마당에 둔 공용 수레예요! 창고랑 디저트 작업실 사람도 쓸 수 있다고요!",
  ),
  courtL(
    "rec-8",
    "princess",
    "공주님",
    "princess-pointing",
    "이의 있음! 수레가 대주방 것이라는 사실만으로 라이언이 끌었다고 할 수는 없어요.",
  ),
  courtL(
    "rec-9",
    "fox",
    "여울 검사",
    "fox-smug",
    "그럼 밤새 누가 그 수레를 썼는지 변호인이 증명해 보시오!",
  ),
  courtL(
    "rec-10",
    "princess",
    "공주님",
    "princess-confident",
    "뒷마당을 조사할 시간을 주세요. 그 수레를 실제로 쓴 사람의 흔적을 가져오겠습니다.",
  ),
  courtL(
    "rec-11",
    "judge",
    "거북이 판사",
    "turtle-gavel",
    "아직 확인하지 않은 장소가 사건의 열쇠로군. 지금 판결을 내릴 수는 없소. 본 재판은 휴정한다!",
  ),
  courtL(
    "rec-12",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "올빼 대장은 뒷마당을 보존하시오. 변호인에게 뒷마당 조사와 기존 현장 재조사를 허가한다. 오늘 아침 개인 보관품과 내부 기록이라며 확인하지 못한 물건도 이제 확인할 수 있소. 내일 오전 9시, 다시 개정한다.",
  ),
];

/** 2차 조사 도입 (구치소) */
export const INVESTIGATION2_INTRO: DialogueLine[] = [
  L(
    "inv2-1",
    "lion",
    "라이언",
    "lion-shocked",
    "공주님, 그 수레는 정말 공용이에요. 뒷마당을 확인해 주세요!",
    "detention",
  ),
  L(
    "inv2-2",
    "princess",
    "공주님",
    "princess-confident",
    "응, 내일 아침까지 누가 썼는지 꼭 알아낼게.",
    "detention",
  ),
];

/** 2차 조사 → 2일차 법정 출발 */
export const DEPART_LINES_DAY2: DialogueLine[] = [
  L(
    "dep2-1",
    "princess",
    "공주님",
    "princess-pointing",
    "뒷마당의 덮개와 시안… 그리고 열쇠 장부까지. 이제 법정에서 끝을 내자!",
  ),
  L(
    "dep2-2",
    "lion",
    "라이언",
    "lion-proud",
    "공주님…! 내일도 꼭 이겨 주세요!",
  ),
];

/** 2일차 개정 오프닝 */
export const DAY2_COURT_OPENING: DialogueLine[] = [
  courtL(
    "d2-open-1",
    "judge",
    "거북이 판사",
    "turtle-gavel",
    "2027년 1월 2일 오전 9시. ‘사라진 황금 만두 사건’ 2일차 심리를 개정한다!",
  ),
  courtL(
    "d2-open-2",
    "fox",
    "여울 검사",
    "fox-smug",
    "변호인이 뒷마당을 조사했다지. 대주방 수레의 진실을… 어서 밝히시오.",
  ),
  courtL(
    "d2-open-3",
    "princess",
    "공주님",
    "princess-lawyer",
    "물론이죠. 먼저 그 수레를 본 사람을 부르겠어요.",
  ),
  courtL(
    "d2-open-4",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "2일차 첫 증인, 다람쥐 쪼꼬.",
  ),
];

/** 라운드 6 — 쪼꼬 */
export const ROUND_6_CHOCO: CourtRoundDef = {
  round: 6,
  witnessName: "쪼꼬",
  witnessPortrait: "squirrel-choco",
  witnessSpeaker: "choco",
  title: "2일차 · 4R · 쪼꼬",
  hint: "대주방 수레만의 일이 아닐 수도… 뒷마당 수레에 덮여 있던 천을 떠올려 봐!",
  introLines: [
    courtL(
      "r6-i1",
      "choco",
      "쪼꼬",
      "squirrel-happy",
      "네! 제가 새벽에 본 것을 말씀드릴게요!",
    ),
  ],
  statements: [
    {
      id: "r6-s1",
      text: "새해 새벽, 올빼 대장이 복도를 지나간 직후에 연회장 창밖을 봤어요.",
      press: {
        lines: [
          courtL("r6-p1a", "princess", "공주님", "princess-thinking", "시간은요?"),
          courtL(
            "r6-p1b",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "올빼 대장 시계가 느렸으니까… 새벽 한 시가 조금 지났을 때쯤이에요!",
          ),
        ],
      },
    },
    {
      id: "r6-s2",
      text: "누군가 대주방 납품 수레를 끌고 얼음 창고 쪽으로 갔어요.",
      press: {
        lines: [
          courtL("r6-p2a", "princess", "공주님", "princess-thinking", "얼굴은 보였나요?"),
          courtL(
            "r6-p2b",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "아니요, 어두워서 얼굴은 전혀 못 봤어요.",
          ),
        ],
      },
    },
    {
      id: "r6-s3",
      text: "수레 위에는 천이 덮여 있어서 무엇이 실렸는지는 못 봤어요.",
      press: {
        lines: [
          courtL("r6-p3a", "princess", "공주님", "princess-thinking", "천의 색은요?"),
          courtL(
            "r6-p3b",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "밝게 보였어요. 정확히 무슨 색인지는 모르겠어요.",
          ),
        ],
      },
    },
    {
      id: "r6-s4",
      text: "대주방 수레였으니, 수레를 끈 사람도 대주방 직원일 거예요.",
      press: {
        lines: [
          courtL(
            "r6-p4a",
            "princess",
            "공주님",
            "princess-thinking",
            "그렇게 생각한 근거가 있나요?",
          ),
          courtL(
            "r6-p4b",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "수레에 대주방 국자 문양이 있으니까요. 다른 작업실 사람은 안 썼을 거예요.",
          ),
        ],
        unlockId: "r6-s4b",
      },
      // 모바일에서 덜 헤매도록 r6-s4에도 같은 정답 허용
      presentHits: [
        {
          evidenceId: "pink-cover",
          successLines: [
            courtL(
              "r6-hit1",
              "princess",
              "공주님",
              "princess-pointing",
              "이의 있음! 그 수레에는 딸기 무늬 덮개가 남아 있었어요. 대주방 수레라고 해서 대주방 직원만 쓴 건 아니에요!",
            ),
            courtL(
              "r6-hit2",
              "choco",
              "쪼꼬",
              "squirrel-surprised",
              "어…? 자세히 보니… 이건 디저트 작업실에서 쓰던 천이잖아요! 전 그걸 몰랐어요…!",
            ),
            courtL(
              "r6-hit3",
              "fox",
              "여울 검사",
              "fox-smug",
              "덮개가 실려 있었다고 해서 그 사람이 범인이라고 단정할 순 없소.",
            ),
            courtL(
              "r6-hit4",
              "princess",
              "공주님",
              "princess-confident",
              "맞아요. 그래서 누가 얼음 창고 열쇠를 빌렸는지 확인해야겠어요.",
            ),
            courtL(
              "r6-hit5",
              "judge",
              "거북이 판사",
              "turtle-judge",
              "다음 증인, 창고지기 몽실을 부르겠소.",
            ),
          ],
          onSuccess: { kind: "next-round" },
        },
      ],
    },
    {
      id: "r6-s4b",
      text: "대주방 수레니까, 다른 작업실 사람이 썼을 리는 없어요.",
      hidden: true,
      press: {
        lines: [
          courtL(
            "r6-p4b2",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "국자 문양이 있으면 대주방 전용이니까요!",
          ),
        ],
      },
      presentHits: [
        {
          evidenceId: "pink-cover",
          successLines: [
            courtL(
              "r6-hit1b",
              "princess",
              "공주님",
              "princess-pointing",
              "이의 있음! 그 수레에는 딸기 무늬 덮개가 남아 있었어요. 대주방 수레라고 해서 대주방 직원만 쓴 건 아니에요!",
            ),
            courtL(
              "r6-hit2b",
              "choco",
              "쪼꼬",
              "squirrel-surprised",
              "어…? 자세히 보니… 이건 디저트 작업실에서 쓰던 천이잖아요! 전 그걸 몰랐어요…!",
            ),
            courtL(
              "r6-hit3b",
              "fox",
              "여울 검사",
              "fox-smug",
              "덮개가 실려 있었다고 해서 그 사람이 범인이라고 단정할 순 없소.",
            ),
            courtL(
              "r6-hit4b",
              "princess",
              "공주님",
              "princess-confident",
              "맞아요. 그래서 누가 얼음 창고 열쇠를 빌렸는지 확인해야겠어요.",
            ),
            courtL(
              "r6-hit5b",
              "judge",
              "거북이 판사",
              "turtle-judge",
              "다음 증인, 창고지기 몽실을 부르겠소.",
            ),
          ],
          onSuccess: { kind: "next-round" },
        },
      ],
    },
  ],
};

/** dessert-draft 제시 성공 대사 (R5) */
export const DESSERT_DRAFT_SUCCESS: DialogueLine[] = [
  courtL(
    "r5-dd-1",
    "princess",
    "공주님",
    "princess-pointing",
    "이의 있음! 뒷마당에서 찾은 이 차림표 시안에는 딸기 경단이 첫 접시로 그려져 있어요. 황금 만두는 지워져 있고요!",
  ),
  courtL(
    "r5-dd-2",
    "princess",
    "공주님",
    "princess-confident",
    "모서리의 파란 눈송이 스티커도 당신의 디저트 재료에만 붙어 있던 표식이에요.",
  ),
  courtL(
    "r5-dd-3",
    "pengpeng",
    "펭펭",
    "penguin-sweating",
    "그, 그건 그냥 낙서예요! 첫 접시를 원했다고 해서… 아니, 원한 적 없어요!",
  ),
  courtL(
    "r5-dd-4",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "첫 접시를 바꾸고 싶어 한 흔적이로군. 변호인, 계속하시오.",
  ),
];

export const R5B_S6_STATEMENT = {
  id: "r5b-s6",
  text: "저는 새해 첫 접시가 뭔지 관심 없어요. 제 딸기 경단은 그냥 후식일 뿐이에요.",
  press: {
    lines: [
      courtL("r5b-p6a", "princess", "공주님", "princess-thinking", "정말 관심이 없었나요?"),
      courtL(
        "r5b-p6b",
        "pengpeng",
        "펭펭",
        "penguin-pengpeng",
        "네, 전혀요! 첫 접시라니… 생각도 안 해 봤어요.",
      ),
    ],
  },
  presentHits: [
    {
      evidenceId: "dessert-draft" as const,
      successLines: DESSERT_DRAFT_SUCCESS,
      onSuccess: { kind: "advance-stage" as const, stage: 2 },
    },
  ],
};

/** 2차 조사 NPC — 1일차 거짓/거절 대사 대신 완전 교체 */
export const NPCS_DAY2: Partial<Record<NpcId, NpcDef>> = {
  choco: {
    id: "choco",
    name: "쪼꼬",
    defaultPortrait: "squirrel-choco",
    topics: [
      {
        id: "backyard-about",
        label: "뒷마당에 대해",
        lines: [
          L(
            "cho2-1",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "여긴 대주방 옆문이랑 얼음 창고, 디저트 작업실이 만나는 곳이에요.",
          ),
          L(
            "cho2-2",
            "choco",
            "쪼꼬",
            "squirrel-happy",
            "이 납품 수레는 대주방에서 만든 거라 국자 문양이 있어요. 대주방 직원만 쓰는 걸로 알아요!",
          ),
        ],
      },
      {
        id: "backyard-night",
        label: "어젯밤에 대해",
        lines: [
          L(
            "cho2-n1",
            "choco",
            "쪼꼬",
            "squirrel-surprised",
            "실은 새벽 1시쯤 연회장 등불을 끄다가 창문으로 뒷마당을 봤어요. 올빼 대장이 복도를 지나간 직후였어요.",
          ),
          L(
            "cho2-n2",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "누가 이 수레를 끌고 얼음 창고 쪽으로 갔어요. 어두워서 얼굴은 못 봤어요.",
          ),
        ],
      },
      {
        id: "cover",
        label: "수레 덮개에 대해",
        requiresEvidence: "pink-cover",
        lines: [
          L(
            "cho2-c1",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "그 천이요? 전 무늬까지는 잘 안 봤어요. 수레에 덮개 하나 있던 정도만요.",
          ),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "pink-cover",
        lines: [
          L(
            "cho2-pc",
            "choco",
            "쪼꼬",
            "squirrel-choco",
            "딸기 무늬…? 음, 어디서 본 것 같기도 하고. 전 자세히 본 적이 없어서 잘 모르겠어요.",
          ),
        ],
      },
      {
        evidenceId: "steamer",
        lines: [
          L(
            "cho2-ps",
            "choco",
            "쪼꼬",
            "squirrel-surprised",
            "이 찜기… 수레에 딱 올라갈 크기네요! 덮개 안쪽 대나무 부스러기도 이거랑 같은 것 같아요.",
          ),
        ],
      },
      {
        evidenceId: "dessert-draft",
        lines: [
          L(
            "cho2-pd",
            "choco",
            "쪼꼬",
            "squirrel-surprised",
            "이런 차림표는 제가 만든 적 없어요! 제가 만든 정식 차림표는 황금 만두 떡국이 첫 접시예요.",
          ),
        ],
      },
      {
        evidenceId: "ribbon",
        lines: [
          L(
            "cho2-pr",
            "choco",
            "쪼꼬",
            "squirrel-happy",
            "빨간 봉인 리본! 제가 연회 장식용으로 준비한 리본이에요.",
          ),
        ],
      },
    ],
    presentMiss: [
      L(
        "cho2-miss",
        "choco",
        "쪼꼬",
        "squirrel-choco",
        "음… 뒷마당에서 본 것과는 잘 모르겠어요!",
      ),
    ],
  },

  mongsil: {
    id: "mongsil",
    name: "몽실",
    defaultPortrait: "raccoon-mongsil",
    topics: [
      {
        id: "warehouse",
        label: "창고에 대해",
        lines: [
          L(
            "mon2-1",
            "mongsil",
            "몽실",
            "raccoon-mongsil",
            "여기는 얼음 식재료 창고예요. 열쇠는 제가 관리하죠.",
          ),
        ],
      },
      {
        id: "court-permit",
        label: "법원의 조사 허가",
        lines: [
          L(
            "mon2-p1",
            "mongsil",
            "몽실",
            "raccoon-relieved",
            "판사님이 허가하셨으니 이제는 숨길 수 없겠네요… 찜기를 보여 주시면 장부를 꺼낼게요.",
          ),
        ],
      },
      {
        id: "ledger",
        label: "열쇠 장부",
        lines: [
          L(
            "mon2-l1",
            "mongsil",
            "몽실",
            "raccoon-mongsil",
            "장부는… 성에 낀 찜기를 보여 주시면 꺼내 드릴게요.",
          ),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "steamer",
        grantEvidence: "key-ledger",
        lines: [
          L(
            "mon-p1",
            "mongsil",
            "몽실",
            "raccoon-panicked",
            "이, 이 성에 낀 찜기…?! 창고에서만 저렇게 성에가…!",
          ),
          L(
            "mon-p2",
            "mongsil",
            "몽실",
            "raccoon-panicked",
            "알겠어요! 열쇠 대출 장부를 보여드릴게요… 이름칸은 비어 있지만요.",
          ),
          L("mon-p3", "narrator", undefined, undefined, "『창고 열쇠 대출 장부』를 획득했다!"),
        ],
      },
    ],
    presentMiss: [
      L(
        "mon2-miss",
        "mongsil",
        "몽실",
        "raccoon-mongsil",
        "그게 창고랑 무슨 상관인지… 잘 모르겠네요.",
      ),
    ],
  },

  pengpeng: {
    id: "pengpeng",
    name: "펭펭",
    defaultPortrait: "penguin-pengpeng",
    topics: [
      {
        id: "dessert",
        label: "디저트 작업",
        lines: [
          L(
            "peng2-1",
            "pengpeng",
            "펭펭",
            "penguin-pengpeng",
            "여긴 디저트 작업실이에요. 신년 케이크랑… 특수 포장도 여기서 해요.",
          ),
        ],
      },
      {
        id: "backyard",
        label: "뒷마당",
        lines: [
          L(
            "peng2-b1",
            "pengpeng",
            "펭펭",
            "penguin-sweating",
            "뒷마당이요? 디저트 셰프는 바쁘다니까요. 저는 작업실에만 있었어요.",
          ),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "pink-cover",
        lines: [
          L(
            "peng2-pc",
            "pengpeng",
            "펭펭",
            "penguin-sweating",
            "아, 그거요? 디저트 작업실에서 쓰는 공용 천인데요. 누가 가져갔겠죠. …네, 공용이에요.",
          ),
        ],
      },
      {
        evidenceId: "dessert-draft",
        lines: [
          L(
            "peng2-dd",
            "pengpeng",
            "펭펭",
            "penguin-sweating",
            "차림표 시안이요? 전 장식 담당이 아니라서… 잘 모르겠네요.",
          ),
        ],
      },
    ],
    presentMiss: [
      L(
        "peng2-miss",
        "pengpeng",
        "펭펭",
        "penguin-sweating",
        "으으, 갑자기 들이미시면 당황해요…",
      ),
    ],
  },

  tori: {
    id: "tori",
    name: "토리",
    defaultPortrait: "bunny-tori",
    topics: [
      {
        id: "apology",
        label: "아침에 대해",
        lines: [
          L(
            "tori2-1",
            "tori",
            "토리",
            "bunny-flustered",
            "공주님… 아침에 김이 난다고 착각해서 죄송해요. 성에가 낀 김이었을지도…",
          ),
        ],
      },
      {
        id: "scene",
        label: "현장에 대해",
        lines: [
          L(
            "tori2-2",
            "tori",
            "토리",
            "bunny-tori",
            "주방은 그대로예요. 더 필요한 단서가 있으면 말씀해 주세요!",
          ),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L(
        "tori2-miss",
        "tori",
        "토리",
        "bunny-flustered",
        "으앙, 그게 뭔지 잘 모르겠어요… 견습이라서요!",
      ),
    ],
  },

  nabi: {
    id: "nabi",
    name: "나비",
    defaultPortrait: "cat-nabi",
    topics: [
      {
        id: "apology",
        label: "거짓말에 대해",
        lines: [
          L(
            "nabi2-1",
            "nabi",
            "나비",
            "cat-confessing",
            "거짓말해서… 정말 죄송해요. 몰래 맛보려다 놀란 것뿐이에요.",
          ),
          L(
            "nabi2-2",
            "nabi",
            "나비",
            "cat-nabi",
            "새벽 2시에 창고 앞을 지날 때… 뒷마당 안쪽은 못 봤어요.",
          ),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("nabi2-miss", "nabi", "나비", "cat-nervous", "냐앙…! 그걸 왜 저한테…"),
    ],
  },

  owl: {
    id: "owl",
    name: "올빼",
    defaultPortrait: "owl-captain",
    topics: [
      {
        id: "backyard-secure",
        label: "뒷마당 보존",
        lines: [
          L(
            "owl2-1",
            "owl",
            "올빼",
            "owl-serious",
            "뒷마당은 판사님 지시대로 보존해 두었소. 수레도 그대로요.",
          ),
        ],
      },
      {
        id: "patrol",
        label: "야간 순찰",
        lines: [
          L(
            "owl2-2",
            "owl",
            "올빼",
            "owl-captain",
            "순찰 코스에는 뒷마당이 없었소. 그래서… 놓쳤던 거요.",
          ),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "pink-cover",
        lines: [
          L(
            "owl2-pc",
            "owl",
            "올빼",
            "owl-sweating",
            "대주방 수레만 보고 단정한 건 제 실수였소. 덮개까지 볼 걸…",
          ),
        ],
      },
      {
        evidenceId: "patrol-log",
        updateEvidence: "patrol-log",
        setFlag: "owlClockTestimony",
        lines: [
          L("owl-p1", "owl", "올빼", "owl-sweating", "일지를… 제시한다고? 흠."),
          L(
            "owl-p2",
            "owl",
            "올빼",
            "owl-serious",
            "당연히 초소 벽시계를 보고 시각을 적소. 항상 그래왔소.",
          ),
          L(
            "owl-p3",
            "narrator",
            undefined,
            undefined,
            "올빼 대장의 증언을 확보했다! 법정 기록이 갱신되었다.",
          ),
        ],
      },
    ],
    presentMiss: [
      L("owl2-miss", "owl", "올빼", "owl-captain", "그것이 경비와 무슨 관련이오?"),
    ],
  },

  lion: {
    id: "lion",
    name: "라이언",
    defaultPortrait: "lion-chef",
    topics: [
      {
        id: "courage",
        label: "용기에 대해",
        lines: [
          L(
            "lion2-1",
            "lion",
            "라이언",
            "lion-proud",
            "공주님… 뒷마당까지 가 주셔서 감사해요. 전 믿어요!",
          ),
        ],
      },
      {
        id: "hint",
        label: "힌트 보기",
        lines: [
          L(
            "lion2-hint",
            "lion",
            "라이언",
            "lion-thinking",
            "아직 못 찾은 단서가 있는 장소를 떠올려 볼게요…",
          ),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L(
        "lion2-miss",
        "lion",
        "라이언",
        "lion-shocked",
        "그게… 제 무죄를 증명하는 건가요? 잘 모르겠어요, 공주님…",
      ),
    ],
  },
};

/** QA용 휴정 직후 법정 상태용 — 나비 고백 + 휴정 대사 */
export function recessDialogueBundle(): DialogueLine[] {
  return [
    courtL(
      "r3-c-ok1",
      "nabi",
      "나비",
      "cat-confessing",
      "사실… 몰래 떡국을 맛보려 했는데, 이미 분홍색이라 놀라 도망쳤어요…",
    ),
    courtL(
      "r3-c-ok2",
      "nabi",
      "나비",
      "cat-confessing",
      "화덕 위는… 비어 있었어요. 찜기는 없었어요. 죄송해요…!",
    ),
    ...RECESS_LINES,
  ];
}
