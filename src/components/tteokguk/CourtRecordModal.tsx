"use client";

import { evidenceImage } from "@/data/tteokguk/assets";
import { EVIDENCE_ORDER, evidenceById } from "@/data/tteokguk/evidence";
import type { EvidenceId, InvestigateState } from "@/data/tteokguk/types";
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

  const desc =
    detail && prog?.updated && detail.updatedDescription
      ? detail.updatedDescription
      : detail?.description;

  const canCompare =
    detail &&
    prog?.obtained &&
    (detail.id === "glass-bottle" || detail.id === "wrapper" || detail.id === "pack-sample");

  // 획득한 증거만 표시 (미획득 ??? 슬롯·총 개수 스포일러 없음)
  const obtainedIds: EvidenceId[] = [
    ...EVIDENCE_ORDER.filter((id) => state.evidence[id]?.obtained),
    ...(state.evidence.candlestick?.obtained ? (["candlestick"] as EvidenceId[]) : []),
  ];

  const detailIndex = detail ? obtainedIds.indexOf(detail.id) : -1;

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#0d1528]/92 p-3 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#f5d76e]">법정 기록</p>
          <p className="text-sm text-[#e8dcb8]">보유 증거 {obtainedIds.length}개</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#c9a227]/70 px-3 py-1.5 text-sm font-bold text-[#f5e6b8]"
        >
          닫기
        </button>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl border border-[#c9a227]/40 bg-[#121c33]/90 p-2">
        {obtainedIds.length === 0 ? (
          <p className="px-2 py-3 text-center text-sm text-[#8a7a5c]">아직 확보한 증거가 없습니다.</p>
        ) : (
          <ul className="space-y-1">
            {obtainedIds.map((id, index) => {
              const e = evidenceById(id);
              const p = state.evidence[id];
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onSelect(id)}
                    className={cx(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm",
                      state.recordDetail === id
                        ? "bg-[#3d5a9a]/50 text-[#fff8e7]"
                        : "text-[#f0e6c8] hover:bg-white/5",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={evidenceImage(id)}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-lg border border-amber-400/40 object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      {index + 1}. {e.name}
                      {e.bait ? (
                        <span className="ml-1 text-[10px] text-[#8a7a5c]">미끼</span>
                      ) : null}
                    </span>
                    {p?.updated && (
                      <span className="shrink-0 rounded bg-[#f5d76e]/20 px-1.5 text-[10px] font-bold text-[#f5d76e]">
                        갱신됨
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {detail && prog?.obtained && (
        <div className="mt-3 rounded-xl border border-[#c9a227] bg-[#1a2744] p-3">
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={evidenceImage(detail.id)}
              alt=""
              className="h-24 w-24 shrink-0 rounded-xl border-2 border-[#f5d76e]/70 object-cover shadow-[0_0_12px_rgba(245,215,110,0.25)]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-[#f5e6b8]">
                  {detailIndex >= 0 ? `${detailIndex + 1}. ` : ""}
                  {detail.name}
                </h3>
                {prog.updated && (
                  <span className="shrink-0 rounded bg-[#f5d76e]/20 px-1.5 text-[10px] font-bold text-[#f5d76e]">
                    갱신됨
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#e8dcb8]">{desc}</p>
            </div>
          </div>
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
    </div>
  );
}
