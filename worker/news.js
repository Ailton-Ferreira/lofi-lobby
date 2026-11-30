// News board: what is new in the game (the repository's merged pull requests, read from GitHub with the
// contributor counts) and the admins' announcements. Pure helpers here; the room keeps both in its storage
// and serves them at GET /api/news (worker/index.js). ADR 022.

export const NEWS_PRS = 40; // merged pull requests kept, newest first
export const NOTICES = 10; // announcements kept, newest first
export const NOTICE_MAX = 280; // characters in an announcement
export const NEWS_FRESH_MS = 10 * 60_000; // the list is read from GitHub again after this long, when someone opens it

const LOGIN = /^[A-Za-z0-9-]{1,39}$/;
// control characters and the invisible ones that could hide or reorder text
const HIDDEN = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/g;

/** A line of text from outside: no control or invisible characters, spaces folded, at most `max` long. */
export const cleanLine = (s, max) => (typeof s === "string" ? s.replace(HIDDEN, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * A pull request's title as players read it: without the conventional-commit prefix ("feat(ui): ").
 * @param {string} raw
 */
export function prTitle(raw) {
  const t = cleanLine(raw, 160).replace(/^[a-z]+(\([^)]{0,40}\))?!?:\s*/i, "");
  return t ? t[0].toUpperCase() + t.slice(1) : "";
}

/**
 * The merged pull requests of a page (or pages) of GitHub's list, newest first.
 * @param {any[]} pulls GET /repos/{repo}/pulls?state=closed items
 * @returns {{n: number, title: string, login: string, at: number}[]}
 */
export function mergedPulls(pulls) {
  const out = [];
  for (const pr of Array.isArray(pulls) ? pulls : []) {
    const at = Date.parse(pr?.merged_at || "");
    const login = typeof pr?.user?.login === "string" ? pr.user.login : "";
    const n = pr?.number;
    if (!Number.isFinite(at) || !LOGIN.test(login) || !Number.isSafeInteger(n) || n < 1) continue;
    const title = prTitle(pr.title);
    if (title) out.push({ n, title, login, at });
  }
  return out.sort((a, b) => b.at - a.at || b.n - a.n).slice(0, NEWS_PRS);
}

/**
 * An announcement as stored, or null if there is nothing to say.
 * @param {unknown} text @param {number} now
 */
export function newNotice(text, now) {
  const t = cleanLine(text, NOTICE_MAX);
  if (!t) return null;
  return { id: "n" + now.toString(36) + Math.random().toString(36).slice(2, 6), text: t, at: now };
}

/**
 * GitHub's webhook signature (X-Hub-Signature-256: "sha256=<hex>") checked against the shared secret.
 * @param {string} secret @param {string} body the raw request body @param {string | null} header
 */
export async function webhookSigned(secret, body, header) {
  if (!secret || typeof header !== "string" || !/^sha256=[0-9a-f]{64}$/.test(header)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const sig = new Uint8Array(header.slice(7).match(/../g).map((h) => parseInt(h, 16)));
  return crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(body)); // constant time
}
