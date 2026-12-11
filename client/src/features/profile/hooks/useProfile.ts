import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/services/queryKeys';
import { profileService } from '../services/profileService';

export function usePublicProfile(username: string | undefined) {
  return useQuery({
    queryKey: queryKeys.publicProfile(username ?? ''),
    queryFn: () => profileService.getByUsername(username ?? ''),
    enabled: Boolean(username?.trim()),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

export function usePublicContributions(username: string | undefined, year: number | 'recent') {
  return useQuery({
    queryKey: queryKeys.publicContributions(username ?? '', year),
    queryFn: () =>
      profileService.getContributionsByYear(username ?? '', year === 'recent' ? undefined : year),
    enabled: Boolean(username?.trim()) && year !== 'recent',
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
