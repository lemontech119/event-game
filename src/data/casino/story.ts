export const GAME_TITLE = "왕국을 살려라";

export interface StoryScene {
  image: string;
  /** 대사면 말한 사람 이름, 내레이션이면 비워 둬요 */
  speaker?: string;
  text: string;
  /** 그림 아래에 크게 띄우는 제목 (엔딩 이름 등) */
  caption?: string;
}

/** 오프닝 스토리. 탭할 때마다 한 장면씩 넘어가요 */
export const OPENING: StoryScene[] = [
  {
    image: "/casino/story-loan.jpg",
    text: "XXXX년, 신도림 왕국은 왕국을 더 넓은 곳으로 옮기기 위해 금융마왕에게 돈을 빌렸습니다.",
  },
  {
    image: "/casino/story-bills.jpg",
    text: "월세와 대출이자의 압박에 힘들어진\n왕국의 공주는…",
  },
  {
    image: "/casino/story-allin.jpg",
    speaker: "공주",
    text: "인생은 한 방이야!",
  },
  {
    image: "/casino/story-casino.jpg",
    text: "라고 말하며, 남아 있는 조그마한 돈을 불리기 위해 라이언 카지노에 갔습니다.",
  },
  {
    image: "/casino/story-casino.jpg",
    text: "과연 신도림 왕국의 미래는 어떻게 될 것인가?",
  },
];

// ---------------------------------------------------------------
// 엔딩
// ---------------------------------------------------------------
export type EndingId = "bankrupt" | "jackpot" | "sad" | "happy" | "kicked" | "wholesome";

export const ENDINGS: Record<EndingId, StoryScene[]> = {
  /** 금화가 0개가 되면 */
  bankrupt: [
    { image: "/casino/ending-tuna.jpg", text: "금화가 한 닢도 남지 않았습니다. 금융마왕의 빚 독촉은 멈추지 않았고…" },
    { image: "/casino/ending-tuna.jpg", text: "공주님은 빚을 갚기 위해 먼 바다로 떠나는 참치잡이 배에 올랐습니다." },
    { image: "/casino/ending-tuna.jpg", speaker: "공주", text: "이 참치 왜 이렇게 커!!", caption: "ENDING · 파산! 참치잡이 공주" },
  ],
  /** 금화가 5000개 이상이 되면 */
  jackpot: [
    { image: "/casino/ending-limo.jpg", text: "공주님의 금화가 5,000개를 넘었고, 라이언 카지노의 금고는 텅 비어 버렸습니다." },
    { image: "/casino/ending-limo.jpg", text: "카지노는 문을 닫았고, 라이언은 바닥에 주저앉아 엉엉 울었습니다…" },
    { image: "/casino/ending-limo.jpg", speaker: "공주", text: "라이언, 잘 있어~!", caption: "ENDING · 카지노를 접수한 공주님" },
  ],
  /** 입구로 나갔는데 금화가 1000개 미만 */
  sad: [
    { image: "/casino/ending-sad.jpg", text: "공주님은 남은 금화를 들고 카지노를 나섰습니다." },
    { image: "/casino/ending-sad.jpg", text: "하지만 빚을 갚고 나니, 왕국을 넓은 곳으로 옮기기에는 턱없이 부족했습니다." },
    { image: "/casino/ending-sad.jpg", text: "신도림 왕국은 작은 성에서 조용히, 조금은 슬프게 살아가게 되었습니다…", caption: "ENDING · 작은 왕국의 눈물" },
  ],
  /** 입구로 나갔는데 금화가 1000개 이상 */
  happy: [
    { image: "/casino/ending-happy.jpg", text: "공주님은 두둑해진 금화를 들고 카지노를 나섰습니다." },
    { image: "/casino/ending-happy.jpg", text: "금융마왕의 빚을 모두 갚고, 왕국도 더 넓은 곳으로 옮겼습니다!" },
    { image: "/casino/ending-happy.jpg", text: "신도림 왕국은 오래오래 행복하게 살았답니다.", caption: "ENDING · 왕국을 살린 공주님" },
  ],
  /** 뻗은 딜러 라이언을 또 건드리면 (숨겨진 엔딩) */
  kicked: [
    { image: "/casino/ending-kicked.jpg", text: "쓰러진 라이언을 자꾸 건드리다 보니, 카지노 경비 곰들이 달려왔습니다." },
    { image: "/casino/ending-kicked.jpg", text: "공주님은 두 곰에게 양팔을 붙잡힌 채, 레드 카펫 밖으로 끌려 나갔습니다." },
    { image: "/casino/ending-kicked.jpg", speaker: "공주", text: "아니, 놔요! 나 아직 더 딸 수 있다고!!", caption: "HIDDEN ENDING · 출입 금지! 카지노에서 쫓겨난 공주님" },
  ],
  /** 미니게임을 한 번도 안 하고 시작 금화 그대로 나가면 (숨겨진 노도박 엔딩) */
  wholesome: [
    { image: "/casino/ending-wholesome.jpg", text: "공주님은 카지노 문을 열고… 한 판도 하지 않은 채, 들고 온 금화 그대로 돌아갔습니다." },
    { image: "/casino/ending-wholesome.jpg", text: "신도림 왕국으로 돌아와, 아늑한 카페에서 부지런히 아르바이트를 하며 금화를 모았습니다." },
    { image: "/casino/ending-wholesome.jpg", speaker: "공주", text: "역시 도박은 안 돼! 정직하게 일해서 빚을 갚아야지!", caption: "HIDDEN ENDING · 건전한 공주님" },
  ],
};

/** 입구로 나갔을 때 해피 엔딩이 되는 금화 */
export const HAPPY_MONEY = 1000;
/** 이만큼 모으면 자동으로 카지노가 망하는 엔딩 */
export const JACKPOT_MONEY = 5000;
