import type { ChoiceOption, DialogueLine, EndingContent } from "./types";

/** 프롤로그 — 왕궁 구치소 면회실 */
export const PROLOGUE_LINES: DialogueLine[] = [
  {
    id: "p1",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-dress-normal",
    background: "detention",
    text: "휴, 겨우 도착했어! 신년 잔치 떡국을 기다리다가 갑자기 라이언이 잡혔다는 소식을 듣고 달려왔지 뭐야.",
  },
  {
    id: "p2",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-crying",
    text: "공주님~~!! 저… 저 억울해요오오…!",
  },
  {
    id: "p3",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-chef",
    text: "간밤에 왕실 떡국에 넣을 황금 만두 3개가 감쪽같이 사라졌어요…!",
  },
  {
    id: "p4",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-chef",
    text: "떡국 솥은 분홍색으로 망가졌고, 찜기 안에선 제 앞치마랑 황금 포장지가 나왔대요… 그래서 누명을 쓰고 여기 갇혔어요!",
  },
  {
    id: "p5",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-dress-surprised",
    text: "뭐어?! 황금 만두가 사라지고 솥이 분홍색이라고?! 말도 안 돼!",
  },
  {
    id: "p6",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-begging",
    text: "공주님… 지금 저를 믿어줄 사람은 공주님뿐이에요! 제발 제 변호를 맡아주세요!",
  },
];

export const CHOICE_PROMPT = "라이언의 변호 요청을 받아들이겠습니까?";

export const CHOICE_OPTIONS: ChoiceOption[] = [
  { id: "accept", label: "예 — 변호를 맡는다" },
  { id: "refuse", label: "아니오 — 새해부터 귀찮아…" },
];

/** 거절 분기 — 짧은 코믹 대사 */
export const REFUSE_LINES: DialogueLine[] = [
  {
    id: "r1",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-dress-normal",
    background: "detention",
    text: "음… 새해 첫날부터 법정은 좀 귀찮은데? 난 그냥 방에서 따뜻한 떡국이나 먹을래~",
  },
  {
    id: "r2",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-crying",
    text: "고, 공주님~~!! 진짜 안 해주시는 거예요?! 저 억울해요오오!!",
  },
];

export const REFUSE_ENDING: EndingContent = {
  badge: "HIDDEN ENDING",
  title: "새해엔 쉬고 싶어",
  epilogue:
    "공주님은 따뜻한 이불 속에서 떡국을 음미했다. 한편 구치소의 라이언은… 아직도 억울하다고 울고 있다고 한다. (다시 선택하면 다른 결말도 있어요!)",
  image: "ending-refuse",
};

/** 수락 분기 — 변신 전 대사 */
export const ACCEPT_LINES: DialogueLine[] = [
  {
    id: "a1",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-dress-determined",
    background: "detention",
    text: "후후… 어쩔 수 없네.",
  },
  {
    id: "a2",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-dress-determined",
    text: "변호사 공주로 돌아갈 시간이군!",
  },
];

/** 변신 후 대사 */
export const POST_TRANSFORM_LINES: DialogueLine[] = [
  {
    id: "t1",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-lawyer",
    background: "detention",
    text: "기다려, 라이언! 황금 만두를 훔친 진짜 범인을 내가 반드시 밝혀낼게!",
  },
  {
    id: "t2",
    speaker: "princess",
    speakerLabel: "공주님",
    portrait: "princess-pointing",
    text: "이의 있음!",
  },
  {
    id: "t3",
    speaker: "lion",
    speakerLabel: "라이언",
    portrait: "lion-happy",
    text: "역시 공주님!! 정말 믿고 있었어요!!",
  },
];

export const CHAPTER1_COMPLETE = {
  title: "프롤로그 완료!",
  message: "다음 단계에서 왕국 대주방 현장 조사가 이어집니다.",
};
