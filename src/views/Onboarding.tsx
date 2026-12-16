import { useState } from 'react';
import { PROFILE_STEPS, ProfileStepForm } from '../components/ProfileForm';
import { useStore } from '../lib/store';
import { exampleProfile } from '../data/defaults';
import { applicableDocs } from '../content/registry';
import { standardsList } from '../content/helpers';

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { state, setOnboarded, replaceProfile } = useStore();
  const [i, setI] = useState(-1);
  const step = PROFILE_STEPS[i];
  const finish = () => {
    setOnboarded(true);
    onDone();
  };

  return (
    <div className="onb">
      <aside className="onb-side">
        <div className="logo" style={{ padding: 0 }}>
          <div className="logo-mark">✓</div>
          <div><b>CertBuilder</b><small>ISO & VCA document kit</small></div>
        </div>
        <div>
          <h1>Get your construction company certified.</h1>
          <p className="mt">Answer a few questions. You get a complete, tailored set of policies, procedures, forms and registers for ISO 9001, ISO 14001, ISO 45001 and VCA, plus a step-by-step roadmap to the audit.</p>
        </div>
        <div className="steps">
          {PROFILE_STEPS.map((s, k) => (
            <div key={s.id} className={`step ${k === i ? 'on' : ''} ${k < i ? 'done' : ''}`}>
              <i>{k < i ? '✓' : k + 1}</i> {s.title}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, marginTop: 'auto' }}>Everything stays in your browser. Nothing is uploaded.</p>
      </aside>

      <main className="onb-main">
        {i === -1 ? (
          <>
            <h2>Welcome</h2>
            <p>The documents describe how a certifiable construction company is run. Your job is to tailor them and then really work this way for a few months. That is what the auditor checks.</p>
            <div className="grid g3 mb">
              {[
                ['1', 'Profile', 'Tell us about your company, work and risks.'],
                ['2', 'Generate & tailor', 'About 60 documents, written for your situation. Edit any section.'],
                ['3', 'Implement & certify', 'Follow the roadmap, collect records and pass the audit.'],
              ].map(([n, t, d]) => (
                <div key={n} className="card card-pad">
                  <div className="kpi"><div className="num" style={{ color: 'var(--accent)' }}>{n}</div><div><b>{t}</b><div className="lbl">{d}</div></div></div>
                </div>
              ))}
            </div>
            <div className="btn-row mt">
              <button className="btn primary" onClick={() => setI(0)}>Start with my company →</button>
              <button className="btn" onClick={() => { replaceProfile(exampleProfile()); finish(); }}>Explore with an example company</button>
            </div>
          </>
        ) : (
          <>
            <h2>{step.title}</h2>
            <p>{step.intro}</p>
            <ProfileStepForm step={step.id} />
            <div className="onb-foot">
              <button className="btn" onClick={() => setI(i - 1)}>← Back</button>
              {i < PROFILE_STEPS.length - 1 ? (
                <button className="btn primary" onClick={() => setI(i + 1)}>Continue →</button>
              ) : (
                <button className="btn accent" onClick={finish}>
                  Generate {applicableDocs(state.profile).length} documents for {standardsList(state.profile).join(' + ') || 'my company'} →
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
