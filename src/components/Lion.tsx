import Image from "next/image";
import type { Mood } from "@/data/types";
import { cx } from "@/lib/engine";

const MOODS: Mood[] = ["greeting", "puzzle", "correct", "wrong", "hint", "christmas", "finale"];

/** 라이언 이미지 (흰 배경은 mix-blend-multiply 로 카드 색에 녹아들어요) */
export function Lion({ mood, className }: { mood: Mood; className?: string }) {
  return (
    <Image
      src={"/characters/lion-" + mood + ".png"}
      alt="라이언"
      width={1024}
      height={1024}
      sizes="320px"
      draggable={false}
      className={cx("select-none mix-blend-multiply", className)}
    />
  );
}

/** 모든 표정을 미리 불러와서 표정이 바뀔 때 깜빡이지 않게 해요 */
export function LionPreload() {
  return (
    <div className="hidden" aria-hidden="true">
      {MOODS.map((m) => (
        <Image
          key={m}
          src={"/characters/lion-" + m + ".png"}
          alt=""
          width={1024}
          height={1024}
          sizes="320px"
          loading="eager"
        />
      ))}
    </div>
  );
}
