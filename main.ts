// Quantum One-Liner Sprint
// u-adzinsyariif-quantum-one-liner-sprint-fbe18676
//
// Writes a single funny line, spoken about a quantum computer, to
// <output dir>/entry.txt, then verifies it against the competition gate
// before exiting:
//   - UTF-8 text, 1 to 280 characters
//   - not only whitespace
//   - exactly one line
// Any gate failure exits non-zero so the entry is never shipped invalid.
//
// Output directory: MAKEFUN_OUTPUT_DIR, defaulting to "output"
// (the grading sandbox mounts it as /output).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ONE_LINER =
  "I asked the quantum computer for one honest answer; it gave me every possible answer at once, then made me choose — so technically, I did the computing.";

const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ONE_LINER, "utf8");

// --- Verification stage (original, written for this entry) ---
// Re-read the file from disk instead of trusting the in-memory string,
// so a write failure or encoding problem is caught here, not by the grader.
const written = readFileSync(outPath, "utf8");

// 1. Length: 1..280 characters (the sealed gate counts characters).
if (written.length < 1 || written.length > MAX_CHARS) {
  fail(`length ${written.length} chars is outside 1..${MAX_CHARS}`);
}

// 2. The file must hold exactly what we intended to write.
if (written !== ONE_LINER) {
  fail("entry.txt on disk differs from the intended one-liner");
}

// 3. Non-empty after trimming whitespace.
if (written.trim().length === 0) {
  fail("entry is only whitespace");
}

// 4. Exactly one line: no newline or carriage-return characters anywhere.
if (/[\r\n]/.test(written)) {
  fail("entry contains a line break; it must be a single line");
}

// 5. Valid UTF-8 round-trip (the em dash must survive the write).
if (Buffer.from(written, "utf8").toString("utf8") !== written) {
  fail("entry is not valid UTF-8");
}

// 6. The joke must be about a quantum computer, not a stray string:
// a one-word sanity anchor so a future edit cannot swap the topic out.
if (!/quantum/i.test(written)) {
  fail("entry does not mention quantum computing");
}

// 7. Parent revision: no doubled spaces, no leading/trailing whitespace.
if (/ {2,}/.test(written)) {
  fail("entry contains doubled spaces");
}
if (written !== written.trim()) {
  fail("entry has leading or trailing whitespace");
}

console.log(`wrote ${outPath} (${written.length} chars, 1 line)`);
console.log(written);
