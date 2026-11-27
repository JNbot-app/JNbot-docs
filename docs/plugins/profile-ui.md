---
sidebar_position: 7
title: Profile UI plugins
description: Customize the player details drawer with cards, badges, KPIs, and external stats
---

# Profile UI plugins

Clicking a player name anywhere in JNbot (chat, player list, or recordings) opens the **player drawer**. A Profile UI plugin controls what that drawer displays for a server profile.

Attach a Profile UI plugin in the **Profile UI** optional section of the [profile wizard](../profiles/setup.md#4-optional-sections). Without one, JNbot uses its built-in layout.

:::tip Live preview
Both the profile wizard and the code editor show a live preview of the drawer for any saved alt, so you can iterate without joining a server.
:::

## Structure of a Profile UI plugin

A Profile UI plugin is a single JavaScript or TypeScript file with an async `main(args)` function that builds a page using `ProfileBuilder` and returns `p.build()`.

```js
async function main(args) {
  const p = new ProfileBuilder().player({ username: args.username })

  p.identity("left")
    .badge("Verified", "emerald")
    .count("level", 42)

  return p.build()
}
```

Returned pages are validated and sanitized before rendering. Unknown fields, invalid values, and oversized lists are dropped silently rather than crashing the drawer.

## Input: `args`

`args` is a read-only snapshot of the player being viewed:

| Field | Description |
| --- | --- |
| `server` | Active server profile ID (for example, `"jartexnetwork"`). |
| `username` | In-game name being viewed. May be a stranger, not one of your alts. |
| `alt` | Alt info (`username`, `premium`, `UID`, `email`) if yours, otherwise `null`. |
| `serverAltInfo` | Saved per-server `ranks` and `gkits` by gamemode if yours, otherwise `null`. Passwords are never included. |
| `stats` | Local stats (`joinCount`, `lastJoined`, `playTime`, `createdOn`) if yours, otherwise `null`. |
| `profile` | Server profile metadata and per-gamemode rank/GKit catalog (prices and colors). |
| `fetch` | Restricted HTTP client for public stats APIs. |

:::caution Guard for non-alts
`alt`, `serverAltInfo`, and `stats` are `null` whenever the clicked player is not one of your saved alts. Always check before reading them.
:::

### Fetching external APIs

`args.fetch(url)` supports `http`/`https` URLs only, caps responses at **1 MiB**, and times out after **6 seconds**. It resolves to `{ status, ok, text, json }` where `json` is auto-parsed for `application/json` responses (otherwise `null`).

```js
const res = await args
  .fetch("https://stats.example.net/api/profile/" + encodeURIComponent(args.username))
  .catch(() => null)
const data = res?.ok && res.json ? res.json : {}
```

**Best practice:** When querying multiple endpoints, run them in parallel with `Promise.all` and attach `.catch(() => null)` to each call so one slow or failing API never stalls the entire drawer.

## Building sections with `ProfileBuilder`

Start with `.player(data)` to set the header:

| Field | Notes |
| --- | --- |
| `username` | Required. In-game username. |
| `skinUrl` | Optional body skin URL (defaults to crafthead.net). |
| `displayName` | Optional display name override. |
| `displayRank` | Optional highlighted rank pill before the name. |

Then add sections to the `'left'` (default) or `'right'` column:

| Method | Renders |
| --- | --- |
| `.identity(col)` | Badges (`.badge(label, tone?, icon?)`) and headline counts (`.count(label, value)`). |
| `.kpis(col)` | Large KPI tiles via `.item(label, value, { icon?, tone? })`. Icons: `money`, `hash`, `clock`, `star`, `trophy`, `bolt`. |
| `.stats(col)` | Gamemode-switchable stat rows via `.gamemode(id, label, { icon?, accent? }).add(label, value, { rank?, delta? })` and `.selected(id)`. |
| `.ranks(col)` | Rank pills via `.add(name, server?, tone?, { emphasis?: 'high' \| 'low' })`. |
| `.gkits(col)` | GKit tags grouped by gamemode via `.group(gamemode, names[])`. |
| `.userList(title, col)` | Clickable player list via `.add(username, { online?, extra? })` (clicking a row opens that player's drawer). |

Available color tones: `amber`, `emerald`, `rose`, `indigo`, `sky`, `purple`, `slate`, `red`, `cyan`.

## Complete example

```js
async function main(args) {
  const { username, stats, fetch } = args

  const res = await fetch(
    "https://stats.example.net/api/profile/" + encodeURIComponent(username),
  ).catch(() => null)
  const data = res?.json ?? {}

  const p = new ProfileBuilder().player({
    username,
    displayRank: data.rank,
    skinUrl: "https://crafthead.net/armor/body/" + encodeURIComponent(username),
  })

  const id = p.identity("left")
  if (data.email_verified) id.badge("Email verified", "emerald")
  id.count("level", data.level ?? "-").count("friends", (data.friends || []).length)

  const kpi = p.kpis("right").item("network level", `Lvl ${data.level ?? "-"}`, {
    icon: "star",
    tone: "amber",
  })
  if (stats) {
    kpi.item("times joined", String(stats.joinCount ?? 0), { icon: "hash", tone: "emerald" })
  }

  const s = p.stats("right")
  s.gamemode("kitpvp", "KitPvP", { icon: "🗡️", accent: "#f0a23b" })
    .add("Kills", "12,847", { rank: "#142", delta: "+318" })
    .add("Deaths", "3,201")
  s.selected("kitpvp")

  if (data.friends?.length) {
    const friends = p.userList(`Friends (${data.friends.length})`, "left")
    for (const f of data.friends) friends.add(f.username, { online: f.online })
  }

  return p.build()
}
```

## Sandbox and limits

Profile UI plugins run in a restricted sandbox with no filesystem access and no Node modules. Network calls must go through `args.fetch`. If your code throws or times out, errors appear in the preview's log panel.

| Limit | Cap |
| --- | --- |
| Total run time | 5 seconds |
| Sections per page | 24 |
| KPI items / Badges | 8 each |
| Ranks | 24 |
| Stat gamemodes / rows per gamemode | 16 / 12 |
| User-list rows | 80 |
| GKit groups / items per group | 16 / 24 |
