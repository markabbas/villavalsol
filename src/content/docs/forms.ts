import type { Block, DocTemplate, Profile } from '../../types';
import {
  blankRows, company, director, does, envScope, fill, h, has, isNL, isUK, legislation, note, p, pm, qhse,
  sec, sections, sheScope, sign, sup, table, vca, vca2,
} from '../helpers';

/* ------------------------------------------------------------------ */
/* Local helpers                                                       */
/* ------------------------------------------------------------------ */

/** Two-column header block of fields to complete. */
const fields = (...rows: (([string] | [string, string]) | false | null | undefined)[]): Block =>
  table(
    ['Field', 'Details'],
    (rows.filter(Boolean) as ([string] | [string, string])[]).map(([a, b]) => [a, b ?? '']),
    [35, 65],
  );

/** Checklist table with tick columns. */
const check = (items: (string | false | null | undefined)[], cols = ['Yes', 'No', 'N/A', 'Remarks']): Block =>
  table(['Item', ...cols], (items.filter(Boolean) as string[]).map((i) => [i, ...cols.map(() => '')]));

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const opt = <T,>(cond: boolean, ...items: T[]): T[] => (cond ? items : []);

/* ------------------------------------------------------------------ */
/* Content generators                                                  */
/* ------------------------------------------------------------------ */

const interestedParties = (pr: Profile): string[][] => {
  const rows: [string, string, string, string][] = [
    ['Clients / principals', 'Work delivered on time, within budget and to specification; safe and tidy sites; clear communication; (increasingly) CO2 reduction and circular materials', 'Yes (contract)', 'PR-12 tender & contract review, PR-13 project execution, PR-31 client satisfaction'],
    ['Employees', 'Safe and healthy work, fair pay, training and career development, clear instructions, being listened to', 'Partly (employment & OH&S law, CLA)', 'PR-07 competence, PR-08 consultation, PR-23 occupational health'],
    ['Employee representatives / works council', 'Consultation on OH&S policy, RI&E and changes affecting working conditions', 'Yes (legal)', 'PR-08 consultation & participation'],
    ...opt<[string, string, string, string]>(pr.usesTempWorkers, ['Temporary workers & agencies', 'Same protection and induction as own staff; clear assignments; timely hours registration', 'Yes (legal / VCU)', 'PR-07 induction, PR-15 agency selection']),
    ...opt<[string, string, string, string]>(pr.usesSubcontractors, ['Subcontractors', 'Clear scope and planning, timely payment, safe site conditions, coordination with other trades', 'Yes (contract)', 'PR-15 subcontractor management, PL-02 project SHE plan']),
    ['Suppliers & equipment hire companies', 'Clear orders, timely payment, correct use of hired equipment', 'Yes (contract)', 'PR-15 purchasing'],
    ['Local residents & neighbours', 'Limited nuisance (noise, dust, vibration, traffic), information about the works, safe pedestrian routes', 'Partly (permits)', 'PR-13 site set-up, PR-25 environmental aspects'],
    ['Municipality / permitting authority', 'Work according to permits and building regulations; notifications on time', 'Yes (legal)', 'PR-03 legal register'],
    ['Labour inspectorate', 'Compliance with OH&S legislation; notification of serious accidents', 'Yes (legal)', 'PR-03, PR-21 incident reporting'],
    ...opt<[string, string, string, string]>(envScope(pr), ['Environmental authority / waste collectors', 'Correct waste separation, documentation and use of licensed carriers; prevention of soil and water pollution', 'Yes (legal)', 'PR-26 waste management']),
    ...opt<[string, string, string, string]>(has(pr, 'excavation') || does(pr, 'groundworks') || does(pr, 'civil') || does(pr, 'roads'), ['Utility network operators', 'Notification before excavation; no damage to cables and pipes', 'Yes (legal)', 'PR-18 high-risk work (excavation)']),
    ['Road users & general public', 'Safe passage around the site; no risk from falling objects or site traffic', 'Partly (legal)', 'PL-02 project SHE plan'],
    ['Occupational health service', 'Timely notification of absence; cooperation in reintegration and health surveillance', 'Yes (contract)', 'PR-23 occupational health'],
    ['Certification body', 'Access to information and sites; timely closure of nonconformities', 'Yes (contract)', 'PR-28 internal audit, PR-29 management review'],
    ['Insurers & banks', 'Risk control, claims history, financial stability', 'Partly (contract)', 'PR-02 risk & opportunity management'],
    ...opt<[string, string, string, string]>(pr.doesDesign, ['Architects, engineers & designers', 'Timely, complete information; design responsibilities agreed', 'Yes (contract)', 'PR-14 design control']),
  ];
  return rows.map((r) => [...r, '']);
};

const risksAndOpportunities = (pr: Profile): string[][] => {
  const rows: [string, string, string, string, string, string][] = [
    ['Context – labour market', 'Shortage of qualified tradespeople and supervisors delays projects', 'R', '4', '4', 'Apprenticeships, retention measures, framework agreements with agencies/subcontractors'],
    ['Context – economy', 'Price volatility of materials and energy erodes margins on fixed-price contracts', 'R', '4', '3', 'Escalation clauses in contracts, early purchasing, supplier agreements'],
    ['Context – market', 'Dependence on a small number of clients', 'R', '3', '4', 'Broaden client base, tender for public frameworks'],
    ['Tender & contract', 'Pricing or scope errors in tenders', 'R', '3', '4', 'Four-eyes principle; F-32 tender & contract review checklist'],
    ...opt<[string, string, string, string, string, string]>(sheScope(pr), ['OH&S', 'Serious accident (e.g. fall from height, struck by plant) causing injury, legal action and reputational damage', 'R', '3', '5', 'RI&E, TRA/LMRA, PR-18 permits, supervision, management site visits']),
    ...opt<[string, string, string, string, string, string]>(pr.usesSubcontractors, ['Supply chain', 'Subcontractor fails (quality, safety, insolvency) or does not follow site rules', 'R', '3', '4', 'Pre-qualification (F-20), evaluation after each project, approved list (F-19)']),
    ['People', 'Loss of key staff and their knowledge', 'R', '2', '4', 'Documented procedures, deputies for key roles, lessons-learned log'],
    ['Quality', 'Rework and snags at handover damage margin and client relationship', 'R', '3', '3', 'Inspection & test plans (F-26), first-time-right checks by supervisors'],
    ...opt<[string, string, string, string, string, string]>(envScope(pr), ['Environment', 'Spill of fuel or chemicals to soil or water on site', 'R', '2', '4', 'Drip trays, spill kits, refuelling procedure, PR-26']),
    ['Climate change', 'Extreme heat, heavy rainfall, storms and flooding disrupt planning and affect worker health', 'R', '3', '3', 'Weather risk in planning, heat protocol, storm-proof site set-up'],
    ['Legislation', 'New or changed legislation (permits, emissions, building quality rules) not identified in time', 'R', '3', '3', 'Legal register updates (F-03), sector association membership'],
    ['Digital / IT', 'Loss of data or cyber attack (ransomware) disrupts operations', 'R', '2', '4', 'Back-ups, MFA, awareness training'],
    ['Opportunity – market', `Certification (${vca(pr) ? 'VCA, ' : ''}ISO) opens tenders where it is a selection requirement`, 'O', '4', '4', 'Promote certification in tenders and on website'],
    ['Opportunity – sustainability', 'Clients increasingly value low-carbon, circular and nature-inclusive building', 'O', '4', '3', 'Develop offer: reuse of materials, electric equipment, CO2 reporting'],
    ['Opportunity – innovation', 'Prefabrication and digital tools (BIM, site apps for LMRA/inspections) improve productivity and quality', 'O', '3', '3', 'Pilot on next project; evaluate in management review'],
    ['Opportunity – people', 'Strong safety and quality culture makes us an attractive employer', 'O', '3', '3', 'Use safety performance and training offer in recruitment'],
  ];
  return rows.map(([src, d, t, l, i, a], n) => [String(n + 1), src, d, t, l, i, String(Number(l) * Number(i)), a, '', '', '']);
};

const exampleObjectives = (pr: Profile): string[][] => {
  const o: [string, string, string, string][] = [];
  if (pr.targets.iso9001) {
    o.push(
      ['Quality', 'Client satisfaction', 'Average score ≥ 8.0 / 10 on project evaluations', 'Client evaluation after every project (F-30); discuss results in project close-out'],
      ['Quality', 'Right first time at handover', '≤ 10 snag items per € 1 m contract value; 100% of snags closed within 4 weeks', 'Use ITPs (F-26); supervisor pre-handover inspection'],
      ['Quality', 'Nonconformities handled on time', '≥ 90% of NCRs closed within 30 days', 'Monthly NCR review by ' + qhse(pr)],
    );
  }
  if (sheScope(pr)) {
    o.push(
      ['Safety', 'No lost-time injuries', 'LTI frequency = 0 (and below sector average)', 'TRA/LMRA, PR-18 permits, supervision, management site visits'],
      ['Safety', 'Proactive reporting', '≥ 1 near-miss / unsafe-situation report per employee per year', 'Promote reporting in toolbox meetings; feedback on every report within 2 weeks'],
      ['Safety', 'Toolbox participation', `≥ 10 toolbox meetings per employee per year; ≥ 90% attendance`, 'Toolbox programme (F-11)'],
      ['Safety', 'Visible leadership', `${director(pr)} and ${pm(pr)}s each carry out ≥ 1 site visit per month`, 'Management site visit report (F-13)'],
    );
  }
  if (vca(pr)) o.push(['Safety', 'Qualified workforce', '100% of operational staff with valid B-VCA, 100% of supervisors with VOL-VCA', 'Training matrix (F-09), training budget']);
  if (envScope(pr)) {
    o.push(
      ['Environment', 'Waste separation', `≥ ${isNL(pr) ? '70' : '60'}% of construction waste separated at source (by weight)`, 'Separate containers on every site; waste register (F-23)'],
      ['Environment', 'Fuel & energy', 'Reduce diesel use per € of turnover by 5% vs. previous year', 'Idle-off policy, electric small plant, route planning'],
      ['Environment', 'No environmental incidents', '0 reportable spills or complaints about nuisance', 'Spill kits, refuelling procedure, neighbour communication'],
    );
  }
  return o.map(([area, obj, target, actions], i) => [String(i + 1), area, obj, target, actions, '', '', '', '']);
};

