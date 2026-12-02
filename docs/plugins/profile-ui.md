---
sidebar_position: 7
title: Profile UI extensions
description: Give a profile its own views (player stats, a dashboard, bot tabs) with JSX components, live data and web APIs
---

# Profile UI extensions

A Profile UI extension gives a profile its own views in JNbot: a player page with stats from the server's API, a section on the dashboard, a tab in the bot panel. It is written like a small React app (function components, hooks, JSX) but runs in a sandbox and draws with JNbot's own components, so it looks native on desktop and on JNbot Mobile and cannot harm the user's computer.

A profile can show several extensions:

- **The profile's own extensions** are attached in the **Profile UI** section of the [profile wizard](../profiles/setup.md#4-optional-sections). They are on by default.
- **Any other UI extension** in your plugin library is off by default, since most are made for one profile. Turn it on for the active profile with **Show on this profile** on the plugin (its details panel or the eye button on its card); **Hide on this profile** turns any extension off again, the profile's own ones too. Installing a UI extension from the marketplace turns it on for the active profile, and so does creating one with **New plugin → UI extension**.

A profile without extensions keeps the built-in views.

:::tip Live preview
The code editor shows a **Preview** tab for Profile UI plugins: pick a view (player, dashboard or bot) and a player or bot, and see your unsaved code with its console output.
:::

## Your first extension

Export the views you want; every one is optional.

```jsx
function Player({ username }) {
  const [count, setCount] = useState(0);
  return (
    <Card title={username}>
      <Stack direction="horizontal" align="center">
        <PlayerHead name={username} size={40} />
        <Button onClick={() => setCount(count + 1)}>Clicked {count} times</Button>
      </Stack>
    </Card>
  );
}

export default defineExtension({
  title: 'Stats',          // the name of its dashboard section and bot tab (default: the plugin name)
  player: Player,          // the player page, opened by clicking any player name
  // dashboard: Dashboard, // a section on the dashboard
  // bot: BotTab,          // a tab in the bot panel
});
```

| View | Shown | Props |
| --- | --- | --- |
| `player` | When a player name is clicked anywhere (chat, player list, alts, `<PlayerName>`). | `{ username }` |
| `dashboard` | As its own section on the dashboard, named with the extension's `title` (under Script chaining; at the bottom on mobile). | `{}` |
| `bot` | As a tab in the bot panel, named with the extension's `title`. | `{ username, botId }` |

Every extension gets its own dashboard section and bot tab. The player view replaces the built-in player page; when several extensions have one, each is shown under its `title`.

There is no HTML: `<div>` is an error. Build views from the [components](#components) below. Both JavaScript and TypeScript plugins can use JSX; hover a component or hook in the editor for its documentation.

## Data from a web API

`useFetch` fetches a URL and re-renders the view when it arrives:

```jsx
function Player({ username }) {
  const { data, error, loading } = useFetch(`https://stats.example.net/api/profile/${username}`);
  if (loading && !data) return <Loading />;
  if (error) return <Empty description={error.message} />;
  return <Stat label="Level" value={data.level} icon="star" tone="gold" />;
}
```

- Responses are parsed as JSON when they look like JSON, otherwise you get the text. `status` holds the HTTP status; `error` is set for network errors and non-2xx responses (and `data` still holds the body).
- Requests are **cached for the whole extension**: the player page, the dashboard and every component share them, and the same URL is fetched once. Data is refetched in the background once it is older than `staleTime` (default 60 s). `refresh()` fetches again now.
- JNbot also keeps GET responses (4 MB in total) after the extension is unloaded, so opening the dashboard again within `staleTime` makes no new request. Give data that changes slowly a long `staleTime`, e.g. `useFetch(url, { staleTime: 5 * 60_000 })`, to stay far below an API's rate limit.
- Pass `null` instead of a URL to skip the request, e.g. until an API key is set.
- For more control use `fetch(url, { method, headers, body })`, which works like the browser's `fetch` (`res.ok`, `res.status`, `await res.json()`), or `useAsync(async () => …, deps)` to combine several requests. `fetch(url, { maxAge: 60_000 })` answers a GET from that cache when it holds a response at most that old (`res.cached` tells which).
- Views remember their last render, so going back to a page shows it at once while the extension renders it again.

### Allowed sites

An extension can only reach the sites listed under **Allowed sites** in its plugin settings (code editor → plugin settings → General). Use `api.example.com` for one host or `*.example.com` to include subdomains. Anything else, private network addresses (`localhost`, `192.168.x.x`, …) and non-http(s) URLs are refused, and redirects are not followed. The same list applies to `app.openUrl`, `Link` `href` and `Image` `src`: links and images on other sites are left out. This list is part of the plugin, so users see where it can send data before they install it.

## Options and API keys

Extensions use the same **Configuration** options as other plugins. Add an `input` option with input type `password` for an API key, and read the values with `useOptions()`; the view re-renders when the user changes them.

When an extension has options, the app shows a settings button next to each of its views (the dashboard section heading, the player panel header and the bot tab), so you don't need to add one yourself.

If an option is required, the extension decides what to show without it. `app.openOptions()` opens the same options from your own button:

```jsx
function NeedsKey({ children }) {
  const { apiKey } = useOptions();
  if (apiKey) return children;
  return (
    <Empty description="Add your API key to see stats.">
      <Button type="primary" icon="key" onClick={() => app.openOptions()}>Add API key</Button>
    </Empty>
  );
}

