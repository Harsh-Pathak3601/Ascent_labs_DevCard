import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { SearchBar } from '@/components/ui/SearchBar';
import { ContributionHeatmap } from '@/components/shared/ContributionHeatmap';
import { MOCK_CONTRIBUTIONS } from '@/data/mockContributions';

describe('UI Components', () => {
  it('disables Button when loading and sets aria-busy', () => {
    render(<Button isLoading>Saving</Button>);
    const button = screen.getByRole('button', { name: /saving/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('clears SearchBar input when clear button is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SearchBar value="devcard" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /clear search/i }));
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('navigates pages in Pagination', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={2} totalPages={5} totalItems={50} pageSize={10} onPageChange={onPageChange} />);
    expect(screen.getByText('11–20 of 50')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('renders ContributionHeatmap cells and shows tooltip on hover', async () => {
    const user = userEvent.setup();
    render(<ContributionHeatmap days={MOCK_CONTRIBUTIONS.slice(-30)} />);
    const cells = screen.getAllByTestId('heatmap-cell');
    expect(cells).toHaveLength(30);
    await user.hover(cells[0]!);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });
});
