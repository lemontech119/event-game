// 퍼즐 논리 검증 (node scripts/check-puzzles.mjs)
const names = ["산타", "루돌프", "눈사람", "공주님", "라이언"];
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const sols = perms(names).filter(
  (p) =>
    p[4] === "산타" &&
    p.indexOf("공주님") === p.indexOf("라이언") + 1 &&
    Math.abs(p.indexOf("루돌프") - p.indexOf("라이언")) > 1 &&
    Math.abs(p.indexOf("눈사람") - p.indexOf("공주님")) > 1 &&
    p.indexOf("루돌프") > p.indexOf("눈사람"),
);
console.log("seats:", sols.length, sols.map((s) => s.join(",")), "middle =", sols[0][2]);

// 케이크: 진실을 말하는 사람이 정확히 1명이고, 먹은 사람이 1명인 경우
const who = "ABCDE";
const found = [];
for (const eater of who) {
  const st = {
    A: eater === "B",
    B: eater === "D",
    C: eater !== "C",
    D: false,
    E: eater === "A",
  };
  // D: "B는 거짓말" → B의 진술이 거짓이면 참
  st.D = !st.B;
  if (Object.values(st).filter(Boolean).length === 1) found.push(eater);
}
console.log("cake:", found);

// 저울
const Y = 1, G = 3, Rr = 6;
console.log("scales:", Rr === 2 * G, G + Y === 4 * Y, "R+G =", Rr + G);

// 수열
console.log("sequence:", [2, 3, 5, 9, 17, 33].every((v, i, a) => !i || v === a[i - 1] * 2 - 1), "next=", 33 * 2 - 1);

// 암호
const enc = (s, k) => [...s].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k) % 26) + 65)).join("");
console.log("cipher:", enc("RUDOLPH", 3));

// 미로 BFS
const grid = ["S.#....", "..#.##.", "#...#..", "..###.#", "#...#..", "#.#...#", "..#.#.G"];
const R = grid.length, C = grid[0].length;
const q = [[0, 0, 0]], seen = new Set(["0,0"]);
let dist = -1;
while (q.length) {
  const [r, c, d] = q.shift();
  if (grid[r][c] === "G") { dist = d; break; }
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === "#" || seen.has(nr + "," + nc)) continue;
    seen.add(nr + "," + nc);
    q.push([nr, nc, d + 1]);
  }
}
console.log("maze shortest steps:", dist);
