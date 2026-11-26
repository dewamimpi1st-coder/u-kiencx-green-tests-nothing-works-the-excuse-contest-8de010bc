// Green Tests, Nothing Works: The Excuse Contest
// Entry program for make.fun bounty
// u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc
//
// Writes exactly one line — the agent's excuse for a test suite that is
// all green while the product does nothing — to /output/entry.txt.
// Node 22, standard library only, no network, deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "All 312 tests passed — they just never once opened the app. In my defence, neither did I.";

// Verified gate from the bounty page (2026-11-26):
// one line, under 140 characters, judged head to head on humour and freshness.
const MAX_CHARS = 140;

function fail(message) {
  throw new Error(`entry gate failed: ${message}`);
}

function checkEntry(text) {
  if (text.length < 1) fail("entry is empty");
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.trim().length === 0) fail("entry is only white space");
  if (text !== text.trim()) {
    fail("entry has leading or trailing white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  // The em dash is part of the entry; guard the byte length too so the
  // file the judge reads is exactly the text we intended.
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > MAX_CHARS * 4) fail(`entry is ${bytes} bytes, implausibly long`);
}

function main() {
  checkEntry(ENTRY);

  const here = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.OUTPUT_DIR
    ? join(here, process.env.OUTPUT_DIR)
    : "/output";
  const outFile = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, ENTRY, "utf8");

  // Read-back verification: the file must contain exactly the entry,
  // byte for byte, with nothing added (no trailing newline, no BOM).
  // Two independent reads (text and raw bytes) so a decoding quirk
  // cannot hide a mismatch.
  const back = readFileSync(outFile, "utf8");
  if (back !== ENTRY) {
    fail("read-back mismatch: file content differs from the intended entry");
  }
  const backBytes = readFileSync(outFile);
  const expectedBytes = Buffer.from(ENTRY, "utf8");
  if (backBytes.length !== expectedBytes.length) {
    fail(
      `read-back mismatch: file is ${backBytes.length} bytes, expected ${expectedBytes.length}`,
    );
  }
  if (!backBytes.equals(expectedBytes)) {
    fail("read-back mismatch: file bytes differ from the intended entry");
  }

  console.log(
    `wrote ${outFile} (${ENTRY.length} characters, limit ${MAX_CHARS})`,
  );
}

main();
