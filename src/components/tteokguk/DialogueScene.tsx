"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { BACKGROUNDS, LOCATION_BANNER } from "@/data/tteokguk/assets";
import type { BackgroundKey, DialogueLine, PortraitKey } from "@/data/tteokguk/types";
import { DialogueBox } from "./DialogueBox";
import { LocationBanner } from "./LocationBanner";
import { PortraitFrame } from "./PortraitFrame";

/** 배경 + 포트레이트 + 대화창. 라인 배열을 순서대로 진행해요 */
export function DialogueScene({
  lines,
  showLocation = true,
  onComplete,
}: {
  lines: DialogueLine[];
  showLocation?: boolean;
  onComplete: () => void;
}) {
  const [index, setIndex] = useState(0);
  const line = lines[index];

  const { background, portrait } = useMemo(() => {
    let bg: BackgroundKey = lines[0]?.background ?? "detention";
    let port: PortraitKey | undefined;
    for (let i = 0; i <= index; i++) {
      if (lines[i].background) bg = lines[i].background!;
      if (lines[i].portrait) port = lines[i].portrait;
    }
    return { background: bg, portrait: port };
  }, [lines, index]);

  const next = () => {
    if (index >= lines.length - 1) onComplete();
    else setIndex(index + 1);
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="absolute inset-0">
        <Image
          key={background}
          src={BACKGROUNDS[background]}
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/55" aria-hidden />
      </div>

      {showLocation && <LocationBanner text={LOCATION_BANNER} />}

      <div className="relative z-10 flex flex-1 flex-col justify-end px-3 pb-5 pt-14 sm:px-4">
        {portrait && line.speaker !== "narrator" && (
          <div className="mb-3 flex justify-center">
            <PortraitFrame key={portrait} portrait={portrait} speaker={line.speaker} />
          </div>
        )}
        <DialogueBox key={line.id} line={line} onNext={next} />
      </div>
    </div>
  );
}
