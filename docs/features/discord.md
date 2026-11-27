---
sidebar_position: 8
title: Discord bot
description: Run scripts, check logs, and control bots directly from your Discord server
---

# Discord bot

The built-in Discord integration lets you run scripts, inspect logs, and manage bots from Discord slash commands, with role-based access control.

## Set up the Discord bot

1. Create a bot application in the Discord Developer Portal and copy its bot token.
2. Open **Advanced → Discord** in JNbot and paste your bot token into the authentication card, then save it.
3. Start the bot from the header toggle.
4. Once online, use the generated **Invite** link to add the bot to your Discord server.

## Control who can use commands

Use the **Role Manager** card on the Discord page to configure:
- **Allowed roles:** Discord roles permitted to run JNbot slash commands.
- **Blocked roles:** Roles explicitly denied access.

The **Activity Feed** card logs recent commands and bot events in real time so you can audit usage.

## Available slash commands

| Command | Category | What it does |
| --- | --- | --- |
| `/run-script [script]` | Scripts | Runs a script from the active server profile. |
| `/run-plugin [plugin]` | Scripts | Runs a plugin from your library. |
| `/stop [script]` | Scripts | Stops a running script. |
| `/logs [script] [lines]` | Scripts | Fetches recent console logs for a script. |
| `/list [what]` | Scripts | Lists scripts, plugins, bots, or alts. |
| `/join [username]` | Bots | Connects a bot and opens its control panel. |
| `/bot [username]` | Bots | Opens a bot's control panel (chat, inventory, logs). |
| `/ask [request]` | Bots | Asks the AI to check on or control your bots. |
| `/help` | Utility | Displays available commands. |

:::warning Keep your bot token private
Never share your Discord bot token or paste it into public plugins. Restrict allowed roles before inviting the bot to any shared Discord server.
:::
