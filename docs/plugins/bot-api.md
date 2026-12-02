---
sidebar_position: 2
title: Bot API
description: Connect bots, navigate gamemodes, query inventory windows, transfer items, and mine blocks
---

# Bot API

The `Bot` object controls a single Minecraft account. It wraps Mineflayer with login, gamemode navigation, window and item querying, item transfers, and pathfinding helpers.

Every connected bot also emits standard Mineflayer events (`spawn`, `chat`, `windowOpen`, `health`, and more) through `bot.on(event, handler)`.

## Connecting a bot

```mermaid
flowchart LR
    A[Bot.join] --> B[Connect]
    B --> C{login?}
    C -->|true| D[bot.login]
    C -->|false| E[Spawned]
    D --> E
    E --> F{gamemode?}
    F -->|set| G[bot.join gamemode]
    F -->|unset| H[Ready]
    G --> H
```

You can construct a `Bot` and call `.join()`, or do both in one call with `Bot.join(profile, options)`:

```js
const { Bot } = require("JNbot")

// Two-step form
const handle = new Bot({ username: "Zola" })
const bot = await handle.join({ gamemode: "skyblockdream", login: true })

// Single-call form
const bot2 = await Bot.join(
  {
    username: "Zola",
    host: "jartex.fun",
    version: "1.8.9",
  },
  {
    login: true,                // log in using credentials saved on the alt
    gamemode: "skyblockdream",  // navigate to this gamemode after spawn
    stopOnEnd: false,           // stop the whole script if the bot disconnects
    onEnd: () => {},            // called on disconnect
    onKick: (reason) => {},     // called on kick
    proxy: { url: "socks5://username:password@ip:port" },
  },
)
```

Both forms resolve to the same connected bot instance.

## Authentication and gamemode navigation

### `bot.login(password?)`

Sends `/login <password>` to the server. When `password` is omitted, JNbot reads the saved password from your alt list (or prompts the user).

```js
const bot = await Bot.join({ username: "Zola" })
await bot.login() // preferred: keeps passwords out of source code
```

### `bot.join(gamemode, options?)`

Navigates to a gamemode lobby using the active server profile's configured join method (command, selector menu, or custom action):

```js
await bot.join("sbd")

await bot.join("skyblockdream", {
  useCompass: false,   // navigate through the compass GUI
  command: "/server",  // command used when not using the compass
  timeout: 15000,
  allowError: false,   // throw if joining fails
  fastMode: false,     // resolve as soon as a teleport packet arrives
})
```

## Player info and utilities

| Member | Description |
| --- | --- |
| `bot.isOnline()` | Returns `true` while the underlying socket is still open. |
| `bot.mainVersion` | Major Minecraft version number (for example, `1.8.9` returns `8`). |
| `bot.getWindowTitle(win?)` | Plain-text title of `win` (or `bot.currentWindow`), with NBT formatting parsed. |
| `bot.cleanText(text)` | Strips `§` color codes and small caps, and lowercases the text. Useful for matching chat or scoreboard lines. |
| `bot.waitForTicks(ticks)` | Resolves after the requested number of movement physics ticks, or after 500 ms per requested tick if fewer ticks arrive. |
| `bot.onceWithTimeout(event, ticks)` | Like `bot.once(event, ...)`, but resolves anyway after `ticks` if the event never fires. |

```js
// Wait up to 1 second (20 ticks) for the next spawn
await bot.onceWithTimeout("spawn", 20)
```

## Windows and querying items

### `bot.openWindow(command, options?)`

Sends a command and waits for a window to open. Returns the window object, or `null` on timeout.

```js
const win = await bot.openWindow("/server")

// Retry every 3 seconds until a matching window opens
const gkitsWin = await bot.openWindow("/gkit", {
  timeout: 15_000,
  commandInverval: 3_000,
  check: (window) => window.title.includes("gkits"),
  ticks: 20,
})
```

### `bot.openInventory()`

Sends the vanilla inventory-open packet (as if pressing `E`). Some anti-cheats require this before accepting inventory slot clicks:

```js
bot.openInventory()
bot.clickWindow(10, 0, 0)
```

### `bot.items(query?)`

Queries items in the open window, player inventory, or both. String queries match as case-insensitive substrings after stripping `§` color codes and small caps, so `"kit"` matches `§6ᴋɪᴛ Warrior`. Renamed items match on their display name, and vanilla items match on their vanilla name.

