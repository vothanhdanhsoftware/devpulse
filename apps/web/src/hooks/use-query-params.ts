import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

type QueryParamValue = string | number | undefined | null;

export function useQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const getString = useCallback(
    (key: string): string | undefined => {
      const value = searchParams.get(key)?.trim();
      return value && value.length > 0 ? value : undefined;
    },
    [searchParams],
  );

  const getEnum = useCallback(
    <T extends string>(key: string, allowed: readonly T[]): T | undefined => {
      const value = searchParams.get(key);
      if (!value) {
        return undefined;
      }
      return (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
    },
    [searchParams],
  );

  const getPositiveInt = useCallback(
    (key: string, fallback: number): number => {
      const raw = searchParams.get(key);
      if (!raw) {
        return fallback;
      }
      const parsed = Number.parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
    },
    [searchParams],
  );

  const setParams = useCallback(
    (updates: Record<string, QueryParamValue>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (value === undefined || value === null || String(value).trim() === '') {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearParams = useCallback(
    (keys: string[]) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const key of keys) {
            next.delete(key);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    searchParams,
    getString,
    getEnum,
    getPositiveInt,
    setParams,
    clearParams,
  };
}
