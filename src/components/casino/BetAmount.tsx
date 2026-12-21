"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/lib/engine";

const AMOUNTS = [5, 10, 25, 50];

/** 베팅 금액: 빠른 버튼 + 직접 입력 + 올인 */
export function BetAmount({
  money,
  wanted,
  onChange,
  hint,
}: {
  money: number;
  wanted: number;
  onChange: (n: number) => void;
  hint?: ReactNode;
}) {
  const amount = Math.max(0, Math.min(wanted, money));
  /** 입력 중에는 사용자가 적은 글자를 그대로 보여 줘요 */
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(amount);

  const commit = (raw: string) => {
    const n = Number.parseInt(raw.replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(n) || n < 1) {
      onChange(1);
      return;
    }
    onChange(Math.min(n, money));
  };

  return (
    <div>
      <p className="mb-1.5 text-center text-sm font-bold text-white/70">
        걸 금화: <span className="font-hand text-2xl text-gold">{amount}</span>
        {hint}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {AMOUNTS.map((a) => (
          <button
            key={a}
            type="button"
            disabled={a > money}
            onClick={() => {
              setDraft(null);
              onChange(a);
            }}
            className={cx(
              "rounded-full border-2 px-4 py-1.5 font-bold active:scale-95 disabled:opacity-30",
              amount === a ? "border-gold bg-gold text-[#2a1636]" : "border-white/30 text-white/80",
            )}
          >
            {a}
          </button>
        ))}
        <label className="flex items-center gap-1.5 rounded-full border-2 border-white/30 bg-black/30 px-3 py-1">
          <span className="text-xs font-bold text-white/60">직접</span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={shown}
            aria-label="걸 금화 직접 입력"
            onFocus={() => setDraft(String(amount))}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^\d]/g, "");
              if (raw === "") {
                setDraft("");
                return;
              }
              const n = Number.parseInt(raw, 10);
              // 가진 금화보다 많이 적으면 바로 가진 만큼으로 맞춰요
              if (n > money) {
                setDraft(String(money));
                onChange(money);
                return;
              }
              setDraft(raw);
              if (n >= 1) onChange(n);
            }}
            onBlur={() => {
              commit(draft && draft !== "" ? draft : "1");
              setDraft(null);
            }}
            className="w-16 bg-transparent text-center font-bold tabular-nums text-gold outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setDraft(null);
            onChange(money);
          }}
          className={cx(
            "rounded-full border-2 px-4 py-1.5 font-bold active:scale-95",
            amount === money && !AMOUNTS.includes(money) ? "border-gold bg-gold text-[#2a1636]" : "border-cherry/70 text-cherry",
          )}
        >
          올인
        </button>
      </div>
    </div>
  );
}