/** Training columns derived from the activity / hazard profile. */
const trainingColumns = (pr: Profile): { name: string; who: string }[] => {
  const c: { name: string; who: string }[] = [];
  if (vca(pr)) {
    c.push({ name: 'B-VCA (Basic Safety VCA)', who: 'All operational employees and temporary workers' });
    c.push({ name: 'VOL-VCA (Safety for Operational Supervisors)', who: `All operational supervisors (${sup(pr)}s, foremen, ${pm(pr)}s who direct work)` });
  } else if (sheScope(pr)) {
    c.push({ name: isUK(pr) ? 'Site safety induction / CSCS card' : 'Basic site safety training', who: 'All operational employees' });
    c.push({ name: isUK(pr) ? 'SSSTS / SMSTS (supervisor / manager safety)' : 'Supervisor safety training', who: 'Supervisors and site managers' });
  }
  c.push({ name: isNL(pr) ? 'BHV (company emergency response)' : 'First aid / emergency response', who: 'Sufficient people per office, yard and site' });
  if (has(pr, 'height')) c.push({ name: 'Work at height & fall-arrest harness use', who: 'Everyone working at height' });
  if (has(pr, 'height') || has(pr, 'lifting')) c.push({ name: 'MEWP / aerial work platform operator', who: 'Operators of boom and scissor lifts' });
  if (does(pr, 'scaffolding')) c.push({ name: 'Scaffolder certificate', who: 'Scaffolders and scaffold inspectors' });
  if (has(pr, 'lifting')) {
    c.push({ name: 'Slinger / signaller (rigging)', who: 'Everyone attaching loads or directing crane operators' });
    c.push({ name: 'Crane / telehandler operator licence', who: 'Crane and telehandler operators' });
  }
  if (has(pr, 'plant')) c.push({ name: 'Plant operator certificate (excavator, dumper, etc.)', who: 'Operators of mobile plant' });
  if (has(pr, 'hotwork')) c.push({ name: 'Hot work & fire watch', who: 'Welders, cutters, roofers using torches; fire watches' });
  if (has(pr, 'confined')) c.push({ name: 'Confined space entry & standby (attendant)', who: 'Entrants, attendants and supervisors' });
  if (has(pr, 'confined') || has(pr, 'substances')) c.push({ name: 'Gas detection meter use', who: 'People who measure atmospheres' });
  if (has(pr, 'electrical') || does(pr, 'mep')) {
    c.push({
      name: isNL(pr) ? 'Electrical competence (NEN 3140: VP / VOP / IP)' : isUK(pr) ? 'Electrical qualification (BS 7671 / ECS card)' : 'Electrical competence (qualified / instructed person)',
      who: 'Everyone working on or near electrical installations',
    });
  }
  if (has(pr, 'asbestos')) c.push({ name: isNL(pr) ? 'Asbestos awareness (removal only by DAV/DTA-certified staff)' : 'Asbestos awareness', who: 'Everyone working in buildings that may contain asbestos' });
  if (has(pr, 'excavation')) c.push({ name: isNL(pr) ? 'Safe excavation (CROW 500 / KLIC)' : 'Safe digging & cable avoidance tool (CAT & Genny)', who: 'Excavator operators, groundworkers and supervisors' });
  if (has(pr, 'substances') || has(pr, 'dust')) c.push({ name: 'Hazardous substances & dust (quartz) instruction', who: 'Everyone working with substances or dust-generating tools' });
  if (has(pr, 'plant') && (does(pr, 'roads') || does(pr, 'civil'))) c.push({ name: 'Road works traffic management', who: 'Staff setting out and working within traffic management' });
  if (has(pr, 'water')) c.push({ name: 'Working near water / rescue', who: 'Staff working on, over or near water' });
  if (pr.targets.iso9001 || pr.targets.iso14001 || pr.targets.iso45001) c.push({ name: 'Internal auditor training', who: 'Internal auditors' });
  return c;
};

const toolboxTopics = (pr: Profile): string[] => {
  const t: string[] = [];
  t.push('LMRA, stop-work authority and the golden rules');
  if (has(pr, 'height')) t.push('Working at height: edge protection, ladders, scaffold tags and harnesses');
  t.push('Housekeeping, slips, trips and falls on site');
  if (has(pr, 'plant')) t.push('Mobile plant and site traffic: blind spots, banksmen, separation of people and machines');
  if (has(pr, 'excavation')) t.push('Excavations: underground services, trench support and edge protection');
  if (has(pr, 'lifting')) t.push('Lifting operations: lift plans, slinging, exclusion zones');
  if (has(pr, 'substances') || has(pr, 'dust')) t.push('Hazardous substances and quartz dust: SDS, extraction, wet cutting, respiratory protection');
  if (has(pr, 'noise')) t.push('Noise and vibration: hearing protection, exposure time, tool selection');
  if (has(pr, 'hotwork')) t.push('Hot work and fire prevention: permits, fire watch, extinguishers');
  if (has(pr, 'electrical')) t.push('Electrical safety: isolation, lock-out/tag-out, inspected tools');
  if (has(pr, 'confined')) t.push('Confined spaces: permit, gas measurement, attendant and rescue');
  if (has(pr, 'asbestos')) t.push('Asbestos: recognising suspect materials and what to do');
  if (has(pr, 'manual')) t.push('Manual handling and physical load: lifting aids, team lifts, rotation');
  if (has(pr, 'water')) t.push('Working near water: life jackets, rescue equipment');
  t.push('Reporting incidents, near misses and unsafe situations (with recent cases)');
  t.push('Emergency procedures: alarm, evacuation, first aid and emergency number');
  t.push('Personal protective equipment: correct use, inspection and replacement');
  t.push('Alcohol, drugs and medication at work');
  if (envScope(pr)) t.push('Waste separation and preventing spills of fuel and oil');
  t.push('Heat stress and cold: hydration, breaks, weather extremes (climate)');
  t.push('Hand-held power tools: inspection labels, guards and correct use');
  t.push('Fatigue, work pressure and speaking up (psychosocial load)');
  if (pr.targets.iso9001) t.push('First time right: quality checks, ITPs and nonconformity reporting');
  // Make sure there are at least 12 distinct topics.
  const extras = ['Safe use of ladders and steps', 'Working in winter conditions and darkness', 'Hand and finger injuries: gloves and safe tool use', 'Visitors and public safety around the site'];
  for (const e of extras) if (t.length < 12) t.push(e);
  return t;
};

const equipmentCategories = (pr: Profile): string[][] => {
  const rows: string[][] = [
    ['Hand-held electrical tools & extension cables', 'Drills, grinders, saws, cable reels', 'User pre-use check + periodic inspection & test by competent person', isNL(pr) ? 'Every 6–12 months (NEN 3140, risk-based)' : isUK(pr) ? 'Formal visual check monthly + combined inspection & test every 3 months (110 V site tools)' : 'Every 6–12 months (risk-based)', 'Competent person / electrical contractor'],
    ['Ladders & steps', 'Leaning ladders, step ladders, platform steps', 'Pre-use check + recorded periodic inspection (label)', 'At least every 12 months', sup(pr)],
    ['Hand tools', 'Hammers, chisels, spanners', 'Pre-use visual check; remove damaged tools', 'Before each use', 'User'],
    ['Fire extinguishers', 'Office, yard, vehicles, hot-work sites', 'Service by certified company', 'Every 12 months', 'Service company'],
    ['First aid kits & eyewash', 'Office, vehicles, site cabins', 'Contents check and expiry dates', 'Monthly', isNL(pr) ? 'BHV officer' : 'First aider'],
    ['Company vehicles', 'Vans, trucks, trailers', 'Statutory roadworthiness test + service', 'Per national rules / manufacturer', 'Fleet manager'],
  ];
  if (has(pr, 'height') || does(pr, 'scaffolding')) {
    rows.push(['Scaffolds & mobile towers', 'System scaffolds, mobile aluminium towers', 'Inspection after erection and periodically; scaffold tag', 'Before first use, at least every 7 days and after storms or changes', 'Competent scaffold inspector']);
    rows.push(['Fall-arrest equipment', 'Harnesses, lanyards, self-retracting lifelines, anchors', 'Pre-use check + detailed inspection by competent person', 'Every 12 months (or per manufacturer)', 'Competent person']);
  }
  if (has(pr, 'height') || has(pr, 'lifting')) rows.push(['Mobile elevating work platforms (MEWP)', 'Scissor lifts, boom lifts', 'Daily pre-use check + thorough examination', isUK(pr) ? 'Every 6 months (LOLER – lifts people)' : 'Every 12 months (or per national rules)', 'Hire company / certified inspector']);
  if (has(pr, 'lifting')) {
    rows.push(['Lifting accessories', 'Slings, chains, shackles, lifting beams', 'Pre-use check + thorough examination; colour code', isUK(pr) ? 'Every 6 months (LOLER)' : 'At least every 12 months (6 months recommended)', 'Certified inspector']);
    rows.push(['Cranes, hoists & telehandlers', 'Mobile cranes, tower cranes, builders hoists', 'Daily check + thorough examination / certification', isNL(pr) ? 'Annual inspection; TCVT certification for cranes' : 'Every 12 months (per national rules)', 'Certified inspection body']);
  }
  if (has(pr, 'plant')) rows.push(['Mobile plant', 'Excavators, dumpers, rollers, loaders', 'Daily pre-use check + periodic inspection & maintenance', 'Every 12 months + per manufacturer service interval', 'Plant manager / hire company']);
  if (has(pr, 'confined') || has(pr, 'substances')) rows.push(['Gas detectors', 'Multi-gas meters (O2, LEL, H2S, CO)', 'Bump test before use + calibration', 'Before each use / every 6 months (per manufacturer)', 'User / supplier']);
  if (has(pr, 'hotwork')) rows.push(['Welding & cutting equipment', 'Welding sets, gas cylinders, hoses, flashback arrestors', 'Pre-use check + periodic inspection', 'Every 12 months', 'Competent person']);
  if (has(pr, 'excavation')) rows.push(['Trench support & cable locators', 'Trench boxes, shoring, cable avoidance tools', 'Pre-use check + calibration of locators', 'Before use / every 12 months', sup(pr)]);
  if (has(pr, 'electrical') || does(pr, 'mep')) rows.push(['Electrical test equipment & insulated tools', 'Voltage detectors, insulation testers, VDE tools', 'Function check + calibration', 'Before use / every 12 months', 'Electrical supervisor']);
  if (has(pr, 'dust') || has(pr, 'asbestos')) rows.push(['Dust extraction & respiratory equipment', 'Extraction units (M/H class), powered respirators', 'Function check + filter replacement; fit test of masks', 'Before use / per manufacturer; fit test every 12 months', 'User / supplier']);
  return rows;
};

