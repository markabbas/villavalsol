import { useEffect, useState } from 'react';

export type View = 'dashboard' | 'profile' | 'documents' | 'doc' | 'matrix' | 'roadmap' | 'export' | 'print';

export interface Route {
  view: View;
  param?: string;
}

// Plain hash names (#documents, #doc-PR-19) so links also work inside a hosted artifact frame.
const parse = (): Route => {
  const h = decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));
  const [view, param] = h.startsWith('doc-') ? ['doc', h.slice(4)] : [h.split('/')[0], h.split('/')[1]];
  const valid: View[] = ['dashboard', 'profile', 'documents', 'doc', 'matrix', 'roadmap', 'export', 'print'];
  return { view: (valid.includes(view as View) ? view : 'dashboard') as View, param: param || undefined };
};

export const go = (view: View, param?: string) => {
  window.location.hash = view === 'doc' && param ? `doc-${param}` : view;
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
