import { useEffect, useState } from 'react';

export type View = 'dashboard' | 'profile' | 'documents' | 'doc' | 'matrix' | 'roadmap' | 'export' | 'print';

export interface Route {
  view: View;
  param?: string;
}

const parse = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [view, param] = h.split('/');
  const valid: View[] = ['dashboard', 'profile', 'documents', 'doc', 'matrix', 'roadmap', 'export', 'print'];
  return { view: (valid.includes(view as View) ? view : 'dashboard') as View, param: param ? decodeURIComponent(param) : undefined };
};

export const go = (view: View, param?: string) => {
  window.location.hash = `/${view}${param ? `/${encodeURIComponent(param)}` : ''}`;
};

export const useRoute = () => {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
};
