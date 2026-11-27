---
sidebar_position: 2
title: Client API
description: Typed method reference for the JNbot Client handle
---

# Client API

Methods available on the handle returned by `script.getMcClient(clientId)`. Properties ending in `?` are optional.

## Getting handles

- `script.getMcClients()`: Returns all connected Minecraft clients.
- `script.getMcClient(clientId: string)`: Returns the handle for one client ID.

## Chat, movement, and looking

| Method | Description |
| --- | --- |
| `mc.chat(message: string)` | Sends a chat message or command. |
| `mc.setMovement({ forward?, back?, left?, right?, jump?, sneak?, sprint? })` | Sets provided boolean movement keys (omitted keys stay unchanged). Starting manual movement cancels active navigation and entity tasks. |
| `mc.setKey({ key, pressed: boolean })` | Sets one key: `'forward'`, `'back'`, `'left'`, `'right'`, `'jump'`, `'sneak'`, `'sprint'`, `'attack'`, or `'use'`. |
| `mc.look({ yaw, pitch, mode?: 'absolute' \| 'delta' })` | Sets view angles immediately (default `mode: 'absolute'`). |
| `mc.lookAt({ x, y, z })` | Looks immediately at a world position. |
| `mc.smoothLook({ yaw, pitch, mode?, durationMs?, easing?, taskId? })` | Rotates smoothly (`easing`: `'linear'`, `'easeIn'`, `'easeOut'`, `'easeInOut'`). |
| `mc.smoothLookAt({ x, y, z, durationMs?, easing?, taskId? })` | Rotates smoothly toward a world position. |
| `mc.stopSmoothLook(taskId?)` / `mc.smoothLookStatus()` | Stops or inspects the active smooth rotation. |
| `mc.click(button?: 'left' \| 'right')` | Clicks the current target (default `'left'`). |

## Player state and actions

| Method | Description |
| --- | --- |
| `mc.getCurrentPosition()` | Returns `{ x, y, z, yaw, pitch, dimension }`. |
| `mc.getHealth()` | Returns health, max health, food, saturation, air, and armor values. |
| `mc.getExperience()` | Returns experience level, total experience, and progress. |
| `mc.getHeldItems()` | Returns selected hotbar slot and main-hand / off-hand stacks. |
| `mc.getStatusEffects()` | Returns active status effects (`id`, `amplifier`, `duration`, visibility flags). |
| `mc.getPlayerState()` | Returns boolean flags (on-ground, flying, sprinting, sneaking, swimming, using item, sleeping, burning, riding). |
| `mc.swingArm({ hand?: 'main' \| 'off' })` | Swings the specified hand. |
| `mc.dropItem({ entireStack?: boolean })` | Drops one item or the entire selected stack. |
| `mc.dig({ x, y, z, face? })` / `mc.stopDig()` | Starts or stops breaking a block (`face`: `'up'`, `'down'`, `'north'`, `'south'`, `'east'`, `'west'`). |
| `mc.placeBlock({ x, y, z, face?, hand? })` | Uses the held item against a block face. |
| `mc.activateBlock({ x, y, z, face?, hand? })` | Interacts with a block at a coordinate. |
| `mc.useOnLooked({ maxDistance? })` | Interacts with the block currently in front of the player. |
| `mc.useItem({ hand? })` / `mc.releaseUseItem()` | Starts or stops using the held item. |
| `mc.swapHands()` | Swaps main-hand and off-hand items. |
| `mc.equip({ itemId?, slot?, destination })` | Equips an item to `'hand'`, `'off-hand'`, `'head'`, `'chest'`, `'legs'`, `'feet'`, or `'hotbar'`. |
| `mc.sleep()` / `mc.wake()` | Uses the bed in front of the player or leaves the current bed. |
| `mc.respawn()` | Requests a respawn after death. |

## Inventory and containers

