---
sidebar_position: 4
title: Client examples
description: Practical code recipes for controlling Minecraft clients with JNbot Client
---

# Client examples

Each example assumes at least one Minecraft client is connected and `mc` was obtained with:

```js
const clients = await script.getMcClients()
if (clients.length === 0) throw new Error("No Minecraft client connected")
const mc = script.getMcClient(clients[0].clientId)
```

## Reply to chat messages

```js
await mc.on("chat", async ({ message, kind }) => {
  if (kind !== "chat") return
  if (!message.toLowerCase().includes("hello")) return
  await mc.chat("Hello!")
})
```

## Hold movement keys safely

Always release keys in a `finally` block so errors do not leave movement stuck:

```js
try {
  await mc.setMovement({ forward: true, sprint: true })
  await new Promise((resolve) => setTimeout(resolve, 2_000))
} finally {
  await mc.setMovement({ forward: false, sprint: false })
}
```

## Smoothly rotate camera

```js
const rotation = await mc.smoothLook({
  yaw: 180,
  pitch: -15,
  durationMs: 1_200,
  easing: "easeInOut",
})

await mc.waitFor(
  () => mc.smoothLookStatus(),
  (status) => !status.active,
  { timeoutMs: 5_000, intervalMs: 100 },
)
```

## Navigate to a block or flying coordinate

```js
// Walk to nearest diamond ore
const res = await mc.gotoBlock({
  matching: ["minecraft:diamond_ore", "minecraft:deepslate_diamond_ore"],
  maxDistance: 48,
  arriveRadius: 2,
  sprint: true,
})

if (res.ok) {
  await mc.waitFor(
    () => mc.pathStatus(),
    (status) => !status.active,
    { timeoutMs: 60_000, intervalMs: 250 },
  )
}

// Fly to a coordinate (use movement: "auto" to support both walking and flying)
await mc.goto({ x: 250, y: 120, z: -80, movement: "fly", arriveRadius: 1.5 })
```

## Follow or attack nearby entities

```js
// Follow the nearest player
const player = await mc.nearestEntity({ type: "minecraft:player", radius: 64 })
if (player) {
  const task = await mc.followEntity({ id: player.id, distance: 3, sprint: true })
  // Stop safely using taskId so a newer task is never cancelled
  await mc.stopTask(task.taskId)
}

// Attack the nearest hostile mob until dead
const mob = await mc.nearestEntity({ hostile: true, radius: 32 })
if (mob) {
  await mc.attackEntityUntilDead({ id: mob.id, distance: 3, sprint: true })
  await mc.waitFor(
    () => mc.taskStatus(),
    (status) => !status.active,
    { timeoutMs: 60_000, intervalMs: 250 },
  )
}
```

## Equip items and deposit into an open container

```js
const helmets = await mc.findInventoryItems({ matching: "diamond_helmet", limit: 1 })
if (helmets.items.length > 0) {
  await mc.equip({ slot: helmets.items[0].slot, destination: "head" })
}

if (await mc.getCurrentWindow()) {
  const moved = await mc.transferInventory({
    from: "player",
    matching: "minecraft:cobblestone",
    limit: 64,
  })
  console.log(`Moved ${moved.affected} stacks`)
}
```

## Watch a block region for changes

```js
const off = await mc.on("blockChanged", ({ watchId, changes }) => {
  if (watchId !== "crop-area") return
  for (const block of changes) {
    console.log(`${block.blockId} changed at`, block.position)
  }
})

await mc.watchBlocks({
  id: "crop-area",
  from: { x: 100, y: 60, z: 100 },
  to: { x: 115, y: 67, z: 115 },
  intervalMs: 500,
})

// Clean up when done
await mc.unwatchBlocks("crop-area")
await off()
```

## Open a native plugin control screen

```js
let autoFollow = false

await mc.on("uiAction", async ({ uiId, elementId, action, value }) => {
  if (uiId !== "player-tools") return

  if (elementId === "autoFollow" && action === "change") {
    autoFollow = value
    if (!autoFollow) return mc.stopTask()
    const target = await mc.nearestEntity({ type: "minecraft:player", radius: 64 })
    if (target) await mc.followEntity({ id: target.id, distance: 3 })
  }

  if (elementId === "stop" && action === "click") {
    autoFollow = false
    await mc.stopTask()
    await mc.stopPath()
  }
})

await mc.openUi({
  id: "player-tools",
  title: "Player tools",
  elements: [
    { type: "label", label: "Automation settings" },
    { type: "toggle", id: "autoFollow", label: "Follow nearest player", value: autoFollow },
    { type: "button", id: "stop", label: "Stop movement" },
  ],
})
```

## Mark blocks and notify the player

```js
const found = await mc.findBlocks({
  matching: "minecraft:ancient_debris",
  maxDistance: 32,
  count: 10,
})

for (const [i, block] of found.blocks.entries()) {
  await mc.marker({
    id: `debris-${i}`,
    ...block.position,
    label: `Ancient debris ${i + 1}`,
    color: "#f97316",
    ttlMs: 60_000,
  })
}

await mc.toast({
  title: "Scan complete",
  body: `Marked ${found.blocks.length} ancient debris blocks.`,
  kind: "ok",
})
await mc.beep()
```
