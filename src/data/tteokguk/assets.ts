import type { BackgroundKey, PortraitKey } from "./types";

export const GAME_TITLE = "역전 떡국";
export const GAME_SUBTITLE = "사라진 황금 만두 사건";
export const GAME_BADGE = "2027 신년 특집 추리 게임";

export const LOCATION_BANNER = "2027년 1월 1일 오전 8:10 · 왕궁 구치소 면회실";

export const PORTRAITS: Record<PortraitKey, string> = {
  "princess-dress-normal": "/tteokguk/01-princess-dress-normal.png",
  "princess-dress-surprised": "/tteokguk/01-princess-dress-surprised.png",
  "princess-dress-determined": "/tteokguk/01-princess-dress-determined.png",
  "princess-lawyer": "/tteokguk/01-princess-lawyer.png",
  "princess-pointing": "/tteokguk/01-princess-pointing.png",
  "lion-chef": "/tteokguk/02-lion-chef.png",
  "lion-crying": "/tteokguk/02-lion-crying.png",
  "lion-begging": "/tteokguk/02-lion-begging.png",
  "lion-happy": "/tteokguk/02-lion-happy.png",
};

export const BACKGROUNDS: Record<BackgroundKey, string> = {
  title: "/tteokguk/bg-08-title.png",
  detention: "/tteokguk/bg-01-detention.png",
  "ending-refuse": "/tteokguk/ending-04-refuse.png",
};

/** 미리 로드할 이미지 경로 */
export const ALL_IMAGE_SRCS = [
  ...Object.values(PORTRAITS),
  ...Object.values(BACKGROUNDS),
];
