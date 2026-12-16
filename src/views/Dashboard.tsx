import { useStore } from '../lib/store';
import { coverage, docProgress, roadmapProgress } from '../lib/readiness';
import { standardsList } from '../content/helpers';
import { go } from '../lib/router';
import { Icon } from '../components/Icon';
import { STATUS_LABEL } from '../lib/resolve';

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function Dashboard() {
  const { state } = useStore();
  const cov = coverage(state);
  const dp = docProgress(state);
  const rp = roadmapProgress(state);
  const docScore = cov.length ? cov.reduce((a, c) => a + c.score, 0) / cov.length : 0;
  const overall = docScore * 0.5 + rp.pct * 0.5;
  const nextTasks = rp.phases.flatMap((ph) => ph.tasks.map((t) => ({ ...t, phase: ph.title }))).filter((t) => !state.tasks[t.id]).slice(0, 5);
  const gaps = cov.reduce((a, c) => a + c.gaps, 0);

  const colors = { draft: '#cbd5e1', review: '#f59e0b', approved: '#3b82f6', implemented: '#059669' } as const;

  return (
    <div className="page">
      <div className="hero mb">
        <div>
          <h2>{state.profile.companyName || 'Your company'}: certification readiness</h2>
          <p>Targets: {standardsList(state.profile).join(' · ') || 'none selected. Choose them in the Company Profile.'}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>{pct(overall)}</div>
          <div style={{ color: '#cbd5e1', fontSize: 12.5 }}>overall readiness (documents + implementation)</div>
        </div>
      </div>

      <div className="grid g4 mb">
        <div className="card card-pad kpi"><div><div className="num">{dp.total}</div><div className="lbl">documents in your kit</div></div></div>
        <div className="card card-pad kpi"><div><div className="num">{dp.counts.approved + dp.counts.implemented}</div><div className="lbl">approved or implemented</div></div></div>
        <div className="card card-pad kpi"><div><div className="num">{rp.done}/{rp.total}</div><div className="lbl">roadmap steps done</div></div></div>
        <div className="card card-pad kpi"><div><div className="num" style={{ color: gaps ? 'var(--bad)' : 'var(--ok)' }}>{gaps}</div><div className="lbl">requirements without a document</div></div></div>
      </div>

      <div className="grid g2">
        <div className="card card-pad">
          <h3>Readiness per standard</h3>
          <div className="sub">Based on the status of the documents that cover each requirement</div>
          <div className="mt">
            {cov.map((c) => (
              <div className="std-row" key={c.std.id} style={{ ['--c' as string]: c.std.color }}>
                <div><b style={{ color: c.std.color }}>{c.std.code}</b><small>{c.std.edition}</small></div>
                <div className="bar"><i style={{ width: pct(c.score) }} /></div>
                <div className="pct">{pct(c.score)}</div>
              </div>
            ))}
            {!cov.length && <div className="empty">No standards selected.</div>}
          </div>
          <button className="btn sm mt" onClick={() => go('matrix')}><Icon name="matrix" size={14} /> Open compliance matrix</button>
        </div>

        <div className="card card-pad">
          <h3>Document status</h3>
          <div className="sub">Move every document from Draft to Implemented</div>
          <div className="stack-bar mt">
            {(Object.keys(colors) as (keyof typeof colors)[]).map((k) => (
              <i key={k} style={{ width: pct(dp.counts[k] / Math.max(1, dp.total)), background: colors[k] }} title={`${STATUS_LABEL[k]}: ${dp.counts[k]}`} />
            ))}
          </div>
          <div className="legend">
            {(Object.keys(colors) as (keyof typeof colors)[]).map((k) => (
              <span key={k} style={{ ['--c' as string]: colors[k] }}>{STATUS_LABEL[k]} {dp.counts[k]}</span>
            ))}
          </div>
          <div className="callout mt">
            <Icon name="shield" size={18} />
            <div><b>How certification works:</b> auditors check two things. First, that your documents cover every requirement. Second, that you have records showing you actually work that way, usually covering at least 3 months.</div>
          </div>
          <button className="btn sm mt" onClick={() => go('documents')}><Icon name="docs" size={14} /> Go to documents</button>
        </div>
      </div>

      <div className="grid g2 mt">
        <div className="card card-pad">
          <h3>Next steps on your roadmap</h3>
          <div className="sub">{pct(rp.pct)} complete</div>
          <div className="mt">
            {nextTasks.map((t, i) => (
              <div className="next-step" key={t.id}>
                <div className="dot">{i + 1}</div>
                <div><b>{t.title}</b><div className="muted" style={{ fontSize: 12.5 }}>{t.phase}</div></div>
              </div>
            ))}
            {!nextTasks.length && <div className="empty">All steps done. You are ready for the audit.</div>}
          </div>
          <button className="btn sm mt" onClick={() => go('roadmap')}><Icon name="roadmap" size={14} /> Open roadmap</button>
        </div>
        <div className="card card-pad">
          <h3>Biggest gaps</h3>
          <div className="sub">The requirements with the lowest readiness</div>
          <div className="mt">
            {cov
              .flatMap((c) => c.items.map((it) => ({ ...it, std: c.std })))
              .sort((a, b) => a.score - b.score)
              .slice(0, 6)
              .map((it) => (
                <div className="next-step" key={it.req.id}>
                  <span className="std-dot" style={{ ['--c' as string]: it.std.color }}>{it.std.code.replace('ISO ', '')}</span>
                  <div style={{ flex: 1 }}>
                    <b>{it.req.clause} {it.req.title}</b>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      {it.docs.length ? `Covered by ${it.docs.map((d) => d.id).join(', ')}: approve and implement` : 'No document yet'}
                    </div>
                  </div>
                  <div className="pct">{pct(it.score)}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
