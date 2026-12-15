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

// ---------------------------------------------------------------
// ⚖️ 장소 C 도형 저울 비밀번호 검증
//   ◇ = ▽ 5개, □ = △ 2개, △ + 2 = ◇, ▽ + 2 = △, 무게는 1 이상의 정수
//   PASSWORD = □ ▽ △ ◇
// ---------------------------------------------------------------
{
  const sols = [];
  for (let d = 1; d <= 20; d++) // ▽
    for (let u = 1; u <= 20; u++) // △
      for (let m = 1; m <= 20; m++) // ◇
        for (let q = 1; q <= 20; q++) // □
          if (m === 5 * d && q === 2 * u && u + 2 === m && d + 2 === u) sols.push({ down: d, up: u, diamond: m, square: q });
  const pw = sols.map((s) => "" + s.square + s.down + s.up + s.diamond);
  const src = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
  const blk = src.slice(src.indexOf('id: "p3-scales"'));
  const ans = blk.match(/answers:\s*\[([^\]]*)\]/)[1].match(/"([^"]*)"/g).map((x) => x.slice(1, -1));
  console.log("shape scales: solutions =", sols.length, JSON.stringify(sols[0]), "password =", pw.join(","), "| game answers =", ans.join(","));
  if (sols.length !== 1) throw new Error("shape scale puzzle must have exactly one solution");
  if (ans.length !== 1 || ans[0] !== pw[0]) throw new Error("puzzle C answer does not match the shape scale solution");
}

// ---------------------------------------------------------------
// 🎁 엔딩 단계 검증: 틀린 문제 수(0~8)를 빈틈/겹침 없이 덮는지, 선물 위치가 충분히 긴지
// ---------------------------------------------------------------
{
  const src = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
  const pz = src.slice(src.indexOf("puzzles: ["));
  // 틀릴 수 있는 문제 = 글자 입력형 + 보기 선택형 (미로, 조각 맞추기는 틀릴 수 없음)
  const failable = (pz.match(/kind: "(text|choice)"/g) || []).length;
  const eb = src.slice(src.indexOf("endings: ["), src.indexOf("puzzles: ["));
  const tiers = [...eb.matchAll(/minWrong:\s*(\d+),\s*maxWrong:\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const locs = [...eb.matchAll(/finalLocation:\s*"([^"]*)"/g)].map((m) => m[1]);
  console.log("endings: failable puzzles =", failable, "| tiers =", JSON.stringify(tiers));
  if (tiers.length < 1 || locs.length !== tiers.length) throw new Error("each ending needs min/max and a finalLocation");
  for (let w = 0; w <= failable; w++) {
    const hit = tiers.filter(([a, b]) => w >= a && w <= b).length;
    if (hit !== 1) throw new Error("wrong count " + w + " matches " + hit + " endings (must be exactly 1)");
  }
  if (tiers.some(([a, b]) => a > b || a < 0 || b > failable)) throw new Error("tier range out of 0.." + failable);
  locs.forEach((l, i) => {
    const n = Array.from(l.replace(/\s/g, "")).length;
    console.log("  tier " + (i + 1) + " finalLocation chars =", n, n < 9 ? "⚠️ WARNING: 9글자 이상 추천 (placeholder 라면 괜찮아요)" : "ok");
  });
  const confession = "사실 어젯밤의 나는… 처음부터 공주님이랑 같이 이 쪽지들을 따라가고 싶었던 것 같아.";
  if (!src.includes(confession)) throw new Error("confession line missing");
  if (/maxWrong:\s*3,\s*\/\/ 💔|badEnding|lastChanceWarning/.test(src)) throw new Error("old bad ending leftovers in game.ts");
}
