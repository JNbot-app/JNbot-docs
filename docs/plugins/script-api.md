---
sidebar_position: 3
title: Script API
description: Interact with the host app, iterate alts, show UI dialogs, manage reminders, and run other plugins
---

# Script API

The `script` object connects your plugin to the JNbot app: lifecycle controls, alt iteration, user prompts, progress tracking, reminders, and launching other plugins.

```js
const { script } = require("JNbot")
```

For on-device AI tools and extraction, see [Local AI](./local-ai.md). For priority-based bot loops, see [BotMachine](./bot-machine.md).

## Lifecycle and metadata

| Member | Description |
| --- | --- |
| `script.stop()` | Stops the current script. |
| `script.restart()` | Restarts the current script. |
| `script.onExit(handler)` | Runs cleanup when the app stops the script (~100 ms grace window, keep it fast and synchronous). Returns an unsubscribe function. |
| `script.scriptInfo` | Read-only `{ name, pluginId }` of the running plugin. |
| `script.settings` | Plain object containing the plugin's configured settings. |
| `script.JNdata` | Read-only data for the active server profile (`script.JNdata.gamemodes.<mode>.ranks` and `.gkits`). |

```js
const off = script.onExit(() => {
  console.log("Cleaning up before exit")
})

const delay = script.settings.delay ?? 1000
```

## Plugin files

`script.files` stores plain text files in a private folder for your plugin (`<app data>/plugin-data/<pluginId>/`). Use it for logs and data that are too large for the console. Plugins cannot read or write anywhere else. To view the files, open the plugin's **⋯** menu and choose **Open Data Folder**. Deleting the plugin also deletes its files.

| Member | Description |
| --- | --- |
| `script.files.append(name, text)` | Adds text to the end of a file, creating it if needed. Appends are buffered and written in batches, so it is cheap to call on every event. |
| `script.files.write(name, text)` | Replaces a file's content. |
| `script.files.read(name)` | Resolves with the file's content, or `null` when it does not exist. |
| `script.files.list()` | Resolves with `[{ name, size, modified }]` for this plugin's files. |
| `script.files.delete(name)` | Deletes a file. |
| `script.files.flush()` | Writes buffered appends now. Buffered appends are also written when the plugin stops. |

File names are flat: letters, digits, `-`, `_` and `.`, without folders. A plugin can keep up to 20 files and 50 MB; going over throws an error.

```js
bot.on("message", (message) => {
  script.files.append("chat.log", `${new Date().toISOString()} ${message.toString()}\n`)
})
```

## Validating plugin settings

Call `script.optionError({ field, message })` when a required setting is missing or invalid. JNbot opens the settings panel and highlights that field.

```js
if (!script.settings.apiKey) {
  script.optionError({
    field: "apiKey",
    message: "An API key is required",
  })
  return script.stop()
}
```

## Working with alts

### `script.getAlts()`

Returns all alts saved for the active profile. Passwords are always SHA-256 hashed (`hashed_password`), never raw text.

```js
const alts = script.getAlts()
// [{ username, gkits, ranks, premium, UID, hashed_password }, ...]
```

### `script.forEachBot(alts, settings?, options?)`

The recommended way to run a task across multiple accounts. It filters alts using your plugin's settings (tags, ranks, gkits, range, ignored alts), wires up the pause/skip/previous controls and progress bar, joins and logs in each alt, yields the connected `bot`, and disconnects it when your loop body finishes.

```js
for await (const bot of script.forEachBot(script.getAlts(), script.settings, {
  join: { gamemode: "skyblockdream", login: true },
  altFilter: (alt) => alt.premium,
})) {
  await bot.chat("/kit starter")
}
```

| Option | Description |
| --- | --- |
| `join` | Options passed to `bot.join()`. Defaults to `{ login: true }`. |
| `options` | Extra credentials or options for the iterator. |
| `altFilter` | Extra predicate applied on top of settings-based filters. |
| `filter` | Whether to run the standard settings filter pipeline (default `true`). |
| `showProgress` | Sends progress bar updates automatically. |
| `disableControls` | Disables the pause/skip/previous runner buttons. |

### `script.forEachAlt(alts, settings?, options?)`

Same filtering and runner controls as `forEachBot`, but yields the plain alt object without connecting to the server. Use this when you only need to inspect alt data.

### `script.requestAltUpdate(updates)`

Proposes updates to the alt list (for example, newly discovered ranks or kits). Plugins cannot modify alts directly, so JNbot displays a confirmation banner that the user must accept.

