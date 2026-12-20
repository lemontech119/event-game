import type { Metadata } from "next";
import GuessGame from "@/components/guess/GuessGame";
import { GAME_TITLE } from "@/lib/guess";

export const metadata: Metadata = {
  title: GAME_TITLE,
  description: "랜덤 힌트 카드로 진행하는 억까 스무고개",
};

export default function GuessPage() {
  return <GuessGame />;
}