function Player({ username }) {
  const { apiKey } = useOptions();
  const { data } = useFetch(apiKey ? `https://api.example.net/profile/${username}` : null, {
    headers: { 'X-Api-Key': apiKey },
  });
  return <NeedsKey>{/* … */}</NeedsKey>;
}
```

Option values are stored per profile.

## Live app data

| Hook | Returns |
| --- | --- |
| `useBots()` | The profile's active bots: `{ id, username, status, paused, version, host, port, plugin, pluginId, minecraft }`. |
| `usePlugins()` | Plugins that can run on this profile: `{ id, name, description, type, running }`. |
| `useAlts()` | The profile's accounts: `{ username, premium, ranks, gkits }`. Passwords are never included. |
| `useCooldowns()` | The profile's cooldowns and schedules (Automation): `{ id, name, pluginId, kind, readyAt, autoStart }`. `readyAt` is when it is ready (ms since 1970). |
| `useOptions()` | This extension's option values. |
| `useStorage(key, initial)` | Like `useState`, but saved on this profile and shared by every view (256 KB per extension). |
| `usePlatform()` | `'desktop'` or `'mobile'`, to lay out for a narrow screen. |
| `useBotEvent(type, handler, { bot })` | Calls `handler` when something happens to an online bot (see below). |

All of them update the view when the data changes.

### Bot events

`useBotEvent` runs a handler when one of the profile's online bots gets a chat message (`chat`), respawns (`spawn`), dies (`death`), is kicked (`kicked`), disconnects (`disconnect`), opens a menu (`window`) or changes gamemode (`gamemode`). Pass `{ bot: username }` for one bot. The event has `type`, `bot`, `botId`, `at` and, depending on the type, `message`, `reason`, `title` or `gamemode`.

```jsx
function Bot({ username }) {
  const [lines, setLines] = useState([]);
  useBotEvent('chat', (event) => setLines((all) => [...all.slice(-19), event.message]), { bot: username });
  return <Stack>{lines.map((line, i) => <McText key={i} text={line} />)}</Stack>;
}
```

JNbot only listens while a view uses the hook, and delivers at most 50 events a second. Event handlers are not clicks: actions that need a click (see below) do not work in them. `app.profile` holds the profile's name, gamemodes and its rank/GKit catalog.

React hooks work as you know them: `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, plus `useInterval(fn, ms)` (at least 1 s) for polling.

## Actions

`app` lets a view act on the app. Actions that change something only work **shortly after the user clicked something in your extension** (a `Button`, `Link`, `Table` or `List` row, …), and only with the permissions of the device that clicked. An extension can never start plugins or send chat on its own.

| Action | Needs a click | Does |
| --- | --- | --- |
| `app.runPlugin(pluginId, { options })` | yes | Starts a plugin of this profile, optionally with option overrides. |
| `app.stopPlugin(pluginId)` | yes | Stops every run of a plugin. |
| `app.chat(username, message)` | yes | Sends a chat message or command from an online bot. |
| `app.openPlayer(username)` | yes | Opens a player's page. |
| `app.openOptions()` | yes | Opens this extension's options. |
| `app.openUrl(url)` | yes | Opens a web page on one of the allowed sites in the browser. |
| `app.copy(text)` | yes | Copies text. |
| `app.notify(message, tone)` | no | Shows a short message (at most one every 2 s). |
| `app.storage.get/set/keys` | no | The `useStorage` storage, for event handlers. |

A `Button` shows a spinner while its async `onClick` runs, and shows the error if it throws:

```jsx
<Button icon="play" onClick={() => app.runPlugin('auto-sell')}>Sell everything</Button>
<Button onClick={() => app.chat(username, '/bal')}>Balance</Button>
```

## Components

Colors are named **tones** that follow the app theme: `success`, `warning`, `danger`, `info`, `blue`, `green`, `red`, `gold`, `orange`, `purple`, `cyan`, `magenta`, `gray`. Props named `color` also accept a hex color such as `#ffaa00`. Icons are names: `trophy`, `star`, `crown`, `fire`, `bolt`, `heart`, `clock`, `calendar`, `money`, `gem`, `sword`, `shield`, `user`, `team`, `chart`, `rise`, `fall`, `check`, `close`, `warning`, `info`, `reload`, `play`, `stop`, `settings`, `link`, `copy`, `search`, `home`, `global`, `message`, `gift`, `lock`, `key`.

### Layout

| Component | Props |
| --- | --- |
| `Stack` | `direction` (`vertical`/`horizontal`), `gap` (`none`/`small`/`middle`/`large`/px), `align`, `justify` (`start`/`center`/`end`/`between`), `wrap` |
| `Grid` | `minWidth` (column width, default 200) or `columns`; `gap`. Wraps to fit the screen. |
| `Card` | `title`, `extra` (an element, e.g. a button), `onClick`, `fill` |
| `Tabs` | `items: [{ key, label, icon, children }]`, `defaultValue`, `value`, `onChange`. Switching tabs is instant. |
| `Divider` | Optional text as children. |

### Display

| Component | Props |
| --- | --- |
| `Text` | `type` (`secondary`/`success`/`warning`/`danger`), `strong`, `italic`, `strike`, `code`, `mono`, `size` (`small`/`large`), `color`, `copyable`, `ellipsis` |
| `Title` | `level` 1-5 |
| `McText` | `text` with Minecraft codes: `§a`, `&l`, `&#ff8800` |
| `Stat` | `label`, `value`, `icon`, `tone`, `prefix`, `suffix`, `delta` (numbers show ▲/▼), `hint` |
| `Tag` | `tone`, `color`, `icon` |
| `Progress` | `percent`, `type` (`line`/`circle`), `tone`, `label`, `showInfo` |
| `Details` | `items: [{ label, value }]`, `columns` |
| `Table` | `columns: [{ key, title, align, width, sortable }]`, `rows` (cells can be elements), `pageSize`, `onRowClick(key)`, `empty` |
| `List` | Compact rows. `items: [{ key, icon, title, description, extra }]` (`icon` is an icon name or an element, `extra` is text or an element such as a `Tag` or `Button`), `onClick(key)`, `empty` |
| `Chart` | `type` (`line`/`area`/`bar`), `data: [{ x, y }]` or `series: [{ name, data, tone }]`, `height`. Mobile draws bars. |
| `Image` | `src` (data URL, or an http(s) URL on an allowed site), `alt`, `width`, `height`, `radius` |
| `Icon` | `name`, `tone` |
| `PlayerHead`, `PlayerSkin` | `name`, `size` / `height` |
| `PlayerName` | `name`, `head`. Opens that player's page. |
| `Empty` | `description`; children are shown below it. |
| `Loading` | `rows` |
| `Tooltip` | `title` (desktop only) |

### Input

| Component | Props |
| --- | --- |
| `Button` | `onClick`, `type` (`primary`/`default`/`text`/`link`), `danger`, `icon`, `size`, `block`, `disabled`, `confirm` (asks first) |
| `Link` | `href` (opens the browser, allowed sites only) or `onClick` |
| `Input` | `value`, `placeholder`, `onChange` (while typing), `onSubmit` (Enter), `password`, `allowClear`, `icon` |
| `Select` | `options` (strings or `{ label, value }`), `value`, `onChange`, `multiple`, `search`, `allowClear` |
| `Switch` | `checked`, `onChange`, `label` |
| `Segmented` | `options`, `value`/`defaultValue`, `onChange` |

## Complete example: PikaNetwork

