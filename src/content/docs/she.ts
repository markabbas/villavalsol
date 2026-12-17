import type { Block, DocTemplate, Profile } from '../../types';
import {
  company, director, does, emergencyNumber, emergencyTeamTerm, envScope, fill, h, has, inspectorate,
  isBE, isDE, isNL, isUK, note, ohsProvider, ol, p, pm, qhse, recordsSection,
  relatedSection, riskAssessmentTerm, sec, sections, small, sup, table, ul, vca,
} from '../helpers';

/* ------------------------------------------------------------------ */
/* Shared hazard knowledge (also used by sheforms.ts)                   */
/* ------------------------------------------------------------------ */

export interface HazardInfo {
  hazard: string;
  harm: string;
  controls: string;
  permit?: string;
}

export const HAZARD_INFO: Record<string, HazardInfo> = {
  height: {
    hazard: 'Work at height: falls from edges, roofs, scaffolds, ladders and MEWPs; falling objects',
    harm: 'Serious or fatal injury to workers and people below',
    controls: 'Collective edge protection first; inspected and tagged scaffolds; MEWPs operated by trained operators; ladders only for short, light work; harness with rescue plan as last resort; toe boards and exclusion zones below',
    permit: 'Work at height permit where collective protection is not possible',
  },
  excavation: {
    hazard: 'Excavations: trench collapse, striking underground cables and pipes, falls into excavations',
    harm: 'Burial, electrocution, gas explosion, fatal injury',
    controls: `Utility drawings and on-site cable locating before digging; hand-dug trial holes near services; shoring, trench boxes or battering; edge protection and safe access; daily inspection of excavations`,
    permit: 'Excavation / permit to dig',
  },
  lifting: {
    hazard: 'Lifting operations: falling loads, crane or telehandler overturning, contact with overhead lines',
    harm: 'Crushing, fatal injury, property damage',
    controls: 'Lift plan by a competent person; certified equipment and operator; inspected lifting accessories; exclusion zone; trained signaller; wind speed limits',
    permit: 'Lift plan / lifting permit for complex lifts',
  },
  hotwork: {
    hazard: 'Hot work (welding, cutting, grinding, torch-on roofing): fire, burns, fumes',
    harm: 'Fire, burns, respiratory damage',
    controls: 'Hot work permit; remove or cover combustibles; extinguisher within reach; fire watch during and at least 60 minutes after the work; fume extraction',
    permit: 'Hot work permit',
  },
  confined: {
    hazard: 'Confined spaces: oxygen deficiency, toxic or flammable atmosphere, engulfment',
    harm: 'Asphyxiation, poisoning, explosion, fatal injury (often including rescuers)',
    controls: 'Avoid entry where possible; entry permit; continuous gas measurement; forced ventilation; attendant outside; rescue plan and equipment tested before entry',
    permit: 'Confined space entry permit',
  },
  electrical: {
    hazard: 'Electrical work: contact with live parts, arc flash, damaged tools and cables',
    harm: 'Electric shock, burns, fatal injury',
    controls: 'Work dead wherever possible: isolate, lock out, tag out and test before touch; only qualified and authorised persons; RCD protection; periodically inspected portable tools',
    permit: 'Electrical isolation / work permit',
  },
  substances: {
    hazard: 'Hazardous substances (cement, solvents, resins, foams, fuels, paints)',
    harm: 'Skin disease, respiratory illness, poisoning, long-term health effects',
    controls: 'Safety data sheets at the point of use; substitution with less hazardous products; ventilation; correct gloves and eye protection; hygiene facilities',
  },
  dust: {
    hazard: 'Respirable crystalline silica (quartz) and wood dust from cutting, drilling, grinding and sanding',
    harm: 'Silicosis, COPD, lung cancer',
    controls: 'Wet cutting or on-tool extraction (H/M class vacuum); no dry sweeping; FFP3 / P3 respiratory protection with fit test; limiting exposure time',
  },
  asbestos: {
    hazard: 'Asbestos-containing materials in existing buildings (pre-1994)',
    harm: 'Mesothelioma, asbestosis, lung cancer',
    controls: 'Asbestos survey before demolition or renovation; removal only by certified/licensed specialists; stop work immediately and report suspect material',
  },
  noise: {
    hazard: 'Noise and vibration from breakers, saws, compactors and power tools',
    harm: 'Noise-induced hearing loss, hand-arm vibration syndrome, back complaints',
    controls: 'Low-noise and low-vibration equipment; job rotation; exposure assessment; hearing protection above action values; maintenance of tools',
  },
  plant: {
    hazard: 'Mobile plant and site traffic (excavators, dumpers, trucks, public road traffic)',
    harm: 'Being struck or crushed, fatal injury',
    controls: 'Traffic management plan; segregation of pedestrians and vehicles; trained and authorised operators; reversing aids; signaller; seat belts; high-visibility clothing',
  },
  manual: {
    hazard: 'Manual handling and physical load (heavy blocks, kneeling, overhead work)',
    harm: 'Back injuries and musculoskeletal disorders',
    controls: 'Mechanical lifting aids; lighter units; team lifting; task rotation; working at a good height; instruction on lifting technique',
  },
  demolition: {
    hazard: 'Demolition and structural instability: uncontrolled collapse, falling debris',
    harm: 'Crushing, fatal injury, damage to neighbouring property',
    controls: 'Structural survey and demolition plan; temporary supports; defined sequence; exclusion zones; remote/mechanical demolition where possible',
  },
  water: {
    hazard: 'Work near or over water',
    harm: 'Drowning, hypothermia',
    controls: 'Edge protection; life jackets; rescue equipment (ring buoy, boat) ready; never work alone',
  },
};

/** General hazards present for virtually every construction company. */
export const GENERAL_HAZARDS: HazardInfo[] = [
  {
    hazard: 'Slips, trips and falls on the same level; poor housekeeping',
    harm: 'Sprains, fractures, cuts',
    controls: 'Daily housekeeping; clear walkways; cable management; adequate lighting',
  },
  {
    hazard: 'Hand and power tools (cuts, entanglement, flying particles)',
    harm: 'Cuts, eye injuries, amputations',
    controls: 'Inspected tools with guards; instruction; safety glasses and cut-resistant gloves',
  },
  {
    hazard: 'Driving to and from sites and transporting materials',
    harm: 'Road traffic accidents',
    controls: 'Vehicle maintenance; load securing; no phone use while driving; realistic planning; fatigue management',
  },
  {
    hazard: 'Weather: heat, cold, UV radiation, wind, lightning',
    harm: 'Heat stress, hypothermia, skin cancer, falls due to wind',
    controls: 'Heat and cold protocol; water and shade; UV protection; work stops at wind or thunderstorm limits',
  },
  {
    hazard: 'Psychosocial load: work pressure, aggression, harassment, working alone',
    harm: 'Stress, burnout, absenteeism',
    controls: 'Realistic planning; confidential counsellor; aggression protocol; open dialogue with supervisors; lone-working arrangements',
  },
  {
    hazard: 'Office and display screen work',
    harm: 'Neck, shoulder and arm complaints (RSI), eye strain',
    controls: 'Ergonomic workstations; breaks; workstation checks',
  },
];

export const applicableHazards = (pr: Profile): HazardInfo[] =>
  pr.hazards.map((k) => HAZARD_INFO[k]).filter(Boolean);

/* ------------------------------------------------------------------ */
/* Local helpers                                                        */
/* ------------------------------------------------------------------ */

const purpose = (...b: Block[]) => sec('purpose', 'Purpose', ...b);
const scope = (...b: (Block | false)[]) => sec('scope', 'Scope', ...b);
const resp = (rows: (string[] | false)[]) =>
  sec('responsibilities', 'Responsibilities', table(['Role', 'Responsibilities'], rows, [28, 72]));
const ws = (pr: Profile) => (pr.usesSubcontractors || pr.usesTempWorkers
  ? 'own employees, temporary workers, subcontractors and visitors'
  : 'own employees and visitors');

/** Statutory incident reporting text by country. */
const statutoryReporting = (pr: Profile): Block[] => {
  if (isNL(pr)) return [
    p(`Under the Working Conditions Act (Arbowet, art. 9) an occupational accident that results in **death, hospital admission or (probable) permanent injury** must be reported **immediately** to the ${inspectorate(pr)} (by phone or the online form). The ${director(pr)}, or the ${qhse(pr)} on their behalf, makes the report. The accident location must be left undisturbed where possible until the inspectorate has decided whether it will investigate.`),
    p('Occupational diseases are reported by the company doctor of the occupational health service to the Netherlands Center for Occupational Diseases (NCvB).'),
  ];
  if (isBE(pr)) return [
    p(`A **serious occupational accident** must be investigated by the competent prevention adviser, and a detailed report must be sent to the ${inspectorate(pr)} within **10 calendar days**. Fatal or very serious accidents must be reported to the inspectorate immediately. All occupational accidents are also reported to the occupational accident insurer within the legal deadline.`),
  ];
  if (isUK(pr)) return [
    p('Under RIDDOR 2013: **deaths and specified injuries** are reported to the HSE without delay (by the quickest practicable means) and in writing within 10 days; **over-7-day incapacitation injuries** are reported within 15 days; dangerous occurrences and reportable occupational diseases are reported as well. Accidents involving more than 3 days of incapacitation are recorded in the accident book.'),
  ];
  if (isDE(pr)) return [
    p('Occupational accidents leading to more than 3 days of incapacity for work are reported to the BG BAU within 3 days (Unfallanzeige). Fatal and mass accidents are reported to the BG and the competent state authority immediately.'),
  ];
  return [p(`Report serious accidents to the ${inspectorate(pr)} within the legal deadline. ${fill('Insert national reporting criteria and deadlines')}`)];
};

