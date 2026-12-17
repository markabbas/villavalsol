import type { Block, Profile, Section } from '../types';

/* ------------------------------------------------------------------ */
/* Block builders                                                      */
/* ------------------------------------------------------------------ */

export const p = (text: string): Block => ({ t: 'p', text });
export const h = (text: string): Block => ({ t: 'h', text });
export const ul = (...items: (string | false | null | undefined)[]): Block => ({
  t: 'ul',
  items: items.filter(Boolean) as string[],
});
export const ol = (...items: (string | false | null | undefined)[]): Block => ({
  t: 'ol',
  items: items.filter(Boolean) as string[],
});
export const table = (head: string[], rows: (string[] | false | null | undefined)[], widths?: number[]): Block => ({
  t: 'table',
  head,
  rows: rows.filter(Boolean) as string[][],
  widths,
});
export const note = (text: string): Block => ({ t: 'note', text });
export const sign = (...roles: string[]): Block => ({ t: 'sign', roles });

/** Build a section; falsy blocks are dropped so you can write `cond && p('…')`. */
export const sec = (id: string, title: string, ...blocks: (Block | false | null | undefined)[]): Section => ({
  id,
  title,
  blocks: blocks.filter(Boolean) as Block[],
});

/** Empty rows for blank form tables. */
export const blankRows = (cols: number, n = 8): string[][] =>
  Array.from({ length: n }, () => Array.from({ length: cols }, () => ''));

/** A field the user still has to complete, rendered highlighted. */
export const fill = (label: string) => `{{${label}}}`;

/* ------------------------------------------------------------------ */
/* Profile helpers                                                     */
/* ------------------------------------------------------------------ */

export const has = (pr: Profile, hazard: string) => pr.hazards.includes(hazard);
export const does = (pr: Profile, activity: string) => pr.activities.includes(activity);
export const vca = (pr: Profile) => pr.targets.vca !== 'none';
export const vca2 = (pr: Profile) => pr.targets.vca === 'vca2' || pr.targets.vca === 'petro';
export const anyIso = (pr: Profile) => pr.targets.iso9001 || pr.targets.iso14001 || pr.targets.iso45001;
export const sheScope = (pr: Profile) => pr.targets.iso45001 || vca(pr);
export const envScope = (pr: Profile) => pr.targets.iso14001 || vca(pr);
export const isNL = (pr: Profile) => pr.country === 'NL';
export const isBE = (pr: Profile) => pr.country === 'BE';
export const isUK = (pr: Profile) => pr.country === 'UK';
export const small = (pr: Profile) => pr.employees < 25;

export const company = (pr: Profile) => pr.companyName || fill('Company name');
export const director = (pr: Profile) => pr.directorTitle || 'Managing Director';
export const qhse = (pr: Profile) => pr.qhseTitle || 'QHSE Coordinator';
export const pm = (pr: Profile) => pr.projectManagerTitle || 'Project Manager';
export const sup = (pr: Profile) => pr.supervisorTitle || 'Site Supervisor';
export const ohsProvider = (pr: Profile) => pr.ohsProvider || fill('occupational health service provider');

/** Name of the management system, depending on which standards are targeted. */
export const systemName = (pr: Profile) => {
  const parts: string[] = [];
  if (pr.targets.iso9001) parts.push('Quality');
  if (pr.targets.iso45001 || vca(pr)) parts.push('Health & Safety');
  if (pr.targets.iso14001 || vca(pr)) parts.push('Environment');
  if (parts.length === 0) return 'Management System';
  if (parts.length === 1) return `${parts[0]} Management System`;
  return `Integrated ${parts.slice(0, -1).join(', ')} & ${parts[parts.length - 1]} Management System`;
};

