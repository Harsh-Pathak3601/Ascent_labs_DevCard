import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';

describe('Custom Hooks', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces value changes', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'a' },
    });
    expect(result.current).toBe('a');

    rerender({ value: 'abc' });
    expect(result.current).toBe('a');

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current).toBe('abc');
  });

  it('paginates and clamps out-of-bounds pages', () => {
    const items = Array.from({ length: 25 }, (_, i) => i + 1);
    const { result } = renderHook(() => usePagination({ totalItems: items.length, pageSize: 10 }));

    expect(result.current.totalPages).toBe(3);
    expect(result.current.paginate(items)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    act(() => result.current.setPage(99));
    expect(result.current.page).toBe(3);
    expect(result.current.paginate(items)).toEqual([21, 22, 23, 24, 25]);
  });
});
