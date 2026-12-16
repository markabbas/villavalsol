import type { ChangeEvent, ReactNode } from 'react';
import type { KeyPeople, Profile, VcaLevel } from '../types';
import { ACTIVITIES, CLIENT_TYPES, COUNTRIES, HAZARDS } from '../data/options';
import { STANDARDS, VCA_LEVEL_LABEL } from '../data/standards';
import { useStore } from '../lib/store';

export type ProfileStep = 'company' | 'targets' | 'work' | 'people' | 'branding';

export const PROFILE_STEPS: { id: ProfileStep; title: string; intro: string }[] = [
  { id: 'company', title: 'Company details', intro: 'These details appear in the header of every document.' },
  { id: 'targets', title: 'Certification goals', intro: 'Choose the certificates you want. The document set and the compliance matrix adapt to your choice.' },
  { id: 'work', title: 'Activities & risks', intro: 'What you do and the risks involved decide which procedures, permits, training and controls are generated.' },
  { id: 'people', title: 'People & roles', intro: 'The documents use your own role titles, so responsibilities read naturally.' },
  { id: 'branding', title: 'Branding & dates', intro: 'Your logo and house colour on every document, plus the issue date and review cycle.' },
];

function Field({ label, hint, children, full }: { label: string; hint?: string; children: ReactNode; full?: boolean }) {
  return (
    <div className={`field ${full ? 'full' : ''}`}>
      <label>{label}</label>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="sw" />
      <span>
        <b style={{ fontWeight: 600 }}>{label}</b>
        {hint && <div className="hint" style={{ fontSize: 12, color: 'var(--muted)' }}>{hint}</div>}
      </span>
    </label>
  );
}

const toggleIn = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

