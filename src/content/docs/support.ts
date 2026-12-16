import type { DocTemplate, Profile } from '../../types';
import {
  company, director, envScope, fill, h, has, isBE, isDE, isNL, isUK, note, ol, p, pm, qhse,
  recordsSection, relatedSection, sec, sections, sheScope, small, sup, sysShort, table, ul, vca,
} from '../helpers';

/* Local helpers ----------------------------------------------------- */

const purpose = (text: string) => sec('purpose', 'Purpose', p(text));
const scope = (...text: string[]) => sec('scope', 'Scope', ...text.map((t) => p(t)));
const responsibilities = (rows: [string, string][]) =>
  sec('responsibilities', 'Responsibilities', table(['Role', 'Responsibility'], rows, [30, 70]));

/** Specialist certificates required for selected high-risk work. */
const specialistCerts = (pr: Profile): [string, string, string][] => {
  const rows: [string, string, string][] = [];
  const add = (cond: boolean, task: string, cert: string, validity: string) => {
    if (cond) rows.push([task, cert, validity]);
  };
  const nl = isNL(pr);
  const uk = isUK(pr);
  add(has(pr, 'height'), 'Use of mobile elevating work platforms (MEWP)', uk ? 'IPAF PAL card' : nl ? 'IPAF or VCA-registered "Hoogwerker" certificate' : 'IPAF PAL card or national equivalent', '5 years');
  add(has(pr, 'height') || pr.activities.includes('scaffolding'), 'Erecting / altering scaffolds', uk ? 'CISRS scaffolder card' : nl ? 'Steigerbouwer / Eerste Steigerbouwer (SSVV-registered)' : 'Recognised scaffolder qualification', 'per scheme');
  add(has(pr, 'height'), 'Working on roofs / with fall-arrest equipment', 'Fall-protection / harness user training', '3 years (refresher)');
  add(has(pr, 'lifting'), 'Crane operation', uk ? 'CPCS / NPORS operator card' : nl ? 'TCVT crane operator certificate' : 'National crane operator licence', 'per scheme');
  add(has(pr, 'lifting'), 'Slinging and signalling (banksman)', uk ? 'CPCS Slinger/Signaller' : nl ? 'TCVT Rigger / Hijsbegeleider' : 'Slinger/signaller training', 'per scheme');
  add(has(pr, 'plant'), 'Operating earth-moving plant, telehandlers, forklifts', uk ? 'CPCS / NPORS card per category' : nl ? 'Machinist certificate (e.g. VakmanschapsCertificaat/ Heftruck certificate)' : 'Operator certificate per machine type', 'per scheme');
  add(has(pr, 'confined'), 'Entry into confined spaces / gas measurement', nl ? 'Gasmeten (VCA-registered) & Werken in besloten ruimten' : 'Confined space entry & gas testing training', '3–5 years');
  add(has(pr, 'confined'), 'Confined-space attendant (mangatwacht)', nl ? 'Mangatwacht (VCA-registered)' : 'Top-man / attendant training', '3–5 years');
  add(has(pr, 'electrical') || pr.activities.includes('mep'), 'Electrical work', nl ? 'NEN 3140 Vakbekwaam / Voldoende onderricht persoon (VOP); appointed Installatieverantwoordelijke (IV) and Werkverantwoordelijke (WV)' : isBE(pr) ? 'BA4 / BA5 qualification (AREI)' : uk ? 'Recognised electrical qualification (e.g. JIB/ECS card) and authorised person appointment' : 'Electrically skilled / instructed person qualification', 'annual appointment review');
  add(has(pr, 'hotwork'), 'Hot work fire watch', nl ? 'Brandwacht (VCA-registered) where required' : 'Fire watch training', '3 years');
  add(has(pr, 'asbestos'), 'Asbestos removal / awareness', nl ? 'DAV / DTA certificate (only by SC-530 certified companies); asbestos awareness for others' : uk ? 'Licensed / non-licensed asbestos training (CAR 2012)' : 'Asbestos awareness and removal certificates per national law', 'annual refresher (UK) / per scheme');
  add(has(pr, 'excavation'), 'Excavation near underground services', nl ? 'Graafschade voorkomen (CROW 500) / KLIC instruction for machinists and supervisors' : uk ? 'HSG47 cable avoidance (CAT & Genny) training' : 'Cable avoidance tool training', '3 years');
  add(has(pr, 'plant') || pr.activities.includes('roads'), 'Traffic management on public roads', nl ? 'Veilig werken langs de weg (VWLW)' : uk ? 'NHSS 12D / Chapter 8 traffic management training' : 'Road-works traffic management training', 'per scheme');
  add(true, 'First aid / emergency response', nl ? 'BHV (Bedrijfshulpverlening) certificate' : 'First aid at work certificate', '1 year (refresher)');
  return rows;
};

