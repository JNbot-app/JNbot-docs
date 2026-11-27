---
sidebar_position: 5
title: Minecraft Launcher
description: Launch Minecraft with JNbot Client, manage versions and mods, and configure JVM settings
---

# Minecraft Launcher

Open **Minecraft → Launcher** in the desktop app to launch Minecraft Java Edition directly from JNbot, manage versions and mods, and connect the live game to JNbot plugins, [Recordings](../automation/recordings.md), [JNbot Proxy](./proxy.md), and [Minecraft servers](./minecraft-servers.md).

## Tabs overview

- **Play:** Pick an account, selected version, and optional gamemode, then launch Minecraft. Running sessions and connected clients appear here along with launch diagnostics and logs.
- **Versions:** Browse and select Minecraft versions and launcher types (including **JNbot Client**).
- **Mods:** Manage installed mods for the selected Minecraft version and loader once an account and version are chosen.
- **Settings:** Set a custom **Minecraft Directory** (where versions, assets, and mods are stored) and add **Extra JVM arguments** (for example, `-Xmx2G -Xms1G -XX:+UseG1GC`).

## Why use JNbot Client

Launching with **JNbot Client** connects your live Minecraft window to JNbot so you can:
- Record tasks without code in [Record and replay](../automation/recordings.md)
- Switch accounts from the pause menu (**Sessions**) when using [JNbot Proxy](./proxy.md)
- Share an open singleplayer world without configuring LAN ports in [Minecraft servers](./minecraft-servers.md)
- Control or observe the live game from plugins using the [JNbot Client API](../reference/client/overview.md)

## Troubleshooting launches

If Minecraft fails to start, open the **Launch logs** dialog from the **Play** tab to inspect startup output and Java errors. Resetting **Minecraft Directory** or removing custom JVM flags in **Settings** is the fastest way to rule out configuration issues.
