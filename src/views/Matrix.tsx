import { useState } from 'react';
import { saveFile } from '../lib/save';
import { useStore } from '../lib/store';
import { coverage } from '../lib/readiness';
import { STATUS_LABEL } from '../lib/resolve';
import { Icon } from '../components/Icon';

const statusColor = { draft: '#9a9ac0', review: '#ff8f2d', approved: '#1bc3ff', implemented: '#0a8200' } as const;

export function Matrix() {
  const { state, docState } = useStore();
  const cov = coverage(state);
  const [tab, setTab] = useState(cov[0]?.std.id ?? 'iso9001');
  const active = cov.find((c) => c.std.id === tab) ?? cov[0];

  if (!active) return <div className="page"><div className="empty card">Select at least one standard in the Company Profile.</div></div>;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Compliance matrix</h1>
          <p>Every requirement of your target standards, the document(s) that cover it, and the evidence an auditor will ask for. Use it as your gap analysis and your audit preparation checklist.</p>
        </div>
        <button className="btn" onClick={async () => saveFile(new Blob(['\ufeff' + (await import('../lib/exportZip')).matrixCsv(state)], { type: 'text/csv;charset=utf-8' }), 'Compliance matrix.csv')}>
          <Icon name="export" /> Export CSV (Excel)
        </button>
      </div>

      <div className="tabs">
        {cov.map((c) => (
          <button key={c.std.id} className={c.std.id === active.std.id ? 'on' : ''} style={{ ['--c' as string]: c.std.color }} onClick={() => setTab(c.std.id)}>
            {c.std.code} <span className="muted" style={{ fontWeight: 500 }}>· {Math.round(c.score * 100)}%</span>
          </button>
        ))}
      </div>

      <div className="callout mb"><div><b>{active.std.edition}.</b> {active.std.note}</div></div>

      <div className="card" style={{ overflow: 'auto' }}>
        <table className="matrix">
          <thead>
            <tr><th style={{ width: 70 }}>Clause</th><th>Requirement</th><th style={{ width: 260 }}>Covered by</th><th style={{ width: 280 }}>Evidence auditors look for</th></tr>
          </thead>
          <tbody>
            {active.items.flatMap((it, idx) => {
              const rows = [];
              if (idx === 0 || it.req.group !== active.items[idx - 1].req.group) {
                rows.push(<tr className="grp" key={`g-${it.req.group}`}><td colSpan={4}>{active.std.id === 'vca' ? 'Chapter ' : 'Clause '}{it.req.group}</td></tr>);
              }
              rows.push(
                <tr key={it.req.id}>
                  <td className="clause">{it.req.clause}</td>
                  <td>
                    <div className="req-t">{it.req.title}</div>
                    <div className="req-d">{it.req.requirement}</div>
                  </td>
                  <td>
                    {it.docs.length ? (
                      it.docs.map((d) => {
                        const st = docState(d.id).status;
                        return (
                          <a key={d.id} className="doc-pill" href={`#doc-${d.id}`} title={`${d.title}: ${STATUS_LABEL[st]}`} style={{ ['--c' as string]: statusColor[st] }}>
                            <i /> {d.id}
                          </a>
                        );
                      })
                    ) : (
                      <span className="gap">GAP: no document</span>
                    )}
                  </td>
                  <td><ul className="ev">{it.req.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul></td>
                </tr>,
              );
              return rows;
            })}
          </tbody>
        </table>
      </div>
      <div className="legend">
        {(Object.keys(statusColor) as (keyof typeof statusColor)[]).map((k) => <span key={k} style={{ ['--c' as string]: statusColor[k] }}>{STATUS_LABEL[k]}</span>)}
      </div>
    </div>
  );
}
