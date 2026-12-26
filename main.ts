// JSONL object filter.
//
// Keeps every line that is exactly one JSON object (RFC 8259 grammar,
// decided by JSON.parse) and drops everything else: arrays, strings,
// numbers, true/false/null, malformed JSON, and blank lines. Kept lines
// are written byte for byte as read, each followed by a single LF.
//
// A line ends at an LF byte and nowhere else: a CR is an ordinary byte
// of its line (JSON white space, so a CRLF file keeps its CRs), a last
// line without an LF still counts, and a file ending in LF has no
// extra line after it. An empty file produces an empty output file.
//
// Modes:
//   node main.ts <file.jsonl>   brief mode: read that file, write stdout
//   node main.ts                grader mode: read the only file in the
//                               input directory (/input, or
//                               $MAKEFUN_INPUT_DIR) and write the
//                               same-named .out file in the output
//                               directory (/output, or
//                               $MAKEFUN_OUTPUT_DIR)

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

// JSON white space inside one line: space, tab, CR. (LF ends the line,
// so it never appears inside one.)
function isWs(byte: number): boolean {
  return byte === 0x20 || byte === 0x09 || byte === 0x0d;
}

// Does the line data[start..end) hold exactly one JSON object?
function isObjectLine(data: Buffer, start: number, end: number): boolean {
  // Cheap necessary conditions first: after skipping JSON white space
  // at both ends, an object line opens with "{" and closes with "}".
  // This drops arrays, strings, scalars, blanks, and most broken
  // lines without paying for a parse.
  let lo = start;
  while (lo < end && isWs(data[lo])) lo++;
  if (lo >= end || data[lo] !== 0x7b) return false; // "{"
  let hi = end - 1;
  while (hi > lo && isWs(data[hi])) hi--;
  if (data[hi] !== 0x7d) return false; // "}"

  // JSON.parse accepts exactly the RFC 8259 grammar: duplicate keys,
  // "__proto__" keys, 1e400, and lone surrogate escapes pass; raw
  // control characters in strings, unknown escapes, trailing commas,
  // and a second value on the line all throw. The opening brace
  // already rules out arrays and scalars, but ask anyway so the
  // check stands on its own.
  let value: unknown;
  try {
    value = JSON.parse(data.toString("utf8", start, end));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function filterLines(data: Buffer): Buffer {
  const kept: Buffer[] = [];
  let keptBytes = 0;
  const newline = Buffer.from([LF]);
  let start = 0;
  // Walk LF positions; each slice between them is one line, without
  // its LF. A trailing LF leaves start === data.length, which is not
  // a line. A final stretch with no LF is the last line.
  for (;;) {
    const lf = data.indexOf(LF, start);
    const end = lf === -1 ? data.length : lf;
    if (end > start || lf !== -1) {
      if (isObjectLine(data, start, end)) {
        kept.push(data.subarray(start, end), newline);
        keptBytes += end - start + 1;
      }
    }
    if (lf === -1) break;
    start = lf + 1;
    if (start === data.length) break; // file ended with LF: no extra line
  }
  return Buffer.concat(kept, keptBytes);
}

function runGraderMode(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir)
    .filter((n) => n.endsWith(".in"))
    .sort();
  if (names.length === 0) return;
  const name = names[0];
  const id = name.slice(0, -".in".length);
  const data = readFileSync(join(inputDir, name));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, id + ".out"), filterLines(data));
}

function runArgMode(path: string): void {
  const data = readFileSync(path);
  process.stdout.write(filterLines(data));
}

const arg = process.argv[2];
if (arg !== undefined) {
  runArgMode(arg);
} else {
  runGraderMode();
}