Results are standard Mineflayer items (with `.slot`), ready for `bot.clickWindow`.

```js
// First matching item (container first, then inventory)
const kit = bot.items("kit").first()

// Array matches any entry
const button = bot.items(["kit", "confirm"]).first()

// Name + lore, restricted to the top container, then click
await bot.items({ name: "key", lore: "rare" }).container().click()

// Item id, regex, or predicate
const diamonds = bot.items({ type: "diamond" }).inventory().count()
const priced = bot.items({ lore: /price: \d+/i }).all()
const fullStacks = bot.items((item) => item.count === 64).all()

// Restrict to container rows, columns, or exact slot indexes
bot.items("shard").rows(0).all()
bot.items("rune").cols(0).all()
bot.items("ingot").slots(10, 11, 12).all()

// Wait up to 40 ticks for an item to appear (even in a window that opens later)
const confirm = await bot.items("Confirm").wait(40)

// Lazy iteration (stops scanning when you break)
for (const item of bot.items("rune")) {
  // ...
}

// Queries are reusable and immutable when scoped
const swords = bot.items({ type: "diamond_sword" })
swords.inventory().has()
swords.container().first()
```

#### Query fields (all provided fields must match)

| Field | Accepted types | Notes |
| --- | --- | --- |
| `name` | `string`, `RegExp`, `(text) => boolean`, or array | Display name. A plain string or array is shorthand for `{ name }`. |
| `lore` | Same as `name` | Lore lines joined with `\n`. |
| `type` | `string` or `string[]` | Minecraft item ID (for example, `"diamond_sword"`). |
| `where` | `(item) => boolean` | Custom predicate. Passing a function directly is shorthand for `{ where }`. |
| `caseSensitive` | `boolean` | Default `false`. Color codes are always stripped. |

Arrays match when **any** entry matches. `RegExp` and functions receive color-stripped text with original casing preserved.

#### Scope methods (chainable, default `.any()`)

| Scope | Searches |
| --- | --- |
| `.any()` | Container slots first, then player inventory (only inventory if no window is open). |
| `.container()` | Only the top container of the open window. |
| `.inventory()` | Only player inventory slots, whether a window is open or not. |
| `.hotbar()` | Only the 9 hotbar slots. |
| `.rows(...r)`, `.cols(...c)` | Container rows (9 slots each) or columns (`0` to `8`). Combine them to intersect. |
| `.slots(...indexes)` | Exact slot indexes. |

#### Result methods

| Method | Returns |
| --- | --- |
| `.first()` | First matching item or `null`. |
| `.all()` | Array of all matching items. |
| `.has()` | `true` if at least one item matches. |
| `.count()` | Total `item.count` across all matches. |
| `.click(button?, mode?)` | Clicks the first match and resolves with it, or `null`. |
| `.wait(ticks = 100)` | Resolves with the first match once it appears, or `null` on timeout. |

:::note Deprecated
`bot.findWindowSlots(filter, options?)` still works for existing plugins, but use `bot.items(query).container().all()` in new code.
:::

### Inventory utilities

| Method | Description |
| --- | --- |
| `bot.itemInfo(slot)` | Parsed `{ name, info }` for the item (lore concatenated). |
| `bot.itemInfo.name(slot)` | Item name only (skips lore parsing). |
| `bot.itemInfo.lore(slot)` | Lore only, lines joined with `\n`. |
| `bot.hasFullInventory()` | `true` when every main inventory slot is occupied. |
| `bot.countInventoryItems()` | Count of non-clock items in the main inventory. |

## Transferring items

`bot.transfer(mode, target?, options?)` moves items out of the bot's inventory and resolves with `{ completed, count, items }`. `completed` is `false` if the transfer hits its `timeout`.

| Mode | Target | Behavior |
| --- | --- | --- |
| `trade` | `username` | Trades items to a player. |
| `gift` | `username` | Gifts items to a player. |
| `window` | `command` | Moves items into a container opened by a command (for example, `"/ec"`). |
| `trash` | none | Deletes items via the trash menu. |
| `keep` | none | No-op (handy when exposing transfer mode as a plugin setting). |

```js
await bot.transfer("gift", "Zola")
await bot.transfer("window", "/ec")
await bot.transfer("trash")
await bot.transfer.trade("Zola") // shorthand per mode
```

