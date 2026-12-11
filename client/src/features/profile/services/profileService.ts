import axios from 'axios';
import { GITHUB_API_URL, GITHUB_URL } from '@/config/constants';
import { env } from '@/config/env';
import { MOCK_ACTIVITY } from '@/data/mockActivity';
import { MOCK_CONTRIBUTIONS } from '@/data/mockContributions';
import { MOCK_REPOSITORIES } from '@/data/mockRepositories';
import { MOCK_USER } from '@/data/mockUser';
import { ApiError } from '@/services/apiError';
import type { ActivityItem, ContributionDay, GithubUser, Repository } from '@/types/github';
import { computeLanguageShares } from '@/utils/languages';
import type { ProfileData } from '../types/profile';

interface RawGithubUser {
  login: string;
  name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  email: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

interface RawGithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  private: boolean;
  fork: boolean;
  topics?: string[];
  license: { spdx_id: string | null } | null;
  default_branch: string;
  size: number;
  created_at: string;
  updated_at: string;
  html_url: string;
}

interface RawGithubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    commits?: Array<{ sha: string; message: string }>;
    action?: string;
    pull_request?: { number: number; title: string; html_url: string };
    issue?: { number: number; title: string; html_url: string };
  };
}

interface BackendGithubBundle {
  success: boolean;
  data: {
    user: RawGithubUser;
    repos: RawGithubRepo[];
    events: RawGithubEvent[];
    contributions: ContributionDay[];
  };
}

function mapGithubUser(raw: RawGithubUser): GithubUser {
  const website = raw.blog?.trim() ?? '';
  return {
    login: raw.login,
    name: raw.name?.trim() || raw.login,
    avatarUrl: raw.avatar_url,
    bio: raw.bio ?? '',
    location: raw.location ?? '',
    company: raw.company ?? '',
    website: website && !/^https?:\/\//i.test(website) ? `https://${website}` : website,
    email: raw.email ?? '',
    followers: raw.followers,
    following: raw.following,
    publicRepos: raw.public_repos,
    privateRepos: 0,
    createdAt: raw.created_at,
  };
}

function mapGithubRepo(raw: RawGithubRepo): Repository {
  return {
    id: String(raw.id),
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description ?? '',
    language: raw.language ?? 'Other',
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    openIssues: raw.open_issues_count,
    watchers: raw.watchers_count,
    visibility: raw.private ? 'private' : 'public',
    isFork: raw.fork,
    topics: raw.topics ?? [],
    license: raw.license?.spdx_id ?? null,
    defaultBranch: raw.default_branch,
    commitCount: 0,
    sizeKb: raw.size,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    url: raw.html_url,
  };
}

function mapGithubEvent(raw: RawGithubEvent): ActivityItem {
  const repoUrl = `${GITHUB_URL}/${raw.repo.name}`;
  if (raw.type === 'PushEvent') {
    const commits = raw.payload?.commits ?? [];
    const message = commits[0]?.message.split('\n')[0] ?? 'Pushed commits';
    return {
      id: raw.id,
      type: 'commit',
      title: message,
      repository: raw.repo.name,
      detail: `${commits.length} commit${commits.length === 1 ? '' : 's'}`,
      timestamp: raw.created_at,
      url: `${repoUrl}/commits`,
    };
  }
  if (raw.type === 'PullRequestEvent' && raw.payload?.pull_request) {
    return {
      id: raw.id,
      type: 'pull_request',
      title: raw.payload.pull_request.title,
      repository: raw.repo.name,
      detail: `#${raw.payload.pull_request.number} ${raw.payload.action ?? 'updated'}`,
      timestamp: raw.created_at,
      url: raw.payload.pull_request.html_url,
    };
  }
  if (raw.type === 'IssuesEvent' && raw.payload?.issue) {
    return {
      id: raw.id,
      type: 'issue',
      title: raw.payload.issue.title,
      repository: raw.repo.name,
      detail: `#${raw.payload.issue.number} ${raw.payload.action ?? 'updated'}`,
      timestamp: raw.created_at,
      url: raw.payload.issue.html_url,
    };
  }
  return {
    id: raw.id,
    type: 'repository',
    title: raw.type.replace(/Event$/, ''),
    repository: raw.repo.name,
    detail: raw.repo.name,
    timestamp: raw.created_at,
    url: repoUrl,
  };
}

function buildProfileData(
  rawUser: RawGithubUser,
  rawRepos: RawGithubRepo[],
  rawEvents: RawGithubEvent[],
  contributions: ContributionDay[],
): ProfileData {
  const user = mapGithubUser(rawUser);
  const repositories = rawRepos.map(mapGithubRepo);
  const topRepositories = [...repositories].sort((a, b) => b.stars - a.stars).slice(0, 6);
  const languages = computeLanguageShares(repositories.filter((r) => r.language !== 'Other')).slice(0, 6);
  const recentActivity = rawEvents.slice(0, 8).map(mapGithubEvent);
  const totalContributions = contributions.reduce((sum, day) => sum + day.count, 0);

  return {
    user,
    summary: {
      totalStars: repositories.reduce((sum, repo) => sum + repo.stars, 0),
      totalForks: repositories.reduce((sum, repo) => sum + repo.forks, 0),
      totalRepositories: user.publicRepos || repositories.length,
      totalContributions,
      topLanguage: languages[0]?.name ?? '—',
    },
    contributions,
    topRepositories,
    repositories,
    languages,
    recentActivity,
  };
}

