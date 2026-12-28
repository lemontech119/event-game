"use client";

import Image from "next/image";
import { PORTRAITS } from "@/data/tteokguk/assets";
import type { PortraitKey, SpeakerId } from "@/data/tteokguk/types";
import { cx } from "@/lib/engine";

/** 크림 배경 1:1 버스트업을 금테 타원 프레임에 담아 배경에 자연스럽게 앉혀요 */
export function PortraitFrame({
  portrait,
  speaker,
  className,
  size = "md",
}: {
  portrait: PortraitKey;
  speaker: SpeakerId;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeCls =
    size === "lg" ? "h-44 w-44 sm:h-52 sm:w-52" : size === "sm" ? "h-28 w-28" : "h-36 w-36 sm:h-40 sm:w-40";
  const ring =
    speaker === "princess"
      ? "from-[#f5d76e] via-[#c9a227] to-[#8b6914]"
      : speaker === "fox"
        ? "from-[#e07050] via-[#a04028] to-[#5a2010]"
        : speaker === "judge"
          ? "from-[#6a9a6a] via-[#3d6b3d] to-[#1a3a1a]"
          : "from-[#e8c56a] via-[#b8860b] to-[#6b4f1d]";

  return (
    <div
      className={cx(
        "animate-fade relative shrink-0 overflow-hidden rounded-[42%] p-[3px] shadow-[0_8px_24px_rgba(40,20,0,0.35)]",
        "bg-gradient-to-br",
        ring,
        sizeCls,
        className,
      )}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[40%] bg-[#fff6e0] ring-1 ring-[#c9a227]/55">
        <Image
          key={portrait}
          src={PORTRAITS[portrait]}
          alt=""
          width={1024}
          height={1024}
          sizes="180px"
          loading="eager"
          draggable={false}
          className="h-full w-full select-none object-cover object-[center_18%]"
        />
        {/* 가장자리 살짝 비네팅으로 크림 사각 모서리 덜 티 나게 */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[40%] shadow-[inset_0_0_14px_rgba(80,50,10,0.12)]"
          aria-hidden
        />
      </div>
    </div>
  );
}
