export type StarredRepository = {
  name: string;
  repo: `${string}/${string}`;
  tags?: string[];
};

// repo 填 GitHub 的 owner/name；卡片只展示名称、仓库地址和标签。
export const MYSTAR_REPOSITORIES: StarredRepository[] = [
  {
    name: 'Pi',
    // badlogic/pi-mono 已迁移至此，使用官方重定向后的仓库地址。
    repo: 'earendil-works/pi',
    tags: ['Agent Loop', 'CLI', 'Extensions'],
  },
  {
    name: 'Hermes',
    repo: 'NousResearch/hermes-agent',
    tags: ['Memory', 'Skills', 'Automation'],
  },
  {
    name: 'OpenClaw',
    repo: 'openclaw/openclaw',
    tags: ['Gateway', 'Messaging', 'Local-first'],
  },
  {
    name: 'How-Agentic',
    repo: 'datawhalechina/how-agentic',
    tags: ['Agent Design', 'Context', 'Hands-on'],
  },
];
