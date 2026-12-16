import { readFileSync } from "node:fs";
// 퍼즐 논리 검증 (node scripts/check-puzzles.mjs)
const gameAll = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
const puzzleBlock = (id) => {
  const i = gameAll.indexOf('id: "' + id + '"');
  if (i < 0) throw new Error("puzzle " + id + " not found");
  const j = gameAll.indexOf("note: {", i);
  return gameAll.slice(i, j);
};
const answersOf = (id) => puzzleBlock(id).match(/answers:\s*\[([^\]]*)\]/)[1].match(/"([^"]*)"/g).map((x) => x.slice(1, -1));

// ---------------------------------------------------------------
// 🔄 장소 H 순환 숫자: 각 자리 숫자를 제곱해 더하고 1을 더하면 다음 숫자
// ---------------------------------------------------------------
{
  const f = (n) => String(n).split("").reduce((a, d) => a + Number(d) * Number(d), 1);
  const ring = ["6", "37", "59", "?", "51", "27", "54", "42", "21"];
  const vis = puzzleBlock("p8-matchsticks").match(/type: "ring", items: (\[[^\]]*\])/)[1];
  if (JSON.stringify(JSON.parse(vis)) !== JSON.stringify(ring)) throw new Error("H ring items differ from expected");
  const seq = [6];
  for (let i = 0; i < 9; i++) seq.push(f(seq[i]));
  const answer = seq[3];
  console.log("number cycle:", seq.join(" -> "), "| ? =", answer, "| game answers =", answersOf("p8-matchsticks").join("/"));
  if (seq[9] !== 6) throw new Error("cycle does not return to 6");
  for (let i = 0; i < ring.length; i++) {
    const shown = ring[(i + 1) % ring.length];
    if (shown !== "?" && Number(shown) !== seq[i + 1]) throw new Error("ring step " + ring[i] + " -> " + shown + " breaks the rule");
    if (ring[i] !== "?" && f(Number(ring[i])) !== seq[i + 1]) throw new Error("rule mismatch at " + ring[i]);
  }
  if (answer !== 107 || !answersOf("p8-matchsticks").includes("107")) throw new Error("H answer must be 107");
}

// ---------------------------------------------------------------
// 🎄 장소 I 트리 네모 세기: 트리 안의 직사각형 중 합이 25인 것
// ---------------------------------------------------------------
{
  const rows = [[6], [7, 2, 3], [9, 1, 9, 3, 8], [3, 3, 2, 8, 5, 7, 6], [8], [7]];
  if (JSON.stringify(rows.map((r) => r.length)) !== JSON.stringify([1, 3, 5, 7, 1, 1])) throw new Error("tree shape");
  const cells = new Map();
  rows.forEach((row, r) => {
    const start = Math.floor((7 - row.length) / 2);
    row.forEach((v, i) => cells.set(r + "," + (start + i), v));
  });
  const found = [];
  let total = 0;
  for (let r1 = 0; r1 < 6; r1++) for (let r2 = r1; r2 < 6; r2++) for (let c1 = 0; c1 < 7; c1++) for (let c2 = c1; c2 < 7; c2++) {
    let ok = true, sum = 0;
    const desc = [];
    for (let r = r1; r <= r2 && ok; r++) {
      const line = [];
      for (let c = c1; c <= c2; c++) {
        if (!cells.has(r + "," + c)) { ok = false; break; }
        sum += cells.get(r + "," + c);
        line.push(cells.get(r + "," + c));
      }
      desc.push(line.join("+"));
    }
    if (ok) { total++; if (sum === 25) found.push(desc.join(" / ")); }
  }
  console.log("tree rectangles:", total, "total | sum=25:", found.length, found, "| game answers =", answersOf("p9-seats").join("/"));
  if (found.length !== 5) throw new Error("tree answer should be 5");
  if (!answersOf("p9-seats").includes("5")) throw new Error("I answer must be 5");
  // 컴포넌트가 쓰는 src/lib/tree.ts 의 데이터도 같은지
  const treeSrc = readFileSync(new URL("../src/lib/tree.ts", import.meta.url), "utf8");
  const tr = JSON.parse(treeSrc.match(/TREE_ROWS: number\[\]\[\] = (\[.*?\]);/)[1]);
  if (JSON.stringify(tr) !== JSON.stringify(rows)) throw new Error("tree.ts rows differ");
  if (!/TREE_TARGET = 25/.test(treeSrc)) throw new Error("tree target must be 25");
  if (/type: "matchsticks"|성냥개비/.test(gameAll)) throw new Error("matchstick leftovers in game.ts");
  if (/한 잔/.test(gameAll)) throw new Error("'한 잔' wording found");
}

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

