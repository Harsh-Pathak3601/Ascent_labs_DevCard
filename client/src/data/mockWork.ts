import type { Issue, IssueLabel, PullRequest, PullRequestState } from '@/types/github';
import { MOCK_REPOSITORIES } from './mockRepositories';
import { createRandom, hoursAgo } from './random';

const PR_TITLES = [
  'Add keyboard navigation to data table',
  'Refactor query keys into a central module',
  'Fix heatmap tooltip overflow on mobile',
  'Introduce strict null checks',
  'Bump dependencies and drop Node 16',
  'Implement streaming response parser',
  'Improve error messages for invalid config',
  'Add OKLCH contrast helper',
  'Cache GitHub API responses for 5 minutes',
  'Support monorepo workspaces',
  'Document release process',
  'Replace moment with Intl APIs',
  'Speed up cold start by 40%',
  'Add snapshot tests for CLI output',
  'Harden sandbox memory limits',
  'Expose metrics endpoint',
  'Migrate CI to reusable workflows',
  'Fix race condition in websocket reconnect',
];

const ISSUE_TITLES = [
  'Crash when repository has no default branch',
  'Heatmap colours too faint on low-contrast displays',
  'Add export to SVG',
  'Pagination resets when filter changes',
  'Support GitHub Enterprise hosts',
  'Docs: clarify token scopes',
  'Timezone offset shifts contributions by a day',
  'Feature request: compare two profiles',
  'Memory leak in watch mode',
  'Typo in README installation section',
  'Flaky test in parser suite',
  'Allow custom date ranges',
  'Rate limit errors are swallowed',
  'Dark terminal output is unreadable',
];

const LABELS: IssueLabel[] = [
  { name: 'bug', tone: 'signal' },
  { name: 'enhancement', tone: 'carbon' },
  { name: 'documentation', tone: 'neutral' },
  { name: 'good first issue', tone: 'neutral' },
  { name: 'performance', tone: 'carbon' },
  { name: 'help wanted', tone: 'neutral' },
  { name: 'critical', tone: 'signal' },
];

const PR_STATES: PullRequestState[] = ['merged', 'merged', 'merged', 'open', 'closed'];

function buildPullRequests(): PullRequest[] {
  const random = createRandom(99);
  return Array.from({ length: 68 }, (_, index) => {
    const repo = random.pick(MOCK_REPOSITORIES.slice(0, 20));
    const state = index < 6 ? 'open' : random.pick(PR_STATES);
    const createdHours = index * random.int(18, 70) + random.int(1, 12);
    const number = random.int(12, 480);
    return {
      id: `pr-${index + 1}`,
      number,
      title: random.pick(PR_TITLES),
      repository: repo.fullName,
      state,
      isDraft: state === 'open' && random.chance(0.25),
      additions: random.int(4, 1800),
      deletions: random.int(0, 900),
      comments: random.int(0, 22),
      createdAt: hoursAgo(createdHours),
      updatedAt: hoursAgo(Math.max(1, createdHours - random.int(0, 48))),
      url: `${repo.url}/pull/${number}`,
    };
  });
}

function buildIssues(): Issue[] {
  const random = createRandom(1337);
  return Array.from({ length: 74 }, (_, index) => {
    const repo = random.pick(MOCK_REPOSITORIES.slice(0, 22));
    const closed = index > 4 && random.chance(0.62);
    const createdHours = index * random.int(16, 64) + random.int(1, 10);
    const number = random.int(5, 360);
    const labelCount = random.int(0, 2);
    const labels = Array.from(new Set(Array.from({ length: labelCount }, () => random.pick(LABELS))));
    return {
      id: `issue-${index + 1}`,
      number,
      title: random.pick(ISSUE_TITLES),
      repository: repo.fullName,
      state: closed ? 'closed' : 'open',
      labels,
      comments: random.int(0, 30),
      createdAt: hoursAgo(createdHours),
      closedAt: closed ? hoursAgo(Math.max(1, createdHours - random.int(2, 200))) : null,
      url: `${repo.url}/issues/${number}`,
    };
  });
}

export const MOCK_PULL_REQUESTS: PullRequest[] = buildPullRequests();
export const MOCK_ISSUES: Issue[] = buildIssues();
export const ISSUE_LABELS: IssueLabel[] = LABELS;
