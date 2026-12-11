import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ShareableDevCard } from '@/features/profile/components/ShareableDevCard';
import { PublicProfilePage } from '@/features/profile/pages/PublicProfilePage';
import { MOCK_ACTIVITY } from '@/data/mockActivity';
import { MOCK_CONTRIBUTIONS } from '@/data/mockContributions';
import { MOCK_REPOSITORIES } from '@/data/mockRepositories';
import { MOCK_USER } from '@/data/mockUser';
import { renderWithProviders } from './testUtils';

vi.mock('html-to-image', () => ({
  toPng: vi.fn().mockResolvedValue('data:image/png;base64,ZmFrZQ=='),
  toSvg: vi.fn().mockResolvedValue('data:image/svg+xml;utf8,<svg></svg>'),
}));

describe('Profile, Shareable Card & ErrorBoundary', () => {
  it('switches ShareableDevCard themes and layouts and triggers PNG/SVG exports', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ShareableDevCard
        data={{
          user: MOCK_USER,
          summary: {
            totalStars: 4500,
            totalForks: 620,
            totalRepositories: 30,
            totalContributions: 1200,
            topLanguage: 'TypeScript',
          },
          contributions: MOCK_CONTRIBUTIONS,
          topRepositories: MOCK_REPOSITORIES.slice(0, 3),
          repositories: MOCK_REPOSITORIES.slice(0, 6),
          languages: [{ name: 'TypeScript', percentage: 60, repoCount: 10, color: '#E44835' }],
          recentActivity: MOCK_ACTIVITY.slice(0, 3),
        }}
      />,
    );

    const card = screen.getByTestId('shareable-devcard');
    expect(card).toHaveAttribute('data-layout', 'industrial');

    await user.click(screen.getByRole('tab', { name: /editorial/i }));
    expect(card).toHaveAttribute('data-layout', 'editorial');

    await user.click(screen.getByRole('button', { name: /export png/i }));
    await user.click(screen.getByRole('button', { name: /^svg$/i }));
  });

  it('renders PublicProfilePage for a public username', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/u/:username" element={<PublicProfilePage />} />
      </Routes>,
      { route: '/u/avadev' },
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Ava Mercer' })).toBeInTheDocument();
  });

  it('catches rendering errors in ErrorBoundary', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Boom(): never {
      throw new Error('Boom!');
    }
    renderWithProviders(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Boom!');
    spy.mockRestore();
  });
});
