import type { DialogueLine, NpcDef, NpcId } from "./types";

const L = (
  id: string,
  speaker: DialogueLine["speaker"],
  label: string | undefined,
  portrait: DialogueLine["portrait"],
  text: string,
): DialogueLine => ({
  id,
  speaker,
  speakerLabel: label,
  portrait,
  text,
});

export const NPCS: Record<NpcId, NpcDef> = {
  lion: {
    id: "lion",
    name: "라이언",
    defaultPortrait: "lion-chef",
    topics: [
      {
        id: "case",
        label: "사건에 대해",
        lines: [
          L("lion-case-1", "lion", "라이언", "lion-crying", "공주님, 전 정말 억울해요… 황금 만두는 제가 안 훔쳤어요!"),
          L("lion-case-2", "lion", "라이언", "lion-chef", "간밤에 찜기를 창고에 넣었다가… 아침에 앞치마랑 포장지가 그 안에 있었다고…"),
        ],
      },
      {
        id: "hint",
        label: "힌트 보기",
        lines: [
          // 실제 대사는 엔진에서 남은 단서에 맞게 채워요
          L("lion-hint", "lion", "라이언", "lion-thinking", "아직 못 찾은 단서가 있는 장소를 떠올려 볼게요…"),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("lion-miss", "lion", "라이언", "lion-shocked", "그게… 제 무죄를 증명하는 건가요? 잘 모르겠어요, 공주님…"),
    ],
  },

  tori: {
    id: "tori",
    name: "토리",
    defaultPortrait: "bunny-tori",
    topics: [
      {
        id: "scene",
        label: "현장에 대해",
        lines: [
          L("tori-1", "tori", "토리", "bunny-flustered", "여기가… 사건 현장이에요. 분홍 떡국 솥이랑 깨진 병이 그대로예요."),
          L("tori-2", "tori", "토리", "bunny-tori", "찜기는 바닥에 버려져 있었어요. 자세히 보시려면 바닥을 확대해 보세요!"),
        ],
      },
      {
        id: "night",
        label: "간밤에 대해",
        lines: [
          L("tori-n1", "tori", "토리", "bunny-excited", "저는 일찍 퇴근해서… 밤에 누가 왔는진 몰라요. 미안해요!"),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("tori-miss", "tori", "토리", "bunny-flustered", "으앙, 그게 뭔지 잘 모르겠어요… 견습이라서요!"),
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
          L("mon-1", "mongsil", "몽실", "raccoon-mongsil", "여기는 얼음 식재료 창고예요. 열쇠는 제가 관리하죠."),
          L("mon-2", "mongsil", "몽실", "raccoon-relieved", "어젯밤엔… 별로 특별한 일은 없었어요. 네, 없었다고요."),
        ],
      },
      {
        id: "ledger",
        label: "열쇠 장부",
        lines: [
          L("mon-l1", "mongsil", "몽실", "raccoon-panicked", "장부요?! 그, 그건… 보여드릴 수 없어요! 규정상!"),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "steamer",
        grantEvidence: "key-ledger",
        setFlag: undefined,
        lines: [
          L("mon-p1", "mongsil", "몽실", "raccoon-panicked", "이, 이 성에 낀 찜기…?! 창고에서만 저렇게 성에가…!"),
          L("mon-p2", "mongsil", "몽실", "raccoon-panicked", "알겠어요! 열쇠 대출 장부를 보여드릴게요… 이름칸은 비어 있지만요."),
          L("mon-p3", "narrator", undefined, undefined, "『창고 열쇠 대출 장부』를 획득했다!"),
        ],
      },
    ],
    presentMiss: [
      L("mon-miss", "mongsil", "몽실", "raccoon-mongsil", "그게 창고랑 무슨 상관인지… 잘 모르겠네요."),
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
          L("peng-1", "pengpeng", "펭펭", "penguin-pengpeng", "여긴 디저트 작업실이에요. 신년 케이크랑… 특수 포장도 여기서 해요."),
          L("peng-2", "pengpeng", "펭펭", "penguin-sweating", "냉동고엔 딸기잼이 있어요. 스티커 붙은 병들… 맞아요."),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("peng-miss", "pengpeng", "펭펭", "penguin-sweating", "으으, 갑자기 들이미시면 당황해요…"),
    ],
  },

  choco: {
    id: "choco",
    name: "쪼꼬",
    defaultPortrait: "squirrel-choco",
    topics: [
      {
        id: "party",
        label: "연회 준비",
        lines: [
          L("cho-1", "choco", "쪼꼬", "squirrel-choco", "신년 연회 장식은 제가 맡았어요! 리본이랑 차림표도요."),
          L("cho-2", "choco", "쪼꼬", "squirrel-happy", "황금 만두 떡국이 첫 접시예요. 차림표에 적어 뒀죠!"),
        ],
      },
      {
        id: "ribbon-missing",
        label: "여분 리본",
        requiresFlag: "chocoRibbonTopic",
        lines: [
          L("cho-r1", "choco", "쪼꼬", "squirrel-surprised", "어?! 리본 상자요? 여분 빨간 봉인 리본이 원래 3개였어요!"),
          L("cho-r2", "choco", "쪼꼬", "squirrel-surprised", "그런데 하나… 없어졌어요. 실패작 2개만 남고 빈 칸이 하나!"),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("cho-miss", "choco", "쪼꼬", "squirrel-choco", "장식이랑은 관련 없어 보이는데…?"),
    ],
  },

  nabi: {
    id: "nabi",
    name: "나비",
    defaultPortrait: "cat-nabi",
    topics: [
      {
        id: "alibi",
        label: "어제 밤에 대해",
        lines: [
          L("nabi-1", "nabi", "나비", "cat-nervous", "저, 저는 연회장 장식만… 주방엔 안 갔어요. 정말이에요."),
          L("nabi-2", "nabi", "나비", "cat-nabi", "국자는… 주방에 두고 온 것 같아요. 그게 왜요?"),
        ],
      },
    ],
    presents: [],
    presentMiss: [
      L("nabi-miss", "nabi", "나비", "cat-nervous", "냐앙…! 그걸 왜 저한테…"),
    ],
  },

  owl: {
    id: "owl",
    name: "올빼",
    defaultPortrait: "owl-captain",
    topics: [
      {
        id: "patrol",
        label: "야간 순찰",
        lines: [
          L("owl-1", "owl", "올빼", "owl-serious", "왕궁 경비는 철저하오. 야간 순찰 일지도 빠짐없이 적었소."),
          L("owl-2", "owl", "올빼", "owl-captain", "00:50 주방 순찰 — 이상 무. 그게 전부요."),
        ],
      },
    ],
    presents: [
      {
        evidenceId: "patrol-log",
        updateEvidence: "patrol-log",
        setFlag: "owlClockTestimony",
        lines: [
          L("owl-p1", "owl", "올빼", "owl-sweating", "일지를… 제시한다고? 흠."),
          L("owl-p2", "owl", "올빼", "owl-serious", "당연히 초소 벽시계를 보고 시각을 적소. 항상 그래왔소."),
          L("owl-p3", "narrator", undefined, undefined, "올빼 대장의 증언을 확보했다! 법정 기록이 갱신되었다."),
        ],
      },
    ],
    presentMiss: [
      L("owl-miss", "owl", "올빼", "owl-captain", "그것이 경비와 무슨 관련이오?"),
    ],
  },
};

export const KITCHEN_INTRO: DialogueLine[] = [
  L("intro-1", "tori", "토리", "bunny-excited", "공주님! 변호사님! 여기가… 사건 현장, 왕국 대주방이에요!"),
  L(
    "intro-2",
    "tori",
    "토리",
    "bunny-flustered",
    "분홍으로 물든 떡국 솥, 깨진 병, 성에 낀 찜기… 그대로 두어 뒀어요. 조사해 주세요!",
  ),
  L(
    "intro-3",
    "princess",
    "공주님",
    "princess-lawyer",
    "좋아. 조사하기·대화하기·제시하기·이동하기로 단서를 모으자. 라이언을 꼭 풀어줄 거야!",
  ),
];

export const DEPART_LINES: DialogueLine[] = [
  L("dep-1", "princess", "공주님", "princess-pointing", "이 정도면… 충분해! 법정에서 진실을 밝히자!"),
  L("dep-2", "lion", "라이언", "lion-proud", "공주님…! 믿어요! 꼭 이겨 주세요!"),
];
