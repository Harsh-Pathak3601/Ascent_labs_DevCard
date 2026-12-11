import type { ActivityItem, ContributionDay, GithubUser, LanguageShare, Repository } from '@/types/github';

export interface ProfileSummary {
  totalStars: number;
  totalForks: number;
  totalRepositories: number;
  totalContributions: number;
  topLanguage: string;
}

export interface ProfileData {
  user: GithubUser;
  summary: ProfileSummary;
  contributions: ContributionDay[];
  topRepositories: Repository[];
  repositories: Repository[];
  languages: LanguageShare[];
  recentActivity: ActivityItem[];
}
