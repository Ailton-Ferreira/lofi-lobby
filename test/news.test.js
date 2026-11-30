import { test } from "node:test";
import assert from "node:assert/strict";
import { NEWS_PRS, NOTICE_MAX, cleanLine, mergedPulls, newNotice, prTitle, webhookSigned } from "../worker/news.js";

test("a pull request's title loses its conventional-commit prefix and starts in capitals", () => {
  assert.equal(prTitle("feat(ui): collapsible commands card"), "Collapsible commands card");
  assert.equal(prTitle("fix!: no more double seats"), "No more double seats");
  assert.equal(prTitle("Christmas in town"), "Christmas in town");
  assert.equal(prTitle("  "), "");
  assert.equal(prTitle(42), "");
});

test("only merged pull requests with a real author make the news, newest first", () => {
  const prs = mergedPulls([
    { number: 1, title: "old", user: { login: "a" }, merged_at: "2026-11-01T00:00:00Z" },
    { number: 2, title: "closed, not merged", user: { login: "b" }, merged_at: null },
    { number: 3, title: "new", user: { login: "Some-One" }, merged_at: "2026-11-20T00:00:00Z" },
    { number: 4, title: "bad login", user: { login: "<script>" }, merged_at: "2026-11-21T00:00:00Z" },
    { number: -5, title: "bad number", user: { login: "c" }, merged_at: "2026-11-21T00:00:00Z" },
    null,
  ]);
  assert.deepEqual(prs.map((p) => [p.n, p.login, p.title]), [[3, "Some-One", "New"], [1, "a", "Old"]]);
  assert.equal(mergedPulls("nope").length, 0);
  const many = Array.from({ length: 90 }, (_, i) => ({ number: i + 1, title: "t", user: { login: "x" }, merged_at: new Date(i * 1000).toISOString() }));
  assert.equal(mergedPulls(many).length, NEWS_PRS);
});

test("an announcement is one clean line, never empty or too long", () => {
  assert.equal(newNotice("   \n ", 1), null);
  assert.equal(newNotice(null, 1), null);
  const n = newNotice("hello‮ there\n\nfriends", 1000);
  assert.equal(n.text, "hello there friends");
  assert.equal(n.at, 1000);
  assert.match(n.id, /^n[0-9a-z]+$/);
  assert.equal(newNotice("x".repeat(1000), 1).text.length, NOTICE_MAX);
  assert.equal(cleanLine("a\u0000b", 10), "a b");
});

test("GitHub's webhook counts only with the right signature", async () => {
  const body = JSON.stringify({ action: "closed" });
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("s3cret"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const hex = [...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  assert.equal(await webhookSigned("s3cret", body, "sha256=" + hex), true);
  assert.equal(await webhookSigned("other", body, "sha256=" + hex), false);
  assert.equal(await webhookSigned("s3cret", body + " ", "sha256=" + hex), false);
  assert.equal(await webhookSigned("s3cret", body, "sha1=" + hex), false);
  assert.equal(await webhookSigned("", body, "sha256=" + hex), false);
  assert.equal(await webhookSigned("s3cret", body, null), false);
});

test("a pull request's banner is its first picture, only when uploaded to GitHub", async () => {
  const { prBanner } = await import("../worker/news.js");
  const up = "https://github.com/user-attachments/assets/ce777c19-7708-4bbd-bd97-0cc485c4d91a";
  assert.equal(prBanner(`text\n![shot](${up})\n![two](https://github.com/user-attachments/assets/00000000-0000-0000-0000-000000000000)`), up);
  assert.equal(prBanner(`<img width="793" alt="x" src="${up}" />`), up);
  assert.equal(prBanner("![x](https://user-images.githubusercontent.com/123/abc-def.png)"), "https://user-images.githubusercontent.com/123/abc-def.png");
  assert.equal(prBanner("![x](https://evil.example/a.png)"), "");
  assert.equal(prBanner(`![x](https://evil.example/a.png) ![y](${up})`), ""); // the first one is what counts
  assert.equal(prBanner(`![x](${up}?x=<script>)`), "");
  assert.equal(prBanner("![x](javascript:alert(1))"), "");
  assert.equal(prBanner("no picture"), "");
  assert.equal(prBanner(null), "");
  assert.equal(mergedPulls([{ number: 7, title: "t", user: { login: "a" }, merged_at: "2026-11-01T00:00:00Z", body: `![b](${up})` }])[0].banner, up);
});
