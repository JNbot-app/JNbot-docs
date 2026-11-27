---
sidebar_position: 1
title: Server profiles
description: How server profiles work and how to switch, edit, clone, and share them
---

# Server profiles

A server profile stores everything JNbot needs to work with one Minecraft server: its address, authentication mode, gamemodes, ranks, kits, and dashboard shortcuts.

JNbot comes with ready-made profiles for supported servers. You can use them directly, clone one to customize it, or create your own from scratch.

## What a profile controls

When you switch the active profile, JNbot updates the workspace to match that server:

```mermaid
flowchart LR
    A[Switch active profile] --> B[Dashboard & shortcuts reload]
    A --> C[Accounts & tags switch]
    A --> D[Bots connect to profile IP]
```

A profile contains:

- **Identity:** Name, short name, internal ID, icon, and brand color.
- **Connectivity:** Server address, port, cracked or premium authentication, and optional alternate addresses.
- **Gamemodes:** Lobbies on the server and how bots navigate to each one.
- **Ranks & Kits:** Optional rank prices, colors, and kit cooldowns used by account views and collector scripts.
- **Scripts & Marketplace plugins:** Optional dashboard shortcuts and recommended plugins for the server.
- **Profile UI & Bot extension:** Optional custom player details panel and per-bot startup extension.
- **Default settings:** Optional starting values for Minecraft version, kick rules, and proxy settings.

## Switch the active profile

Open **Settings → Server profiles** and click any server row. The active profile highlights with its brand color and shows an **ACTIVE** badge.

## Edit or clone a profile

Ready-made profiles are read-only so updates do not overwrite your changes.

- **Customize a ready-made profile:** Select **Clone to edit** on its row. JNbot creates an editable copy under **Custom**.
- **Edit a custom profile:** Select **Edit** on its row. The profile wizard opens with all sections unlocked so you can jump directly to any step and select **Save changes** on the review screen.
- **Duplicate a custom profile:** Open the `⋯` menu and select **Duplicate**. JNbot creates a copy with `-copy` appended to its ID.

## Delete a profile

Open the `⋯` menu on a custom profile and select **Delete**. Removing a profile deletes only the profile definition. Saved alt passwords, tracked ranks, and local stats stay on your device.

If you delete the active profile, JNbot automatically switches to the first remaining profile.

## Export and import

Profiles export as portable `.json` files:

- **Export:** Open the `⋯` menu on a profile and select **Export**.
- **Import:** Select **Import** at the top of the Server profiles page. If the imported ID already exists, JNbot appends a suffix like `-2` so nothing is overwritten.

:::tip Safe to share
Profile exports include only the server configuration. Alt lists, passwords, and personal stats are never included.
:::

Ready to build your own? Follow [Set up a server profile](./setup.md).