// ---------------------------------------------------------------
// 🔒 장소 G 모양 자물쇠 검증 (정답 길이 4, 모양, 기회 7번, 채점 함수의 중복 처리)
// ---------------------------------------------------------------
// src/lib/lock.ts 와 같은 채점 로직 (스크립트는 .ts 를 직접 못 읽어서 여기 복사해 두고, 아래에서 원본과 같은지 확인해요)
const LOCK_SHAPES = ["circle", "triangle", "square", "star", "heart"];
function lockFeedback(guess, answer) {
  let exact = 0;
  const gLeft = {}, aLeft = {};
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
{
  // lock.ts 의 채점 함수가 바뀌면 여기서 알려줘요
  const lockSrc = readFileSync(new URL("../src/lib/lock.ts", import.meta.url), "utf8").replace(/\s+/g, " ");
  for (const frag of ["if (guess[i] === answer[i]) exact++;", "shape += Math.min(gLeft[k], aLeft[k] ?? 0);"]) {
    if (!lockSrc.includes(frag)) throw new Error("src/lib/lock.ts scoring changed; update the copy in check-puzzles.mjs: " + frag);
  }
}
{
  const src = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
  const g = src.slice(src.indexOf('kind: "lock"'));
  const block = g.slice(0, g.indexOf("note:"));
  const slots = Number(block.match(/slots:\s*(\d+)/)[1]);
  const maxTries = Number(block.match(/maxTries:\s*(\d+)/)[1]);
  const answer = JSON.parse(block.match(/answer:\s*(\[[^\]]*\])/)[1]);
  console.log("shape lock: slots =", slots, "maxTries =", maxTries, "answer =", answer.join(","));
  if (slots !== 4) throw new Error("lock slots must be 4");
  if (answer.length !== 4) throw new Error("lock answer must have 4 shapes");
  if (!answer.every((x) => LOCK_SHAPES.includes(x))) throw new Error("lock answer has an unknown shape");
  if (maxTries !== 7) throw new Error("lock maxTries must be 7");
  if (/kind: "maze"/.test(src)) throw new Error("maze puzzle still present");
  // [추측, 정답, 기대: [exact, shape]] — 중복 모양 포함
  const cases = [
    [["heart", "star", "heart", "circle"], ["heart", "star", "heart", "circle"], [4, 0]],
    [["circle", "triangle", "square", "star"], ["heart", "star", "heart", "circle"], [0, 2]],
    [["heart", "heart", "circle", "square"], ["heart", "star", "heart", "circle"], [1, 2]],
    [["heart", "heart", "heart", "heart"], ["heart", "star", "heart", "circle"], [2, 0]],
    [["circle", "circle", "circle", "circle"], ["heart", "star", "heart", "circle"], [1, 0]],
    [["circle", "heart", "star", "heart"], ["heart", "star", "heart", "circle"], [0, 4]],
    [["star", "star", "star", "star"], ["heart", "star", "heart", "circle"], [1, 0]],
    [["star", "heart", "circle", "heart"], ["heart", "star", "heart", "circle"], [0, 4]],
    [["square", "square", "square", "square"], ["heart", "star", "heart", "circle"], [0, 0]],
    [["heart", "star", "circle", "heart"], ["heart", "star", "heart", "circle"], [2, 2]],
    [["circle", "circle", "heart", "heart"], ["circle", "heart", "circle", "heart"], [2, 2]],
  ];
  for (const [gss, ans, [e, sh]] of cases) {
    const r = lockFeedback(gss, ans);
    if (r.exact !== e || r.shape !== sh) throw new Error("lockFeedback " + gss + " vs " + ans + " = " + JSON.stringify(r) + ", expected " + [e, sh]);
  }
  // 모든 조합에서 대칭성과 범위 확인 (5^4 x 5^4)
  const all = [];
  for (let n = 0; n < 625; n++) all.push([0, 1, 2, 3].map((k) => LOCK_SHAPES[Math.floor(n / 5 ** k) % 5]));
  for (const x of all) for (const y of all) {
    const f1 = lockFeedback(x, y), f2 = lockFeedback(y, x);
    if (f1.exact !== f2.exact || f1.shape !== f2.shape) throw new Error("lockFeedback not symmetric");
    if (f1.exact + f1.shape > 4 || f1.exact < 0 || f1.shape < 0) throw new Error("lockFeedback out of range");
  }
  console.log("shape lock: feedback tests ok (" + cases.length + " cases incl. duplicates, symmetric over all 625x625 pairs)");
}

