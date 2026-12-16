import { PROFILE_STEPS, ProfileStepForm } from '../components/ProfileForm';
import { useStore } from '../lib/store';
import { applicableDocs } from '../content/registry';

export function ProfilePage() {
  const { state } = useStore();
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Company profile</h1>
          <p>Changes update every document immediately. Any sections you edited by hand are kept. This profile currently produces {applicableDocs(state.profile).length} documents.</p>
        </div>
      </div>
      <div className="grid" style={{ gap: 18 }}>
        {PROFILE_STEPS.map((s) => (
          <section key={s.id} className="card card-pad">
            <h3>{s.title}</h3>
            <div className="sub mb">{s.intro}</div>
            <ProfileStepForm step={s.id} />
          </section>
        ))}
      </div>
    </div>
  );
}