| Method | Description |
| --- | --- |
| `mc.getInventory()` | Returns all non-empty player inventory slots (includes damage, stack limits, glint, and component summary). |
| `mc.findInventoryItems({ matching: string, limit? })` | Finds items by item ID, short ID, or display name. Returns `{ totalCount, items }`. |
| `mc.countInventoryItem(matching: string)` | Returns total item count across matching stacks. |
| `mc.getCurrentWindow()` | Returns open container slots, cursor item, selected hotbar slot, type, and properties (or `null`). |
| `mc.clickSlot({ slot, button?, actionType?, syncId? })` | Performs a slot click in the current container. |
| `mc.moveInventorySlot({ from, to })` | Moves a stack between visible slot indexes (swaps if occupied). |
| `mc.swapInventorySlots({ from, to })` | Swaps two visible slot indexes. |
| `mc.quickMoveInventorySlot(slot: number)` | Shift-clicks one slot between player inventory and open container. |
| `mc.transferInventory({ from: 'player' \| 'container', matching?, limit? })` | Quick-moves matching stacks (omit `matching` or pass `'*'` for any item). |
| `mc.setHotbarSlot(slot: number)` | Selects hotbar slot `0` to `8`. |
| `mc.closeWindow()` | Closes the current container. |

## Entities and entity tasks

Starting a new entity automation task replaces the current one. Pass `taskId` to `stopTask` so an old cancel request cannot stop a newer task.

| Method | Description |
| --- | --- |
| `mc.getEntityById({ id: number })` | Returns position, health, equipment, state flags, and distance for one entity. |
| `mc.findEntities(filter?)` | Finds nearby entities sorted by distance (`type?`, `name?`, `radius?`, `limit?`, `hostile?`). |
| `mc.nearestEntity(filter?)` | Returns the nearest matching entity or `null`. |
| `mc.getNearbyEntities(options?)` | Legacy entity query (`radius?`, `limit?`, `includePlayers?`, `type?`). Prefer `findEntities()`. |
| `mc.getOnlinePlayers()` | Returns visible online players. |
| `mc.lookAtEntity(id: number)` | Looks at an entity by numeric ID. |
| `mc.attackEntity({ id: number })` | Attacks an entity once. |
| `mc.useEntity({ id: number, hand? })` | Interacts with an entity. |
| `mc.followEntity({ id, distance?, sprint?, taskId? })` | Follows a moving entity continuously. |
| `mc.attackEntityUntilDead({ id, distance?, sprint?, taskId? })` | Approaches and attacks an entity until it dies or fails. |
| `mc.stopTask(taskId?)` / `mc.taskStatus()` | Stops or inspects the active entity task. |

## World, blocks, and block watches

| Method | Description |
| --- | --- |
| `mc.getBlockAt({ x, y, z })` | Returns the block at a position. |
| `mc.blockAtCursor({ maxDistance? })` | Returns the block under the crosshair. |
| `mc.raycast({ maxDistance? })` | Finds the first block along the player's view ray. |
| `mc.findBlock({ matching, maxDistance?, useExtraInfo? })` | Returns the nearest matching block or `null`. `matching` takes a block ID, short ID, or array. |
| `mc.findBlocks({ matching, maxDistance?, count?, useExtraInfo? })` | Returns multiple matching blocks sorted by distance. |
| `mc.scanBox({ from, to, matching?, count? })` | Scans a rectangular box and returns bounded results. |
| `mc.getColumn({ x, z })` | Returns heightmap info and the top block for a column. |
| `mc.getBiome({ x, y, z })` / `mc.getLight({ x, y, z })` | Returns biome info or block/sky/total light levels. |
| `mc.getWorldInfo()` | Returns dimension, time, weather, difficulty, and ambient darkness. |
| `mc.getSignText({ x, y, z })` | Returns front and back sign lines or `null`. |
| `mc.watchBlocks({ id?, from, to, intervalMs? })` | Watches a region (max 4,096 blocks, min interval 100 ms) and emits `blockChanged` (max 128 blocks per event). Subscribe before creating the watch. |
| `mc.unwatchBlocks(id)` / `mc.clearBlockWatches()` | Removes one or all block watches. |

