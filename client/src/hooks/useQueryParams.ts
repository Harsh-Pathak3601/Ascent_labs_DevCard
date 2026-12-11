import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { z } from 'zod';

/**
 * Type-safe URL search-param state backed by a Zod schema.
 * Every field in the schema must provide a `.catch()` / `.default()` so
 * invalid or missing params resolve to a sensible value.
 *
 * Changing any key other than `page` resets `page` to 1, which keeps
 * paginated lists consistent with their filters.
 */
export function useQueryParams<Shape extends z.ZodRawShape>(schema: z.ZodObject<Shape>) {
  type Values = z.infer<z.ZodObject<Shape>>;
  const [searchParams, setSearchParams] = useSearchParams();

  const defaults = useMemo<Record<string, unknown>>(() => schema.parse({}), [schema]);
  const values: Values = useMemo(
    () => schema.parse(Object.fromEntries(searchParams)),
    [schema, searchParams],
  );

  const setValues = useCallback(
    (patch: Partial<Values>) => {
      setSearchParams(
        (previous) => {
          const current: Record<string, unknown> = schema.parse(Object.fromEntries(previous));
          const resetPage = 'page' in defaults && !('page' in patch);
          const merged: Record<string, unknown> = { ...current, ...patch, ...(resetPage ? { page: defaults.page } : {}) };
          const next = new URLSearchParams();
          for (const [key, value] of Object.entries(merged)) {
            if (value === undefined || value === '' || value === defaults[key]) continue;
            next.set(key, String(value));
          }
          return next;
        },
        { replace: true },
      );
    },
    [schema, defaults, setSearchParams],
  );

  return [values, setValues] as const;
}
