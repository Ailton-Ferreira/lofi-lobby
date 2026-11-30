# ADR 022: The Lobby Gazette: a newsstand with merged pull requests and admin notices

|              |                 |
| ------------ | --------------- |
| **Status**   | Accepted        |
| **Date**     | 2026-11-30      |
| **Deciders** | Yudi Ganeko     |

## Context

The game changes almost every day, and every change is a pull request someone made. Players had no way to see what is new or who made it, and the admin had no way to tell everyone something (maintenance, an event) except typing in the chat, which scrolls away.

## Decision

- **A place in the town, not a menu button.** A newsstand stands by the pond (`createNewsstand` in `src/news.js`); **E** in front of it opens the paper and **E**, Esc or a click outside puts it down. A gold marker turns over the stand while there is something you haven't read (`news-seen` in `localStorage`). The stand has a lantern lit with the town's lamps.
- **A newspaper, with a look of its own.** `#news` is a sheet of newsprint on a stack of copies (the message wall is cork and paper notes; this is ink on cream with one red): a masthead, the newest pull request as the front-page story, the rest in two columns read across.
- **A banner per story.** The first image of a pull request's description is its banner (`prBanner` in `worker/news.js`), only when it was uploaded to GitHub (`github.com/user-attachments/assets/…`, `user-images.githubusercontent.com`); any other address is dropped by the room, and the browser checks the host again. No banner, no picture.
- **One paper, two lists.** The admins' **notices** first, then **new in the game**, one row per merged pull request with its title, a link to it, and its author's avatar and name. The name and avatar open the author's **profile in the game** when they have an account (the room looks the login up in D1 and adds `account` to the row); without one, their GitHub profile.
- **The pull requests come from the read we already do.** The room reads the repository's closed pull requests for the contributor counts (`readContributors` in `worker/index.js`). The same pages now also give the news: the merged ones, newest first, the last 40 (`mergedPulls` in `worker/news.js`), kept in the room's storage (`news-prs`). Titles lose their conventional-commit prefix (`feat(ui): `).
- **Fresh without hammering GitHub.** `GET /api/news` answers at once from storage and, when the list is older than 10 minutes (or from another deploy), reads GitHub again in the background, at most once per 10 minutes (the same retry gate as the counts). When the newest merged pull request changes, the room sends `{ t: "news" }` and open boards read again.
- **Right away, when set up.** With the optional Worker secret `GITHUB_WEBHOOK_SECRET` and a repository webhook for pull requests to `/api/github`, a merge is read at once. The body is accepted only with GitHub's `X-Hub-Signature-256` HMAC (checked by `crypto.subtle.verify`, constant time); without the secret the route answers 404.
- **Announcements are admin only.** `notice` and `notice-del` over the WebSocket carry the admin password and go through the same check and lockout as the other admin commands. The text is one line, at most 280 characters, with control and invisible characters removed; the last 10 are kept (`notices`). A new one shows to everyone online as a strip of the paper at the top of the screen.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| A webhook only | Needs setup on GitHub; a missed delivery would leave the board behind. Polling is the base, the webhook only makes it faster. |
| A `CHANGELOG.md` read by the client | Written by hand, in English prose, and not who made each change. |
| Announcements as pinned wall notes | The wall is the players'; mixing the admin's notices into it hides them among the notes. |

## Consequences

- Every merged pull request shows up without anyone writing it: the title is what players read, so titles should be written for them.
- Avatars load from `github.com/<login>.png` in the player's browser (no referrer).
- An author's account is linked to their GitHub login for everyone. Elsewhere the game shows only the number and keeps the login to its owner (unless they tick GitHub on their profile); for contributors the board makes that link public, on purpose, so the people who build the game are found in it.
- The admin types the announcement in the board itself; the server never trusts the client's claim to be admin.
