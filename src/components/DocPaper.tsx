import { useState } from 'react';
import type { Block, DocTemplate, Section } from '../types';
import { useStore } from '../lib/store';
import { docMeta, fmtDate, resolveSections } from '../lib/resolve';
import { blocksToMd } from '../lib/markdown';
import { Inline } from './Inline';
import { Icon } from './Icon';
import { getPublisher } from '../branding/publisher';

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'p':
      return <p><Inline text={b.text} /></p>;
    case 'h':
      return <h3><Inline text={b.text} /></h3>;
    case 'ul':
      return <ul>{b.items.map((it, i) => <li key={i}><Inline text={it} /></li>)}</ul>;
    case 'ol':
      return <ol>{b.items.map((it, i) => <li key={i}><Inline text={it} /></li>)}</ol>;
    case 'note':
      return <div className="dnote"><Inline text={b.text} /></div>;
    case 'sign':
      return (
        <table className="dt sigs">
          <thead><tr><th style={{ width: '50%' }}>Name / role</th><th>Signature</th><th style={{ width: '20%' }}>Date</th></tr></thead>
          <tbody>{b.roles.map((r, i) => <tr key={i}><td><Inline text={r} /></td><td /><td /></tr>)}</tbody>
        </table>
      );
    case 'table':
      return (
        <table className="dt">
          <thead>
            <tr>{b.head.map((h, i) => <th key={i} style={b.widths ? { width: `${b.widths[i]}%` } : undefined}><Inline text={h} /></th>)}</tr>
          </thead>
          <tbody>
            {b.rows.map((r, i) => (
              <tr key={i}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>
            ))}
          </tbody>
        </table>
      );
  }
}

function SectionView({ doc, s, n, editable, original }: { doc: DocTemplate; s: Section; n: number; editable: boolean; original?: Section }) {
  const { docState, setOverride } = useStore();
  const ds = docState(doc.id);
  const isEdited = ds.overrides[s.id] !== undefined;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const start = () => {
    setDraft(ds.overrides[s.id] ?? blocksToMd(s.blocks));
    setEditing(true);
  };
  const save = () => {
    const base = original ? blocksToMd(original.blocks) : null;
    setOverride(doc.id, s.id, draft.trim() === base?.trim() ? null : draft);
    setEditing(false);
  };

  return (
    <div className={`dsec ${editing ? 'editing' : ''}`}>
      <div className="dsec-h">
        <h2>{n}. {s.title}</h2>
        {isEdited && !editing && <span className="edited no-print">● Edited</span>}
        {editable && !editing && (
          <button className="btn ghost sm edit-btn no-print" onClick={start}><Icon name="edit" size={14} /> Edit</button>
        )}
      </div>
      {editing ? (
        <div className="editor no-print">
          <div className="help">
            Simple formatting: <code>### heading</code> · <code>- bullet</code> · <code>1. step</code> · <code>| table | row |</code> · <code>&gt; note</code> · <code>**bold**</code> · <code>{'{{field to fill}}'}</code>
          </div>
          <textarea className="input" value={draft} onChange={(e) => setDraft(e.target.value)} rows={Math.min(30, Math.max(10, draft.split('\n').length + 2))} autoFocus />
          <div className="btn-row mt">
            <button className="btn primary sm" onClick={save}><Icon name="check" size={14} /> Save section</button>
            <button className="btn sm" onClick={() => setEditing(false)}>Cancel</button>
            {isEdited && (
              <button className="btn ghost sm danger" onClick={() => { setOverride(doc.id, s.id, null); setEditing(false); }}>
                <Icon name="reset" size={14} /> Restore generated text
              </button>
            )}
          </div>
        </div>
      ) : (
        s.blocks.map((b, i) => <BlockView key={i} b={b} />)
      )}
    </div>
  );
}

export function DocPaper({ doc, editable = false }: { doc: DocTemplate; editable?: boolean }) {
  const { state, docState } = useStore();
  const p = state.profile;
  const ds = docState(doc.id);
  const sections = resolveSections(doc, state);
  const originals = editable ? doc.build(p) : [];
  const m = docMeta(doc, p, ds);
  const pub = getPublisher();

  return (
    <article className="paper" style={{ ['--doc-brand' as string]: p.brandColor || '#262563' }}>
      <div className="p-company">
        <span className="p-co">
          {p.logoDataUrl && <img src={p.logoDataUrl} alt="" />}
          <span>{p.companyName || 'Your company name'}</span>
        </span>
        {pub && <img className="p-pub" src={pub.logoSvgUrl} alt={pub.name} />}
      </div>
      <div className="p-title">{doc.id}&nbsp; {doc.title}</div>
      <table className="ctl">
        <tbody>
          <tr><td className="k">Document no.</td><td>{m.number}</td><td className="k">Revision</td><td>{m.revision}</td></tr>
          <tr><td className="k">Type</td><td>{m.type}</td><td className="k">Status</td><td>{m.status}</td></tr>
          <tr><td className="k">Owner</td><td>{m.owner}</td><td className="k">Issue date</td><td>{fmtDate(m.date)}</td></tr>
          <tr><td className="k">Approved by</td><td>{m.approvedBy || '—'}</td><td className="k">Next review</td><td>{fmtDate(m.nextReview)}</td></tr>
        </tbody>
      </table>
      {sections.map((s, i) => (
        <SectionView key={s.id} doc={doc} s={s} n={i + 1} editable={editable} original={originals.find((o) => o.id === s.id)} />
      ))}
    </article>
  );
}
