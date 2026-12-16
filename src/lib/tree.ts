// 장소 I 트리 네모 세기: 트리 모양과 정답 직사각형 찾기 (컴포넌트와 검증에서 같이 쓰는 데이터)

/** 트리 줄별 숫자. 잎 4줄(1, 3, 5, 7칸)은 가운데 정렬, 기둥 2줄은 가운데 1칸 */
export const TREE_ROWS: number[][] = [[6], [7, 2, 3], [9, 1, 9, 3, 8], [3, 3, 2, 8, 5, 7, 6], [8], [7]];
export const TREE_COLS = 7;
export const TREE_TARGET = 25;

export interface TreeCell {
  r: number;
  c: number;
  v: number;
  /** 0 = 꼭대기(별 아래 노란 칸), 1~3 = 잎, 4~5 = 기둥 */
  kind: "top" | "leaf" | "trunk";
}

export function treeCells(rows: number[][] = TREE_ROWS): TreeCell[] {
  const out: TreeCell[] = [];
  rows.forEach((row, r) => {
    const start = Math.floor((TREE_COLS - row.length) / 2);
    row.forEach((v, i) => out.push({ r, c: start + i, v, kind: r === 0 ? "top" : r >= 4 ? "trunk" : "leaf" }));
  });
  return out;
}

/** 직사각형 하나: 줄 r1~r2, 칸 c1~c2 */
export interface Rect {
  r1: number;
  r2: number;
  c1: number;
  c2: number;
}

/** 트리 안의 가로세로 직사각형(모든 칸이 트리 칸) 중 숫자 합이 target 인 것들 */
export function findRects(target: number = TREE_TARGET, rows: number[][] = TREE_ROWS): Rect[] {
  const map = new Map<string, number>();
  for (const cell of treeCells(rows)) map.set(cell.r + "," + cell.c, cell.v);
  const found: Rect[] = [];
  for (let r1 = 0; r1 < rows.length; r1++)
    for (let r2 = r1; r2 < rows.length; r2++)
      for (let c1 = 0; c1 < TREE_COLS; c1++)
        for (let c2 = c1; c2 < TREE_COLS; c2++) {
          let ok = true;
          let sum = 0;
          for (let r = r1; r <= r2 && ok; r++)
            for (let c = c1; c <= c2; c++) {
              const v = map.get(r + "," + c);
              if (v === undefined) {
                ok = false;
                break;
              }
              sum += v;
            }
          if (ok && sum === target) found.push({ r1, r2, c1, c2 });
        }
  return found;
}
