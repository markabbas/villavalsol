import type { Block, DocTemplate, Profile } from '../../types';
import {
  blankRows, company, director, does, emergencyNumber, envScope, fill, h, has, isNL, isUK, note, ol, p, pm,
  qhse, riskAssessmentTerm, sec, sections, sheScope, sign, sup, table, ul, vca,
} from '../helpers';
import { GENERAL_HAZARDS, applicableHazards } from './she';

/* ------------------------------------------------------------------ */
/* Local form helpers                                                   */
/* ------------------------------------------------------------------ */

/** Two-column header block with empty values. */
const header = (fields: (string | false)[]): Block =>
  table(['Field', 'Details'], (fields.filter(Boolean) as string[]).map((f) => [f, '']), [35, 65]);

/** Checklist table with OK / Not OK / N/A columns. */
const check = (items: (string | false)[]): Block =>
  table(['Item', 'OK', 'Not OK', 'N/A', 'Remarks'], (items.filter(Boolean) as string[]).map((i) => [i, '', '', '', '']), [50, 8, 9, 8, 25]);

/** Yes/No question list. */
const yesNo = (items: (string | false)[]): Block =>
  table(['Question', 'Yes', 'No'], (items.filter(Boolean) as string[]).map((i) => [i, '', '']), [80, 10, 10]);

const instructions = (...b: (Block | false)[]) => sec('instructions', 'Instructions', ...b);

const FORMS = 'Forms & Registers' as const;

const permitHazards = (pr: Profile) =>
  ['hotwork', 'confined', 'height', 'excavation', 'lifting', 'electrical'].filter((k) => has(pr, k));

/* ------------------------------------------------------------------ */
/* Forms                                                                */
/* ------------------------------------------------------------------ */

