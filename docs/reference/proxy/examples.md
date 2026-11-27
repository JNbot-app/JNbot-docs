---
sidebar_position: 5
title: Proxy examples
description: Complete runnable JNbot Proxy plugin scripts
---

# Proxy examples

Each script runs its own proxy on port `25566` alongside the app's built-in proxy. Connect Minecraft to `127.0.0.1:25566`.

## Take over a bot's account

```js
const { Bot, ProxyServer } = require("JNbot")

const proxy = new ProxyServer({ proxyPort: 25566 })

proxy.onAdmission(({ username }) => {
  const session = [...proxy.sessions.values()].find((s) => s.account === username)
  if (session) return { type: "join", sessionId: session.id }
})

proxy.on("participant", (action, participant, session) => {
  if (action === "attached" && participant.role === "syncing") {
    session.switchTo(participant)
  }
})

await proxy.ready
await Bot.join({ username: "Alex", minecraftProxy: { port: 25566 } })
```

## Spectate a bot as `watch_<account>`

```js
const { ProxyServer } = require("JNbot")

const proxy = new ProxyServer({ proxyPort: 25566 })

proxy.onAdmission(({ username }) => {
  if (!username.startsWith("watch_")) return
  const account = username.slice("watch_".length)
  const session = [...proxy.sessions.values()].find((s) => s.account === account)
  if (!session) return { type: "reject", reason: `Nobody plays ${account}` }
  return { type: "join", sessionId: session.id }
})

proxy.on("participant", async (action, participant, session) => {
  if (action !== "attached" || !participant.username.startsWith("watch_")) return
  const result = await session.sync(participant)
  if (!result.ok) participant.end(result.message)
})
```

## Hand control back after 5 minutes idle

```js
const { ProxyServer } = require("JNbot")

const proxy = new ProxyServer({ proxyPort: 25566 })
const IDLE_MS = 5 * 60 * 1000
const lastMove = new Map()

proxy.onPacket(["position", "position_look", "look"], (packet) => {
  lastMove.set(packet.sourceParticipantId, Date.now())
})

setInterval(() => {
  for (const session of proxy.sessions.values()) {
    const driver = session.driver
    if (!driver || driver.kind === "bot") continue
    if (!lastMove.has(driver.id)) lastMove.set(driver.id, Date.now())
    if (Date.now() - lastMove.get(driver.id) < IDLE_MS) continue

    const bot = [...session.participants.values()].find((p) => p.kind === "bot")
    if (!bot) continue
    driver.tell("§eYou were idle, the bot plays again.")
    session.switchTo(bot)
  }
}, 10_000)
```

## Let a bot answer chat while you play

```js
const { Bot, PacketGroups, ProxyServer } = require("JNbot")

const proxy = new ProxyServer({ proxyPort: 25566 })
const alex = await Bot.join({ username: "Alex", minecraftProxy: { port: 25566 } })

alex.on("chat", (username, message) => {
  if (message === "!ping") alex.chat("pong")
})

const revokes = new Map()
proxy.on("driver", ({ session, driver }) => {
  revokes.get(session.id)?.()
  revokes.delete(session.id)
  const bot = [...session.participants.values()].find((p) => p.kind === "bot")
  if (bot && driver && driver !== bot) {
    revokes.set(session.id, session.grant(bot, PacketGroups.chat))
  }
})
```

## Add a `/jnbot next` command to cycle accounts

Requires Minecraft 1.20.2 or newer:

```js
const { ProxyPlugin, ProxyServer } = require("JNbot")

class NextAccount extends ProxyPlugin {
  constructor(session) {
    super(session, {
      name: "next-account",
      description: "Jump to the next account",
      commands: [
        {
          name: "next",
          description: "Play the next account",
          handler: (args, sender) => this.next(sender),
        },
      ],
    })
  }

  async next(sender) {
    const sessions = [...this.connection.server.sessions.values()]
    const target = sessions[(sessions.indexOf(this.connection) + 1) % sessions.length]
    if (target === this.connection) return sender.tell("§cThere is no other account")

    sender.tell(`§7Switching to §f${target.account}`)
    const result = await this.connection.server.move(sender, target)
    if (!result.ok) sender.tell(`§c${result.message}`)
  }
}

const proxy = new ProxyServer({ proxyPort: 25566 })
proxy.on("session", (action, session) => {
  if (action === "created") session.pluginManager.enablePlugin(NextAccount)
})
```

## Block `/pay` across all sessions

```js
const { ProxyServer } = require("JNbot")

const proxy = new ProxyServer({ proxyPort: 25566 })

proxy.onPacket(["chat_command", "chat_command_signed"], (packet) => {
  if (!packet.data.command.startsWith("pay ")) return
  packet.drop()
  proxy.tell(packet.sourceParticipantId, "§c/pay is blocked on this proxy")
})
```

On Minecraft 1.18 and older, intercept `chat` packets whose `message` starts with `/`.
