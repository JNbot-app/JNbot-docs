---
sidebar_position: 4
title: BotMachine
description: Drive bots with a priority-ordered task loop and live Activity monitoring
---

# BotMachine

`BotMachine` is JNbot's built-in task runner for bots. You give it an ordered list of tasks. On every tick, it runs the **first** task whose `when(ctx)` returns `true`, waits `delay` milliseconds, and repeats.

```js
const { BotMachine } = require("JNbot")
```

## How priority ordering works

Because `BotMachine` always picks the first matching task, order tasks from highest priority to lowest:

1. **Guards and recovery first** (inventory full, wrong lobby, low health, unexpected window open)
2. **Main progress tasks last** (farming, claiming kits, walking to the next target)

A progress task only runs when every higher-priority guard is satisfied. This keeps complex bots readable and easy to debug without building a manual state graph.

## Basic example (with an existing bot)

```js
new BotMachine(
  [
    {
      name: "Greet once",
      once: true,
      when: ({ bot }) => bot?.isOnline(),
      run: async ({ bot }) => bot.chat("Hello!"),
    },
    {
      name: "Main work",
      when: () => true,
      run: async ({ bot }) => {
        // runs on each tick after Greet once
      },
    },
  ],
  {
    bot,
    name: "Greeter",     // shown in the Activity view; lets patches target this machine
    delay: 500,          // ms between ticks (defaults to appSettings.delay_between_actions)
    stopWhenIdle: false,
    debug: true,         // logs task names to the console
  },
).start()
```

## Automatic join and rejoin

Omit `bot` and pass `join` and `options` so `BotMachine` handles connecting, logging in, navigating to the gamemode, and rejoining after kicks automatically:

```js
new BotMachine(
  [
    {
      name: "Claim starter kit",
      once: true,
      when: ({ bot }) => bot?.isOnline(),
      run: async ({ bot }) => bot.chat("/kit starter"),
    },
  ],
  {
    state: { done: false },
    join: { gamemode: "skyblockdream", login: true },
    options: { username: "Zola" },
    stopWhenIdle: false,
  },
).start()
```

## Task shape and context

Every task receives `ctx = { bot, state, machine }`:

- `ctx.bot`: Active bot (`null` before the initial join finishes).
- `ctx.state`: Mutable shared object that persists across ticks.
- `ctx.machine`: The `BotMachine` instance (for calling `.stop()`, `.finish()`, `.setStatus()`, `.setDelay()`, etc.).

```ts
{
  name?: string                   // Shown in the Activity view and debug logs
  when(ctx): boolean              // Task runs only when this returns true
  run(ctx): void | Promise<void>  // Task body
  once?: boolean                  // Runs at most once (re-armed after a server rejoin)
  hidden?: boolean                // Hides the task from Activity view and debug logs
}
```

## Live Activity view

Open a running bot in JNbot and select **Activity** to inspect its `BotMachine` live:
- Every task in priority order, with the active task highlighted
- Run counts, durations, and the last error per task
- Grouped recent runs (for example, `Selling items ×12`)
- Warnings when one task repeats continuously or no task matches for a while

Give every task a clear `name`, and call `machine.setStatus(text)` inside longer tasks to show live progress (cleared automatically when another task runs):

```js
{
  name: "Selling items",
  when: ({ state }) => state.toSell.length > 0,
  run: async ({ bot, state, machine }) => {
    const item = state.toSell.shift()
    machine.setStatus(`${item.name} (${state.toSell.length} left)`)
    await sell(bot, item)
  },
}
```

## Methods

| Method | Purpose |
| --- | --- |
| `.start()` | Starts the tick loop. |
| `.pause(botId?)` / `.resume(botId?)` | Pauses or resumes ticking while keeping the loop alive. |
| `.stop()` | Stops the loop and runs all `onFinish` callbacks. |
| `.finish()` | Stops ticking, runs `onFinish`, and leaves a reused bot connected for its caller (use this in actions and transfer modes). |
| `.interrupt(reason?)` | Stops the machine and logs an optional reason. |
| `.setDelay(ms)` | Changes the delay between ticks at runtime. |
| `.setStatus(text?)` | Updates the status text shown in the Activity view. |
| `.addTask(task)` / `.addTasks(tasks)` | Appends task(s) at runtime. Returns `this`. |
| `.once(when, run, name?)` | Shorthand for `addTask({ when, run, name, once: true })`. |
| `.setState(patch)` / `.getState()` | Shallow-merges into `state` or returns `state`. |
| `.resetOnce()` | Re-arms all `once` tasks so they can run again. |
| `.onFinish(cb)` | Registers `cb({ bot, state })` for when the machine stops. |
| `.onError(cb)` | Registers `cb(err, task, ctx)` for per-task errors. |

### Patching tasks by name

These methods locate a task by its `name` and throw if no matching task exists. They are primarily used to change another plugin's machine without editing it: [in a chain step](./chains-api.md#patching-a-step) or [from a plugin that runs an action](./actions.md#changing-an-actions-tasks):

- `.insertBefore(name, task)`
- `.insertAfter(name, task)`
- `.replaceTask(name, task)`
- `.removeTask(name)`
- `.wrapTask(name, (ctx, run) => ...)` (call `run(ctx)` inside the wrapper to execute the original task)

A patch is either a function or an object:

- **A function** changes every machine the patched plugin creates itself.
- **An object** changes only the machines named by its keys (set with the `name` option). This also reaches JNbot's own machines, such as the one `bot.transfer("trade", …)` starts, which is named `transfer:trade`.

```js
patch: {
  "transfer:trade": (machine) => {
    machine.wrapTask("Accepting trade", async (ctx, run) => {
      ctx.bot.chat("Thanks!")
      await run(ctx)
    })
  },
}
```

Patches apply to machines created anywhere in the patched run, also after `await`s and timers, and only once per machine.

## Best practices

- **Keep `when()` pure and fast.** Avoid side effects or heavy scans in `when()` because it runs on every tick.
- **Name every task.** Clear task names make the Activity view immediately readable and allow script chains to patch steps reliably.
- **Return early instead of throwing.** A task that throws stops the machine (without running `onFinish`) unless an `.onError(cb)` handler is registered. APIs that can fail return `null` or `false`, so return from the task and let the next tick pick it up again.
- **Use `.finish()` instead of `.stop()` for shared bots.** When your machine runs on a bot passed in by a chain or action, `.finish()` hands control back cleanly without tearing down the bot.