function getMockProfile(username: string): ProfileData {
  const clean = username.trim().toLowerCase();
  const publicRepos = MOCK_REPOSITORIES.filter((repo) => repo.visibility === 'public');
  const topRepositories = [...publicRepos].sort((a, b) => b.stars - a.stars).slice(0, 6);
  const languages = computeLanguageShares(publicRepos).slice(0, 6);
  const isDemo = clean === MOCK_USER.login.toLowerCase();

  return {
    user: isDemo
      ? MOCK_USER
      : {
          ...MOCK_USER,
          login: username.trim(),
          name: username.trim(),
          bio: `Public GitHub developer profile for @${username.trim()}.`,
        },
    summary: {
      totalStars: publicRepos.reduce((sum, repo) => sum + repo.stars, 0),
      totalForks: publicRepos.reduce((sum, repo) => sum + repo.forks, 0),
      totalRepositories: publicRepos.length,
      totalContributions: MOCK_CONTRIBUTIONS.reduce((sum, day) => sum + day.count, 0),
      topLanguage: languages[0]?.name ?? 'TypeScript',
    },
    contributions: MOCK_CONTRIBUTIONS,
    topRepositories,
    repositories: publicRepos,
    languages,
    recentActivity: MOCK_ACTIVITY.slice(0, 8),
  };
}

const githubPublicClient = axios.create({
  baseURL: GITHUB_API_URL,
  timeout: 12_000,
  headers: { Accept: 'application/vnd.github+json' },
});

export const profileService = {
  async getByUsername(username: string): Promise<ProfileData> {
    const clean = username.trim().replace(/^@/, '');
    if (!clean) {
      throw new ApiError('Please enter a GitHub username.', 'VALIDATION', 400);
    }

    if (env.useMocks) {
      return getMockProfile(clean);
    }

    const encoded = encodeURIComponent(clean);

    // 1. Prefer local backend proxy (/api/v1/github/:username) so we also get the 365-day heatmap
    try {
      const base = env.apiBaseUrl || '/api';
      const { data: envelope } = await axios.get<BackendGithubBundle>(`${base}/v1/github/${encoded}`, {
        timeout: 12_000,
      });
      if (envelope.success && envelope.data?.user) {
        return buildProfileData(
          envelope.data.user,
          envelope.data.repos,
          envelope.data.events,
          envelope.data.contributions ?? [],
        );
      }
    } catch (proxyError) {
      if (axios.isAxiosError(proxyError) && proxyError.response) {
        const status = proxyError.response.status;
        if (status === 404) throw new ApiError(`GitHub user "@${clean}" was not found.`, 'NOT_FOUND', 404);
        if (status === 429) {
          throw new ApiError(
            'GitHub public API rate limit reached. Please wait a minute and try again.',
            'RATE_LIMITED',
            429,
          );
        }
      }
      // If local backend is not running, fall back to direct browser GitHub REST API below.
    }

    // 2. Direct GitHub public REST API fallback
    try {
      const [userRes, reposRes, eventsRes] = await Promise.all([
        githubPublicClient.get<RawGithubUser>(`/users/${encoded}`),
        githubPublicClient.get<RawGithubRepo[]>(`/users/${encoded}/repos`, {
          params: { per_page: 100, sort: 'updated', type: 'owner' },
        }),
        githubPublicClient
          .get<RawGithubEvent[]>(`/users/${encoded}/events/public`, { params: { per_page: 15 } })
          .catch(() => ({ data: [] as RawGithubEvent[] })),
      ]);

      return buildProfileData(userRes.data, reposRes.data, eventsRes.data, []);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new ApiError(`GitHub user "@${clean}" was not found.`, 'NOT_FOUND', 404);
        }
        if (status === 403 || status === 429) {
          throw new ApiError(
            'GitHub public API rate limit reached. Please wait a minute and try again.',
            'RATE_LIMITED',
            429,
          );
        }
      }
      throw new ApiError('Unable to fetch GitHub profile right now.', 'NETWORK');
    }
  },

  async getContributionsByYear(username: string, year?: number): Promise<ContributionDay[]> {
    const clean = username.trim().replace(/^@/, '');
    if (!clean) return [];

    if (env.useMocks) {
      if (!year) return MOCK_CONTRIBUTIONS;
      return MOCK_CONTRIBUTIONS.map((day) => ({
        ...day,
        date: `${year}-${day.date.slice(5)}`,
      }));
    }

    const encoded = encodeURIComponent(clean);
    const base = env.apiBaseUrl || '/api';
    const { data: envelope } = await axios.get<{ success: boolean; data: { contributions: ContributionDay[] } }>(
      `${base}/v1/github/${encoded}/contributions`,
      {
        params: year ? { year } : undefined,
        timeout: 12_000,
      },
    );
    return envelope.data?.contributions ?? [];
  },
};
