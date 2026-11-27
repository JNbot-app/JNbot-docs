---
sidebar_position: 3
title: Packet interception
description: Read, modify, drop, and inject Minecraft packets passing through JNbot Proxy
---

# Packet interception

Packet handlers inspect or transform Minecraft packets as they flow through the proxy.

```js
proxy.onPacket("chat_command", (packet) => {
  console.log(`${packet.sourceParticipantId} ran /${packet.data.command}`)
})
```

## Where to attach handlers

| Method | Scope |
| --- | --- |
| `proxy.onPacket(names, handler)` | All current and future sessions. |
| `session.onPacket(names, handler)` | One session (server and all participants). Returns an unsubscribe function. |
| `participant.pipeline.on(names, handler)` | One participant only. Edits to `s2c` packets affect only that participant. |

Server-to-client (`s2c`) packets run through session handlers first, then each participant's pipeline.

`names` accepts a single packet name, an array of names, or `ANY_PACKET` (`"*"`).

:::caution Avoid `ANY_PACKET` in production
The proxy only decodes packets that have active listeners. Listening to `ANY_PACKET` forces every chunk, entity, and tick packet to be decoded, which adds heavy CPU overhead. Always subscribe to the specific packet names you need.
:::

## `PacketContext` fields and actions

| Member | Description |
| --- | --- |
| `name` | Packet name for the session's Minecraft version (from `minecraft-data`). |
| `direction` | `"c2s"` (client to server) or `"s2c"` (server to client). |
| `state` | Protocol phase: `"play"` or `"configuration"`. |
| `data` | Decoded fields, or `null` if decoding failed. |
| `unparsed` | `true` when the packet could not be decoded. |
| `raw` | Uncompressed packet bytes including the packet ID. |
| `sessionId`, `sourceParticipantId`, `targetParticipantId` | Routing metadata. |
| `markModified()` | Marks mutated `data` fields for re-encoding. (Untouched packets forward original bytes untouched.) |
| `drop()` | Stops the packet from being forwarded. |
| `inject(name, data)` | Sends an extra packet immediately after this one in the same direction. |
| `replaceRaw(bytes)` / `injectRaw(bytes)` | Replaces or injects raw bytes (useful when `unparsed` is `true`). |

Packets from non-driving participants still pass through handlers even though the proxy does not forward them to the server.

```js
// Modify a command
proxy.onPacket("chat_command", (packet) => {
  if (packet.data.command === "spawn") {
    packet.data.command = "hub"
    packet.markModified()
  }
})

// Drop a command and notify the sender
proxy.onPacket("chat_command", (packet) => {
  if (packet.data.command.startsWith("pay ")) {
    packet.drop()
    proxy.tell(packet.sourceParticipantId, "Payments are disabled on this proxy.")
  }
})
```

## Synchronous handlers and read-only observers

- **Handlers must be synchronous.** Returning a promise or using `async` is treated as an error. If a handler throws, all edits to that packet are rolled back, the original packet is forwarded, and `packetError` is emitted. Offload slow work with `setImmediate`:

```js
proxy.onPacket("chat_command", (packet) => {
  const command = packet.data.command
  setImmediate(() => saveToDatabase(command))
})
```

- **Use `observe` when you only read packets.** `session.pipeline.observe(names, handler)` skips rollback snapshots, making it cheaper than `on`:

```js
const stop = session.pipeline.observe("map_chunk", (packet) => {
  console.log(`Chunk ${packet.data.x}, ${packet.data.z}`)
})
```

Other pipeline methods: `on`, `once`, `off(names, handler)`, and `hasListeners(name)`.

## Version differences

Packet names and schemas come from `minecraft-data` and vary across Minecraft versions. For example, 1.18 and older use `chat`, while 1.19+ split it into `chat_message`, `chat_command`, and `chat_command_signed`. Handle all names used by your target Minecraft versions.
