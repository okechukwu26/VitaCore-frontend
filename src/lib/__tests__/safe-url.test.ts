import test from "node:test";
import assert from "node:assert/strict";
import { getSafeHttpUrl } from "../safe-url";

test("getSafeHttpUrl allows http and https URLs", () => {
  assert.equal(getSafeHttpUrl("https://example.com/doc.pdf"), "https://example.com/doc.pdf");
  assert.equal(getSafeHttpUrl("http://localhost:3000/file.png"), "http://localhost:3000/file.png");
});

test("getSafeHttpUrl blocks javascript:, data:, vbscript:, and invalid URLs", () => {
  assert.equal(getSafeHttpUrl("javascript:alert(1)"), undefined);
  assert.equal(getSafeHttpUrl("JAVASCRIPT:alert(document.cookie)"), undefined);
  assert.equal(getSafeHttpUrl("data:text/html,<script>alert(1)</script>"), undefined);
  assert.equal(getSafeHttpUrl("vbscript:msgbox(1)"), undefined);
  assert.equal(getSafeHttpUrl("not a url"), undefined);
  assert.equal(getSafeHttpUrl(""), undefined);
  assert.equal(getSafeHttpUrl(null), undefined);
});
