import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const RouterContext = createContext(null);

function normalizeRoute(pathname) {
  if (pathname === '/looks' || pathname === '/looks.html' || pathname === '/runway' || pathname === '/runway.html') {
    return '/looks';
  }
  if (pathname === '/custom' || pathname === '/custom.html') return '/custom';
  if (pathname === '/about' || pathname === '/about.html') return '/about';
  if (pathname === '/admin' || pathname === '/admin.html') return '/admin';
  return '/';
}

export function RouterProvider({ children }) {
  const [locationState, setLocationState] = useState(() => {
    const initialPath = normalizeRoute(window.location.pathname);
    if (initialPath === '/' && !window.location.search && !window.location.hash) {
      window.history.replaceState({}, '', '/about');
      return {
        pathname: '/about',
        search: '',
        hash: '',
      };
    }
    return {
      pathname: initialPath,
      search: window.location.search,
      hash: window.location.hash,
    };
  });

  useEffect(() => {
    const onPop = () => {
      setLocationState({
        pathname: normalizeRoute(window.location.pathname),
        search: window.location.search,
        hash: window.location.hash,
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (locationState.hash) {
      const id = locationState.hash.slice(1);
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [locationState.pathname, locationState.hash]);

  const navigate = useCallback((to) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalizeRoute(url.pathname);
    const fullTarget = nextPath + url.search + url.hash;

    if (
      window.location.pathname === nextPath &&
      window.location.search === url.search &&
      window.location.hash === url.hash
    ) {
      if (url.hash) {
        document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    window.history.pushState({}, '', fullTarget);
    setLocationState({
      pathname: nextPath,
      search: url.search,
      hash: url.hash,
    });
  }, []);

  return (
    <RouterContext.Provider value={{ ...locationState, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter();
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
