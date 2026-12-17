import type { Profile, StandardId, VcaLevel } from '../types';

/**
 * Requirement catalogue. Wording is a plain-language paraphrase written for this
 * tool (not the copyrighted text of the standards). Always check against your
 * purchased copy of the standard / the official SSVV VCA checklist.
 */
export interface Requirement {
  id: string;
  clause: string;
  group: string;
  title: string;
  requirement: string;
  /** Records / evidence an auditor will typically ask to see. */
  evidence: string[];
  /** VCA only: which certificate levels this applies to. */
  vcaLevels?: Exclude<VcaLevel, 'none'>[];
  /** Optional profile-based applicability (e.g. design). */
  appliesTo?: (p: Profile) => boolean;
}

export interface StandardDef {
  id: StandardId;
  code: string;
  name: string;
  short: string;
  edition: string;
  color: string;
  note: string;
  requirements: Requirement[];
}

const ALL_VCA: Exclude<VcaLevel, 'none'>[] = ['vca1', 'vca2', 'petro'];
const VCA2: Exclude<VcaLevel, 'none'>[] = ['vca2', 'petro'];

/* ------------------------------------------------------------------ */
/* Shared Harmonized Structure clauses (ISO 9001 / 14001 / 45001)      */
/* ------------------------------------------------------------------ */

