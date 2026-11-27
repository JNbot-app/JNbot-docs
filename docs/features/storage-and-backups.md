---
sidebar_position: 4
title: Storage and backups
description: Choose where JNbot keeps your data, sync with Dropbox, or restore backups
---

# Storage and backups

Open **Settings → Storage** to choose where JNbot stores your profiles, accounts, stats, and plugins, or to create and restore backups. (In the web version, the host server controls the active storage location.)

## Compare storage and backup options

| Option | Purpose | Syncs across devices? |
| --- | --- | --- |
| **Device Storage** | Keeps active data locally on this computer. | No |
| **Dropbox Sync** | Keeps active data in Dropbox across desktop and mobile. | Yes |
| **JNbot Cloud** | Stores an encrypted snapshot you can restore later. | No (backup only) |
| **Offline File Backup** | Exports a backup file directly to your computer. | No (backup only) |

## Sync across devices with Dropbox

Use **Dropbox Sync** if you run JNbot on multiple computers or use the mobile app and want the same profiles, accounts, and plugins everywhere.

1. Open **Settings → Storage** and select **Connect** under **Dropbox Sync**.
2. Sign in to Dropbox in your browser.
3. Copy the authorization code back into JNbot and select **Finish sign-in**.
4. Select **Use Dropbox** and confirm the switch.

JNbot syncs changes automatically as you work and shows the last sync time on the Storage page. Select **Save now** to force an immediate sync.

:::caution Switching storage restarts JNbot
Device Storage and Dropbox Sync are separate and do not merge when you switch. Switching restarts JNbot and stops any running bots or scripts.
:::

## Back up and restore with JNbot Cloud

JNbot Cloud encrypts a backup before uploading it. It does not live-sync data between devices.

1. Open **Settings → Storage** and select **Back up to Cloud**.
2. Copy the generated **Share Key** and store it somewhere safe.
3. Confirm that you saved the key, then select **Save to Cloud**.

To restore, select **Restore from Cloud**, enter both your **User ID** (shown on the Storage page) and your **Share Key**, and confirm.

:::warning Keep your Share Key safe
JNbot cannot recover a cloud backup if you lose the Share Key. Restoring a backup replaces all current settings, accounts, stats, and plugins.
:::

## Export and import an offline backup file

- Select **Export to file** under **Offline File Backup** to save a local snapshot.
- Select **Import from file** to restore from a saved file. Importing replaces all current settings, accounts, stats, and plugins.
