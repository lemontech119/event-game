"use client";

import { EVIDENCE_LIST, EVIDENCE_ORDER, evidenceById } from "@/data/tteokguk/evidence";
import type { EvidenceId, InvestigateState } from "@/data/tteokguk/types";
import { coreObtainedCount, obtainedCount } from "@/lib/tteokguk/investigate";
import { cx } from "@/lib/engine";

export function CourtRecordModal({
  state,
  onClose,
  onSelect,
  onCompare,
}: {
  state: InvestigateState;
  onClose: () => void;
  onSelect: (id: EvidenceId | null) => void;
  onCompare: (id: EvidenceId) => void;
}) {
  const detail = state.recordDetail ? evidenceById(state.recordDetail) : null;
  const prog = detail ? state.evidence[detail.id] : null;
  const n = obtainedCount(state);
  const core = coreObtainedCount(state);

  const desc =
    detail && prog?.updated && detail.updatedDescription
      ? detail.updatedDescription
      : detail?.description;

  const canCompare =
    detail &&
    prog?.obtained &&
    (detail.id === "glass-bottle" || detail.id === "wrapper" || detail.id === "pack-sample");

  // 촛대도 목록에 표시 (획득 시)
  const ids: EvidenceId[] = [
    ...EVIDENCE_ORDER,
    ...(state.evidence.candlestick?.obtained ? (["candlestick"] as EvidenceId[]) : []),
  ];

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#0d1528]/92 p-3 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#f5d76e]">법정 기록</p>
          <p className="text-sm text-[#e8dcb8]">
            획득 {n}/16 · 핵심 단서 {core}/13
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#c9a227]/70 px-3 py-1.5 text-sm font-bold text-[#f5e6b8]"
        >
          닫기
        </button>
      </div>

      {/* 필수 체크 */}
      <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-[#d4c9a8]">
        <span className={state.flags.bottleSnowflakeMatched ? "text-[#f5d76e]" : ""}>
          {state.flags.bottleSnowflakeMatched ? "✓" : "○"} 눈송이 스티커 비교
        </span>
        <span className={state.flags.wrapperTriangleMatched ? "text-[#f5d76e]" : ""}>
          {state.flags.wrapperTriangleMatched ? "✓" : "○"} 삼각 칼선 비교
        </span>
        <span className={state.evidence["key-ledger"]?.obtained ? "text-[#f5d76e]" : ""}>
          {state.evidence["key-ledger"]?.obtained ? "✓" : "○"} 열쇠 대출 장부
        </span>
        <span className={state.flags.owlClockTestimony ? "text-[#f5d76e]" : ""}>
          {state.flags.owlClockTestimony ? "✓" : "○"} 올빼 벽시계 증언
        </span>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl border border-[#c9a227]/40 bg-[#121c33]/90 p-2">
        <ul className="space-y-1">
          {ids.map((id) => {
            const e = evidenceById(id);
            const p = state.evidence[id];
            if (!p?.obtained) {
              return (
                <li key={id} className="rounded-lg px-2 py-1.5 text-sm text-[#8a7a5c]">
                  ？？？
                </li>
              );
            }
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  className={cx(
                    "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm",
                    state.recordDetail === id ? "bg-[#3d5a9a]/50 text-[#fff8e7]" : "text-[#f0e6c8] hover:bg-white/5",
                  )}
                >
                  <span>
                    {e.number}. {e.name}
                    {e.bait ? <span className="ml-1 text-[10px] text-[#8a7a5c]">미끼</span> : null}
                  </span>
                  {p.updated && (
                    <span className="rounded bg-[#f5d76e]/20 px-1.5 text-[10px] font-bold text-[#f5d76e]">
                      갱신됨
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {detail && prog?.obtained && (
        <div className="mt-3 rounded-xl border border-[#c9a227] bg-[#1a2744] p-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-[#f5e6b8]">
              {detail.number}. {detail.name}
            </h3>
            {prog.updated && (
              <span className="shrink-0 rounded bg-[#f5d76e]/20 px-1.5 text-[10px] font-bold text-[#f5d76e]">
                갱신됨
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#e8dcb8]">{desc}</p>
          {canCompare && (
            <button
              type="button"
              onClick={() => onCompare(detail.id)}
              className="mt-3 w-full rounded-lg border-2 border-[#f5d76e] bg-gradient-to-b from-[#3d5a9a] to-[#1a2744] py-2 text-sm font-extrabold text-[#fff8e7] active:scale-95"
            >
              단서 비교하기
            </button>
          )}
        </div>
      )}

      {/* 미획득 슬롯 안내용 — EVIDENCE_LIST 길이 체크 silence */}
      <span className="sr-only">{EVIDENCE_LIST.length}</span>
    </div>
  );
}