If you omit the username for `trade` or `gift`, JNbot prompts the user for one.

### Filtering items and options

Pass `items` (include) and `exclude` (keep) using the same filter formats as `bot.items`, or call `.transfer()` directly on a `bot.items` query:

```js
await bot.transfer("trade", "Zola", { items: { type: ["diamond", "emerald"] } })
await bot.transfer("trash", { exclude: ["kit", { type: "clock" }] })
await bot.transfer("gift", "Zola", { items: { lore: "rare" }, exclude: "soulbound" })

// Chained directly from bot.items
await bot.items({ type: "diamond" }).transfer("trade", "Zola")
await bot.items("kit").transfer("trash")
```

Additional options:
- `timeout`: Stop and return `{ completed: false, ... }` after this many milliseconds.
- `shiftClick` (`window` mode, default `true`): Set to `false` on servers that block shift-clicking into containers.
- `keys`: Send virtual crate keys alongside `trade` or `gift` (sent even with no inventory items unless `keysWithoutItems: false`):

```js
await bot.transfer("gift", "Zola", {
  keys: [
    { keyName: "vote", amount: 3 },
    { keyName: "rare", amount: 1 },
  ],
})
```

Each transfer runs a `BotMachine` named `transfer:<mode>` (for example `transfer:trade`), shown in the bot's Activity view. Its tasks can be changed by [patching by name](./bot-machine.md#patching-tasks-by-name).

### Custom transfer modes and server config

From a server's bot extension, you can register custom modes with `bot.transfer.addMode(name, { target, keys, tasks })` or override server-specific commands, window titles, and buttons with `bot.transfer.configure(overrides)`:

```js
// Custom mode powered by BotMachine tasks
bot.transfer.addMode("auction", {
  target: "price",
  tasks: [
    { name: "Done", when: ({ state }) => !state.items.has(), run: ({ machine }) => machine.finish() },
    {
      name: "List item",
      when: () => true,
      run: async ({ bot, state }) => {
        await bot.equip(state.items.first(), "hand")
        bot.chat(`/ah sell ${state.price}`)
        await bot.waitForTicks(20)
      },
    },
  ],
})

await bot.items("diamond").transfer("auction", 500)
await bot.transfer.auction(500)
```

```js
// Server-specific overrides (deep-merged into defaults)
bot.transfer.configure({
  trade: { command: "/trade {username}", acceptButton: "glass" },
  gift: {
    command: "/gift {username}",
    confirmWindowTitle: ["are you sure", "confirm gift"],
    confirmButton: ["green_terracotta", "confirm"],
    depositWindowTitle: ["select items to send", "send items"],
    keysOwnedLore: /keys owned:\s*(\d+)/i,
  },
  trash: { command: "/trash", windowTitle: ["trash", "disposal"] },
})
```

- Titles and buttons accept a string, array of strings, `RegExp`, or function. Strings match case-insensitively with color codes stripped and support `{username}`.
- Fallback slots (`trade.acceptSlot`, `gift.confirmSlot`, etc.) are used if a button is not found.
- Call `bot.transfer.resetConfig()` to restore defaults.
- `bot.transferItems(...)` still works for older plugins, but use `bot.transfer(...)` in new code.

## Moving and mining

Every bot includes `mineflayer-pathfinder` as `bot.pathfinder`, plus three high-level helpers that return `false` instead of throwing when blocked so `BotMachine` tasks can move on cleanly:

- **`bot.goto(target, options?)`:** Walks to a position, block, or entity. Options: `range` (default `1`), `timeoutMs` (default `30000`).
- **`bot.mine(target, options?)`:** Approaches a block until visible and in reach, equips the best tool (`bot.bestTool(block)`), mines it, and collects drops. Pass `collect: false` or `equipTool: false` to disable those steps.
- **`bot.findBlockGroups({ matching, maxDistance?, count? })`:** Groups touching matching blocks (including diagonals) such as trees or ore veins. Returns nearest groups first, with each group's `blocks` ordered bottom to top. `matching` accepts block names, `*` wildcards, IDs, or a filter function.

```js
const [vein] = bot.findBlockGroups({ matching: ["*_ore"], maxDistance: 24, count: 1 })
if (vein) {
  for (const pos of vein.blocks) await bot.mine(pos)
}
```
