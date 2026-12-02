---
sidebar_position: 1
slug: /plugins
title: Plugin development
description: Create JavaScript and TypeScript plugins, actions, and custom Profile UIs in JNbot
---

# Plugin development

Plugins let you automate bots, build reusable actions, hook into triggers, and customize the player details drawer using JavaScript or TypeScript.

## Plugin types

| Type | Runs where | Best for | Guide |
| --- | --- | --- | --- |
| **Code Plugin** | Own worker process | Multi-alt runners, `BotMachine` loops, timers, custom server logic | [Bot API](./bot-api.md), [Script API](./script-api.md), [BotMachine](./bot-machine.md) |
| **Script Action** | Same process as caller | Reusable single-bot tasks, triggers, dashboard buttons, script chains | [Script actions](./actions.md) |
| **Profile UI extension** | Sandboxed JSX views | A profile's own player page, dashboard and bot tab, with live data and web APIs | [Profile UI](./profile-ui.md) |
| **Recording** | Recorded packet replay | No-code repeatable actions | [Record and replay](../automation/recordings.md) |

## Create a plugin

1. Open **Botting → Plugins** and select **Create**.

   ![The New Plugin dialog with an example name and description, JavaScript selected, and Plugin selected as the type](/img/guides/plugin-create.png)

2. Enter a name and description.
3. Choose **JavaScript** or **TypeScript**.
4. Choose **Plugin** (manages its own bots) or **Action** (runs on an already connected bot or via the action runner).
5. Select **Create** to open the editor.

## Imports, JavaScript vs TypeScript, and allowed modules

Pull JNbot helpers from the `JNbot` package:

```js
// JavaScript plugin
const { Bot, BotMachine, ProxyServer, ProxyPlugin, script, chain } = require("JNbot")
```

```ts
// TypeScript plugin
import { Bot, BotMachine, ProxyServer, ProxyPlugin, script, chain } from "JNbot"
```

:::caution JavaScript vs TypeScript top-level await
TypeScript plugins compile to CommonJS, so top-level `await` is not supported. Wrap awaiting code in an `async function main()` and call it. JavaScript plugins use `require()` and support top-level `await`.
:::

### Exports from `JNbot`

| Export | Purpose |
| --- | --- |
| `Bot` | Connect a bot to a server and control it. See [Bot API](./bot-api.md). |
| `BotMachine` | Priority-based task loop for driving a bot. See [BotMachine](./bot-machine.md). |
| `script` | Host app API (alts, UI prompts, notifications, reminders, local AI). See [Script API](./script-api.md). |
| `chain` | Active chain controller when running inside a chain, or `null` otherwise. See [Chain API](./chains-api.md). |
| `ProxyServer`, `ProxyPlugin` | Programmatic proxy server and custom `/jnbot` commands. See [Proxy API](../reference/proxy/server.md). |
| `ProxySession`, `ProxyParticipant`, `PluginManager`, `PacketPipeline`, `PacketContext` | Proxy classes for type checks and `instanceof`. |
| `ANY_PACKET`, `PacketGroups` | Packet name helpers. See [Packet interception](../reference/proxy/packets.md). |
| `DebugPlugin`, `RECORDINGS_PATH` | Packet debug recording helpers. |

### Always-available globals and allowed modules

`console` (routed to the plugin's console panel) and Node timer functions (`setTimeout`, `setInterval`, `setImmediate`, and their `clear*` counterparts) are always in scope.

You can also `require()` or `import` from this allow-list:
- `JNbot` (alias `jnbot`)
- `axios`, `events`, `assert`, `vec3`, `mineflayer-pathfinder`
- Prismarine packages: `prismarine-item`, `prismarine-entity`, `prismarine-block`, `prismarine-world`, `prismarine-chunk`, `prismarine-chat`, `prismarine-nbt` (alias `nbt`), `prismarine-windows`
- `jnbotNbt` (JNbot's NBT parser)

Importing any other module throws an error.

:::note Deprecated globals
`script`, `join`, `BotMachine`, `Statemachine`, and `BotStatemachine` still exist as globals for backwards compatibility. Import from `"JNbot"` in new code and use `Bot.join()` instead of `join()`.
:::

## Quickstart examples

### Connect a single bot

```js
const { Bot } = require("JNbot")

async function main() {
  const bot = await Bot.join(
    { username: "AltName" },
    { login: true, gamemode: "skyblockdream" },
  )
  await bot.chat("Hello from JNbot!")
}

main()
```

### Run across multiple alts

Use `script.forEachBot` for automatic alt filtering, pause/skip/previous controls, and progress tracking:

```js
const { script } = require("JNbot")

async function main() {
  const alts = script.getAlts()

  for await (const bot of script.forEachBot(alts, script.settings)) {
    console.log(`Running on ${bot.username}`)
    await bot.chat("/kit daily")
    await bot.waitForTicks(20)
  }
}

main()
```

## Write plugins with an AI assistant

- **Copy context into any chat:** In the plugin editor, open **AI help → Copy AI context** and paste it into your AI chat along with what you want the plugin to build. The context links to the [JNbot API reference](https://jnbot.netlify.app/llm-all.txt).
- **Direct integration:** Connect an assistant via [MCP](../features/ai-assistants.md) so it can create, edit, run, and debug plugins directly inside JNbot.
