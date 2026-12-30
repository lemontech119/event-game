import {
  RECESS_LINES,
  ROUND_6_CHOCO,
  R5B_S6_STATEMENT,
} from "./day2";
import type {
  CourtChoiceDef,
  CourtRoundDef,
  DialogueLine,
  PortraitKey,
  SpeakerId,
} from "./types";

function L(
  id: string,
  speaker: SpeakerId,
  label: string,
  portrait: PortraitKey | undefined,
  text: string,
): DialogueLine {
  return {
    id,
    speaker,
    speakerLabel: label || undefined,
    portrait,
    text,
    background: "courtroom",
  };
}

export const COURT_OPENING: DialogueLine[] = [
  L("open-1", "judge", "거북이 판사", "turtle-gavel", "떡국 국자로… 탕! 탕! 탕! 개정한다!"),
  L(
    "open-2",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "오늘은 ‘사라진 황금 만두 사건’을 심리한다. 검사, 기소 요지를 말씀하시오.",
  ),
  L(
    "open-3",
    "fox",
    "여울 검사",
    "fox-smug",
    "잠긴 대주방, 찜기 속 라이언 앞치마, 분홍 떡국… 범인은 명백히 주방장 라이언입니다!",
  ),
  L(
    "open-4",
    "lion",
    "라이언",
    "lion-crying",
    "억울해요! 저는 떡국을 망치고 싶지 않았어요! 제발… 공주님!",
  ),
  L(
    "open-5",
    "princess",
    "공주님",
    "princess-pointing",
    "제가 라이언의 무죄를 증명하겠습니다. 이의 있… 아니, 지금부터 제대로 밝혀 보이겠어요!",
  ),
  L(
    "open-6",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "그럼 첫 증인, 주방 보조 토리를 부르겠소.",
  ),
];

