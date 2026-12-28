import type { Metadata } from "next";
import TteokgukGame from "@/components/tteokguk/TteokgukGame";
import { GAME_SUBTITLE, GAME_TITLE } from "@/data/tteokguk/assets";

export const metadata: Metadata = {
  title: `${GAME_TITLE}: ${GAME_SUBTITLE}`,
  description: "2027 신년 특집 추리 게임 — 사라진 황금 만두의 진실을 밝혀라!",
};

export default function TteokgukPage() {
  return <TteokgukGame />;
}