const hs = (prefix: string, overrides: Partial<Record<string, Partial<Requirement>>> = {}) => {
  const base: Requirement[] = [
    {
      id: `${prefix}-4.1`, clause: '4.1', group: '4 Context',
      title: 'Understanding the organization and its context',
      requirement: 'Determine the internal and external issues that affect your ability to achieve the intended results of the management system, including whether climate change is a relevant issue.',
      evidence: ['Context analysis (e.g. SWOT/PESTLE) reviewed at least annually', 'Climate change relevance considered'],
    },
    {
      id: `${prefix}-4.2`, clause: '4.2', group: '4 Context',
      title: 'Needs and expectations of interested parties',
      requirement: 'Identify the interested parties relevant to the management system, their requirements (including climate-related ones) and which of these become compliance obligations.',
      evidence: ['Interested parties register', 'Evidence it is reviewed'],
    },
    {
      id: `${prefix}-4.3`, clause: '4.3', group: '4 Context',
      title: 'Scope of the management system',
      requirement: 'Define and document the boundaries and applicability of the management system (activities, sites, services).',
      evidence: ['Documented scope statement', 'Justification of any non-applicable requirements'],
    },
    {
      id: `${prefix}-4.4`, clause: '4.4', group: '4 Context',
      title: 'Management system and its processes',
      requirement: 'Establish, implement, maintain and continually improve the management system, including the processes needed and their interactions.',
      evidence: ['Process map / process descriptions', 'Management system manual (optional but recommended)'],
    },
    {
      id: `${prefix}-5.1`, clause: '5.1', group: '5 Leadership',
      title: 'Leadership and commitment',
      requirement: 'Top management takes accountability for the effectiveness of the system, integrates it into business processes, provides resources and promotes a positive culture.',
      evidence: ['Management review minutes', 'Leadership site visits / tours', 'Communication from management'],
    },
    {
      id: `${prefix}-5.2`, clause: '5.2', group: '5 Leadership',
      title: 'Policy',
      requirement: 'Establish a policy appropriate to the purpose and context of the organization, including commitments to satisfy applicable requirements and to continual improvement; communicate it and make it available.',
      evidence: ['Signed and dated policy', 'Evidence of communication (notice boards, induction, website)'],
    },
    {
      id: `${prefix}-5.3`, clause: '5.3', group: '5 Leadership',
      title: 'Roles, responsibilities and authorities',
      requirement: 'Assign and communicate responsibilities and authorities for relevant roles, including reporting on system performance.',
      evidence: ['Organization chart', 'Job/role descriptions or responsibility matrix'],
    },
    {
      id: `${prefix}-6.1`, clause: '6.1', group: '6 Planning',
      title: 'Actions to address risks and opportunities',
      requirement: 'Determine the risks and opportunities that need to be addressed, plan actions to address them and evaluate the effectiveness of those actions.',
      evidence: ['Risk & opportunity register with actions', 'Review of action effectiveness'],
    },
    {
      id: `${prefix}-6.2`, clause: '6.2', group: '6 Planning',
      title: 'Objectives and planning to achieve them',
      requirement: 'Set measurable objectives at relevant functions and levels, and plan what will be done, by whom, with what resources and by when.',
      evidence: ['Objectives & KPI plan', 'Progress monitoring'],
    },
    {
      id: `${prefix}-7.1`, clause: '7.1', group: '7 Support',
      title: 'Resources',
      requirement: 'Determine and provide the resources needed for the management system (people, infrastructure, equipment, environment for operations).',
      evidence: ['Budget / resource planning', 'Equipment register'],
    },
    {
      id: `${prefix}-7.2`, clause: '7.2', group: '7 Support',
      title: 'Competence',
      requirement: 'Determine the competence needed, ensure people are competent on the basis of education, training or experience, take action to close gaps and retain evidence.',
      evidence: ['Training matrix', 'Certificates (diplomas, licences)', 'Training needs analysis'],
    },
    {
      id: `${prefix}-7.3`, clause: '7.3', group: '7 Support',
      title: 'Awareness',
      requirement: 'People are aware of the policy, relevant objectives, their contribution, and the implications of not conforming.',
      evidence: ['Induction records', 'Toolbox meeting records', 'Interviews with staff during audit'],
    },
    {
      id: `${prefix}-7.4`, clause: '7.4', group: '7 Support',
      title: 'Communication',
      requirement: 'Determine internal and external communications: what, when, with whom, how, and who communicates.',
      evidence: ['Communication matrix', 'Meeting minutes'],
    },
    {
      id: `${prefix}-7.5`, clause: '7.5', group: '7 Support',
      title: 'Documented information',
      requirement: 'Control the documents and records required by the standard and by the organization: identification, format, review, approval, availability, protection, retention.',
      evidence: ['Document master list', 'Revision control', 'Record retention rules'],
    },
    {
      id: `${prefix}-8.1`, clause: '8.1', group: '8 Operation',
      title: 'Operational planning and control',
      requirement: 'Plan, implement and control the processes needed to meet requirements, including control of planned changes and outsourced processes.',
      evidence: ['Project plans', 'Work instructions', 'Change records'],
    },
    {
      id: `${prefix}-9.1`, clause: '9.1', group: '9 Performance evaluation',
      title: 'Monitoring, measurement, analysis and evaluation',
      requirement: 'Determine what needs to be monitored and measured, the methods, when, and when results are analysed and evaluated.',
      evidence: ['KPI dashboard', 'Inspection results', 'Analysis reports'],
    },
    {
      id: `${prefix}-9.2`, clause: '9.2', group: '9 Performance evaluation',
      title: 'Internal audit',
      requirement: 'Conduct internal audits at planned intervals using an audit programme, with objective auditors, and report results to management.',
      evidence: ['Audit programme', 'Audit reports', 'Auditor competence'],
    },
    {
      id: `${prefix}-9.3`, clause: '9.3', group: '9 Performance evaluation',
      title: 'Management review',
      requirement: 'Top management reviews the management system at planned intervals with defined inputs, and records decisions and actions.',
      evidence: ['Management review minutes with all required inputs and outputs'],
    },
    {
      id: `${prefix}-10.1`, clause: '10.1', group: '10 Improvement',
      title: 'Improvement – general',
      requirement: 'Determine and select opportunities for improvement and implement necessary actions.',
      evidence: ['Improvement log'],
    },
    {
      id: `${prefix}-10.2`, clause: '10.2', group: '10 Improvement',
      title: 'Nonconformity and corrective action',
      requirement: 'React to nonconformities, evaluate the need to eliminate root causes, implement corrective actions and review their effectiveness.',
      evidence: ['Nonconformity reports', 'Root cause analysis', 'Corrective action log with effectiveness check'],
    },
    {
      id: `${prefix}-10.3`, clause: '10.3', group: '10 Improvement',
      title: 'Continual improvement',
      requirement: 'Continually improve the suitability, adequacy and effectiveness of the management system.',
      evidence: ['Trend in KPIs', 'Improvement projects'],
    },
  ];
  return base.map((r) => {
    const key = r.clause;
    return overrides[key] ? { ...r, ...overrides[key] } : r;
  });
};

