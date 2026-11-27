---
sidebar_position: 2
title: Script chains
description: Run a sequence of script actions in order across selected alts
---

# Script chains

A chain runs multiple script actions in order for each selected alt, so you do not have to trigger each action by hand. JNbot finishes all steps on one alt before moving to the next.

## Create and run a chain

1. Open **Dashboard** and scroll to **Script chaining**.
2. Select **New chain**, enter a name and optional description, and select **Create chain**.
3. Under **Alt selection**, choose a **Gamemode**. Optionally narrow the run by alt range, tags, skipped alts, ranks, or GKits. Changes save immediately.
4. Select **Add action** and pick a step from the menu. Repeat for every action you want in the chain.
5. Reorder steps with the arrows, delete a step with the trash icon, or add a delay in milliseconds before a step runs.
6. Select **Run**. Every step must have an action selected.

![Script chaining with a three-step Gkit and kit collection chain](/img/guides/script-chaining.png)

Select **Stop** at any time to cancel a running chain.

## Edit options and settings

- **Alt filters and options:** Select the sliders icon (**Options** on mobile). Changes save immediately.
- **Name and description:** Open the chain's **⋯** menu, select **Settings**, and select **Save settings**.
- **Missing required options:** If a required option is empty when you start the chain, JNbot stops and opens the options panel on the missing field.

The action menu lists actions from installed plugins and the active server profile. If an action is missing, confirm its plugin is installed and enabled for the active profile.

## Customizing chains with setup code

For advanced workflows, a chain can run a short JavaScript snippet before its steps on every alt. Open the chain's **⋯** menu and select **Edit setup code** (**Setup code** on mobile).

Setup code lets you:
- Override options for a step without editing the plugin itself
- Skip or add steps dynamically based on custom chain options
- Patch a step's `BotMachine` (for example, triggering Auto Salvage whenever Kit Collector's inventory fills up)

Select the gear button in the setup code editor to define custom options for the chain so you can toggle behavior from the chain's **Options** panel. When you install a shared chain that contains setup code, JNbot displays the code for review first.

See the [Chain API guide](../plugins/chains-api.md) for all `chain` methods and examples.
