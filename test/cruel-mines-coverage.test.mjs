// Run with: npm test
// The coverage summary is derived from every recorded input, not maintained by hand.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { analyze } from "../games/cruel-mines/record.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const casesDir = path.join(root, "games", "cruel-mines", "cases");

test("cruel-mines coverage reports the smallest and largest recorded boards", () => {
  let boards = 0;
  let smallest = null;
  let largest = null;
  for (const file of fs.readdirSync(casesDir).filter((name) => name.endsWith(".json.gz")).sort()) {
    const packed = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(casesDir, file))));
    const coverage = analyze(packed.trace, packed.inputs);
    boards += coverage.boards;
    if (coverage.smallestBoard) {
      const area = coverage.smallestBoard.w * coverage.smallestBoard.h;
      if (!smallest || area < smallest.w * smallest.h) smallest = coverage.smallestBoard;
    }
    if (coverage.largestBoard) {
      const area = coverage.largestBoard.w * coverage.largestBoard.h;
      if (!largest || area > largest.w * largest.h) largest = coverage.largestBoard;
    }
  }
  assert.equal(boards, 41);
  assert.deepEqual(smallest, { w: 2, h: 1 });
  assert.deepEqual(largest, { w: 30, h: 30 });
});