export function ProfileStepForm({ step }: { step: ProfileStep }) {
  const { state, setProfile } = useStore();
  const p = state.profile;
  const text = (k: keyof Profile) => ({
    value: String(p[k] ?? ''),
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setProfile({ [k]: e.target.value } as Partial<Profile>),
    className: 'input',
  });

  if (step === 'company')
    return (
      <div className="form-grid">
        <Field label="Company name" full><input {...text('companyName')} placeholder="e.g. Van Dijk Bouw B.V." /></Field>
        <Field label="Address"><input {...text('address')} /></Field>
        <Field label="City"><input {...text('city')} /></Field>
        <Field label="Country" hint="Sets the legislation references and local terminology (e.g. RI&E, V&G-plan, BHV).">
          <select {...text('country')}>{COUNTRIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
        </Field>
        <Field label="Company registration no."><input {...text('registrationNo')} placeholder="e.g. KvK 12345678" /></Field>
        <Field label="Number of employees" hint="Used to scale the organization (a small-company variant applies below 25).">
          <input className="input" type="number" min={1} value={p.employees} onChange={(e) => setProfile({ employees: Number(e.target.value) || 1 })} />
        </Field>
        <Field label="Website"><input {...text('website')} /></Field>
        <Field label="What does the company do?" full hint="One sentence. It becomes the scope statement in the manual and policy.">
          <textarea {...text('scopeStatement')} rows={3} placeholder="e.g. General contractor for new-build and renovation of residential and commercial buildings in the Netherlands" />
        </Field>
      </div>
    );

  if (step === 'targets')
    return (
      <div className="grid" style={{ gap: 18 }}>
        <div className="grid g3">
          {STANDARDS.filter((s) => s.id !== 'vca').map((s) => {
            const on = p.targets[s.id as 'iso9001'];
            return (
              <div key={s.id} className={`target-card ${on ? 'on' : ''}`} style={{ ['--c' as string]: s.color }}
                onClick={() => setProfile({ targets: { ...p.targets, [s.id]: !on } })}>
                <div className="t-tick">✓</div>
                <div className="t-code">{s.code}</div>
                <div className="t-name">{s.name}</div>
                <div className="hint" style={{ fontSize: 11.5, marginTop: 6, color: 'var(--muted)' }}>{s.edition}</div>
              </div>
            );
          })}
        </div>
        <div className="card card-pad" style={{ borderColor: p.targets.vca !== 'none' ? '#d97706' : undefined }}>
          <div className="btn-row" style={{ justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ color: '#d97706' }}>VCA (Safety, Health & Environment Checklist for Contractors)</h3>
              <div className="sub">VCA 2026/6.1. Choose VCA* if you work without subcontractors, VCA** if you are a main contractor who subcontracts, and VCA Petrochemie for petrochemical sites.</div>
            </div>
          </div>
          <div className="seg mt">
            {(['none', 'vca1', 'vca2', 'petro'] as VcaLevel[]).map((v) => (
              <button key={v} className={p.targets.vca === v ? 'on' : ''} onClick={() => setProfile({ targets: { ...p.targets, vca: v } })}>{VCA_LEVEL_LABEL[v]}</button>
            ))}
          </div>
          {p.targets.vca === 'vca1' && p.usesSubcontractors && (
            <div className="callout warn mt">You indicated that you use subcontractors. Companies that subcontract work normally need VCA**.</div>
          )}
        </div>
        <Field label="Certification body (optional)" hint="Where you plan to be audited. Used in the roadmap.">
          <input {...text('certificationBody')} placeholder="e.g. an RvA/BELAC/UKAS-accredited body" />
        </Field>
      </div>
    );

  if (step === 'work')
    return (
      <div className="grid" style={{ gap: 22 }}>
        <div>
          <h3 className="mb" style={{ fontSize: 14 }}>Activities</h3>
          <div className="check-grid">
            {ACTIVITIES.map((a) => (
              <label key={a.key} className={`check ${p.activities.includes(a.key) ? 'on' : ''}`}>
                <input type="checkbox" checked={p.activities.includes(a.key)} onChange={() => setProfile({ activities: toggleIn(p.activities, a.key) })} />
                <span><b>{a.label}</b></span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb" style={{ fontSize: 14 }}>High-risk work you carry out</h3>
          <div className="check-grid">
            {HAZARDS.map((a) => (
              <label key={a.key} className={`check ${p.hazards.includes(a.key) ? 'on' : ''}`}>
                <input type="checkbox" checked={p.hazards.includes(a.key)} onChange={() => setProfile({ hazards: toggleIn(p.hazards, a.key) })} />
                <span><b>{a.label}</b>{a.hint && <small>{a.hint}</small>}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb" style={{ fontSize: 14 }}>Clients</h3>
          <div className="check-grid">
            {CLIENT_TYPES.map((a) => (
              <label key={a.key} className={`check ${p.clientTypes.includes(a.key) ? 'on' : ''}`}>
                <input type="checkbox" checked={p.clientTypes.includes(a.key)} onChange={() => setProfile({ clientTypes: toggleIn(p.clientTypes, a.key) })} />
                <span><b>{a.label}</b></span>
              </label>
            ))}
          </div>
        </div>
        <div className="grid g2">
          <Toggle checked={p.usesSubcontractors} onChange={(v) => setProfile({ usesSubcontractors: v })} label="We use subcontractors" hint="Adds subcontractor selection, evaluation and chain-responsibility controls" />
          <Toggle checked={p.usesTempWorkers} onChange={(v) => setProfile({ usesTempWorkers: v })} label="We hire temporary / agency workers" hint="Adds VCU agency requirements and induction of temporary workers" />
          <Toggle checked={p.doesDesign} onChange={(v) => setProfile({ doesDesign: v })} label="We are responsible for design" hint="Adds ISO 9001 clause 8.3 design control; otherwise it is excluded with a justification" />
          <Toggle checked={p.hasWorkshopOrYard} onChange={(v) => setProfile({ hasWorkshopOrYard: v })} label="We have a yard, workshop or storage depot" />
        </div>
      </div>
    );

  if (step === 'people')
    return (
      <div className="form-grid">
        <Field label="Name of director / CEO"><input {...text('directorName')} /></Field>
        <Field label="Title"><input {...text('directorTitle')} /></Field>
        <Field label="QHSE coordinator name" hint="The person who coordinates the management system day to day."><input {...text('qhseName')} /></Field>
        <Field label="QHSE coordinator title"><input {...text('qhseTitle')} /></Field>
        <Field label="Title used for project managers"><input {...text('projectManagerTitle')} /></Field>
        <Field label="Title used for site supervisors / foremen" hint="e.g. Site Supervisor, Uitvoerder, Foreman"><input {...text('supervisorTitle')} /></Field>
        <div className="full" style={{ marginTop: 6 }}>
          <h3 style={{ fontSize: 14 }}>Key people (optional)</h3>
          <div className="hint" style={{ fontSize: 12, color: 'var(--muted)' }}>Names fill the roles table in PR-05. Leave a field empty to keep it as a highlighted field to complete later.</div>
        </div>
        {([
          ['projectManagers', `${p.projectManagerTitle || 'Project manager'}(s)`, 'e.g. P. Abbas, K. Smit'],
          ['supervisors', `${p.supervisorTitle || 'Site supervisor'}(s)`, ''],
          ['sheExpert', 'SHE expert (internal or external)', 'e.g. A. Bakker (MVK), external adviser'],
          ['preventionOfficer', 'Prevention officer (preventiemedewerker)', ''],
          ['firstAiders', 'First aiders / emergency response officers', ''],
          ['purchasing', 'Purchasing / office', ''],
          ['internalAuditor', 'Internal auditor', 'Name or external auditor'],
        ] as [keyof KeyPeople, string, string][]).map(([k, label, ph]) => (
          <Field key={k} label={label}>
            <input className="input" value={p.names?.[k] ?? ''} placeholder={ph} onChange={(e) => setProfile({ names: { ...p.names, [k]: e.target.value } })} />
          </Field>
        ))}
        <Field label="Occupational health service provider" full hint="Your arbodienst or occupational health provider (leave empty if not contracted yet)."><input {...text('ohsProvider')} /></Field>
      </div>
    );

  // branding
  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setProfile({ logoDataUrl: String(r.result) });
    r.readAsDataURL(f);
  };
  return (
    <div className="form-grid">
      <Field label="Company logo" hint="PNG or JPG. Shown in the document header and in Word exports.">
        <div className="btn-row">
          <input type="file" accept="image/png,image/jpeg" onChange={onLogo} />
          {p.logoDataUrl && <img src={p.logoDataUrl} alt="" style={{ maxHeight: 36 }} />}
          {p.logoDataUrl && <button className="btn sm ghost" onClick={() => setProfile({ logoDataUrl: '' })}>Remove</button>}
        </div>
      </Field>
      <Field label="House colour" hint="Used for headings and table headers.">
        <div className="btn-row">
          <input type="color" value={p.brandColor} onChange={(e) => setProfile({ brandColor: e.target.value })} style={{ width: 48, height: 34, border: 0, background: 'none' }} />
          {['#1f4e79', '#0f766e', '#7c2d12', '#334155', '#b45309', '#4338ca'].map((c) => (
            <button key={c} onClick={() => setProfile({ brandColor: c })} style={{ width: 24, height: 24, borderRadius: 6, background: c, border: p.brandColor === c ? '2px solid #111' : '1px solid #ddd', cursor: 'pointer' }} aria-label={c} />
          ))}
        </div>
      </Field>
      <Field label="Issue date of first revision"><input type="date" {...text('issueDate')} /></Field>
      <Field label="Review cycle (months)">
        <input className="input" type="number" min={3} max={36} value={p.reviewMonths} onChange={(e) => setProfile({ reviewMonths: Number(e.target.value) || 12 })} />
      </Field>
    </div>
  );
}