const ppeMatrix = (pr: Profile): string[][] => {
  // Columns: Helmet, Safety footwear, High-vis, Gloves, Eye/face, Hearing, Respiratory, Harness, Other
  const r: string[][] = [
    ['General site access (everyone)', '●', '● (S3)', '●', '○', '○', '', '', '', 'Long sleeves & trousers'],
    ['Cutting, grinding, drilling', '●', '●', '●', '● (cut-resistant)', '● (goggles / face shield)', '●', has(pr, 'dust') ? '● (FFP3 if dust)' : '○', '', 'Use extraction / wet cutting first'],
  ];
  if (has(pr, 'height')) r.push(['Work at height without collective protection', '● (chin strap)', '●', '●', '○', '', '', '', '●', 'Only if edge protection/nets/MEWP not possible']);
  if (has(pr, 'hotwork')) r.push(['Welding, cutting, torch-on roofing', '●', '●', '● (FR)', '● (welding gauntlets)', '● (welding shield)', '○', '○ (fume extraction)', '', 'Flame-retardant clothing; fire extinguisher at hand']);
  if (has(pr, 'substances')) r.push(['Working with hazardous substances', '●', '●', '●', '● (chemical, per SDS)', '● (goggles)', '', 'Per SDS', '', 'Follow the safety data sheet / workplace instruction card']);
  if (has(pr, 'dust')) r.push(['Dusty work (quartz / concrete / wood)', '●', '●', '●', '●', '●', '○', '● (FFP3 minimum)', '', 'Fit-tested; clean-shaven at seal']);
  if (has(pr, 'noise')) r.push(['Noisy work (> 80 dB(A))', '●', '●', '●', '●', '○', '● (mandatory > 85 dB(A))', '', '', 'Anti-vibration gloves for vibrating tools']);
  if (has(pr, 'confined')) r.push(['Confined space entry', '●', '●', '●', '●', '○', '', 'Per gas measurement / permit', '● (rescue harness)', 'Personal gas detector; attendant outside']);
  if (has(pr, 'electrical')) r.push(['Electrical work near live parts', '● (electrical class)', '● (insulating)', '● (FR / arc)', '● (insulating, rated)', '● (arc face shield)', '', '', '', 'Arc-flash clothing according to risk assessment']);
  if (has(pr, 'plant') || does(pr, 'roads')) r.push(['Road works / near traffic', '●', '●', '● (class 3)', '○', '○', '', '', '', 'Traffic management in place']);
  if (has(pr, 'asbestos')) r.push(['Asbestos removal', 'Per asbestos work plan (certified remover only)', '', '', '', '', '', '', '', 'Disposable coverall type 5/6, P3 / powered respirator']);
  if (has(pr, 'water')) r.push(['Work on or near water', '●', '●', '●', '○', '', '', '', '', 'Life jacket (automatic, ≥ 150 N)']);
  return r;
};

const itpActivities = (pr: Profile): string[][] => {
  const r: [string, string, string, string, string][] = [
    ['Setting out', 'Check of grid lines, levels and positions', 'Drawings / tolerances', 'Before start', 'H'],
  ];
  if (pr.doesDesign) r.push(['Design release', 'Drawings checked and approved for construction', 'Design review record (PR-14)', 'Each drawing revision', 'H']);
  if (does(pr, 'general') || does(pr, 'structural')) {
    r.push(['Reinforcement', 'Bar size, spacing, cover, laps and fixings', 'Reinforcement drawings / standard', 'Before each pour', 'H']);
    r.push(['Concrete pour', 'Delivery tickets, slump/consistency, test specimens, curing', 'Concrete specification', 'Each pour', 'W']);
    r.push(['Formwork striking', 'Strength reached before striking / loading', 'Engineer instruction', 'Each element', 'R']);
  }
  if (does(pr, 'structural')) r.push(['Structural steel', 'Bolt tightening (torque), weld visual inspection / NDT, alignment', 'Execution class / specification', 'Per connection / sample', 'W']);
  if (does(pr, 'general')) {
    r.push(['Masonry & cavity', 'Line, level, joints, wall ties, cavity insulation and clean cavity', 'Specification / tolerances', 'Daily / per floor', 'S']);
    r.push(['Waterproofing & airtightness', 'Membranes, seals and connections before covering', 'Specification / manufacturer', 'Before covering', 'H']);
  }
  if (does(pr, 'groundworks') || does(pr, 'civil')) {
    r.push(['Excavation & formation', 'Depth, level and bearing of formation; dewatering', 'Drawings / geotechnical report', 'Each excavation', 'H']);
    r.push(['Fill & compaction', 'Layer thickness, compaction (plate bearing / density test)', 'Specification', 'Per layer / per area', 'W']);
    r.push(['Drainage & sewers', 'Gradient, joints, leak test, CCTV inspection', 'Specification / standard', 'Per section', 'H']);
  }
  if (does(pr, 'roads')) {
    r.push(['Sub-base', 'Thickness, levels, compaction', 'Specification', 'Per section', 'W']);
    r.push(['Asphalt paving', 'Temperature at laying, thickness, evenness, cores', 'Specification', 'Per day / per section', 'W']);
  }
  if (does(pr, 'demolition')) {
    r.push(['Asbestos release', 'Asbestos inventory complete; release (clearance) measurement after removal', 'Legislation / asbestos inventory', 'Before demolition', 'H']);
    r.push(['Waste separation', 'Separation per waste stream; transport documents', 'Waste plan', 'Weekly', 'S']);
  }
  if (does(pr, 'roofing')) {
    r.push(['Roof substrate', 'Dry, clean, falls correct, vapour barrier', 'Specification', 'Before insulation', 'H']);
    r.push(['Roof membrane', 'Seams, upstands, details; flood or spark test', 'Manufacturer instructions', 'Per section', 'W']);
  }
  if (does(pr, 'mep')) {
    r.push(['Piping systems', 'Pressure / leak test', 'Specification / standard', 'Per system before covering', 'H']);
    r.push(['Electrical installation', 'Visual inspection, continuity, insulation resistance, RCD tests', isNL(pr) ? 'NEN 1010 / NEN 3140' : isUK(pr) ? 'BS 7671' : 'National wiring rules', 'Before energising / handover', 'H']);
    r.push(['Commissioning', 'Function tests, settings, balancing', 'Commissioning plan', 'Before handover', 'W']);
  }
  if (does(pr, 'finishing')) r.push(['Finishes', 'Flatness, appearance, paint dry film thickness, joint widths', 'Specification / agreed sample', 'Per room / area', 'S']);
  if (does(pr, 'scaffolding')) r.push(['Scaffold handover', 'Scaffold inspected and tagged before use by others', 'Scaffold design / standard', 'Each scaffold / change', 'H']);
  if (does(pr, 'industrial')) r.push(['Mechanical completion', 'Bolt torque, leak test, permit close-out, area clean', 'Client specification', 'Per system', 'H']);
  r.push(['Pre-handover inspection', 'Joint walk-through; snag list prepared', 'Contract', 'Before handover', 'W']);
  r.push(['Handover', 'Snags closed, as-built drawings, manuals, warranties, certificates complete', 'Contract / handover checklist', 'Project completion', 'H']);
  return r.map(([a, c, crit, freq, type], i) => [String(i + 1), a, c, crit, freq, type, '', '', '']);
};

const auditProgramme = (pr: Profile): string[][] => {
  const std = (q?: string, e?: string, s?: string, v?: string) =>
    [
      pr.targets.iso9001 && q ? `9001: ${q}` : '',
      pr.targets.iso14001 && e ? `14001: ${e}` : '',
      pr.targets.iso45001 && s ? `45001: ${s}` : '',
      vca(pr) && v ? `VCA: ${v}` : '',
    ].filter(Boolean).join('; ');
  const rows: [string, string, string][] = [
    ['Context, leadership & policy', std('4, 5', '4, 5', '4, 5', 'ch. 1'), 'Q1'],
    ['Risks, opportunities, objectives & legal requirements', std('6', '6', '6', 'ch. 1–2'), 'Q1'],
    ['Competence, training, awareness & communication', std('7.1–7.4', '7.1–7.4', '7.1–7.4, 5.4', 'ch. 3–4'), 'Q2'],
    ['Documented information', std('7.5', '7.5', '7.5', ''), 'Q2'],
  ];
  if (pr.targets.iso9001) rows.push(['Tendering & contract review', std('8.2', '', '', ''), 'Q2']);
  if (pr.doesDesign && pr.targets.iso9001) rows.push(['Design & development', std('8.3', '', '', ''), 'Q3']);
  rows.push(['Purchasing, suppliers & subcontractors', std('8.4', '8.1', '8.1.4', vca2(pr) ? 'ch. 10–11' : 'ch. 10'), 'Q3']);
  rows.push(['Project execution – site audit (project 1)', std('8.1, 8.5–8.7', '8.1', '8.1', vca2(pr) ? 'ch. 2, 4, 5, 8' : 'ch. 2, 4, 8'), 'Q2']);
  rows.push(['Project execution – site audit (project 2)', std('8.5–8.7', '8.1', '8.1', 'ch. 2, 6, 8, 10'), 'Q4']);
  if (envScope(pr)) rows.push(['Environmental aspects, waste & hazardous substances', std('', '6.1.2, 8.1', '', 'ch. 6'), 'Q3']);
  if (sheScope(pr)) {
    rows.push(['Hazard identification, RI&E, TRA & LMRA', std('', '', '6.1.2, 8.1.2', 'ch. 2'), 'Q2']);
    rows.push(['Emergency preparedness & occupational health', std('', '8.2', '8.2', 'ch. 7, 9'), 'Q3']);
    rows.push(['Incidents, inspections & equipment', std('', '', '10.2, 9.1', 'ch. 8, 10, 12'), 'Q3']);
  }
  rows.push(['Monitoring, measurement, nonconformity & improvement', std('9.1, 10', '9.1, 10', '9.1, 10', 'ch. 12'), 'Q4']);
  rows.push(['Management review (verify it took place with all inputs)', std('9.3', '9.3', '9.3', 'ch. 1'), 'Q4']);
  return rows.map(([area, refs, q]) => [area, refs, q === 'Q1' ? 'X' : '', q === 'Q2' ? 'X' : '', q === 'Q3' ? 'X' : '', q === 'Q4' ? 'X' : '', '']);
};

