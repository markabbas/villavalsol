import type { AppState, KeyPeople, Profile } from '../types';

export const emptyNames = (): KeyPeople => ({
  projectManagers: '',
  supervisors: '',
  sheExpert: '',
  preventionOfficer: '',
  firstAiders: '',
  purchasing: '',
  internalAuditor: '',
});

const today = () => new Date().toISOString().slice(0, 10);

export const emptyProfile = (): Profile => ({
  companyName: '',
  address: '',
  city: '',
  country: 'NL',
  registrationNo: '',
  website: '',
  employees: 15,
  directorName: '',
  directorTitle: 'Managing Director',
  qhseName: '',
  qhseTitle: 'QHSE Coordinator',
  projectManagerTitle: 'Project Manager',
  supervisorTitle: 'Site Supervisor',
  scopeStatement: '',
  activities: ['general'],
  hazards: ['height', 'lifting', 'dust', 'noise', 'manual', 'plant', 'substances'],
  clientTypes: ['commercial'],
  usesSubcontractors: true,
  usesTempWorkers: true,
  doesDesign: false,
  hasWorkshopOrYard: true,
  names: emptyNames(),
  ohsProvider: '',
  certificationBody: '',
  targets: { iso9001: true, iso14001: true, iso45001: true, vca: 'vca2' },
  issueDate: today(),
  reviewMonths: 12,
  brandColor: '#262563',
  logoDataUrl: '',
});

/** A realistic fictional example so people can explore the tool before entering their own details. */
export const exampleProfile = (): Profile => ({
  ...emptyProfile(),
  companyName: 'Example Bouw B.V.',
  address: 'Industrieweg 12',
  city: 'Utrecht',
  country: 'NL',
  registrationNo: 'KvK 00000000',
  website: 'www.example-bouw.nl',
  employees: 38,
  directorName: 'J. de Vries',
  directorTitle: 'Managing Director',
  qhseName: 'S. Jansen',
  qhseTitle: 'QHSE Coordinator',
  projectManagerTitle: 'Project Manager',
  supervisorTitle: 'Site Supervisor',
  scopeStatement: 'General building contractor for new-build and renovation of residential and commercial buildings, including groundworks and structural concrete works',
  activities: ['general', 'groundworks', 'structural', 'finishing'],
  hazards: ['height', 'excavation', 'lifting', 'hotwork', 'dust', 'noise', 'substances', 'manual', 'plant', 'asbestos'],
  clientTypes: ['commercial', 'public', 'residential'],
  ohsProvider: 'Arbodienst Midden B.V.',
  certificationBody: '',
});

export const initialState = (): AppState => ({
  profile: emptyProfile(),
  docs: {},
  tasks: {},
  onboarded: false,
});
