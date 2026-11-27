---
sidebar_position: 1
title: Managed Server API
description: Inspect and control managed Fabric servers from code plugins
---

# Managed Server API

Code plugins can inspect and control managed Fabric servers hosted in JNbot through `script.getMcServers()` and `script.getMcServer(id)`. LAN servers and worlds joined through a Minecraft client are excluded.

For controlling a player's Minecraft game client instead of a server, see the [JNbot Client API](./client/overview.md).

## Get a server handle

`script.getMcServers()` returns summaries for all managed servers. `script.getMcServer(id)` returns a handle synchronously, and every method on the handle returns a promise.

```js
const { script } = require("JNbot")

const servers = await script.getMcServers()
const online = servers.find((s) => s.state === "online")
if (!online) throw new Error("No online managed server found")

const server = script.getMcServer(online.id)
const status = await server.getStatus()
console.log(`${status.name}: ${status.players} players`)

const cmd = await server.executeCommand("list")
console.log(cmd.output.join("\n"))
await server.broadcast("Server check complete")
```

## Server handle methods

| Method | Description |
| --- | --- |
| `getStatus()` | Returns current server status, player count, API version, and uptime. |
| `executeCommand(command)` | Runs a server console command and returns `{ result: number, output: string[] }`. |
| `broadcast(message)` | Broadcasts a message to all connected players. |
| `getPlayers()` | Returns all online players. |
| `getPlayer(nameOrUuid)` | Returns one player by name or UUID, or `null`. |
| `sendMessage(nameOrUuid, message)` | Sends a private message to a player. |
| `kickPlayer(nameOrUuid, reason?)` | Kicks a player with an optional reason. |
| `getWorlds()` | Lists available worlds and dimensions. |
| `getWorldInfo(dimension?)` | Returns details for a world or dimension. |
| `apiList()` / `apiVersion()` / `apiCapabilities()` | Discovers available methods, events, API version, and Minecraft version. |
| `request(method, params?)` | Invokes a raw server API method without a wrapper. |
| `on(event, handler)` | Subscribes to a server event and resolves with an unsubscribe function. |

## Data types

```ts
interface McServerHandleSummary {
  id: string
  name: string
  version: string
  state: "installing" | "stopped" | "starting" | "online" | "stopping" | "offline" | "error"
  apiState: "unsupported" | "offline" | "connecting" | "online" | "error"
}

interface McServerApiStatus extends McServerHandleSummary {
  apiVersion?: string
  players: number
  uptimeMs?: number
}

interface McServerPlayer {
  uuid: string
  name: string
  displayName?: string
  gameMode?: string
  dimension?: string
  position?: { x: number, y: number, z: number }
  latency?: number
}
```

## Events

```js
const off = await server.on("chat", ({ player, message, ts }) => {
  console.log(`[${ts}] ${player.name}: ${message}`)
})

// Later
off()
```

| Event | Payload |
| --- | --- |
| `stateChanged` | `{ previous, state }` |
| `started` | `{ ts }` |
| `stopping` | `{ ts }` |
| `playerJoin` | `{ player, ts }` |
| `playerLeave` | `{ player, reason?, ts }` |
| `chat` | `{ player, message, ts }` |
