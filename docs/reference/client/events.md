---
sidebar_position: 3
title: Client events
description: Event names and payload shapes emitted by JNbot Client
---

# Client events

Subscribe with `await mc.on(eventName, handler)`, which resolves to an async unsubscribe function. Monitoring stays inactive for any event without subscribers.

```js
const off = await mc.on("chat", ({ message }) => {
  console.log(message)
})

// Later
await off()
```

## Event summary

| Event | Trigger | Payload fields |
| --- | --- | --- |
| `move` | Position or rotation changed (throttled) | `{ x, y, z, yaw, pitch, dimension?, ts }` |
| `chat` | Chat, game, or action bar message arrived | `{ message, kind: 'chat' \| 'game' \| 'actionbar', ts }` |
| `windowOpen` | Handled container opened | `{ syncId, screenClass?, title?, ts }` |
| `windowClose` | Handled container closed | `{ syncId, ts }` |
| `updateSlot` | Visible container slots or cursor item changed | `{ syncId, changedSlots: [{ slot, stack }], cursorStack, ts }` |
| `forceMove` | Player moved an unusually large distance at once | `{ from: { x, y, z }, to: { x, y, z }, dist, ts }` |
| `healthChanged` | Health, max health, or food changed (max 1 per 250 ms) | `{ health, maxHealth, food, ts }` |
| `death` / `respawn` | Player died or respawned | `{ ts }` |
| `kicked` | Player disconnected | `{ reason, ts }` |
| `pathArrived` | Navigation reached its target | `{ durationMs, nodes, taskId?, ts }` |
| `pathFailed` | Navigation stopped early (`no_path`, `out_of_range`, `goal_unreachable`, `stuck`, `cancelled`, `input_override`, `disconnected`) | `{ reason, taskId?, ts }` |
| `entitySpawned` | Entities entered nearby tracked area (max 1 check/sec) | `{ entities: [{ id, type, name, x, y, z, isAlive, hostile, distance? }], ts }` |
| `entityDied` | Nearby entities died | `{ ids: number[], ts }` |
| `entityDespawned` | Entities left tracked area or unloaded without death | `{ ids: number[], ts }` |
| `playerStateChanged` | Fire, item-use, swimming, gliding, or air changed | `{ onFire, usingItem, swimming, gliding, air, ts }` |
| `heldItemChanged` | Main hand, off hand, or selected hotbar slot changed | `{ mainHand, offHand, selectedHotbarSlot?, ts }` |
| `effectsChanged` | Active status effects changed | `{ effects: [{ id, amplifier, duration }], ts }` |
| `dimensionChanged` | Player changed dimension | `{ from, to, ts }` |
| `blockChanged` | Blocks changed in a watched region (max 128 per event) | `{ watchId, changes: BlockInfo[], ts }` |
| `uiAction` | User clicked, toggled, or closed a plugin control screen | `{ uiId, elementId, action: 'click' \| 'change' \| 'close', value, ts }` |
| `taskCompleted` | Mining or entity automation task finished | `{ taskId, type, mined?, skipped?, ts }` |
| `taskFailed` | Mining or entity automation task failed | `{ taskId, type, reason?, mined?, skipped?, ts }` |
