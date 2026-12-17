import type { AppState, DocTemplate, StandardId } from '../types';
import { STANDARDS, isTargeted, requirementApplies, type Requirement, type StandardDef } from '../data/standards';
import { applicableDocs } from '../content/registry';
import { STATUS_WEIGHT } from './resolve';
import { defaultDocState } from './store';
import { roadmap } from '../data/roadmap';

export interface ReqCoverage {
  req: Requirement;
  docs: DocTemplate[];
  score: number; // 0..1
}

export interface StandardReadiness {
  std: StandardDef;
  items: ReqCoverage[];
  score: number;
  gaps: number;
}

export const coverage = (state: AppState): StandardReadiness[] => {
  const p = state.profile;
  const docs = applicableDocs(p);
  return STANDARDS.filter((s) => isTargeted(p, s.id)).map((std) => {
    const items = std.requirements
      .filter((r) => requirementApplies(p, std, r))
      .map((req) => {
        const covering = docs.filter((d) => (d.refs[std.id as StandardId] ?? []).includes(req.id));
        const score = covering.length
          ? Math.max(...covering.map((d) => STATUS_WEIGHT[(state.docs[d.id] ?? defaultDocState()).status]))
          : 0;
        return { req, docs: covering, score };
      });
    const score = items.length ? items.reduce((a, b) => a + b.score, 0) / items.length : 0;
    return { std, items, score, gaps: items.filter((i) => i.docs.length === 0).length };
  });
};

export const roadmapProgress = (state: AppState) => {
  const phases = roadmap(state.profile);
  const all = phases.flatMap((ph) => ph.tasks);
  const done = all.filter((t) => state.tasks[t.id]).length;
  return { phases, total: all.length, done, pct: all.length ? done / all.length : 0 };
};

export const docProgress = (state: AppState) => {
  const docs = applicableDocs(state.profile);
  const counts = { draft: 0, review: 0, approved: 0, implemented: 0 };
  docs.forEach((d) => counts[(state.docs[d.id] ?? defaultDocState()).status]++);
  return { total: docs.length, counts };
};