## Navigation and mining

Navigation avoids common hazards (lava, fire, cactus, magma, campfires, powder snow). Every navigation and mining method accepts `movement: 'auto' | 'walk' | 'fly'` (`'auto'` flies while the player is already flying and walks otherwise). Flight navigation brakes into turns and clears residual momentum when stopping.

| Method | Description |
| --- | --- |
| `mc.goto({ x, y, z, maxNodes?, maxRange?, sprint?, arriveRadius?, movement?, taskId? })` | Navigates to coordinates. |
| `mc.gotoEntity({ id, maxNodes?, maxRange?, sprint?, arriveRadius?, movement?, taskId? })` | Navigates to an entity's position. |
| `mc.gotoBlock({ matching, maxDistance?, maxNodes?, maxRange?, sprint?, arriveRadius?, movement?, taskId? })` | Finds and navigates to the nearest matching block. |
| `mc.flee({ x, z, distance?, sprint?, movement?, taskId? })` | Moves away from a horizontal coordinate. |
| `mc.stopPath(taskId?)` / `mc.pathStatus()` | Stops navigation or returns `{ active, index, pathLength, taskId?, movement }`. |
| `mc.mineBlock({ x, y, z, reach?, maxRange?, autoTool?, sprint?, movement?, blockTimeoutMs?, taskId? })` | Mines one block at a coordinate. |
| `mc.mineNearest({ matching, maxBlocks?, maxDistance?, reach?, maxRange?, autoTool?, sprint?, movement?, blockTimeoutMs?, taskId? })` | Mines up to `maxBlocks` nearby matching blocks in distance order. |
| `mc.veinMine({ x, y, z, matching?, diagonal?, maxBlocks?, maxDistance?, reach?, maxRange?, autoTool?, sprint?, movement?, blockTimeoutMs?, taskId? })` | Mines connected blocks from a starting coordinate (defaults to the starting block's type, set `diagonal: true` for corners/edges). |
| `mc.stopMining(taskId?)` / `mc.miningStatus()` | Stops mining or returns `{ active, taskId?, type, phase, mined, skipped, queued, block }`. |

Navigation results include `ok`, `reason`, `searchMs`, `visited`, `pathLength`, `etaMs`, `start`, `end`, and `taskId` when available.

## Automation helpers, UI, notifications, and metadata

| Method | Description |
| --- | --- |
| `mc.runSequence(steps)` | Runs up to 64 `{ method, params? }` calls in order in one round trip. |
| `mc.waitFor(probe, predicate, { timeoutMs?, intervalMs? })` | Polls an async `probe` until `predicate(result)` returns true (defaults: 10s timeout, 250 ms interval). |
| `mc.openUi({ id, title, elements })` / `mc.closeUi(id?)` | Opens or closes a native Minecraft control screen (`label`, `toggle`, `button`). Subscribe to `uiAction` before opening and persist toggle state in your plugin. |
| `mc.toast({ title, body?, kind?, durationMs? })` / `mc.clearToasts()` | Shows (`'info'`, `'ok'`, `'warn'`, `'error'`) or clears in-game toast notifications. |
| `mc.marker({ id?, x, y, z, label?, color?, ttlMs? })` | Adds a world marker and returns its ID. Remove with `mc.removeMarker({ id })` or `mc.clearMarkers()`. |
| `mc.beep({ sound?, volume?, pitch? })` / `mc.flashWindow()` | Plays a local sound or flashes the Minecraft window for attention. |
| `mc.getWindowInfo()` / `mc.setWindowTitle({ title })` / `mc.setFullscreen({ fullscreen? })` | Inspects or updates the Minecraft window. |
| `mc.apiList()` / `mc.apiVersion()` / `mc.apiCapabilities()` | Inspects supported methods, events, versions, and limits. |
| `mc.request(method, params?)` | Calls an API method by name. Prefer typed methods above when available. |
| `mc.on(event, handler)` | Subscribes to a client event and resolves with an unsubscribe function. See [Events](./events.md). |
