import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'create'; prefillName: string }
  | { page: 'view'; slug: string };

export function parseRoute(pathname: string, search: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/create') {
    const params = new URLSearchParams(search);
    const to = (params.get('to') || '').slice(0, 30);
    return { page: 'create', prefillName: to };
  }

  const wishMatch = clean.match(/^\/w\/([^/]+)$/);
  if (wishMatch) {
    try {
      return { page: 'view', slug: decodeURIComponent(wishMatch[1]).toLowerCase() };
    } catch {
      return { page: 'view', slug: wishMatch[1].toLowerCase() };
    }
  }

  return { page: 'home' };
}

export function navigate(to: string, replace = false): void {
  if (replace) {
    window.history.replaceState({}, '', to);
  } else {
    window.history.pushState({}, '', to);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useRoute(): { route: Route; navigate: (to: string, replace?: boolean) => void } {
  const [route, setRoute] = useState<Route>(() =>
    parseRoute(window.location.pathname, window.location.search)
  );

  useEffect(() => {
    const handlePop = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const go = useCallback((to: string, replace = false) => {
    navigate(to, replace);
  }, []);

  return { route, navigate: go };
}