// ---------------------------------------------------------------
// 🧊 장소 A 큐브 세기 검증 (game.ts 의 CUBE_HEIGHTS 를 읽어서 확인)
// ---------------------------------------------------------------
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
// ---------------------------------------------------------------
// 🔢 장소 J 6×6 스도쿠 검증 (규칙, 주어진 숫자, 정답이 하나뿐인지, 힌트가 맞는지)
// ---------------------------------------------------------------
{
  const src = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
  const jb = src.slice(src.indexOf('kind: "sudoku"'));
  const nums = (key) => JSON.parse(jb.match(new RegExp(key + ":\\s*(\\[[\\s\\S]*?\\])"))[1].replace(/\s+/g, "").replace(/,\]/g, "]"));
  const givens = nums("givens");
  const solution = nums("solution");
  const rows = (a) => [0, 1, 2, 3, 4, 5].map((r) => a.slice(r * 6, r * 6 + 6).join(" ")).join(" | ");
  const valid = (g) => {
    const ok = (arr) => arr.slice().sort().join("") === "123456";
    for (let r = 0; r < 6; r++) if (!ok(g.slice(r * 6, r * 6 + 6))) return false;
    for (let c = 0; c < 6; c++) if (!ok([0, 1, 2, 3, 4, 5].map((r) => g[r * 6 + c]))) return false;
    for (let b = 0; b < 6; b++) {
      const br = Math.floor(b / 2) * 2, bc = (b % 2) * 3, arr = [];
      for (let x = 0; x < 2; x++) for (let y = 0; y < 3; y++) arr.push(g[(br + x) * 6 + bc + y]);
      if (!ok(arr)) return false;
    }
    return true;
  };
  const countSolutions = (start, limit = 2) => {
    const g = start.slice();
    let cnt = 0;
    const fits = (i, v) => {
      const r = Math.floor(i / 6), c = i % 6;
      for (let k = 0; k < 6; k++) if (g[r * 6 + k] === v || g[k * 6 + c] === v) return false;
      const br = Math.floor(r / 2) * 2, bc = Math.floor(c / 3) * 3;
      for (let x = 0; x < 2; x++) for (let y = 0; y < 3; y++) if (g[(br + x) * 6 + bc + y] === v) return false;
      return true;
    };
    const go = () => {
      const i = g.indexOf(0);
      if (i < 0) { cnt++; return; }
      for (let v = 1; v <= 6 && cnt < limit; v++) if (fits(i, v)) { g[i] = v; go(); g[i] = 0; }
    };
    go();
    return cnt;
  };
  if (givens.length !== 36 || solution.length !== 36) throw new Error("sudoku grids must have 36 cells");
  if (!valid(solution)) throw new Error("sudoku solution breaks the rules");
  if (!givens.every((v, i) => v === 0 || v === solution[i])) throw new Error("sudoku givens do not match the solution");
  const nGivens = givens.filter((v) => v !== 0).length;
  const nSol = countSolutions(givens);
  const topEmpty = givens.slice(0, 6).filter((v) => v === 0).length;
  console.log("sudoku: givens =", nGivens, "| solutions =", nSol, "| top row empty cells =", topEmpty);
  console.log("  givens:  ", rows(givens));
  console.log("  solution:", rows(solution));
  if (nSol !== 1) throw new Error("sudoku must have exactly one solution");
  if (nGivens < 12 || nGivens > 14) throw new Error("sudoku should have 12~14 givens");
  // 힌트 "맨 윗줄에서 빈칸이 하나뿐인 곳부터 채워봐!" 가 이 판에서 참인지
  if (topEmpty !== 1) throw new Error("hint says the top row has exactly one empty cell, but it has " + topEmpty);
}

// ---------------------------------------------------------------
// 🎁 엔딩 단계 검증: 틀린 문제 수(0~10)를 빈틈/겹침 없이 덮는지, 단계마다 gift 가 있는지
// ---------------------------------------------------------------
{
  const src = readFileSync(new URL("../src/data/game.ts", import.meta.url), "utf8");
  const pz = src.slice(src.indexOf("puzzles: ["));
  const kinds = [...pz.matchAll(/kind: "(\w+)"/g)].map((m) => m[1]);
  if (kinds.length !== 10 || kinds[9] !== "sudoku") throw new Error("expected 10 puzzles with sudoku (J) last");
  // 이제 10문제 모두 틀릴 수 있어요
  const failable = kinds.filter((k) => ["text", "choice", "lock", "sudoku"].includes(k)).length;
  const eb = src.slice(src.indexOf("endings: ["), src.indexOf("puzzles: ["));
  const tiers = [...eb.matchAll(/minWrong:\s*(\d+),\s*maxWrong:\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const gifts = [...eb.matchAll(/gift:\s*"([^"]*)"/g)].map((m) => m[1]);
  console.log("endings: failable puzzles =", failable, "| tiers =", JSON.stringify(tiers));
  if (tiers.length < 1 || gifts.length !== tiers.length) throw new Error("each ending needs min/max and a gift");
  for (let w = 0; w <= failable; w++) {
    const hit = tiers.filter(([a, b]) => w >= a && w <= b).length;
    if (hit !== 1) throw new Error("wrong count " + w + " matches " + hit + " endings (must be exactly 1)");
  }
  if (tiers.some(([a, b]) => a > b || a < 0 || b > failable)) throw new Error("tier range out of 0.." + failable);
  gifts.forEach((g, i) => console.log("  tier " + (i + 1) + " gift =", g));
  if (/finalLocation|assemble/.test(src)) throw new Error("old fragment/finalLocation leftovers in game.ts");
  const confession = "사실 어젯밤의 나는… 처음부터 공주님이랑 같이 이 쪽지들을 따라가고 싶었던 것 같아.";
  if (!src.includes(confession)) throw new Error("confession line missing");
  if (/한 잔/.test(src)) throw new Error("'한 잔' wording found");
  if (/maxWrong:\s*3,\s*\/\/ 💔|badEnding|lastChanceWarning/.test(src)) throw new Error("old bad ending leftovers in game.ts");
}
