---
sidebar_position: 3
title: Cooldowns
description: Track plugin cooldown timers and optionally auto-run plugins when ready
---

# Cooldowns

Cooldowns track how long you have to wait before an in-game activity (like claiming a daily or weekly kit) is ready again. Plugins create and update cooldowns automatically through `script.addReminder()`.

## View and manage cooldowns

1. Open **Dashboard** and scroll to the **Kits** section.
2. Find the **Cooldowns** card to see each timer, its ready time, and whether it is ready now.
3. Open the menu at the end of a row to edit, reset, or delete it.

![The Cooldowns card showing ready timers, a running countdown, and Auto-run enabled on one cooldown](/img/guides/cooldowns.png)

- **Edit:** Adjust the name, wait duration, or ready date.
- **Reset countdown:** Restart the timer from now.
- **Delete:** Remove the cooldown permanently.

## Auto-run a plugin when ready

Select the lightning icon on a cooldown row to toggle **Auto-run**.

When **Auto-run** is enabled, JNbot automatically starts the plugin that created the cooldown as soon as the timer reaches zero, then restarts the countdown for the next cycle.

:::tip
Only enable **Auto-run** on plugins you trust to run unattended with their saved settings. Select the lightning icon again at any time to disable it.
:::
