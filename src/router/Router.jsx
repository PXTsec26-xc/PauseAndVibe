import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const RouterContext = createContext(null);

export function RouterProvider({ children }) {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [currentHash, setCurrentHash] = useState(window.location.hash || '');

  const navigate = useCallback((to) => {
    if (!to) return;
    
    // Check if it's an external link or mailto
    if (to.startsWith('http') || to.startsWith('mailto:') || to.startsWith('tel:')) {
      window.location.href = to;
      return;
    }

    // Split path and hash
    const [pathPart, hashPart] = to.split('#');
    const newPath = pathPart || '/';
    const newHash = hashPart ? `#${hashPart}` : '';

    if (window.location.pathname !== newPath || window.location.hash !== newHash) {
      window.history.pushState({}, '', to);
      setCurrentPath(newPath);
      setCurrentHash(newHash);
    }

    if (newHash) {
      const element = document.querySelector(newHash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setCurrentHash(window.location.hash || '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <RouterContext.Provider value={{ currentPath, currentHash, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
}

export function Link({ to, children, className = '', activeClassName = '', onClick, ...props }) {
  const { currentPath, navigate } = useRouter();

  const isExactActive = currentPath === to;
  const isSubActive = to !== '/' && currentPath.startsWith(to);
  const isActive = isExactActive || isSubActive;
  
  const combinedClassName = `${className} ${isActive && activeClassName ? activeClassName : ''}`.trim();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (!e.defaultPrevented && !to.startsWith('http') && !to.startsWith('mailto:') && !to.startsWith('tel:')) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <a href={to} className={combinedClassName} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