/* ------------------------------------------------------------------ */
/* ISO 9001                                                            */
/* ------------------------------------------------------------------ */

const iso9001Reqs: Requirement[] = [
  ...hs('9001', {
    '5.1': {
      title: 'Leadership and commitment (incl. customer focus, quality culture & ethical behaviour)',
      requirement: 'Top management demonstrates leadership, maintains customer focus, and promotes a quality culture and ethical behaviour in which everyone contributes to quality.',
    },
    '7.3': {
      requirement: 'People are aware of the quality policy, objectives, their contribution, quality culture and ethical behaviour, and the consequences of not conforming.',
    },
  }).filter((r) => r.clause !== '8.1'),
  {
    id: '9001-6.3', clause: '6.3', group: '6 Planning',
    title: 'Planning of changes',
    requirement: 'When changes to the QMS are needed, plan them considering their purpose, consequences, integrity of the system, resources and responsibilities.',
    evidence: ['Management of change records'],
  },
  {
    id: '9001-7.1.5', clause: '7.1.5', group: '7 Support',
    title: 'Monitoring and measuring resources',
    requirement: 'Ensure measuring equipment (levels, total stations, tape measures, moisture meters, torque wrenches) is suitable, calibrated or verified and protected.',
    evidence: ['Calibration register', 'Calibration certificates'],
  },
  {
    id: '9001-7.1.6', clause: '7.1.6', group: '7 Support',
    title: 'Organizational knowledge',
    requirement: 'Determine and maintain the knowledge needed to operate processes (lessons learned, standard details, technical library).',
    evidence: ['Lessons learned log', 'Project evaluations'],
  },
  {
    id: '9001-8.1', clause: '8.1', group: '8 Operation',
    title: 'Operational planning and control',
    requirement: 'Plan, implement and control the processes needed to deliver projects, including acceptance criteria, resources and records.',
    evidence: ['Project quality plan', 'Inspection & test plans'],
  },
  {
    id: '9001-8.2', clause: '8.2', group: '8 Operation',
    title: 'Requirements for products and services (tender & contract review)',
    requirement: 'Communicate with customers, determine requirements (incl. statutory) and review the ability to meet them before committing to a tender or contract; manage contract changes.',
    evidence: ['Tender go/no-go & contract review checklist', 'Variation/change order records'],
  },
  {
    id: '9001-8.3', clause: '8.3', group: '8 Operation',
    title: 'Design and development',
    requirement: 'Where the company is responsible for design, plan and control design stages, inputs, reviews, verification, validation, outputs and changes.',
    evidence: ['Design plan', 'Design review records', 'Drawing register'],
    appliesTo: (p) => p.doesDesign,
  },
  {
    id: '9001-8.4', clause: '8.4', group: '8 Operation',
    title: 'Control of externally provided processes, products and services',
    requirement: 'Select, evaluate, monitor and re-evaluate suppliers and subcontractors; communicate requirements to them.',
    evidence: ['Approved supplier/subcontractor list', 'Supplier evaluations', 'Purchase orders with requirements'],
  },
  {
    id: '9001-8.5', clause: '8.5', group: '8 Operation',
    title: 'Production and service provision',
    requirement: 'Execute work under controlled conditions; identify and trace materials where required; care for customer property; preserve outputs; handle post-delivery activities (warranty) and changes.',
    evidence: ['Daily site reports', 'Material traceability', 'Handover documentation'],
  },
  {
    id: '9001-8.6', clause: '8.6', group: '8 Operation',
    title: 'Release of products and services',
    requirement: 'Verify that requirements are met at planned stages before release/handover, and retain evidence of conformity and of who authorised release.',
    evidence: ['Signed inspection & test plans', 'Snag lists', 'Handover / completion certificates'],
  },
  {
    id: '9001-8.7', clause: '8.7', group: '8 Operation',
    title: 'Control of nonconforming outputs',
    requirement: 'Identify and control work that does not conform to prevent unintended use; correct, segregate, inform the customer or obtain concession; record actions.',
    evidence: ['Nonconformance reports', 'Concessions'],
  },
  {
    id: '9001-9.1.2', clause: '9.1.2', group: '9 Performance evaluation',
    title: 'Customer satisfaction',
    requirement: "Monitor customers' perceptions of how well their needs and expectations have been met.",
    evidence: ['Client surveys / project evaluations', 'Complaints log'],
  },
];