/* ------------------------------------------------------------------ */
/* Documents                                                            */
/* ------------------------------------------------------------------ */

export const sheDocs: DocTemplate[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'PR-19',
    title: 'Hazard Identification & Risk Assessment (RI&E, TRA, LMRA)',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'How hazards are identified and risks assessed at company level (RI&E), per task (TRA) and at the workplace (LMRA), using the hierarchy of controls.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-6.1.2', '45001-8.1.2', '45001-5.4', '45001-6.1'],
      vca: ['vca-2.1', 'vca-2.2', 'vca-2.3'],
    },
    build: (pr) => {
      const ra = riskAssessmentTerm(pr);
      const hz = applicableHazards(pr);
      return sections(
        purpose(
          p(`This procedure describes how ${company(pr)} identifies hazards, assesses risks and decides on control measures before work starts. It works at three levels that support each other:`),
          table(['Level', 'Tool', 'When', 'Who'], [
            ['Company', ra, 'Covers all activities; reviewed at least once a year and after significant changes', `${qhse(pr)} with ${director(pr)}, ${sup(pr)}s and employees`],
            ['Task / project', 'Task Risk Analysis (TRA, form F-07)', 'Before high-risk, non-routine or new tasks; part of the project SHE plan', `${pm(pr)} / ${sup(pr)} with the crew`],
            ['Workplace', 'Last Minute Risk Analysis (LMRA, card F-08)', 'Every time before starting a task, and when the situation changes', 'Every worker'],
          ], [14, 30, 34, 22]),
        ),
        scope(
          p(`This procedure applies to all activities of ${company(pr)}: offices${pr.hasWorkshopOrYard ? ', the workshop/yard' : ''}, transport and all project sites. It covers routine and non-routine work, ${ws(pr)}, foreseeable emergencies, human factors, and changes to work, equipment or organization.`),
        ),
        sec('definitions', 'Definitions',
          table(['Term', 'Meaning'], [
            ['Hazard', 'Anything with the potential to cause injury or ill health (e.g. an unprotected edge, a running engine, silica dust).'],
            ['Risk', 'The combination of the likelihood that harm occurs and the severity of that harm.'],
            [ra, 'The documented, company-wide assessment of all SHE risks, with a plan of action.'],
            ['TRA', 'Task Risk Analysis: a step-by-step analysis of a specific task, its hazards and control measures, discussed with the people who carry it out.'],
            ['LMRA', 'Last Minute Risk Analysis: a short personal check at the workplace immediately before starting work ("stop – think – act").'],
            ['Hierarchy of controls', 'The order in which measures are chosen: eliminate → substitute → engineering controls → organizational measures → personal protective equipment.'],
          ], [25, 75]),
        ),
        resp([
          [director(pr), `Approves the ${ra} and plan of action; provides resources; ensures high and very high risks are not accepted without adequate controls.`],
          [qhse(pr), `Coordinates and maintains the ${ra}; facilitates TRAs; monitors the plan of action; keeps the risk scoring method; advises on control measures.`],
          [pm(pr), 'Ensures TRAs are prepared for high-risk tasks in each project and included in the project SHE plan; arranges resources for control measures.'],
          [sup(pr), 'Prepares TRAs with the crew; discusses them before work starts; checks that LMRAs are done; stops work when risks are not controlled.'],
          ['Employees', 'Take part in risk assessments; perform an LMRA before every task; stop and report unsafe situations; apply the agreed measures.'],
          (pr.usesSubcontractors || pr.usesTempWorkers) && ['Subcontractors / temporary workers', 'Provide TRAs for their own high-risk work when requested; follow our TRAs and perform LMRAs.'],
        ]),
        sec('method', 'Risk scoring method',
          p('Risks are scored with a 5 × 5 matrix: **Risk (R) = Likelihood (L) × Severity (S)**. Score the risk first without additional measures and then again with the planned measures (residual risk).'),
          table(['Score', 'Likelihood (L)', 'Severity (S)'], [
            ['1', 'Very unlikely – practically never happens', 'Minor: first aid only, no lost time'],
            ['2', 'Unlikely – could happen, but rarely', 'Medical treatment, no lost time'],
            ['3', 'Possible – has happened in the sector', 'Lost-time injury or reversible ill health'],
            ['4', 'Likely – happens regularly', 'Permanent injury or irreversible ill health'],
            ['5', 'Almost certain – expected to happen', 'One or more fatalities'],
          ], [10, 45, 45]),
          table(['Risk score', 'Class', 'Required action'], [
            ['1 – 4', 'Low', 'Acceptable with standard measures (site rules, PPE, LMRA). No further action needed.'],
            ['5 – 9', 'Medium', `Additional measures required; ${sup(pr)} confirms the measures are in place before work starts.`],
            ['10 – 16', 'High', `A written TRA is mandatory; ${pm(pr)} approves the measures; work starts only when the residual risk is Medium or lower.`],
            ['20 – 25', 'Very high', `Work must not start. Redesign the work method (eliminate or substitute). Escalate to the ${director(pr)}.`],
          ], [15, 15, 70]),
          note('Severity always counts for the realistic worst case. A Low likelihood does not justify skipping measures for a fatal-severity hazard: these always need a TRA.'),
        ),
        sec('procedure', 'Procedure',
          h(`1. Company-level ${ra}`),
          ol(
            `The ${qhse(pr)} lists all activities, locations and job roles (office${pr.hasWorkshopOrYard ? ', yard/workshop' : ''}, transport, each type of site work).`,
            `For each activity, hazards are identified together with employees and ${sup(pr)}s, using: walkthroughs and workplace inspections, incident and near-miss data, health surveillance results, safety data sheets, manufacturer instructions, legal requirements and sector knowledge.`,
            'Each hazard is scored using the matrix above and recorded in register F-06, including who may be harmed (own staff, temporary workers, subcontractors, public, visitors).',
            'Control measures are chosen following the hierarchy of controls. PPE is only accepted as the main measure when higher-level measures are not reasonably practicable.',
            `Additional measures are entered into the plan of action with an owner and deadline. They are included in the annual action plan (PR-04 / F-04) and monitored by the ${qhse(pr)}.`,
            `The ${director(pr)} approves the ${ra} and plan of action. The result is discussed with employees${vca(pr) ? ' (e.g. in a toolbox meeting)' : ''}.`,
          ),
          isNL(pr) && note(`Netherlands: under the Arbowet (art. 5) the RI&E must be reviewed (getoetst) by a certified expert or the occupational health service. Employers with no more than 25 employees who use a recognised sector RI&E tool can be exempted from this review. Check whether this applies to ${company(pr)}${small(pr) ? ' (you currently indicate fewer than 25 employees)' : ''}. The RI&E must also cover psychosocial load and be available to all employees.`),
          h('2. Task Risk Analysis (TRA)'),
          p('A written TRA (form F-07) is required before the work starts in the following situations:'),
          ul(
            'Tasks with a risk score of 10 or more (High) in the company risk assessment.',
            'Non-routine or first-time tasks, new methods or new equipment.',
            'Work requiring a permit (see PR-18 High-Risk Work & Permit-to-Work).',
            'When the client, main contractor or project SHE plan requires it.',
            ...hz.filter((x) => x.permit).map((x) => `${x.hazard.split(':')[0]}.`),
          ),
          ol(
            `The ${sup(pr)} (or ${pm(pr)} for complex work) prepares the TRA together with at least one worker who will carry out the task.`,
            'The task is broken down into steps; for each step the hazards, risk score and measures are recorded.',
            `The TRA is checked by the ${pm(pr)} for High risks, and by the ${qhse(pr)} for Very high initial risks.`,
            'Before the start, the TRA is discussed with all workers involved (including subcontractors). Each participant signs to confirm their understanding.',
            'The TRA is kept at the workplace and reviewed when the situation, method or crew changes.',
            'Standard TRAs for recurring tasks can be prepared in advance, but must be checked for site-specific conditions each time.',
          ),
          h('3. Last Minute Risk Analysis (LMRA)'),
          p('Every worker performs an LMRA before starting a task, after a break, and whenever the situation changes. The LMRA follows three steps:'),
          table(['Step', 'What to do'], [
            ['**STOP**', 'Pause before you start. Do I know exactly what the task is and what the TRA / work instruction says?'],
            ['**THINK**', 'What can go wrong here and now? Check the surroundings, other trades, weather, equipment, access, permits, PPE, and your own fitness and competence.'],
            ['**ACT**', `Safe → start. Not safe, but you can fix it yourself → fix it, then start. Not safe and you cannot fix it → **do not start**, make the situation safe and inform the ${sup(pr)}.`],
          ], [15, 85]),
          p(`Workers use the LMRA card (F-08). LMRAs that led to a stop or an adjustment are reported to the ${sup(pr)} so that the lesson can be shared. Stopping work for safety reasons is always supported by management (POL-03).`),
          h('4. Worker participation'),
          ul(
            'Workers are involved in identifying hazards, scoring risks and choosing measures, both for the company risk assessment and for TRAs.',
            'Results are shared through toolbox meetings and SHE meetings (PR-08).',
            'Workers can raise risks at any time with their supervisor, the ' + qhse(pr) + ' or via the incident and unsafe-situation reporting system (PR-21).',
          ),
          h('5. Review triggers'),
          p(`The ${ra} is reviewed at least once a year, and in any case when:`),
          ul(
            'New activities, methods, equipment, substances or locations are introduced (see PR-06 Management of Change).',
            'A serious incident or a near miss with high potential has occurred.',
            'Legislation, the state of technology or occupational health knowledge changes.',
            'Workplace inspections, audits or health surveillance show new risks.',
          ),
        ),
        hz.length > 0 && sec('profile-hazards', 'Main high-risk activities of ' + company(pr),
          p('The following high-risk activities have been identified for our work. Each is covered in the company risk assessment and needs a TRA when performed:'),
          table(['Hazard', 'Possible harm', 'Typical control measures'], hz.map((x) => [x.hazard, x.harm, x.controls]), [30, 20, 50]),
        ),
        recordsSection([
          [`${ra} with plan of action (F-06)`, qhse(pr), 'Management system folder', 'Current + 5 years'],
          ['Task Risk Analyses (F-07)', sup(pr), 'Project file', '5 years after project completion'],
          ['LMRA cards that led to a stop or adjustment (F-08)', sup(pr), 'Project file', '1 year'],
          isNL(pr) ? ['Review (toetsing) of the RI&E by a certified expert', qhse(pr), 'Management system folder', 'Until next review'] : ['Review of risk assessment', qhse(pr), 'Management system folder', 'Until next review'],
        ]),
        relatedSection([
          'F-06 Company Risk Inventory (RI&E) Register', 'F-07 Task Risk Analysis', 'F-08 LMRA Card',
          'PR-18 High-Risk Work & Permit-to-Work', 'PR-06 Management of Change', 'PR-08 Communication, Consultation & Participation',
          'PR-21 Incident Reporting & Investigation', 'PL-02 Project SHE Plan', 'POL-03 Golden Rules & Stop-Work Authority',
        ]),
      );
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-20',
    title: 'Workplace Inspections & Management Site Visits',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'Planned SHE inspections by supervisors and management, follow-up of findings and trend analysis.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-9.1', '45001-5.1'],
      iso14001: ['14001-9.1'],
      vca: ['vca-8.1', 'vca-1.4'],
    },
    build: (pr) => sections(
      purpose(
        p(`Workplace inspections check whether working conditions, equipment and behaviour meet our SHE standards, so that deviations are corrected before they lead to incidents. Management site visits also show visible leadership: management talks with workers, listens to their concerns and recognises safe behaviour.`),
      ),
      scope(
        p(`All project sites, the office${pr.hasWorkshopOrYard ? ', yard and workshop' : ''}, and work carried out by ${ws(pr)}. Technical inspections of equipment (statutory inspections) are covered in PR-10; quality inspections of the work itself are covered in PR-16.`),
      ),
      resp([
        [director(pr), 'Carries out management site visits according to the schedule; reviews the inspection results each quarter; leads by example.'],
        [pm(pr), 'Carries out monthly documented inspections on own projects; ensures actions are completed.'],
        [sup(pr), 'Performs the daily start-of-work check and the weekly documented inspection; corrects deviations immediately; addresses unsafe behaviour.'],
        [qhse(pr), 'Maintains the inspection programme and checklists; carries out independent inspections; analyses trends; reports to management.'],
        ['Employees', 'Keep their own workplace safe and tidy; report deviations; take part in inspections when asked.'],
      ]),
      sec('frequency', 'Inspection programme',
        table(['Who', 'Type', 'Minimum frequency', 'Record'], [
          [sup(pr), 'Start-of-work visual check (access, edges, equipment, housekeeping)', 'Daily, on each active site', 'Daily site report / logbook'],
          [sup(pr), 'Documented workplace inspection', 'Weekly per active project', 'F-12 Workplace Inspection Checklist'],
          [pm(pr), 'Documented workplace inspection', 'Monthly per project', 'F-12'],
          [director(pr), 'Management site visit (inspection + conversation with workers)', small(pr) ? 'At least once a month (rotating across projects)' : 'At least once per quarter per manager, covering all major projects', 'F-13 Management Site Visit Report'],
          [qhse(pr), 'Independent SHE inspection / spot check', 'Monthly, rotating across projects', 'F-12'],
          pr.hasWorkshopOrYard && [qhse(pr), 'Office, yard and workshop inspection', 'Quarterly', 'F-12'],
        ], [20, 35, 25, 20]),
        p(`The ${qhse(pr)} keeps an annual inspection plan and checks each month that the planned inspections were carried out. The frequencies above are minimums: increase them for high-risk phases (e.g. demolition, heavy lifting, excavations).`),
        vca(pr) && note('VCA: auditors check that inspections are carried out by operational management according to a plan, that findings are followed up, and that management visits the workplace visibly. Keep the reports together per year so they are easy to show.'),
      ),
      sec('procedure', 'Procedure',
        h('1. Preparing the inspection'),
        ol(
          'Use the current checklist F-12 (or F-13 for management visits). Check the previous inspection report and open actions.',
          'Check the project SHE plan, the TRAs and any permits in force for the work being inspected.',
        ),
        h('2. Carrying out the inspection'),
        ol(
          'Walk the whole workplace, including access routes, welfare facilities, storage areas and subcontractor work areas.',
          'Assess conditions (edges, scaffolds, equipment, housekeeping, signage, environment) and behaviour (PPE, LMRA, working methods).',
          'Talk to workers: ask what they are doing, what the risks are and what could go wrong. Recognise good behaviour explicitly.',
          '**Imminent danger:** stop the work immediately and make the situation safe before continuing the inspection.',
          'Record findings with a short description, location, photo where useful, and a classification: A = immediate danger (fix now / stop), B = fix within 24 hours, C = fix within 1 week.',
        ),
        h('3. Follow-up'),
        ol(
          `Agree an action owner and deadline for each finding with the ${sup(pr)} on site. Findings concerning subcontractors are addressed to their supervisor.`,
          `Submit the completed report to the ${qhse(pr)} within 2 working days.`,
          `The ${qhse(pr)} enters open actions in the action log; the action owner reports completion. Actions overdue for more than 2 weeks are escalated to the ${pm(pr)}/${director(pr)}.`,
          'Repeated findings or serious deviations are handled as a nonconformity (PR-30) or as an unsafe situation report (PR-21).',
        ),
        h('4. Analysis and reporting'),
        ol(
          `Each quarter the ${qhse(pr)} analyses inspection results: number of inspections performed versus planned, number and type of findings, repeated findings, overdue actions, and results per project and subcontractor.`,
          'Inspection scores (percentage of items OK) are tracked as a KPI (PR-27).',
          'Trends are used to choose toolbox topics, adjust TRAs and the company risk assessment, and as input for the management review (PR-29).',
        ),
      ),
      recordsSection([
        ['Inspection plan', qhse(pr), 'Management system folder', '3 years'],
        ['Workplace inspection reports (F-12)', sup(pr) + ' / ' + qhse(pr), 'Project file', '3 years'],
        ['Management site visit reports (F-13)', director(pr), 'Management system folder', '3 years'],
        ['Action log & quarterly analysis', qhse(pr), 'Management system folder', '3 years'],
      ]),
      relatedSection([
        'F-12 Workplace Inspection Checklist', 'F-13 Management Site Visit Report', 'PR-10 Equipment, Tools, Plant & Calibration',
        'PR-16 Inspection, Testing & Release', 'PR-21 Incident Reporting & Investigation', 'PR-27 Monitoring, Measurement & KPIs',
        'PL-01 Safety Culture & Leadership Programme',
      ]),
    ),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-21',
    title: 'Incident Reporting & Investigation',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'Reporting, classifying, investigating and learning from accidents, near misses, unsafe situations and environmental incidents.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-10.2', '45001-9.1'],
      iso14001: ['14001-10.2'],
      vca: ['vca-12.1', 'vca-12.2', 'vca-12.3'],
    },
    build: (pr) => sections(
      purpose(
        p(`To make sure that every incident, near miss and unsafe situation is reported, that serious incidents are reported to the authorities on time, and that underlying causes are found and removed so that similar incidents do not happen again. ${company(pr)} has a **no-blame reporting culture**: reporting is encouraged and never leads to sanctions, except in cases of deliberate violation of the golden rules or gross negligence.`),
      ),
      scope(
        p(`All incidents involving ${ws(pr)}, members of the public, property or the environment, at any ${company(pr)} location or project, and during travel for work.`),
      ),
      sec('classification', 'Incident classification',
        table(['Category', 'Definition', 'Report internally', 'Investigation level'], [
          ['Fatality', 'Death resulting from a work-related incident', 'Immediately by phone', 'Level 3'],
          ['Lost Time Injury (LTI)', 'Injury where the person cannot do any work on the next scheduled working day or shift', 'Immediately by phone; form within 24 h', 'Level 2 (Level 3 if serious)'],
          ['Restricted Work Case (RWC)', 'Injury where the person returns the next day but cannot do their normal work (adapted work)', 'Same day; form within 24 h', 'Level 2'],
          ['Medical Treatment Case (MTC)', 'Injury requiring treatment by a doctor beyond first aid (e.g. stitches, prescription medication), without lost time', 'Same day; form within 24 h', 'Level 2'],
          ['First Aid Case (FAC)', 'Minor injury treated with first aid only (plaster, rinsing the eye)', 'Same day', 'Level 1'],
          ['Near miss', 'Event that could have caused injury, damage or environmental harm but did not', 'Same day', 'Level 1 (Level 2 if high potential)'],
          ['Unsafe situation / unsafe act', 'Condition or behaviour that could lead to an incident', 'As soon as possible', 'Handled directly by the supervisor; registered'],
          ['Environmental incident', 'Spill, emission, damage to trees, water or soil, unauthorised waste disposal', 'Immediately if spreading; form within 24 h', 'Level 1–3 depending on impact'],
          ['Property / equipment damage', 'Damage to equipment, buildings, vehicles or utilities (incl. cable and pipe strikes)', 'Same day', 'Level 1–2'],
          ['Occupational disease', 'Health complaint caused or worsened by work', 'Via the occupational health service', 'Level 2'],
        ], [18, 40, 22, 20]),
        note('High-potential incidents (HiPo) are near misses or minor incidents that could realistically have resulted in a fatality or permanent injury, such as a falling object near people or a cable strike. They are always investigated at Level 2 or higher.'),
      ),
      resp([
        ['Everyone', 'Reports every incident, near miss and unsafe situation to the ' + sup(pr) + ' as soon as possible; provides first aid within their competence; cooperates with investigations.'],
        [sup(pr), 'Ensures first aid and makes the scene safe; reports immediately to the ' + pm(pr) + ' and ' + qhse(pr) + '; completes the incident report F-14; carries out Level 1 investigations.'],
        [pm(pr), 'Ensures the investigation is carried out on time; implements corrective actions on the project; informs the client/main contractor as agreed.'],
        [qhse(pr), 'Registers and classifies incidents; leads Level 2 investigations; makes statutory reports on behalf of management; keeps statistics; shares lessons learned.'],
        [director(pr), 'Is informed immediately of serious incidents; leads Level 3 investigations; ensures statutory reporting; approves corrective actions with significant impact.'],
      ]),
      sec('procedure', 'Procedure',
        h('1. Immediate response'),
        ol(
          `Make the situation safe and stop the work if there is a risk of further harm.`,
          `Provide first aid; call emergency services (${emergencyNumber(pr)}) when needed. See PR-22 Emergency Preparedness & Response.`,
          'For serious incidents: secure the scene and leave it undisturbed (except to save lives or prevent further harm). Take photos and note names of witnesses.',
          `Inform the ${sup(pr)}, who immediately informs the ${pm(pr)} and ${qhse(pr)}. For fatalities, LTIs and serious environmental incidents the ${director(pr)} is informed by phone straight away.`,
          'Inform the client/main contractor as required by the contract or project SHE plan.',
        ),
        h('2. Statutory reporting'),
        ...statutoryReporting(pr),
        h('3. Recording'),
        ol(
          `The ${sup(pr)} completes the incident report F-14 within 24 hours (near misses and unsafe situations may also be reported via ${fill('app / reporting card / e-mail address')}).`,
          `The ${qhse(pr)} checks the classification, registers the incident in the incident register (F-16) and decides on the investigation level.`,
          'Medical details are not recorded in the incident register; only the classification and lost days are recorded (privacy).',
        ),
        h('4. Investigation'),
        table(['Level', 'Applies to', 'Led by', 'Method', 'Deadline'], [
          ['Level 1', 'First aid, low-potential near misses, minor damage', sup(pr), 'Short analysis on F-14 with "5 × Why"', '5 working days'],
          ['Level 2', 'MTC, RWC, LTI, HiPo near misses, environmental incidents with impact', `${qhse(pr)} with ${sup(pr)} and a worker involved`, 'F-15 Investigation report: timeline, 5 × Why / fishbone, underlying causes', '10 working days'],
          ['Level 3', 'Fatalities, serious injuries, reportable incidents, major environmental incidents', `${director(pr)} with ${qhse(pr)} and an independent expert`, 'F-15 with a structured method (e.g. Tripod Beta or ICAM)', '30 days (interim findings within 5 days)'],
        ], [10, 30, 22, 25, 13]),
        p('Every investigation looks beyond the direct cause ("the worker did not wear a harness") for the **underlying causes** in the organization: planning, instruction, supervision, equipment, procedures, time pressure and culture. The aim is to learn, not to blame.'),
        ol(
          'Collect facts: site visit, photos, interviews with the people involved and witnesses, documents (TRA, permits, training records, inspection reports).',
          'Reconstruct the sequence of events.',
          'Determine direct and underlying causes.',
          'Define corrective and preventive actions using the hierarchy of controls, with an owner and deadline (SMART).',
          'Involve at least one worker (or worker representative) in every Level 2 and 3 investigation.',
          `The ${director(pr)} approves the Level 2 and 3 reports.`,
        ),
        h('5. Corrective actions and effectiveness'),
        ol(
          `Actions are entered into the corrective action log and followed up by the ${qhse(pr)} (see PR-30).`,
          'After completion, the effectiveness of the action is checked (e.g. during a later inspection). Ineffective actions are reopened.',
          'Check whether the company risk assessment, TRAs, procedures or training need updating.',
        ),
        h('6. Learning and communication'),
        ul(
          'Lessons learned from Level 2 and 3 incidents are shared through a safety alert or toolbox meeting within 2 weeks on all projects.',
          'The person who reported is informed about what was done with the report.',
          'Incidents and lessons are discussed in the SHE meeting and in the management review.',
        ),
        h('7. Statistics'),
        p(`The ${qhse(pr)} keeps monthly statistics in F-16 for own employees${pr.usesTempWorkers ? ' and temporary workers' : ''}${pr.usesSubcontractors ? '. Subcontractor incidents on our projects are recorded separately' : ''}. The key indicator is the **LTI frequency (LTIF)**:`),
        table(['Indicator', 'Formula'], [
          ['LTI frequency (LTIF)', 'Number of LTIs × 1,000,000 ÷ total hours worked'],
          ['Total Recordable Injury Frequency (TRIF)', '(LTI + RWC + MTC + fatalities) × 1,000,000 ÷ total hours worked'],
          ['Severity rate', 'Number of lost calendar days × 1,000,000 ÷ total hours worked'],
          ['Reporting ratio', 'Number of near misses and unsafe situations reported per LTI/MTC'],
        ], [35, 65]),
        vca(pr) && p('Statistics are kept for at least the last three calendar years and analysed for trends at least once a year (types, causes, activities, projects).'),
      ),
      recordsSection([
        ['Incident reports (F-14)', sup(pr), 'Incident register', '10 years'],
        ['Investigation reports (F-15)', qhse(pr), 'Incident register', '10 years (fatal/serious: permanently)'],
        ['Statutory reports and correspondence with authorities', director(pr), 'Incident register', '10 years'],
        ['Incident statistics (F-16)', qhse(pr), 'Management system folder', 'At least 3 years (VCA) / 10 years recommended'],
        ['Corrective action log', qhse(pr), 'Management system folder', '3 years'],
      ]),
      relatedSection([
        'F-14 Incident Report', 'F-15 Incident Investigation Report', 'F-16 Incident Statistics & LTI Register',
        'PR-22 Emergency Preparedness & Response', 'PR-30 Nonconformity, Corrective Action & Improvement',
        'PR-27 Monitoring, Measurement & KPIs', 'POL-03 Golden Rules & Stop-Work Authority',
      ]),
    ),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-22',
    title: 'Emergency Preparedness & Response',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'Emergency organization, scenarios, project emergency plans, first aid, evacuation and drills.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-8.2'],
      iso14001: ['14001-8.2'],
      vca: ['vca-7.1', 'vca-7.2'],
    },
    build: (pr) => {
      const team = emergencyTeamTerm(pr);
      const scenarios: (string[] | false)[] = [
        ['Serious injury or illness', `First aid by trained ${team}; call ${emergencyNumber(pr)}; send someone to guide the ambulance; inform ${sup(pr)}`, 'First aid kits; trained responders on every site; access route known'],
        ['Fire or explosion', `Raise the alarm; fight small fires only if safe; evacuate to assembly point; call ${emergencyNumber(pr)}; head count`, 'Extinguishers checked; hot work permits; storage of flammables'],
        has(pr, 'height') && ['Fall or person suspended in a harness', 'Rescue a suspended person within 10–15 minutes (risk of suspension trauma) using the pre-planned rescue method; call emergency services', 'Rescue plan for every harness task; rescue equipment on site'],
        (has(pr, 'excavation') || does(pr, 'groundworks') || does(pr, 'civil') || does(pr, 'roads')) && ['Cable or pipe strike (gas, electricity, water)', 'Stop the engine/work; move away; keep people away; gas leak: no ignition sources, evacuate upwind; call the network operator and emergency services', 'Utility search and cable locating before digging; hand-dug trial holes'],
        (has(pr, 'excavation') || has(pr, 'demolition') || does(pr, 'demolition')) && ['Collapse of trench, structure or scaffold', 'Evacuate the area; do not enter the collapse zone; call emergency services; account for all workers', 'Shoring, demolition plan, scaffold inspections'],
        has(pr, 'confined') && ['Person unwell or trapped in a confined space', 'Do not enter without breathing apparatus; activate the rescue plan; call emergency services', 'Entry permit, gas measurement, attendant and rescue set-up'],
        has(pr, 'electrical') && ['Electric shock', 'Isolate the power before touching the casualty; start CPR / use AED; call emergency services', 'Lock-out/tag-out; qualified electricians; AED available'],
        ['Spill of fuel, oil or chemicals', 'Stop the source; contain with the spill kit; protect drains and watercourses; collect contaminated material as hazardous waste; report', 'Spill kits; drip trays; refuelling rules (PR-26)'],
        has(pr, 'water') && ['Person in the water', 'Throw a ring buoy; do not jump in; use rescue boat or line; call emergency services', 'Life jackets, rescue equipment, never alone'],
        ['Extreme weather (storm, thunderstorm, heat, ice)', 'Stop crane and high-level work above wind limits; secure loose materials; shelter during thunderstorms; heat protocol', 'Weather forecast check in daily planning'],
        ['Aggression, intrusion or threat', 'Do not escalate; withdraw to a safe place; call the police; report', 'Site security, access control'],
        has(pr, 'asbestos') && ['Unexpected discovery of (suspected) asbestos', 'Stop work immediately; leave and close off the area; do not clean up; inform the ' + sup(pr), 'Asbestos survey before work'],
      ];
      return sections(
        purpose(
          p(`To make sure that ${company(pr)} is prepared for foreseeable emergencies at the office${pr.hasWorkshopOrYard ? ', the yard' : ''} and on every project, so that injuries, damage and environmental impacts are limited and everyone knows what to do.`),
        ),
        scope(
          p(`All locations and projects, covering ${ws(pr)}. On projects where the client or main contractor runs the emergency organization, we follow their plan and make sure our people are trained in it.`),
        ),
        resp([
          [director(pr), `Ensures there are enough trained ${team}; provides resources; is informed of every emergency.`],
          [qhse(pr), 'Maintains this procedure and the office emergency plan; plans drills and evaluates them; checks emergency equipment and training validity.'],
          [pm(pr), 'Ensures a project emergency plan is prepared for each project as part of the project SHE plan; coordinates with the client or main contractor.'],
          [sup(pr), `Explains the emergency arrangements in the site induction; ensures at least one trained responder is present; checks emergency equipment weekly; leads the response on site until the emergency services arrive.`],
          [`${team.charAt(0).toUpperCase() + team.slice(1)}`, 'Provide first aid, fight small fires, lead evacuation and guide emergency services; keep their certificates valid.'],
          ['Employees', 'Know the emergency number, alarm signal, escape routes and assembly point; follow the instructions of the emergency responders.'],
        ]),
        sec('organization', 'Emergency organization',
          ul(
            `At every location where ${company(pr)} employees work, at least one trained responder (first aid${isNL(pr) ? ' / BHV' : ''}) is present during working hours. The number depends on the number of people and the risks (guideline: 1 per 10 workers on site and at least 2 at the office${pr.hasWorkshopOrYard ? ' and yard' : ''}). Absences due to holidays or illness are covered.`,
            'Responders follow a recognised course and refresh it as required by the course provider (usually annually).',
            `An AED is available at the office${pr.hasWorkshopOrYard ? ' and yard' : ''}, and on projects where ${fill('criteria, e.g. > 20 workers or remote location')}.`,
            'Every site has a first aid kit, a fire extinguisher suitable for the risks and, where fuels or oils are used, a spill kit. These are checked during the weekly inspection.',
            `Emergency number: **${emergencyNumber(pr)}**. Internal emergency contact: ${fill('name / 24 h phone number')}.`,
          ),
        ),
        sec('scenarios', 'Emergency scenarios',
          p('The following scenarios have been identified based on our activities and the risk assessment. Each project emergency plan identifies which ones apply.'),
          table(['Scenario', 'Immediate response', 'Preparation / prevention'], scenarios.filter(Boolean) as string[][], [22, 48, 30]),
        ),
        sec('procedure', 'Procedure',
          h('1. Project emergency plan'),
          p(`Before work starts, the ${pm(pr)} records the following in the project SHE plan (PL-02) or in a one-page emergency card on site:`),
          ul(
            'Exact site address and access route for emergency services (with what3words or coordinates if needed).',
            'Emergency number, internal contacts, client/main contractor contacts, network operators.',
            'Names of the trained responders on site.',
            'Location of first aid kit, AED, extinguishers, spill kit and assembly point.',
            'Nearest hospital with an emergency department, and the route to it.',
            'Applicable scenarios and specific rescue plans (e.g. work at height, confined spaces).',
          ),
          p('The emergency card is displayed in the site office/canteen and explained during the site induction.'),
          h('2. Raising the alarm and responding'),
          ol(
            `Whoever discovers an emergency raises the alarm (shout, alarm signal, phone) and calls ${emergencyNumber(pr)} if needed.`,
            'Responders take charge; others follow instructions and do not put themselves in danger.',
            'In an evacuation everyone goes to the assembly point; the ' + sup(pr) + ' carries out a head count using the attendance list.',
            'Someone is sent to the site entrance to guide the emergency services.',
            'After the emergency: report and investigate according to PR-21.',
          ),
          h('3. Drills'),
          ul(
            `The office${pr.hasWorkshopOrYard ? ' and yard' : ''} hold an evacuation drill at least once a year.`,
            'On projects lasting longer than 6 months, at least one drill is held (or we take part in the main contractor\'s drill).',
            'Specific rescue scenarios (rescue from height, confined space rescue) are practised before the work starts and at least once a year.',
            'Environmental scenarios (spill response) are practised at least once a year, for example during a toolbox meeting.',
            'Each drill is evaluated with form F-24; improvement points are followed up through the action log.',
          ),
          h('4. Review'),
          p('This procedure and the emergency plans are reviewed after each drill, after each real emergency, and when activities or locations change.'),
        ),
        recordsSection([
          ['Office/yard emergency plan', qhse(pr), 'Office, notice board', 'Current'],
          ['Project emergency plan / card', pm(pr), 'Project file, site office', 'Project duration + 5 years'],
          [`Certificates of ${team}`, qhse(pr), 'Training records', 'Until expiry + 1 year'],
          ['Drill reports (F-24)', qhse(pr), 'Management system folder', '3 years'],
          ['Emergency equipment inspection records', sup(pr), 'Project file / equipment register', '3 years'],
        ]),
        relatedSection([
          'F-24 Emergency Drill Report', 'PL-02 Project SHE Plan', 'PR-21 Incident Reporting & Investigation',
          'PR-26 Waste Management & Pollution Prevention', 'PR-07 Competence, Training & Induction', 'PR-18 High-Risk Work & Permit-to-Work',
        ]),
      );
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-23',
    title: 'Occupational Health & Well-being',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'Occupational health service, health risks and exposure, periodic medical examinations, psychosocial load and return to work.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-6.1.2', '45001-8.1.2', '45001-7.1'],
      vca: ['vca-9.1', 'vca-9.2'],
    },
    build: (pr) => {
      const expo: (string[] | false)[] = [
        has(pr, 'noise') && ['Noise', 'Daily exposure (LEX,8h): lower action value 80 dB(A), upper action value 85 dB(A), limit 87 dB(A) at the ear (with hearing protection)', 'Low-noise equipment; enclosure; rotation; hearing protection mandatory from 85 dB(A) and available from 80 dB(A); audiometry offered'],
        has(pr, 'noise') && ['Hand-arm vibration', 'A(8) action value 2.5 m/s², limit value 5 m/s²', 'Low-vibration tools; maintenance; limiting trigger time; vibration data from the manufacturer'],
        (has(pr, 'plant') || has(pr, 'noise')) && ['Whole-body vibration', 'A(8) action value 0.5 m/s², limit value 1.15 m/s²', 'Suspended seats; maintaining site roads; adjusting speed'],
        (has(pr, 'dust') || does(pr, 'general') || does(pr, 'demolition') || does(pr, 'finishing')) && ['Respirable crystalline silica (quartz)', isNL(pr) ? 'Dutch limit value 0.075 mg/m³ (8 h TWA)' : 'EU binding limit value 0.1 mg/m³ (8 h TWA) or a stricter national value', 'Wet working or on-tool extraction; H/M class vacuums; FFP3 masks with fit test; no dry sweeping; exposure measurements on representative tasks'],
        (has(pr, 'dust') || does(pr, 'finishing')) && ['Wood dust', 'National limit value (hardwood dust is carcinogenic)', 'Extraction on machines; vacuum cleaning; P2/P3 respiratory protection'],
        has(pr, 'substances') && ['Hazardous substances', 'Limit values in the safety data sheet / national lists', 'See PR-24 Hazardous Substances'],
        ['Physical load', 'Lifting, carrying, kneeling, overhead work, repetitive tasks', 'Lifting aids; lighter units; working at a good height; rotation; knee protection'],
        ['Heat and cold', 'Heat stress at high temperatures and humidity; cold and wind chill', 'Heat protocol (start early, extra breaks, water, shade, adjusted tasks); warm clothing and heated canteen in winter'],
        ['UV radiation', 'Outdoor work in summer', 'Covering clothing; sunscreen; shade; skin checks'],
        ['Psychosocial load', 'Work pressure, long working hours, aggression from the public, harassment, discrimination', 'Realistic planning; monitoring working hours; confidential counsellor; aggression protocol; open dialogue'],
      ];
      return sections(
        purpose(
          p(`To protect and promote the health of everyone working for ${company(pr)} by identifying health risks, keeping exposure as low as possible, offering occupational health care, and supporting people who are ill to return to work safely.`),
        ),
        scope(
          p(`All employees of ${company(pr)}${pr.usesTempWorkers ? ', and temporary workers for the controls on exposure (medical care for temporary workers is arranged by the agency)' : ''}.`),
        ),
        resp([
          [director(pr), 'Ensures a contract with an occupational health service and the resources for health measures; sets the tone on work pressure and respectful behaviour.'],
          [qhse(pr), 'Maintains contact with the occupational health service; ensures health risks are covered in the risk assessment; organizes exposure assessments and periodic medical examinations; monitors health KPIs.'],
          [sup(pr), 'Ensures control measures for noise, dust, vibration, substances and physical load are used on site; applies the heat protocol; recognises signs of overload.'],
          [`${pm(pr)} / line managers`, 'Plan realistically; hold absence and return-to-work conversations; arrange adapted work.'],
          ['Occupational health service', `${ohsProvider(pr)}: occupational physician advice, periodic medical examinations, absence guidance, consultation hours, reporting occupational diseases.`],
          ['Employees', 'Use the measures and PPE provided; report health complaints early; take part in the examinations offered (voluntary).'],
        ]),
        sec('ohs', 'Occupational health service',
          p(`${company(pr)} has a contract with ${ohsProvider(pr)}${isNL(pr) ? ' (basic contract under the Arbowet, art. 14)' : ''}. Employees can consult the occupational physician on their own initiative, even without being on sick leave. The occupational physician has access to workplaces.`),
          isNL(pr) && p('The contract covers at least: absence guidance, the periodic occupational health examination (PAGO/PMO), pre-employment medical examinations where legally required, the open consultation hour, review of the RI&E, and reporting of occupational diseases (NCvB).'),
        ),
        sec('risks', 'Health risks and exposure control',
          p('Health risks are part of the company risk assessment (PR-19). The main risks for our work and how we control them:'),
          table(['Risk', 'Reference value / indicator', 'Control measures'], expo.filter(Boolean) as string[][], [20, 35, 45]),
          p(`Where exposure may come close to limit values, the ${qhse(pr)} organizes an exposure assessment (measurement or a validated estimation tool) on representative tasks. Results and measures are recorded in the risk assessment.`),
          note('Limit values are indicative and depend on national law. Check the current values in your country.'),
        ),
        sec('pmo', isNL(pr) ? 'Periodic medical examinations (PMO / PAGO)' : 'Periodic medical examinations and health surveillance',
          ul(
            `All employees are offered a periodic occupational medical examination ${isNL(pr) ? '(PMO)' : ''} tailored to the risks of their work, at least every ${fill('frequency, e.g. 4 years under 40 / 2 years over 40')} years. Participation is voluntary.`,
            has(pr, 'noise') && 'Employees exposed above the upper action value for noise are offered audiometry.',
            (has(pr, 'dust') || has(pr, 'substances')) && 'Employees exposed to quartz dust or hazardous substances are offered targeted health surveillance (e.g. lung function, skin checks).',
            has(pr, 'asbestos') && 'Employees who may be exposed to asbestos are registered, and any exposure is recorded.',
            (has(pr, 'plant') || has(pr, 'lifting')) && 'Plant operators and crane drivers are subject to medical fitness checks where required by law or the client.',
            `${company(pr)} only receives the conclusion "fit / fit with restrictions / unfit for task X" and the aggregated (anonymised) group results. Medical data remains with the occupational health service (GDPR).`,
            'Group results are used to adjust the risk assessment and the action plan.',
          ),
        ),
        sec('psychosocial', 'Psychosocial load and well-being',
          ul(
            'Work pressure and working hours are monitored by line managers; structural overtime is discussed and addressed.',
            `${company(pr)} has a code of conduct against harassment, intimidation, discrimination and aggression. Violations are dealt with.`,
            isNL(pr)
              ? `Employees can contact the confidential counsellor (vertrouwenspersoon) in confidence: ${fill('name / external provider and phone number')}. A complaints procedure for undesirable behaviour is available.`
              : `Employees can raise concerns in confidence with ${fill('confidential contact person')}.`,
            'Aggression from third parties (e.g. local residents, road users) is reported as an incident (PR-21); supervisors follow an aggression protocol.',
            'Psychosocial load is part of the risk assessment and of the employee survey or SHE meetings.',
            pr.usesTempWorkers && 'Language barriers and the position of temporary workers are taken into account in instructions and in the risk assessment.',
          ),
        ),
        sec('absence', 'Absence and return to work',
          ol(
            `Employees report sick by phone to their line manager before ${fill('time, e.g. 08:00')} on the first day.`,
            'The line manager stays in contact during absence and records the absence (no medical details).',
            isNL(pr) ? 'For long-term absence the Gatekeeper Improvement Act (Wet verbetering poortwachter) is followed: problem analysis by the occupational physician by week 6, plan of action by week 8, regular evaluations, first-year evaluation and the steps towards a possible WIA assessment.' : 'For long-term absence, the occupational health service supports a return-to-work plan according to national rules.',
            'Adapted work is offered where possible to support an early, safe return.',
            'If absence may be work-related, it is investigated as a possible occupational disease (PR-21).',
          ),
        ),
        sec('kpi', 'Monitoring',
          ul(
            'Absence rate and frequency of sick reports (target: ' + fill('e.g. < 4%') + ').',
            'Participation rate in periodic medical examinations.',
            'Number of reported occupational diseases and health complaints.',
            'Results of exposure assessments versus limit values.',
          ),
        ),
        recordsSection([
          ['Contract with occupational health service', director(pr), 'Management system folder', 'Duration + 2 years'],
          ['Exposure assessments', qhse(pr), 'Management system folder', '40 years for carcinogenic substances; otherwise 10 years'],
          ['Invitations and participation in medical examinations (no medical data)', qhse(pr), 'HR files', '5 years'],
          ['Anonymised group reports from medical examinations', qhse(pr), 'Management system folder', '5 years'],
          ['Absence register', 'HR / ' + qhse(pr), 'HR system', 'As required by law'],
        ]),
        relatedSection([
          'PR-19 Hazard Identification & Risk Assessment', 'PR-24 Hazardous Substances', 'PR-11 PPE',
          'PR-21 Incident Reporting & Investigation', 'F-06 Company Risk Inventory (RI&E) Register', 'POL-02 Alcohol, Drugs & Medication Policy',
        ]),
      );
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-24',
    title: 'Hazardous Substances',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'Register, safety data sheets, substitution, storage, labelling and exposure control of hazardous substances, dust and CMR substances.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso45001: ['45001-8.1.2', '45001-6.1.2'],
      iso14001: ['14001-8.1'],
      vca: ['vca-6.1', 'vca-3.5', 'vca-9.1'],
    },
    appliesTo: (pr) => has(pr, 'substances') || has(pr, 'dust') || has(pr, 'asbestos') || envScope(pr),
    build: (pr) => sections(
      purpose(
        p(`To prevent harm to people and the environment from hazardous substances that are purchased (paints, resins, solvents, fuels, cement) or generated during the work (quartz dust, wood dust, welding fumes, diesel exhaust${has(pr, 'asbestos') ? ', asbestos fibres' : ''}).`),
      ),
      scope(
        p(`All hazardous substances purchased, stored, used or generated by ${company(pr)}${pr.usesSubcontractors ? ', and substances brought onto our sites by subcontractors' : ''}.`),
      ),
      sec('definitions', 'Definitions',
        table(['Term', 'Meaning'], [
          ['Hazardous substance', 'Any substance or mixture classified under CLP (hazard pictogram), or any substance generated during work with a health risk (dust, fumes).'],
          ['SDS', 'Safety Data Sheet: the supplier\'s document with hazards, safe handling, PPE, first aid and disposal information.'],
          ['CMR substance', 'Carcinogenic, mutagenic or toxic to reproduction (e.g. respirable crystalline silica, hardwood dust, asbestos, diesel exhaust, certain resins).'],
        ], [25, 75]),
      ),
      resp([
        [qhse(pr), 'Maintains the hazardous substances register (F-21) and the SDS library; assesses new products; organizes exposure assessments; keeps the CMR exposure list.'],
        ['Purchaser / ' + pm(pr), `Buys new hazardous products only after approval by the ${qhse(pr)}; requests the SDS in the local language.`],
        [sup(pr), 'Ensures SDSs/workplace instructions are available on site; checks storage and labelling; ensures measures and PPE are used.'],
        ['Employees', 'Use products only as instructed; read the workplace instruction; use PPE; report complaints and spills.'],
      ]),
      sec('procedure', 'Procedure',
        h('1. Introducing a new product'),
        ol(
          `Before a new hazardous product is purchased, the requester sends the SDS to the ${qhse(pr)}.`,
          'The ' + qhse(pr) + ' assesses: hazard classification, CMR properties, exposure route, required measures and PPE, storage and waste requirements.',
          '**Substitution first:** check whether a less hazardous alternative or method exists (e.g. water-based instead of solvent-based paint, pre-cut materials instead of on-site cutting). CMR substances are only allowed if substitution is not technically possible; the reason is recorded.',
          'Approved products are added to the register F-21. A short workplace instruction card is prepared for products with significant hazards.',
        ),
        h('2. Register and safety data sheets'),
        ul(
          'The register F-21 lists all hazardous products in use, with their hazards, location, quantities stored, SDS date and control measures.',
          'Current SDSs (in the local language) are available digitally and accessible on every site. They are checked for updates at least every 3 years and when the supplier issues a new version.',
          'The register is reviewed annually; products no longer in use are removed and disposed of correctly.',
        ),
        h('3. Storage and labelling'),
        ul(
          'Store hazardous substances in their original packaging with the CLP label. When decanting into another container, label it with the product name and hazard pictograms.',
          'Flammable products are stored in a ventilated, fire-resistant cabinet or container, away from ignition sources, with an extinguisher nearby.',
          'Liquids are stored on drip trays or in bunded containers with a capacity of at least 110% of the largest container.',
          'Incompatible substances (e.g. oxidisers and flammables) are stored separately.',
          isNL(pr) && 'Where the quantities in storage exceed the thresholds, the storage complies with PGS 15 (storage of packaged hazardous substances) and the environmental rules of the Bal.',
          'Only the quantity needed for the day or week is kept at the workplace.',
        ),
        h('4. Safe use and exposure control'),
        p('Control measures follow the hierarchy (occupational hygiene strategy):'),
        ol(
          'Elimination or substitution (other product, other method).',
          'Technical measures at the source: closed systems, wet working, on-tool extraction, local exhaust ventilation.',
          'General ventilation and separation of the work area.',
          'Organizational measures: limiting exposure time and the number of people exposed, hygiene (no eating or smoking at the workplace, washing facilities).',
          'Personal protective equipment as described in the SDS and the PPE matrix (gloves of the correct material, eye protection, respiratory protection FFP3/P3 with fit test).',
        ),
        (has(pr, 'dust') || does(pr, 'general') || does(pr, 'finishing') || does(pr, 'demolition')) && note('Quartz dust: cutting, drilling, grinding or chasing concrete, brick, sand-lime and natural stone is only done with water suppression or on-tool extraction connected to an H- or M-class vacuum. Dry sweeping and blowing with compressed air are prohibited.'),
        h('5. CMR substances'),
        ul(
          'Exposure to CMR substances is avoided or kept as low as technically possible.',
          `Employees who work with CMR substances are registered (name, substance, nature and duration of exposure). The list is kept for at least 40 years.`,
          'Employees are informed about the risks and offered health surveillance (PR-23).',
          'Pregnant and breastfeeding employees do not work with substances that are toxic for reproduction.',
        ),
        (has(pr, 'asbestos') || does(pr, 'demolition')) && h('6. Asbestos'),
        (has(pr, 'asbestos') || does(pr, 'demolition')) && ul(
          'Before demolition or renovation of buildings built before 1994, an asbestos survey is requested from the client. No work starts in suspect areas without it.',
          isNL(pr) ? 'Asbestos removal is carried out only by SC-530 certified companies; we do not remove asbestos ourselves unless certified.' : 'Asbestos removal is carried out only by licensed/certified specialists.',
          'When suspect material is found unexpectedly: stop work, leave and close off the area, inform the ' + sup(pr) + ', and follow the emergency scenario in PR-22.',
        ),
        h(has(pr, 'asbestos') || does(pr, 'demolition') ? '7. Spills and waste' : '6. Spills and waste'),
        ul(
          'Spills are contained immediately with the spill kit and reported as an environmental incident (PR-21).',
          'Residues, empty packaging with residues, contaminated rags and absorbents are disposed of as hazardous waste (PR-26).',
        ),
        h('Instruction'),
        p('Employees receive instruction on the hazardous substances they use during induction, through workplace instruction cards and toolbox meetings. The instruction covers the hazards, safe use, PPE, first aid and what to do in case of spills.'),
      ),
      recordsSection([
        ['Hazardous substances register (F-21)', qhse(pr), 'Management system folder / site', 'Current + 5 years'],
        ['Safety data sheets', qhse(pr), 'Digital SDS library', 'Current version + previous versions 10 years'],
        ['List of employees exposed to CMR substances', qhse(pr), 'HR / management system', 'At least 40 years'],
        ['Exposure assessments', qhse(pr), 'Management system folder', '40 years (CMR) / 10 years'],
      ]),
      relatedSection([
        'F-21 Hazardous Substances Register', 'PR-23 Occupational Health & Well-being', 'PR-11 PPE',
        'PR-26 Waste Management & Pollution Prevention', 'PR-22 Emergency Preparedness & Response', 'PR-15 Purchasing, Supplier & Subcontractor Management',
      ]),
    ),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-25',
    title: 'Environmental Aspects & Impacts',
    type: 'procedure',
    category: 'Environment',
    summary: 'Identifying environmental aspects with a life-cycle perspective, determining significance and setting operational controls.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso14001: ['14001-6.1.2', '14001-6.1', '14001-8.1', '14001-4.1'],
      vca: ['vca-6.1'],
    },
    appliesTo: (pr) => envScope(pr),
    build: (pr) => sections(
      purpose(
        p(`To identify the environmental aspects of the activities, products and services of ${company(pr)}, determine which of them are significant, and make sure that significant aspects are controlled, monitored and considered when setting objectives.`),
      ),
      scope(
        p(`All activities at the office${pr.hasWorkshopOrYard ? ', yard/workshop' : ''}, transport and project sites, including work carried out by subcontractors and suppliers on our behalf. Normal, abnormal (start-up, maintenance, night work) and emergency conditions are considered.`),
      ),
      sec('definitions', 'Definitions',
        table(['Term', 'Meaning'], [
          ['Environmental aspect', 'An element of our activities that interacts with the environment (e.g. diesel combustion, waste generation, dust from cutting).'],
          ['Environmental impact', 'The change to the environment caused by an aspect (e.g. air pollution, CO₂ emissions, soil contamination, nuisance to neighbours).'],
          ['Significant aspect', 'An aspect that has or can have a significant impact, as determined with the criteria in this procedure.'],
          ['Life-cycle perspective', 'Considering the stages we can control or influence: design, materials and procurement, transport, construction, use and maintenance, end of life (demolition, reuse, recycling).'],
        ], [25, 75]),
      ),
      resp([
        [director(pr), 'Approves the aspects register and significant aspects; ensures resources for controls.'],
        [qhse(pr), 'Coordinates the identification and assessment; maintains register F-22; links significant aspects to objectives, controls and monitoring.'],
        [pm(pr), 'Identifies project-specific aspects (location, neighbours, protected nature, soil) during work preparation and includes controls in the project plan.'],
        [sup(pr), 'Applies the operational controls on site; reports environmental incidents and complaints.'],
      ]),
      sec('procedure', 'Procedure',
        h('1. Identification'),
        ol(
          'List all processes and activities (see the process map in MAN-01), including support activities such as transport, the office and equipment maintenance.',
          'For each activity, identify the inputs (energy, fuel, materials, water) and outputs (emissions, waste, noise, discharges) and the potential emergency situations.',
          'Apply a life-cycle perspective: consider material choice and design (where we influence it), procurement, transport, construction, the use phase of what we build, and demolition/reuse.',
          'Use sources such as: site walkthroughs, fuel and energy bills, waste records, complaints, incidents, permits, client requirements and legislation.',
        ),
        h('2. Typical aspects of our work'),
        table(['Aspect', 'Impact'], [
          ['Fuel use by plant, generators and vehicles', 'CO₂ emissions (climate change), air pollution (NOx, particulates)'],
          isNL(pr) && ['Nitrogen emissions (NOx) from equipment near protected nature', 'Nitrogen deposition on Natura 2000 areas (permit or AERIUS calculation may be required)'],
          ['Waste generation (rubble, wood, plastics, packaging, residual waste)', 'Use of landfill and incineration capacity; loss of raw materials'],
          ['Hazardous substances and fuel storage', 'Soil and groundwater contamination in case of leaks or spills'],
          ['Dust from cutting, demolition, earthworks and site traffic', 'Air quality, nuisance to neighbours, health'],
          ['Noise and vibration from equipment and piling', 'Nuisance to neighbours, damage to buildings, disturbance of wildlife'],
          ['Use of materials (concrete, steel, timber, insulation)', 'Depletion of resources, embodied carbon'],
          ['Water use, dewatering and discharge of (contaminated) water', 'Pollution of surface water, groundwater level changes'],
          ['Excavation of (contaminated) soil', 'Spreading of contamination'],
          ['Work near trees, green areas and protected species', 'Loss of biodiversity, damage to habitats (nesting season)'],
          ['Energy use at office and site facilities', 'CO₂ emissions'],
          ['Light at night', 'Light pollution, disturbance of neighbours and wildlife'],
        ].filter(Boolean) as string[][], [45, 55]),
        h('3. Significance assessment'),
        p('Each aspect is scored in register F-22 on Severity (S) and Frequency/likelihood (F), each 1–5. An aspect is **significant** when at least one of the following applies:'),
        table(['Criterion', 'Significant if'], [
          ['Score S × F', '≥ 12'],
          ['Legal requirement / permit', 'The aspect is subject to a legal limit, permit condition or other compliance obligation (L = Yes)'],
          ['Interested parties', 'Repeated complaints or explicit concerns from neighbours, clients or authorities'],
          ['Emergency potential', 'Severity 5 in an emergency situation, regardless of likelihood'],
        ], [30, 70]),
        table(['Score', 'Severity (S)', 'Frequency (F)'], [
          ['1', 'Negligible, local and immediately reversible', 'Rarely (less than once a year)'],
          ['2', 'Minor, limited to the site, reversible', 'Occasionally (a few times a year)'],
          ['3', 'Moderate, noticeable outside the site, reversible', 'Regularly (monthly)'],
          ['4', 'Serious, outside the site, long-lasting', 'Frequently (weekly)'],
          ['5', 'Very serious, irreversible or large-scale', 'Continuously (daily on most projects)'],
        ], [10, 50, 40]),
        h('4. Control and planning'),
        ol(
          'For each significant aspect, operational controls are defined (procedures, work instructions, site rules, equipment requirements) and communicated to the people concerned, including subcontractors and suppliers.',
          'Significant aspects are considered when setting environmental objectives (PR-04), e.g. reducing fuel use, increasing waste separation.',
          'Monitoring is set up where relevant: fuel and energy consumption, waste quantities and separation rate, complaints, incidents (PR-27).',
          'Emergency situations related to significant aspects are included in PR-22.',
          'Requirements are passed on to suppliers and subcontractors through purchasing (PR-15), e.g. clean equipment (Stage V engines), electric equipment, take-back of packaging.',
        ),
        h('5. Project-specific aspects'),
        p(`During work preparation the ${pm(pr)} checks the project location for: nearby residents and sensitive buildings, protected nature and species, trees, watercourses, soil quality, permit conditions and client requirements. Project-specific controls are recorded in the project plan.`),
        h('6. Review'),
        p('The aspects register is reviewed at least once a year and whenever new activities, methods, materials or locations are introduced (PR-06), after environmental incidents and complaints, and when legislation changes.'),
      ),
      recordsSection([
        ['Environmental aspects register (F-22)', qhse(pr), 'Management system folder', 'Current + 3 years'],
        ['Fuel, energy and waste data', qhse(pr), 'Management system folder', '5 years'],
        ['Project environmental checks', pm(pr), 'Project file', 'Project + 5 years'],
      ]),
      relatedSection([
        'F-22 Environmental Aspects Register', 'PR-26 Waste Management & Pollution Prevention', 'PR-03 Legal & Other Requirements',
        'PR-04 Objectives & Annual Action Plan', 'PR-22 Emergency Preparedness & Response', 'PR-15 Purchasing, Supplier & Subcontractor Management',
        'PR-01 Context & Interested Parties',
      ]),
    ),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'PR-26',
    title: 'Waste Management & Pollution Prevention',
    type: 'procedure',
    category: 'Environment',
    summary: 'Waste separation, legal transport documents, spill prevention, refuelling, dust and noise control on site.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso14001: ['14001-8.1', '14001-6.1.3'],
      vca: ['vca-6.1'],
    },
    appliesTo: (pr) => envScope(pr),
    build: (pr) => {
      const docName = isNL(pr) ? 'waste consignment note (begeleidingsbrief)' : isUK(pr) ? 'waste transfer note (hazardous waste: consignment note)' : isBE(pr) ? 'identification form (identificatieformulier)' : isDE(pr) ? 'Entsorgungsnachweis / Begleitschein' : 'waste transport document';
      return sections(
        purpose(
          p(`To minimise the amount of waste we produce, separate waste so it can be reused or recycled, dispose of it legally, and prevent pollution of soil, water and air and nuisance to neighbours.`),
        ),
        scope(
          p(`All waste generated by ${company(pr)} at the office${pr.hasWorkshopOrYard ? ', yard' : ''} and on projects, including waste produced by subcontractors where we are responsible for disposal. Also covers fuel handling, spill prevention, dust, noise and vibration control.`),
        ),
        resp([
          [pm(pr), 'Plans waste logistics for each project (containers, space, collector); includes waste and nuisance controls in the project plan; checks permit conditions.'],
          [sup(pr), 'Ensures waste is separated, containers are labelled, transport documents are completed and kept, and site rules on refuelling, dust and noise are followed.'],
          [qhse(pr), 'Selects licensed waste collectors (with purchasing); collects waste data; monitors separation rate; checks compliance.'],
          ['Employees / subcontractors', 'Separate waste into the correct containers; report and contain spills; follow refuelling and nuisance rules.'],
        ]),
        sec('hierarchy', 'Waste hierarchy',
          p('We apply the waste hierarchy: **prevent** → **reuse** → **recycle** → **recover energy** → **dispose**. In practice:'),
          ul(
            'Order the right quantities and dimensions; prefer prefabricated and pre-cut materials.',
            'Agree take-back of packaging, pallets and surplus materials with suppliers.',
            'Reuse materials on site or on other projects where possible (e.g. formwork, excavated soil if permitted, crushed rubble).',
            'Separate waste at the source so it can be recycled.',
          ),
        ),
        sec('streams', 'Waste separation',
          p(`At least the following streams are separated on site (the exact set depends on the project size, legal requirements and the collector):`),
          table(['Waste stream', 'Examples', 'Container / handling'], [
            ['Stone / rubble', 'Concrete, bricks, tiles, sand-lime blocks', 'Rubble container (for recycling into granulate)'],
            ['Wood', 'Untreated and painted wood, pallets, formwork', 'Wood container (A/B wood). Treated wood (C wood, e.g. impregnated) separately'],
            ['Metals', 'Steel, reinforcement, copper, aluminium, cables', 'Metal container'],
            ['Plastics and foils', 'Packaging foil, PVC pipes, plastic offcuts', 'Plastics container / bags'],
            ['Paper and cardboard', 'Packaging', 'Paper container'],
            ['Gypsum', 'Plasterboard, gypsum blocks', 'Separate container (gypsum cannot go with rubble)'],
            ['Glass', 'Flat glass from windows', 'Glass container'],
            does(pr, 'roofing') && ['Roofing materials', 'Bitumen, EPDM; tar-containing materials are hazardous', 'Separate, check for tar/asbestos'],
            ['Hazardous waste', 'Paint, resin and kit residues, oils, aerosols, oily rags, absorbents, batteries, fluorescent tubes', 'Lockable hazardous-waste box/cabinet on drip tray; never mixed with other waste'],
            (has(pr, 'asbestos') || does(pr, 'demolition')) && ['Asbestos', 'Asbestos-containing materials', 'Only by certified/licensed removers, double-wrapped and labelled'],
            (has(pr, 'excavation') || does(pr, 'groundworks') || does(pr, 'roads')) && ['Soil', 'Excavated soil, dredged material', 'According to soil quality rules; transported with the required notification and documents'],
            ['Residual / mixed waste', 'Everything that cannot be separated', 'Mixed construction waste container (minimise)'],
          ].filter(Boolean) as string[][], [20, 45, 35]),
          p('Containers are labelled with the waste stream (pictograms help for multilingual crews). Contamination of separated streams is addressed during inspections.'),
        ),
        sec('legal', 'Legal transport and documentation',
          ol(
            `Waste is only collected and transported by licensed/registered carriers and taken to licensed processors${isNL(pr) ? ' (carriers registered on the VIHB list)' : ''}. Licences are checked when the collector is approved (PR-15).`,
            `Every waste transport is accompanied by a ${docName}. The ${sup(pr)} checks it and sends a copy to the office.`,
            'Waste data (date, stream, waste code, quantity, collector, processor, document number) is registered in F-23. Hazardous waste is always registered with its European waste code.',
            'Transporting own waste with company vehicles is only allowed in accordance with the applicable rules (e.g. registration as carrier, document on board).',
            'Burning or burying waste on site is prohibited.',
          ),
        ),
        sec('spills', 'Spill prevention and refuelling',
          ul(
            'Fuel is stored in double-walled or bunded tanks with a closed tap/nozzle that can be locked; jerrycans are stored on drip trays.',
            'Refuelling is done at a fixed refuelling point, on a drip tray or absorbent mat, never within 10 m of drains or watercourses, and never left unattended.',
            'Plant is checked daily for leaks; leaking equipment is repaired or removed from site. Biodegradable hydraulic oil is preferred near water.',
            'Every site where fuel or oils are present has a spill kit suitable for the quantities. Employees know how to use it (toolbox).',
            'Drains near work areas are protected (drain covers) during work with concrete, paints or other liquids. Concrete washout only in a designated area.',
            'Spills are reported and handled according to PR-21 and PR-22.',
          ),
        ),
        sec('nuisance', 'Dust, noise, vibration and other nuisance',
          ul(
            'Working hours comply with the permit conditions and local rules; noisy work is not planned early in the morning, in the evening or at weekends unless permitted.',
            'Low-noise equipment and electric equipment are preferred; engines are switched off when not in use (no idling).',
            'Dust is controlled by wet working, extraction, covering stockpiles, cleaning site roads and wheel washing where needed.',
            has(pr, 'demolition') || does(pr, 'civil') || does(pr, 'groundworks') ? 'Vibration from piling, demolition and compaction is monitored where nearby buildings are at risk, and a pre-condition survey of neighbouring buildings is carried out.' : 'Vibration-intensive work near sensitive buildings is assessed in advance.',
            'Neighbours are informed in advance about nuisance-causing work; complaints are registered and handled (PR-31 / PR-21).',
            'Site lighting is aimed at the work area and switched off when not needed.',
          ),
        ),
        sec('monitoring', 'Monitoring',
          ul(
            `The ${qhse(pr)} reports waste quantities per stream and the separation rate (% of total waste not ending up as residual waste) at least each quarter.`,
            'Waste and nuisance controls are part of the workplace inspection checklist (F-12).',
            'Environmental incidents and complaints are monitored as a KPI (PR-27).',
          ),
        ),
        recordsSection([
          [`Waste transport documents (${docName})`, sup(pr) + ' / office', 'Project file / waste register', isUK(pr) ? '2 years (hazardous: 3 years)' : '5 years'],
          ['Waste register (F-23)', qhse(pr), 'Management system folder', '5 years'],
          ['Licences of waste collectors/processors', qhse(pr), 'Supplier file', 'Current'],
          ['Complaints and environmental incidents', qhse(pr), 'Incident register', '5 years'],
        ]),
        relatedSection([
          'F-23 Waste Register', 'F-22 Environmental Aspects Register', 'PR-25 Environmental Aspects & Impacts',
          'PR-24 Hazardous Substances', 'PR-22 Emergency Preparedness & Response', 'PR-15 Purchasing, Supplier & Subcontractor Management',
          'PR-03 Legal & Other Requirements',
        ]),
      );
    },
  },
];