/** Short label, e.g. QHSE / SHE / Quality */
export const sysShort = (pr: Profile) => {
  const q = pr.targets.iso9001;
  const s = pr.targets.iso45001 || vca(pr);
  const e = pr.targets.iso14001 || vca(pr);
  if (q && (s || e)) return 'QHSE';
  if (s) return 'SHE';
  if (q) return 'Quality';
  return 'management system';
};

export const standardsList = (pr: Profile) => {
  const s: string[] = [];
  if (pr.targets.iso9001) s.push('ISO 9001:2026');
  if (pr.targets.iso14001) s.push('ISO 14001:2026');
  if (pr.targets.iso45001) s.push('ISO 45001:2018');
  if (pr.targets.vca === 'vca1') s.push('VCA* 2026/6.1');
  if (pr.targets.vca === 'vca2') s.push('VCA** 2026/6.1');
  if (pr.targets.vca === 'petro') s.push('VCA Petrochemie 2026/6.1');
  return s;
};

export const joinAnd = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/* ------------------------------------------------------------------ */
/* Localised terminology                                               */
/* ------------------------------------------------------------------ */

/** Local term for the company-wide risk assessment. */
export const riskAssessmentTerm = (pr: Profile) =>
  isNL(pr) ? 'Risk Inventory & Evaluation (RI&E)' : isBE(pr) ? 'Risk analysis (risicoanalyse)' : isUK(pr) ? 'Company risk assessment' : 'Company risk assessment (RI&E)';

/** Local term for the project H&S plan required by construction-site legislation. */
export const projectPlanTerm = (pr: Profile) =>
  isNL(pr) ? 'Health & Safety plan (V&G-plan, Arbobesluit art. 2.28)'
  : isBE(pr) ? 'Safety and health plan (veiligheids- en gezondheidsplan)'
  : isUK(pr) ? 'Construction phase plan (CDM 2015)'
  : isDE(pr) ? 'SiGe-Plan (Baustellenverordnung)'
  : 'Project health & safety plan';

export const isDE = (pr: Profile) => pr.country === 'DE';

export const emergencyTeamTerm = (pr: Profile) =>
  isNL(pr) ? 'company emergency response officers (BHV)' : isUK(pr) ? 'first aiders and fire marshals' : 'first aiders and emergency response officers';

export const inspectorate = (pr: Profile) =>
  isNL(pr) ? 'Netherlands Labour Authority (Nederlandse Arbeidsinspectie)'
  : isBE(pr) ? 'Federal Public Service Employment (Toezicht op het Welzijn op het Werk)'
  : isUK(pr) ? 'Health and Safety Executive (HSE) via RIDDOR'
  : isDE(pr) ? 'Berufsgenossenschaft (BG BAU) and the competent state authority'
  : 'competent labour inspection authority';

export const emergencyNumber = (pr: Profile) => (isUK(pr) ? '999 / 112' : '112');

/* ------------------------------------------------------------------ */
/* Legislation                                                         */
/* ------------------------------------------------------------------ */

export interface LegalItem {
  area: 'OH&S' | 'Environment' | 'Quality / Building' | 'Employment';
  title: string;
  relevance: string;
}

