---
sidebar_position: 1
title: Record and replay
description: Capture actions in Minecraft and replay them without writing code
---

# Record and replay

Recordings capture actions from a connected Minecraft client so you can replay them later on a bot or client without writing code. They work best for short, repeatable routines like opening a menu and clicking the same items.

## Create a recording

1. Open **Botting → Plugins** and select **Create**.
2. Enter a name and an optional description.
3. Under **Language**, choose **Recording**.

   ![The New Plugin dialog filled with the example name Replay a starter route and Recording selected](/img/guides/recording-create.png)

4. Select **Create** to open the recording editor.
5. Select **Record**, pick the connected Minecraft client, and select **Start recording**.
6. Perform the task in Minecraft:
   - Press **F9** to pause or resume recording.
   - Press **F8** to stop and save.

Recording again overwrites the actions in that recording. Duplicate the recording first if you want to keep an earlier version.

## Edit recorded actions

Open any recording from **Botting → Plugins** to view its timeline. Select an action to inspect its details, adjust timing or settings, disable it temporarily, or delete it with the trash button. Edits save automatically.

![The recording editor with a window click action selected and its timing and settings shown in the details panel](/img/guides/recording-action-details.png)

## Replay a recording

1. Connect the Minecraft client or bot that should run the task.
2. Open the recording from **Botting → Plugins** and select **Replay**.
3. Pick the target client or bot.
4. Choose how coordinates are replayed:
   - **Relative to replay start** runs from the target's current position. Use this for tasks you want to repeat in different spots.
   - **Recorded world coordinates** uses the exact coordinates from when you recorded. Use this when the task depends on a fixed location.
5. Select **Start replay**.

Use the bottom bar controls to pause, resume, or stop the replay. When it finishes, JNbot shows a summary of completed and failed actions.

## Turn a recording into a code plugin with AI

A plain replay repeats exact moves and slot clicks, so it breaks if a mob walks away, a tree grows in a different spot, or a menu item moves. A connected [AI assistant](../features/ai-assistants.md) can inspect your recording and generate a real JavaScript or TypeScript plugin that performs the same job dynamically.

1. Record the task once (or repeat it a few times in one recording so the pattern is clear).
2. Ask your connected assistant:
   > Make a plugin from the recording I just made.
   (In Claude, you can also pick the **Plugin from a recording** prompt.)
3. Review what the assistant inferred and adjust any settings it added (block types, search radius, commands).
4. The new plugin appears under **Botting → Plugins** while your original recording stays untouched.

## Best practices and troubleshooting

- **Keep recordings short.** Start recording right before the first action and press **F8** as soon as the task ends. Shorter recordings are easier to debug and chain together.
- **No client or bot found?** Make sure the target is connected to the right server before starting a replay.
- **Wrong starting position?** Switch the replay mode to **Relative to replay start** or re-record from a consistent spawn point.
- **Menus or targets move?** Convert the recording into a code plugin with an AI assistant instead of relying on fixed clicks.
