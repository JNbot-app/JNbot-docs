---
sidebar_position: 1
title: Proxy server
description: Start a ProxyServer in a plugin, configure admission rules, and subscribe to proxy events
---

# Proxy server

`ProxyServer` listens for Minecraft clients and bots and creates the [sessions](./sessions.md) they share. For using the built-in proxy from the JNbot UI, see the [JNbot Proxy user guide](../../features/proxy.md).

```js
const { ProxyServer } = require("JNbot")

const proxy = new ProxyServer({
  proxyPort: 25566,
  host: "play.example.net",
  port: 25565,
})

await proxy.ready
console.log(`Listening on port ${proxy.config.proxyPort}`)
```

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `proxyPort` | `25565` (`25577` if target is `localhost:25565`) | Local port clients and bots connect to. |
| `host`, `port` | Active server profile | Target Minecraft server. |
| `onlineMode` | `false` | Require Microsoft authentication for clients connecting to the proxy. |
| `reconnect` | `{ attempts: 5, delayMs: 5000 }` | Auto-reconnect settings on server drop, or `false` to disconnect everyone immediately. |
| `limits.transferTimeoutMs` | `30000` | Maximum time allowed for a switch or move. |
| `limits.admissionWaitMs` | `15000` | Maximum time admission handlers may take per client. |
| `limits.maxPendingAdmissions` | `100` | Maximum concurrent clients waiting for admission. |
| `limits.debugDiskBytes` | `256 MB` | Maximum disk size for one debug recording. |
| `fallbackVersion` | `"1.20.4"` | Version reported in server-list pings when a client's version is unknown. Actual connections always use the client's real version. |

The proxy logs into the target server as the session's account, reusing saved Microsoft tokens for JNbot accounts and offline auth for other usernames.

## Admission control

When a client connects, the proxy runs your admission handlers in order. The first handler that returns a decision wins. If none returns a decision, the client starts a new session for its own account.

```js
proxy.onAdmission(({ username }) => {
  if (username === "Steve") return { type: "reject", reason: "Not allowed" }

  const existing = [...proxy.sessions.values()].find((s) => s.account === username)
  if (existing) return { type: "join", sessionId: existing.id }
})
```

| Decision | Effect |
| --- | --- |
| `{ type: "new-session", account?, host?, port? }` | Starts a new server session with optional overrides. |
| `{ type: "join", sessionId }` | Attaches the client to an existing session in `syncing` role. Call `session.switchTo()` or `session.sync()` to finish loading the world. |
| `{ type: "reject", reason }` | Disconnects the client with `reason`. |

Handlers may be `async`. The request object includes `username`, `protocol`, and an `AbortSignal` (`signal`) that aborts if the client disconnects early.

## Managing sessions and participants

```js
// High-level control transfers (resolve to { ok: true } or { ok: false, code, message }, never throw)
await proxy.switch("Steve")
await proxy.move("Steve", targetSession)
await proxy.move("Steve", targetSession, { drive: false }) // join as spectator

// Lookups and messaging
proxy.sessions                  // Map<sessionId, ProxySession>
proxy.getSession(id)
proxy.getParticipants()         // all participants across all sessions
proxy.getParticipant("Steve")   // by username or participant ID
proxy.getInfo()                 // plain snapshot used by the JNbot UI

proxy.tell("Steve", "Hello")
proxy.broadcast("Restarting soon")
proxy.kick("Steve", "Maintenance")
proxy.stop()                    // closes every session and stops listening
```

## Events

```js
proxy.on("session", (action, session, reason) => {})         // "created" | "ended"
proxy.on("participant", (action, participant, session, reason) => {}) // "attached" | "detached"
proxy.on("driver", ({ session, driver, previous }) => {})    // driver may be undefined
proxy.on("reconnect", (session, state) => {})                // { attempt, attempts, reason } or undefined
proxy.on("packetError", (error) => {})                       // decode/encode error (packet still forwarded)
proxy.on("change", () => {})                                 // fired at most once per tick when getInfo() changes
```

To intercept packets across every current and future session, use `proxy.onPacket()`. See [Packet interception](./packets.md).
