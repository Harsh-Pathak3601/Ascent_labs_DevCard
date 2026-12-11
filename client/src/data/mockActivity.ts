import type { ActivityItem, CommitSummary } from '@/types/github';
import { MOCK_ISSUES, MOCK_PULL_REQUESTS } from './mockWork';
import { MOCK_REPOSITORIES } from './mockRepositories';
import { createRandom, hoursAgo } from './random';

const COMMIT_MESSAGES = [
  'feat: add range selector to contributions view',
  'fix: guard against empty language stats',
  'refactor: split table into composable parts',
  'chore: update lockfile',
  'perf: memoise heatmap week columns',
  'test: cover pagination edge cases',
  'docs: describe mock service layer',
  'feat: export developer card as PNG',
  'fix: correct streak calculation across months',
  'style: align stat cards to 8px grid',
];

function sha(random: ReturnType<typeof createRandom>): string {
  return Array.from({ length: 7 }, () => random.int(0, 15).toString(16)).join('');
}

function buildActivity(): ActivityItem[] {
  const random = createRandom(2024);
  const commits: ActivityItem[] = Array.from({ length: 24 }, (_, index) => {
    const repo = random.pick(MOCK_REPOSITORIES.slice(0, 12));
    return {
      id: `commit-${index}`,
      type: 'commit',
      title: random.pick(COMMIT_MESSAGES),
      repository: repo.fullName,
      detail: `${random.int(1, 6)} commits · ${sha(random)}`,
      timestamp: hoursAgo(index * random.int(3, 14) + 1),
      url: `${repo.url}/commits`,
    };
  });
  const prs: ActivityItem[] = MOCK_PULL_REQUESTS.slice(0, 10).map((pr) => ({
    id: `activity-${pr.id}`,
    type: 'pull_request',
    title: pr.title,
    repository: pr.repository,
    detail: `#${pr.number} ${pr.state === 'merged' ? 'merged' : pr.state === 'open' ? 'opened' : 'closed'}`,
    timestamp: pr.updatedAt,
    url: pr.url,
  }));
  const issues: ActivityItem[] = MOCK_ISSUES.slice(0, 10).map((issue) => ({
    id: `activity-${issue.id}`,
    type: 'issue',
    title: issue.title,
    repository: issue.repository,
    detail: `#${issue.number} ${issue.state === 'open' ? 'opened' : 'closed'}`,
    timestamp: issue.createdAt,
    url: issue.url,
  }));
  const repos: ActivityItem[] = MOCK_REPOSITORIES.slice(0, 6).map((repo) => ({
    id: `activity-${repo.id}`,
    type: 'repository',
    title: `Pushed to ${repo.defaultBranch}`,
    repository: repo.fullName,
    detail: repo.visibility === 'private' ? 'private repository' : `${repo.stars} stars`,
    timestamp: repo.updatedAt,
    url: repo.url,
  }));
  return [...commits, ...prs, ...issues, ...repos].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

export const MOCK_ACTIVITY: ActivityItem[] = buildActivity();

export function buildRecentCommits(seed: number): CommitSummary[] {
  const random = createRandom(seed);
  return Array.from({ length: 8 }, (_, index) => ({
    sha: sha(random),
    message: random.pick(COMMIT_MESSAGES),
    timestamp: hoursAgo(index * random.int(6, 30) + 2),
    additions: random.int(1, 400),
    deletions: random.int(0, 200),
  }));
}