export const legislation = (pr: Profile): LegalItem[] => {
  const L: LegalItem[] = [];
  const add = (area: LegalItem['area'], title: string, relevance: string, cond = true) => {
    if (cond) L.push({ area, title, relevance });
  };
  const eu = pr.country !== 'UK';
  if (isNL(pr)) {
    add('OH&S', 'Working Conditions Act (Arbeidsomstandighedenwet)', 'General employer duties, RI&E, prevention officer, occupational health service');
    add('OH&S', 'Working Conditions Decree (Arbobesluit), incl. Chapter 2 Section 5 (construction process)', 'V&G-plan, safety & health coordinators, work at height, hazardous substances, noise, vibration');
    add('OH&S', 'Working Conditions Regulation (Arboregeling)', 'Detailed technical rules (e.g. asbestos, scaffolding, inspection of equipment)');
    add('OH&S', 'Working Hours Act (Arbeidstijdenwet)', 'Working and rest times');
    add('OH&S', 'Underground Networks Information Exchange Act (WIBON) & CROW 500', 'KLIC notification before mechanical excavation; preventing cable and pipe strikes', has(pr, 'excavation') || does(pr, 'groundworks') || does(pr, 'roads') || does(pr, 'civil'));
    add('OH&S', 'Arbobesluit Ch. 4 Section 5 & SC-530 (asbestos)', 'Asbestos inventory before demolition/renovation; certified removal companies', has(pr, 'asbestos') || does(pr, 'demolition'));
    add('Environment', 'Environment and Planning Act (Omgevingswet) with Bbl and Bal', 'Building permits, construction-site rules (noise, dust, vibration), environmentally hazardous activities');
    add('Environment', 'Environmental Management Act (Wet milieubeheer) & National Waste Management Plan (LAP3)', 'Waste separation duties, waste transport documents, registered collectors');
    add('Environment', 'Soil quality rules (Bbl/Bal) & CROW 400', 'Working in or with contaminated soil', has(pr, 'excavation') || does(pr, 'groundworks'));
    add('Quality / Building', 'Building Works (Living Environment) Decree (Bbl) & Wkb (Quality Assurance for Construction Act)', 'Technical building requirements; quality assurance and completion file (dossier bevoegd gezag) for consequence class 1 projects');
    add('Employment', 'Foreign Nationals Employment Act (Wav) & Posting of Workers rules (WagwEU)', 'Right-to-work checks for own and subcontracted staff', pr.usesSubcontractors || pr.usesTempWorkers);
    add('Employment', 'Chain liability for wage tax (ketenaansprakelijkheid)', 'G-account and payroll declarations of subcontractors', pr.usesSubcontractors);
  } else if (isBE(pr)) {
    add('OH&S', 'Act on the well-being of workers (Welzijnswet, 4 August 1996)', 'General prevention duties, prevention adviser, external prevention service');
    add('OH&S', 'Code on well-being at work (Codex), incl. Book V Title 2 – temporary or mobile construction sites', 'Safety & health plan, safety coordinator, work at height, equipment, substances');
    add('OH&S', 'General Regulation on Electrical Installations (AREI/RGIE)', 'Electrical installations and work', has(pr, 'electrical') || does(pr, 'mep'));
    add('Environment', 'Regional environmental legislation (e.g. VLAREM, VLAREMA in Flanders; Brussels/Wallonia equivalents)', 'Permits, waste management, soil, noise');
    add('Employment', 'Registration of attendance (Checkin@work) and chain liability', 'Daily registration on construction sites; social and tax debt liability', pr.usesSubcontractors);
  } else if (isUK(pr)) {
    add('OH&S', 'Health and Safety at Work etc. Act 1974', 'General duties of employers and employees');
    add('OH&S', 'Management of Health and Safety at Work Regulations 1999', 'Risk assessment, competent assistance, emergency procedures');
    add('OH&S', 'Construction (Design and Management) Regulations 2015', 'Construction phase plan, principal contractor/designer duties, welfare');
    add('OH&S', 'Work at Height Regulations 2005', 'Planning and supervising work at height', has(pr, 'height'));
    add('OH&S', 'Lifting Operations and Lifting Equipment Regulations 1998 (LOLER)', 'Lift plans, thorough examinations', has(pr, 'lifting'));
    add('OH&S', 'Provision and Use of Work Equipment Regulations 1998 (PUWER)', 'Suitability, maintenance and inspection of work equipment');
    add('OH&S', 'Control of Substances Hazardous to Health Regulations 2002 (COSHH)', 'Assessment and control of hazardous substances and dust', has(pr, 'substances') || has(pr, 'dust'));
    add('OH&S', 'Control of Asbestos Regulations 2012', 'Asbestos surveys, licensed work', has(pr, 'asbestos') || does(pr, 'demolition'));
    add('OH&S', 'Control of Noise at Work Regulations 2005 / Control of Vibration at Work Regulations 2005', 'Exposure assessment and health surveillance', has(pr, 'noise'));
    add('OH&S', 'Confined Spaces Regulations 1997', 'Safe systems of work and emergency arrangements', has(pr, 'confined'));
    add('OH&S', 'Electricity at Work Regulations 1989', 'Safe work on or near electrical systems', has(pr, 'electrical') || does(pr, 'mep'));
    add('OH&S', 'Reporting of Injuries, Diseases and Dangerous Occurrences Regulations 2013 (RIDDOR)', 'Statutory reporting of incidents');
    add('Environment', 'Environmental Protection Act 1990 (duty of care for waste)', 'Waste transfer notes, registered carriers');
    add('Environment', 'Hazardous Waste (England and Wales) Regulations 2005 (or devolved equivalent)', 'Consignment notes for hazardous waste');
    add('Quality / Building', 'Building Regulations 2010 & Building Safety Act 2022', 'Compliance with building regulations; dutyholder competence');
  } else if (isDE(pr)) {
    add('OH&S', 'Arbeitsschutzgesetz (ArbSchG)', 'Employer duties, risk assessment (Gefährdungsbeurteilung)');
    add('OH&S', 'Baustellenverordnung (BaustellV)', 'SiGe-Koordinator, SiGe-Plan, prior notice');
    add('OH&S', 'Betriebssicherheitsverordnung (BetrSichV)', 'Inspection and safe use of work equipment');
    add('OH&S', 'Gefahrstoffverordnung (GefStoffV) & TRGS 519 (asbestos)', 'Hazardous substances and asbestos', has(pr, 'substances') || has(pr, 'asbestos'));
    add('OH&S', 'DGUV regulations (e.g. DGUV Vorschrift 1, 38)', 'Accident insurance prevention rules for construction');
    add('Environment', 'Kreislaufwirtschaftsgesetz (KrWG) & Gewerbeabfallverordnung', 'Waste separation and documentation');
  } else {
    add('OH&S', 'National occupational health & safety legislation', fill('Insert the main OH&S act and regulations for your country'));
    add('Environment', 'National environmental & waste legislation', fill('Insert environmental permits and waste rules'));
  }
  if (eu) {
    add('OH&S', 'EU Framework Directive 89/391/EEC (as transposed)', 'Basis of national OH&S law');
    add('OH&S', 'EU Directive 92/57/EEC – temporary or mobile construction sites', 'Basis of construction-site H&S plans and coordinators');
    add('OH&S', 'Machinery Directive 2006/42/EC / Machinery Regulation (EU) 2023/1230 (from 20 Jan 2027)', 'CE marking and safe design of purchased machinery');
    add('OH&S', 'PPE Regulation (EU) 2016/425', 'Purchasing CE-marked personal protective equipment');
    add('Environment', 'REACH (EC 1907/2006) & CLP (EC 1272/2008)', 'Safety data sheets, labelling of hazardous substances', has(pr, 'substances'));
    add('Quality / Building', 'Construction Products Regulation (EU) 2024/3110 (and 305/2011 during transition)', 'Declarations of performance and CE marking of construction products');
  }
  return L;
};

/* ------------------------------------------------------------------ */
/* Standard document sections                                           */
/* ------------------------------------------------------------------ */

/** Common 'Records' section for procedures. */
export const recordsSection = (rows: [record: string, owner: string, where: string, retention: string][]) =>
  sec('records', 'Records', table(['Record', 'Responsible', 'Location', 'Retention'], rows));

/** Common 'Related documents' section. */
export const relatedSection = (items: string[]) => sec('related', 'Related documents', ul(...items));

/** Collect sections, dropping falsy ones so you can write `cond && sec(...)`. */
export const sections = (...s: (Section | false | null | undefined)[]): Section[] => s.filter(Boolean) as Section[];
