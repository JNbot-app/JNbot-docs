---
sidebar_position: 2
title: Accounts and alts
description: Add Minecraft accounts, organize them with tags, and import or export lists
---

# Accounts and alts

An alt is a Minecraft account saved in JNbot. Accounts belong to the active server profile, so make sure the right server is active before adding accounts.

## Add an alt

Open **Botting → Accounts** and select **Add Alt** to open the side panel.

![The Add Alt panel on the Accounts page, with the username, password, account type, and optional ranks and GKits fields](/img/guides/add-alt-form.png)

1. Enter the Minecraft username.
2. Enter the server password if the server requires `/login` after joining.
3. Choose the account type:
   - Leave **Premium** off for a cracked account.
   - Turn **Premium** on for a Microsoft account and enter its Microsoft email.
4. Optionally expand **Ranks & GKits** to record the account's ranks and kits.
5. Select **Add alt**.

:::warning Server password vs Microsoft password
The password field is for the server's `/login` command only. Never enter your Microsoft password there or inside any plugin. When JNbot needs Microsoft authentication for a premium account, it prompts you through the official sign-in flow.
:::

## Search, filter, and edit

- Use **Search alt** to find an account by username.
- Select the eye icon on a row to inspect or update its server password, ranks, GKits, and saved stats.
- Use **Filters** to narrow the table by rank or GKit.
- Select checkboxes on multiple rows to tag or export only those accounts.

## Group alts with tags

Tags let you target subsets of accounts in scripts, chains, and actions (for example, `Main` or `Farmers`). Tags are scoped to the active server profile.

![The Manage tags window, with available alts on the left and alts assigned to the tag on the right](/img/guides/manage-alt-tags.png)

1. Select **Manage tags**.
2. Select **New tag** and enter a name.
3. Check the accounts you want to include.
4. Click the right arrow to move them into **In tag**.
5. Select **Done**.

To remove an alt from a tag, select it under **In tag** and click the left arrow.

## Import and export

- Select **Import** to load a JNbot alt list file.
- Select **Export** to save all accounts or only the currently selected rows.

:::caution Protect exported files
An export can contain saved usernames and server passwords. Keep exported files private and delete them once you finish moving or backing up your list.
:::

## Best practices

- **Use tags early.** Grouping accounts by role (`Farmers`, `Storage`, `Ranked`) makes script chains and bulk actions much easier to configure later.
- **Keep credentials out of scripts.** Always save `/login` passwords on the alt entry so plugins can call `bot.login()` without hardcoding passwords in code.
- **Back up before large edits.** Make an offline or cloud backup in [Storage and backups](../features/storage-and-backups.md) before importing or replacing a large alt list.
