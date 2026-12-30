import type { BackgroundKey, CloseupKey, EvidenceId, PortraitKey } from "./types";
import { EVIDENCE_LIST } from "./evidence";

export const GAME_TITLE = "역전 떡국";
export const GAME_SUBTITLE = "사라진 황금 만두 사건";
export const GAME_BADGE = "2027 신년 특집 추리 게임";

export const LOCATION_BANNER = "2027년 1월 1일 오전 8:10 · 왕궁 구치소 면회실";

export const EVIDENCE_IMAGES: Record<EvidenceId, string> = Object.fromEntries(
  EVIDENCE_LIST.map((e) => [e.id, `/tteokguk/evidence/${e.id}.png`]),
) as Record<EvidenceId, string>;

export function evidenceImage(id: EvidenceId): string {
  return EVIDENCE_IMAGES[id];
}

export const PORTRAITS: Record<PortraitKey, string> = {
  "princess-dress-normal": "/tteokguk/01-princess-dress-normal.png",
  "princess-dress-surprised": "/tteokguk/01-princess-dress-surprised.png",
  "princess-dress-determined": "/tteokguk/01-princess-dress-determined.png",
  "princess-lawyer": "/tteokguk/01-princess-lawyer.png",
  "princess-pointing": "/tteokguk/01-princess-pointing.png",
  "princess-happy": "/tteokguk/01-princess-happy.png",
  "princess-thinking": "/tteokguk/01-princess-thinking.png",
  "princess-confident": "/tteokguk/01-princess-confident.png",
  "princess-shocked": "/tteokguk/01-princess-shocked.png",
  "princess-sweating": "/tteokguk/01-princess-sweating.png",
  "lion-chef": "/tteokguk/02-lion-chef.png",
  "lion-crying": "/tteokguk/02-lion-crying.png",
  "lion-begging": "/tteokguk/02-lion-begging.png",
  "lion-happy": "/tteokguk/02-lion-happy.png",
  "lion-thinking": "/tteokguk/02-lion-thinking.png",
  "lion-proud": "/tteokguk/02-lion-proud.png",
  "lion-shocked": "/tteokguk/02-lion-shocked.png",
  "turtle-judge": "/tteokguk/03-turtle-judge.png",
  "turtle-gavel": "/tteokguk/03-turtle-gavel.png",
  "turtle-surprised": "/tteokguk/03-turtle-surprised.png",
  "fox-prosecutor": "/tteokguk/04-fox-prosecutor.png",
  "fox-smug": "/tteokguk/04-fox-smug.png",
  "fox-shocked": "/tteokguk/04-fox-shocked.png",
  "owl-captain": "/tteokguk/05-owl-captain.png",
  "owl-serious": "/tteokguk/05-owl-serious.png",
  "owl-sweating": "/tteokguk/05-owl-sweating.png",
  "bunny-tori": "/tteokguk/06-bunny-tori.png",
  "bunny-excited": "/tteokguk/06-bunny-excited.png",
  "bunny-flustered": "/tteokguk/06-bunny-flustered.png",
  "raccoon-mongsil": "/tteokguk/07-raccoon-mongsil.png",
  "raccoon-panicked": "/tteokguk/07-raccoon-panicked.png",
  "raccoon-relieved": "/tteokguk/07-raccoon-relieved.png",
  "cat-nabi": "/tteokguk/08-cat-nabi.png",
  "cat-nervous": "/tteokguk/08-cat-nervous.png",
  "cat-confessing": "/tteokguk/08-cat-confessing.png",
  "penguin-pengpeng": "/tteokguk/09-penguin-pengpeng.png",
  "penguin-sweating": "/tteokguk/09-penguin-sweating.png",
  "penguin-breakdown": "/tteokguk/09-penguin-breakdown.png",
  "squirrel-choco": "/tteokguk/10-squirrel-choco.png",
  "squirrel-surprised": "/tteokguk/10-squirrel-surprised.png",
  "squirrel-happy": "/tteokguk/10-squirrel-happy.png",
};

export const BACKGROUNDS: Record<BackgroundKey, string> = {
  title: "/tteokguk/bg-08-title.png",
  detention: "/tteokguk/bg-01-detention.png",
  "ending-refuse": "/tteokguk/ending-04-refuse.png",
  kitchen: "/tteokguk/bg-02-kitchen.png",
  storeroom: "/tteokguk/bg-03-storeroom.png",
  dessert: "/tteokguk/bg-04-dessert-studio.png",
  banquet: "/tteokguk/bg-05-banquet-hall.png",
  guard: "/tteokguk/bg-06-guard-post.png",
  backyard: "/tteokguk/bg-09-backyard.png",
  courtroom: "/tteokguk/bg-07-courtroom.png",
  "ending-perfect": "/tteokguk/ending-01-perfect.png",
  "ending-narrow": "/tteokguk/ending-02-narrow.png",
  "ending-guilty": "/tteokguk/ending-03-guilty.png",
};

export const CLOSEUPS: Record<CloseupKey, string> = {
  kitchen: "/tteokguk/closeup-01-kitchen.png",
  storeroom: "/tteokguk/closeup-02-storeroom.png",
  dessert: "/tteokguk/closeup-03-dessert-freezer.png",
  banquet: "/tteokguk/closeup-04-banquet-box.png",
  guard: "/tteokguk/closeup-05-guard-desk.png",
  backyard: "/tteokguk/closeup-06-backyard-cart.png",
};

/** 미리 로드할 이미지 경로 */
export const ALL_IMAGE_SRCS = [
  ...Object.values(PORTRAITS),
  ...Object.values(BACKGROUNDS),
  ...Object.values(CLOSEUPS),
  ...Object.values(EVIDENCE_IMAGES),
];
