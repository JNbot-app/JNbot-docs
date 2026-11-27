---
sidebar_position: 2
title: Sessions and switching
description: Switch control between bots and clients, move between sessions, reconnect, and share packets
---

# Sessions and switching

A `ProxySession` represents one upstream connection to the real Minecraft server, logged in as `session.account`. Multiple participants (bots and clients) can attach to the same session.

```js
const session = proxy.getSession(id)
session.account      // "Alex"
session.version      // "1.21.11"
session.driver       // current driver participant, or undefined
session.participants // Map<participantId, ProxyParticipant>

const steve = proxy.getParticipant("Steve")
steve.username
steve.kind           // "bot" | "client" (JNbot Client) | "vanilla"
steve.role           // "driver" | "spectator" | "syncing"
steve.session        // parent ProxySession
steve.tell("Hi Steve")
steve.end("Bye")
```

## Switching control and spectating

- `await session.switchTo(participant)`: Loads the world into a `syncing` participant (using a bot in the session that has loaded the world) and makes it the new driver. The previous driver becomes a spectator. Only one switch runs at a time per session (a concurrent call returns `{ ok: false, code: "switch_busy" }`).
- `await session.sync(participant)`: Loads the world into a `syncing` participant and leaves it as a spectator without taking control.

Check whether a session can switch beforehand:

```js
const { supported, reasons } = session.switchingCapability
if (!supported) console.log(reasons.join(". "))
```

### When the driver disconnects (`session.handback`)

| Value | Behavior |
| --- | --- |
| `"previous"` (default) | Returns control to the most recent driver still connected. |
| `"none"` | Keeps the session alive with no driver until someone takes over. |
| `(session, leaving) => participant \| undefined` | Custom selector returning the next driver. |

## Moving between sessions

`await proxy.move(participant, targetSession, { drive?: boolean })` transfers a connected client to another account's session without disconnecting it. Pass `{ drive: false }` to spectate instead of taking control.

Requirements: Minecraft 1.20.2 or newer, matching version on the target session, and a bot in the target session that has loaded the world. If the moving client was the last participant in its old session, that old session closes.

## Auto-reconnect

On Minecraft 1.20.2 or newer (once the session has entered the game at least once), the session keeps participants on a loading screen and retries logging in when the server connection drops:

```js
session.reconnect = { attempts: 10, delayMs: 3000 } // override per session
session.reconnect = false                           // disconnect everyone on drop

session.on("reconnect", (state) => {
  if (state) console.log(`Attempt ${state.attempt}/${state.attempts}: ${state.reason}`)
  else console.log("Back online")
})
```

## Sharing control with `session.grant`

Normally only the driver sends packets to the server. `session.grant(participant, packets, options?)` lets a spectating participant send specific packets too (for example, letting a bot answer chat while you play):

```js
const { PacketGroups } = require("JNbot")

const bot = proxy.getParticipant("Alex")
const revoke = session.grant(bot, PacketGroups.chat)
// Later: revoke()

// Block the driver from sending inventory packets while the bot owns them
session.grant(bot, PacketGroups.inventory, { exclusive: true })
```

| `PacketGroups` | Included client packets |
| --- | --- |
| `movement` | `position`, `position_look`, `look`, `flying`, `vehicle_move`, `steer_vehicle`, `entity_action` |
| `inventory` | `window_click`, `close_window`, `held_item_slot`, `set_creative_slot`, `craft_recipe_request` |
| `interaction` | `block_dig`, `block_place`, `use_item`, `use_entity`, `arm_animation`, `update_sign` |
| `chat` | `chat`, `chat_message`, `chat_command`, `chat_command_signed`, `tab_complete` |

Grants automatically end when the participant leaves.

:::caution Avoid conflicting packets
The server only sees one player. If both the driver and a bot send movement or inventory packets simultaneously, the server may desync or kick the account. Grant non-overlapping packet groups or pass `{ exclusive: true }`.
:::

## Status line and sending packets directly

```js
// Set a persistent status line (action bar in vanilla, top bar in JNbot Client)
steve.status = "Farming wheat"
steve.status = undefined // clear

// Inject packets directly (bypasses packet handlers)
session.write("c2s", "arm_animation", { hand: 0 })
session.write("c2s", "chat_command", { command: "spawn" })
session.write("s2c", "held_item_slot", { slot: 0 }, steve.id) // omit id to send to all
```

`session.writeRaw(direction, bytes, participantId?)` sends raw packet bytes directly.

## Session events

```js
session.on("participant", (action, participant, reason) => {}) // "attached" | "detached"
session.on("driver", ({ driver, previous }) => {})
session.on("reconnect", (state) => {})
session.on("close", (session, reason) => {})
```
