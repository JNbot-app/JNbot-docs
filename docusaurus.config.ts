import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'JNbot',
  tagline: 'Minecraft Bot Management Made Easy',
  favicon: 'icon.ico',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  // Set the production url of your site here
  url: 'https://jnbot.netlify.app',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/docs/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'JNbot', // Usually your GitHub org/user name.
  projectName: 'JNbot', // Usually your repo name.

  onBrokenMarkdownLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
  },
  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['en'],
        docsRouteBasePath: '/',
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 8,
        searchResultContextMaxLength: 50,
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Serve docs at the site root (baseUrl is already "/docs/"), so pages
          // live at /docs/intro instead of the doubled /docs/docs/intro.
          routeBasePath: '/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'icon.png',
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'JNbot',
      logo: {
        alt: 'JNbot Logo',
        src: 'icon.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'userGuideSidebar',
          position: 'left',
          label: 'Guide',
        },
        {
          type: 'docSidebar',
          sidebarId: 'pluginDevSidebar',
          position: 'left',
          label: 'Plugins',
        },
        {
          type: 'docSidebar',
          sidebarId: 'referenceSidebar',
          position: 'left',
          label: 'Reference',
        },
        {
          to: 'https://jnbot.netlify.app/download',
          label: 'Download',
          position: 'right',
        },
        {
          href: 'https://github.com/JNbot-app',
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
        },
      ],
    },
    footer: {
      links: [
        {
          title: 'Guide',
          items: [
            {
              label: 'What is JNbot',
              to: '/docs/intro',
            },
            {
              label: 'Quick start',
              to: '/docs/getting-started/quick-start',
            },
            {
              label: 'Accounts & alts',
              to: '/docs/getting-started/accounts',
            },
            {
              label: 'Server profiles',
              to: '/docs/profiles/overview',
            },
            {
              label: 'JNbot Proxy',
              to: '/docs/features/proxy',
            },
            {
              label: 'AI assistants (MCP)',
              to: '/docs/features/ai-assistants',
            },
          ],
        },
        {
          title: 'Plugins',
          items: [
            {
              label: 'Plugin overview',
              to: '/docs/plugins',
            },
            {
              label: 'Bot API',
              to: '/docs/plugins/bot-api',
            },
            {
              label: 'Script API',
              to: '/docs/plugins/script-api',
            },
            {
              label: 'BotMachine',
              to: '/docs/plugins/bot-machine',
            },
            {
              label: 'Script actions',
              to: '/docs/plugins/actions',
            },
            {
              label: 'Profile UI plugins',
              to: '/docs/plugins/profile-ui',
            },
          ],
        },
        {
          title: 'Reference',
          items: [
            {
              label: 'JNbot Client',
              to: '/docs/reference/client/overview',
            },
            {
              label: 'Client API',
              to: '/docs/reference/client/api',
            },
            {
              label: 'Proxy server API',
              to: '/docs/reference/proxy/server',
            },
            {
              label: 'Packet interception',
              to: '/docs/reference/proxy/packets',
            },
            {
              label: 'Managed Server API',
              to: '/docs/reference/managed-server-api',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Download',
              to: 'https://jnbot.netlify.app/download',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/JNbot-app',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} JNbot, by usserwout. All Rights Reserved.`,
    },
    prism: {
      theme: prismThemes.oneLight,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ['bash', 'json', 'java', 'python'],
    },
  } satisfies Preset.ThemeConfig,

  // Add Font Awesome for icons
  scripts: [
    {
      src: 'https://kit.fontawesome.com/4f61544cd8.js',
      crossorigin: 'anonymous',
    }
  ],

};

export default config;