/* ------------------------------------------------------------------ */
/* ISO 14001                                                           */
/* ------------------------------------------------------------------ */

const iso14001Reqs: Requirement[] = [
  ...hs('14001', {
    '4.1': {
      requirement: 'Determine internal and external issues, including environmental conditions that affect or can be affected by the organization (climate, pollution, natural resources, biodiversity and ecosystems).',
    },
    '6.1': {
      title: 'Actions to address risks and opportunities – general',
      requirement: 'Determine risks and opportunities related to environmental aspects, compliance obligations and other issues; plan actions and integrate them into the EMS.',
    },
    '8.1': {
      requirement: 'Control the processes that relate to significant environmental aspects, including outsourced processes, and apply a life-cycle perspective (design, procurement, transport, use, end-of-life).',
      evidence: ['Operational controls (waste, fuel storage, dust, noise)', 'Requirements communicated to suppliers'],
    },
  }),
  {
    id: '14001-6.1.2', clause: '6.1.2', group: '6 Planning',
    title: 'Environmental aspects',
    requirement: 'Identify the environmental aspects of activities, products and services and their impacts (normal, abnormal and emergency conditions) and determine which are significant.',
    evidence: ['Environmental aspects & impacts register with significance criteria'],
  },
  {
    id: '14001-6.1.3', clause: '6.1.3', group: '6 Planning',
    title: 'Compliance obligations',
    requirement: 'Identify and have access to environmental legal requirements and other obligations, and determine how they apply.',
    evidence: ['Legal register', 'Permits and licences'],
  },
  {
    id: '14001-6.3', clause: '6.3', group: '6 Planning',
    title: 'Planning of changes',
    requirement: 'Plan changes to the EMS in a controlled way, considering their purpose, potential consequences and resources.',
    evidence: ['Management of change records'],
  },
  {
    id: '14001-8.2', clause: '8.2', group: '8 Operation',
    title: 'Emergency preparedness and response',
    requirement: 'Prepare for and respond to potential environmental emergencies (spills, fires, flooding); test the response periodically.',
    evidence: ['Emergency plan', 'Spill kits', 'Drill records'],
  },
  {
    id: '14001-9.1.2', clause: '9.1.2', group: '9 Performance evaluation',
    title: 'Evaluation of compliance',
    requirement: 'Evaluate fulfilment of compliance obligations at planned intervals and maintain knowledge of compliance status.',
    evidence: ['Compliance evaluation record'],
  },
];

/* ------------------------------------------------------------------ */
/* ISO 45001                                                           */
/* ------------------------------------------------------------------ */