/* Inspection intervals for PR-10 */
const inspectionRows = (pr: Profile): string[][] => {
  const nl = isNL(pr);
  const uk = isUK(pr);
  const rows: (string[] | false)[] = [
    ['Portable electrical tools and extension leads', nl ? 'Inspection per NEN 3140 / NEN-EN 50699 by an instructed or skilled person' : uk ? 'PAT / inspection per IET Code of Practice, PUWER' : isDE(pr) ? 'Prüfung per DGUV Vorschrift 3' : 'Electrical safety test by competent person', 'At least every 6 months on construction sites (3 months for heavy use)', 'Coloured sticker / label with next date'],
    ['Ladders and stepladders', 'Visual inspection by user before use; documented inspection', 'Before use + every 12 months (documented)', 'Label with inspection date'],
    has(pr, 'lifting') && ['Lifting accessories (slings, shackles, chains)', uk ? 'Thorough examination (LOLER)' : 'Inspection by a competent person', 'Every 6–12 months (6 months for accessories) + pre-use check', 'Colour code / tag'],
    has(pr, 'lifting') && ['Cranes, hoists, telehandlers', nl ? 'Inspection by accredited inspection body (e.g. TCVT-accredited)' : uk ? 'Thorough examination (LOLER) + weekly inspection' : 'Periodic inspection by accredited body', 'Annually (cranes per scheme) + daily pre-use check', 'Inspection certificate in cab'],
    (has(pr, 'height') || pr.activities.includes('scaffolding')) && ['Scaffolds', nl ? 'Inspection per Arbobesluit art. 7.34 / scaffold tag' : uk ? 'Inspection per Work at Height Regs (after erection, every 7 days, after adverse weather)' : 'Inspection by competent person', 'After erection, weekly and after storms or alterations', 'Scaffold tag (green/red)'],
    has(pr, 'height') && ['Mobile elevating work platforms', 'Periodic inspection by competent body', 'Annually (6 months if heavily used) + daily check', 'Inspection sticker'],
    has(pr, 'height') && ['Fall-arrest harnesses and lanyards', 'Inspection by a competent person (manufacturer instructions)', 'Every 12 months + pre-use check', 'Register entry / label'],
    has(pr, 'plant') && ['Mobile plant (excavators, dumpers, rollers)', 'Maintenance and safety inspection per manufacturer', 'Annually + daily pre-start check', 'Inspection sticker, daily checklist'],
    has(pr, 'confined') && ['Gas detectors', 'Bump test and calibration', 'Bump test before each use; calibration per manufacturer (typically every 6 months)', 'Calibration sticker'],
    ['Fire extinguishers', nl ? 'Maintenance per NEN 2559' : 'Maintenance by competent company', 'Annually', 'Maintenance label'],
    ['First aid kits', 'Content check', 'Monthly on site', 'Checklist in kit'],
    ['Vehicles', 'Statutory roadworthiness test + service', 'Per legal requirement / manufacturer', 'Vehicle file'],
  ];
  return rows.filter(Boolean) as string[][];
};

/* Documents ---------------------------------------------------------- */

