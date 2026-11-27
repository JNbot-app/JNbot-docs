---
sidebar_position: 7
title: Remote access
description: Control JNbot securely from a browser on another computer, tablet, or phone
---

# Remote access

Remote access lets you open JNbot in a browser on another computer, tablet, or phone while your bots keep running on your home PC. Only people with an authorized access link you create can connect.

## Start remote access

1. Open **Advanced → Remote** in the desktop app.
2. Select **Start Remote Access**.
3. Once online, JNbot creates an access link under **Authorized Access Links** and shows your live connection details.
4. Open that link on your other device (or mobile browser) to control your running bots.

Keep JNbot open on your host computer while using remote access. Select **Stop Remote Access** at any time to shut down the remote server immediately.

## Manage access links and permissions

Under **Authorized Access Links**, select **Create access link** to generate separate links for different devices or teammates. For each link you can:

- Restrict which **server profiles** it can access (all profiles or a specific subset)
- Set **permissions** controlling whether that link can manage accounts, active bots, plugins, scripts, or host tools
- **Disconnect** an active session or **Revoke** the link permanently

:::warning Treat access links like passwords
Anyone with an active link can access JNbot within the permissions granted to that link. Create separate links for different people or devices so you can revoke one without affecting the rest.
:::