const iso45001Reqs: Requirement[] = [
  ...hs('45001', {
    '8.1': {
      clause: '8.1.1',
      title: 'Operational planning and control – general',
      requirement: 'Plan, implement and control the processes needed to meet OH&S requirements, and adapt work to workers. At multi-employer workplaces, coordinate the relevant parts of the OH&S management system with other organizations.',
      evidence: ['Project SHE plans', 'Safe systems of work / permits'],
    },
    '10.2': {
      title: 'Incident, nonconformity and corrective action',
      requirement: 'Report, investigate and act on incidents and nonconformities in a timely way, with the participation of workers; determine root causes and review effectiveness.',
      evidence: ['Incident reports', 'Investigation reports', 'Corrective action log'],
    },
  }),
  {
    id: '45001-5.4', clause: '5.4', group: '5 Leadership',
    title: 'Consultation and participation of workers',
    requirement: 'Establish processes for consultation and participation of non-managerial workers in developing, planning, implementing and improving the OH&S system; remove obstacles to participation.',
    evidence: ['Toolbox / SHE meeting minutes', 'Worker involvement in risk assessments and investigations'],
  },
  {
    id: '45001-6.1.2', clause: '6.1.2', group: '6 Planning',
    title: 'Hazard identification and assessment of risks and opportunities',
    requirement: 'Proactively and continually identify hazards (routine and non-routine work, human factors, emergencies, changes) and assess OH&S risks and opportunities.',
    evidence: ['Company risk assessment (RI&E)', 'Task risk analyses', 'LMRA cards'],
  },
  {
    id: '45001-6.1.3', clause: '6.1.3', group: '6 Planning',
    title: 'Legal requirements and other requirements',
    requirement: 'Determine and have access to up-to-date OH&S legal and other requirements and how they apply.',
    evidence: ['Legal register'],
  },
  {
    id: '45001-8.1.2', clause: '8.1.2', group: '8 Operation',
    title: 'Eliminating hazards and reducing OH&S risks',
    requirement: 'Apply the hierarchy of controls: elimination, substitution, engineering controls, administrative controls, personal protective equipment.',
    evidence: ['Risk assessments showing the hierarchy of controls'],
  },
  {
    id: '45001-8.1.3', clause: '8.1.3', group: '8 Operation',
    title: 'Management of change',
    requirement: 'Implement and control planned changes (new methods, equipment, legislation, organization) that affect OH&S performance; review unintended changes.',
    evidence: ['Management of change records'],
  },
  {
    id: '45001-8.1.4', clause: '8.1.4', group: '8 Operation',
    title: 'Procurement, contractors and outsourcing',
    requirement: 'Control procurement so that products and services conform to OH&S requirements; coordinate with contractors and ensure their workers meet OH&S requirements.',
    evidence: ['Purchase criteria', 'Subcontractor pre-qualification', 'Subcontractor SHE evaluations'],
  },
  {
    id: '45001-8.2', clause: '8.2', group: '8 Operation',
    title: 'Emergency preparedness and response',
    requirement: 'Plan responses to emergency situations, including first aid; train people; test and exercise the plan periodically.',
    evidence: ['Emergency plan', 'First aid / emergency response certificates', 'Drill records'],
  },
  {
    id: '45001-9.1.2', clause: '9.1.2', group: '9 Performance evaluation',
    title: 'Evaluation of compliance',
    requirement: 'Evaluate compliance with legal and other requirements at planned intervals and take action where needed.',
    evidence: ['Compliance evaluation record'],
  },
];

/* ------------------------------------------------------------------ */
/* VCA                                                                 */
/* ------------------------------------------------------------------ */

