// "그래서 이게 뭔데" 문제 DB 검사
// 실행: node --experimental-strip-types scripts/check-guess.mjs
import { questions, pickQuestions, shuffleHintIds, QUESTIONS_PER_GAME } from "../src/data/guess/questions.ts";

const normalize = (s) => s.normalize("NFC").toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
const TIERS = {
  easy: { troll: 6, vague: 7, decisive: 2 },
  normal: { troll: 6, vague: 6, decisive: 3 },
  hard: { troll: 6, vague: 6, decisive: 3 },
};
const errors = [];
const fail = (q, msg) => errors.push(`${q.id} ${q.answer}: ${msg}`);

if (questions.length !== 65) errors.push(`expected 65 questions, got ${questions.length}`);

const ids = new Set();
const hintIds = new Set();
const accepted = new Map();
for (const q of questions) {
  if (ids.has(q.id)) fail(q, "duplicate question id");
  ids.add(q.id);

  for (const [tier, n] of Object.entries(TIERS[q.level])) {
    const got = q.hints.filter((h) => h.tier === tier).length;
    if (got !== n) fail(q, `${tier} hints = ${got} (need ${n})`);
  }

  const names = [q.answer, ...q.aliases].map(normalize).filter(Boolean);
  for (const name of names) {
    if (accepted.has(name)) fail(q, `answer/alias "${name}" also accepted by ${accepted.get(name)}`);
    accepted.set(name, q.id);
  }

  const texts = new Set();
  for (const h of q.hints) {
    if (hintIds.has(h.id)) fail(q, `duplicate hint id ${h.id}`);
    hintIds.add(h.id);
    if (!h.text.trim()) fail(q, `empty hint ${h.id}`);
    if (texts.has(h.text)) fail(q, `duplicate hint text "${h.text}"`);
    texts.add(h.text);
    const t = normalize(h.text);
    const leak = names.find((n) => n.length >= 2 && t.includes(n));
    if (leak) fail(q, `hint ${h.id} contains the answer "${leak}": ${h.text}`);
  }

  const chosung = q.hints.filter((h) => h.tier === "decisive" && h.text.startsWith("초성: "));
  if (chosung.length !== 1) fail(q, "needs exactly one decisive 초성 hint");

  const prefix = q.category === "job" ? "내 직업을 나쁘게 말하면, " : "나쁘게 말하면, ";
  const need = q.category === "job" ? 2 : 1;
  const bad = q.hints.filter((h) => h.text.startsWith(prefix));
  if (bad.length !== need || bad.some((h) => h.tier !== "vague")) fail(q, `needs ${need} vague "${prefix.trim()}" hints, got ${bad.length}`);
}

for (let i = 0; i < 200; i++) {
  const picked = pickQuestions();
  if (picked.length !== QUESTIONS_PER_GAME || new Set(picked.map((q) => q.id)).size !== QUESTIONS_PER_GAME) {
    errors.push("pickQuestions returned wrong or duplicate questions");
    break;
  }
}
for (const q of questions) {
  const order = shuffleHintIds(q);
  if (order.length !== 15 || new Set(order).size !== 15) {
    errors.push(`shuffleHintIds broken for ${q.id}`);
    break;
  }
}

const count = (key) =>
  Object.entries(questions.reduce((m, q) => ({ ...m, [q[key]]: (m[q[key]] ?? 0) + 1 }), {}))
    .map(([k, v]) => `${k} ${v}`)
    .join(", ");
console.log(`questions: ${questions.length} | hints: ${hintIds.size}`);
console.log(`category: ${count("category")}`);
console.log(`level: ${count("level")}`);
console.log(`sample game: ${pickQuestions().map((q) => q.answer).join(", ")}`);

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log("ok");
