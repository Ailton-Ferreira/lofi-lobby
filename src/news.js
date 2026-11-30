// News board: the admins' announcements and what is new in the game (each merged pull request, with a
// link to it and to its author's profile in the game, or on GitHub without an account). The room serves
// both at GET /api/news and says
// { t: "news" } when either changes (worker/news.js, ADR 022). Opened by the newspaper button in the
// top card or the B key; a dot on the button marks something you haven't seen.
import "./news.css";

const $ = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
const LOGIN = /^[A-Za-z0-9-]{1,39}$/;
const REPO = /^[\w.-]{1,100}\/[\w.-]{1,100}$/;

// "3 hours ago", "2 days ago", or the date once it is old
export function ago(at, now = Date.now()) {
  const s = Math.max(0, (now - at) / 1000);
  if (s < 60) return "just now";
  const [n, unit] = s < 3600 ? [s / 60, "minute"] : s < 86400 ? [s / 3600, "hour"] : s < 86400 * 30 ? [s / 86400, "day"] : [0, ""];
  if (!unit) return new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  const k = Math.floor(n);
  return `${k} ${unit}${k === 1 ? "" : "s"} ago`;
}

/**
 * @param {{ adminPassword: () => string, send: (msg: object) => boolean, openProfile: (n: number) => void }} deps
 */
export function setupNews({ adminPassword, send, openProfile }) {
  const button = document.querySelector("#news-btn");
  const dot = button.querySelector("i");
  const panel = $("div");
  panel.id = "news";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "news");
  const card = $("div", "card");
  const head = $("header");
  head.append($("b", "", "news"), $("small", "", "what's new in the lobby"));
  const close = $("button", "close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "close");
  head.append(close);
  const body = $("div", "body");
  card.append(head, body);
  panel.append(card);
  document.body.append(panel);
  const toast = $("button", "", "");
  toast.id = "news-toast";
  toast.type = "button";
  toast.hidden = true;
  document.body.append(toast);

  let data = { repo: "", prs: [], notices: [] };
  let seen = 0;
  try { seen = Number(localStorage.getItem("news-seen")) || 0; } catch {}
  const newest = () => Math.max(data.prs[0]?.at || 0, data.notices[0]?.at || 0);
  const markDot = () => dot.classList.toggle("on", newest() > seen && panel.hidden);

  async function load() {
    try {
      const r = await fetch("/api/news", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      data = {
        repo: typeof d.repo === "string" && REPO.test(d.repo) ? d.repo : "",
        prs: Array.isArray(d.prs) ? d.prs : [],
        notices: Array.isArray(d.notices) ? d.notices : [],
      };
      markDot();
      if (!panel.hidden) draw();
    } catch {}
  }

  const isAdmin = () => !!adminPassword();
  function draw() {
    body.replaceChildren();
    // announcements: the admins', newest first; the admin writes and takes them down here
    if (data.notices.length || isAdmin()) {
      const sec = $("section", "notices");
      sec.append($("h3", "", "announcements"));
      if (isAdmin()) {
        const form = $("form", "compose");
        const text = $("textarea");
        text.maxLength = 280;
        text.rows = 2;
        text.placeholder = "write an announcement for everyone…";
        const post = $("button", "", "post");
        post.type = "submit";
        form.append(text, post);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const t = text.value.trim();
          if (!t) return;
          if (send({ t: "notice", text: t, password: adminPassword() })) text.value = "";
        });
        // keys typed here are text, not the game's shortcuts
        text.addEventListener("keydown", (e) => e.stopPropagation());
        sec.append(form);
      }
      for (const n of data.notices) {
        const item = $("article", "notice");
        item.append($("p", "", n.text), $("small", "", ago(n.at)));
        if (isAdmin()) {
          const del = $("button", "del", "×");
          del.type = "button";
          del.setAttribute("aria-label", "take this announcement down");
          del.title = "take it down";
          del.addEventListener("click", () => send({ t: "notice-del", id: n.id, password: adminPassword() }));
          item.append(del);
        }
        sec.append(item);
      }
      body.append(sec);
    }
    // what's new: each merged pull request, its link, and who made it (their profile in the game, if they have an account)
    const sec = $("section", "prs");
    sec.append($("h3", "", "new in the game"));
    if (!data.prs.length) sec.append($("p", "empty", "nothing yet: the list comes from GitHub, give it a minute"));
    for (const pr of data.prs) {
      if (!LOGIN.test(pr.login) || !Number.isSafeInteger(pr.n)) continue;
      const item = $("article", "pr");
      const who = `https://github.com/${pr.login}`;
      const account = Number.isSafeInteger(pr.account) && pr.account >= 0 ? pr.account : -1;
      // the author: a button to their profile in the game, or a link to GitHub without an account
      const author = (cls, child) => {
        const el = account >= 0 ? $("button", cls) : $("a", cls);
        if (account >= 0) {
          el.type = "button";
          el.title = `@${pr.login}'s profile in the game`;
          el.addEventListener("click", () => openProfile(account));
        } else {
          el.href = who;
          el.target = "_blank";
          el.rel = "noopener noreferrer";
          el.title = `@${pr.login} on GitHub`;
        }
        el.append(child);
        return el;
      };
      const img = $("img");
      img.src = `${who}.png?size=64`;
      img.alt = "";
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      const face = author("face", img);
      const text = $("div", "text");
      const title = $("a", "title", pr.title);
      title.href = data.repo ? `https://github.com/${data.repo}/pull/${pr.n}` : who;
      title.target = "_blank";
      title.rel = "noopener noreferrer";
      const meta = $("small");
      const by = author("by", "@" + pr.login);
      meta.append(`#${pr.n} · by `, by, ` · ${ago(pr.at)}`);
      text.append(title, meta);
      item.append(face, text);
      sec.append(item);
    }
    body.append(sec);
  }

  function open() {
    panel.hidden = false;
    button.classList.add("on");
    toast.hidden = true;
    draw();
    load();
    seen = Math.max(Date.now(), newest());
    try { localStorage.setItem("news-seen", String(seen)); } catch {}
    markDot();
  }
  function hide() {
    panel.hidden = true;
    button.classList.remove("on");
  }
  const toggle = () => (panel.hidden ? open() : hide());
  button.addEventListener("click", toggle);
  close.addEventListener("click", hide);
  panel.addEventListener("pointerdown", (e) => e.target === panel && hide()); // outside the card
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) return hide();
    const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if (!typing && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "b") toggle();
  });
  toast.addEventListener("click", open);

  let toastTimer = 0;
  load();
  return {
    // the room says the board changed: read it again; a new announcement also shows for a while
    changed(notice) {
      load();
      if (!notice?.text || !panel.hidden) return;
      toast.replaceChildren($("b", "", "announcement"), $("span", "", notice.text));
      // at the top of the stack of invites and notices (src/social.js), so they don't cover each other
      (document.querySelector("#invites") || document.body).prepend(toast);
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => (toast.hidden = true), 12000);
    },
    open,
  };
}
