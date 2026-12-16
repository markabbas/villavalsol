import type { DocTemplate, Profile } from '../types';
import { isTargeted } from '../data/standards';
import { leadershipDocs } from './docs/leadership';
import { supportDocs } from './docs/support';
import { operationsDocs } from './docs/operations';
import { sheDocs } from './docs/she';
import { performanceDocs } from './docs/performance';
import { formDocs } from './docs/forms';
import { sheFormDocs } from './docs/sheforms';

const TYPE_ORDER = ['manual', 'policy', 'procedure', 'plan', 'register', 'form'];

const sortKey = (d: DocTemplate) => {
  const [prefix, num] = d.id.split('-');
  const order = ['MAN', 'POL', 'PR', 'PL', 'F'].indexOf(prefix);
  return order * 1000 + Number(num);
};

export const ALL_DOCS: DocTemplate[] = [
  ...leadershipDocs,
  ...supportDocs,
  ...operationsDocs,
  ...sheDocs,
  ...performanceDocs,
  ...formDocs,
  ...sheFormDocs,
].sort((a, b) => sortKey(a) - sortKey(b));

export const docById = (id: string) => ALL_DOCS.find((d) => d.id === id);

/** A document is needed if its own rule says so, else if any referenced standard is targeted. */
export const docApplies = (doc: DocTemplate, p: Profile) => {
  const targeted =
    (!!doc.refs.iso9001?.length && isTargeted(p, 'iso9001')) ||
    (!!doc.refs.iso14001?.length && isTargeted(p, 'iso14001')) ||
    (!!doc.refs.iso45001?.length && isTargeted(p, 'iso45001')) ||
    (!!doc.refs.vca?.length && isTargeted(p, 'vca'));
  if (!targeted) return false;
  return doc.appliesTo ? doc.appliesTo(p) : true;
};

export const applicableDocs = (p: Profile) => ALL_DOCS.filter((d) => docApplies(d, p));

export { TYPE_ORDER };
