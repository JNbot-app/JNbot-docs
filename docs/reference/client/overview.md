---
sidebar_position: 1
title: Overview
description: Observe and control connected Minecraft clients from JNbot plugins
---

# JNbot Client

JNbot Client lets a JNbot plugin observe and control a player's live Minecraft client (as opposed to a headless `Bot`). It exposes typed methods for movement, looking, mining, pathfinding, inventory management, block watching, custom in-game control screens, and events.

## Connect to a client

```js
const { script } = require("JNbot")

const clients = await script.getMcClients()
if (clients.length === 0) {
  script.notification({
    type: "warning",
    title: "No Minecraft client",
    message: "Connect a Minecraft client before running this plugin.",
  })
  return
}

const mc = script.getMcClient(clients[0].clientId)
```

Each connected client has its own handle, so a single plugin can drive multiple clients in parallel.

## Quick example: vein mine diamond ore

```js
const [{ clientId }] = await script.getMcClients()
const mc = script.getMcClient(clientId)

const ore = await mc.findBlock({
  matching: ["minecraft:diamond_ore", "minecraft:deepslate_diamond_ore"],
  maxDistance: 48,
})

if (!ore) {
  await mc.toast({ title: "No diamond ore found", kind: "warn" })
  return
}

const task = await mc.veinMine({
  ...ore.position,
  matching: ["minecraft:diamond_ore", "minecraft:deepslate_diamond_ore"],
  maxBlocks: 32,
  movement: "auto",
})

if (!task.ok) {
  await mc.toast({ title: "Could not mine the ore", body: task.reason, kind: "error" })
  return
}

await mc.waitFor(
  () => mc.miningStatus(),
  (status) => !status.active,
  { timeoutMs: 60_000, intervalMs: 250 },
)
```

## Performance best practices

- **Subscribe only to events you need.** Event listeners stay inactive until a plugin subscribes.
- **Watch regions instead of polling.** Use `watchBlocks()` rather than scanning a box in a loop.
- **Query specific items.** Use `findInventoryItems()` or `countInventoryItem()` instead of fetching the full inventory repeatedly.
- **Use built-in tasks.** Prefer `veinMine`, `mineNearest`, `goto`, and `followEntity` over sending tight loops of manual look/dig/movement calls.
- **Keep polling intervals reasonable.** Use at least `250` ms for normal `waitFor()` checks.
- **Release held keys in `finally`.** Always wrap `setMovement()` or `setKey()` in `try/finally` so a thrown error never leaves a key stuck down.

Continue with the [Client API reference](./api.md), [Events](./events.md), and [Examples](./examples.md).
