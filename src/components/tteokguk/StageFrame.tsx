"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { cx } from "@/lib/engine";

/**
 * 16:9 일러스트를 자르지 않고 통째로 보여주는 동화/극장 스테이지.
 * width 100% + 원본 비율 유지 → 세로 모바일에서도 좌우가 잘리지 않아요.
 * 2단계 현장 조사에서도 같은 비율로 배경 전체를 탭할 수 있어요.
 */
export function StageFrame({
  src,
  alt = "",
  children,
  className,
  priority = false,
}: {
  src: string;
  alt?: string;
  children?: ReactNode;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cx(
        "relative w-full overflow-hidden rounded-2xl border-[3px] border-[#c9a227] bg-[#0a1020] shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={1280}
        height={720}
        priority={priority}
        sizes="(max-width: 448px) 100vw, 448px"
        className="h-auto w-full"
      />
      {children && <div className="absolute inset-0">{children}</div>}
    </div>
  );
}

/** 페이지 전체에 깔리는 따뜻한 네이비 분위기 */
export function AmbientBackdrop({ hintSrc }: { hintSrc?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {hintSrc && (
        <Image
          src={hintSrc}
          alt=""
          fill
          sizes="448px"
          className="scale-125 object-cover opacity-30 blur-2xl"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a2744] via-[#121c33] to-[#0d1528]" />
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at 50% 18%, rgba(245,215,110,0.18), transparent 50%), radial-gradient(ellipse at 80% 90%, rgba(61,90,154,0.35), transparent 45%)",
        }}
      />
    </div>
  );
}