const vcaReqs: Requirement[] = [
  // 1 SHE policy, organization & leadership
  { id: 'vca-1.1', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'SHE policy statement (incl. alcohol & drugs)',
    requirement: 'A written SHE policy signed by top management, known to employees, covering the SHE commitments and the company rules on alcohol, drugs and medication.',
    evidence: ['Signed SHE policy', 'Alcohol & drugs policy', 'Evidence employees know it (induction, notice board)'] },
  { id: 'vca-1.2', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'SHE organization, tasks and responsibilities',
    requirement: 'SHE tasks, responsibilities and authorities are defined for all levels of the organization and known to the people concerned.',
    evidence: ['Organization chart', 'SHE responsibility matrix'] },
  { id: 'vca-1.3', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'SHE expertise',
    requirement: 'The company has access to a qualified SHE expert (internal or external) who advises management and operational staff.',
    evidence: ['Name and qualification of SHE expert', 'Agreement with external adviser (if external)'] },
  { id: 'vca-1.4', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'Leadership and management involvement',
    requirement: 'Management visibly leads on SHE: regular workplace visits, setting the example and active contribution to safe work and safety culture (strengthened in VCA 2026/6.1).',
    evidence: ['Management site-visit reports', 'Leadership programme / actions'] },
  { id: 'vca-1.5', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'Consultation with employees on SHE',
    requirement: 'Employees are consulted on SHE matters and can raise concerns; their input is recorded and acted on.',
    evidence: ['SHE meeting minutes', 'Suggestion / concern log'] },
  { id: 'vca-1.6', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'SHE legislation – identification and compliance',
    requirement: 'A demonstrable system to identify relevant SHE legislation, translate it into company measures and check compliance (stronger emphasis in VCA 2026/6.1).',
    evidence: ['Legal register', 'Compliance check'] },
  { id: 'vca-1.7', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'Internal SHE audits and management review',
    requirement: 'The SHE management system is audited internally at least annually and reviewed by management; improvement actions are recorded and followed up.',
    evidence: ['Internal audit report', 'Management review / SHE annual plan'] },
  { id: 'vca-1.8', clause: '1', group: '1 SHE policy, organization & leadership', vcaLevels: ALL_VCA,
    title: 'SHE objectives and action plan',
    requirement: 'SHE objectives and an annual SHE action plan, derived from the risk inventory, incidents and audits, with owners and deadlines.',
    evidence: ['Annual SHE action plan', 'Progress monitoring'] },

  // 2 Risk management
  { id: 'vca-2.1', clause: '2', group: '2 SHE risk management', vcaLevels: ALL_VCA,
    title: 'Company risk inventory & evaluation (RI&E)',
    requirement: 'A current, written inventory and evaluation of the SHE risks of all company activities with an action plan; reviewed when things change.',
    evidence: ['RI&E report and plan of action (plan van aanpak)'] },
  { id: 'vca-2.2', clause: '2', group: '2 SHE risk management', vcaLevels: ALL_VCA,
    title: 'Task risk analysis (TRA)',
    requirement: 'Task risk analyses are prepared for high-risk or non-routine tasks before work starts, and the resulting measures are communicated to the workers.',
    evidence: ['TRA forms signed by workers'] },
  { id: 'vca-2.3', clause: '2', group: '2 SHE risk management', vcaLevels: ALL_VCA,
    title: 'Last Minute Risk Analysis (LMRA)',
    requirement: 'Workers perform an LMRA at the workplace before starting a task and stop if the situation is unsafe.',
    evidence: ['LMRA cards / app records', 'Workers can explain the LMRA during interviews'] },

  // 3 Training
  { id: 'vca-3.1', clause: '3', group: '3 Training, information & instruction', vcaLevels: ALL_VCA,
    title: 'Basic safety training for operational employees',
    requirement: 'All operational employees (including temporary workers) hold a valid Basic Safety VCA (B-VCA) diploma.',
    evidence: ['Training matrix', 'Copies of B-VCA diplomas (CDR registered)'] },
  { id: 'vca-3.2', clause: '3', group: '3 Training, information & instruction', vcaLevels: ALL_VCA,
    title: 'Safety training for operational supervisors',
    requirement: 'All operational supervisors hold a valid VOL-VCA diploma (Safety for Operational Supervisors).',
    evidence: ['VOL-VCA diplomas'] },
  { id: 'vca-3.3', clause: '3', group: '3 Training, information & instruction', vcaLevels: ALL_VCA,
    title: 'Specialist training for high-risk work',
    requirement: 'Employees performing specialist high-risk tasks (e.g. scaffolding, lifting, confined spaces, electrical) hold the required certificates.',
    evidence: ['Specialist certificates per task'] },
  { id: 'vca-3.4', clause: '3', group: '3 Training, information & instruction', vcaLevels: ALL_VCA,
    title: 'Induction of new employees',
    requirement: 'New employees, temporary workers and hired staff receive a documented SHE induction before starting work.',
    evidence: ['Signed induction checklists'] },
  { id: 'vca-3.5', clause: '3', group: '3 Training, information & instruction', vcaLevels: ALL_VCA,
    title: 'Instruction on equipment, substances and PPE',
    requirement: 'Employees are instructed on the safe use of equipment, hazardous substances and PPE relevant to their work.',
    evidence: ['Instruction records'] },

  // 4 Awareness & behaviour
  { id: 'vca-4.1', clause: '4', group: '4 SHE awareness & behaviour', vcaLevels: ALL_VCA,
    title: 'Toolbox meetings',
    requirement: 'Regular toolbox meetings (at least 10 per year per employee) on relevant SHE topics, with attendance registered and questions followed up.',
    evidence: ['Toolbox programme', 'Signed attendance lists'] },
  { id: 'vca-4.2', clause: '4', group: '4 SHE awareness & behaviour', vcaLevels: ALL_VCA,
    title: 'Safety culture and safe behaviour',
    requirement: 'Active promotion of safe behaviour: positive recognition, addressing unsafe behaviour, stop-work authority, and leadership skills of supervisors (emphasised in VCA 2026/6.1).',
    evidence: ['Safety culture programme', 'Behavioural observations', 'Stop-work records'] },

  // 5 Project SHE plan
  { id: 'vca-5.1', clause: '5', group: '5 Project SHE plan', vcaLevels: VCA2,
    title: 'Project SHE plan',
    requirement: 'For projects, a project-specific SHE plan is prepared that covers project risks, organization, subcontractors and emergency arrangements, and is kept up to date.',
    evidence: ['Project SHE plans'] },

  // 6 Environment
  { id: 'vca-6.1', clause: '6', group: '6 Environmental care', vcaLevels: ALL_VCA,
    title: 'Environmental aspects, waste and hazardous substances',
    requirement: 'Environmental risks of the work are known and controlled; waste is separated and disposed of legally; hazardous substances are registered and stored correctly.',
    evidence: ['Waste records / transport documents', 'Hazardous substances register', 'Safety data sheets'] },

  // 7 Emergencies
  { id: 'vca-7.1', clause: '7', group: '7 Emergency preparedness', vcaLevels: ALL_VCA,
    title: 'Emergency procedures and response organization',
    requirement: 'Emergency procedures exist for office, yard and projects; sufficient trained first-aiders / emergency responders; employees know what to do.',
    evidence: ['Emergency plan', 'First aid / emergency response certificates'] },
  { id: 'vca-7.2', clause: '7', group: '7 Emergency preparedness', vcaLevels: ALL_VCA,
    title: 'Emergency drills',
    requirement: 'Emergency procedures are practised periodically and evaluated.',
    evidence: ['Drill reports'] },

  // 8 Inspections
  { id: 'vca-8.1', clause: '8', group: '8 SHE inspections', vcaLevels: ALL_VCA,
    title: 'Workplace SHE inspections',
    requirement: 'Planned workplace inspections are carried out by supervisors and management using a checklist; findings are recorded and followed up.',
    evidence: ['Inspection programme', 'Inspection reports with actions'] },

  // 9 Occupational health
  { id: 'vca-9.1', clause: '9', group: '9 Occupational health', vcaLevels: ALL_VCA,
    title: 'Occupational health service and health risks',
    requirement: 'The company is affiliated with an occupational health service; health risks (noise, dust, vibration, substances, physical load, psychosocial load) are identified and controlled.',
    evidence: ['Contract with occupational health service', 'Exposure assessments'] },
  { id: 'vca-9.2', clause: '9', group: '9 Occupational health', vcaLevels: ALL_VCA,
    title: 'Periodic medical examinations',
    requirement: 'Employees are offered periodic occupational medical examinations relevant to the risks of their work.',
    evidence: ['Records of offers / participation (no medical data)'] },

  // 10 Equipment
  { id: 'vca-10.1', clause: '10', group: '10 Purchase & inspection of materials and equipment', vcaLevels: ALL_VCA,
    title: 'Purchasing of materials, equipment and PPE',
    requirement: 'SHE requirements are considered when purchasing equipment, materials, substances and PPE (CE marking, manuals, safety data sheets).',
    evidence: ['Purchase procedure / criteria', 'CE declarations'] },
  { id: 'vca-10.2', clause: '10', group: '10 Purchase & inspection of materials and equipment', vcaLevels: ALL_VCA,
    title: 'Inspection of equipment and tools',
    requirement: 'Tools, equipment, lifting gear, ladders, scaffolds and electrical tools are periodically inspected by competent persons and marked.',
    evidence: ['Equipment register', 'Inspection certificates / labels'] },
  { id: 'vca-10.3', clause: '10', group: '10 Purchase & inspection of materials and equipment', vcaLevels: ALL_VCA,
    title: 'Personal protective equipment',
    requirement: 'Suitable PPE is provided free of charge, issue is recorded, and use is supervised.',
    evidence: ['PPE matrix', 'PPE issue records'] },

  // 11 Procurement of services
  { id: 'vca-11.1', clause: '11', group: '11 Procurement of services', vcaLevels: VCA2,
    title: 'Selection and evaluation of subcontractors',
    requirement: 'Subcontractors are selected on SHE criteria (e.g. VCA certificate), SHE requirements are included in contracts and their SHE performance is evaluated.',
    evidence: ['Subcontractor pre-qualification', 'Contracts with SHE clauses', 'SHE evaluations'] },
  { id: 'vca-11.2', clause: '11', group: '11 Procurement of services', vcaLevels: ALL_VCA,
    title: 'Hiring temporary workers',
    requirement: 'Temporary workers are hired from agencies that are VCU-certified, and have the required qualifications before starting.',
    evidence: ['Agency VCU certificates', 'Temporary worker qualification checks'],
    appliesTo: (p) => p.usesTempWorkers },

  // 12 Incidents
  { id: 'vca-12.1', clause: '12', group: '12 Reporting & investigating incidents', vcaLevels: ALL_VCA,
    title: 'Reporting incidents and unsafe situations',
    requirement: 'Accidents, near misses and unsafe situations/acts are reported internally; serious accidents are reported to the authorities as legally required.',
    evidence: ['Incident register', 'Reports to labour inspectorate (where applicable)'] },
  { id: 'vca-12.2', clause: '12', group: '12 Reporting & investigating incidents', vcaLevels: ALL_VCA,
    title: 'Incident investigation and corrective actions',
    requirement: 'Incidents are investigated for underlying causes, corrective actions are taken and followed up, and lessons are shared.',
    evidence: ['Investigation reports', 'Action follow-up'] },
  { id: 'vca-12.3', clause: '12', group: '12 Reporting & investigating incidents', vcaLevels: ALL_VCA,
    title: 'Incident statistics and analysis',
    requirement: 'Incident statistics (including LTI frequency) are kept for at least the last 3 years and analysed for trends.',
    evidence: ['LTI frequency calculation', 'Trend analysis'] },
];

