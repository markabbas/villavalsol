import type { AppState, DocState, DocTemplate, DocType, Profile, Section } from '../types';
import { applicableDocs } from '../content/registry';
import { mdToBlocks } from './markdown';
import { defaultDocState } from './store';

export const TYPE_LABEL: Record<DocType, string> = {
  manual: 'Manual',
  policy: 'Policy',
  procedure: 'Procedure',
  plan: 'Plan / Template',
  form: 'Form',
  register: 'Register',
};

export const STATUS_LABEL: Record<DocState['status'], string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  implemented: 'Implemented',
};

export const STATUS_WEIGHT: Record<DocState['status'], number> = {
  draft: 0.25,
  review: 0.5,
  approved: 0.8,
  implemented: 1,
};

/** Build the sections for a document and apply user overrides. */
export const resolveSections = (doc: DocTemplate, state: AppState): Section[] => {
  const ds = state.docs[doc.id] ?? defaultDocState();
  let sections: Section[];
  try {
    sections = doc.build(state.profile);
  } catch (e) {
    sections = [{ id: 'error', title: 'Generation error', blocks: [{ t: 'note', text: `This document could not be generated: ${(e as Error).message}` }] }];
  }

  // The document master list is generated live from the document set.
  if (doc.id === 'F-31') {
    sections = sections.map((s) =>
      s.id === 'list'
        ? {
            ...s,
            title: 'Controlled documents',
            blocks: [
              { t: 'p', text: 'This list is generated from the current document set. Check it whenever a document is issued, revised or withdrawn.' },
              {
                t: 'table',
                head: ['No.', 'Title', 'Type', 'Owner', 'Rev.', 'Status', 'Approved on'],
                rows: applicableDocs(state.profile).map((d) => {
                  const st = state.docs[d.id] ?? defaultDocState();
                  return [d.id, d.title, TYPE_LABEL[d.type], d.owner(state.profile), String(st.revision), STATUS_LABEL[st.status], st.approvedOn ?? ''];
                }),
              },
            ],
          }
        : s,
    );
  }

  return sections.map((s) => (ds.overrides[s.id] !== undefined ? { ...s, blocks: mdToBlocks(ds.overrides[s.id]) } : s));
};

export const docMeta = (doc: DocTemplate, p: Profile, ds: DocState) => ({
  number: doc.id,
  title: doc.title,
  type: TYPE_LABEL[doc.type],
  owner: doc.owner(p),
  revision: ds.revision,
  status: STATUS_LABEL[ds.status],
  date: ds.approvedOn || p.issueDate,
  approvedBy: ds.approvedBy || (ds.status === 'approved' || ds.status === 'implemented' ? p.directorName || p.directorTitle : ''),
  nextReview: addMonths(ds.approvedOn || p.issueDate, p.reviewMonths || 12),
});

export const addMonths = (iso: string, months: number) => {
  const d = new Date(iso || Date.now());
  if (Number.isNaN(d.getTime())) return '';
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
};

export const fmtDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** Count the remaining {{fill-in}} fields across sections. */
export const countFills = (sections: Section[]) => {
  let n = 0;
  const scan = (t: string) => (n += (t.match(/\{\{[^}]+\}\}/g) ?? []).length);
  for (const s of sections)
    for (const b of s.blocks) {
      if (b.t === 'p' || b.t === 'h' || b.t === 'note') scan(b.text);
      else if (b.t === 'ul' || b.t === 'ol') b.items.forEach(scan);
      else if (b.t === 'table') b.rows.forEach((r) => r.forEach(scan));
    }
  return n;
};