export const supportDocs: DocTemplate[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'PR-07',
    title: 'Competence, Training & Induction',
    type: 'procedure',
    category: 'Support',
    summary: 'How competence needs are determined, training is planned and recorded, and new people are inducted before they start work.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.2', '9001-7.3'],
      iso14001: ['14001-7.2', '14001-7.3'],
      iso45001: ['45001-7.2', '45001-7.3'],
      vca: ['vca-3.1', 'vca-3.2', 'vca-3.3', 'vca-3.4', 'vca-3.5'],
    },
    build: (pr) => {
      const v = vca(pr);
      const certs = specialistCerts(pr);
      return sections(
        purpose(`This procedure ensures that everyone who works for or on behalf of ${company(pr)} is competent to do their work correctly and safely, is aware of the ${sysShort(pr)} policy and of their own contribution, and has received the induction and instruction they need before starting work.`),
        scope(`Applies to all employees (office and operational), temporary workers, interns and, where stated, to subcontractor personnel working on ${company(pr)} sites.`),
        sec('definitions', 'Definitions',
          ul(
            '**Competence**: the ability to apply knowledge and skills to achieve intended results, demonstrated by education, training, experience or a combination.',
            '**Training matrix**: overview of the required and actual qualifications per person (F-09).',
            v && '**B-VCA**: diploma Basic Safety VCA, for operational employees.',
            v && '**VOL-VCA**: diploma Safety for Operational Supervisors VCA, for anyone who directs operational work.',
            v && '**CDR**: Central Diploma Register, where VCA diplomas are registered and can be checked.',
            '**Induction**: the documented introduction to company and site rules given before someone starts work.',
          ),
        ),
        responsibilities([
          [director(pr), 'Approves the annual training plan and budget; makes sure enough competent people are available.'],
          [qhse(pr), 'Maintains the training matrix, plans training, checks certificates and their expiry dates, and evaluates training effectiveness.'],
          [`${pm(pr)} / ${sup(pr)}`, 'Identifies competence needs for projects; deploys only qualified people for tasks; gives site induction and job instructions.'],
          ['HR / administration', 'Files certificates and diplomas, records induction, and keeps personnel files up to date.'],
          ['Employee', 'Attends the training they are assigned, keeps certificates valid, and reports when they lack the competence for a task.'],
        ]),
        sec('procedure', 'Procedure',
          h('1. Determining competence requirements'),
          ol(
            `For every function (see PR-05 and F-05) the ${qhse(pr)} records the required education, experience and certificates in the training matrix (F-09).`,
            'Requirements come from legislation, client requirements, the company risk inventory (F-06), task risk analyses, the PPE matrix and the equipment people operate.',
            'Requirements are reviewed annually and whenever new work methods, equipment or legislation are introduced (see PR-06 Management of Change).',
          ),
          v && h('2. Mandatory VCA safety training'),
          v && table(['Group', 'Requirement', 'Deadline'], [
            ['All operational employees (including temporary workers and hired staff)', 'Valid B-VCA diploma', 'Before starting operational work; new employees no later than ' + fill('e.g. within 6 months of starting, under supervision until then')],
            ['Operational supervisors (' + sup(pr) + ', foremen, ' + pm(pr) + ' if directing work on site)', 'Valid VOL-VCA diploma', 'Before acting as supervisor'],
            ['Management (' + director(pr) + ')', 'VOL-VCA recommended to demonstrate leadership on SHE', fill('date')],
          ], [35, 35, 30]),
          v && p('VCA diplomas are valid for 10 years. The ' + qhse(pr) + ' checks every diploma in the Central Diploma Register (CDR) and plans renewal at least 6 months before it expires. An employee whose diploma has expired may not carry out operational work until it is renewed.'),
          h(v ? '3. Specialist certificates for high-risk work' : '2. Specialist certificates for high-risk work'),
          p('The following certificates are required for the high-risk activities of ' + company(pr) + '. Only certified persons are assigned to these tasks.'),
          table(['Task', 'Required certificate', 'Validity / refresher'], certs, [35, 45, 20]),
          h('Training needs and planning'),
          ol(
            `Every year in ${fill('month')} the ${qhse(pr)} compares the training matrix with the requirements and with expiry dates, and draws up the annual training plan.`,
            'Supervisors identify extra needs during performance reviews, from incidents and inspections, and when a new task is assigned.',
            'Training is booked with recognised training providers. Where the law or a scheme requires it, exams are taken at an accredited exam institute.',
            'Until someone is qualified, they work only under the direct supervision of a qualified colleague, and not on tasks that require a certificate by law.',
          ),
          h('Induction (introduction) before starting work'),
          p(`Every new employee, temporary worker, intern${pr.usesSubcontractors ? ' and subcontractor employee' : ''} receives a documented induction before they start, using F-10 Induction Checklist. It has two parts:`),
          ul(
            `**Company induction** (by the ${qhse(pr)} or HR, before the first working day): the ${sysShort(pr)} policy, the alcohol & drugs policy, the golden rules and stop-work authority, reporting of incidents and unsafe situations, PPE issue, the LMRA, emergency procedures, the toolbox meetings, and the employee's rights and duties. Training certificates are checked.`,
            `**Site induction** (by the ${sup(pr)}, on the first day on every project): site layout, access and traffic routes, specific project risks and measures from the project SHE plan, emergency plan and assembly point, first aiders, welfare facilities, permits, waste separation and environmental rules.`,
          ),
          p('The employee signs the checklist to confirm understanding. New employees are assigned a mentor for the first ' + fill('number') + ' weeks, and their supervisor checks after one month that the instructions have been applied in practice.'),
          h('Instruction on equipment, substances and tasks'),
          ul(
            'Before someone uses a machine, tool or hazardous substance for the first time, their supervisor instructs them using the manufacturer\'s instructions, the safety data sheet or the work instruction. The instruction is recorded in the training matrix or on the toolbox record.',
            'Task-specific instructions from the task risk analysis (F-07) are discussed with the workers involved before work starts. Each worker signs the TRA.',
          ),
          h('Awareness'),
          p(`Awareness of the policy, the objectives, the significant risks${envScope(pr) ? ', the environmental aspects' : ''} and the consequences of not following procedures is maintained through induction, toolbox meetings (PR-08), notice boards, management site visits and the annual staff meeting. Auditors may interview employees about these topics.`),
          h('Evaluating effectiveness'),
          ol(
            'After each external course the certificate or diploma is filed and the matrix is updated.',
            'Within three months of training, the supervisor checks whether the person applies what was learned (observation at the workplace, inspection results) and records this in the matrix or personnel file.',
            'The overall training results (percentage qualified, expired certificates, training hours) are reported in the management review (PR-29).',
          ),
        ),
        recordsSection([
          ['Training matrix (F-09)', qhse(pr), 'QHSE system / network drive', 'Current version + 5 years'],
          ['Copies of diplomas and certificates', 'HR / administration', 'Personnel file', 'Employment + 5 years'],
          ['Induction checklists (F-10)', sup(pr) + ' / HR', 'Personnel file / project file', 'Employment + 5 years'],
          ['Annual training plan', qhse(pr), 'QHSE system', '5 years'],
          ['Training effectiveness evaluations', sup(pr), 'Personnel file', '5 years'],
        ]),
        relatedSection([
          'PR-05 Organization, Roles & Responsibilities',
          'PR-08 Communication, Consultation & Participation',
          'PR-15 Purchasing, Supplier & Subcontractor Management (qualifications of hired staff)',
          'PR-19 Hazard Identification & Risk Assessment',
          'F-09 Training Matrix',
          'F-10 Induction Checklist',
        ]),
      );
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'PR-08',
    title: 'Communication, Consultation & Participation',
    type: 'procedure',
    category: 'Support',
    summary: 'Internal and external communication, toolbox meetings, SHE consultation and worker participation.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.4', '9001-7.3'],
      iso14001: ['14001-7.4', '14001-7.3'],
      iso45001: ['45001-7.4', '45001-5.4', '45001-7.3'],
      vca: ['vca-1.5', 'vca-4.1'],
    },
    build: (pr) => {
      const v = vca(pr);
      const s = sheScope(pr);
      return sections(
        purpose(`This procedure sets out how ${company(pr)} communicates internally and externally about the ${sysShort(pr)} management system, and how employees are consulted and take part in decisions that affect their health, safety and work.`),
        scope('Applies to all internal communication (office, yard and project sites) and to external communication with clients, authorities, neighbours, suppliers, subcontractors and other interested parties.'),
        responsibilities([
          [director(pr), 'Communicates the policy and objectives; chairs the SHE / staff consultation meeting; is the only person who communicates with the media.'],
          [qhse(pr), 'Prepares the annual toolbox programme; distributes SHE information, alerts and lessons learned; maintains the communication matrix; handles communication with the certification body.'],
          [`${pm(pr)}`, 'Communicates with the client, design team and authorities about the project; informs neighbours about nuisance.'],
          [`${sup(pr)}`, 'Holds toolbox meetings and start-of-work briefings; passes on worker suggestions and concerns.'],
          ['Employees', 'Attend toolbox meetings, raise concerns and suggestions, and take part in risk assessments and incident investigations.'],
        ]),
        sec('procedure', 'Procedure',
          h('1. Communication matrix'),
          table(['What', 'Who communicates', 'To whom', 'How', 'When'], [
            ['Policy, objectives and results', director(pr), 'All staff', 'Staff meeting, notice board, intranet/app', 'Annually and when changed'],
            s && ['Toolbox meetings', sup(pr), 'Operational staff' + (pr.usesSubcontractors ? ' (subcontractors invited)' : ''), 'Toolbox meeting on site/yard', v ? 'At least 10 per year per employee' : 'Monthly'],
            ['Start-of-work briefing', sup(pr), 'Work crew', 'Short briefing on site', 'Daily / at the start of each new task'],
            s && ['SHE alerts and lessons learned from incidents', qhse(pr), 'All operational staff', 'E-mail/app + discussed at next toolbox', 'Within 1 week of the incident'],
            ['Project progress, changes, quality issues', pm(pr), 'Client', 'Site meetings, minutes, formal letters', 'Per contract (e.g. bi-weekly)'],
            envScope(pr) && ['Nuisance (noise, dust, traffic, vibration)', pm(pr), 'Neighbours and local authority', 'Letter / notice, contact number on site board', 'Before start and before nuisance-heavy activities'],
            ['Notifications to authorities (permits, serious accidents, environmental incidents)', `${director(pr)} / ${qhse(pr)}`, 'Competent authorities', 'Per legal procedure', 'As legally required'],
            pr.usesSubcontractors && ['Site rules and SHE requirements', pm(pr), 'Subcontractors and suppliers', 'Contract, site induction, coordination meetings', 'Before start and during the project'],
            ['Complaints and feedback', `${pm(pr)} / ${qhse(pr)}`, 'Clients and third parties', 'Per PR-31', 'Within ' + fill('5') + ' working days'],
            ['Audit planning and results', qhse(pr), 'Certification body', 'E-mail / audit report', 'Per audit cycle'],
          ].filter(Boolean) as string[][], [24, 16, 18, 22, 20]),
          s && h('2. Toolbox meetings'),
          s && ol(
            `Each year the ${qhse(pr)} draws up a toolbox programme (F-11) with topics based on the risk inventory, incidents, inspection findings, seasonal risks (heat, cold, slippery conditions) and new legislation.`,
            v ? 'Every operational employee attends at least 10 toolbox meetings a year. Employees who miss one catch up at the next opportunity, or read and sign the topic.' : 'Toolbox meetings are held at least once a month.',
            `The ${sup(pr)} leads the meeting (about 15–30 minutes), preferably interactively, using real examples from the project. Temporary workers${pr.usesSubcontractors ? ' and subcontractors' : ''} working on the site take part.`,
            'Attendance is recorded on F-11 and signed by participants. Questions, suggestions and agreed actions are written down. Actions are followed up and the answer is given at the next toolbox.',
            `The ${qhse(pr)} monitors attendance and the number of toolboxes held per employee every quarter, and reports this in the management review.`,
          ),
          s && h('3. Consultation and participation of workers'),
          s && p(`${company(pr)} actively involves non-managerial workers in the following:`),
          s && ul(
            'Identifying hazards and assessing risks (RI&E, task risk analyses): experienced workers take part in drafting TRAs.',
            'Choosing protective equipment and work methods: workers test PPE and equipment before it is purchased.',
            'Investigating incidents: the people involved and a colleague take part in the investigation.',
            'Setting SHE objectives and planning the annual action plan.',
            'Drawing up competence requirements and the toolbox programme.',
          ),
          s && p(`An **SHE consultation meeting** is held ${small(pr) ? 'at least twice a year' : 'at least quarterly'}. The ${director(pr)}, ${qhse(pr)}, supervisors and ${isNL(pr) ? 'the works council (OR) or personnel representation (PVT) where present, or else elected' : ''} employee representatives attend. Standing agenda: incidents and investigations, inspection and audit results, toolbox feedback, suggestions, objectives, legislation changes and planned changes. Minutes are kept and actions are tracked.`),
          s && p('Obstacles to participation are removed: consultation takes place in working time, information is given in a language workers understand (with interpreters or pictograms for non-native speakers), and no one is penalised for raising a concern or stopping unsafe work.'),
          h(s ? '4. Suggestions and concerns' : '2. Suggestions and concerns'),
          p(`Every employee can raise a suggestion or concern with their supervisor, the ${qhse(pr)} or the ${director(pr)}${fill(', or via the suggestion box / app')}. Each one is logged, answered within ${fill('2 weeks')} and, where relevant, turned into an improvement action (PR-30).`),
          h(s ? '5. External communication' : '3. External communication'),
          ul(
            'Only the ' + director(pr) + ' or someone authorised by them speaks to the press. Staff refer media questions to the director.',
            'Communication with authorities about permits, inspections and notifications is recorded in the project file.',
            envScope(pr) && 'Relevant information about significant environmental aspects is communicated externally as required by compliance obligations. External enquiries about environmental performance are answered by the ' + qhse(pr) + '.',
            'Information given externally must be consistent with the information generated within the management system and must be reliable.',
          ),
        ),
        recordsSection([
          ['Toolbox programme and attendance records (F-11)', sup(pr), 'QHSE system / project file', '5 years'],
          ['SHE consultation meeting minutes', qhse(pr), 'QHSE system', '5 years'],
          ['Suggestion / concern log', qhse(pr), 'QHSE system', '3 years'],
          ['Client correspondence and meeting minutes', pm(pr), 'Project file', 'Warranty period + 5 years'],
          ['Notifications to authorities', qhse(pr), 'QHSE system', '10 years'],
        ]),
        relatedSection([
          'POL-01 QHSE Policy Statement',
          'PR-07 Competence, Training & Induction',
          'PR-21 Incident Reporting & Investigation',
          'PR-31 Customer Satisfaction & Complaints',
          'F-11 Toolbox Meeting Record & Programme',
        ]),
      );
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'PR-09',
    title: 'Control of Documented Information',
    type: 'procedure',
    category: 'Support',
    summary: 'Numbering, approval, revision, distribution and retention of documents and records.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.5'],
      iso14001: ['14001-7.5'],
      iso45001: ['45001-7.5'],
      vca: ['vca-1.2'],
    },
    build: (pr) => sections(
      purpose(`This procedure ensures that the documents of the ${sysShort(pr)} management system are clearly identified, reviewed and approved before use, kept up to date and available where needed, and that records are protected and retained for the required period.`),
      scope('Applies to all management system documents (manual, policies, procedures, plans, forms), external documents (standards, legislation, drawings, client specifications, manufacturer instructions) and records (completed forms, reports, certificates).'),
      sec('definitions', 'Definitions',
        ul(
          '**Document**: information that describes how things should be done (e.g. procedure, plan, form template). Documents are revised.',
          '**Record**: evidence of what was done (e.g. a completed inspection checklist). Records are not changed after completion.',
          '**Controlled copy**: the current version in the document management system. Printed copies are uncontrolled unless marked otherwise.',
        ),
      ),
      responsibilities([
        [director(pr), 'Approves the manual and policies.'],
        [qhse(pr), 'Manages the document system and the master list (F-31); checks format and numbering; publishes and withdraws documents.'],
        ['Document owner', 'Keeps their documents up to date, reviews them at least every ' + fill('2') + ' years and proposes changes.'],
        [pm(pr), 'Controls project documents (drawings, specifications, project plans) and makes sure site teams work to the latest revision.'],
        ['All employees', 'Use only current versions and report errors or outdated documents.'],
      ]),
      sec('procedure', 'Procedure',
        h('1. Document structure and numbering'),
        table(['Level', 'Prefix', 'Example', 'Approved by'], [
          ['Management system manual', 'MAN', 'MAN-01', director(pr)],
          ['Policies', 'POL', 'POL-01 QHSE Policy Statement', director(pr)],
          ['Procedures', 'PR', 'PR-09 Control of Documented Information', director(pr) + ' or ' + qhse(pr)],
          ['Plans and templates', 'PL', 'PL-02 Project SHE Plan', qhse(pr)],
          ['Forms and registers', 'F', 'F-12 Workplace Inspection Checklist', qhse(pr)],
          ['Project documents', fill('project number') + '-…', fill('e.g. 2026-014-SHE-01'), pm(pr)],
        ], [30, 15, 35, 20]),
        p('Every document shows its number, title, revision number, revision date, owner and approval status in the header or document-control block. Forms show the form number and revision in the footer.'),
        h('2. Creation, review and approval'),
        ol(
          `Anyone may propose a new document or a change by contacting the ${qhse(pr)}.`,
          'The document owner drafts or updates the document and involves the people who will use it (including operational staff for work instructions).',
          `The ${qhse(pr)} checks it for consistency with the standards and other documents, and records the changes in the revision history.`,
          'The approver signs or approves it electronically. Only then is it published as the new current version.',
          'Significant changes are communicated to the users (toolbox, e-mail, staff meeting). Training is given where needed.',
        ),
        h('3. Distribution and access'),
        ul(
          `The current versions are kept in ${fill('document system / shared drive / QHSE app')}, which all employees can read. Write access is limited to the ${qhse(pr)}.`,
          'Project sites have access via tablet/smartphone or a project folder with printed copies. The ' + sup(pr) + ' replaces outdated printed copies.',
          'Superseded versions are moved to an archive folder and marked "SUPERSEDED". They are kept for reference for at least ' + fill('3') + ' years.',
          'The document master list (F-31) shows the current revision of every document.',
        ),
        h('4. External documents'),
        ul(
          'Standards, legislation (see PR-03), client specifications, drawings and manufacturer instructions are identified and controlled.',
          `Drawings are registered in a drawing register per project. On receipt of a new revision, the ${pm(pr)} distributes it and marks the old revision "SUPERSEDED".`,
          'Safety data sheets and manuals are kept with the product register (F-21) and the equipment register (F-17).',
        ),
        h('5. Records'),
        p('Records must be legible, identifiable (date, project, author) and stored so they are protected against loss, damage and unauthorised changes. Personal data is handled in line with the GDPR (AVG): medical data is never stored in the QHSE system.'),
        table(['Record', 'Minimum retention'], [
          ['Incident and accident reports, investigations', isNL(pr) ? '10 years (serious accidents); 5 years others' : '10 years'],
          ['Exposure records (hazardous substances, asbestos, noise)', isNL(pr) ? '40 years for carcinogenic substances / asbestos' : '40 years for carcinogens/asbestos'],
          ['Training records and certificates', 'Duration of employment + 5 years'],
          ['Inspection and test records, equipment inspections', '5 years (lifting equipment: life of equipment)'],
          ['Project quality records (ITPs, handover)', 'Warranty / liability period + ' + fill('5') + ' years'],
          ['Internal audit and management review records', 'At least 2 certification cycles (6 years)'],
          ['Toolbox, inspection and LMRA records', '5 years'],
          ['Waste transport documents', '5 years'],
        ], [60, 40]),
        h('6. Back-up and protection'),
        ul(
          `Electronic data is backed up automatically ${fill('daily')} to ${fill('cloud / external location')}. A restore is tested at least once a year.`,
          'Access rights are personal and are withdrawn when an employee leaves.',
          'Paper records from sites are scanned or handed in to the office within ' + fill('1 week') + ' of completion.',
        ),
      ),
      recordsSection([
        ['Document master list (F-31)', qhse(pr), 'QHSE system', 'Current version'],
        ['Revision history per document', qhse(pr), 'In the document', 'Life of document'],
        ['Archived superseded versions', qhse(pr), 'Archive folder', '3 years'],
        ['Drawing registers', pm(pr), 'Project file', 'Project retention period'],
      ]),
      relatedSection(['MAN-01 Integrated Management System Manual', 'PR-03 Legal & Other Requirements', 'F-31 Document Master List']),
    ),
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'PR-10',
    title: 'Equipment, Tools, Plant & Calibration',
    type: 'procedure',
    category: 'Support',
    summary: 'Purchase criteria, periodic inspection, tagging, defect handling and calibration of tools, plant and measuring equipment.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-7.1', '9001-7.1.5'],
      iso14001: ['14001-7.1'],
      iso45001: ['45001-7.1', '45001-8.1.4'],
      vca: ['vca-10.1', 'vca-10.2', 'vca-3.5'],
    },
    build: (pr) => {
      const nl = isNL(pr);
      return sections(
        purpose(`This procedure ensures that tools, equipment, plant, lifting gear and measuring equipment used by ${company(pr)} are suitable for the work, safe, inspected at the right intervals and, in the case of measuring equipment, calibrated so that results can be trusted.`),
        scope(`Applies to all owned, leased and hired equipment used by ${company(pr)} employees${pr.hasWorkshopOrYard ? ', including equipment kept at the yard/workshop' : ''}. ${pr.usesSubcontractors ? 'Subcontractors are responsible for their own equipment but must be able to show valid inspection evidence on request (see PR-15).' : ''}`),
        responsibilities([
          [director(pr), 'Approves investments; ensures a budget for maintenance and inspection.'],
          [`${qhse(pr)}${pr.hasWorkshopOrYard ? ' / yard manager' : ''}`, 'Maintains the equipment register (F-17) and calibration register (F-34); plans periodic inspections; arranges inspection bodies.'],
          [sup(pr), 'Makes sure only inspected and suitable equipment is used on site; carries out or checks pre-use inspections; removes defective equipment from use.'],
          ['Users', 'Inspect equipment visually before use, use it according to the instructions, and report defects immediately.'],
        ]),
        sec('procedure', 'Procedure',
          h('1. Purchasing and hiring'),
          ol(
            'Before purchase or hire, the requester and the ' + qhse(pr) + ' check that the equipment is suitable for the task, and safe and ergonomic. Users are involved in the choice.',
            'Requirements: CE marking with an EU declaration of conformity (machinery), a user manual in the local language, an inspection certificate where required, guards and emergency stops present, and noise and vibration levels as low as reasonably possible.',
            'Hired equipment is delivered with a valid inspection certificate. The supplier is asked for this in the order (see PR-15).',
            'New equipment is entered in the equipment register (F-17) with an ID number before first use, and users are instructed (see PR-07).',
          ),
          h('2. Inspection intervals'),
          p('Periodic inspections are carried out by competent persons or accredited inspection bodies at the following intervals (or more often if the manufacturer or legislation requires it):'),
          table(['Equipment', 'Inspection', 'Interval', 'Identification'], inspectionRows(pr), [25, 30, 25, 20]),
          nl && note('NL: inspection of electrical equipment follows NEN 3140 / NEN-EN 50699. Lifting equipment and cranes are inspected by bodies accredited under the TCVT scheme (Arbobesluit Ch. 7). Under VCA, auditors check the stickers on equipment on site against the register.'),
          h('3. Identification and tagging'),
          ul(
            'Every item has a unique ID number and an inspection label showing the next inspection date. ' + fill('Describe your colour code, e.g. a different colour per year or quarter.'),
            'Equipment without a valid label may not be used.',
          ),
          h('4. Pre-use checks'),
          p('Users carry out a visual check before each use (cables, plugs, guards, hydraulic hoses, ladder rungs, sling labels). Mobile plant and lifting equipment have a daily checklist that is kept in the cab.'),
          h('5. Defective equipment'),
          ol(
            'Stop using it immediately and put a "DO NOT USE / DEFECTIVE" tag on it.',
            'Report it to the ' + sup(pr) + ', who removes it from the site or quarantines it.',
            'Repair only by a competent person, followed by a check before reuse. Equipment that cannot be repaired is scrapped and removed from the register.',
            'If the defect caused or nearly caused an incident, report it as well under PR-21.',
          ),
          pr.targets.iso9001 && h('6. Monitoring and measuring equipment (calibration)'),
          pr.targets.iso9001 && ul(
            `Measuring equipment used to verify product quality (${fill('e.g. levelling instruments, total stations, laser levels, moisture meters, torque wrenches, concrete test equipment')}) is recorded in the calibration register (F-34).`,
            'It is calibrated or verified at set intervals against measurement standards traceable to international or national standards. Where no such standard exists, the basis used for calibration is recorded.',
            'Each instrument is identified with its calibration status (sticker with date).',
            'If an instrument turns out to be out of tolerance, the ' + pm(pr) + ' assesses whether previous measurements are still valid and takes action where needed (re-measuring, informing the client, a nonconformance report under PR-17).',
            'Instruments are protected against adjustments, damage and deterioration (transport cases, storage).',
          ),
          h(pr.targets.iso9001 ? '7. Maintenance' : '6. Maintenance'),
          p('Preventive maintenance follows the manufacturer\'s instructions and is recorded in the equipment register or the maintenance log.'),
        ),
        recordsSection([
          ['Equipment & inspection register (F-17)', qhse(pr), 'QHSE system', 'Life of equipment + 2 years'],
          ['Inspection certificates / reports', qhse(pr), 'Equipment file', 'Life of equipment'],
          pr.targets.iso9001 ? ['Calibration register & certificates (F-34)', qhse(pr), 'QHSE system', '5 years'] : ['Pre-use checklists (plant)', sup(pr), 'Cab / project file', '1 year'],
          ['CE declarations and manuals', qhse(pr), 'Equipment file', 'Life of equipment'],
        ]),
        relatedSection([
          'PR-07 Competence, Training & Induction',
          'PR-11 Personal Protective Equipment',
          'PR-15 Purchasing, Supplier & Subcontractor Management',
          'PR-18 High-Risk Work & Permit-to-Work',
          'F-17 Equipment & Inspection Register',
          pr.targets.iso9001 ? 'F-34 Calibration Register' : '',
        ].filter(Boolean)),
      );
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'PR-11',
    title: 'Personal Protective Equipment',
    type: 'procedure',
    category: 'Health & Safety',
    summary: 'PPE matrix by task, selection, free issue, maintenance, replacement and supervision of use.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    appliesTo: (pr) => sheScope(pr),
    refs: {
      iso45001: ['45001-8.1.2', '45001-7.1'],
      vca: ['vca-10.3', 'vca-3.5'],
    },
    build: (pr) => {
      const rows: (string[] | false)[] = [
        ['All site work', 'Safety helmet (EN 397), safety shoes S3 (EN ISO 20345), high-visibility clothing (EN ISO 20471) class ' + fill('2/3') + ', work gloves (EN 388)', 'Mandatory at all times on site'],
        ['Cutting, grinding, drilling', 'Safety glasses (EN 166), hearing protection (EN 352), cut-resistant gloves', 'For the task'],
        has(pr, 'dust') && ['Dust and silica (cutting/sanding concrete or stone)', 'Respirator FFP3 (EN 149) or P3 filter; fit test; preferably on-tool extraction or wet working', 'In addition to engineering controls'],
        has(pr, 'height') && ['Work at height with fall-arrest', 'Full-body harness (EN 361) with energy-absorbing lanyard (EN 355) or self-retracting device (EN 360), anchor point (EN 795)', 'Only when collective protection is not possible'],
        has(pr, 'hotwork') && ['Welding / hot work', 'Welding helmet/shield, flame-retardant clothing (EN ISO 11611), welding gloves (EN 12477)', 'For the task'],
        has(pr, 'substances') && ['Handling hazardous substances', 'Chemical-resistant gloves (EN ISO 374), goggles, respiratory protection per safety data sheet', 'According to the SDS / workplace instruction card'],
        has(pr, 'noise') && ['Noise above 80 dB(A)', 'Hearing protection (EN 352), preferably custom-made otoplastics', 'Available above 80 dB(A), mandatory above 85 dB(A)'],
        has(pr, 'electrical') && ['Electrical work', 'Insulating gloves (EN 60903), arc-flash face shield, arc-rated clothing (IEC 61482)', 'For work near live parts'],
        has(pr, 'water') && ['Work near or over water', 'Life jacket (EN ISO 12402)', 'Mandatory'],
        has(pr, 'asbestos') && ['Asbestos work', 'Disposable coveralls type 5/6, P3 respirator or powered respirator as required by the risk class', 'Only by certified personnel'],
        ['Cold / wet weather', 'Weather-protective clothing (EN 343 / EN 342)', 'Supplied seasonally'],
      ];
      return sections(
        purpose(`This procedure ensures that employees of ${company(pr)} receive suitable personal protective equipment (PPE), know how to use it and do use it. PPE is the last measure in the hierarchy of controls and is used only when risks cannot be eliminated or adequately reduced by other means.`),
        scope('Applies to all employees and temporary workers. Subcontractors provide their own PPE, which must meet at least the same requirements.'),
        responsibilities([
          [director(pr), 'Provides PPE free of charge; enforces the PPE rules.'],
          [qhse(pr), 'Maintains the PPE matrix (F-18), selects PPE with the users, and checks CE marking and suitability.'],
          [sup(pr), 'Ensures PPE is available on site; checks and enforces its use; addresses anyone who does not use PPE.'],
          ['Employees', 'Use PPE correctly, store and maintain it properly, and report damage or loss.'],
        ]),
        sec('procedure', 'Procedure',
          h('1. Selection'),
          ol(
            'PPE needs follow from the company risk inventory (F-06), task risk analyses (F-07) and safety data sheets.',
            'Only CE-marked PPE that complies with Regulation (EU) 2016/425 is purchased. Category III PPE (e.g. fall arrest, respiratory protection, chemical protection) is accompanied by instructions and training.',
            'Comfort, fit and compatibility (e.g. glasses with a respirator) are tested with users. Respirators are fit-tested.',
          ),
          h('2. PPE matrix'),
          table(['Task / situation', 'Required PPE (standard)', 'Remark'], rows.filter(Boolean) as string[][], [25, 55, 20]),
          h('3. Issue and replacement'),
          ul(
            'PPE is issued free of charge at the start of employment and as needed. Each issue is recorded on F-18 and signed by the employee.',
            'Worn or damaged PPE is replaced immediately on presentation. Helmets are replaced according to the manufacturer\'s instructions (typically after ' + fill('5') + ' years) or after an impact.',
            'Fall-arrest equipment is inspected annually (see PR-10). Any harness that has arrested a fall is taken out of use.',
          ),
          h('4. Instruction and supervision'),
          ul(
            'Users are instructed in the use, limits and maintenance of PPE (during induction, at toolboxes and for category III PPE through specific training).',
            'Supervisors check PPE use during workplace inspections (F-12). Not wearing mandatory PPE is addressed immediately; repeat violations are handled under POL-03.',
            'Visitors receive the basic site PPE from the site office.',
          ),
        ),
        recordsSection([
          ['PPE matrix & issue records (F-18)', qhse(pr), 'QHSE system / personnel file', 'Employment + 5 years'],
          ['Respirator fit-test records', qhse(pr), 'Personnel file', 'Employment + 5 years'],
          ['Inspection of fall-arrest equipment', qhse(pr), 'Equipment register (F-17)', 'Life of equipment'],
        ]),
        relatedSection([
          'PR-07 Competence, Training & Induction',
          'PR-10 Equipment, Tools, Plant & Calibration',
          'PR-19 Hazard Identification & Risk Assessment',
          'PR-23 Occupational Health & Well-being',
          'F-18 PPE Matrix & Issue Record',
        ]),
      );
    },
  },
];

