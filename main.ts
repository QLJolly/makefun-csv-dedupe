import { mkdirSync, writeFileSync } from "node:fs";

// The entry text: a complete main.mjs CSV dedupe program (<=1000 chars).
const entry = String.raw`// main.mjs - node main.mjs <id>: /input/<id>.in -> /output/<id>.out
import { readFileSync, writeFileSync } from "node:fs";
const id = process.argv[2];
const text = readFileSync("/input/" + id + ".in", "utf8");

// Whole-line rows need no CSV parsing: one indexOf scan (no lines
// array), one Set probe/row, one join, one write: average O(n),
// memory for unique rows only. Ending at a final newline ignores
// one trailing empty line.
const seen = new Set(), out = [];
let header = true;
for (let start = 0; start < text.length;) {
  let end = text.indexOf("\n", start);
  if (end < 0) end = text.length;
  const row = text.slice(start, end);
  if (header) { out.push(row); header = false; } // header once, unchanged
  else {
    const n = seen.size;
    seen.add(row); // size grows only on a first occurrence, order kept
    if (seen.size !== n) out.push(row);
  }
  start = end + 1;
}
writeFileSync("/output/" + id + ".out", out.length ? out.join("\n") + "\n" : "");
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry);
