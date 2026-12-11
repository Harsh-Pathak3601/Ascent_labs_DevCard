/**
 * Shared GitHub domain models. These mirror the shapes the Part 2 backend
 * will return, so features can depend on them without knowing the source.
 */

export type Visibility = 'public' | 'private';

export interface GithubUser {
  login: string;
  name: string;
  avatarUrl: string | null;
  bio: string;
  location: string;
  company: string;
  website: string;
  email: string;
  followers: number;
  following: number;
  publicRepos: number;
  privateRepos: number;
  createdAt: string;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  visibility: Visibility;
  isFork: boolean;
  topics: string[];
  license: string | null;
  defaultBranch: string;
  commitCount: number;
  sizeKb: number;
  createdAt: string;
  updatedAt: string;
  url: string;
}

export interface LanguageShare {
  name: string;
  percentage: number;
  repoCount: number;
  color: string;
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export type PullRequestState = 'open' | 'merged' | 'closed';

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  repository: string;
  state: PullRequestState;
  isDraft: boolean;
  additions: number;
  deletions: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
  url: string;
}

export type IssueState = 'open' | 'closed';

export interface IssueLabel {
  name: string;
  tone: 'signal' | 'carbon' | 'neutral';
}

export interface Issue {
  id: string;
  number: number;
  title: string;
  repository: string;
  state: IssueState;
  labels: IssueLabel[];
  comments: number;
  createdAt: string;
  closedAt: string | null;
  url: string;
}

export type ActivityType = 'commit' | 'pull_request' | 'issue' | 'repository';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  repository: string;
  detail: string;
  timestamp: string;
  url: string;
}

export interface CommitSummary {
  sha: string;
  message: string;
  timestamp: string;
  additions: number;
  deletions: number;
}
