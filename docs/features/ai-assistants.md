---
sidebar_position: 3
title: AI assistants (MCP)
description: Connect Claude, ChatGPT, Claude Code, Cursor, or other MCP apps to JNbot
---

# AI assistants (MCP)

JNbot supports the Model Context Protocol (MCP), so you can connect Claude, ChatGPT, Claude Code, Cursor, VS Code, Gemini CLI, or other MCP apps and control JNbot in plain English. You choose which server profiles an assistant can access, and risky actions wait for your approval.

Keep JNbot open while an assistant is connected. AI access stays enabled across restarts until you turn it off.

## Connect an assistant

Open **Advanced → AI Assistant** and follow the flow for your app:

### Claude (web or mobile, free)

1. Choose **Claude web**, select **Get my link**, and copy the link.
2. Select **Open connectors** (or go to **Customize → Connectors** in Claude) and click **+ Add → Add custom connector**.
3. Name it `JNbot`, paste your link, keep the default sign-in settings, and click **Add**.
4. In JNbot, approve the connection and choose which server profiles Claude can access.
5. In a new Claude chat, click **+ → Connectors**, enable **JNbot**, and try asking: *What are my JNbot bots doing right now?*

Claude's free plan allows one custom connector.

### ChatGPT (free)

1. Choose **ChatGPT**, copy your link, and select **Open plugins**.
2. Click **+ → Add custom MCP server**, name it `JNbot`, paste the link, choose **OAuth**, accept the warning, and click **Create as a plugin**.
3. Type `@` in a chat and pick **JNbot**.

### Claude Code, Cursor, VS Code, and Gemini CLI

Add a remote MCP server using your link (these apps handle sign-in automatically). For Claude Code:

```bash
claude mcp add --transport http jnbot <your link>
```

### Other MCP apps (access key)

If an app does not support OAuth sign-in, choose **Other apps** and select **Create an access key**, then add the endpoint and key to your app's MCP config. Copy the key immediately because it is shown only once.

:::warning Protect access keys
Treat access keys like passwords. If a key may have leaked, replace it or remove the client under **Clients**. Turn off AI access from the **⋯** menu next to **Connect AI** to disconnect all clients immediately.
:::

## Permissions, approvals, and privacy

Open **Advanced → AI Assistant → Clients** and select **Access** next to a client to restrict which server profiles it can see and what it can do:

| Capability | Allowed levels |
| --- | --- |
| Viewing bot status, chat, inventory, nearby entities, and run history | **Blocked** or **Allowed** |
| Controlling bots (movement, chat, interactions, inventory) | **Blocked**, **Ask first**, or **Allowed** |
| Running code on an active bot | **Blocked**, **Ask first**, or **Allowed** |
| Installing, configuring, starting, and stopping plugins | **Blocked**, **Ask first**, or **Allowed** |
| Creating and editing profiles and alts | **Blocked**, **Ask first**, or **Allowed** (default: **Ask first**) |

- **Approvals:** Any **Ask first** request appears under the **Approvals** tab with the proposed code, target, and settings. The assistant waits automatically while you approve or deny it.
- **Activity:** Check the **Activity** tab for running operations and recent requests.
- **Local-only mode:** Open the **⋯** menu next to **Connect AI** and select **Only allow apps on this computer** to disconnect the JNbot relay so only local access-key clients can connect.
- **Passwords stay private:** Assistants can never read or modify alt passwords or sensitive plugin settings like API keys. Enter those yourself in JNbot.

## What you can ask an assistant to do

### Write, update, and debug plugins

With plugin access, an assistant can write JavaScript or TypeScript plugins and actions, add editable settings, edit existing plugins line by line, or convert a [recording](../automation/recordings.md#turn-a-recording-into-a-code-plugin-with-ai) into a dynamic plugin.

When a bot or plugin is stuck or crashing, just describe the problem:
> My farming plugin stopped doing anything. Can you check what's wrong?

The assistant inspects recent crashes, logs, repeating loops, open menus, chat messages, and inventory state, then fixes settings or code (or writes a bug report if a bundled profile script cannot be edited).

### Manage automations

With plugin access, an assistant can create and edit chains (including setup code and chain options), triggers, schedules, and existing cooldowns:
> Every day at 8:00, run my Sell chain on the alts tagged Farmers.
> Turn on auto-run for the daily kit cooldown.

Plugins create their own cooldowns, so assistants can edit or toggle existing cooldowns but cannot create new ones. Assistants always ask before deleting anything.

### Set up profiles, alts, and marketplace items

With profile access, an assistant can create or update custom profiles (including sending a bot to auto-detect gamemodes and join methods), update ranks, manage alt tags, and change profile settings like Minecraft version or join delays. Installed marketplace profiles are read-only, so the assistant offers to clone them first.

Assistants can also search the marketplace for existing plugins, bundles, profiles, chains, and triggers, inspect their code, and install them after your approval.

### Design builds

With viewing access, an assistant can generate Minecraft structures (buildings, statues, pixel art, landscapes):
> Build a dragon statue on a mossy rock.

Generated builds open in **Minecraft → Builder**, where you can preview, tweak, and export `.litematic` or `.schem` files for Litematica or WorldEdit. Every build is saved by name, so an assistant can reopen and change an earlier build later.

### Server notes and undo history

- **Server notes:** Assistants save useful server facts (warps, menu layouts, kick quirks) locally between chats. You can ask an assistant to remember or forget anything. Notes never store passwords.
- **Undo:** Every change an assistant makes (plugins, settings, automations, profiles, alts) is tracked in history, so you can ask it to undo a change. If you edited the same item afterward, it confirms before overwriting your edits.

## MCP reference (for power users and assistants)

### Live MCP resources

Local apps connected with an access key (not via the JNbot relay) can subscribe to live updates:

- `jnbot://profiles/<profile>/status`: Bots and running plugins
- `jnbot://profiles/<profile>/logs`: Recent logs
- `jnbot://profiles/<profile>/notes`: Saved server notes
- `jnbot://bots/<profile>/<account>`: One bot's state, chat, and events

### Available MCP tools

- **Read:** `get_jnbot_context` (start here, includes `recentProblems` and notes), `get_bot_state` (supports `waitFor`), `inspect_world`, `diagnose_run`, `get_profile` (without `profileKey` it also returns read-only app-wide settings), `get_alts`, `get_plugin` (use `mode: "automations"` or `mode: "options"` with `pluginId: "chain:<id>"`), `read_recording` (summary, `detail: "timeline"`, `detail: "steps"`, `fromSec`/`toSec`), `get_marketplace`, `notes`, `get_jnbot_reference` (sections include `authoring`, `builder` and `profileUi`), `get_operation`.
- **Write:** `control_bot`, `run_bot_script`, `save_plugin` (supports `pluginId` + `edits` for targeted updates, and `scriptType: "profileUi"` with `network` for [Profile UI extensions](../plugins/profile-ui.md)), `run_plugin`, `save_automation` (`kind`: `trigger`, `chain`, `cooldown`, `schedule`), `install_marketplace_item`, `save_profile` (supports `detect`, `copyFrom`, `dryRun`, and `profileUi` to attach a Profile UI plugin), `save_alts`, `save_app_settings`, `changes` (supports `revert`), `build_structure` (supports `export` for `.litematic` or `.schem`, and `mode: "list"` / `"open"` with `name` for saved builds).
