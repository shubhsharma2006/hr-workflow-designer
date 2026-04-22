import { useState, useCallback } from 'react';

/**
 * Hook for managing loading states with async operations
 */
export function useLoading(initialState = false) {
  const [isLoading, setIsLoading] = useState(initialState);

  const withLoading = useCallback(async <T,>(
    asyncFn: () => Promise<T>
  ): Promise<T | null> => {
    try {
      setIsLoading(true);
      const result = await asyncFn();
      return result;
    } catch (error) {
      console.error('[useLoading] Error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startLoading = useCallback(() => setIsLoading(true), []);
  const stopLoading = useCallback(() => setIsLoading(false), []);

  return {
    isLoading,
    withLoading,
    startLoading,
    stopLoading,
    setIsLoading,
  };
}
