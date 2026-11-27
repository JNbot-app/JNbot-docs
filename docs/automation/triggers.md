---
sidebar_position: 4
title: Triggers
description: React automatically to bot events like kicks, deaths, chat messages, or a full inventory
---

# Triggers

Triggers watch for in-game events on your online bots and run one or more actions automatically. Rules are saved per server profile and run inside the bot workers, so they keep working even when the Triggers page is closed.

Open **Botting → Triggers** and select **Add trigger** to create a rule, or pick one of the starter templates.

## Supported events

| Event | Fires when | Optional filter | Placeholders |
| --- | --- | --- | --- |
| **Chat message** | A message appears in chat. | Substring or `/regex/i` | `{message}` |
| **Joined server** | The bot joins and is ready. | None | None |
| **Disconnected** | The bot loses connection. | Reason text | `{reason}` |
| **Kicked** | The bot is kicked from the server. | Reason text | `{reason}` |
| **Died** | The bot dies. | None | None |
| **Low health** | Health drops below a threshold (max 20). | Health number | `{health}` |
| **Player nearby** | Another player enters view distance. | Player names | `{player}` |
| **Player joined** | Another player joins the server. | Player names | `{player}` |
| **Player left** | Another player leaves the server. | Player names | `{player}` |
| **Inventory full** | No free inventory slots remain. | None | None |
| **Item received** | The bot gains an item (pickup, `/give`, etc.). | Item name or `/regex/i` | `{item}`, `{count}` |

You can scope each trigger to specific bots or alt tags and set a cooldown (in seconds) so noisy events do not spam actions.

## Actions a trigger can run

- **JNbot notification:** Displays a notification inside JNbot.
- **Discord webhook:** Posts the event to a Discord channel using a webhook URL.
- **Send chat message:** Sends a chat message or command from the bot.
- **Script action:** Runs a [script action](../plugins/actions.md) on the bot (optionally using one of its saved presets).
- **Log to file:** Appends matching events to a log directory on disk.

## Best practices

- **Set a cooldown on frequent events.** Events like chat messages, nearby players, or low health can fire repeatedly in seconds. A cooldown prevents webhook rate limits and chat spam.
- **Use specific filters.** Narrow chat or item triggers with exact text or `/regex/i` patterns instead of matching everything.
- **Scope with alt tags.** Restrict rules to relevant tags (such as `Farmers`) so utility or storage alts do not trigger unintended actions.