export const COURT_ROUNDS: CourtRoundDef[] = [
  {
    round: 1,
    witnessName: "토리",
    witnessPortrait: "bunny-tori",
    witnessSpeaker: "tori",
    title: "1일차 · 라운드 1 · 토끼 토리",
    hint: "찜기에서 ‘김’이 났다는 증언… 성에 낀 찜기를 떠올려 봐!",
    introLines: [
      L("r1-i1", "judge", "거북이 판사", "turtle-judge", "증인, 이름을 밝히시오."),
      L("r1-i2", "tori", "토리", "bunny-excited", "네! 주방 보조 토리예요! 그날 아침을 말씀드릴게요!"),
    ],
    statements: [
      {
        id: "r1-s1",
        text: "저는 주방 보조 토리예요. 아침 7시 정각에 옆문으로 주방에 들어갔어요.",
        press: {
          lines: [
            L("r1-p1a", "princess", "공주님", "princess-thinking", "왜 옆문으로 들어갔죠?"),
            L(
              "r1-p1b",
              "tori",
              "토리",
              "bunny-tori",
              "정문은 빗장이 걸려 있어서요. 옆문은 평소에도 열려 있어요!",
            ),
          ],
        },
      },
      {
        id: "r1-s2",
        text: "정문은 안에서 빗장이 걸려 잠겨 있었어요.",
        press: {
          lines: [
            L("r1-p2a", "princess", "공주님", "princess-thinking", "안에서 잠겼다는 뜻인가요?"),
            L(
              "r1-p2b",
              "tori",
              "토리",
              "bunny-tori",
              "네! 그래서 옆문으로 들어갔어요. 그건 확실해요.",
            ),
          ],
        },
      },
      {
        id: "r1-s3",
        text: "화덕 위 대나무 찜기 뚜껑을 열었더니 김이 모락모락 났어요.",
        press: {
          lines: [
            L("r1-p3a", "princess", "공주님", "princess-lawyer", "잠깐! 김이 났다고요?"),
            L(
              "r1-p3b",
              "tori",
              "토리",
              "bunny-flustered",
              "네! 김이 확 올라와서 앞치마가 잘 안 보일 정도였어요.",
            ),
          ],
          unlockId: "r1-s3b",
        },
        presentHits: [
          {
            evidenceId: "steamer",
            successLines: [
              L(
                "r1-hit1",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 이 찜기는 성에가 잔뜩 끼어 있었어요. 뜨거운 김이 날 리가 없죠!",
              ),
              L(
                "r1-hit2",
                "tori",
                "토리",
                "bunny-flustered",
                "어…? 그러고 보니… 김이 아니라 차가운 공기였을지도…?",
              ),
              L(
                "r1-hit3",
                "fox",
                "여울 검사",
                "fox-shocked",
                "흥… 찜기가 밤새 차가운 곳에 있었다는 말씀이오? 그럼 경비대장 올빼를 부르겠소!",
              ),
            ],
            onSuccess: { kind: "next-round" },
          },
        ],
      },
      {
        id: "r1-s3b",
        text: "네! 김이 확 올라와서 앞치마가 잘 안 보일 정도였어요.",
        hidden: true,
        press: {
          lines: [
            L(
              "r1-p3b2",
              "tori",
              "토리",
              "bunny-flustered",
              "정말이에요! 수증기 때문에 앞치마가 흐릿했어요!",
            ),
          ],
        },
        presentHits: [
          {
            evidenceId: "steamer",
            successLines: [
              L(
                "r1-hit1b",
                "princess",
                "공주님",
                "princess-pointing",
                "성에가 낀 차가운 찜기에서 뜨거운 김이 날 수는 없어요!",
              ),
              L(
                "r1-hit2b",
                "tori",
                "토리",
                "bunny-flustered",
                "아… 제가 착각한 걸지도…",
              ),
              L(
                "r1-hit3b",
                "fox",
                "여울 검사",
                "fox-shocked",
                "찜기의 행방이 수상하군. 올빼 대장을 소환하겠소!",
              ),
            ],
            onSuccess: { kind: "next-round" },
          },
        ],
      },
      {
        id: "r1-s4",
        text: "그런데 안에는 만두 대신 라이언 주방장님 앞치마가 들어 있었어요!",
        press: {
          lines: [
            L("r1-p4a", "princess", "공주님", "princess-thinking", "앞치마만 들어 있었나요?"),
            L("r1-p4b", "tori", "토리", "bunny-tori", "네! 황금 만두는 하나도 없었어요…"),
          ],
        },
      },
      {
        id: "r1-s5",
        text: "떡국 솥에서는 딸기 냄새가 났고, 국물이 분홍색이었어요.",
        press: {
          lines: [
            L("r1-p5a", "princess", "공주님", "princess-thinking", "딸기 냄새라고요?"),
            L("r1-p5b", "tori", "토리", "bunny-excited", "달콤한 딸기잼 냄새였어요!"),
          ],
        },
      },
    ],
  },
  {
    round: 2,
    witnessName: "올빼",
    witnessPortrait: "owl-captain",
    witnessSpeaker: "owl",
    title: "1일차 · 라운드 2 · 부엉이 경비대장 올빼",
    hint: "‘00:50’이라고 한 시각… 초소 벽시계가 느리지 않았나?",
    introLines: [
      L("r2-i1", "judge", "거북이 판사", "turtle-judge", "다음 증인, 경비대장 올빼."),
      L("r2-i2", "owl", "올빼", "owl-serious", "순찰 중 들은 소리를 증언하겠습니다."),
    ],
    statements: [
      {
        id: "r2-s1",
        text: "저는 경비대장 올빼요. 어젯밤 주방 쪽 복도를 순찰했어요.",
        press: {
          lines: [
            L("r2-p1a", "princess", "공주님", "princess-thinking", "순찰 경로는요?"),
            L("r2-p1b", "owl", "올빼", "owl-captain", "초소 → 주방 복도 → 연회장 쪽을 도는 코스입니다."),
          ],
        },
      },
      {
        id: "r2-s2",
        text: "순찰 중에 주방에서 덜컹하는 소리를 들었어요.",
        press: {
          lines: [
            L("r2-p2a", "princess", "공주님", "princess-lawyer", "잠깐! 그때가 정확히 몇 시였죠?"),
            L(
              "r2-p2b",
              "owl",
              "올빼",
              "owl-serious",
              "초소 벽시계를 보고 나갔는데, 그때가 00:50이었어요. 소리도 그 직후에 들었어요.",
            ),
          ],
          unlockId: "r2-s2b",
        },
      },
      {
        id: "r2-s2b",
        text: "초소 벽시계를 보고 나갔는데, 그때가 00:50이었어요. 소리도 그 직후에 들었어요.",
        hidden: true,
        press: {
          lines: [
            L(
              "r2-p2b2",
              "owl",
              "올빼",
              "owl-serious",
              "일지도 벽시계를 보고 적습니다. 시계가 틀릴 리 없습니다!",
            ),
          ],
        },
        presentHits: [
          {
            evidenceId: "slow-clock",
            requireObtained: true,
            incompleteLines: [
              L(
                "r2-inc1",
                "owl",
                "올빼",
                "owl-captain",
                "정확한 시계입니다! 초소 벽시계를 의심하다니…",
              ),
              L(
                "r2-inc2",
                "fox",
                "여울 검사",
                "fox-smug",
                "근거 없는 추측이오, 공주님. 신뢰도에 타격이겠군요.",
              ),
            ],
            successLines: [
              L(
                "r2-hit1",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 초소 벽시계는 회중시계보다 15분 느려요!",
              ),
              L(
                "r2-hit2",
                "princess",
                "공주님",
                "princess-confident",
                "그렇다면 실제 시각은… 01:05입니다!",
              ),
              L(
                "r2-hit3",
                "owl",
                "올빼",
                "owl-sweating",
                "무… 무슨! 제 시계가… 15분이나…?!",
              ),
              L(
                "r2-hit4",
                "fox",
                "여울 검사",
                "fox-shocked",
                "시각이 어긋났다고…? 다음 증인, 궁녀 나비를 부르겠소!",
              ),
            ],
            onSuccess: { kind: "next-round" },
          },
        ],
      },
      {
        id: "r2-s3",
        text: "소리는 찜기를 옮기는 소리 같았어요.",
        press: {
          lines: [
            L("r2-p3a", "princess", "공주님", "princess-thinking", "찜기를 옮기는 소리라고요?"),
            L("r2-p3b", "owl", "올빼", "owl-serious", "대나무끼리 부딪히는 덜컹 소리였습니다."),
          ],
        },
      },
      {
        id: "r2-s4",
        text: "저는 복도만 돌고 주방 안에는 들어가지 않았어요.",
        press: {
          lines: [
            L("r2-p4a", "princess", "공주님", "princess-thinking", "왜 들어가지 않았죠?"),
            L("r2-p4b", "owl", "올빼", "owl-captain", "문은 잠겨 있었고, 이상은 소리뿐이었으니까요."),
          ],
        },
      },
    ],
  },
  {
    round: 3,
    witnessName: "나비",
    witnessPortrait: "cat-nabi",
    witnessSpeaker: "nabi",
    title: "1일차 · 라운드 3 · 고양이 궁녀 나비",
    hint: "‘이상한 일 없었다’는 말… 찜기 뚜껑의 빨간 리본을 떠올려 봐!",
    introLines: [
      L("r3-i1", "judge", "거북이 판사", "turtle-judge", "다음 증인, 궁녀 나비."),
      L("r3-i2", "nabi", "나비", "cat-nervous", "저, 저는… 야식만 찾았을 뿐이에요…"),
      L("r3-i3", "fox", "여울 검사", "fox-smug", "심야에 주방에 들어갔다니. 유력한 용의자요!"),
    ],
    statements: [
      {
        id: "r3-s1",
        text: "저는 궁녀 나비예요. 새벽 2시에 야식을 찾으러 창고를 지나 옆문으로 주방에 들어갔어요.",
        press: {
          lines: [
            L("r3-p1a", "princess", "공주님", "princess-thinking", "창고를 지나갔다고요?"),
            L("r3-p1b", "nabi", "나비", "cat-nabi", "네… 얼음 창고 앞을 스쳐 지나갔어요."),
          ],
        },
      },
      {
        id: "r3-s2",
        text: "주방에는 아무도 없었어요.",
        press: {
          lines: [
            L("r3-p2a", "princess", "공주님", "princess-thinking", "정말 아무도 없었나요?"),
            L("r3-p2b", "nabi", "나비", "cat-nervous", "네! 불도 꺼져 있고… 조용했어요."),
          ],
        },
      },
      {
        id: "r3-s3",
        text: "저는 냉장고에서 우유만 마시고 2시 10분에 나왔어요.",
        press: {
          lines: [
            L("r3-p3a", "princess", "공주님", "princess-thinking", "우유만 마셨다고요?"),
            L("r3-p3b", "nabi", "나비", "cat-nabi", "배가 고파서요… 진짜 우유만이에요!"),
          ],
        },
      },
      {
        id: "r3-s4",
        text: "그동안 이상한 일은 하나도 없었어요.",
        press: {
          lines: [
            L(
              "r3-p4a",
              "princess",
              "공주님",
              "princess-lawyer",
              "잠깐! 화덕 위는 어떻게 되어 있었죠?",
            ),
            L(
              "r3-p4b",
              "nabi",
              "나비",
              "cat-nervous",
              "화덕 위 찜기는 그대로였고, 뚜껑에는 빨간 리본이 나비 모양으로 묶여 있었어요.",
            ),
          ],
          unlockId: "r3-s4b",
        },
      },
      {
        id: "r3-s4b",
        text: "화덕 위 찜기는 그대로였고, 뚜껑에는 빨간 리본이 나비 모양으로 묶여 있었어요.",
        hidden: true,
        press: {
          lines: [
            L(
              "r3-p4b2",
              "nabi",
              "나비",
              "cat-nervous",
              "예쁜 나비 모양… 기억에 남아요. 제 이름이랑 같아서…",
            ),
          ],
        },
        presentHits: [
          {
            evidenceId: "ribbon",
            successLines: [
              L(
                "r3-hit1",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 이 빨간 봉인 리본은 손으로 급히 찢긴 자국이 있어요!",
              ),
              L(
                "r3-hit2",
                "princess",
                "공주님",
                "princess-confident",
                "새벽 2시에 ‘그대로’ 묶여 있었다면… 말이 안 되죠. 한 가지 더 묻겠어요.",
              ),
            ],
            onSuccess: { kind: "choice", choiceId: "r3-stove" },
          },
        ],
      },
    ],
  },
  {
    round: 4,
    witnessName: "몽실",
    witnessPortrait: "raccoon-mongsil",
    witnessSpeaker: "mongsil",
    title: "2일차 · 라운드 5 · 너구리 창고지기 몽실",
    hint: "물웅덩이… 뜨거운 찜기가 얼음 위에 있었던 흔적, 대나무 부스러기를 떠올려!",
    introLines: [
      L("r4-i1", "judge", "거북이 판사", "turtle-judge", "다음 증인, 창고지기 몽실."),
      L(
        "r4-i2",
        "mongsil",
        "몽실",
        "raccoon-mongsil",
        "뒤, 뒷마당 수레요? 저는 창고만 지켰어요…",
      ),
    ],
    statements: [
      {
        id: "r4-s1",
        text: "저는 창고지기 몽실이에요. 어젯밤 10시에 얼음 저장고를 잠갔어요.",
        press: {
          lines: [
            L("r4-p1a", "princess", "공주님", "princess-thinking", "10시에 잠근 게 확실한가요?"),
            L("r4-p1b", "mongsil", "몽실", "raccoon-mongsil", "네! 매일 그 시간에 잠가요."),
          ],
        },
      },
      {
        id: "r4-s2",
        text: "밤사이 창고에는 아무도 들어오지 않았어요.",
        press: {
          lines: [
            L("r4-p2a", "princess", "공주님", "princess-thinking", "정말 아무도요?"),
            L("r4-p2b", "mongsil", "몽실", "raccoon-panicked", "저, 열쇠가… 잠깐 빌… 아, 아무것도 아니에요!"),
          ],
        },
      },
      {
        id: "r4-s3",
        text: "아침 6시 40분에 저장고를 열어 보니 얼음은 그대로였어요.",
        press: {
          lines: [
            L("r4-p3a", "princess", "공주님", "princess-thinking", "얼음은 그대로였다…"),
            L("r4-p3b", "mongsil", "몽실", "raccoon-mongsil", "네! 덩어리 얼음은 멀쩡했어요!"),
          ],
        },
      },
      {
        id: "r4-s4",
        text: "다만 바닥에 물이 조금 고여 있긴 했어요. 얼음이 녹은 거겠죠.",
        press: {
          lines: [
            L("r4-p4a", "princess", "공주님", "princess-thinking", "물이 고여 있었다고요?"),
            L("r4-p4b", "mongsil", "몽실", "raccoon-mongsil", "조금만요. 별일 아니라고 생각했어요."),
          ],
        },
        presentHits: [
          {
            evidenceId: "bamboo",
            successLines: [
              L(
                "r4-hit1",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 물웅덩이 옆에는 대나무 부스러기가 있었어요!",
              ),
              L(
                "r4-hit2",
                "princess",
                "공주님",
                "princess-confident",
                "뜨거운 찜기가 얼음 위에 놓였다는 뜻입니다. 얼음이 ‘그냥’ 녹은 게 아니에요!",
              ),
              L(
                "r4-hit3",
                "mongsil",
                "몽실",
                "raccoon-panicked",
                "찌, 찜기가 창고에…?! 그럼 범인이…",
              ),
              L(
                "r4-hit4",
                "judge",
                "거북이 판사",
                "turtle-judge",
                "흥미로운 지적이오. 증언을 계속하시오.",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
        ],
      },
      {
        id: "r4-s5",
        text: "창고에서는 아무 일도 없었어요. 범인은 주방에 있던 사람이겠죠.",
        press: {
          lines: [
            L(
              "r4-p5a",
              "princess",
              "공주님",
              "princess-lawyer",
              "잠깐! 열쇠는 어떻게 관리하죠?",
            ),
            L(
              "r4-p5b",
              "mongsil",
              "몽실",
              "raccoon-panicked",
              "열쇠는 하나뿐이고, 장부에 ‘야간 디저트 반입용’으로 23:00에 빌려 가서 06:35에 돌려줬다고 적혀 있어요.",
            ),
          ],
          unlockId: "r4-s5b",
        },
      },
      {
        id: "r4-s5b",
        text: "열쇠는 하나뿐이고, 장부에 ‘야간 디저트 반입용’으로 23:00에 빌려 가서 06:35에 돌려줬다고 적혀 있어요.",
        hidden: true,
        press: {
          lines: [
            L(
              "r4-p5b2",
              "mongsil",
              "몽실",
              "raccoon-mongsil",
              "이름은… 비어 있었어요. 제가 깜빡 확인을…",
            ),
          ],
        },
        presentHits: [
          {
            evidenceId: "key-ledger",
            successLines: [
              L(
                "r4-hit5",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 이 장부가 바로 그 기록입니다!",
              ),
              L(
                "r4-hit6",
                "fox",
                "여울 검사",
                "fox-smug",
                "이름이 비어 있으니 범인을 특정할 수 없지 않소? 다람쥐 쪼꼬도 의심해 볼까요?",
              ),
              L(
                "r4-hit7",
                "princess",
                "공주님",
                "princess-thinking",
                "쪼꼬에게는 열쇠 기록이 없어요. 디저트 담당… 펭펭을 불러야겠어요.",
              ),
              L(
                "r4-hit8",
                "judge",
                "거북이 판사",
                "turtle-judge",
                "그렇다면 마지막 증인, 디저트 셰프 펭펭을 부르겠소!",
              ),
            ],
            onSuccess: { kind: "next-round" },
          },
        ],
      },
    ],
  },
  {
    round: 5,
    witnessName: "펭펭",
    witnessPortrait: "penguin-pengpeng",
    witnessSpeaker: "pengpeng",
    title: "2일차 · 라운드 6 · 펭귄 디저트 셰프 펭펭",
    hint: "딸기잼 이야기… 깨진 병의 눈송이 스티커를 비교한 결과를 떠올려!",
    initialStage: 1,
    introLines: [
      L("r5-i1", "judge", "거북이 판사", "turtle-judge", "최종 증인, 디저트 셰프 펭펭."),
      L(
        "r5-i2",
        "pengpeng",
        "펭펭",
        "penguin-pengpeng",
        "저는 경단만 만들었어요. 만두 따위… 관심 없습니다.",
      ),
      L("r5-i3", "fox", "여울 검사", "fox-smug", "자신만만하군. 증언을 들어 보겠소."),
    ],
    statements: [
      // stage 1
      {
        id: "r5a-s1",
        text: "저는 디저트 셰프 펭펭이에요. 어젯밤 11시에 창고에 들러 딸기를 꺼냈어요.",
        press: {
          lines: [
            L("r5a-p1a", "princess", "공주님", "princess-thinking", "11시에 창고라고요?"),
            L("r5a-p1b", "pengpeng", "펭펭", "penguin-pengpeng", "신선한 딸기가 필요해서요. 당연한 일이에요."),
          ],
        },
      },
      {
        id: "r5a-s2",
        text: "그리고 바로 제 작업실로 돌아가 아침까지 경단을 빚었어요.",
        press: {
          lines: [
            L("r5a-p2a", "princess", "공주님", "princess-thinking", "아침까지 계속요?"),
            L("r5a-p2b", "pengpeng", "펭펭", "penguin-pengpeng", "신년 첫 접시를 위해서라면요."),
          ],
        },
      },
      {
        id: "r5a-s3",
        text: "저는 주방에 들어간 적이 없어요.",
        press: {
          lines: [
            L("r5a-p3a", "princess", "공주님", "princess-thinking", "한 번도요?"),
            L("r5a-p3b", "pengpeng", "펭펭", "penguin-pengpeng", "디저트 셰프는 주방에 안 가요. 원칙입니다."),
          ],
        },
      },
      {
        id: "r5a-s4",
        text: "떡국에 들어간 딸기잼이 어디서 왔는지는 저도 몰라요.",
        press: {
          lines: [
            L(
              "r5a-p4a",
              "princess",
              "공주님",
              "princess-lawyer",
              "잠깐! 딸기잼의 보관 장소는요?",
            ),
            L(
              "r5a-p4b",
              "pengpeng",
              "펭펭",
              "penguin-sweating",
              "제 딸기잼은 영하 2도 전용이라 주방에 둘 수가 없어요. 늘 얼음 저장고에만 두죠. …아, 아니, 그러니까 제 잼이 아니라는 뜻이에요!",
            ),
          ],
          unlockId: "r5a-s4b",
        },
      },
      {
        id: "r5a-s4b",
        text: "제 딸기잼은 영하 2도 전용이라 주방에 둘 수가 없어요. 늘 얼음 저장고에만 두죠. …아, 아니, 그러니까 제 잼이 아니라는 뜻이에요!",
        hidden: true,
        press: {
          lines: [
            L(
              "r5a-p4b2",
              "pengpeng",
              "펭펭",
              "penguin-sweating",
              "말실수예요! 제 잼이 아니라고요!",
            ),
          ],
        },
        presentHits: [
          {
            evidenceId: "glass-bottle",
            requireFlags: ["bottleSnowflakeMatched"],
            incompleteLines: [
              L(
                "r5-inc-bot",
                "pengpeng",
                "펭펭",
                "penguin-pengpeng",
                "눈송이 스티커가 있긴 한데, 그게 뭐 어쨌다는 거죠?",
              ),
              L(
                "r5-inc-bot2",
                "fox",
                "여울 검사",
                "fox-smug",
                "비교도 안 된 단서로는 증명을 못 하오.",
              ),
            ],
            successLines: [
              L(
                "r5-hit1",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 깨진 유리병의 파란 눈송이 스티커… 펭펭의 잼 병과 일치해요!",
              ),
              L(
                "r5-hit2",
                "pengpeng",
                "펭펭",
                "penguin-sweating",
                "으윽…! 그, 그게 제 병일 수는… 있어도…!",
              ),
              L(
                "r5-hit3",
                "judge",
                "거북이 판사",
                "turtle-surprised",
                "증인의 증언이 흔들리고 있군. 다시 증언하시오!",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
        ],
      },
      // stage 2
      {
        id: "r5b-s1",
        text: "좋아요, 그 병이 제 잼 병일 수는 있어요. 누군가 저장고에서 꺼내 갔겠죠.",
        press: {
          lines: [
            L("r5b-p1a", "princess", "공주님", "princess-thinking", "누군가라고요?"),
            L("r5b-p1b", "pengpeng", "펭펭", "penguin-pengpeng", "저 말고는… 라이언 주방장이겠죠."),
          ],
        },
      },
      {
        id: "r5b-s2",
        text: "아마 라이언 주방장이 제 잼을 썼을 거예요.",
        press: {
          lines: [
            L("r5b-p2a", "princess", "공주님", "princess-thinking", "근거는요?"),
            L("r5b-p2b", "pengpeng", "펭펭", "penguin-pengpeng", "주방에 있었으니까요. 저는 안 갔고요."),
          ],
        },
      },
      {
        id: "r5b-s3",
        text: "저는 앞치마도, 찜기도 만진 적 없어요.",
        press: {
          lines: [
            L("r5b-p3a", "princess", "공주님", "princess-thinking", "정말 만지지 않았나요?"),
            L("r5b-p3b", "pengpeng", "펭펭", "penguin-pengpeng", "제 날개로 그런 걸 왜 만져요?"),
          ],
        },
        presentHits: [
          {
            evidenceId: "apron",
            successLines: [
              L(
                "r5-hit4",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 앞치마에 묻은 회색 방수 솜털… 물새의 솜털이에요!",
              ),
              L(
                "r5-hit5",
                "pengpeng",
                "펭펭",
                "penguin-sweating",
                "서, 솜털?! 그건…!",
              ),
              L(
                "r5-hit6",
                "princess",
                "공주님",
                "princess-confident",
                "그리고… 앞치마 주머니의 포장지도 확인해 보죠.",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
        ],
        reinforceHits: [
          {
            evidenceId: "wrapper",
            requireFlags: ["wrapperTriangleMatched"],
            incompleteLines: [
              L(
                "r5-wrap-inc",
                "pengpeng",
                "펭펭",
                "penguin-pengpeng",
                "예쁜 포장지네요. 그게 저랑 무슨 상관이죠?",
              ),
            ],
            successLines: [
              L(
                "r5-wrap-ok",
                "princess",
                "공주님",
                "princess-pointing",
                "황금 포장지의 삼각 칼선… 펭펭의 견본과 일치해요! 도주로를 차단합니다!",
              ),
              L(
                "r5-wrap-ok2",
                "pengpeng",
                "펭펭",
                "penguin-sweating",
                "윽…!",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
          {
            evidenceId: "pack-sample",
            requireFlags: ["wrapperTriangleMatched"],
            incompleteLines: [
              L(
                "r5-samp-inc",
                "pengpeng",
                "펭펭",
                "penguin-pengpeng",
                "제 작업실 견본일 뿐이에요. 증거가 안 됩니다.",
              ),
            ],
            successLines: [
              L(
                "r5-samp-ok",
                "princess",
                "공주님",
                "princess-pointing",
                "삼각형 포장 견본과 현장 포장지가 같은 접힘이에요!",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
        ],
      },
      {
        id: "r5b-s4",
        text: "앞치마 주머니의 포장지도 저와는 상관없어요.",
        press: {
          lines: [
            L("r5b-p4a", "princess", "공주님", "princess-thinking", "상관없다고요?"),
            L("r5b-p4b", "pengpeng", "펭펭", "penguin-pengpeng", "누가 넣었든 제 일이 아니에요."),
          ],
        },
        reinforceHits: [
          {
            evidenceId: "wrapper",
            requireFlags: ["wrapperTriangleMatched"],
            incompleteLines: [
              L(
                "r5-wrap-inc2",
                "pengpeng",
                "펭펭",
                "penguin-pengpeng",
                "예쁜 포장지네요. 그게 저랑 무슨 상관이죠?",
              ),
            ],
            successLines: [
              L(
                "r5-wrap-ok3",
                "princess",
                "공주님",
                "princess-pointing",
                "포장지 접힘까지 일치해요. 도망갈 구석이 없죠!",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
          {
            evidenceId: "pack-sample",
            requireFlags: ["wrapperTriangleMatched"],
            incompleteLines: [
              L(
                "r5-samp-inc2",
                "pengpeng",
                "펭펭",
                "penguin-pengpeng",
                "제 작업실 견본일 뿐이에요.",
              ),
            ],
            successLines: [
              L(
                "r5-samp-ok2",
                "princess",
                "공주님",
                "princess-confident",
                "견본과 현장 포장지가 같은 손길입니다!",
              ),
            ],
            onSuccess: { kind: "advance-stage", stage: 2 },
          },
        ],
      },
      {
        id: "r5b-s5",
        text: "그리고 저는 황금 만두를 본 적도 없어요.",
        press: {
          lines: [
            L("r5b-p5a", "princess", "공주님", "princess-thinking", "본 적도 없다…"),
            L("r5b-p5b", "pengpeng", "펭펭", "penguin-pengpeng", "만두는 라이언 담당이니까요."),
          ],
        },
        presentHits: [
          {
            evidenceId: "lunchbox",
            successLines: [
              L(
                "r5-fox-counter",
                "fox",
                "여울 검사",
                "fox-smug",
                "그래도 사라진 만두가 어디 있는지 모르잖아요!",
              ),
              L(
                "r5-hit7",
                "princess",
                "공주님",
                "princess-pointing",
                "이의 있음! 은색 디저트 도시락… 열어 보죠!",
              ),
              L(
                "r5-hit8",
                "narrator",
                "",
                undefined,
                "도시락 뚜껑이 열리며 — 황금 만두 세 개가 그대로 모습을 드러냈다!",
              ),
              L(
                "r5-hit9",
                "pengpeng",
                "펭펭",
                "penguin-breakdown",
                "아아아악…! 끝이야… 끝이라고…!",
              ),
              L(
                "r5-hit10",
                "judge",
                "거북이 판사",
                "turtle-gavel",
                "자… 그렇다면. 범인이 누구인지 밝히시오, 변호사.",
              ),
            ],
            onSuccess: { kind: "to-choice-culprit" },
          },
        ],
      },
      R5B_S6_STATEMENT,
    ],
  },
  ROUND_6_CHOCO,
];

export const COURT_CHOICES: Record<string, CourtChoiceDef> = {
  "r3-stove": {
    id: "r3-stove",
    prompt: "그럼 새벽 2시, 화덕 위에는 무엇이 있었죠?",
    options: [
      { id: "sealed", label: "㉮ 봉인된 대나무 찜기" },
      { id: "empty", label: "㉯ 아무것도 없었다", correct: true },
      { id: "pot", label: "㉰ 떡국 솥" },
    ],
    correctLines: [
      L(
        "r3-c-ok1",
        "nabi",
        "나비",
        "cat-confessing",
        "사실… 몰래 떡국을 맛보려 했는데, 이미 분홍색이라 놀라 도망쳤어요…",
      ),
      L(
        "r3-c-ok2",
        "nabi",
        "나비",
        "cat-confessing",
        "화덕 위는… 비어 있었어요. 찜기는 없었어요. 죄송해요…!",
      ),
      ...RECESS_LINES,
    ],
    wrongLines: [
      L(
        "r3-c-ng1",
        "nabi",
        "나비",
        "cat-nervous",
        "아, 아니… 그건… 아닌 것 같은데요…?",
      ),
      L(
        "r3-c-ng2",
        "fox",
        "여울 검사",
        "fox-smug",
        "엉뚱한 추측이오. 변호인의 신뢰도가 흔들리는군요.",
      ),
    ],
  },
  culprit: {
    id: "culprit",
    prompt: "범인은 누구입니까?",
    options: [
      { id: "tori", label: "토리" },
      { id: "owl", label: "올빼" },
      { id: "nabi", label: "나비" },
      { id: "mongsil", label: "몽실" },
      { id: "choco", label: "쪼꼬" },
      { id: "pengpeng", label: "펭펭", correct: true },
    ],
    correctLines: [
      L(
        "cul-ok1",
        "princess",
        "공주님",
        "princess-pointing",
        "범인은 디저트 셰프 펭펭입니다!",
      ),
      L(
        "cul-ok2",
        "judge",
        "거북이 판사",
        "turtle-judge",
        "동기까지 밝혀 주시오.",
      ),
    ],
    wrongLines: [
      L(
        "cul-ng1",
        "fox",
        "여울 검사",
        "fox-smug",
        "증거가 가리키는 방향과 다르오. 다시 생각하시오!",
      ),
    ],
  },
  motive: {
    id: "motive",
    prompt: "펭펭의 동기는?",
    options: [
      { id: "eat", label: "㉮ 황금 만두를 먹으려고" },
      {
        id: "spotlight",
        label: "㉯ 새해 첫 접시의 주인공을 자기 딸기 경단으로 바꾸려고",
        correct: true,
      },
      { id: "grudge", label: "㉰ 라이언에게 원한이 있어서" },
    ],
    correctLines: [
      L(
        "mot-ok1",
        "princess",
        "공주님",
        "princess-confident",
        "신년 잔치 차림표… 첫 접시는 황금 만두 떡국이었죠.",
      ),
      L(
        "mot-ok2",
        "princess",
        "공주님",
        "princess-pointing",
        "펭펭은 그 자리를 딸기 경단으로 빼앗으려 한 겁니다!",
      ),
      L(
        "mot-ok3",
        "pengpeng",
        "펭펭",
        "penguin-breakdown",
        "맞아… 내 경단이… 새해의 주인공이어야 했어…!",
      ),
      L(
        "mot-ok4",
        "judge",
        "거북이 판사",
        "turtle-gavel",
        "모든 것이 밝혀졌소. 라이언 주방장 — 무죄!",
      ),
    ],
    wrongLines: [
      L(
        "mot-ng1",
        "pengpeng",
        "펭펭",
        "penguin-sweating",
        "그건… 아니야… 동기가 틀렸어…",
      ),
      L(
        "mot-ng2",
        "fox",
        "여울 검사",
        "fox-smug",
        "동기까지 틀리다니. 변론이 흔들리고 있소.",
      ),
    ],
  },
};

/** 미끼·오답 제시 전용 반응 */
export const BAIT_PRESENT_LINES: Partial<Record<string, DialogueLine[]>> = {
  scissors: [
    L("bait-sc1", "fox", "여울 검사", "fox-smug", "장식용 가위요? 범행 도구로 쓰기엔 너무 예쁜데…"),
    L("bait-sc2", "judge", "거북이 판사", "turtle-surprised", "법정에서 가위놀이라도 하실 셈이오?"),
  ],
  ladle: [
    L("bait-ld1", "nabi", "나비", "cat-nervous", "제, 제 국자요?! 우유 데울 때만 썼어요!"),
    L("bait-ld2", "fox", "여울 검사", "fox-smug", "국자로 범행을 증명하다니… 국수 재판이오?"),
  ],
  candlestick: [
    L("bait-cd1", "fox", "여울 검사", "fox-smug", "부러진 촛대… 분위기 연출용으로는 훌륭하군요."),
    L("bait-cd2", "judge", "거북이 판사", "turtle-judge", "촛불 이벤트는 연회장에서 하시게."),
  ],
  "pink-soup": [
    L("bait-ps1", "tori", "토리", "bunny-flustered", "분홍 떡국이요…? 그건 피해자 쪽 증거 아닌가요?"),
    L("bait-ps2", "fox", "여울 검사", "fox-smug", "범인에게 분홍 떡국을 들이밀다니. 점심 제안이오?"),
  ],
  badge: [
    L(
      "bait-bd1",
      "princess",
      "공주님",
      "princess-lawyer",
      "자, 제 변호사 배지예요! …어, 지금 제시할 건 이게 아닌데.",
    ),
    L(
      "bait-bd2",
      "lion",
      "라이언",
      "lion-thinking",
      "공주님, 배지는 이미 다들 알고 있어요…",
    ),
  ],
};

export const GENERIC_MISS_LINES: DialogueLine[] = [
  L(
    "miss-1",
    "fox",
    "여울 검사",
    "fox-smug",
    "그게 이 증언과 무슨 상관이오? 억지 반론이군!",
  ),
  L(
    "miss-2",
    "judge",
    "거북이 판사",
    "turtle-judge",
    "변호인, 신중히 제시하시오. 신뢰도에 영향이 있소.",
  ),
];

export const PERFECT_ENDING_LINES: DialogueLine[] = [
  L(
    "end-p1",
    "judge",
    "거북이 판사",
    "turtle-gavel",
    "라이언 주방장 — 무죄! 펭펭은 반성의 의미로 경단을 대접하라.",
  ),
  L(
    "end-p2",
    "pengpeng",
    "펭펭",
    "penguin-breakdown",
    "흑… 제 경단… 드실래요…? 울먹이면서라도…",
  ),
  L(
    "end-p3",
    "princess",
    "공주님",
    "princess-happy",
    "만두랑 경단, 반반으로 신년 첫 접시 어때요?",
  ),
  L(
    "end-p4",
    "owl",
    "올빼",
    "owl-sweating",
    "벽시계는… 제가 바로 고치겠습니다. 15분이라니…",
  ),
  L(
    "end-p5",
    "lion",
    "라이언",
    "lion-proud",
    "공주님, 새해 선물이에요. 믿어 주셔서… 정말 감사해요!",
  ),
];

export const NARROW_ENDING_LINES: DialogueLine[] = [
  L(
    "end-n1",
    "judge",
    "거북이 판사",
    "turtle-gavel",
    "라이언 주방장 — 무죄…! 다만 변호인의 머리에 혹이…",
  ),
  L(
    "end-n2",
    "princess",
    "공주님",
    "princess-sweating",
    "아하하… 조금… 헤맸달까…",
  ),
  L(
    "end-n3",
    "lion",
    "라이언",
    "lion-happy",
    "믿어 주셔서 감사해요… 다음엔 조금만 덜 틀려 주세요!",
  ),
];

export const GUILTY_ENDING_LINES: DialogueLine[] = [
  L(
    "end-g1",
    "judge",
    "거북이 판사",
    "turtle-gavel",
    "변호 실패… 라이언 주방장, 유죄로 보이오.",
  ),
  L(
    "end-g2",
    "lion",
    "라이언",
    "lion-crying",
    "공주님… 내년엔 다시 변호해 주실 거죠?",
  ),
];

export function roundDef(round: number): CourtRoundDef {
  return COURT_ROUNDS.find((r) => r.round === round)!;
}