export const sheFormDocs: DocTemplate[] = [
  /* F-06 ----------------------------------------------------------- */
  {
    id: 'F-06',
    title: 'Company Risk Inventory (RI&E) Register',
    type: 'register',
    category: FORMS,
    summary: 'Company-wide hazard register with risk scores, control measures and plan of action. Pre-filled with your high-risk activities.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-6.1.2', '45001-8.1.2'], vca: ['vca-2.1'] },
    build: (pr) => {
      const rows = [...applicableHazards(pr), ...GENERAL_HAZARDS];
      return sections(
        instructions(
          p(`This register is the core of the ${riskAssessmentTerm(pr)} of ${company(pr)} (method: PR-19). It has been pre-filled with the hazards that match your activities. For each row: confirm or adjust the hazard, score Likelihood (L) and Severity (S) from 1–5, calculate R = L × S, check the existing controls, and enter additional measures with an owner and deadline in the plan of action.`),
          note('Risk classes: 1–4 Low · 5–9 Medium · 10–16 High (TRA required) · 20–25 Very high (do not start).'),
        ),
        sec('details', 'Register details',
          header(['Version / date', 'Prepared by', 'Participants (employees involved)', 'Reviewed by (certified expert / OHS service, where required)', 'Approved by ' + director(pr) + ' (date / signature)', 'Next review date']),
        ),
        sec('register', 'Hazard register',
          table(
            ['No.', 'Activity / hazard', 'Possible harm', 'L', 'S', 'R', 'Existing control measures', 'Additional measures needed'],
            [
              ...rows.map((r, i) => [String(i + 1), r.hazard, r.harm, '', '', '', r.controls, '']),
              ...blankRows(8, 4).map((r, i) => [String(rows.length + i + 1), ...r.slice(1)]),
            ],
            [4, 22, 14, 4, 4, 4, 26, 22],
          ),
        ),
        sec('plan', 'Plan of action',
          table(['No.', 'Measure', 'Risk ref.', 'Owner', 'Deadline', 'Status / date completed'], blankRows(6, 10), [5, 35, 8, 17, 12, 23]),
          p('Open measures are transferred to the annual action plan (F-04) and reviewed monthly by the ' + qhse(pr) + '.'),
        ),
      );
    },
  },

  /* F-07 ----------------------------------------------------------- */
  {
    id: 'F-07',
    title: 'Task Risk Analysis (TRA)',
    type: 'form',
    category: FORMS,
    summary: 'Step-by-step analysis of a high-risk or non-routine task, signed by everyone carrying it out.',
    owner: (pr) => sup(pr),
    mandatory: true,
    refs: { iso45001: ['45001-6.1.2', '45001-8.1.2', '45001-5.4'], vca: ['vca-2.2'] },
    build: (pr) => sections(
      instructions(
        p(`Complete before high-risk, non-routine or permit-controlled work (see PR-19). Prepare the TRA with at least one person who will do the work. Discuss it with the whole crew before the start; everyone signs. Keep it at the workplace.`),
      ),
      sec('details', 'Task details',
        header(['Project / location', 'Task description', 'Date / planned duration', 'Prepared by (' + sup(pr) + ')', 'Crew members involved', 'Permits required (hot work, confined space, etc.)', 'Equipment / plant to be used', 'Reference documents (method statement, drawings, SDS)']),
      ),
      sec('steps', 'Task steps, hazards and measures',
        table(['No.', 'Task step', 'Hazards', 'L', 'S', 'R', 'Control measures', 'Responsible'], blankRows(8, 8).map((r, i) => [String(i + 1), ...r.slice(1)]), [4, 20, 20, 4, 4, 4, 30, 14]),
        note('Apply the hierarchy of controls: eliminate → substitute → engineering → organizational → PPE. Residual risk must be Medium (≤ 9) or lower before work starts.'),
      ),
      sec('checks', 'Pre-start checks',
        yesNo([
          'All crew members are competent and hold the required certificates for this task',
          'Required permits are issued and displayed',
          'Equipment has been inspected and is fit for use',
          'Required PPE is available and in good condition',
          'Emergency arrangements and rescue plan (if needed) are known',
          'Other trades / third parties in the area have been informed',
          'Weather conditions have been checked',
        ]),
        table(['Required PPE', 'Tick'], [
          ['Safety helmet', ''], ['Safety footwear (S3)', ''], ['High-visibility clothing', ''], ['Safety glasses / face shield', ''],
          ['Gloves (type: ……)', ''], ['Hearing protection', ''], ['Respiratory protection (type: ……)', ''], ['Fall arrest harness', ''], ['Other: ……', ''],
        ], [85, 15]),
      ),
      sec('approval', 'Approval and briefing',
        table(['Role', 'Name', 'Date', 'Signature'], [
          ['Prepared by (' + sup(pr) + ')', '', '', ''],
          ['Approved by (' + pm(pr) + ') – required for High risks', '', '', ''],
        ], [35, 25, 15, 25]),
        p('By signing, crew members confirm that the TRA has been explained to them and that they will work according to it:'),
        table(['Name', 'Company', 'Date', 'Signature'], blankRows(4, 8), [35, 25, 15, 25]),
      ),
    ),
  },

  /* F-08 ----------------------------------------------------------- */
  {
    id: 'F-08',
    title: 'LMRA Card (Last Minute Risk Analysis)',
    type: 'form',
    category: FORMS,
    summary: 'Pocket card for the "stop – think – act" check every worker performs before starting a task.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-6.1.2'], vca: ['vca-2.3', 'vca-4.2'] },
    build: (pr) => sections(
      instructions(
        p('Print double-sided and laminate (credit-card or A6 size). Every worker carries the card. Do the LMRA before every task, after a break and whenever the situation changes.'),
      ),
      sec('stop', '1. STOP',
        p('Take a moment before you start. Look around you.'),
      ),
      sec('think', '2. THINK – answer every question',
        yesNo([
          'Do I know exactly what I have to do, and have I read the TRA / work instruction?',
          'Am I trained and fit (not tired, not under the influence) for this task?',
          'Do I have the right tools and equipment, and are they inspected?',
          'Is my workplace safe: edges, openings, access, stability, lighting?',
          'Are there other people, trades, traffic or plant around me that could affect me (or that I could affect)?',
          'Are hazardous substances, dust, noise, electricity, pipes or cables involved, and are they controlled?',
          'Do I have the required permit(s)?',
          'Am I wearing the right PPE?',
          'Do I know what to do in an emergency, and where the escape route and first aid are?',
          'Are the weather conditions OK for this task?',
        ]),
      ),
      sec('act', '3. ACT',
        table(['Result', 'What to do'], [
          ['All answers YES', 'Start the work safely.'],
          ['A NO that you can fix yourself', 'Fix it first, then start.'],
          ['A NO that you cannot fix', `**DO NOT START.** Make the situation safe, inform your ${sup(pr)} and report it.`],
        ], [35, 65]),
        p(`**You have the right and the duty to stop unsafe work.** Management will always support you (POL-03).`),
        table(['Emergency', 'Number'], [
          ['Emergency services', emergencyNumber(pr)],
          [sup(pr), fill('phone')],
          [qhse(pr), fill('phone')],
          ['Site address', fill('address')],
        ], [50, 50]),
      ),
    ),
  },

  /* F-12 ----------------------------------------------------------- */
  {
    id: 'F-12',
    title: 'Workplace Inspection Checklist',
    type: 'form',
    category: FORMS,
    summary: 'SHE workplace inspection checklist tailored to your hazards, with findings and actions.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-9.1'], iso14001: ['14001-9.1'], vca: ['vca-8.1'] },
    build: (pr) => {
      const blocks: Block[] = [];
      const topic = (title: string, items: (string | false)[]) => {
        blocks.push(h(title), check(items));
      };
      topic('General and housekeeping', [
        'Site is fenced; access control and visitor registration in place',
        'Walkways and access routes are clear, even and lit',
        'Materials are stored stably; no tripping hazards',
        'Daily cleaning; waste is removed regularly',
        'Signs (PPE, prohibitions, emergency) are present',
        'Project SHE plan, TRAs and permits are available on site',
      ]);
      topic('People and behaviour', [
        'Everyone wears the required PPE correctly',
        'Workers can explain the risks of their task and the LMRA',
        `Required certificates (${vca(pr) ? 'B-VCA / VOL-VCA, ' : ''}specialist) are verified`,
        'Attendance list / site registration is up to date',
        'No signs of alcohol or drug use',
      ]);
      topic('Welfare and emergency', [
        'Canteen, toilets and washing facilities are clean and adequate',
        'First aid kit is complete and within date',
        'Fire extinguisher(s) present, accessible and inspected',
        'Trained first aider / responder present',
        'Emergency card with address, numbers and assembly point displayed',
      ]);
      topic('Tools and equipment', [
        'Electrical tools and cables are inspected (label within date)',
        'Guards on machines and tools are present and working',
        'Ladders and steps are in good condition, inspected and used correctly',
        'Lifting accessories are inspected and marked',
      ]);
      if (has(pr, 'height')) topic('Work at height', [
        'Edge protection on floors, roofs and openings (top rail, mid rail, toe board)',
        'Floor openings are covered and secured',
        'Scaffolds are inspected and tagged (green tag) before use',
        'MEWPs: operator trained, daily check done, harness where required',
        'Harness use: anchor point suitable, rescue plan available',
        'Exclusion zone below overhead work',
      ]);
      if (has(pr, 'excavation')) topic('Excavations', [
        'Utility drawings on site; cables located and marked',
        'Trench walls are supported or battered; no spoil at the edge',
        'Edge protection and safe access (ladder/steps) present',
        'Daily inspection of the excavation recorded',
      ]);
      if (has(pr, 'lifting')) topic('Lifting operations', [
        'Lift plan available for the lift',
        'Crane/telehandler inspection certificate valid; operator certified',
        'Exclusion zone set up; signaller appointed',
        'Wind speed within limits',
      ]);
      if (has(pr, 'hotwork')) topic('Hot work', [
        'Hot work permit issued and displayed',
        'Combustibles removed or covered; extinguisher within reach',
        'Fire watch arranged during and after the work',
        'Gas cylinders secured upright; flashback arrestors fitted',
      ]);
      if (has(pr, 'confined')) topic('Confined spaces', [
        'Entry permit issued; gas measurement recorded',
        'Ventilation running; attendant present outside',
        'Rescue equipment set up and tested',
      ]);
      if (has(pr, 'electrical')) topic('Electrical work', [
        'Installation isolated, locked out, tagged and tested dead',
        'Only qualified/authorised persons work on installations',
        'Temporary site distribution boards closed, with RCD, and inspected',
      ]);
      if (has(pr, 'substances') || has(pr, 'dust')) topic('Hazardous substances and dust', [
        'Safety data sheets / workplace instructions available',
        'Containers labelled; storage on drip trays; flammables in cabinet',
        'Wet cutting or extraction used for cutting/drilling stone and concrete',
        'Correct respiratory protection worn (FFP3/P3 where required)',
      ]);
      if (has(pr, 'asbestos')) topic('Asbestos', [
        'Asbestos survey available for the building',
        'No work in areas with suspect material not covered by the survey',
      ]);
      if (has(pr, 'noise')) topic('Noise and vibration', [
        'Hearing protection worn in noise zones (> 85 dB(A))',
        'Low-vibration tools used; trigger times limited',
      ]);
      if (has(pr, 'plant')) topic('Plant and traffic', [
        'Traffic routes for vehicles and pedestrians separated',
        'Operators trained and authorised; daily checks done',
        'Reversing alarms/cameras working; signaller present where needed',
        'Traffic management on public roads in accordance with the plan',
      ]);
      if (has(pr, 'manual')) topic('Physical load', [
        'Lifting aids available and used for heavy items',
        'Work at a good height where possible; knee protection for floor work',
      ]);
      if (has(pr, 'demolition')) topic('Demolition', [
        'Demolition plan available and followed',
        'Exclusion zones and temporary supports in place',
      ]);
      if (has(pr, 'water')) topic('Work near water', [
        'Life jackets worn; ring buoy and rescue line available',
        'Nobody working alone near water',
      ]);
      if (envScope(pr)) topic('Environment', [
        'Waste separated into labelled containers; no overflow',
        'Hazardous waste stored separately and closed',
        'Fuel stored in bunded/double-walled tank; refuelling on drip tray',
        'Spill kit present and complete',
        'Dust and noise controlled; drains protected',
        'Waste transport documents present',
      ]);
      return sections(
        instructions(
          p(`Use for the weekly inspection by the ${sup(pr)}, the monthly inspection by the ${pm(pr)} and independent inspections by the ${qhse(pr)} (PR-20). Walk the whole site, including subcontractor work areas. Tick each item; record every "Not OK" in the findings table with an action. Imminent danger: stop the work immediately.`),
        ),
        sec('details', 'Inspection details',
          header(['Project / location', 'Date and time', 'Inspector (name / role)', 'Accompanied by', 'Number of workers on site (own / subcontractors)', 'Weather']),
        ),
        sec('checklist', 'Checklist', ...blocks),
        sec('findings', 'Findings and actions',
          table(['No.', 'Finding (location, photo ref.)', 'Class A/B/C', 'Action', 'Owner', 'Deadline', 'Done (date)'], blankRows(7, 8), [5, 30, 8, 25, 12, 10, 10]),
          note('A = immediate danger: stop / fix now · B = fix within 24 hours · C = fix within 1 week.'),
        ),
        sec('score', 'Score and positive observations',
          table(['Number of items OK', 'Number Not OK', 'Score (% OK)'], [['', '', '']]),
          p('Positive observations (recognise good behaviour):'),
          table(['Observation'], blankRows(1, 3)),
        ),
        sec('signature', 'Sign-off', sign('Inspector', sup(pr) + ' (findings received)')),
      );
    },
  },

  /* F-13 ----------------------------------------------------------- */
  {
    id: 'F-13',
    title: 'Management Site Visit Report',
    type: 'form',
    category: FORMS,
    summary: 'Report of a management safety walk: conversations with workers, observations, recognition and actions.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: { iso45001: ['45001-5.1', '45001-5.4'], vca: ['vca-1.4', 'vca-4.2', 'vca-8.1'] },
    build: (pr) => sections(
      instructions(
        p(`Management site visits show visible leadership (PR-20, PL-01). Spend at least 30 minutes on site. Focus on **conversations** with workers rather than only checking conditions: ask open questions, listen, recognise good behaviour and agree improvements together.`),
      ),
      sec('details', 'Visit details',
        header(['Project / location', 'Date and duration', 'Visited by (name / role)', 'Accompanied by (' + sup(pr) + ' / ' + pm(pr) + ')', 'Number of workers spoken to']),
      ),
      sec('conversation', 'Conversation with workers – suggested questions',
        ul(
          'What are you working on today, and what is the most dangerous part of it?',
          'What could go wrong, and what have you done to prevent it?',
          'Did you do an LMRA? Did you ever stop work because it was unsafe? How did that go?',
          'Do you have everything you need (time, tools, information, PPE) to work safely?',
          'Is there anything that annoys you or makes safe working difficult?',
          'If you were the boss, what would you change first?',
        ),
        table(['Worker / company', 'Topic discussed', 'What they said / suggested'], blankRows(3, 5), [25, 30, 45]),
      ),
      sec('observations', 'Observations',
        table(['Theme', 'Positive', 'Needs improvement'], [
          ['Behaviour and PPE', '', ''],
          ['Planning and preparation (TRA, permits)', '', ''],
          ['Workplace conditions', '', ''],
          ['Housekeeping and environment', '', ''],
          ['Cooperation with subcontractors / other trades', '', ''],
          ['Safety culture (openness, reporting, stop work)', '', ''],
        ], [30, 35, 35]),
      ),
      sec('actions', 'Agreed actions',
        table(['No.', 'Action', 'Owner', 'Deadline', 'Done'], blankRows(5, 5), [5, 50, 20, 13, 12]),
      ),
      sec('feedback', 'Recognition and feedback',
        p('Who was recognised for good work and how? How was feedback given to the crew at the end of the visit?'),
        table(['Notes'], blankRows(1, 3)),
      ),
      sec('signature', 'Sign-off', sign('Visited by', 'Copy to ' + qhse(pr))),
    ),
  },

  /* F-14 ----------------------------------------------------------- */
  {
    id: 'F-14',
    title: 'Incident Report',
    type: 'form',
    category: FORMS,
    summary: 'Initial report of an accident, near miss, unsafe situation, damage or environmental incident.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-10.2'], iso14001: ['14001-10.2'], vca: ['vca-12.1'] },
    build: (pr) => sections(
      instructions(
        p(`Complete within 24 hours (PR-21). Serious incidents must be reported by phone immediately to the ${sup(pr)}, ${qhse(pr)} and ${director(pr)}. Do not record medical details beyond what is needed for classification.`),
      ),
      sec('details', 'General',
        header(['Project / location (exact)', 'Date and time of incident', 'Reported by (name / company / phone)', 'Date of report', sup(pr) + ' responsible']),
      ),
      sec('type', 'Type of incident (tick)',
        table(['Type', 'Tick', 'Type', 'Tick'], [
          ['Fatality', '', 'Near miss', ''],
          ['Lost Time Injury (LTI)', '', 'Unsafe situation', ''],
          ['Restricted Work Case', '', 'Unsafe act', ''],
          ['Medical Treatment Case', '', 'Environmental incident (spill, emission)', ''],
          ['First Aid Case', '', 'Property / equipment damage', ''],
          ['Occupational illness (suspected)', '', 'Cable / pipe strike', ''],
        ], [38, 12, 38, 12]),
      ),
      sec('description', 'What happened?',
        p('Describe what happened, the task being performed, the sequence of events and the conditions (weather, lighting, equipment). Add a sketch or photos.'),
        table(['Description'], blankRows(1, 6)),
      ),
      sec('injured', 'Injured person(s) (if applicable)',
        table(['Field', 'Details'], [
          ['Name', ''], ['Employer (own / temporary agency / subcontractor)', ''], ['Job / function', ''],
          ['Nature of injury and body part', ''], ['First aid given by', ''], ['Referred to doctor / hospital', ''],
          ['Expected to be absent from work the next shift? (yes/no)', ''],
        ], [45, 55]),
      ),
      sec('witnesses', 'Witnesses',
        table(['Name', 'Company', 'Phone'], blankRows(3, 3), [40, 35, 25]),
      ),
      sec('immediate', 'Immediate actions taken',
        table(['Action', 'By whom', 'When'], blankRows(3, 4), [55, 25, 20]),
      ),
      sec('notifications', 'Notifications',
        table(['Notified', 'Name', 'Date / time'], [
          [sup(pr), '', ''], [qhse(pr), '', ''], [director(pr), '', ''], ['Client / main contractor', '', ''],
          [isNL(pr) ? 'Labour inspectorate (Arbowet art. 9)' : isUK(pr) ? 'HSE (RIDDOR)' : 'Labour inspectorate', '', ''],
          pr.usesTempWorkers ? ['Temporary employment agency', '', ''] : ['Insurer', '', ''],
        ], [40, 35, 25]),
      ),
      sec('classification', 'To be completed by ' + qhse(pr),
        header(['Final classification', 'High potential (HiPo)? yes / no', 'Investigation level (1 / 2 / 3)', 'Lost days (to be updated)', 'Registered in F-16 on (date)']),
        p('Level 1 – short analysis (5 × Why):'),
        table(['Why?', 'Answer'], [['1', ''], ['2', ''], ['3', ''], ['4', ''], ['5', '']], [10, 90]),
      ),
      sec('signature', 'Sign-off', sign('Reported by', sup(pr))),
    ),
  },

  /* F-15 ----------------------------------------------------------- */
  {
    id: 'F-15',
    title: 'Incident Investigation Report',
    type: 'form',
    category: FORMS,
    summary: 'Level 2/3 investigation: timeline, direct and underlying causes, corrective actions, effectiveness and lessons learned.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-10.2', '45001-5.4'], iso14001: ['14001-10.2'], vca: ['vca-12.2'] },
    build: (pr) => sections(
      instructions(
        p(`Use for Level 2 and Level 3 investigations (PR-21). The aim is to learn, not to blame. Include at least one worker in the investigation team. Deadline: 10 working days (Level 2) / 30 days (Level 3).`),
      ),
      sec('details', 'Incident and team',
        header(['Incident report no. / date of incident', 'Project / location', 'Classification and level', 'Investigation lead', 'Team members (incl. worker representative)', 'Date of investigation']),
      ),
      sec('facts', 'Facts collected',
        table(['Source', 'Collected (yes/no)', 'Notes'], [
          ['Site visit and photos', '', ''], ['Interviews with people involved', '', ''], ['Witness statements', '', ''],
          ['TRA / method statement / permits', '', ''], ['Training records and certificates', '', ''],
          ['Equipment inspection records', '', ''], ['Previous inspections / similar incidents', '', ''],
        ], [40, 15, 45]),
      ),
      sec('timeline', 'Sequence of events',
        table(['Time', 'Event'], blankRows(2, 8), [15, 85]),
      ),
      sec('causes', 'Cause analysis',
        h('Direct cause(s)'),
        table(['What directly caused the incident (unsafe act / unsafe condition)?'], blankRows(1, 3)),
        h('Underlying causes'),
        table(['Category', 'Contributing factors found'], [
          ['People (competence, fatigue, communication, behaviour)', ''],
          ['Equipment and materials', ''],
          ['Method / procedure / TRA', ''],
          ['Work environment (weather, space, lighting, other trades)', ''],
          ['Organization (planning, time pressure, supervision, resources)', ''],
          ['Culture (rules accepted? stop-work used? reporting?)', ''],
        ], [40, 60]),
        h('5 × Why'),
        table(['Why?', 'Answer'], [['1', ''], ['2', ''], ['3', ''], ['4', ''], ['5', '']], [10, 90]),
        h('Root cause(s)'),
        table(['Root cause'], blankRows(1, 3)),
      ),
      sec('actions', 'Corrective and preventive actions',
        table(['No.', 'Action (hierarchy of controls)', 'Addresses cause', 'Owner', 'Deadline', 'Completed'], blankRows(6, 6), [5, 35, 15, 17, 13, 15]),
        yesNo([
          `Does the ${riskAssessmentTerm(pr)} need updating?`,
          'Do TRAs, procedures or work instructions need updating?',
          'Is additional training or instruction needed?',
          'Could this happen on other projects? (share the lesson)',
        ]),
      ),
      sec('effectiveness', 'Effectiveness check',
        header(['Checked by / date', 'Method (inspection, observation, interview)', 'Effective? yes / no – if no: new action']),
      ),
      sec('lessons', 'Lessons learned and communication',
        table(['Key lesson', 'Shared via (toolbox / safety alert / meeting)', 'Date'], blankRows(3, 3), [50, 30, 20]),
        p('Feedback given to the person who reported the incident on (date): ' + fill('date')),
      ),
      sec('approval', 'Approval', sign('Investigation lead', director(pr))),
    ),
  },

  /* F-16 ----------------------------------------------------------- */
  {
    id: 'F-16',
    title: 'Incident Statistics & LTI Register',
    type: 'register',
    category: FORMS,
    summary: 'Monthly hours worked, incidents by category and LTI frequency, with a three-year overview.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-9.1'], vca: ['vca-12.3'] },
    build: (pr) => {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const year = new Date(pr.issueDate || Date.now()).getFullYear();
      return sections(
        instructions(
          p(`Update monthly (PR-21). Hours worked come from the payroll/time registration${pr.usesTempWorkers ? ' and the invoices of temporary employment agencies' : ''}. ${vca(pr) ? 'VCA requires statistics for at least the last three calendar years. ' : ''}${pr.usesSubcontractors ? 'Record subcontractor incidents on our projects in the separate table.' : ''}`),
        ),
        sec('formulas', 'Definitions and formulas',
          table(['Indicator', 'Formula'], [
            ['LTI frequency (LTIF)', 'LTIs × 1,000,000 ÷ hours worked'],
            ['TRIF', '(Fatalities + LTI + RWC + MTC) × 1,000,000 ÷ hours worked'],
            ['Severity rate', 'Lost calendar days × 1,000,000 ÷ hours worked'],
            ['Cumulative (rolling 12 months)', 'Use the totals of the last 12 months for both numerator and hours'],
          ], [35, 65]),
          note('Example: 2 LTIs in a year with 85,000 hours worked → LTIF = 2 × 1,000,000 ÷ 85,000 = 23.5'),
        ),
        sec('monthly', `Monthly register ${year} – own employees${pr.usesTempWorkers ? ' and temporary workers' : ''}`,
          table(
            ['Month', 'Hours own staff', pr.usesTempWorkers ? 'Hours temps' : 'Other hours', 'Fatal', 'LTI', 'RWC', 'MTC', 'FAC', 'Lost days', 'Near misses', 'Unsafe sit./acts', 'Env. incidents', 'LTIF (12 m)'],
            [...months.map((m) => [m, '', '', '', '', '', '', '', '', '', '', '', '']), ['**Total**', '', '', '', '', '', '', '', '', '', '', '', '']],
          ),
        ),
        pr.usesSubcontractors && sec('subcontractors', `Subcontractor incidents on ${company(pr)} projects`,
          table(['Month', 'Subcontractor', 'Hours (if known)', 'LTI', 'RWC', 'MTC', 'FAC', 'Near misses'], blankRows(8, 6)),
        ),
        sec('overview', 'Three-year overview',
          table(['Year', 'Hours worked', 'Fatal', 'LTI', 'RWC', 'MTC', 'Lost days', 'LTIF', 'TRIF', 'Near misses reported'], [
            [String(year - 2), '', '', '', '', '', '', '', '', ''],
            [String(year - 1), '', '', '', '', '', '', '', '', ''],
            [String(year), '', '', '', '', '', '', '', '', ''],
          ]),
        ),
        sec('analysis', 'Annual trend analysis',
          p('Summarise at least once a year: trends in frequency and severity, most common incident types and causes, activities and projects involved, effect of measures taken, and conclusions for the action plan (input for PR-29 Management Review).'),
          table(['Analysis and conclusions'], blankRows(1, 5)),
        ),
      );
    },
  },

  /* F-21 ----------------------------------------------------------- */
  {
    id: 'F-21',
    title: 'Hazardous Substances Register',
    type: 'register',
    category: FORMS,
    summary: 'Inventory of hazardous products and generated substances with hazards, storage, SDS dates and control measures.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-8.1.2', '45001-6.1.2'], iso14001: ['14001-8.1'], vca: ['vca-6.1', 'vca-9.1'] },
    appliesTo: (pr) => has(pr, 'substances') || has(pr, 'dust') || has(pr, 'asbestos') || envScope(pr),
    build: (pr) => {
      const rows: (string[] | false)[] = [
        ['Cement / mortar / concrete (wet)', 'Skin and eye damage (H315, H318, H317)', 'Mixing, masonry, concreting', 'No', 'Gloves (nitrile-coated), safety glasses, washing facilities'],
        ['Diesel fuel', 'Flammable, harmful, toxic to aquatic life (H226, H304, H332, H351, H411)', 'Plant and generators', 'Yes (H351)', 'Bunded tank, refuelling on drip tray, spill kit'],
        ['Petrol (small equipment)', 'Highly flammable, carcinogenic (H224, H340, H350)', 'Saws, compactors', 'Yes', 'Approved jerrycans, ventilated storage, no ignition sources'],
        ['Mould release oil / form oil', 'Skin irritation; environmental', 'Formwork', 'No', 'Gloves, apply with low-pressure sprayer, drip tray'],
        ['PU foam (aerosol)', 'Isocyanates – respiratory sensitiser (H334, H317), extremely flammable aerosol', 'Installation of frames, sealing', 'Check SDS', 'Ventilation, gloves, glasses; no use by sensitised persons'],
        ['Sealants and adhesives (solvent-based)', 'Flammable, irritant', 'Finishing, roofing', 'Check SDS', 'Prefer solvent-free products; ventilation; gloves'],
        (does(pr, 'finishing') || has(pr, 'substances')) && ['Paints, primers, thinners', 'Flammable, irritant, harmful (solvents)', 'Painting', 'Check SDS', 'Water-based where possible; ventilation; gloves; respiratory protection A2/P2 for spraying'],
        (has(pr, 'substances') || does(pr, 'structural') || does(pr, 'finishing')) && ['Epoxy resins and hardeners', 'Skin sensitiser (H317), corrosive', 'Coatings, anchoring, floors', 'Check SDS', 'Nitrile gloves, coveralls, eye protection; no skin contact'],
        does(pr, 'roofing') && ['Bitumen and primers', 'Burns (hot), fumes, flammable primers', 'Roofing', 'Check SDS', 'Torch-on under hot work permit; ventilation'],
        has(pr, 'hotwork') && ['Welding fumes (generated)', 'Carcinogenic (welding fume), metal fume fever', 'Welding, cutting', 'Yes', 'Fume extraction at source, P3 respiratory protection'],
        has(pr, 'hotwork') && ['Propane / acetylene / oxygen (gas cylinders)', 'Extremely flammable gas, gas under pressure', 'Hot work, roofing', 'No', 'Upright, secured, ventilated storage, flashback arrestors'],
        (has(pr, 'dust') || does(pr, 'general') || does(pr, 'demolition')) && ['Respirable crystalline silica (generated)', 'Silicosis, lung cancer', 'Cutting, drilling, grinding, demolition', 'Yes', 'Wet working / on-tool extraction, FFP3, no dry sweeping'],
        (has(pr, 'dust') || does(pr, 'finishing')) && ['Wood dust (generated)', 'Hardwood dust carcinogenic, irritant', 'Sawing, sanding', 'Yes (hardwood)', 'Extraction, vacuum cleaning, P2/P3 mask'],
        has(pr, 'plant') && ['Diesel engine exhaust (generated)', 'Carcinogenic', 'Plant in enclosed spaces', 'Yes', 'Electric equipment indoors, ventilation, Stage V engines'],
        has(pr, 'asbestos') && ['Asbestos (existing buildings)', 'Mesothelioma, asbestosis, lung cancer', 'Renovation, demolition', 'Yes', 'Asbestos survey; removal only by certified specialists'],
      ];
      const list = rows.filter(Boolean) as string[][];
      return sections(
        instructions(
          p(`Keep this register up to date (PR-24). It has been pre-filled with typical products and generated substances for your activities. Replace the generic entries with your actual products (brand name, supplier) and check the hazard statements against the current safety data sheet (SDS). Products with CMR properties need a documented substitution check and registration of exposed employees.`),
        ),
        sec('register', 'Register',
          table(
            ['Product / substance', 'Hazards (H-statements)', 'Use / location', 'CMR?', 'Control measures and PPE', 'Supplier', 'Max. qty stored', 'SDS date'],
            [...list.map((r) => [...r, '', '', '']), ...blankRows(8, 5)],
            [16, 18, 13, 6, 22, 9, 8, 8],
          ),
          note('H-statements shown are typical examples; always use those in the SDS of the specific product.'),
        ),
        sec('cmr', 'Substitution check for CMR substances',
          table(['Product', 'Alternative considered', 'Why substitution is (not) possible', 'Date / by'], blankRows(4, 4), [20, 25, 40, 15]),
        ),
        sec('review', 'Annual review',
          header(['Reviewed by / date', 'Products added', 'Products removed and disposed of', 'Next review']),
        ),
      );
    },
  },

  /* F-22 ----------------------------------------------------------- */
  {
    id: 'F-22',
    title: 'Environmental Aspects Register',
    type: 'register',
    category: FORMS,
    summary: 'Pre-filled register of environmental aspects and impacts with significance scoring and controls.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso14001: ['14001-6.1.2', '14001-8.1'], vca: ['vca-6.1'] },
    appliesTo: (pr) => envScope(pr),
    build: (pr) => {
      type Row = [activity: string, aspect: string, impact: string, cond: string, s: number, f: number, legal: boolean, controls: string];
      const rows: (Row | false)[] = [
        ['Plant, generators, vehicles', 'Fuel combustion (diesel)', 'CO₂ (climate change), NOx and particulate emissions', 'N', 3, 5, true, 'Stage V / electric equipment, no idling, fuel monitoring, eco-driving'],
        ['Fuel storage and refuelling', 'Leaks and spills of diesel/oil', 'Soil and groundwater contamination', 'A/E', 4, 2, true, 'Bunded tanks, drip trays, spill kits, refuelling rules (PR-26)'],
        ['All site work', 'Generation of construction waste', 'Use of landfill and incineration, loss of resources', 'N', 3, 5, true, 'Waste separation, take-back of packaging, ordering accurately'],
        ['All site work', 'Generation of hazardous waste (paint, oils, aerosols)', 'Soil and water contamination if disposed of incorrectly', 'N', 4, 3, true, 'Separate hazardous waste box, licensed collector, transport documents'],
        (does(pr, 'demolition') || has(pr, 'dust') || does(pr, 'general')) && ['Cutting, demolition, earthworks', 'Dust emissions', 'Air quality, nuisance to neighbours', 'N', 3, 4, true, 'Wet working, extraction, covering stockpiles, cleaning roads'],
        ['Machinery and power tools', 'Noise', 'Nuisance to neighbours, disturbance of wildlife', 'N', 3, 4, true, 'Working hours, low-noise equipment, informing neighbours'],
        (does(pr, 'civil') || does(pr, 'groundworks') || does(pr, 'demolition') || has(pr, 'plant')) && ['Piling, compaction, demolition', 'Vibration', 'Damage to buildings, nuisance', 'N', 4, 2, true, 'Pre-condition surveys, vibration monitoring, alternative methods'],
        ['Use of materials', 'Consumption of concrete, steel, timber, insulation', 'Depletion of resources, embodied carbon', 'N', 3, 5, false, 'Material efficiency, recycled/certified materials (e.g. FSC/PEFC timber), lower-carbon concrete where specified'],
        (has(pr, 'excavation') || does(pr, 'groundworks') || does(pr, 'roads')) && ['Excavation and soil transport', 'Moving (contaminated) soil', 'Spreading of contamination', 'N/A', 4, 3, true, 'Soil investigation, notifications, certified transport and processing'],
        (has(pr, 'excavation') || does(pr, 'civil') || does(pr, 'groundworks')) && ['Dewatering', 'Groundwater extraction and discharge', 'Lowering of groundwater, pollution of surface water', 'N', 3, 2, true, 'Permit/notification, monitoring, settlement tanks'],
        ['Concrete and painting work', 'Washing out tools and mixers', 'Pollution of drains and surface water', 'N', 3, 3, true, 'Designated washout area, drain covers'],
        ['Work near green areas', 'Removal or damage of trees and habitats', 'Loss of biodiversity, disturbance of protected species', 'N', 3, 2, true, 'Quick scan for protected species, tree protection, avoid nesting season'],
        isNL(pr) && ['Plant near Natura 2000 areas', 'Nitrogen emissions (NOx/NH₃)', 'Nitrogen deposition on protected habitats', 'N', 4, 2, true, 'AERIUS calculation, electric equipment, permit where required'],
        ['Office and site facilities', 'Energy consumption (electricity, gas, generators)', 'CO₂ emissions', 'N', 2, 5, false, 'Grid connection instead of generators, efficient site cabins, green electricity'],
        ['Site lighting', 'Light emission at night', 'Nuisance, disturbance of wildlife', 'N', 2, 3, false, 'Directed lighting, switch-off times'],
        has(pr, 'hotwork') && ['Hot work', 'Fire', 'Air pollution, damage', 'E', 5, 1, false, 'Hot work permit, fire watch, extinguishers'],
        has(pr, 'asbestos') && ['Renovation / demolition', 'Release of asbestos fibres', 'Health of workers and public, contamination', 'A/E', 5, 2, true, 'Survey, certified removal, stop-work rule'],
        pr.hasWorkshopOrYard && ['Yard / workshop', 'Storage of materials, maintenance of equipment', 'Soil contamination, waste', 'N', 3, 3, true, 'Paved/bunded storage, waste separation'],
      ];
      const list = (rows.filter(Boolean) as Row[]).map((r, i) => {
        const score = r[4] * r[5];
        const sig = score >= 12 || r[6] ? 'Yes' : 'No';
        return [String(i + 1), r[0], r[1], r[2], r[3], String(r[4]), String(r[5]), String(score), r[6] ? 'Y' : 'N', sig, r[7]];
      });
      return sections(
        instructions(
          p(`This register supports PR-25. It has been pre-filled with typical aspects of your activities with **indicative** scores. Review each row with your team, adjust the scores to your situation and add missing aspects. Condition: N = normal, A = abnormal, E = emergency. Significant if S × F ≥ 12, if a legal requirement applies (L = Y), if interested parties have raised concerns, or if severity in an emergency is 5.`),
        ),
        sec('details', 'Register details',
          header(['Version / date', 'Prepared by', 'Approved by ' + director(pr), 'Next review']),
        ),
        sec('register', 'Aspects and impacts',
          table(
            ['No.', 'Activity', 'Aspect', 'Impact', 'Cond.', 'S', 'F', 'S×F', 'L', 'Significant', 'Operational controls'],
            [...list, ...blankRows(11, 4).map((r, i) => [String(list.length + i + 1), ...r.slice(1)])],
            [4, 13, 14, 16, 5, 4, 4, 5, 4, 8, 23],
          ),
        ),
        sec('life-cycle', 'Life-cycle perspective',
          table(['Life-cycle stage', 'How we can control or influence it'], [
            ['Design / material choice', `${pr.doesDesign ? 'In our own designs: material efficiency, low-carbon and recyclable materials, design for disassembly.' : 'Propose alternatives to the client where we see environmental benefits.'}`],
            ['Procurement', 'Environmental criteria for suppliers and subcontractors (PR-15): clean equipment, certified timber, take-back of packaging.'],
            ['Transport', 'Combine deliveries, local suppliers, efficient logistics.'],
            ['Construction', 'Operational controls in this register.'],
            ['Use and maintenance', 'Quality of execution (insulation, airtightness) affects energy use of the building; handover information for maintenance.'],
            ['End of life', 'Selective demolition, reuse and recycling of materials.'],
          ], [25, 75]),
        ),
      );
    },
  },

  /* F-23 ----------------------------------------------------------- */
  {
    id: 'F-23',
    title: 'Waste Register',
    type: 'register',
    category: FORMS,
    summary: 'Log of waste disposals with waste codes, quantities, carriers, processors and transport document numbers.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso14001: ['14001-8.1', '14001-9.1'], vca: ['vca-6.1'] },
    appliesTo: (pr) => envScope(pr),
    build: (pr) => sections(
      instructions(
        p(`Register every waste collection (PR-26). The ${sup(pr)} sends the transport document to the office; the ${qhse(pr)} enters it here. Report quantities per stream and the separation rate each quarter.`),
      ),
      sec('codes', 'Common European waste codes (EWC / Eural) for construction',
        table(['Code', 'Description'], [
          ['17 01 01', 'Concrete'],
          ['17 01 07', 'Mixtures of concrete, bricks, tiles and ceramics (non-hazardous)'],
          ['17 02 01', 'Wood'],
          ['17 02 02', 'Glass'],
          ['17 02 03', 'Plastic'],
          ['17 03 02', 'Bituminous mixtures not containing coal tar'],
          ['17 03 01*', 'Bituminous mixtures containing coal tar (hazardous)'],
          ['17 04 05', 'Iron and steel'],
          ['17 04 11', 'Cables (not containing oil, coal tar or other hazardous substances)'],
          ['17 05 04', 'Soil and stones (non-hazardous)'],
          ['17 06 04', 'Insulation materials (non-hazardous)'],
          ['17 06 05*', 'Construction materials containing asbestos (hazardous)'],
          ['17 08 02', 'Gypsum-based construction materials (non-hazardous)'],
          ['17 09 04', 'Mixed construction and demolition waste (non-hazardous)'],
          ['15 01 01', 'Paper and cardboard packaging'],
          ['15 01 10*', 'Packaging containing residues of hazardous substances'],
          ['15 02 02*', 'Absorbents and wiping cloths contaminated by hazardous substances'],
          ['13 02 05*', 'Mineral non-chlorinated engine, gear and lubricating oils'],
          ['08 01 11*', 'Waste paint and varnish containing organic solvents'],
        ], [15, 85]),
        note('* = hazardous waste. Always check the code with your waste collector.'),
      ),
      sec('register', 'Waste collections',
        table(
          ['Date', 'Project', 'Waste stream', 'EWC code', 'Quantity (t / m³)', 'Carrier', 'Processor', 'Document no.'],
          blankRows(8, 15),
          [9, 14, 14, 9, 10, 15, 15, 14],
        ),
      ),
      sec('summary', 'Quarterly summary',
        table(['Quarter', 'Total waste (t)', 'Mixed / residual waste (t)', 'Hazardous waste (t)', 'Separation rate (%)', 'Target (%)'], [
          ['Q1', '', '', '', '', ''], ['Q2', '', '', '', '', ''], ['Q3', '', '', '', '', ''], ['Q4', '', '', '', '', ''], ['**Year**', '', '', '', '', ''],
        ]),
        p('Separation rate = (total waste − mixed/residual waste) ÷ total waste × 100%.'),
      ),
    ),
  },

  /* F-24 ----------------------------------------------------------- */
  {
    id: 'F-24',
    title: 'Emergency Drill Report',
    type: 'form',
    category: FORMS,
    summary: 'Evaluation of an emergency or evacuation drill: scenario, timings, observations and improvement actions.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: { iso45001: ['45001-8.2'], iso14001: ['14001-8.2'], vca: ['vca-7.2'] },
    build: (pr) => sections(
      instructions(
        p(`Use for every drill (PR-22): evacuation, first aid, fire, rescue from height, confined space rescue or spill response. Appoint an observer who does not take part in the response. Discuss the results with participants immediately after the drill.`),
      ),
      sec('details', 'Drill details',
        header(['Location / project', 'Date and start time', 'Scenario', 'Announced / unannounced', 'Drill leader', 'Observer(s)', 'Number of participants', 'External parties involved (fire brigade, main contractor)']),
      ),
      sec('timeline', 'Timings',
        table(['Moment', 'Time', 'Target', 'Achieved?'], [
          ['Alarm raised', '', '–', ''],
          ['Responders on the scene', '', fill('e.g. 3 min'), ''],
          ['Emergency services called (simulated)', '', fill('e.g. 2 min'), ''],
          ['Evacuation complete / everyone at assembly point', '', fill('e.g. 5 min'), ''],
          ['Head count complete', '', fill('e.g. 7 min'), ''],
          ['Casualty rescued / spill contained (if applicable)', '', has(pr, 'height') ? '≤ 15 min for suspended person' : fill('target'), ''],
          ['All clear', '', '–', ''],
        ], [45, 15, 25, 15]),
      ),
      sec('evaluation', 'Evaluation',
        table(['Aspect', 'Went well', 'To improve'], [
          ['Raising the alarm and communication', '', ''],
          ['Action by responders (' + (isNL(pr) ? 'BHV / ' : '') + 'first aid)', '', ''],
          ['Evacuation routes and assembly point', '', ''],
          ['Head count and attendance list', '', ''],
          ['Emergency equipment (first aid kit, AED, extinguisher, spill kit, rescue kit)', '', ''],
          ['Guiding emergency services to the site', '', ''],
          ['Behaviour of employees and subcontractors', '', ''],
        ], [40, 30, 30]),
      ),
      sec('actions', 'Improvement actions',
        table(['No.', 'Action', 'Owner', 'Deadline', 'Done'], blankRows(5, 5), [5, 50, 20, 13, 12]),
      ),
      sec('participants', 'Participants',
        table(['Name', 'Company / role', 'Signature'], blankRows(3, 8), [40, 35, 25]),
      ),
      sec('signature', 'Sign-off', sign('Drill leader', qhse(pr))),
    ),
  },

  /* F-25 ----------------------------------------------------------- */
  {
    id: 'F-25',
    title: 'Permit to Work',
    type: 'form',
    category: FORMS,
    summary: 'General permit to work with specific checklists for the high-risk activities you perform (hot work, confined space, height, excavation, lifting, electrical).',
    owner: (pr) => qhse(pr),
    mandatory: false,
    refs: { iso45001: ['45001-8.1', '45001-8.1.2'], vca: ['vca-2.2'] },
    appliesTo: (pr) => sheScope(pr) && permitHazards(pr).length > 0,
    build: (pr) => {
      const hz = permitHazards(pr);
      const specific: Record<string, [string, (string | false)[]]> = {
        hotwork: ['Hot work', [
          'Is there no alternative cold method?',
          'Combustible materials removed within 10 m or covered with fire blankets',
          'Openings, gaps and cavities through which sparks can travel are sealed',
          'Suitable fire extinguisher(s) at the workplace',
          'Fire watch appointed: during the work and at least 60 minutes afterwards',
          'Smoke detection / sprinkler isolation arranged with the owner (if applicable)',
          'Gas cylinders secured, hoses and flashback arrestors checked',
          'Fire watch completed (time / name): ……',
        ]],
        confined: ['Confined space entry', [
          'Can entry be avoided?',
          'Space isolated (pipes blanked, energy locked out)',
          'Gas measurement before entry: O₂ …… % / LEL …… % / H₂S …… ppm / CO …… ppm',
          'Continuous gas monitoring during entry',
          'Forced ventilation running',
          'Attendant present at the entrance at all times, with communication',
          'Rescue plan and equipment (tripod, winch, breathing apparatus) ready and tested',
          'Entrants trained and medically fit',
        ]],
        height: ['Work at height', [
          'Collective protection (edge protection, scaffold, MEWP) is not possible: reason recorded',
          'Anchor points suitable and certified',
          'Harness and lanyard inspected; correct use known',
          'Rescue plan for a suspended person (rescue within 15 minutes)',
          'Area below closed off',
          'Weather / wind conditions acceptable',
        ]],
        excavation: ['Excavation / permit to dig', [
          isNL(pr) ? 'KLIC notification done and drawings on site (validity checked)' : 'Utility drawings obtained and on site',
          'Cables and pipes located with a cable locator and marked',
          'Trial holes dug by hand near services',
          'Support of excavation walls (shoring/battering) according to plan',
          'Edge protection and safe access',
          'Network operator contact numbers known',
        ]],
        lifting: ['Lifting operation', [
          'Lift plan prepared and approved (load, radius, ground bearing)',
          'Crane / equipment certificate valid; operator certified',
          'Lifting accessories inspected and suitable for the load',
          'Signaller appointed and communication agreed',
          'Exclusion zone set up; no one under the load',
          'Wind speed within limits (max …… m/s)',
          'Overhead power lines identified and distances observed',
        ]],
        electrical: ['Electrical isolation', [
          'Installation / circuit identified',
          'Isolated, locked out and tagged (lock no. ……)',
          'Tested dead with an approved voltage tester (tester proved before and after)',
          'Earthed where required',
          'Work performed by qualified/authorised person(s)' + (isNL(pr) ? ' (NEN 3140 appointment)' : ''),
          'Adjacent live parts shielded',
        ]],
      };
      const permitSections = hz.map((k) => sec(`permit-${k}`, `Specific checks – ${specific[k][0]}`, check(specific[k][1])));
      return sections(
        instructions(
          p(`A permit to work is required for the high-risk activities listed in PR-18. The permit is issued by an authorised issuer (${pm(pr)} / ${sup(pr)} or the client's permit system) and accepted by the person in charge of the work. It is valid for one shift at most and only for the work and location described. Display the permit at the workplace and close it out at the end of the work.`),
          note(`Applicable permit types for ${company(pr)}: ${hz.map((k) => specific[k][0]).join(', ')}. Where the client operates its own permit system (e.g. industrial sites), that system takes precedence.`),
        ),
        sec('general', 'Part A – Work description',
          header(['Permit no.', 'Project / exact location', 'Description of the work', 'Permit type(s)', 'Valid from (date / time)', 'Valid until (date / time)', 'Company carrying out the work', 'Number of workers', 'TRA reference (F-07)', 'Equipment to be used']),
        ),
        sec('general-checks', 'Part B – General precautions',
          check([
            'TRA prepared and discussed with the crew',
            'Workers competent and certificates checked',
            'Other trades in the area informed',
            'Isolations required (electrical, mechanical, pipelines): listed and in place',
            'Required PPE available',
            'Emergency arrangements known (emergency number ' + emergencyNumber(pr) + ', first aid, escape route)',
            'Barriers and signs in place',
          ]),
        ),
        ...permitSections,
        sec('issue', 'Part C – Issue and acceptance',
          table(['Role', 'Name', 'Date / time', 'Signature'], [
            ['Issuer: I confirm the workplace is prepared and the precautions are in place', '', '', ''],
            ['Acceptor (person in charge of the work): I have explained the permit to my crew', '', '', ''],
          ], [45, 20, 15, 20]),
        ),
        sec('extension', 'Part D – Extension (if allowed)',
          table(['New end time', 'Conditions checked again', 'Issuer signature', 'Acceptor signature'], blankRows(4, 2)),
        ),
        sec('closeout', 'Part E – Close-out / hand-back',
          check([
            'Work completed / stopped (strike out what does not apply)',
            'Workplace left clean and safe; tools and materials removed',
            'Isolations removed / equipment returned to service',
            'Fire watch completed (hot work)',
            'All persons out of the space (confined space)',
          ]),
          table(['Role', 'Name', 'Date / time', 'Signature'], [['Acceptor', '', '', ''], ['Issuer', '', '', '']], [30, 30, 20, 20]),
        ),
        sec('ol-note', 'Reminder',
          ol(
            'No permit = no work.',
            'If conditions change or an alarm sounds: stop, make safe, and the permit becomes invalid.',
            'Keep closed permits for at least 1 year in the project file.',
          ),
        ),
      );
    },
  },
];