const calibrationItems = (pr: Profile): string[][] => {
  const r: [string, string, string, string][] = [
    ['Measuring tapes (steel)', 'Verification against reference tape', '12 months', '± 1 mm / 5 m (class II)'],
    ['Spirit levels', 'Reversal check', '6 months', '≤ 0.5 mm/m'],
    ['Laser level / rotating laser', 'Two-peg / reversal check; external calibration', 'Check monthly; calibrate 12 months', 'Per manufacturer'],
  ];
  if (does(pr, 'civil') || does(pr, 'groundworks') || does(pr, 'roads') || does(pr, 'general') || does(pr, 'structural')) {
    r.push(['Total station / GNSS receiver', 'External calibration by accredited lab', '12 months', 'Per manufacturer']);
    r.push(['Optical level', 'Two-peg test; external calibration', 'Check monthly; calibrate 12 months', 'Per manufacturer']);
  }
  if (does(pr, 'structural') || does(pr, 'mep') || does(pr, 'industrial')) r.push(['Torque wrenches', 'External calibration', '12 months or 5,000 cycles', '± 4% (ISO 6789)']);
  if (does(pr, 'mep') || has(pr, 'electrical')) {
    r.push(['Insulation resistance / installation tester', 'External calibration', '12 months', 'Per manufacturer']);
    r.push(['Pressure gauges (test)', 'External calibration', '12 months', 'Class 1.0 or better']);
  }
  if (does(pr, 'finishing') || does(pr, 'general') || does(pr, 'roofing')) r.push(['Moisture meter', 'Check against reference block', '6 months', 'Per manufacturer']);
  if (does(pr, 'roads') || does(pr, 'groundworks') || does(pr, 'civil')) r.push(['Asphalt / soil thermometers & density gauges', 'External calibration', '12 months', 'Per specification']);
  return r.map(([inst, method, interval, acc], i) => [`M-${String(i + 1).padStart(3, '0')}`, inst, '', acc, method, interval, '', '', '', '']);
};

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export const formDocs: DocTemplate[] = [
  /* F-01 ------------------------------------------------------------- */
  {
    id: 'F-01',
    title: 'Interested Parties Register',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Who has a stake in our work, what they expect from us, and which expectations are binding.',
    owner: (pr) => qhse(pr),
    refs: { iso9001: ['9001-4.2'], iso14001: ['14001-4.2'], iso45001: ['45001-4.2'] },
    build: (pr) => sections(
      sec('use', 'How to use this register',
        p(`This register is maintained under PR-01 Context & Interested Parties. It is reviewed at least once a year before the management review, and whenever a new type of client, activity or legal requirement arises. The rows below are typical for a contractor such as ${company(pr)}: delete those that do not apply and add any that are missing.`),
        note('Mark an expectation as a "compliance obligation" when it is legally required, contractually agreed or voluntarily adopted. Copy those obligations to the legal register (F-03).'),
      ),
      sec('register', 'Register',
        fields(['Last reviewed on'], ['Reviewed by', qhse(pr)]),
        table(['Interested party', 'Needs & expectations (incl. climate-related)', 'Compliance obligation?', 'How we address it', 'Review remarks'], interestedParties(pr)),
      ),
    ),
  },

  /* F-02 ------------------------------------------------------------- */
  {
    id: 'F-02',
    title: 'Risk & Opportunity Register',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Business-level risks and opportunities, scored, with actions, owners and effectiveness checks.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-6.1', '9001-4.1'],
      iso14001: ['14001-6.1', '14001-4.1'],
      iso45001: ['45001-6.1', '45001-4.1'],
      vca: ['vca-1.8'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this register',
        p('This register is maintained under PR-02 Risk & Opportunity Management. Every risk or opportunity is scored on likelihood (L) and impact (I), each from 1 to 5. The score is L × I. Any risk scoring 12 or more needs an action plan with an owner and a deadline. Opportunities with a high score are put forward as objectives (F-04).'),
        p(`The examples below are typical for ${company(pr)}. Adjust the scores to your own situation. Detailed OH&S hazards belong in the RI&E register (F-06), and environmental aspects belong in F-22.`),
      ),
      sec('scoring', 'Scoring guide',
        table(['Score', 'Likelihood', 'Impact'], [
          ['1', 'Rare – not expected within 5 years', 'Negligible – no noticeable effect'],
          ['2', 'Unlikely – once in 3–5 years', 'Minor – small delay or cost (< € 5k), first aid'],
          ['3', 'Possible – once in 1–3 years', 'Moderate – project delay, cost € 5–50k, recordable injury'],
          ['4', 'Likely – about once a year', 'Major – loss of client, cost € 50–250k, lost-time injury, permit breach'],
          ['5', 'Almost certain – several times a year', 'Severe – business continuity at risk, fatality or permanent injury, major pollution'],
        ]),
        p('Score 1–6: low (monitor). 8–10: medium (action at the next review). 12–25: high (action plan now).'),
      ),
      sec('register', 'Register',
        fields(['Last reviewed on'], ['Reviewed by']),
        table(['No.', 'Source / area', 'Risk or opportunity', 'R/O', 'L', 'I', 'Score', 'Planned action', 'Owner', 'Due', 'Effective? (date / evidence)'], risksAndOpportunities(pr)),
      ),
    ),
  },

  /* F-03 ------------------------------------------------------------- */
  {
    id: 'F-03',
    title: 'Legal Register & Compliance Evaluation',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Applicable legislation, permits and other obligations, with how we comply and a periodic compliance check.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-8.2'],
      iso14001: ['14001-6.1.3', '14001-9.1.2'],
      iso45001: ['45001-6.1.3', '45001-9.1.2'],
      vca: ['vca-1.6'],
    },
    build: (pr) => {
      const legal = legislation(pr);
      return sections(
        sec('use', 'How to use this register',
          p('This register is maintained under PR-03 Legal & Other Requirements. Check for changes at least every quarter, using sector-association newsletters, government websites and client requirements. Evaluate compliance at least once a year, recording the date, the result and any actions in the last columns.'),
          note('The list below is a starting point that has been generated from your country and your activities. It is not legal advice. Have a competent adviser or your sector association check it for completeness.'),
        ),
        sec('legislation', 'Legislation',
          table(['Area', 'Legislation / requirement', 'Relevance for us', 'How we comply (procedure / measure)', 'Responsible', 'Evaluated on', 'Compliant? Y/N', 'Action'],
            legal.map((l) => [l.area, l.title, l.relevance, '', '', '', '', ''])),
        ),
        sec('other', 'Other requirements (client, sector, voluntary)',
          table(['Requirement', 'Source', 'How we comply', 'Responsible', 'Compliant? Y/N'], [
            ...opt(vca(pr), [`VCA ${pr.targets.vca === 'vca1' ? '*' : pr.targets.vca === 'vca2' ? '**' : 'Petrochemie'} 2026/6.1 checklist`, 'Certification scheme (SSVV)', 'This management system', qhse(pr), '']),
            ['Client SHE / site rules', 'Contracts', 'Project SHE plan (PL-02), induction', pm(pr), ''],
            ['Client quality requirements (specifications, ITPs)', 'Contracts', 'Project quality plan (PL-03), F-26', pm(pr), ''],
            ...opt(isNL(pr), ['CO2 Performance Ladder (if required in tenders)', 'Tender requirements', fill('describe'), director(pr), '']),
            ['Collective labour agreement (CLA)', 'Sector', 'Employment conditions', director(pr), ''],
            ...blankRows(5, 3),
          ]),
        ),
        sec('permits', 'Permits, licences & registrations',
          table(['Permit / licence / registration', 'Issued by', 'Reference no.', 'Valid until', 'Conditions monitored by'], [
            ['Company registration (chamber of commerce)', '', pr.registrationNo || '', '', director(pr)],
            ...opt(envScope(pr), ['Waste carrier / collector registration (if transporting own waste)', '', '', '', qhse(pr)]),
            ...opt(pr.hasWorkshopOrYard, ['Environmental permit / notification for yard or workshop', '', '', '', qhse(pr)]),
            ...blankRows(5, 4),
          ]),
        ),
        sec('evaluation', 'Annual compliance evaluation – conclusion',
          fields(['Date of evaluation'], ['Evaluated by'], ['Overall conclusion'], ['Actions raised (NCR numbers)']),
          sign(qhse(pr), director(pr)),
        ),
      );
    },
  },

  /* F-04 ------------------------------------------------------------- */
  {
    id: 'F-04',
    title: 'Objectives & Annual Action Plan',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Measurable QHSE objectives for the year, with actions, resources, owners, deadlines and quarterly progress.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-6.2'],
      iso14001: ['14001-6.2'],
      iso45001: ['45001-6.2'],
      vca: ['vca-1.8'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this plan',
        p(`Set the objectives during the management review (PR-29) for the coming year. They follow from the policy (POL-01), the risk & opportunity register (F-02), the RI&E action plan${envScope(pr) ? ', the significant environmental aspects' : ''} and the results of audits and incidents. Progress is reviewed every quarter by the ${director(pr)} and the ${qhse(pr)}.`),
        note('Make every objective SMART: specific, measurable, achievable, relevant and time-bound. The objectives below are examples. Adjust the targets to your own baseline.'),
      ),
      sec('objectives', 'Objectives',
        fields(['Year', fill('year')], ['Approved by', director(pr)], ['Approval date']),
        table(['No.', 'Area', 'Objective', 'Target / KPI', 'Actions & resources', 'Owner', 'Deadline', 'Q1–Q4 progress', 'Achieved?'], exampleObjectives(pr)),
      ),
      sec('actions', 'Other improvement actions (RI&E plan of action, audits, management review)',
        table(['No.', 'Action', 'Source', 'Owner', 'Deadline', 'Status', 'Closed on'], blankRows(7, 8)),
      ),
    ),
  },

  /* F-05 ------------------------------------------------------------- */
  {
    id: 'F-05',
    title: 'Responsibility Matrix (RACI)',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Who is Responsible, Accountable, Consulted and Informed for each management-system task.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-5.3'],
      iso14001: ['14001-5.3'],
      iso45001: ['45001-5.3'],
      vca: ['vca-1.2'],
    },
    build: (pr) => {
      const sub = pr.usesSubcontractors;
      const head = ['Task', director(pr), qhse(pr), pm(pr), sup(pr), 'Employees', ...(sub ? ['Subcontractors'] : [])];
      const R = (task: string, d: string, q: string, m: string, s: string, e: string, c = ''): string[] => [task, d, q, m, s, e, ...(sub ? [c] : [])];
      const s = sheScope(pr);
      const rows: (string[] | false)[] = [
        R('Approve QHSE policy and objectives', 'A/R', 'C', 'C', 'I', 'I', 'I'),
        R('Management review', 'A/R', 'R', 'C', 'I', 'I'),
        R('Context, interested parties, risks & opportunities', 'A', 'R', 'C', 'C', '–'),
        R('Legal register & compliance evaluation', 'A', 'R', 'C', 'I', '–'),
        R('Document control', 'I', 'A/R', 'C', 'I', 'I'),
        R('Training planning & training matrix', 'A', 'R', 'C', 'C', 'I'),
        R('Induction of new employees / temporary workers', 'I', 'C', 'A', 'R', 'I', 'I'),
        s && R(`Company risk inventory (RI&E)`, 'A', 'R', 'C', 'C', 'C'),
        s && R('Task risk analysis (TRA)', 'I', 'C', 'A', 'R', 'C', 'C'),
        s && R('Last Minute Risk Analysis (LMRA)', '–', 'I', 'I', 'A', 'R', 'R'),
        s && R('Toolbox meetings', 'I', 'C', 'A', 'R', 'R', 'R'),
        s && R('Workplace inspections', 'I', 'C', 'A', 'R', 'I', 'I'),
        s && R('Management site visits', 'A/R', 'C', 'R', 'I', 'I'),
        s && R('Reporting incidents & unsafe situations', 'I', 'I', 'I', 'R', 'R', 'R'),
        s && R('Incident investigation', 'A', 'R', 'R', 'R', 'C', 'C'),
        s && R('Emergency organization & drills', 'A', 'R', 'C', 'R', 'I', 'I'),
        s && R('Equipment inspections & PPE issue', 'I', 'C', 'A', 'R', 'R', 'R'),
        R('Tender & contract review', 'A', 'C', 'R', 'C', '–'),
        R('Project planning & project plans', 'I', 'C', 'A/R', 'C', 'I', 'I'),
        R('Purchasing & selecting suppliers/subcontractors', 'A', 'C', 'R', 'C', '–'),
        pr.targets.iso9001 && R('Inspection & test plans / release & handover', 'I', 'C', 'A', 'R', 'R', 'R'),
        R('Nonconformities & corrective actions', 'I', 'A', 'R', 'R', 'R', 'C'),
        envScope(pr) && R('Waste & hazardous substances management', 'I', 'A', 'R', 'R', 'R', 'R'),
        pr.targets.iso9001 && R('Customer feedback & complaints', 'A', 'C', 'R', 'I', '–'),
        R('Internal audits', 'A', 'R', 'C', 'C', 'C'),
        R('Management of change', 'A', 'R', 'C', 'C', 'I', 'I'),
      ];
      return sections(
        sec('use', 'How to read this matrix',
          table(['Code', 'Meaning'], [
            ['R', 'Responsible – carries out the task'],
            ['A', 'Accountable – ultimately answerable; approves (one A per task)'],
            ['C', 'Consulted – gives input before the decision'],
            ['I', 'Informed – is told about the result'],
          ]),
          p(`The roles below are those of ${company(pr)}. Where one person holds several roles, which is common in smaller companies, record this in PR-05 Organization, Roles & Responsibilities. Discuss the matrix with everyone concerned and make sure each person signs for their role.`),
        ),
        sec('matrix', 'Matrix', table(head, rows)),
        sec('ack', 'Acknowledgement',
          table(['Name', 'Role', 'Signature', 'Date'], blankRows(4, 5)),
        ),
      );
    },
  },

  /* F-09 ------------------------------------------------------------- */
  {
    id: 'F-09',
    title: 'Training Matrix',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Required and held qualifications per person, with expiry dates and a training plan.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.2'],
      iso14001: ['14001-7.2'],
      iso45001: ['45001-7.2'],
      vca: ['vca-3.1', 'vca-3.2', 'vca-3.3', 'vca-3.5'],
    },
    build: (pr) => {
      const cols = trainingColumns(pr);
      const short = cols.map((_, i) => `T${i + 1}`);
      return sections(
        sec('use', 'How to use this matrix',
          p('Record every employee and every long-term temporary worker. In each training column, enter the expiry date of the certificate, or "n/r" if it is not required for that function. Mark any expired or missing certificate in red and plan the training in the training plan below. Keep a copy of every certificate in the personnel file.'),
          vca(pr) && note('VCA: B-VCA and VOL-VCA diplomas are valid for 10 years and are registered in the Central Diploma Register (CDR). The auditor checks a sample of employees on site against this matrix. 100% coverage is expected.'),
        ),
        sec('requirements', 'Training requirements per function',
          table(['Code', 'Training / qualification', 'Required for'], cols.map((c, i) => [short[i], c.name, c.who])),
        ),
        sec('matrix', 'Matrix (enter expiry dates)',
          table(['Name', 'Function', 'Start date', ...short], blankRows(3 + short.length, 12)),
        ),
        sec('plan', 'Training plan',
          table(['Name', 'Training', 'Reason (new / expiry / gap)', 'Planned date', 'Provider', 'Completed on', 'Effectiveness checked'], blankRows(7, 8)),
        ),
      );
    },
  },

  /* F-10 ------------------------------------------------------------- */
  {
    id: 'F-10',
    title: 'Induction Checklist',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Topics to cover with new employees, temporary workers, subcontractors and visitors before they start.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.3'],
      iso14001: ['14001-7.3'],
      iso45001: ['45001-7.3'],
      vca: ['vca-3.4', 'vca-1.1'],
    },
    build: (pr) => {
      const s = sheScope(pr);
      const row = (topic: string, emp: boolean, temp: boolean, subc: boolean, vis: boolean) =>
        [topic, emp ? '●' : '', temp ? '●' : '', subc ? '●' : '', vis ? '●' : '', ''];
      const rows: (string[] | false)[] = [
        row(`Introduction to ${company(pr)}: organization, supervisor, contact persons`, true, true, true, true),
        row('QHSE policy and objectives', true, true, true, false),
        s && row('Alcohol, drugs & medication policy', true, true, true, true),
        s && row('Golden rules and stop-work authority', true, true, true, true),
        row('Site / office rules: access, working hours, smoking, phones, parking', true, true, true, true),
        s && row('Main hazards of the work / project and control measures (RI&E / TRA)', true, true, true, false),
        s && row('Last Minute Risk Analysis (LMRA): how and when', true, true, true, false),
        s && row('Reporting incidents, near misses and unsafe situations', true, true, true, true),
        row(`Emergency procedures: alarm, escape routes, assembly point, ${isNL(pr) ? 'BHV officers' : 'first aiders'}, emergency number ${isUK(pr) ? '999 / 112' : '112'}`, true, true, true, true),
        s && row('Required PPE: issue, correct use, inspection', true, true, true, true),
        s && row('Equipment: instruction, inspection labels, own tools allowed?', true, true, true, false),
        (has(pr, 'substances') || has(pr, 'dust')) && row('Hazardous substances and dust: safety data sheets, workplace instruction cards', true, true, true, false),
        envScope(pr) && row('Environment: waste separation, refuelling, spill kit', true, true, true, false),
        s && row('Welfare facilities: canteen, toilets, washing, first aid kit', true, true, true, true),
        s && row('Toolbox meetings and consultation: how to raise concerns', true, true, true, false),
        pr.targets.iso9001 && row('Quality: drawings, specifications, ITPs, reporting nonconformities', true, true, true, false),
        row('Personal data, confidentiality and use of company resources', true, true, false, false),
        row('Check: ID, right to work, qualifications (B-VCA / VOL-VCA / specialist)', true, true, true, false),
        s && row(`Occupational health service (${pr.ohsProvider || 'provider'}), absence reporting, medical examinations`, true, false, false, false),
        row('Escort required at all times / restricted areas', false, false, false, true),
      ];
      return sections(
        sec('use', 'How to use this checklist',
          p(`The ${sup(pr)} or the ${qhse(pr)} goes through every topic that applies (●) with the newcomer before they start work. Both sign at the end. The completed checklist is kept in the personnel file, or in the project file for subcontractors and visitors.`),
          note('Inductions are a VCA requirement and an ISO awareness requirement. Auditors check that the date of the induction is on or before the first working day.'),
        ),
        sec('details', 'Details',
          fields(['Name'], ['Category', 'Employee / Temporary worker / Subcontractor / Visitor'], ['Company (if not own staff)'], ['Function'], ['Project / location'], ['First working day'], ['Induction given by']),
        ),
        sec('topics', 'Topics',
          table(['Topic', 'Employee', 'Temp. worker', 'Subcontractor', 'Visitor', 'Covered ✓'], rows),
        ),
        sec('qualifications', 'Qualifications checked',
          table(['Document', 'Number', 'Valid until', 'Copy filed ✓'], [
            ['Identity document / right to work', '', '', ''],
            ...opt(vca(pr), ['B-VCA / VOL-VCA diploma', '', '', '']),
            ['Specialist certificates', '', '', ''],
            ...opt(pr.usesTempWorkers, ['Agency VCU certificate (temporary workers)', '', '', '']),
          ]),
        ),
        sec('signature', 'Signatures',
          p('By signing, the newcomer confirms that they have received and understood the information above and will follow the rules.'),
          sign('Newcomer', 'Induction given by'),
        ),
      );
    },
  },

  /* F-11 ------------------------------------------------------------- */
  {
    id: 'F-11',
    title: 'Toolbox Meeting Record & Annual Programme',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Twelve-month programme of toolbox topics tailored to our hazards, plus the attendance record for each meeting.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    appliesTo: (pr) => sheScope(pr) || pr.targets.iso14001,
    refs: {
      iso14001: ['14001-7.3', '14001-7.4'],
      iso45001: ['45001-5.4', '45001-7.3', '45001-7.4'],
      vca: ['vca-4.1', 'vca-1.5'],
    },
    build: (pr) => {
      const topics = toolboxTopics(pr);
      return sections(
        sec('use', 'How to use this form',
          p(`Each team holds a toolbox meeting of 15–30 minutes, at least 10 times a year. The ${sup(pr)} leads the meeting and uses the programme below, but switches topic when a recent incident, inspection finding or new project risk calls for it. Every attendee signs. Questions and remarks are recorded and answered within 2 weeks.`),
          vca(pr) && note('VCA requires at least 10 toolbox meetings per year for each operational employee, with registered attendance. Make sure employees who missed a meeting catch up, and that subcontractor staff on your sites join in.'),
        ),
        sec('programme', 'Annual programme',
          fields(['Year', fill('year')], ['Prepared by', qhse(pr)]),
          table(['Month', 'Topic', 'Presenter', 'Held on'], MONTHS.map((m, i) => [m, topics[i] ?? '', '', ''])),
          topics.length > 12 && p(`Reserve topics: ${topics.slice(12).join('; ')}.`),
        ),
        sec('record', 'Meeting record',
          fields(['Date & time'], ['Project / location'], ['Topic'], ['Presenter'], ['Duration (minutes)'], ['Recent incidents / inspection findings discussed']),
          h('Key points discussed'),
          table(['No.', 'Key point'], blankRows(2, 4)),
          h('Questions, remarks & follow-up'),
          table(['Question / remark', 'Raised by', 'Action', 'Owner', 'Answered on'], blankRows(5, 4)),
        ),
        sec('attendance', 'Attendance',
          table(['Name', 'Company', 'Function', 'Signature'], blankRows(4, 15)),
          sign('Presenter'),
        ),
      );
    },
  },

  /* F-17 ------------------------------------------------------------- */
  {
    id: 'F-17',
    title: 'Equipment & Inspection Register',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'All tools, plant and safety equipment with inspection intervals, last and next inspection dates.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.1'],
      iso45001: ['45001-7.1', '45001-8.1.2'],
      vca: ['vca-10.2', 'vca-10.1'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this register',
        p(`Every item of equipment that needs periodic inspection gets a unique ID number and is recorded here. The person responsible plans the inspections and makes sure that every inspected item carries a label showing the next inspection date. Equipment that is overdue or has been rejected is taken out of use at once. Hired equipment is checked on arrival for a valid inspection certificate. Procedure: PR-10 Equipment, Tools, Plant & Calibration.`),
        note('Tip: use a colour-coded label that changes each period (e.g. per quarter or per year). Anyone can then see at a glance whether a tool or ladder has been inspected.'),
      ),
      sec('intervals', 'Inspection intervals',
        table(['Category', 'Examples', 'Type of inspection', 'Interval', 'Inspected by'], equipmentCategories(pr)),
        note('These intervals are typical minimums. Where they are stricter, always follow the manufacturer\'s instructions, the national regulations and the client\'s requirements.'),
      ),
      sec('register', 'Register',
        table(['ID no.', 'Description', 'Make / type / serial', 'Category', 'Location / user', 'Last inspection', 'Result', 'Next due', 'Certificate / label', 'Inspected by'], blankRows(10, 15)),
      ),
      sec('defects', 'Defects & withdrawals',
        table(['Date', 'ID no.', 'Defect', 'Action (repair / scrap)', 'Returned to use on', 'By'], blankRows(6, 5)),
      ),
    ),
  },

  /* F-18 ------------------------------------------------------------- */
  {
    id: 'F-18',
    title: 'PPE Matrix & Issue Record',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Which personal protective equipment is required for which task, and a signed record of PPE issued.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    appliesTo: (pr) => sheScope(pr),
    refs: {
      iso45001: ['45001-8.1.2', '45001-7.1'],
      vca: ['vca-10.3', 'vca-3.5'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this form',
        p(`PPE is the last line of defence. Apply elimination, substitution, engineering and organizational measures first. ${company(pr)} provides the required PPE free of charge, and records each issue with the employee's signature confirming that instruction was given. Employees inspect their PPE before use and hand in damaged items for replacement. Procedure: PR-11 Personal Protective Equipment.`),
      ),
      sec('matrix', 'PPE matrix',
        p('● = mandatory   ○ = when the risk assessment / TRA requires it'),
        table(['Task / area', 'Helmet', 'Safety footwear', 'High-vis', 'Gloves', 'Eye / face', 'Hearing', 'Respiratory', 'Harness', 'Other / remarks'], ppeMatrix(pr)),
        note('Buy only CE-marked PPE (Regulation (EU) 2016/425, or UKCA/CE in the UK) in the correct size. Respiratory protection with a tight-fitting facepiece needs a fit test.'),
      ),
      sec('issue', 'PPE issue record',
        fields(['Employee name'], ['Function'], ['Sizes (clothing / shoes / gloves)']),
        table(['Date', 'PPE item', 'Type / size', 'Qty', 'Instruction given ✓', 'Issued by', 'Signature employee'], blankRows(7, 12)),
      ),
    ),
  },

  /* F-19 ------------------------------------------------------------- */
  {
    id: 'F-19',
    title: 'Approved Supplier & Subcontractor List',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Approved suppliers, subcontractors, hire companies and agencies, with certificates, evaluation scores and status.',
    owner: (pr) => pm(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-8.4'],
      iso14001: ['14001-8.1'],
      iso45001: ['45001-8.1.4'],
      vca: ['vca-11.1', 'vca-10.1'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this list',
        p(`Purchase only from parties on this list. A new supplier or subcontractor is added after pre-qualification (F-20)${pr.usesSubcontractors ? '' : ' or, for regular suppliers, after a check of their certificates'}. Each party is re-evaluated after every project or at least once a year, and the status is updated. A party with the status "Blocked" may not be used. Procedure: PR-15 Purchasing, Supplier & Subcontractor Management.`),
        table(['Status', 'Meaning'], [
          ['Approved', 'Meets all criteria; evaluation score ≥ 3.5'],
          ['Conditional', 'Minor shortcomings; use with extra supervision and agreed improvement actions; score 2.5–3.4'],
          ['Blocked', 'Serious shortcomings (e.g. SHE violations, insolvency, expired mandatory certificate); score < 2.5'],
        ]),
      ),
      sec('list', 'List',
        fields(['Last updated on'], ['Updated by']),
        table(['Name', 'Category', 'Scope / products', vca(pr) ? 'VCA / VCU cert. & expiry' : 'Certificates & expiry', 'ISO certificates', 'Insurance valid until', 'Approved on', 'Last evaluation (date / score)', 'Status'], blankRows(9, 15)),
        p(`Categories: subcontractor, supplier of materials, equipment hire, ${pr.usesTempWorkers ? 'temporary employment agency, ' : ''}service provider (waste, inspection, training, occupational health).`),
      ),
    ),
  },

  /* F-20 ------------------------------------------------------------- */
  {
    id: 'F-20',
    title: 'Subcontractor Pre-qualification & Evaluation',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Checks before engaging a subcontractor or agency, and the SHE/quality evaluation after the work.',
    owner: (pr) => pm(pr),
    mandatory: true,
    appliesTo: (pr) => pr.usesSubcontractors || pr.usesTempWorkers,
    refs: {
      iso9001: ['9001-8.4'],
      iso14001: ['14001-8.1'],
      iso45001: ['45001-8.1.4'],
      vca: ['vca-11.1', 'vca-11.2'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this form',
        p(`Part A is completed before a new subcontractor${pr.usesTempWorkers ? ' or temporary employment agency' : ''} is engaged, and is renewed every year. Part B is completed by the ${pm(pr)} or the ${sup(pr)} at the end of every project, or every 6 months on long projects. The result goes into the approved list (F-19).`),
        vca(pr) && note('VCA holds you responsible for the safety performance of your supply chain. A subcontractor working on your sites should normally hold VCA* (or VCA** if they subcontract in turn), and temporary workers must come from a VCU-certified agency. Any exception must be justified, and you must then supervise their SHE performance yourself.'),
      ),
      sec('a-details', 'Part A – Company details',
        fields(['Company name'], ['Address'], ['Chamber of commerce / registration no.'], ['Contact person & phone'], ['Scope of work'], ['Number of employees']),
      ),
      sec('a-check', 'Part A – Pre-qualification checklist',
        check([
          vca(pr) && 'Valid VCA* / VCA** / VCA Petrochemie certificate (subcontractor) – copy and expiry date',
          pr.usesTempWorkers && 'Valid VCU certificate (temporary employment agency)',
          'ISO 9001 / 14001 / 45001 certificates (if any)',
          'Public and employer\'s liability insurance – policy and cover',
          'Registration in trade register; no insolvency proceedings',
          isNL(pr) && 'Declaration of payment behaviour (verklaring betalingsgedrag) and G-account for chain liability',
          'Staff qualifications: B-VCA / VOL-VCA / specialist certificates for the scope',
          'Right to work of staff; A1 certificates and posting notification for foreign workers',
          'Company risk assessment (RI&E) and task risk analyses for the scope',
          'Inspection certificates of equipment they bring (lifting gear, scaffolds, plant)',
          'Incident statistics for the last 3 years (number of LTIs, LTI frequency)',
          envScope(pr) && 'Environmental arrangements: waste disposal, hazardous substances, permits',
          'References from comparable projects',
        ]),
        fields(['Decision', 'Approved / Conditional / Rejected'], ['Conditions'], ['Assessed by & date']),
      ),
      sec('b-eval', 'Part B – Evaluation after the work',
        fields(['Project'], ['Period'], ['Evaluated by']),
        table(['Criterion', 'Score 1–5', 'Remarks'], [
          ['Safety: compliance with site rules, LMRA, PPE, housekeeping', '', ''],
          ['Incidents / near misses caused or reported', '', ''],
          ['Quality of the work (right first time, snags)', '', ''],
          ['Keeping to the schedule', '', ''],
          ['Communication and cooperation', '', ''],
          ...opt(envScope(pr), ['Environment: waste separation, cleanliness, spills', '', '']),
          ['Documentation (certificates, timesheets, as-builts)', '', ''],
          ['Average score', '', ''],
        ]),
        p('Scoring: 1 = unacceptable, 2 = poor, 3 = sufficient, 4 = good, 5 = excellent. An average below 2.5, or any serious SHE violation, leads to the status "Blocked".'),
        fields(['New status on F-19', 'Approved / Conditional / Blocked'], ['Feedback discussed with subcontractor on']),
        sign(pm(pr)),
      ),
    ),
  },

  /* F-26 ------------------------------------------------------------- */
  {
    id: 'F-26',
    title: 'Inspection & Test Plan (ITP)',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Project inspection and test points with acceptance criteria, hold/witness points and sign-off.',
    owner: (pr) => pm(pr),
    mandatory: true,
    appliesTo: (pr) => pr.targets.iso9001,
    refs: { iso9001: ['9001-8.6', '9001-8.5', '9001-8.1'] },
    build: (pr) => sections(
      sec('use', 'How to use this plan',
        p(`The ${pm(pr)} prepares an ITP for each project, or for each work package on larger projects, based on the contract specifications. The activities below are examples drawn from our activities: delete those that do not apply and add the project-specific ones. Work may not continue past a hold point (H) until it has been signed off. Procedure: PR-16 Inspection, Testing & Release.`),
        table(['Code', 'Meaning'], [
          ['H', 'Hold point – work stops until inspection is passed and signed off (by client if agreed)'],
          ['W', 'Witness point – client/engineer is notified and may attend'],
          ['R', 'Review – documents or records are reviewed'],
          ['S', 'Self-inspection by the person carrying out the work'],
        ]),
      ),
      sec('header', 'Project details',
        fields(['Project'], ['Client'], ['Work package'], ['ITP no. / revision'], ['Prepared by', pm(pr)], ['Approved by client (if required)']),
      ),
      sec('itp', 'Inspection & test points',
        table(['No.', 'Activity', 'Inspection / test', 'Acceptance criteria / reference', 'Frequency', 'Type', 'Record / evidence', 'Signed (name/date)', 'Result OK / NCR no.'], itpActivities(pr)),
      ),
      sec('release', 'Release',
        p('All inspection points have been completed and nonconformities have been closed or accepted by concession. The work is released for handover.'),
        sign(pm(pr), 'Client representative'),
      ),
    ),
  },

  /* F-27 ------------------------------------------------------------- */
  {
    id: 'F-27',
    title: 'Nonconformance & Corrective Action Report',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Records a nonconformity, the immediate correction, root cause, corrective action and effectiveness check.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-8.7', '9001-10.2'],
      iso14001: ['14001-10.2'],
      iso45001: ['45001-10.2'],
      vca: ['vca-12.2'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this form',
        p(`Anyone can raise a nonconformance report (NCR). The ${qhse(pr)} gives it a number, enters it in the NCR log and makes sure it is followed up. Procedures: PR-17 Control of Nonconforming Work and PR-30 Nonconformity, Corrective Action & Improvement.`),
      ),
      sec('id', '1. Identification',
        fields(['NCR no.'], ['Date'], ['Project / department'], ['Raised by'], ['Source', 'Site inspection / ITP / internal audit / external audit / client complaint / supplier / incident / other'], ['Category', 'Quality / Safety / Environment / System']),
      ),
      sec('desc', '2. Description of the nonconformity',
        p('What is wrong, compared with which requirement (drawing, specification, procedure, legislation)? Where, and how many items?'),
        table(['Description'], blankRows(1, 3)),
      ),
      sec('correction', '3. Immediate action (correction / containment)',
        fields(['Disposition', 'Rework / Repair / Accept by concession (client approval) / Reject – replace / Other'], ['Action taken'], ['By & date'], ['Client informed?', 'Yes / No / N/A']),
      ),
      sec('cause', '4. Root cause analysis (5 × why)',
        p('Needed for every recurring, systemic or significant nonconformity. Ask "why?" until you reach a cause in the system: method, training, planning, supervision, materials or equipment.'),
        table(['Why?', 'Answer'], [['1', ''], ['2', ''], ['3', ''], ['4', ''], ['5', '']]),
        fields(['Root cause'], ['Could this occur elsewhere?', 'Yes / No – where?']),
      ),
      sec('ca', '5. Corrective action',
        table(['Action', 'Owner', 'Due date', 'Completed on'], blankRows(4, 3)),
        fields(['Risk assessment / documents to update?', 'Yes / No – which?']),
      ),
      sec('verify', '6. Effectiveness verification & closure',
        fields(['How verified (e.g. follow-up inspection, audit, no recurrence in 3 months)'], ['Effective?', 'Yes / No (if no: new action)'], ['Closed by & date']),
        sign(qhse(pr)),
      ),
      sec('log', 'NCR log',
        table(['NCR no.', 'Date', 'Project', 'Short description', 'Category', 'Owner', 'Due', 'Closed on', 'Effective?'], blankRows(9, 10)),
      ),
    ),
  },

  /* F-28 ------------------------------------------------------------- */
  {
    id: 'F-28',
    title: 'Internal Audit Programme & Report',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Annual audit programme covering all clauses and VCA themes, plus an audit report template.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-9.2'],
      iso14001: ['14001-9.2'],
      iso45001: ['45001-9.2'],
      vca: ['vca-1.7'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this form',
        p('Every requirement of the standards that apply to us, and every theme of the VCA checklist, is audited at least once a year. Processes that carry higher risk, or that gave problems in the past, are audited more often. Auditors may not audit their own work. Procedure: PR-28 Internal Audit.'),
        vca(pr) && note('VCA 2026/6.1 sets higher expectations for internal audits. The auditor will check that the full checklist was covered, that findings were recorded and that every action was followed up.'),
      ),
      sec('programme', 'Annual audit programme',
        fields(['Year', fill('year')], ['Approved by', director(pr)]),
        table(['Process / area', 'Requirements covered', 'Q1', 'Q2', 'Q3', 'Q4', 'Auditor'], auditProgramme(pr)),
      ),
      sec('report-header', 'Audit report',
        fields(['Audit no.'], ['Date(s)'], ['Process / area / project audited'], ['Audit criteria', 'Standards / VCA themes / procedures'], ['Auditor(s)'], ['Auditee(s)'], ['Documents / records reviewed']),
      ),
      sec('findings', 'Findings',
        table(['No.', 'Requirement / clause', 'Finding & objective evidence', 'Classification', 'Action owner', 'Due date', 'NCR no.'], blankRows(7, 8)),
        p('Classification: Major NC (requirement not met, or system failure), Minor NC (isolated lapse), Observation (risk of a future NC), OFI (opportunity for improvement), Positive (good practice).'),
      ),
      sec('conclusion', 'Conclusion',
        fields(['Positive findings'], ['Overall conclusion on effectiveness'], ['Follow-up audit needed?', 'Yes / No']),
        sign('Auditor', 'Auditee / process owner'),
      ),
    ),
  },

  /* F-29 ------------------------------------------------------------- */
  {
    id: 'F-29',
    title: 'Management Review Minutes',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Agenda and minutes that cover every required input and output of the management review.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-9.3', '9001-10.3'],
      iso14001: ['14001-9.3', '14001-10.3'],
      iso45001: ['45001-9.3', '45001-10.3'],
      vca: ['vca-1.7', 'vca-1.8'],
    },
    build: (pr) => {
      const q = pr.targets.iso9001;
      const e = envScope(pr);
      const s = sheScope(pr);
      const inputs: (string[] | false)[] = [
        ['1', 'Status of actions from the previous management review', '', ''],
        ['2', 'Changes in external and internal issues (including climate change and environmental conditions)', '', ''],
        ['3', 'Changes in the needs and expectations of interested parties, including compliance obligations', '', ''],
        e && ['4', 'Significant environmental aspects', '', ''],
        ['5', 'Risks and opportunities, and how effective the actions taken on them have been', '', ''],
        ['6', 'Extent to which objectives have been met (F-04)', '', ''],
        q && ['7', 'Client satisfaction and feedback, including complaints (F-30)', '', ''],
        q && ['8', 'Process performance and conformity of products and services (ITPs, snags, NCRs)', '', ''],
        ['9', 'Nonconformities and corrective actions (F-27 log)', '', ''],
        ['10', 'Monitoring and measurement results (KPIs, PR-27)', '', ''],
        ['11', 'Results of internal and external audits', '', ''],
        ['12', 'Results of the compliance evaluation for legal and other requirements (F-03)', '', ''],
        ['13', 'Performance of external providers (suppliers & subcontractors, F-19)', '', ''],
        s && ['14', 'Incidents and statistics: LTIs, LTI frequency, near misses, trends (F-16)', '', ''],
        s && ['15', 'Results of consultation and participation of workers (toolbox meetings, SHE meetings)', '', ''],
        s && ['16', 'Workplace inspections and management site visits: results and trends', '', ''],
        s && ['17', 'RI&E plan of action: status', '', ''],
        e && ['18', 'Relevant communications from interested parties (e.g. neighbour complaints)', '', ''],
        ['19', 'Adequacy of resources (people, equipment, budget, training)', '', ''],
        ['20', 'Opportunities for continual improvement', '', ''],
      ];
      const n = (rows: (string[] | false)[]) => (rows.filter(Boolean) as string[][]).map((r, i) => [String(i + 1), ...r.slice(1)]);
      return sections(
        sec('use', 'How to use these minutes',
          p(`The ${director(pr)} chairs the management review at least once a year, with the ${qhse(pr)} and the ${pm(pr)}s. The ${qhse(pr)} prepares the input data in advance. Every agenda item below must be discussed and recorded, because certification auditors check that each required input and output is present. Procedure: PR-29 Management Review.`),
        ),
        sec('header', 'Meeting details',
          fields(['Date'], ['Period reviewed'], ['Chair', director(pr)], ['Attendees'], ['Minutes by', qhse(pr)]),
        ),
        sec('inputs', 'Inputs (agenda)',
          table(['No.', 'Agenda item', 'Summary of data / findings', 'Conclusion'], n(inputs)),
        ),
        sec('outputs', 'Outputs (decisions)',
          table(['Topic', 'Decision / conclusion'], [
            ['Is the management system suitable, adequate and effective? (with justification)', ''],
            ['Is the policy still appropriate? Changes needed?', ''],
            ['Opportunities for improvement selected', ''],
            ['Changes needed to the management system (incl. processes, documents)', ''],
            ['Resource needs (people, equipment, training, budget)', ''],
            ['Actions where objectives were not achieved', ''],
            ['New / revised objectives for the coming period', ''],
            ['Opportunities to better integrate the management system with other business processes', ''],
            ['Implications for the strategic direction of the company', ''],
          ]),
        ),
        sec('actions', 'Action list',
          table(['No.', 'Action', 'Owner', 'Due date', 'Status'], blankRows(5, 8)),
        ),
        sec('approval', 'Approval', sign(director(pr), qhse(pr))),
      );
    },
  },

  /* F-30 ------------------------------------------------------------- */
  {
    id: 'F-30',
    title: 'Customer Feedback & Complaints Log',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Log of complaints, compliments and suggestions, plus a client satisfaction evaluation form.',
    owner: (pr) => pm(pr),
    appliesTo: (pr) => pr.targets.iso9001,
    refs: { iso9001: ['9001-9.1.2', '9001-10.2'] },
    build: (pr) => sections(
      sec('use', 'How to use this log',
        p(`Record every complaint, compliment and suggestion from clients, neighbours or other parties, whether it is written or verbal. Acknowledge a complaint within 2 working days and aim to resolve it within 4 weeks. Every justified complaint about our work leads to an NCR (F-27). Results are analysed in the management review. Procedure: PR-31 Customer Satisfaction & Complaints.`),
      ),
      sec('log', 'Log',
        table(['No.', 'Date', 'Client / party', 'Project', 'Type (complaint / compliment / suggestion)', 'Description', 'Received by', 'Action / response', 'NCR no.', 'Closed on'], blankRows(10, 12)),
      ),
      sec('survey', 'Client satisfaction evaluation (send at project completion)',
        fields(['Project'], ['Client / respondent'], ['Date']),
        table(['Question', 'Score 1–10', 'Comments'], [
          ['Quality of the finished work', '', ''],
          ['Keeping to the agreed schedule', '', ''],
          ['Keeping to the budget / clarity about extra work', '', ''],
          ['Safety and tidiness of the site', '', ''],
          ['Communication and responsiveness', '', ''],
          ['Handling of snags and complaints', '', ''],
          ['Expertise of our staff', '', ''],
          ['Would you hire us again / recommend us?', '', ''],
          ['Average', '', ''],
        ]),
        p(`Thank you for your feedback. Please return this form to ${company(pr)}.`),
      ),
    ),
  },

  /* F-31 ------------------------------------------------------------- */
  {
    id: 'F-31',
    title: 'Document Master List',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Current revision, status and owner of every controlled document in the management system.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.5'],
      iso14001: ['14001-7.5'],
      iso45001: ['45001-7.5'],
      vca: ['vca-1.2'],
    },
    build: () => sections(
      sec('list', 'Controlled documents',
        note('This list is generated automatically from the document library, showing the current revision, status and owner of each document. Procedure: PR-09 Control of Documented Information.'),
      ),
    ),
  },

  /* F-32 ------------------------------------------------------------- */
  {
    id: 'F-32',
    title: 'Tender & Contract Review Checklist',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Go/no-go decision and review of requirements before submitting a tender and before signing a contract.',
    owner: (pr) => pm(pr),
    mandatory: true,
    appliesTo: (pr) => pr.targets.iso9001,
    refs: { iso9001: ['9001-8.2'] },
    build: (pr) => sections(
      sec('use', 'How to use this checklist',
        p(`Complete part A before deciding to tender, part B before submitting the tender and part C before signing the contract or accepting an order. Repeat part C for significant changes to the contract or scope (variations). Anything marked "No" must be resolved or accepted as a priced risk. Procedure: PR-12 Tendering & Contract Review.`),
      ),
      sec('details', 'Tender details',
        fields(['Project / tender name'], ['Client'], ['Tender deadline'], ['Estimated value'], ['Responsible', pm(pr)]),
      ),
      sec('a', 'A – Go / no-go',
        check([
          'Work fits our scope, competence and certifications',
          'Capacity (people, equipment, supervision) is available in the period',
          'Client is known / creditworthy',
          'Selection criteria can be met (references, certificates, turnover)',
          'Risk profile is acceptable (contract form, penalties, guarantees)',
          'Strategic fit / margin expectation is acceptable',
        ]),
        fields(['Decision', 'Go / No-go'], ['Decided by & date']),
      ),
      sec('b', 'B – Tender review',
        check([
          'Scope and tender documents are complete and understood (drawings, specifications, bill of quantities)',
          'Questions to the client submitted / answers (Q&A notes) processed',
          `Contract conditions identified (${isNL(pr) ? 'e.g. UAV 2012 / UAV-GC 2005' : isUK(pr) ? 'e.g. JCT / NEC' : 'standard conditions'}) and deviations assessed`,
          'Schedule and duration feasible; weather and seasonal risks considered',
          'Statutory requirements identified (permits, building regulations' + (isNL(pr) ? ', Wkb' : isUK(pr) ? ', CDM 2015' : '') + ')',
          sheScope(pr) && `SHE requirements identified (${isNL(pr) ? 'V&G-plan, ' : ''}client VCA/SHE rules, high-risk work)`,
          envScope(pr) && 'Environmental and sustainability requirements identified (waste, CO2, circularity, nature)',
          pr.doesDesign && 'Design responsibilities, design risk and professional indemnity insurance covered',
          pr.usesSubcontractors && 'Subcontractor and supplier quotes obtained from approved parties (F-19)',
          'Risks and opportunities identified and priced (risk register for the project)',
          'Calculation checked by a second person (four-eyes principle)',
          'Tender approved for submission by authorised person',
        ]),
      ),
      sec('c', 'C – Contract / order review',
        check([
          'Contract matches the tender, or the differences are resolved and agreed in writing',
          'Price, payment terms, retention and guarantees are acceptable',
          'Penalties / liquidated damages and liability caps are acceptable',
          'Insurance (contractor\'s all risk, liability) is in place as required',
          'Quality requirements (ITPs, certificates, handover documents) are clear',
          'Process for changes / extra work is agreed',
          'Contract signed by an authorised person',
        ]),
        fields(['Reviewed by & date'], ['Remarks']),
        sign(pm(pr), director(pr)),
      ),
    ),
  },

  /* F-33 ------------------------------------------------------------- */
  {
    id: 'F-33',
    title: 'Change Request (Management of Change) Form',
    type: 'form',
    category: 'Forms & Registers',
    summary: 'Assess, approve and review planned changes to organization, methods, equipment or the management system.',
    owner: (pr) => qhse(pr),
    refs: {
      iso9001: ['9001-6.3'],
      iso14001: ['14001-6.3'],
      iso45001: ['45001-8.1.3'],
    },
    build: (pr) => sections(
      sec('use', 'How to use this form',
        p(`Use this form for any planned change that may affect quality, health & safety or the environment. Examples: new work methods or materials, new types of equipment, a reorganization, new activities, changes in legislation, or significant temporary changes. Complete the impact assessment before the change is made. Changes to project designs follow the project change procedure instead. Procedure: PR-06 Management of Change.`),
      ),
      sec('details', '1. Description of the change',
        fields(['Change no.'], ['Requested by & date'], ['Type', 'Organization / Process or method / Equipment / Material or substance / Legislation / Management system / Temporary'], ['Description of the change'], ['Reason / expected benefit'], ['Planned implementation date']),
      ),
      sec('impact', '2. Impact assessment',
        table(['Area', 'Impact? (Y/N)', 'Description & measures needed'], [
          ['Quality of products / services', '', ''],
          ['Health & safety (new hazards; RI&E / TRA update needed?)', '', ''],
          ['Environment (aspects, waste, emissions)', '', ''],
          ['Legal and other requirements / permits', '', ''],
          ['Competence & training', '', ''],
          ['Documents & procedures to revise', '', ''],
          ['Resources & budget', '', ''],
          ['Clients, subcontractors & other interested parties', '', ''],
          ['Integrity of the management system', '', ''],
        ]),
        p('Workers who are affected by the change are consulted before it is implemented. Record who was consulted:'),
        fields(['Consulted (names / meeting)']),
      ),
      sec('actions', '3. Actions',
        table(['Action', 'Owner', 'Due date', 'Done'], blankRows(4, 5)),
      ),
      sec('approval', '4. Approval',
        fields(['Decision', 'Approved / Rejected / Approved with conditions'], ['Conditions']),
        sign(director(pr), qhse(pr)),
      ),
      sec('review', '5. Post-implementation review',
        fields(['Review date'], ['Did the change achieve its purpose without unintended effects?'], ['Further actions']),
      ),
    ),
  },

  /* F-34 ------------------------------------------------------------- */
  {
    id: 'F-34',
    title: 'Calibration Register',
    type: 'register',
    category: 'Forms & Registers',
    summary: 'Measuring and test equipment with calibration or verification intervals, results and status.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    appliesTo: (pr) => pr.targets.iso9001,
    refs: { iso9001: ['9001-7.1.5'] },
    build: (pr) => sections(
      sec('use', 'How to use this register',
        p(`All equipment used to verify that our work meets requirements (setting out, levels, tests) is registered, marked with an ID and calibration status, and calibrated or verified at the interval shown. Calibration is traceable to national or international standards, for example through an accredited laboratory. Procedure: PR-10 Equipment, Tools, Plant & Calibration.`),
        note(`If an instrument is found to be out of tolerance, label it "Do not use" and assess whether earlier measurements made with it are still valid. Raise an NCR (F-27) if work may be affected. ${company(pr)} records this assessment in the last column.`),
      ),
      sec('register', 'Register',
        table(['ID', 'Instrument', 'Make / serial no.', 'Required accuracy', 'Method (calibration / verification)', 'Interval', 'Last calibrated', 'Next due', 'Certificate no. / result', 'Out-of-tolerance assessment'], [
          ...calibrationItems(pr),
          ...blankRows(10, 4),
        ]),
      ),
    ),
  },
];
