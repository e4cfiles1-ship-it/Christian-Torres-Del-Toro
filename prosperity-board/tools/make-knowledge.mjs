// Rebuilds what the AI guide knows from the same files the page uses.
// Run after changing any file in src/data:  node tools/make-knowledge.mjs
import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}.json`, import.meta.url)));
const [squares, works, numbers] = ["squares", "works", "numbers"].map(read);
const src = readFileSync(new URL("../src/scenarios.ts", import.meta.url), "utf8");
const grab = (k) => [...src.matchAll(new RegExp(`^    ${k}: "(.*)",$`, "gm"))].map((m) => m[1]);
const [ids, titles, stories, decided, limits] = ["id", "title", "story", "decided", "limits"].map(grab);
const me = [...readFileSync(new URL("../src/Practice.tsx", import.meta.url), "utf8").matchAll(/^        <p>(.*)<\/p>$/gm)].map((m) => m[1]);
for (const e of read("education")) me.push(`${e.title}: ${e.text.join(" ")}`);
const text = `HOW CHRISTIAN CREATES (his own words, first person; quote or attribute to him, never speak as him)
${me.join("\n")}

THE BOARD
A season played on a real Monopoly board, in board order, two class days a week, one in person and one online. No money, no payment, no penalty. Real pay comes only from real shoots. Every square asks: What did this cost? To whom? Who decided?
Four sides: Self, Imagination, Relationships, Voice & Professionalism. Spin One is together, Spin Two is teams, Spin Three is each kid alone, Spin Four is written by the kids. On this page, passing GO moves you up to the next spin. Chance in Spins Two and Three is four reels: a policy or moment, the people it hit, the new policy or idea, and the cost.
99X is Christian's nonprofit for foster youth and children of incarcerated parents. 99X is 99 Arts.
Cameras: he lends his own gear. A kid either holds the loaner until the program ends, or books shoots and builds a camera fund to $250, then gets a camera to keep, and the loaner goes to the next kid.
Kids never have to photograph their home or family. Each kid chooses how to appear: a black figure with a changed voice, an AI render, a stand-in they create, or themselves.
One student didn't feel like painting a pot, so Christian asked what was making him feel uninspired or sad, and gave him the camera. He later photographed his peers. "Refusal of the assignment is not refusal of learning."
Elizabeth Magie patented The Landlord's Game in 1904 to teach how land monopoly enriches owners at everyone else's expense.

SCENARIOS (id: title. story)
${ids.map((id, i) => `${id}: ${titles[i]}. ${stories[i]} Who decided: ${decided[i]} Limits: ${limits[i]}`).join("\n")}

NUMBERS
${Object.values(numbers).map((n) => `${n.label}: ${n.value} ${n.unit}. ${n.year}. Source: ${n.source}`).join("\n")}

SQUARES
${squares.map((s) => `${s.n} ${s.property}: ${s.spins.map((x) => x.title).join(" / ")}. ${s.inClass}${s.spins.some((x) => x.note) ? " " + s.spins.map((x) => x.note).join(" / ") : ""}`).join("\n")}

KIDS' WORK (id: title. description)
${works.map((w) => `${w.id}: ${w.title}. ${w.text}`).join("\n")}`;
writeFileSync(new URL("../supabase/functions/_shared/knowledge.ts", import.meta.url), `// Made by tools/make-knowledge.mjs. Do not edit by hand.\nexport const SCENARIO_IDS: string[] = ${JSON.stringify(ids)};\nexport const WORK_IDS: string[] = ${JSON.stringify(works.map((w) => w.id))};\nexport const KNOWLEDGE = ${JSON.stringify(text)};\n`);
console.log(ids.length, titles.length, stories.length, decided.length, limits.length, "scenarios;", text.length, "characters");
