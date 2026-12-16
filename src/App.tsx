import { useStore } from './lib/store';
import { go, useRoute, type View } from './lib/router';
import { applicableDocs } from './content/registry';
import { standardsList } from './content/helpers';
import { Icon } from './components/Icon';
import { Onboarding } from './views/Onboarding';
import { Dashboard } from './views/Dashboard';
import { Library } from './views/Library';
import { DocumentView } from './views/DocumentView';
import { Matrix } from './views/Matrix';
import { Roadmap } from './views/Roadmap';
import { Export, PrintAll } from './views/Export';
import { ProfilePage } from './views/ProfilePage';

const NAV: { view: View; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { view: 'profile', label: 'Company profile', icon: 'profile' },
  { view: 'documents', label: 'Documents', icon: 'docs' },
  { view: 'matrix', label: 'Compliance matrix', icon: 'matrix' },
  { view: 'roadmap', label: 'Roadmap', icon: 'roadmap' },
  { view: 'export', label: 'Export', icon: 'export' },
];

export default function App() {
  const { state } = useStore();
  const route = useRoute();

  if (!state.onboarded) return <Onboarding onDone={() => go('dashboard')} />;

  const activeNav = route.view === 'doc' ? 'documents' : route.view === 'print' ? 'export' : route.view;
  const nDocs = applicableDocs(state.profile).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">✓</div>
          <div><b>CertBuilder</b><small>ISO & VCA document kit</small></div>
        </div>
        {NAV.map((n) => (
          <button key={n.view} className={`nav-item ${activeNav === n.view ? 'active' : ''}`} onClick={() => go(n.view)}>
            <Icon name={n.icon} /> {n.label}
            {n.view === 'documents' && <span className="count">{nDocs}</span>}
          </button>
        ))}
        <div className="sidebar-foot">
          <div className="company">{state.profile.companyName || 'Unnamed company'}</div>
          <div className="chips">{standardsList(state.profile).map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        </div>
      </aside>
      <main className="main">
        {route.view === 'dashboard' && <Dashboard />}
        {route.view === 'profile' && <ProfilePage />}
        {route.view === 'documents' && <Library />}
        {route.view === 'doc' && route.param && <DocumentView key={route.param} id={route.param} />}
        {route.view === 'matrix' && <Matrix />}
        {route.view === 'roadmap' && <Roadmap />}
        {route.view === 'export' && <Export />}
        {route.view === 'print' && <PrintAll />}
      </main>
    </div>
  );
}
