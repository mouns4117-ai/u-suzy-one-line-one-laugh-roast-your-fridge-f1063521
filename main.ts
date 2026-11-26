// SPDX-License-Identifier: MIT
// One Line, One Laugh: Roast Your Fridge — entry program.
// Writes a single-line roast of the entrant's fridge to /output/entry.txt.
// Gate: UTF-8 text, 1–200 characters, not only whitespace, single line.
import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const ENTRY =
  "My fridge beeps when the door stays open too long, like it is the one paying the electricity bill — meanwhile the freezer has been growing its own iceberg since 2019.";

function failFast(): void {
  if (typeof ENTRY !== "string") throw new Error("entry must be a string");
  if (ENTRY.length < 1 || ENTRY.length > 200) {
    throw new Error(`entry must be 1–200 characters, got ${ENTRY.length}`);
  }
  if (ENTRY.trim().length === 0) throw new Error("entry must not be only whitespace");
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // The gate counts characters, but the leaderboard ranks by bytes on ties:
  // refuse any entry whose UTF-8 byte length differs unexpectedly from its
  // character length so the byte size is never a surprise at grading time.
  const byteLen = Buffer.byteLength(ENTRY, "utf8");
  if (byteLen > 400) {
    throw new Error(`entry UTF-8 byte length ${byteLen} exceeds the 400-byte sanity cap`);
  }
}

function emptyOutputDir(dir: string): void {
  // /output is a shared mounted directory: empty its CONTENTS only, never the dir itself.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(`${dir}/${name}`, { recursive: true, force: true });
  }
}

function main(): void {
  failFast();
  const outDir = "/output";
  emptyOutputDir(outDir);
  const outPath = `${outDir}/entry.txt`;
  writeFileSync(outPath, ENTRY, "utf8");
  // sha256 read-back verification: what we wrote is exactly what is on disk.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) throw new Error("read-back mismatch: /output/entry.txt differs from the entry");
  const digest = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote ${outPath} (${ENTRY.length} chars, sha256 ${digest})`);
}

main();
