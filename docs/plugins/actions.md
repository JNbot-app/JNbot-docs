---
sidebar_position: 6
title: Script actions
description: Write reusable single-bot actions, call them from plugins or triggers, and use built-in option IDs
---

# Script actions

A script action is a reusable function that runs in the same process as its caller, receives a connected `bot`, resolved `settings`, and `args`, and returns a value. Unlike a standalone plugin, an action finishes automatically when `main` returns so you do not call `script.stop()`.

Actions are used in four places:
- Called from other plugins to avoid duplicating logic
- Run directly from the **Bot** manager (**Run action**)
- Executed automatically by **Triggers**
- Combined into steps in [Script chains](../automation/chains.md)

## Write an action

Every action exports a `main(bot, settings, args)` function:

```js
async function main(bot, settings, args) {
  const [message] = args
  await bot.chat(message ?? settings.defaultMessage)
  return "sent"
}
```

## Call an action from a plugin

There are two ways to call an action from a plugin:

```js
const { Bot, script } = require("JNbot")

const bot = await Bot.join({ username: "Zola" }, { login: true })

// By action ID (recommended: supports optionOverrides and survives renames)
const result = await script.startAction({
  actionId: "my-action-id",
  bot,
  optionOverrides: { gamemode: "skyblockdream" },
  args: ["Hello everyone"],
})

// By action name
const value = await script.runAction("myAction", bot, "Hello everyone")
```

### Changing an action's tasks

Pass `patch` to change the tasks of the `BotMachine`s the action starts, without copying the action. It works the same as `chain.patch` in chains: find tasks by name with the [patch methods](./bot-machine.md#patching-tasks-by-name) `insertBefore`, `insertAfter`, `replaceTask`, `removeTask` or `wrapTask`. A task name that does not exist fails the action.

```js
await script.startAction({
  actionId: "kit-collector",
  bot,
  args: [],
  patch: (machine) => {
    machine.removeTask("Depositing items")
    machine.wrapTask("Claiming kits", async (ctx, run) => {
      ctx.bot.chat("/home")
      await run(ctx)
    })
  },
})
```

The patch only applies to this run. Pass an object to target machines by name instead, for example the trade the action starts with `bot.transfer`: see [patching tasks by name](./bot-machine.md#patching-tasks-by-name).

When an action is running inside a plugin, expand that plugin under **Active scripts** on the dashboard to see the active action.

## Built-in option IDs

When a user starts an action through JNbot's standard **Run action** flow, JNbot checks for specific case-sensitive option IDs in your plugin's `config` schema to select alts, apply filters, and configure the connection before calling `main`. Your action still receives all resolved values in `settings`.

```js
config: [
  {
    name: "Alt selection",
    options: [
      { id: "gamemode", label: "Gamemode", type: "gamemodeSelect" },
      { id: "altRange", label: "Alt range", type: "altRange" },
      { id: "ignoreAlts", label: "Skip alts", type: "altsSelect", defaultValue: [] },
      { id: "withTags", label: "Only these tags", type: "tagsSelect", defaultValue: [] },
      { id: "withRanks", label: "Only alts with a rank", type: "switch", defaultValue: false },
    ],
  },
]
```

### Alt selection and filter IDs

| Option ID | Option type | Behavior |
| --- | --- | --- |
| `alts` | `altsSelect` | Runs only these explicit alt names. When set, skips all other alt filters. Leave unset when not picking specific alts, because an empty array matches zero alts. |
| `altRange` | `altRange` | Runs alts from the chosen start alt through the end alt (inclusive). |
| `ignoreAlts` | `altsSelect` | Excludes the selected alt names. |
| `withTags` | `tagsSelect` | Includes alts in the selected tags. Tag order controls run order, and duplicates run only once. |
| `withoutTags` | `tagsSelect` | Excludes alts in the selected tags. |
| `gamemode` | `gamemodeSelect` | Supplies the gamemode checked by `withRanks` and `withGkits`. Does not filter alts or pick the join gamemode by itself. |
| `withRanks` | `switch` or `multiSelect` | `true` requires any rank in `gamemode`. A string array requires one of those specific ranks. |
| `withGkits` | `switch` or `multiSelect` | `true` requires any GKit in `gamemode`. A string array requires one of those specific GKits. |

Filter evaluation order:
1. If `alts` is set, return those accounts immediately.
2. Otherwise start from all alts (or from `withTags` if selected).
3. Apply `altRange`, then `withRanks` / `withGkits`, then `withoutTags`, then `ignoreAlts`.

### Connection and single-alt IDs

| Option ID | Option type | Behavior |
| --- | --- | --- |
| `account` | `altSelect` | Runs on one specific account (treated as an explicit selection). Recordings use `activeBotSelect` for their target bot or client. |
| `alt` | `altSelect` | Starts the run with only the named saved alt. |
| `chunkLoadLimit` | `switch` or number `input` | Sets chunk view distance on connect (`true` sets `1`, a positive number sets that value, `false` or `<= 0` keeps the default). |

:::note When built-in IDs apply
These IDs are evaluated only when JNbot runs the action through its standard action runner (for example, **Run action**). If your own plugin calls `startAction` or `runAction` with an already connected `bot`, your caller handles alt selection.
:::
