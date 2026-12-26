import test from "node:test";
import assert from "node:assert/strict";
import { byteRange } from "../src/byte-range.js";
test("Local media handles probe, open, suffix, excessive and unsatisfiable byte ranges", async () => {
  for (const [range, status, body, part] of [
    ["bytes=0-1", 206, "ab", "bytes 0-1/6"],
    ["bytes=3-", 206, "def", "bytes 3-5/6"],
    ["bytes=-2", 206, "ef", "bytes 4-5/6"],
    ["bytes=4-80", 206, "ef", "bytes 4-5/6"],
    ["bytes=-20", 206, "abcdef", "bytes 0-5/6"],
    ["bytes=7-9", 416, "", "bytes */6"],
    ["bytes=-0", 416, "", "bytes */6"],
    ["bytes=4-1", 416, "", "bytes */6"],
    ["bytes=1-2,4-4", 200, "abcdef", null],
    ["units=1-2", 200, "abcdef", null],
  ]) {
    const r = await byteRange(
      new Response("abcdef", { headers: { "Content-Type": "video/mp4" } }),
      range,
    );
    assert.equal(r.status, status, range);
    assert.equal(r.headers.get("Content-Range"), part);
    if (status === 206) {
      assert.equal(r.headers.get("Content-Type"), "video/mp4");
      assert.equal(r.headers.get("Content-Length"), String(body.length));
    }
    assert.equal(await r.text(), body, range);
  }
});
