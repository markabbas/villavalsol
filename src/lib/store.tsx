import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppState, DocState, Profile } from '../types';
import { emptyNames, emptyProfile, initialState } from '../data/defaults';

const KEY = 'certbuilder.state.v1';

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = initialState();
    const merged: AppState = {
      ...base,
      ...parsed,
      profile: {
        ...emptyProfile(),
        ...(parsed.profile ?? {}),
        targets: { ...base.profile.targets, ...(parsed.profile?.targets ?? {}) },
        names: { ...emptyNames(), ...(parsed.profile?.names ?? {}) },
      },
    };
    // Move projects still on the previous default document colour to the BizzMine scheme.
    if (!parsed.profile?.brandColor || parsed.profile.brandColor === '#1f4e79') merged.profile.brandColor = emptyProfile().brandColor;
    return merged;
  } catch {
    return initialState();
  }
};

export const defaultDocState = (): DocState => ({ status: 'draft', revision: 0, overrides: {} });

interface Store {
  state: AppState;
  setProfile: (patch: Partial<Profile>) => void;
  replaceProfile: (p: Profile) => void;
  docState: (id: string) => DocState;
  updateDoc: (id: string, patch: Partial<DocState>) => void;
  setOverride: (id: string, sectionId: string, md: string | null) => void;
  toggleTask: (id: string) => void;
  setOnboarded: (v: boolean) => void;
  importState: (s: AppState) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {
        /* storage unavailable: keep working in memory */
      }
    }, 150);
    return () => clearTimeout(t);
  }, [state]);

  const docState = useCallback((id: string) => state.docs[id] ?? defaultDocState(), [state.docs]);

  const store = useMemo<Store>(
    () => ({
      state,
      setProfile: (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
      replaceProfile: (p) => setState((s) => ({ ...s, profile: p })),
      docState,
      updateDoc: (id, patch) =>
        setState((s) => ({ ...s, docs: { ...s.docs, [id]: { ...(s.docs[id] ?? defaultDocState()), ...patch } } })),
      setOverride: (id, sectionId, md) =>
        setState((s) => {
          const cur = s.docs[id] ?? defaultDocState();
          const overrides = { ...cur.overrides };
          if (md === null) delete overrides[sectionId];
          else overrides[sectionId] = md;
          return { ...s, docs: { ...s.docs, [id]: { ...cur, overrides } } };
        }),
      toggleTask: (id) => setState((s) => ({ ...s, tasks: { ...s.tasks, [id]: !s.tasks[id] } })),
      setOnboarded: (v) => setState((s) => ({ ...s, onboarded: v })),
      importState: (imp) =>
        setState({ ...initialState(), ...imp, profile: { ...emptyProfile(), ...imp.profile, names: { ...emptyNames(), ...(imp.profile?.names ?? {}) } } }),
      reset: () => setState(initialState()),
    }),
    [state, docState],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
};
