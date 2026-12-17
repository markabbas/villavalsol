import type { Profile } from '../types';

export interface RoadmapTask {
  id: string;
  title: string;
  detail: string;
  docs?: string[];
  appliesTo?: (p: Profile) => boolean;
  tag?: 'ISO' | 'VCA' | 'All';
}

export interface RoadmapPhase {
  id: string;
  title: string;
  weeks: string;
  goal: string;
  tasks: RoadmapTask[];
}

const iso = (p: Profile) => p.targets.iso9001 || p.targets.iso14001 || p.targets.iso45001;
const vca = (p: Profile) => p.targets.vca !== 'none';
const she = (p: Profile) => p.targets.iso45001 || vca(p);

const accreditor = (p: Profile) =>
  ({ NL: 'RvA', BE: 'BELAC', UK: 'UKAS', DE: 'DAkkS', OTHER: 'national accreditation body' } as const)[p.country];

export const roadmap = (p: Profile): RoadmapPhase[] => {
  const phases: RoadmapPhase[] = [
    {
      id: 'prepare', title: 'Prepare & commit', weeks: 'Weeks 1–2',
      goal: 'Management commitment, a named coordinator and a clear scope.',
      tasks: [
        { id: 'p1', title: 'Appoint a management sponsor and a QHSE coordinator', detail: `Name the person who will drive the project (${p.qhseTitle || 'QHSE Coordinator'}) and give them time and authority. Top management must be visibly involved, because auditors interview them.`, docs: ['PR-05'] },
        { id: 'p2', title: 'Complete the company profile in this tool', detail: 'Activities, hazards, roles and target standards determine which documents are generated and how they are worded.' },
        { id: 'p3', title: 'Define the scope of certification', detail: 'Decide which activities, sites and legal entities are in scope. The scope appears on your certificate and in the IMS manual.', docs: ['MAN-01'] },
        { id: 'p4', title: 'Select an accredited certification body and request quotes', detail: `Choose a body accredited by the ${accreditor(p)} for the chosen ISO standards${vca(p) ? ', and one recognised by SSVV for VCA' : ''}. Combined (integrated) audits save time and money. Agree the audit dates early: they give the project a deadline.`, tag: 'All' },
        { id: 'p5', title: 'Run a gap analysis', detail: 'Use the Compliance Matrix to see which requirements are already covered by existing practice and which need new procedures or records.' },
        { id: 'p6', title: 'Agree budget and timeline', detail: 'Include training (B-VCA/VOL-VCA, internal auditor), equipment inspections, the occupational health service, certification fees and staff time.' },
      ],
    },
    {
      id: 'document', title: 'Build the documentation', weeks: 'Weeks 2–8',
      goal: 'A complete, approved set of policies, procedures, forms and registers that describes how you really work.',
      tasks: [
        { id: 'd1', title: 'Generate the document set and tailor every procedure', detail: 'Walk through each document with the people who do the work. Remove what you do not do and describe what you really do. Auditors check practice against paper.' },
        { id: 'd2', title: 'Sign and publish the QHSE policy', detail: 'The director signs and dates it. Post it at the office, yard and sites, and discuss it with all staff.', docs: ['POL-01'] },
        { id: 'd3', title: 'Complete the context, interested parties and risk & opportunity registers', detail: 'Hold a short workshop with management. Review the registers at least once a year.', docs: ['PR-01', 'F-01', 'F-02'] },
        { id: 'd4', title: 'Build the legal register', detail: 'List the legislation that applies to your activities and how you comply with each item.', docs: ['PR-03', 'F-03'] },
        { id: 'd5', title: 'Carry out the company risk assessment (RI&E) and action plan', detail: p.country === 'NL' ? 'In the Netherlands the RI&E must be reviewed (getoetst) by a certified expert unless the company qualifies for the small-employer exemption with a recognised sector tool.' : 'Cover all activities, locations and job roles, and agree a plan of action with deadlines.', docs: ['PR-19', 'F-06'], appliesTo: she },
        { id: 'd6', title: 'Identify environmental aspects and impacts', detail: 'Score their significance and define controls for the significant ones.', docs: ['PR-25', 'F-22'], appliesTo: (x) => x.targets.iso14001 || vca(x) },
        { id: 'd7', title: 'Set measurable objectives and the annual action plan', detail: 'For example: zero LTIs, an LTI frequency below target, 100% B-VCA, 95% of inspections done, waste separation rate, client satisfaction.', docs: ['PR-04', 'F-04'] },
        { id: 'd8', title: 'Set up document control', detail: 'Store the approved documents in one controlled location (a shared drive or SharePoint) and keep the master list up to date.', docs: ['PR-09', 'F-31'] },
        { id: 'd9', title: 'Mark documents as approved in this tool', detail: 'Use the status on each document: Draft → Review → Approved → Implemented.' },
      ],
    },
    {
      id: 'people', title: 'Train & equip people', weeks: 'Weeks 4–12',
      goal: 'Everyone is competent, informed and has the right equipment.',
      tasks: [
        { id: 't1', title: 'B-VCA for all operational employees', detail: 'Every operational employee, including temporary workers, needs a valid Basic Safety VCA diploma (valid for 10 years, registered in the CDR).', docs: ['PR-07', 'F-09'], appliesTo: vca, tag: 'VCA' },
        { id: 't2', title: 'VOL-VCA for all operational supervisors', detail: 'Site supervisors, foremen and project managers who direct operational work need VOL-VCA.', docs: ['PR-07', 'F-09'], appliesTo: vca, tag: 'VCA' },
        { id: 't3', title: 'Specialist certificates for high-risk work', detail: 'For example crane or telehandler operator, scaffolder, MEWP operator, confined-space attendant, electrical competence, asbestos awareness.', docs: ['PR-07', 'PR-18'], appliesTo: she },
        { id: 't4', title: 'First aid and emergency response training', detail: 'Make sure enough first aiders / emergency response officers (BHV) are trained to cover the office, the yard and every active site.', docs: ['PR-22'], appliesTo: she },
        { id: 't5', title: 'Train one or two internal auditors', detail: 'A short internal-auditor course (ISO 19011 based). Auditors may not audit their own work.', docs: ['PR-28'] },
        { id: 't6', title: 'Induct all staff in the new management system', detail: 'Explain the policy, golden rules, LMRA, incident reporting and where to find documents. Record attendance.', docs: ['F-10', 'POL-03'] },
        { id: 't7', title: 'Inspect and register all equipment and PPE', detail: 'Inspect electrical tools, ladders, lifting gear, scaffolds and plant, and label them. Issue PPE against signature.', docs: ['PR-10', 'F-17', 'F-18'] },
        { id: 't8', title: 'Contract an occupational health service', detail: 'Arrange medical examinations, absence support and expert advice.', docs: ['PR-23'], appliesTo: she },
      ],
    },
    {
      id: 'implement', title: 'Run the system & build evidence', weeks: 'Weeks 8–20 (at least 3 months of records)',
      goal: 'Auditors certify what is happening, not what is written. Build up a track record.',
      tasks: [
        { id: 'i1', title: 'Hold toolbox meetings every month', detail: 'At least 10 per year per employee for VCA. Record topics and attendance.', docs: ['PR-08', 'F-11'], appliesTo: she },
        { id: 'i2', title: 'Carry out workplace inspections and management site visits', detail: 'Supervisors inspect weekly and management visits sites at least monthly. Record findings and close actions.', docs: ['PR-20', 'F-12', 'F-13'], appliesTo: she },
        { id: 'i3', title: 'Use TRA and LMRA on site', detail: 'Prepare a TRA for high-risk tasks and run an LMRA before every task. Auditors will ask site workers to explain the LMRA.', docs: ['PR-19', 'F-07', 'F-08'], appliesTo: she },
        { id: 'i4', title: 'Report and investigate incidents, including near misses', detail: 'Encourage reporting. A low number of near-miss reports is a warning sign to auditors.', docs: ['PR-21', 'F-14', 'F-15', 'F-16'], appliesTo: she },
        { id: 'i5', title: 'Prepare project plans for every project', detail: 'A project SHE plan and, for ISO 9001, a project quality plan with inspection & test plans.', docs: ['PL-02', 'PL-03', 'F-26'] },
        { id: 'i6', title: 'Evaluate suppliers and subcontractors', detail: 'Pre-qualify them before use and evaluate them after each project.', docs: ['PR-15', 'F-19', 'F-20'] },
        { id: 'i7', title: 'Run an emergency drill', detail: 'At least one drill a year at the office/yard and on larger projects. Record and evaluate it.', docs: ['PR-22', 'F-24'], appliesTo: she },
        { id: 'i8', title: 'Measure client satisfaction and log complaints', detail: 'Use a short evaluation at project handover.', docs: ['PR-31', 'F-30'], appliesTo: (x) => x.targets.iso9001 },
        { id: 'i9', title: 'Keep waste and hazardous substance records', detail: 'Keep waste transport documents, and safety data sheets available on site.', docs: ['PR-26', 'F-21', 'F-23'], appliesTo: (x) => x.targets.iso14001 || vca(x) },
        { id: 'i10', title: 'Track KPIs monthly', detail: 'LTI frequency, inspections done, toolbox attendance, NCRs, complaints, waste.', docs: ['PR-27', 'F-16'] },
      ],
    },
    {
      id: 'check', title: 'Check & improve', weeks: 'Weeks 18–22',
      goal: 'Prove the system checks and corrects itself before the external auditor arrives.',
      tasks: [
        { id: 'c1', title: 'Complete a full internal audit', detail: 'Cover every clause / VCA chapter, the office and at least one project site.', docs: ['PR-28', 'F-28'] },
        { id: 'c2', title: 'Evaluate legal compliance', detail: 'Record the compliance status for each item in the legal register.', docs: ['F-03'] },
        { id: 'c3', title: 'Close corrective actions', detail: 'Analyse root causes and check that the actions were effective.', docs: ['PR-30', 'F-27'] },
        { id: 'c4', title: 'Hold the management review', detail: 'Cover every required input and record the decisions. The external auditor will ask for these minutes.', docs: ['PR-29', 'F-29'] },
      ],
    },
    {
      id: 'certify', title: 'Certification audit', weeks: 'Weeks 22–28',
      goal: 'Pass the external audit and receive your certificate(s).',
      tasks: [
        { id: 'a1', title: 'ISO Stage 1 audit (documentation & readiness)', detail: 'The auditor reviews the scope, documentation, context, legal register, internal audit and management review, and decides whether you are ready for Stage 2.', appliesTo: iso, tag: 'ISO' },
        { id: 'a2', title: 'ISO Stage 2 audit (implementation)', detail: 'Interviews, site visits and record sampling. Any major nonconformities must be closed before the certificate is issued.', appliesTo: iso, tag: 'ISO' },
        { id: 'a3', title: 'VCA certification audit', detail: 'An office audit plus visits to one or more active project sites, with worker interviews (LMRA, toolbox, stop-work, emergency procedures). The must-questions have to be met and enough of the additional questions answered positively.', appliesTo: vca, tag: 'VCA' },
        { id: 'a4', title: 'Close audit findings on time', detail: 'Submit root-cause analyses and corrective actions to the certification body within the agreed deadline.' },
        { id: 'a5', title: 'Receive certificate(s) and communicate them', detail: 'Update your website, tender templates and client registrations.' },
      ],
    },
    {
      id: 'maintain', title: 'Maintain & grow', weeks: 'Ongoing',
      goal: 'Keep the certificate. Certificates are valid for 3 years, with surveillance audits every year.',
      tasks: [
        { id: 'm1', title: 'Annual cycle: objectives → audits → management review', detail: 'Plan this in a yearly calendar.', docs: ['PR-04', 'PR-28', 'PR-29'] },
        { id: 'm2', title: 'Prepare for annual surveillance audits', detail: iso(p) ? 'Each ISO surveillance audit samples part of the system, and recertification follows in year 3.' : 'VCA interim audits take place every year, with recertification after 3 years.' },
        { id: 'm3', title: 'Watch for revisions to the standards', detail: 'ISO 45001 is being revised, with publication expected around 2027 and a three-year transition after that. Check for updates to the VCA checklist on the SSVV website.', appliesTo: (x) => x.targets.iso45001 || vca(x) },
      ],
    },
  ];
  return phases.map((ph) => ({ ...ph, tasks: ph.tasks.filter((t) => !t.appliesTo || t.appliesTo(p)) }));
};
