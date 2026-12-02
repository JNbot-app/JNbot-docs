---
sidebar_position: 4
title: Proxy plugins and debugging
description: Add custom /jnbot commands, session packet handlers, and programmatic debug recordings
---

# Proxy plugins and debugging

A `ProxyPlugin` bundles packet handlers and `/jnbot` chat commands for a session. Each session has its own `pluginManager` and its own instance of each enabled plugin.

Every session starts with two built-in plugins: `core` (`status`, `sessions`, `join`) and `debug` (packet capture). All enabled plugins stop automatically when their session closes.

## Write a `ProxyPlugin`

Extend `ProxyPlugin`, register packet listeners in `start()`, and clean them up in `stop()`:

```js
const { ProxyPlugin } = require("JNbot")

class Coords extends ProxyPlugin {
  constructor(session) {
    super(session, {
      name: "coords",
      description: "Remembers where the driver is",
      commands: [
        {
          name: "where",
          description: "Show the last known position",
          handler: (args, sender) => this.where(sender),
        },
      ],
    })
    this.position = null
  }

  start() {
    this.pipeline.on("position", this.onMove)
  }

  stop() {
    this.pipeline.off("position", this.onMove)
  }

  onMove = (packet) => {
    if (packet.sourceParticipantId === this.connection.driver?.id) {
      this.position = packet.data
    }
  }

  where(sender) {
    if (!this.position) return sender.tell("§7No position yet")
    const { x, y, z } = this.position
    sender.tell(`§e${Math.floor(x)} ${Math.floor(y)} ${Math.floor(z)}`)
  }
}
```

Available members inside a `ProxyPlugin`:
- `this.connection`: The `ProxySession`
- `this.pipeline`: The session's `PacketPipeline`
- `this.tell(message)`: Sends a chat message to the current driver
- `this.meta`: Plugin metadata (`name`, `description`, `commands`)

### Command definition

Each command object accepts `name`, `description`, optional `args` (help text only), optional `hidden: true` (omits from `/jnbot` help), and `handler(args, sender)`. Reply using `sender.tell(...)` with `§` color codes. Throwing inside a handler displays the error to the sender.

## Enable and manage plugins

Enable a plugin automatically for every new session:

```js
proxy.on("session", (action, session) => {
  if (action === "created") session.pluginManager.enablePlugin(Coords)
})
```

Manage plugins on a session:

```js
const manager = session.pluginManager
manager.getPlugin("coords")      // running instance or undefined
manager.disablePlugin("coords")  // calls stop() and unregisters commands
manager.plugins                  // Map<name, ProxyPlugin>
```

`enablePlugin` starts the plugin immediately and throws if a plugin with the same `name` is already active in that session.

## Programmatic debug recordings

Use the built-in `debug` plugin to capture a session's traffic to `.json` + `.log.gz` files (viewable under **Advanced → Proxy → Recordings**):

```js
const { RECORDINGS_PATH } = require("JNbot")

const debug = session.pluginManager.getPlugin("debug")
debug.startDebug({
  fileName: `${RECORDINGS_PATH}/login-issue`, // keep inside RECORDINGS_PATH to show in app
  full: false,                                // true keeps packets > 8 KB (such as chunks)
})

// Later
debug.stopDebug()
```

Check `debug.active` and `debug.fileId` for current state. Recordings stop automatically at `limits.debugDiskBytes` (256 MB by default).
