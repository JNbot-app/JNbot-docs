---
sidebar_position: 5
title: Chain API
description: Control script chains with setup code, chain options, and BotMachine step patching
---

# Chain API

The `chain` object lets you customize how a [script chain](../automation/chains.md) runs without editing the underlying plugins.

You can use `chain` in two places:

1. **Chain setup code:** Open a chain's **⋯** menu and select **Edit setup code** (**Setup code** on mobile). This JavaScript runs once per alt before the chain's steps, with `chain`, `bot`, and `options` in scope (`await` and `return` work at the top level).
2. **Inside a plugin running as a step:** Import `const { chain } = require("JNbot")`. Outside a chain, `chain` is `null`.

Changes made through `chain` (options, patches, enabled/disabled steps, added steps) apply to the current alt and reset when the chain moves to the next alt. If setup code throws an error, the chain stops immediately.

## Referring to steps

Methods that accept a `step` match by:
1. Step ID
2. Plugin ID (recommended, because it keeps working if a plugin or step is renamed)
3. Step name

If a chain uses the same plugin twice, rename each step via its `⋮` menu (**Rename step**) and refer to them by name, or by ID from `chain.steps`. A plugin ID only matches the first occurrence.

## `chain` reference

| Member | Purpose |
| --- | --- |
| `chain.id`, `chain.name` | ID and name of the running chain. |
| `chain.bot` | The bot currently running in the chain. |
| `chain.data` | Values returned by earlier steps (plus `alt`), used for `{key}` placeholders. |
| `chain.steps` | All steps: `{ id, name, scriptId, options, enabled }[]`. |
| `chain.current` | The currently executing step. |
| `chain.setOptions(step, options)` | Merges option overrides onto a step. Multiple calls accumulate. |
| `chain.runStep(step, options?)` | Runs a step on `chain.bot` with optional overrides. Resolves to `false` if it fails. |
| `chain.patch(step, patchFn)` | Modifies the step's `BotMachine` right before it starts. |
| `chain.disableStep(step)` / `chain.enableStep(step)` | Skips or re-enables a step in the normal sequence (`runStep` can still invoke it). |
| `chain.addStep({ scriptId, name?, options? }, after?)` | Inserts a step after `after`, or at the end of the chain. |
| `chain.goTo(step)` | Continues at `step` once the current step finishes. |
| `chain.skipAlt()` | Moves to the next alt once the current step finishes. |
| `chain.stop()` | Stops the chain once the current step finishes. |

Step options merge in this order (later entries win):
1. Plugin's saved settings
2. Step overrides set in the chain editor
3. `chain.setOptions(...)`
4. `options` passed to `chain.runStep(...)`

## Chain options

In the setup code editor, select the gear icon to define custom options for the chain using the same schema as [plugin options](./actions.md#built-in-option-ids). They appear in the chain's **Options** panel, and setup code reads them from `options` (or `script.settings`).

Required options work just like plugin options: if a required field is empty, the chain stops before connecting any alt and opens the options panel. Cooldowns and schedules that run the chain can override these options too.

```js
if (!options.salvage) {
  chain.disableStep("Auto Salvage")
}
```

## Patching a step

`chain.patch(step, (machine) => ...)` lets you adjust another plugin's [`BotMachine`](./bot-machine.md#patching-tasks-by-name) without modifying its source code. The patch runs right before each machine of the step starts, and the machine keeps the patched tasks when the bot rejoins after a kick. Pass an object instead of a function to [target machines by name](./bot-machine.md#patching-tasks-by-name), such as the step's item transfers. If the patch throws (for example, because a task name does not exist), the step fails instead of running unpatched.

This example tells Kit Collector to keep its kits and automatically runs Auto Salvage whenever Kit Collector's inventory gets low on space, then lets Kit Collector continue:

```js
chain.setOptions("Kit Collector", { itemTransfer: "keep" })

chain.patch("Kit Collector", (machine) => {
  machine.wrapTask("Depositing items", async (ctx, run) => {
    if (ctx.bot.inventory.emptySlotCount() < 8) {
      await chain.runStep("Auto Salvage")
    }
    await run(ctx)
  })
})
```

While a wrapped task runs, the rest of that plugin pauses so its progress stays intact.

:::caution Task names belong to the plugin
Task names are chosen by the plugin author and may change in a newer plugin version. Check the plugin's source code before patching a task by name.
:::