const byClause = (list: Requirement[]) =>
  [...list].sort((a, b) => {
    const x = a.clause.split('.').map(Number);
    const y = b.clause.split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const d = (x[i] ?? -1) - (y[i] ?? -1);
      if (d) return d;
    }
    return 0;
  });

export const STANDARDS: StandardDef[] = [
  {
    id: 'iso9001', code: 'ISO 9001', name: 'Quality management', short: 'Quality', edition: 'ISO 9001:2026',
    color: '#262563',
    note: 'ISO 9001:2026 replaces ISO 9001:2015, with a transition period of about three years. New certifications should target the 2026 edition. Check the clause numbers against your copy of the standard.',
    requirements: byClause(iso9001Reqs),
  },
  {
    id: 'iso14001', code: 'ISO 14001', name: 'Environmental management', short: 'Environment', edition: 'ISO 14001:2026',
    color: '#0a8200',
    note: 'ISO 14001:2026 was published in April 2026 and is followed by a three-year transition. It adds a clause on planning changes (6.3) and puts more weight on environmental conditions such as climate, biodiversity and resources.',
    requirements: byClause(iso14001Reqs),
  },
  {
    id: 'iso45001', code: 'ISO 45001', name: 'Occupational health & safety', short: 'OH&S', edition: 'ISO 45001:2018 + Amd 1:2024',
    color: '#dc2626',
    note: 'ISO 45001:2018 (with the 2024 climate amendment) is still the current edition. A revised edition is expected around 2027 and is likely to put more weight on psychosocial risk.',
    requirements: byClause(iso45001Reqs),
  },
  {
    id: 'vca', code: 'VCA', name: 'SHE Checklist Contractors (VCA / SCC)', short: 'VCA', edition: 'VCA 2026/6.1',
    color: '#ff8f2d',
    note: 'VCA 2026/6.1 has applied to all company audits since 1 July 2026. It puts more emphasis on leadership, safety culture and behaviour, legislation tracking, internal audits and responsibility across the supply chain. The 12 themes shown here follow the familiar VCA chapter structure. Always check the question numbers and the must-questions for each level against the official SSVV checklist.',
    requirements: vcaReqs,
  },
];

export const standardById = (id: StandardId) => STANDARDS.find((s) => s.id === id)!;

export const isTargeted = (p: Profile, id: StandardId) =>
  id === 'vca' ? p.targets.vca !== 'none' : p.targets[id];

export const requirementApplies = (p: Profile, std: StandardDef, r: Requirement) => {
  if (r.appliesTo && !r.appliesTo(p)) return false;
  if (std.id === 'vca') {
    if (p.targets.vca === 'none') return false;
    return !r.vcaLevels || r.vcaLevels.includes(p.targets.vca);
  }
  return true;
};

export const VCA_LEVEL_LABEL: Record<VcaLevel, string> = {
  none: 'Not targeted',
  vca1: 'VCA* (one star)',
  vca2: 'VCA** (two star)',
  petro: 'VCA Petrochemie',
};
