import { useState } from 'react';
import type { DocStatus } from '../types';
import { useStore } from '../lib/store';
import { applicableDocs, docById } from '../content/registry';
import { STANDARDS, standardById } from '../data/standards';
import { countFills, resolveSections, STATUS_LABEL, TYPE_LABEL } from '../lib/resolve';
import { DocPaper } from '../components/DocPaper';
import { Icon } from '../components/Icon';
import { go } from '../lib/router';
import { inFrame } from '../lib/save';

export function DocumentView({ id }: { id: string }) {
  const { state, docState, updateDoc } = useStore();
  const [busy, setBusy] = useState(false);
  const doc = docById(id);
  if (!doc) return <div className="page"><div className="empty">Document {id} not found.</div></div>;

  const ds = docState(doc.id);
  const list = applicableDocs(state.profile);
  const idx = list.findIndex((d) => d.id === doc.id);
  const prev = list[idx - 1];
  const next = list[idx + 1];
  const fills = countFills(resolveSections(doc, state));
  const edits = Object.keys(ds.overrides).length;

  const setStatus = (status: DocStatus) => {
    const patch: Partial<typeof ds> = { status };
    if ((status === 'approved' || status === 'implemented') && !ds.approvedOn) {
      patch.approvedOn = new Date().toISOString().slice(0, 10);
      patch.approvedBy = state.profile.directorName || state.profile.directorTitle;
    }
    updateDoc(doc.id, patch);
  };

  const word = async () => {
    setBusy(true);
    try { const { downloadDocx } = await import('../lib/exportZip'); await downloadDocx(doc, state); } finally { setBusy(false); }
  };

  return (
    <div className="page">
      <div className="page-head no-print">
        <div>
          <button className="btn ghost sm" onClick={() => go('documents')}><Icon name="back" size={14} /> All documents</button>
          <h1 className="mt">{doc.id} · {doc.title}</h1>
          <p>{doc.summary}</p>
        </div>
        <div className="btn-row">
          {!inFrame() && <button className="btn" onClick={() => window.print()}><Icon name="print" /> Print / PDF</button>}
          <button className="btn" onClick={async () => (await import('../lib/exportZip')).downloadMarkdown(doc, state)}>Markdown</button>
          <button className="btn primary" onClick={word} disabled={busy}><Icon name="word" /> {busy ? 'Building…' : 'Download Word'}</button>
        </div>
      </div>

      <div className="doc-layout">
        <DocPaper doc={doc} editable />

        <aside className="side-panel">
          <div className="card card-pad">
            <h3>Status & approval</h3>
            <div className="seg status-seg mt">
              {(Object.keys(STATUS_LABEL) as DocStatus[]).map((s) => (
                <button key={s} className={ds.status === s ? 'on' : ''} onClick={() => setStatus(s)} style={{ padding: '7px 4px' }}>{STATUS_LABEL[s]}</button>
              ))}
            </div>
            <div className="form-grid mt" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field"><label>Revision</label><input className="input" type="number" min={0} value={ds.revision} onChange={(e) => updateDoc(doc.id, { revision: Number(e.target.value) || 0 })} /></div>
              <div className="field"><label>Approved on</label><input className="input" type="date" value={ds.approvedOn ?? ''} onChange={(e) => updateDoc(doc.id, { approvedOn: e.target.value })} /></div>
              <div className="field full"><label>Approved by</label><input className="input" value={ds.approvedBy ?? ''} onChange={(e) => updateDoc(doc.id, { approvedBy: e.target.value })} /></div>
              <div className="field full"><label>Change description (revision history)</label><input className="input" value={ds.notes ?? ''} placeholder={ds.revision === 0 ? 'First issue' : ''} onChange={(e) => updateDoc(doc.id, { notes: e.target.value })} /></div>
            </div>
            <div className="sub mt">Type: {TYPE_LABEL[doc.type]} · Owner: {doc.owner(state.profile)}</div>
          </div>

          {(fills > 0 || edits > 0) && (
            <div className="card card-pad">
              <h3>To complete</h3>
              {fills > 0 && <p style={{ margin: '8px 0 0', fontSize: 13 }}><span className="fill">{fills} highlighted field{fills > 1 ? 's' : ''}</span> still need your input. Hover over a section and click <b>Edit</b>.</p>}
              {edits > 0 && <p style={{ margin: '8px 0 0', fontSize: 13 }}>{edits} section{edits > 1 ? 's have' : ' has'} been edited by you. Edits are kept when you change the profile.</p>}
            </div>
          )}

          <div className="card card-pad">
            <h3>Covers requirements</h3>
            <div className="refs-list mt">
              {STANDARDS.flatMap((s) =>
                (doc.refs[s.id] ?? []).map((rid) => {
                  const r = standardById(s.id).requirements.find((x) => x.id === rid);
                  return (
                    <div className="ref-item" key={rid}>
                      <span className="tag" style={{ background: s.color, color: '#fff' }}>{s.code} {r?.clause}</span>
                      <span>{r?.title ?? rid}</span>
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          <div className="btn-row">
            {prev && <button className="btn sm" onClick={() => go('doc', prev.id)}>← {prev.id}</button>}
            <span className="spacer" />
            {next && <button className="btn sm" onClick={() => go('doc', next.id)}>{next.id} →</button>}
          </div>
        </aside>
      </div>
    </div>
  );
}
