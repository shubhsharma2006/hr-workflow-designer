import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';

/**
 * Hook to protect routes - redirects to login if not authenticated
 * Usage: useProtectedRoute() at the top of protected page components
 */
export function useProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (loading) return; // Wait for auth check to complete

    if (!isAuthenticated) {
      // Redirect to login with return URL
      const returnUrl = encodeURIComponent(location);
      setLocation(`/login?returnUrl=${returnUrl}`);
    }
  }, [isAuthenticated, loading, setLocation, location]);

  return { isAuthenticated, loading };
}

/**
 * Hook to check if user is admin
 */
export function useAdminRoute() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== 'admin') {
      setLocation('/');
    }
  }, [user, loading, setLocation]);

  return { isAdmin: user?.role === 'admin', loading };
}

/**
 * Hook to redirect authenticated users away from auth pages
 * Usage: usePublicRoute() on login/signup pages
 */
export function usePublicRoute() {
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated) {
      setLocation('/workflows');
    }
  }, [isAuthenticated, loading, setLocation]);

  return { loading };
}
