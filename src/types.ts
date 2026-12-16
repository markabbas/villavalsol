// Core domain types for the certification document builder.

export type Country = 'NL' | 'BE' | 'UK' | 'DE' | 'OTHER';

export type VcaLevel = 'none' | 'vca1' | 'vca2' | 'petro';

export type StandardId = 'iso9001' | 'iso14001' | 'iso45001' | 'vca';

export interface Targets {
  iso9001: boolean;
  iso14001: boolean;
  iso45001: boolean;
  vca: VcaLevel;
}

export interface KeyPeople {
  projectManagers: string;
  supervisors: string;
  sheExpert: string;
  preventionOfficer: string;
  firstAiders: string;
  purchasing: string;
  internalAuditor: string;
}

/** Everything the generator needs to know about the company. */
export interface Profile {
  companyName: string;
  address: string;
  city: string;
  country: Country;
  registrationNo: string;
  website: string;
  employees: number;
  /** Highest person in charge (CEO / Managing Director / Directeur). */
  directorName: string;
  directorTitle: string;
  /** Person who coordinates QHSE / the management system. */
  qhseName: string;
  qhseTitle: string;
  /** Role name used for project managers. */
  projectManagerTitle: string;
  /** Role name used for site supervisors / foremen (uitvoerder). */
  supervisorTitle: string;
  /** Free-text description of what the company does. */
  scopeStatement: string;
  /** Activity keys, see data/options.ts */
  activities: string[];
  /** High-risk activity keys, see data/options.ts */
  hazards: string[];
  clientTypes: string[];
  usesSubcontractors: boolean;
  usesTempWorkers: boolean;
  doesDesign: boolean;
  hasWorkshopOrYard: boolean;
  /** Names of the people in key roles (optional; empty fields stay as fill-in fields). */
  names: KeyPeople;
  /** External OH&S / occupational health service provider (arbodienst). */
  ohsProvider: string;
  /** Name of the certification body you intend to use (optional). */
  certificationBody: string;
  targets: Targets;
  issueDate: string; // ISO date
  reviewMonths: number;
  brandColor: string;
  logoDataUrl: string;
}

/* ------------------------------------------------------------------ */
/* Document content model                                              */
/* ------------------------------------------------------------------ */

/**
 * Inline text supports **bold** and {{placeholder}} fields that the user
 * still has to fill in (rendered highlighted).
 */
export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][]; widths?: number[] }
  | { t: 'note'; text: string }
  | { t: 'sign'; roles: string[] };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export type DocType = 'manual' | 'policy' | 'procedure' | 'plan' | 'form' | 'register';

export type DocCategory =
  | 'Leadership & Policy'
  | 'Context & Planning'
  | 'Support'
  | 'Operations'
  | 'Health & Safety'
  | 'Environment'
  | 'Performance & Improvement'
  | 'Forms & Registers';

/** References to the requirement ids defined in data/standards.ts */
export interface StandardRefs {
  iso9001?: string[];
  iso14001?: string[];
  iso45001?: string[];
  vca?: string[];
}

export interface DocTemplate {
  /** Stable document number, e.g. "PR-03". */
  id: string;
  title: string;
  type: DocType;
  category: DocCategory;
  /** One-line description shown in the library. */
  summary: string;
  /** Role title that owns the document. */
  owner: (p: Profile) => string;
  refs: StandardRefs;
  /** Whether the document is needed for this profile. Default: needed if any referenced standard is targeted. */
  appliesTo?: (p: Profile) => boolean;
  /** Is this document mandatory (auditors will ask for it) vs recommended good practice? */
  mandatory?: boolean;
  build: (p: Profile) => Section[];
}

/* ------------------------------------------------------------------ */
/* User state                                                          */
/* ------------------------------------------------------------------ */

export type DocStatus = 'draft' | 'review' | 'approved' | 'implemented';

export interface DocState {
  status: DocStatus;
  revision: number;
  approvedBy?: string;
  approvedOn?: string;
  /** Section overrides, keyed by section id: user-edited markdown-ish text. */
  overrides: Record<string, string>;
  notes?: string;
}

export interface AppState {
  profile: Profile;
  docs: Record<string, DocState>;
  /** Roadmap task completion, keyed by task id. */
  tasks: Record<string, boolean>;
  onboarded: boolean;
}
