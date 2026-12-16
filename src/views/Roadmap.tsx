import type { CSSProperties } from 'react';
import { useStore } from '../lib/store';
import { roadmapProgress } from '../lib/readiness';
import { docById } from '../content/registry';

export function Roadmap() {
  const { state, toggleTask } = useStore();
  const { phases, done, total } = roadmapProgress(state);
  const firstOpen = phases.findIndex((ph) => ph.tasks.some((t) => !state.tasks[t.id]));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Roadmap to certification</h1>
          <p>A realistic route from no procedures to a certificate in about 6 months. Tick off steps as you complete them: {done} of {total} done.</p>
        </div>
        <div style={{ width: 220 }}>
          <div className="bar"><i style={{ width: `${(done / Math.max(1, total)) * 100}%`, ['--c' as string]: 'var(--ok)' } as CSSProperties} /></div>
        </div>
      </div>

      {phases.map((ph, i) => {
        const pdone = ph.tasks.every((t) => state.tasks[t.id]);
        return (
          <div className="phase" key={ph.id}>
            <div className="phase-rail">
              <div className={`phase-num ${pdone ? 'done' : i === firstOpen ? 'active' : ''}`}>{pdone ? '✓' : i + 1}</div>
              {i < phases.length - 1 && <div className="phase-line" />}
            </div>
            <div className="phase-body">
              <div className="weeks">{ph.weeks}</div>
              <h3>{ph.title}</h3>
              <p className="muted" style={{ margin: '4px 0 10px' }}>{ph.goal}</p>
              <div className="card">
                {ph.tasks.map((t) => (
                  <label className={`task ${state.tasks[t.id] ? 'done' : ''}`} key={t.id}>
                    <input type="checkbox" checked={!!state.tasks[t.id]} onChange={() => toggleTask(t.id)} />
                    <div style={{ flex: 1 }}>
                      <div className="task-t">{t.title} {t.tag && t.tag !== 'All' && <span className="tag">{t.tag}</span>}</div>
                      <div className="task-d">{t.detail}</div>
                      {t.docs && (
                        <div style={{ marginTop: 6 }}>
                          {t.docs.filter((d) => docById(d)).map((d) => (
                            <a key={d} className="doc-pill" href={`#/doc/${d}`} onClick={(e) => e.stopPropagation()} style={{ ['--c' as string]: 'var(--brand)' }}>
                              <i /> {d} {docById(d)?.title}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
