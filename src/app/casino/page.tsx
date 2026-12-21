import type { Metadata } from "next";
import CasinoGame from "@/components/casino/CasinoGame";
import { GAME_TITLE } from "@/data/casino/story";

export const metadata: Metadata = {
  title: GAME_TITLE,
  description: "빚더미 신도림 왕국을 구하러 라이언 카지노에 간 공주 이야기",
};

export default function CasinoPage() {
  return <CasinoGame />;
}
