import type { CSSProperties, JSX } from "react";
import type { SpotId } from "@/data/casino/map";
import { cx } from "@/lib/engine";

/** 맵 바닥: 카지노 카펫 무늬 (40px 타일) */
const CARPET_TILE = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44">
<rect width="44" height="44" fill="#5b0f22"/>
<path d="M22 3 L41 22 L22 41 L3 22 Z" fill="none" stroke="#e9b44c" stroke-opacity=".3" stroke-width="1.4"/>
<path d="M22 12 L32 22 L22 32 L12 22 Z" fill="#7a1a30"/>
<circle cx="22" cy="22" r="2.6" fill="#e9b44c" fill-opacity=".45"/>
<circle cx="0" cy="0" r="3" fill="#e9b44c" fill-opacity=".25"/><circle cx="44" cy="0" r="3" fill="#e9b44c" fill-opacity=".25"/>
<circle cx="0" cy="44" r="3" fill="#e9b44c" fill-opacity=".25"/><circle cx="44" cy="44" r="3" fill="#e9b44c" fill-opacity=".25"/>
</svg>`;

export const FLOOR_STYLE = {
  backgroundColor: "#5b0f22",
  backgroundImage: `radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(10,0,8,0.65) 100%), url("data:image/svg+xml,${encodeURIComponent(CARPET_TILE)}")`,
  backgroundSize: "100% 100%, 44px 44px",
};

/** 깜빡이는 전구 줄 */
export function Bulbs({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cx("flex justify-between", className)} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="animate-blink block size-1.5 rounded-full bg-[#ffe9a8] shadow-[0_0_6px_2px_rgba(255,214,102,0.8)]"
          style={{ animationDelay: i % 2 ? "0.6s" : "0s" }}
        />
      ))}
    </div>
  );
}

/** 바닥에 흩어진 칩 */
export function Chip({ color, className, style }: { color: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 20 20" className={className} style={style} aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill={color} stroke="#fff" strokeWidth="1" />
      <circle cx="10" cy="10" r="6.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeDasharray="2.6 2.5" />
      <circle cx="10" cy="10" r="4" fill={color} stroke="#fff" strokeOpacity=".6" strokeWidth=".8" />
    </svg>
  );
}

/** 입구 옆 벨벳 로프 */
export function VelvetRope({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 30" className={className} style={style} aria-hidden="true">
      <path d="M8 10 Q30 26 52 10" fill="none" stroke="#b3122e" strokeWidth="4" strokeLinecap="round" />
      {[8, 52].map((x) => (
        <g key={x}>
          <rect x={x - 2} y="8" width="4" height="20" rx="1.5" fill="#e9b44c" />
          <circle cx={x} cy="7" r="4" fill="#f3cf6b" stroke="#a87b22" strokeWidth="1" />
          <ellipse cx={x} cy="28" rx="6" ry="2" fill="#a87b22" />
        </g>
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------
// 게임 테이블 (viewBox 100×100)
// ---------------------------------------------------------------
function CardTable() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <defs>
        <radialGradient id="felt-card" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#3aa36b" />
          <stop offset="1" stopColor="#17603b" />
        </radialGradient>
      </defs>
      <path d="M4 34 H96 V52 A46 40 0 0 1 4 52 Z" fill="#5a3418" />
      <path d="M10 38 H90 V52 A40 34 0 0 1 10 52 Z" fill="url(#felt-card)" />
      <path d="M22 50 A28 22 0 0 0 78 50" fill="none" stroke="#f3cf6b" strokeOpacity=".7" strokeWidth="1.5" />
      {[
        { r: -16, x: 38, s: "♠", c: "#1b1b1b" },
        { r: 0, x: 50, s: "♥", c: "#c0392b" },
        { r: 16, x: 62, s: "♦", c: "#c0392b" },
      ].map((k) => (
        <g key={k.s} transform={`rotate(${k.r} ${k.x} 60)`}>
          <rect x={k.x - 8} y="48" width="16" height="22" rx="2.5" fill="#fffdf3" stroke="#333" strokeWidth="1" />
          <text x={k.x} y="64" textAnchor="middle" fontSize="12" fill={k.c} fontWeight="bold">
            {k.s}
          </text>
        </g>
      ))}
      {[18, 82].map((x) => (
        <g key={x}>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={x} cy={48 - i * 3} rx="6" ry="3" fill={x < 50 ? "#c0392b" : "#1d4f91"} stroke="#fff" strokeWidth="1" />
          ))}
        </g>
      ))}
      <rect x="40" y="30" width="20" height="8" rx="2" fill="#2a1636" />
    </svg>
  );
}

/** 주사위 면 하나 (x, y 는 왼쪽 위, size 는 한 변) */
function DieArt({ x, y, size, value, rotate }: { x: number; y: number; size: number; value: number; rotate: number }) {
  const g = size / 4;
  const spots: Record<number, [number, number][]> = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [3, 1], [1, 3], [3, 3]],
    5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
    6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
  };
  return (
    <g transform={`rotate(${rotate} ${x + size / 2} ${y + size / 2})`}>
      <rect x={x + 1} y={y + 2} width={size} height={size} rx="4" fill="#000" opacity=".35" />
      <rect x={x} y={y} width={size} height={size} rx="4" fill="#fffdf3" stroke="#bbb" strokeWidth="1" />
      {spots[value].map(([cx, cy], i) => (
        <circle key={i} cx={x + cx * g} cy={y + cy * g} r={size * 0.085} fill={value === 1 ? "#c0392b" : "#1b1b1b"} />
      ))}
    </g>
  );
}

function DiceTable() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <ellipse cx="50" cy="56" rx="47" ry="38" fill="#2a0610" opacity=".5" />
      <ellipse cx="50" cy="52" rx="47" ry="38" fill="#5a3418" />
      <ellipse cx="50" cy="52" rx="40" ry="31" fill="#1f6b3a" stroke="#e9b44c" strokeWidth="1.5" />
      <DieArt x={27} y={36} size={22} value={5} rotate={-14} />
      <DieArt x={52} y={44} size={22} value={3} rotate={12} />
    </svg>
  );
}

function SlotMachine() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <defs>
        <linearGradient id="slot-body" x1="0" x2="1">
          <stop offset="0" stopColor="#7b2cbf" />
          <stop offset="1" stopColor="#4a148c" />
        </linearGradient>
      </defs>
      <rect x="18" y="6" width="62" height="88" rx="10" fill="url(#slot-body)" stroke="#e9b44c" strokeWidth="3" />
      <rect x="24" y="11" width="50" height="14" rx="6" fill="#ffcf4a" />
      <text x="49" y="21.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b3122e">
        JACKPOT
      </text>
      <rect x="24" y="30" width="50" height="26" rx="4" fill="#fffdf3" stroke="#2a1636" strokeWidth="1.5" />
      <path d="M40.7 30 V56 M57.3 30 V56" stroke="#2a1636" strokeWidth="1" />
      {["7", "7", "7"].map((t, i) => (
        <text key={i} x={32.3 + i * 16.7} y="49" textAnchor="middle" fontSize="17" fontWeight="900" fill="#c0392b">
          {t}
        </text>
      ))}
      {["#c0392b", "#e9b44c", "#1f8a4c"].map((c, i) => (
        <circle key={c} cx={36 + i * 13} cy="66" r="4.5" fill={c} stroke="#fff" strokeWidth="1" />
      ))}
      <rect x="31" y="77" width="36" height="9" rx="3" fill="#1b1b1b" />
      <path d="M82 52 L82 44 L90 24" fill="none" stroke="#cfd4da" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="90" cy="21" r="6" fill="#c0392b" stroke="#fff" strokeWidth="1.2" />
    </svg>
  );
}

function RaceTrack() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <rect x="4" y="16" width="92" height="68" rx="34" fill="#a5642f" stroke="#fffdf3" strokeWidth="2" />
      <rect x="13" y="25" width="74" height="50" rx="25" fill="none" stroke="#fffdf3" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="3 3" />
      <rect x="24" y="35" width="52" height="30" rx="15" fill="#2f8a5b" stroke="#fffdf3" strokeWidth="2" />
      <g>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="47" y={16 + i * 4.75} width="3" height="4.75" fill={i % 2 ? "#1b1b1b" : "#fff"} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="50" y={16 + i * 4.75} width="3" height="4.75" fill={i % 2 ? "#fff" : "#1b1b1b"} />
        ))}
      </g>
      <text x="22" y="30" fontSize="11">
        🐇
      </text>
      <text x="64" y="86" fontSize="11">
        🐢
      </text>
      <text x="80" y="58" fontSize="11">
        🐎
      </text>
    </svg>
  );
}

function FightRing() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <rect x="6" y="6" width="88" height="88" rx="4" fill="#1d1d3a" />
      <rect x="12" y="12" width="76" height="76" fill="#2b64b5" />
      <circle cx="50" cy="50" r="15" fill="none" stroke="#fffdf3" strokeOpacity=".5" strokeWidth="2" />
      <text x="50" y="56" textAnchor="middle" fontSize="16" fontWeight="900" fill="#f3cf6b">
        VS
      </text>
      {[14, 18, 22].map((o) => (
        <rect key={o} x={o} y={o} width={100 - o * 2} height={100 - o * 2} fill="none" stroke={o === 18 ? "#c0392b" : "#fffdf3"} strokeWidth="1.6" />
      ))}
      {[
        [14, 14, "#c0392b"],
        [86, 14, "#1d4f91"],
        [14, 86, "#1d4f91"],
        [86, 86, "#c0392b"],
      ].map(([x, y, c]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" fill={c as string} stroke="#fff" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

export const TABLE_ART: Record<SpotId, () => JSX.Element> = {
  card: CardTable,
  dice: DiceTable,
  slot: SlotMachine,
  race: RaceTrack,
  fight: FightRing,
};
