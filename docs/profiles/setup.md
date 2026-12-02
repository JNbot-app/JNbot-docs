---
sidebar_position: 2
title: Set up a server profile
description: Step-by-step guide to creating a custom server profile in the wizard
---

# Set up a server profile

Select **Create profile** in **Settings → Server profiles** to open the profile wizard. Only the first three sections (**Identity**, **Connectivity**, and **Gamemodes**) are required. You can skip the optional sections and add them later.

## 1. Identity

Enter the server name. JNbot generates a short name and internal profile ID automatically. You can also set an icon and brand color to make the server easy to spot.

![The profile wizard Identity step with Example Network entered as the server name and Example as the short name](/img/guides/profile-identity.png)

:::caution Pick the profile ID carefully
Scripts and saved server data reference the profile ID. It must be unique and use lowercase letters, numbers, hyphens, or underscores. Changing the ID later does not migrate existing saved ranks or stats.
:::

## 2. Connectivity

Enter the server address (for example, `play.example.net`) and port (default `25565`). Select **Cracked server** or **Premium server** to match how the server authenticates players.

![The Connectivity step filled with the Hypixel address, port 25565, and premium server authentication](/img/guides/profile-connectivity.png)

You can also list alternate server addresses. When **Rotate server IPs** is enabled in settings, JNbot cycles through those addresses as bots connect.

## 3. Gamemodes

Add at least one gamemode and mark the one you use most as the default.

![The Gamemodes step with SkyBlock and Bedwars added for the example server](/img/guides/profile-gamemodes.png)

### Auto-detect gamemodes

If you do not know every gamemode or join command, select **Find gamemodes on the server**. JNbot sends a bot onto the server, opens its hotbar selector menu (or checks `/server`), and lists every gamemode it finds along with the server's Minecraft version. Pick the ones you want and select **Add**.

For a premium server, choose one of your premium alts to run the check. This detector is also available on the first-launch **Add your server** screen and in the mobile app.

### Join methods

Select **Join: Auto** on a gamemode to control how bots enter it:

![The gamemode join menu with Auto, Already there on connect, Run a command, and Open a server selector options](/img/guides/profile-join-methods.png)

| Join method | When to use it |
| --- | --- |
| **Auto** | Default. Sends a command first, then falls back to opening the server selector and clicking the gamemode by name. |
| **Already there on connect** | Single-mode servers or servers that place bots in the right lobby automatically. |
| **Run a command** | Servers where a specific command always moves you to the gamemode. |
| **Open a server selector** | Servers that require clicking an item in a compass or lobby menu. |
| **Run an action** | Custom multi-step lobby navigation that the built-in methods cannot handle. |

If you pick **Run an action**, choose, import, or create a script action. JNbot calls its `main(bot, settings, [gamemode])` function instead of the built-in join flow. Return `false` or throw an error if joining fails. The action is bundled automatically when you export or share the profile.

```js
async function main(bot, settings, [gamemode]) {
  const win = await bot.openWindow("/menu")
  if (!win) return false
  if (!(await bot.items(gamemode).click())) return false
}
```

If a gamemode has GKits, mark it as kit-based so it appears in the **Ranks & Kits** section.

## 4. Optional sections

After Gamemodes, JNbot shows optional sections. Select **Add** next to any section you need, or skip straight to review.

![The Anything else screen with the Example Network profile and optional sections for ranks and kits, scripts, marketplace plugins, profile UI, bot actions, and default settings](/img/guides/profile-optional-sections.png)

- **Ranks & Kits:** Define ranks (with prices and colors) and kit cooldowns for kit-based gamemodes.
- **Scripts:** Pin existing local plugins or published scripts as quick-launch shortcuts on the dashboard.
- **Marketplace plugins:** List recommended marketplace plugins for users of this profile.
- **Profile UI:** Attach [Profile UI extensions](../plugins/profile-ui.md) to give the profile its own player page, dashboard sections and bot tabs, for example with stats from the server's API. Users can turn other UI extensions on for the profile as well.
- **Bot action:** Run a custom startup action for every bot on this profile (useful for server-specific transfer configs or custom helpers).
- **Default settings:** Set per-profile defaults for Minecraft version, kick behavior, or proxy settings.

## 5. Review and create

Select **Review & create** to check for any missing required fields, then select **Create profile** (or **Save changes** when editing).

![The profile review screen showing the Example Network address, premium authentication, and selected gamemodes](/img/guides/profile-review.png)
