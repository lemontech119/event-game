"use client";

/** 장소 H 순환 숫자: 9개의 숫자가 원을 따라 시계 방향으로 이어져요 */
export function NumberRing({ items }: { items: string[] }) {
  const S = 320;
  const cx0 = S / 2;
  const cy0 = S / 2;
  const R = 118;
  const n = items.length;
  const pt = (i: number, radius = R) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: cx0 + radius * Math.cos(a), y: cy0 + radius * Math.sin(a) };
  };
  return (
    <svg viewBox={"0 0 " + S + " " + S} className="mx-auto mt-3 h-auto w-full max-w-[320px]" role="img" aria-label="원 모양으로 늘어선 숫자들">
      <defs>
        <marker id="ring-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#c0392b" />
        </marker>
      </defs>
      <circle cx={cx0} cy={cy0} r={R} fill="none" stroke="#e9b44c" strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" opacity={0.7} />
      {items.map((_, i) => {
        const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / n + 0.27;
        const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / n - 0.3;
        const x1 = cx0 + R * Math.cos(a1);
        const y1 = cy0 + R * Math.sin(a1);
        const x2 = cx0 + R * Math.cos(a2);
        const y2 = cy0 + R * Math.sin(a2);
        return (
          <path
            key={i}
            d={"M" + x1 + " " + y1 + " A" + R + " " + R + " 0 0 1 " + x2 + " " + y2}
            fill="none"
            stroke="#c0392b"
            strokeWidth={2.5}
            markerEnd="url(#ring-arrow)"
            opacity={0.75}
          />
        );
      })}
      <text x={cx0} y={cy0 - 6} textAnchor="middle" fontSize={30}>
        🔄
      </text>
      <text x={cx0} y={cy0 + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill="#4a2c20" opacity={0.7}>
        시계 방향으로
      </text>
      {items.map((it, i) => {
        const p = pt(i);
        const q = it === "?";
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={27} fill={q ? "#c0392b" : "#ffffff"} stroke={q ? "#8e2419" : "#e9b44c"} strokeWidth={3} />
            <text x={p.x} y={p.y + 8} textAnchor="middle" fontSize={24} fontWeight={800} fill={q ? "#ffffff" : "#4a2c20"}>
              {it}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
