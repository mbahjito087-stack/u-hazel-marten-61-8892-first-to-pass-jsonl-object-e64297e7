# JSONL object filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/mbahjito087-stack/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/mbahjito087-stack/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Reads a JSON Lines file and writes back, unchanged and in order, only the
lines that are exactly one JSON object (RFC 8259 grammar). Arrays, strings,
numbers, `true`/`false`/`null`, malformed JSON, and blank lines are dropped.
Kept lines keep their exact bytes — spacing, key order, duplicate keys, and
even a trailing CR — with one LF after each. A line ends at LF only; a last
line without an LF still counts, and an empty file yields an empty output.

The filter works on raw bytes, pre-checks the opening and closing braces
before parsing, and lets `JSON.parse` decide the grammar, so a 20 MB /
100,000-line file is handled well inside the time limit.

## Run

```sh
node main.ts <file.jsonl>
```

With no argument it runs in grader mode: it reads the single
`/input/<id>.in` file and writes `/output/<id>.out` (the directories can be
overridden with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`). Requires
Node.js 22 or later; no dependencies.

---

Built for [make.fun](https://make.fun/?ref=2behakk4).
