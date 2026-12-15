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

// ---------------------------------------------------------------
// 🧊 장소 A 큐브 세기 검증 (game.ts 의 CUBE_HEIGHTS 를 읽어서 확인)
// ---------------------------------------------------------------
import { readFileSync } from "node:fs";
const gameSrc = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
const mapSrc = gameSrc.match(/const CUBE_HEIGHTS: number\[\]\[\] = (\[[\s\S]*?\n\]);/)[1].replace(/,(\s*[\]}])/g, "$1");
const H = JSON.parse(mapSrc);
const total = H.flat().reduce((a, b) => a + b, 0);
const tilt = Number(gameSrc.match(/type: "cubes"[^}]*tiltDeg:\s*(\d+)/)[1]);
const period = Number(gameSrc.match(/type: "cubes"[^}]*periodSec:\s*(\d+)/)[1]);
const usesTotal = /answers:\s*\[String\(CUBE_TOTAL\)/.test(gameSrc) && /const CUBE_TOTAL = CUBE_HEIGHTS\.flat\(\)\.reduce/.test(gameSrc);
console.log("cubes: grid", H.length + "x" + H[0].length, "total =", total, "tilt =", tilt, "period =", period + "s", "answers use CUBE_TOTAL:", usesTotal);
if (total < 80) throw new Error("cube answer must be >= 80");
if (!usesTotal) throw new Error("answers must be computed from CUBE_HEIGHTS");
if (tilt < 35 || tilt > 50) throw new Error("tilt must be 35~50");
if (period < 20 || period > 30) throw new Error("period must be 20~30s");
if (!H.flat().every((v) => Number.isInteger(v) && v >= 0 && v <= 6)) throw new Error("heights must be integers 0..6");

// 한 바퀴 도는 동안 각 기둥 윗면 가운데가 보이는 비율 (직교 카메라, 기울기 = tilt)
function visFrac(x, z) {
  const AZ = 144, e = (tilt * Math.PI) / 180, h = H[z][x], maxH = Math.max(...H.flat());
  let vis = 0;
  for (let a = 0; a < AZ; a++) {
    const th = (a / AZ) * Math.PI * 2;
    const dx = Math.cos(th) * Math.cos(e), dy = Math.sin(e), dz = Math.sin(th) * Math.cos(e);
    let ok = true;
    for (let t = 0; t < 40; t += 0.02) {
      const qx = x + dx * t, qy = h + 0.001 + dy * t, qz = z + dz * t;
      if (qy > maxH + 0.5) break;
      const cx = Math.round(qx), cz = Math.round(qz);
      if (cx < 0 || cz < 0 || cx >= H[0].length || cz >= H.length || (cx === x && cz === z)) continue;
      if (qy < H[cz][cx]) { ok = false; break; }
    }
    if (ok) vis++;
  }
  return vis / AZ;
}
const fr = [];
H.forEach((row, z) => row.forEach((h, x) => { if (h > 0) fr.push({ x, z, h, f: visFrac(x, z) }); }));
const worst = fr.reduce((m, c) => (c.f < m.f ? c : m));
const hard = fr.filter((c) => c.f < 0.45).length;
console.log("cubes: columns =", fr.length, "empty =", H.flat().filter((v) => v === 0).length, "worst visibility = " + (worst.f * 100).toFixed(0) + "% (x=" + worst.x + ", z=" + worst.z + ", h=" + worst.h + ")", "| columns visible <45% of the turn:", hard);
if (worst.f < 0.1) throw new Error("some column top is almost never visible (unfair)");