```js
script.requestAltUpdate({
  Zola: {
    password: "newPassword",
    ranks: { skyblockdream: "SkyGod" },
    gkits: { skyblockdream: { spider: 0 } },
  },
})
```

## Running other plugins and actions

| Method | Description |
| --- | --- |
| `script.startPlugin({ name, pluginId, quitOnExit? })` | Starts another user plugin by name and ID. |
| `script.stopPlugin({ pluginId })` | Stops a running plugin. |
| `script.startAction({ actionId, bot?, preset?, optionOverrides?, args, patch? })` | Runs a script action by ID and resolves with its return value. `patch` changes the tasks of its `BotMachine`s. See [Script actions](./actions.md). |
| `script.runAction(name, bot, ...args)` | Runs a script action by name and resolves with its return value. |
| `script.getActiveScripts()` | Resolves with a map of all currently running scripts keyed by plugin ID. |

:::note Deprecated
`script.startScript` and `script.stopScript` are deprecated. Use `script.startPlugin` and `script.stopPlugin` instead.
:::

## Connected Minecraft clients and managed servers

- **Minecraft clients (player's live game):** Call `await script.getMcClients()` and `script.getMcClient(clientId)`. See the [JNbot Client reference](../reference/client/overview.md).
- **Managed Fabric servers:** Call `await script.getMcServers()` and `script.getMcServer(serverId)`. See the [Managed Server API](../reference/managed-server-api.md).

## User interaction and notifications

### `script.prompt(options)`

Prompts the user for a single line of text and resolves with `{ response }`. Rejects if the user cancels, so always wrap it in `try/catch`.

```js
try {
  const { response } = await script.prompt({
    title: "Target player",
    label: "Username",
    placeholder: "Zola",
    defaultValue: "",
    description: "Who should receive the items?",
  })
  console.log(`Sending to ${response}`)
} catch {
  console.warn("Cancelled")
}
```

### `script.dialog({ title, body, buttons })`

Shows a modal with up to 5 buttons and resolves with the clicked button's `label`. Each button has `{ label, type, danger? }` where `type` is `'default'`, `'primary'`, `'dashed'`, `'link'`, or `'text'`.

```js
const choice = await script.dialog({
  title: "Continue?",
  body: "This will trash all unselected items.",
  buttons: [
    { label: "Cancel", type: "default" },
    { label: "Trash", type: "primary", danger: true },
  ],
})
```

### Notifications, snackbars, and console

```js
// Sticky notification (top-right)
script.notification({ type: "info", title: "Done", message: "Claimed 12 kits" })

// Brief toast
script.snackbar({ type: "success", title: "Saved" })

// Plugin console panel
console.log("info")
console.warn("warning")
console.error("error")
console.success("success")
console.clear()
```

Supported notification types: `'info'`, `'warning'`, `'error'`, `'success'`.

## Progress bar and runner controls

Use these when you are not using `forEachBot` or `forEachAlt` (which wire them up automatically):

```js
script.updateProgress({ current: 3, total: 10 })
script.setControls(script.Controls.PAUSE | script.Controls.SKIP)

const off = script.onControl((control) => {
  if (control === script.Controls.SKIP) {
    // handle skip
  }
})
```

Available `script.Controls` bit flags: `NONE` (`0`), `PAUSE` (`1`), `RESUME` (`2`), `RESTART` (`4`), `SKIP` (`8`), `PREVIOUS` (`16`).

## Reminders (cooldowns)

Reminders appear on the dashboard's **Cooldowns** card and can optionally auto-run your plugin when ready. Each plugin can store up to **10** reminders and can only read its own reminders.

Pass your own `reminderId` (for example, a gamemode name) so re-adding the same reminder updates it instead of creating duplicates:

```js
const reminder = await script.addReminder({
  name: "SBD Gkits",                       // max 60 chars
  cooldown: 7 * 24 * 60 * 60 * 1000,       // ms
  reminderId: "skyblockdream",             // optional plugin-scoped ID
  time: Date.now(),                        // optional start epoch (ms)
  options: { gamemode: "skyblockdream" },  // optional overrides for auto-run
})

for (const r of await script.getReminders()) {
  if (r.isCompleted()) {
    await r.reset()
  }
}
```

### `Reminder` properties and methods

Do not mutate fields on a `Reminder` directly. Use its methods so changes persist:

- **Fields:** `id`, `reminderId`, `name`, `cooldown`, `time`, `options`, `readyAt`
- **Methods:** `isCompleted()`, `remaining()`, `await reset()`, `await delete()`
