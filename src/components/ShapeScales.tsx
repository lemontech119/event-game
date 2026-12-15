import type { ReactNode } from "react";

/** 도형 저울 비밀번호 문제 그림 (장소 C) */
type Shape = "diamond" | "down" | "up" | "square";

// 스타일: △ = 회색 채움, ▽·□ = 검은 테두리, ◇ = 회색 테두리
function ShapeGlyph({ s, x, y, size }: { s: Shape; x: number; y: number; size: number }) {
  const h = size / 2;
  const stroke = { strokeWidth: 3.2, strokeLinejoin: "round" as const };
  switch (s) {
    case "up": // △
      return <polygon points={x + "," + (y - h) + " " + (x + h) + "," + (y + h * 0.8) + " " + (x - h) + "," + (y + h * 0.8)} fill="#9a9a9a" stroke="#3a3a3a" strokeWidth={2} strokeLinejoin="round" />;
    case "down": // ▽
      return <polygon points={(x - h) + "," + (y - h * 0.8) + " " + (x + h) + "," + (y - h * 0.8) + " " + x + "," + (y + h)} fill="#ffffff" stroke="#1d1d1d" {...stroke} />;
    case "square": // □
      return <rect x={x - h * 0.85} y={y - h * 0.85} width={size * 0.85} height={size * 0.85} fill="#ffffff" stroke="#1d1d1d" {...stroke} />;
    case "diamond": // ◇
      return <polygon points={x + "," + (y - h * 1.05) + " " + (x + h * 1.05) + "," + y + " " + x + "," + (y + h * 1.05) + " " + (x - h * 1.05) + "," + y} fill="#ffffff" stroke="#8c8c8c" {...stroke} />;
  }
}

const PAN_Y = 92; // 저울판 윗면

/** 한쪽에 올라간 물건: 도형 하나 / "+2" 포함 / ▽ 5개 쌓기 / △ 2개 */
type Load =
  | { kind: "one"; s: Shape }
  | { kind: "plus2"; s: Shape }
  | { kind: "down5" }
  | { kind: "up2" };

function LoadView({ load, cx }: { load: Load; cx: number }) {
  switch (load.kind) {
    case "one":
      return <ShapeGlyph s={load.s} x={cx} y={PAN_Y - 17} size={28} />;
    case "plus2":
      return (
        <g>
          <ShapeGlyph s={load.s} x={cx - 16} y={PAN_Y - 17} size={26} />
          <text x={cx + 15} y={PAN_Y - 8} fontSize={24} fontWeight={800} textAnchor="middle" fill="#1d1d1d">
            +2
          </text>
        </g>
      );
    case "up2":
      return (
        <g>
          <ShapeGlyph s="up" x={cx - 16} y={PAN_Y - 17} size={28} />
          <ShapeGlyph s="up" x={cx + 16} y={PAN_Y - 17} size={28} />
        </g>
      );
    case "down5":
      // 위 2개, 아래 3개로 쌓인 ▽ 5개
      return (
        <g>
          <ShapeGlyph s="down" x={cx - 12} y={PAN_Y - 50} size={22} />
          <ShapeGlyph s="down" x={cx + 12} y={PAN_Y - 50} size={22} />
          <ShapeGlyph s="down" x={cx - 24} y={PAN_Y - 28} size={22} />
          <ShapeGlyph s="down" x={cx} y={PAN_Y - 28} size={22} />
          <ShapeGlyph s="down" x={cx + 24} y={PAN_Y - 28} size={22} />
        </g>
      );
  }
}

/** 수평으로 균형 잡힌 저울 하나 */
function Scale({ left, right, x, y, label }: { left: Load; right: Load; x: number; y: number; label: string }) {
  const L = 26; // 왼쪽 저울판 가운데
  const R = 144; // 오른쪽 저울판 가운데
  const M = (L + R) / 2;
  return (
    <g transform={"translate(" + x + "," + y + ")"} role="img" aria-label={label}>
      {/* 저울판 */}
      <rect x={L - 25} y={PAN_Y} width={50} height={9} rx={2} fill="#dcdcdc" />
      <rect x={R - 25} y={PAN_Y} width={50} height={9} rx={2} fill="#dcdcdc" />
      {/* 기둥과 받침 (양쪽이 똑같아서 수평으로 보여요) */}
      <path
        d={"M" + L + " " + (PAN_Y + 9) + " V" + (PAN_Y + 30) + " H" + R + " V" + (PAN_Y + 9)}
        fill="none"
        stroke="#dcdcdc"
        strokeWidth={11}
        strokeLinejoin="miter"
      />
      <rect x={M - 6} y={PAN_Y + 26} width={12} height={22} fill="#dcdcdc" />
      <rect x={M - 36} y={PAN_Y + 46} width={72} height={11} rx={2} fill="#dcdcdc" />
      <LoadView load={left} cx={L} />
      <LoadView load={right} cx={R} />
    </g>
  );
}

function PasswordShape({ s }: { s: Shape }) {
  return (
    <svg viewBox="-17 -17 34 34" className="inline-block h-7 w-7 align-middle">
      <ShapeGlyph s={s} x={0} y={0} size={26} />
    </svg>
  );
}

export function ShapeScales(): ReactNode {
  return (
    <div className="mt-3 rounded-2xl bg-white px-3 py-4 shadow-sm ring-1 ring-gold/50">
      <p className="text-center text-lg font-extrabold text-ink">도형 하나의 최소 무게는 1이다</p>
      <svg viewBox="0 0 360 350" className="mx-auto mt-2 block w-full max-w-sm" aria-label="수평으로 균형 잡힌 저울 네 개">
        <Scale x={5} y={0} left={{ kind: "one", s: "diamond" }} right={{ kind: "down5" }} label="다이아몬드 하나는 역삼각형 다섯 개와 무게가 같다" />
        <Scale x={185} y={0} left={{ kind: "one", s: "square" }} right={{ kind: "up2" }} label="사각형 하나는 삼각형 두 개와 무게가 같다" />
        <Scale x={5} y={175} left={{ kind: "plus2", s: "up" }} right={{ kind: "one", s: "diamond" }} label="삼각형 더하기 2는 다이아몬드와 무게가 같다" />
        <Scale x={185} y={175} left={{ kind: "plus2", s: "down" }} right={{ kind: "one", s: "up" }} label="역삼각형 더하기 2는 삼각형과 무게가 같다" />
      </svg>
      <p className="mt-1 flex items-center justify-center gap-1 text-lg font-extrabold tracking-wide text-ink">
        <span className="mr-1">PASSWORD :</span>
        <PasswordShape s="square" />
        <PasswordShape s="down" />
        <PasswordShape s="up" />
        <PasswordShape s="diamond" />
      </p>
    </div>
  );
}
