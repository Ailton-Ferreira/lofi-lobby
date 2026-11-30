// News board: what is new in the game (the repository's merged pull requests, read from GitHub with the
// contributor counts) and the admins' announcements. Pure helpers here; the room keeps both in its storage
// and serves them at GET /api/news (worker/index.js). ADR 022.

export const NEWS_PRS = 40; // merged pull requests kept, newest first
export const NOTICES = 10; // announcements kept, newest first
export const NOTICE_MAX = 280; // characters in an announcement
export const NEWS_FORMAT = 2; // what a stored list holds (2: banners); an older one is read again
export const NEWS_FRESH_MS = 10 * 60_000; // the list is read from GitHub again after this long, when someone opens it

const LOGIN = /^[A-Za-z0-9-]{1,39}$/;
// control characters and the invisible ones that could hide or reorder text
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;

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

// an image uploaded to GitHub in a pull request's description (dragged into the text box): the only
// hosts a banner may come from, so the paper never loads a picture from anywhere else
const UPLOAD = /https:\/\/(?:github\.com\/user-attachments\/assets\/[0-9a-f-]{36}|user-images\.githubusercontent\.com\/\d+\/[\w.-]{1,120}|github\.com\/[\w.-]{1,100}\/[\w.-]{1,100}\/assets\/\d+\/[0-9a-f-]{36})(?=["')\s>]|$)/;

/**
 * The banner of a pull request: the first image in its description, if it was uploaded to GitHub.
 * @param {unknown} body the description (Markdown) @returns {string} its address, or ""
 */
export function prBanner(body) {
  if (typeof body !== "string") return "";
  // the first image, in Markdown or as an <img> tag, whichever comes first
  const first = body.slice(0, 20000).match(/!\[[^\]]*\]\(\s*([^)\s]+)|<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)/i);
  const url = first ? first[1] || first[2] : "";
  return UPLOAD.test(url) && url.match(UPLOAD)[0] === url ? url : "";
}

/**
 * The merged pull requests of a page (or pages) of GitHub's list, newest first.
 * @param {any[]} pulls GET /repos/{repo}/pulls?state=closed items
 * @returns {{n: number, title: string, login: string, at: number, banner?: string}[]}
 */
export function mergedPulls(pulls) {
  const out = [];
  for (const pr of Array.isArray(pulls) ? pulls : []) {
    const at = Date.parse(pr?.merged_at || "");
    const login = typeof pr?.user?.login === "string" ? pr.user.login : "";
    const n = pr?.number;
    if (!Number.isFinite(at) || !LOGIN.test(login) || !Number.isSafeInteger(n) || n < 1) continue;
    const title = prTitle(pr.title);
    const banner = prBanner(pr.body);
    if (title) out.push({ n, title, login, at, ...(banner && { banner }) });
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
