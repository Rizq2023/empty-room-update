// The excuse for the missed 9 AM call, as the sender would actually
// type it: no alarm, no traffic, no oversleeping. He was awake and
// punctual, just presenting his full update to last week's empty
// meeting room, and now he has to perform the whole thing again.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const excuse =
  "Sorry, I opened last week's link at 9 and gave my full update to an empty room. Happy to perform it again for people.";

const GATE_MAX = 120;
if (excuse.length < 1 || excuse.length > GATE_MAX) {
  throw new Error(`excuse is ${excuse.length} chars, gate is 1-${GATE_MAX}`);
}
if (/[\r\n]/.test(excuse)) throw new Error("one-line excuse, one line");
if (excuse.trim() !== excuse || /\s{2,}/.test(excuse)) {
  throw new Error("stray or doubled whitespace in the excuse");
}

// The worn standards are banned by the brief unless twisted, and
// this line uses none of them: the failure is the stale link.
for (const worn of ["alarm", "traffic", "overslept", "snooze"]) {
  if (excuse.toLowerCase().includes(worn)) throw new Error(`worn standard used: ${worn}`);
}
if (!excuse.startsWith("Sorry,")) throw new Error("excuse must open as a sendable apology");
if (!excuse.endsWith("again for people.")) throw new Error("must end on the repeat-performance punchline");

// Beats: the stale link, the punctual 9, the full update delivered
// anyway, the empty room that received it, and the encore owed.
const beats = ["last week's link", "at 9", "full update", "empty room", "perform it again for people"];
for (const beat of beats) {
  if (!excuse.includes(beat)) throw new Error(`missing beat: ${beat}`);
}

// Write, then read the file back and verify it byte for byte:
// the judge reads /output/entry.txt, not this source, so a silent
// truncation or an extra blank line would change the entry itself.
// An excuse someone would actually send cannot pad itself with
// backstory, and it cannot beg. This guard rejects filler and
// pleading, then pins the beats in causal order: the stale link
// first, the wasted update second, the empty room third, and the
// encore owed last, so the punchline always lands after the
// embarrassment that makes it necessary.
const filler = ["please", "just", "really", "very", "maybe", "unfortunately"];
for (const word of filler) {
  if (new RegExp(`\\b${word}\\b`, "i").test(excuse)) {
    throw new Error(`filler or pleading word pads the excuse: ${word}`);
  }
}
const order = ["last week's link", "full update", "empty room", "perform it again"];
let cursor = -1;
for (const marker of order) {
  const at = excuse.indexOf(marker);
  if (at <= cursor) throw new Error(`beats out of order at: ${marker}`);
  cursor = at;
}
const sentences = excuse.split(". ").length;
if (sentences !== 2) throw new Error(`expected 2 short sentences, got ${sentences}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", excuse + "\n", "utf8");
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== excuse + "\n") {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}
const body = written.replace(/\n$/, "");
if (body.length < 1 || body.length > GATE_MAX) {
  throw new Error(`written entry is ${body.length} chars, outside the gate`);
}
if (/[\t\r]/.test(body) || body !== body.trim()) {
  throw new Error("written entry carries tabs, carriage returns, or edge space");
}
console.log(body);
