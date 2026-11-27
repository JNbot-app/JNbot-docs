import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  userGuideSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      items: ['getting-started/quick-start', 'getting-started/accounts'],
    },
    {
      type: 'category',
      label: 'Server profiles',
      collapsed: false,
      items: ['profiles/overview', 'profiles/setup'],
    },
    {
      type: 'category',
      label: 'Automation',
      collapsed: false,
      items: [
        'automation/recordings',
        'automation/chains',
        'automation/cooldowns',
        'automation/triggers',
      ],
    },
    {
      type: 'category',
      label: 'Tools & features',
      collapsed: false,
      items: [
        'features/proxy',
        'features/minecraft-servers',
        'features/launcher',
        'features/builder',
        'features/ai-assistants',
        'features/remote',
        'features/discord',
        'features/storage-and-backups',
      ],
    },
  ],

  pluginDevSidebar: [
    'plugins/overview',
    {
      type: 'category',
      label: 'Bot & script API',
      collapsed: false,
      items: [
        'plugins/bot-api',
        'plugins/script-api',
        'plugins/bot-machine',
        'plugins/chains-api',
      ],
    },
    {
      type: 'category',
      label: 'Actions & UI',
      collapsed: false,
      items: ['plugins/actions', 'plugins/profile-ui'],
    },
    {
      type: 'category',
      label: 'Local AI',
      collapsed: false,
      items: ['plugins/local-ai'],
    },
  ],

  referenceSidebar: [
    {
      type: 'category',
      label: 'JNbot Client',
      collapsed: false,
      items: [
        'reference/client/overview',
        'reference/client/api',
        'reference/client/events',
        'reference/client/examples',
      ],
    },
    {
      type: 'category',
      label: 'JNbot Proxy API',
      collapsed: false,
      items: [
        'reference/proxy/server',
        'reference/proxy/sessions',
        'reference/proxy/packets',
        'reference/proxy/plugins',
        'reference/proxy/examples',
      ],
    },
    {
      type: 'category',
      label: 'Managed Servers',
      collapsed: false,
      items: ['reference/managed-server-api'],
    },
  ],
};

export default sidebars;
