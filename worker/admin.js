// The admin's sessions (ADR 026). The password is checked once, on the login, and the browser gets a random
// session in a cookie no script can read. The room's storage keeps only a keyed hash of it and when it ends:
//   "admin-session:<hash>" -> time it ends (ms)
// The key of the hash is the password itself, so changing ADMIN_PASSWORD ends every session.

export const ADMIN_SESSION_MS = 7 * 24 * 60 * 60_000;
const MAX_SESSIONS = 10; // a new login past this ends the one closest to its end
const PREFIX = "admin-session:";
const COOKIE = "__Host-admin";
const TOKEN = /^[a-f0-9]{64}$/;
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

/** The session in a request's cookies, or "". */
export function sessionOf(req) {
  for (const part of (req.headers.get("Cookie") || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0 && part.slice(0, at).trim() === COOKIE) {
      const token = part.slice(at + 1).trim();
      return TOKEN.test(token) ? token : "";
    }
  }
  return "";
}

/** The Set-Cookie that gives the browser a session, or takes it away (token ""). */
export const sessionCookie = (token) =>
  `${COOKIE}=${token}; Path=/; Max-Age=${token ? ADMIN_SESSION_MS / 1000 : 0}; HttpOnly; Secure; SameSite=Strict`;

export class AdminSessions {
  constructor(storage, password) {
    this.storage = storage;
    this.password = password || "";
  }
  async key(token) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(this.password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return PREFIX + hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("admin-session|" + token)));
  }
  /** A new session, for whoever just showed the password. */
  async open(now = Date.now()) {
    await this.sweep(now);
    const open = [...(await this.storage.list({ prefix: PREFIX }))].sort((a, b) => a[1] - b[1]);
    for (const [key] of open.slice(0, Math.max(0, open.length - MAX_SESSIONS + 1))) await this.storage.delete(key);
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await this.storage.put(await this.key(token), now + ADMIN_SESSION_MS);
    return token;
  }
  /** The storage key of a session that still holds, or null. */
  async find(token, now = Date.now()) {
    if (!this.password || typeof token !== "string" || !TOKEN.test(token)) return null;
    const key = await this.key(token);
    return (await this.holds(key, now)) ? key : null;
  }
  /** Does the session with that storage key still hold? (a connection keeps the key, never the token) */
  async holds(key, now = Date.now()) {
    if (!this.password || typeof key !== "string" || !key.startsWith(PREFIX)) return false;
    return (await this.storage.get(key)) > now;
  }
  async close(token) {
    const key = await this.find(token);
    if (key) await this.storage.delete(key);
    return key;
  }
  /** Forgets the sessions that ended. */
  async sweep(now = Date.now()) {
    for (const [key, until] of await this.storage.list({ prefix: PREFIX })) if (!(until > now)) await this.storage.delete(key);
  }
}
