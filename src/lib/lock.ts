// 모양 자물쇠(마스터마인드) 채점 — 컴포넌트와 검증 스크립트가 같이 써요

export type LockShape = "circle" | "triangle" | "square" | "star" | "heart";

export const LOCK_SHAPES: LockShape[] = ["circle", "triangle", "square", "star", "heart"];

export const SHAPE_NAMES: Record<LockShape, string> = {
  circle: "동그라미",
  triangle: "세모",
  square: "네모",
  star: "별",
  heart: "하트",
};

/**
 * 표준 마스터마인드 채점 (중복 처리 포함)
 *  exact: 모양도 자리도 맞은 개수
 *  shape: 모양만 맞고 자리는 틀린 개수 (정확히 맞은 칸은 빼고, 모양별로 남은 개수의 작은 쪽을 더해요)
 */
export function lockFeedback(guess: readonly string[], answer: readonly string[]): { exact: number; shape: number } {
  let exact = 0;
  const gLeft: Record<string, number> = {};
  const aLeft: Record<string, number> = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) exact++;
    else {
      gLeft[guess[i]] = (gLeft[guess[i]] ?? 0) + 1;
      aLeft[answer[i]] = (aLeft[answer[i]] ?? 0) + 1;
    }
  }
  let shape = 0;
  for (const k of Object.keys(gLeft)) shape += Math.min(gLeft[k], aLeft[k] ?? 0);
  return { exact, shape };
}
