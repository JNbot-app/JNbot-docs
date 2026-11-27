---
sidebar_position: 2
title: Minecraft servers
description: Host private Fabric servers, share open worlds, and join with invite codes
---

# Minecraft servers

Open **Minecraft → MC Server** in the desktop app to host a private Fabric server, share a singleplayer world, or join a friend's world. JNbot manages the private tunnel automatically so you do not need router port forwarding.

## Create a managed server

1. Open **Minecraft → MC Server** and select **New managed server**.
2. Enter a server name, choose a supported Minecraft version, and allocate memory.
3. Optionally pick an existing world folder, then accept the Minecraft EULA.
4. Create the server and select **Start** once setup finishes.
5. Select **Copy invite** and send the invite code to your friends.

The server runs on your machine, so keep JNbot open while friends are playing. Only one local world can be hosted at a time.

## Share an already open world

Select **Share your world** to open a singleplayer world to friends:

- **With JNbot Client (easiest):** Launch Minecraft through JNbot Client, load your world, pick the connected client in JNbot, and start sharing.
- **With Open to LAN:** Open the world to LAN in Minecraft, select **LAN port** in JNbot, enter the Minecraft version and LAN port, and start sharing.

Copy the invite code once sharing begins.

## Join a friend's server

Select **Join with invite**, paste the invite code, and select **Add server**. The server appears under **Joined** and stays reachable whenever the host's world is running.

## Security best practices

Anyone with an invite code can request access to your private world. If an invite code leaks or was shared by mistake, open the server menu and select **Rotate invite code** to invalidate the old code immediately.

To inspect or control a managed Fabric server from a code plugin, see the [Managed Server API](../reference/managed-server-api.md).
