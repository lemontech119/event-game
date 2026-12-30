"use client";

import { useMemo, useState } from "react";
import { BACKGROUNDS, LOCATION_BANNER } from "@/data/tteokguk/assets";
import type { BackgroundKey, DialogueLine, PortraitKey } from "@/data/tteokguk/types";
import { DialogueBox } from "./DialogueBox";
import { LocationBanner } from "./LocationBanner";
import { PortraitFrame } from "./PortraitFrame";
import { AmbientBackdrop, StageFrame } from "./StageFrame";

/** 상단 배너 + 16:9 스테이지(포트레이트) + 하단 대화창 */
export function DialogueScene({
  lines,
  showLocation = true,
  locationText,
  onComplete,
}: {
  lines: DialogueLine[];
  showLocation?: boolean;
  /** 있으면 LOCATION_BANNER 대신 사용 */
  locationText?: string;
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
      <AmbientBackdrop hintSrc={BACKGROUNDS[background]} />

      <div className="relative z-10 flex flex-1 flex-col px-3 pb-5 pt-3 sm:px-4">
        {showLocation ? (
          <div className="mb-2 shrink-0">
            <LocationBanner text={locationText ?? LOCATION_BANNER} />
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 py-2">
          <StageFrame src={BACKGROUNDS[background]} priority />
          {portrait && line.speaker !== "narrator" && (
            <div className="-mt-10 flex justify-center sm:-mt-12">
              <PortraitFrame key={portrait} portrait={portrait} speaker={line.speaker} size="md" />
            </div>
          )}
        </div>

        <div className="shrink-0 pt-1">
          <DialogueBox key={line.id} line={line} onNext={next} />
        </div>
      </div>
    </div>
  );
}