The [PikaNetwork Stats API](https://stats.pika-network.net/docs) needs an API key (`/apikey` in-game). Set **Allowed sites** to `stats.pika-network.net` and add an input option `apiKey` (password).

```jsx
const API = 'https://stats.pika-network.net/api';
const MODES = [
  { value: 'bedwars', label: 'BedWars' },
  { value: 'skywars', label: 'SkyWars' },
  { value: 'kitpvp', label: 'KitPvP' },
];

function usePika(path) {
  const { apiKey } = useOptions();
  // Stats change slowly: reuse a response for 5 minutes.
  return useFetch(apiKey ? API + path : null, { headers: { 'X-Api-Key': apiKey }, staleTime: 300_000 });
}

function Player({ username }) {
  const { apiKey } = useOptions();
  const [mode, setMode] = useStorage('mode', 'bedwars');
  const user = encodeURIComponent(username);
  const profile = usePika(`/profile/${user}`);
  const stats = usePika(`/profile/${user}/leaderboard?type=${mode}&interval=total&mode=ALL_MODES`);
  const history = usePika(`/profile/${user}/history?type=${mode}&days=30`);

  if (!apiKey)
    return (
      <Empty description="Add your PikaNetwork API key to see stats.">
        <Button type="primary" icon="key" onClick={() => app.openOptions()}>Add API key</Button>
      </Empty>
    );
  if (profile.status === 404) return <Empty description="This player has never joined PikaNetwork." />;
  if (!profile.data) return <Loading />;

  const rows = Object.entries(stats.data ?? {})
    .filter(([, stat]) => stat.entries?.length)
    .map(([name, stat]) => ({ key: name, stat: name, value: Number(stat.entries[0].value), place: '#' + stat.entries[0].place }));

  return (
    <Stack gap="large">
      <Grid minWidth={120}>
        <Stat label="Level" value={profile.data.rank.level} icon="star" tone="gold" />
        <Stat label="Friends" value={profile.data.friends.length} icon="team" tone="blue" />
      </Grid>
      <Card title="Game stats" extra={<Select options={MODES} value={mode} onChange={setMode} />}>
        <Table
          columns={[{ key: 'stat', title: 'Stat' }, { key: 'value', title: 'Value', align: 'right', sortable: true }, { key: 'place', title: 'Place', align: 'right' }]}
          rows={rows}
        />
        <Chart series={(history.data?.series ?? []).slice(0, 3).map((s) => ({ name: s.name, data: s.points.map((p) => ({ x: p.date, y: p.value })) }))} />
      </Card>
    </Stack>
  );
}

function Bot({ username }) {
  return (
    <Card title="Quick commands">
      <Stack direction="horizontal" wrap>
        {['/bal', '/stats', '/spawn'].map((command) => (
          <Button key={command} onClick={() => app.chat(username, command)}>{command}</Button>
        ))}
      </Stack>
    </Card>
  );
}

export default defineExtension({ player: Player, bot: Bot });
```

A fuller version with a leaderboard dashboard is in the app repository at `examples/profile-ui/pikanetwork.jsx`.

## How it runs

- **Sandboxed.** The code runs in its own worker with no access to files, Node modules, the app's process or other plugins. The only way out is the API on this page. Each call into the extension has a 1 second CPU budget and the sandbox has a 64 MB memory cap; an extension that hangs or uses too much is stopped and its views show an error with a **Retry** button.
- **One sandbox per profile.** Every view of the extension, on every device, shares one sandbox, so caches and storage are shared and an idle profile costs nothing: the sandbox stops a minute after its last view closes.
- **Views are data.** A render is a tree of the components above, checked by JNbot and drawn by each device with its own components. An extension cannot inject markup, scripts or styles, and links and images only reach the allowed sites.
- **Clicks are checked.** Actions need a recent click (see [Actions](#actions)) and the clicking device's permissions, so a phone with view-only access cannot start plugins through an extension.

| Limit | Cap |
| --- | --- |
| CPU per call (render, event, timer) | 1 s |
| Memory | 64 MB |
| Requests | 6 at once, 120 per minute |
| Response size / request body | 2 MB / 64 KB |
| Request timeout | 10 s |
| Elements per view | 4,000 |
| Storage | 256 KB per extension per profile |

In the browser version of JNbot each extension runs in a Web Worker without network, storage or worker access, which is stopped when it stops responding for 5 seconds (there is no per-call budget or memory cap there). The site must allow cross-origin requests (CORS) for `fetch` to work, and the browser and phone backends only run JavaScript extensions, not TypeScript.

## Sharing and the AI assistant

Before installing a Profile UI plugin from the marketplace or a link, the review shows where it shows up (player profile, dashboard, bot panel) and the sites it may contact.

The editor's **AI** tab and connected AI assistants (MCP) can write Profile UI plugins too. An assistant saves it with `save_plugin` (`scriptType: "profileUi"` and `network`), attaches it with `save_profile` (`profileUi`), and gets the API from `get_jnbot_reference` section `profileUi`. Saving renders every view once with sample data, so render errors come back to the assistant to fix.
