---
sidebar_position: 1
title: JNbot Proxy
description: Take over a bot's account in Minecraft, switch between accounts, and stay connected on drops
---

# JNbot Proxy

JNbot Proxy sits between Minecraft and your server. Bots and Minecraft clients connect to the proxy while the proxy maintains a single connection to the real server per account.

With JNbot Proxy you can:
- Take over a bot's account in your own Minecraft client without reconnecting to the server
- Hand control back to the bot when you finish
- Jump between accounts while staying connected
- Stay connected through brief server kicks or restarts while the proxy reconnects for you
- Record packets for debugging or inspect traffic from plugins

Every client in a session must run the same Minecraft version as that session. JNbot Proxy does not translate between versions.

## Sessions and roles

A **session** is one server connection logged in as one account. Every bot or client attached to that session is a **participant** with a role:

| Role | Meaning |
| --- | --- |
| **Playing (`driver`)** | Sends movement and actions to the server. Only one driver exists per session. |
| **Spectating (`spectator`)** | Receives everything the server sends, but its own actions are not forwarded. Bots wait here while you play. |
| **Joining (`syncing`)** | Newly connected and currently loading the world state from the session. |

Because spectators keep receiving server packets, a spectating bot always stays in sync with the world. That lets you swap control back and forth without a reconnect.

## Use the proxy in the app

1. Open **Advanced → Proxy** and select **Start Proxy**.
2. Start your bots normally. While the proxy is running, bots route through it automatically.
3. Each bot appears under **Connected Players** as its own session.

Each session row provides these controls:

| Control | What it does |
| --- | --- |
| **Play** | Launches Minecraft as that account and takes over from the bot. |
| **Take over** | Arms the session for 60 seconds so the next Minecraft client that connects takes it over. Use this if you launch Minecraft yourself. |
| **Give control** | Shown next to a spectator. Hands control back (for example, back to the bot). |
| **Kick** | Disconnects that participant. |
| **Bug icon** | Starts or stops a debug packet recording for that session. |

:::tip Connecting manually
Point Minecraft at `127.0.0.1` using the port displayed on the Proxy page. Connecting with the same username as an active session joins that session and takes control.
:::

Taking over requires a bot (or JNbot Client) in the session that has finished loading the world. **Play** and **Take over** stay disabled until one is ready, and their tooltip explains why.

## In-game commands and switching

Type these commands in chat while connected through the proxy (they never reach the server):

| Command | Action |
| --- | --- |
| `/jnbot` | Lists all available proxy commands. |
| `/jnbot status` | Shows the server, version, current driver, and your role. |
| `/jnbot sessions` | Lists all active sessions on the proxy. |
| `/jnbot join <account>` | Moves you into another account's session. |
| `/jnbot debug` | Starts or stops a debug packet recording. |

### Switching accounts in JNbot Client

In the JNbot Client, open the pause menu, select **Sessions**, and click any account to move into its session with a brief loading screen.

Moving between sessions requires:
- Minecraft 1.20.2 or newer
- The same Minecraft version on both sessions
- A bot in the target session that has loaded the world

If you were the last participant in your previous session, that session closes automatically.

### Spectating and auto-reconnect

- **Spectating:** While a bot or another client drives your session, vanilla clients display who is playing in the action bar, and JNbot Client displays it in a small bar at the top of the screen.
- **Auto-reconnect:** On Minecraft 1.20.2 or newer, if the server kicks you or drops the connection, the proxy keeps all participants on a loading screen and retries 5 times (5 seconds apart). If all retries fail, everyone receives the server's real kick message. Older versions disconnect immediately.

## Debug packet recordings

Debug recordings log every packet in both directions for troubleshooting. They are for inspection only and cannot be replayed.

- Start or stop one with the **bug icon** on a session row, or by typing `/jnbot debug` in game.
- View saved recordings under **Recordings** on the **Advanced → Proxy** page.
- Recordings stop automatically at 256 MB (`limits.debugDiskBytes`) and notify the driver in chat.

Want to script custom proxy behavior, packet filters, or `/jnbot` commands? See the [JNbot Proxy API reference](../reference/proxy/server.md).
