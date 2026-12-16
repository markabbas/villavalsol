import { useRef, useState } from 'react';
import { saveFile, inFrame } from '../lib/save';
import { useStore } from '../lib/store';
import { applicableDocs, docById } from '../content/registry';
import { DocPaper } from '../components/DocPaper';
const ex = () => import('../lib/exportZip');
import { Icon } from '../components/Icon';
import { go } from '../lib/router';
import type { AppState } from '../types';

export function Export() {
  const { state, importState, reset } = useStore();
  const [progress, setProgress] = useState<string | null>(null);
  const [md, setMd] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const n = applicableDocs(state.profile).length;

  const run = async (label: string, fn: () => Promise<void>) => {
    setProgress(label);
    setMsg(null);
    try { await fn(); } catch (e) { setMsg(`Export failed: ${(e as Error).message}`); } finally { setProgress(null); }
  };

  const onImport = (f?: File) => {
    if (!f) return;
    f.text().then((t) => {
      try {
        importState(JSON.parse(t) as AppState);
        setMsg('Project restored.');
      } catch {
        setMsg('This file is not a valid CertBuilder project.');
      }
    });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Export</h1>
          <p>Download your complete certification kit. Word files are fully editable, so you can keep maintaining them in your own document system after the export.</p>
        </div>
      </div>
      {msg && <div className="callout mb">{msg}</div>}

      <div className="grid g3">
        <div className="card card-pad">
          <Icon name="zip" size={26} />
          <h3 className="mt">Complete kit (ZIP)</h3>
          <p className="sub">All {n} documents as separate Word files in folders (Policies, Procedures, Plans, Registers, Forms), plus the compliance matrix and the roadmap.</p>
          <label className="toggle mt" style={{ fontSize: 12.5 }}><input type="checkbox" checked={md} onChange={(e) => setMd(e.target.checked)} /><span className="sw" /> Also include Markdown copies</label>
          <button className="btn primary mt" disabled={!!progress} onClick={() => run('Building ZIP…', async () => (await ex()).downloadZip(state, { markdown: md }, (i, t) => setProgress(`Building ${i}/${t}…`)))}>
            {progress ?? 'Download ZIP'}
          </button>
        </div>
        <div className="card card-pad">
          <Icon name="word" size={26} />
          <h3 className="mt">One combined Word file</h3>
          <p className="sub">Every document in a single .docx with a cover page and contents. Handy for reviewing with management or sending to a consultant.</p>
          <button className="btn mt" disabled={!!progress} onClick={() => run('Building…', async () => (await ex()).downloadCombined(state))}>Download combined .docx</button>
        </div>
        {!inFrame() && <div className="card card-pad">
          <Icon name="print" size={26} />
          <h3 className="mt">Print / PDF</h3>
          <p className="sub">Opens every document in a print layout. Choose "Save as PDF" in the print dialog.</p>
          <button className="btn mt" onClick={() => go('print')}>Open print view</button>
        </div>}
        <div className="card card-pad">
          <Icon name="matrix" size={26} />
          <h3 className="mt">Compliance matrix (CSV)</h3>
          <p className="sub">Open it in Excel: each requirement, its covering document, readiness and the evidence to show.</p>
          <button className="btn mt" onClick={() => run('Building…', async () => saveFile(new Blob(['\ufeff' + (await ex()).matrixCsv(state)], { type: 'text/csv;charset=utf-8' }), 'Compliance matrix.csv'))}>Download CSV</button>
        </div>
        <div className="card card-pad">
          <Icon name="roadmap" size={26} />
          <h3 className="mt">Roadmap checklist</h3>
          <p className="sub">The step-by-step plan to certification with your progress, as a Markdown checklist.</p>
          <button className="btn mt" onClick={() => run('Building…', async () => saveFile(new Blob([(await ex()).roadmapMarkdown(state)], { type: 'text/markdown;charset=utf-8' }), 'Certification roadmap.md'))}>Download roadmap</button>
        </div>
        <div className="card card-pad">
          <Icon name="profile" size={26} />
          <h3 className="mt">Backup & restore project</h3>
          <p className="sub">Your work is saved in this browser. Download a backup file to move it to another computer or share it with a colleague.</p>
          <div className="btn-row mt">
            <button className="btn" onClick={() => run('Saving…', () => saveFile(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), `${state.profile.companyName || 'certbuilder'}-project.json`))}>Backup</button>
            <button className="btn" onClick={() => fileRef.current?.click()}>Restore…</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
          </div>
          {confirmReset ? (
            <div className="btn-row mt">
              <span className="sub">Clear the profile, statuses and edits?</span>
              <button className="btn sm danger" onClick={() => { reset(); setConfirmReset(false); }}>Yes, start over</button>
              <button className="btn sm" onClick={() => setConfirmReset(false)}>Cancel</button>
            </div>
          ) : (
            <button className="btn ghost sm danger mt" onClick={() => setConfirmReset(true)}>
              <Icon name="reset" size={14} /> Start over
            </button>
          )}
        </div>
      </div>

      <div className="callout warn mt">
        <div>
          <b>Before your audit:</b> these documents give you a strong, standards-aligned starting point. Certification depends on implementing them. Tailor every document to how you really work, train your people, and build up records. Check clause numbers and VCA question numbers against your purchased copy of each standard and the official SSVV VCA 2026/6.1 checklist.
        </div>
      </div>
    </div>
  );
}

export function PrintAll() {
  const { state } = useStore();
  return <PrintList ids={applicableDocs(state.profile).map((d) => d.id)} />;
}


function PrintList({ ids }: { ids: string[] }) {
  return (
    <div className="page">
      <div className="page-head no-print">
        <div>
          <button className="btn ghost sm" onClick={() => go('export')}><Icon name="back" size={14} /> Back to export</button>
          <h1 className="mt">Print view</h1>
          <p>{ids.length} documents, each starting on a new page. Use your browser's print dialog and choose "Save as PDF".</p>
        </div>
        <button className="btn primary" onClick={() => window.print()}><Icon name="print" /> Print / Save as PDF</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {ids.map((id) => {
          const d = docById(id);
          return d ? <DocPaper key={id} doc={d} /> : null;
        })}
      </div>
    </div>
  );
}
