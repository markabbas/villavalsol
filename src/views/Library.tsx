import { useMemo, useState } from 'react';
import type { DocCategory, DocStatus, DocTemplate } from '../types';
import { useStore } from '../lib/store';
import { ALL_DOCS, applicableDocs } from '../content/registry';
import { STANDARDS, isTargeted } from '../data/standards';
import { STATUS_LABEL, TYPE_LABEL } from '../lib/resolve';
import { go } from '../lib/router';
import { Icon } from '../components/Icon';

const CATEGORIES: DocCategory[] = [
  'Leadership & Policy', 'Context & Planning', 'Support', 'Operations', 'Health & Safety', 'Environment', 'Performance & Improvement', 'Forms & Registers',
];

export function Library() {
  const { state, docState } = useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | DocStatus>('all');
  const [std, setStd] = useState<'all' | string>('all');
  const [showAll, setShowAll] = useState(false);

  const applicable = applicableDocs(state.profile);
  const excluded = ALL_DOCS.length - applicable.length;
  const docs = useMemo(() => {
    const base = showAll ? ALL_DOCS : applicable;
    const ql = q.toLowerCase();
    return base.filter(
      (d) =>
        (!ql || `${d.id} ${d.title} ${d.summary}`.toLowerCase().includes(ql)) &&
        (status === 'all' || docState(d.id).status === status) &&
        (std === 'all' || (d.refs[std as keyof DocTemplate['refs']]?.length ?? 0) > 0),
    );
  }, [showAll, applicable, q, status, std, docState]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Documents</h1>
          <p>Your tailored management system: {applicable.length} documents for your profile{excluded ? ` (${excluded} not needed for your choices)` : ''}. Open a document to read it, edit any section, approve it and download it as Word.</p>
        </div>
        <button className="btn primary" onClick={() => go('export')}><Icon name="export" /> Export all</button>
      </div>

      <div className="toolbar">
        <input className="input" placeholder="Search documents…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">All statuses</option>
          {(Object.keys(STATUS_LABEL) as DocStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} value={std} onChange={(e) => setStd(e.target.value)}>
          <option value="all">All standards</option>
          {STANDARDS.filter((s) => isTargeted(state.profile, s.id)).map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
        </select>
        <label className="toggle" style={{ marginLeft: 'auto', fontSize: 12.5 }}>
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /><span className="sw" /> Show documents not needed
        </label>
      </div>

      {CATEGORIES.map((cat) => {
        const list = docs.filter((d) => d.category === cat);
        if (!list.length) return null;
        return (
          <div className="doc-group" key={cat}>
            <h4>{cat} · {list.length}</h4>
            <div className="card doc-list">
              {list.map((d) => {
                const st = docState(d.id);
                const needed = applicable.includes(d);
                return (
                  <a className="doc-row" key={d.id} href={`#/doc/${d.id}`} style={{ opacity: needed ? 1 : 0.5 }}>
                    <span className="id">{d.id}</span>
                    <span style={{ minWidth: 0 }}>
                      <span className="t">{d.title}</span> {d.mandatory && <span className="tag must" title="Auditors will ask for this">Required</span>}{' '}
                      <span className="tag">{TYPE_LABEL[d.type]}</span>
                      <div className="s">{d.summary}</div>
                    </span>
                    <span className="refs">
                      {STANDARDS.filter((s) => (d.refs[s.id]?.length ?? 0) > 0).map((s) => (
                        <span key={s.id} className="std-dot" style={{ ['--c' as string]: s.color }} title={s.code}>{s.code.replace('ISO ', '')}</span>
                      ))}
                    </span>
                    <span>{needed ? <span className={`badge ${st.status}`}>{STATUS_LABEL[st.status]}</span> : <span className="tag">Not needed</span>}</span>
                    <span className="chev muted"><Icon name="chevron" /></span>
                  </a>
                );
              })}
            </div>
          </div>
        );
      })}
      {!docs.length && <div className="empty card">No documents match your filters.</div>}
    </div>
  );
}
