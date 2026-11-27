---
sidebar_position: 1
slug: /intro
title: What is JNbot
description: How JNbot is organized and where to start
---

# What is JNbot

JNbot is a desktop app for managing Minecraft accounts, automating tasks, hosting private servers, and taking over bots in-game. You can use it without writing code, or extend it with JavaScript and TypeScript plugins.

## How JNbot fits together

Everything in JNbot revolves around the **active server profile**.

```mermaid
flowchart LR
    P[Server Profile] --> A[Accounts & Tags]
    P --> D[Dashboard & Scripts]
    P --> M[Automations]
    A --> B[Bots & Proxy]
    M --> B
```

- **Server profiles** hold the connection details, gamemodes, ranks, and kits for one Minecraft server. Switching profiles switches your accounts, dashboard shortcuts, and scripts to that server.
- **Accounts (alts)** are the Minecraft accounts saved under the active profile. You can group them with tags and filter them when running automations.
- **Automation** runs tasks on your accounts through ready-made scripts, no-code [recordings](./automation/recordings.md), [script chains](./automation/chains.md), [cooldowns](./automation/cooldowns.md), and event [triggers](./automation/triggers.md).
- **Tools** include [JNbot Proxy](./features/proxy.md) for taking over a bot's account in Minecraft, [Minecraft servers](./features/minecraft-servers.md), [Launcher](./features/launcher.md), [Builder](./features/builder.md), [AI assistants](./features/ai-assistants.md), [Remote access](./features/remote.md), and [Discord bot](./features/discord.md).

## Where to start

- **New to JNbot?** Follow the [Quick start](./getting-started/quick-start.md) to pick a server, add an account, and run your first task.
- **Automating without code?** Start with [Record and replay](./automation/recordings.md) or [Script chains](./automation/chains.md).
- **Writing plugins?** Head to [Plugin development](./plugins/overview.md) for the Bot API, Script API, BotMachine, and Profile UI guides.
- **Building low-level integrations?** See the [Reference](./reference/client/overview.md) section for JNbot Client, JNbot Proxy, and the Managed Server API.
