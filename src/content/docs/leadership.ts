import type { DocTemplate } from '../../types';
import { ACTIVITIES, CLIENT_TYPES, labelOf } from '../../data/options';
import {
  company, director, envScope, fill, h, has, isBE, isNL, isUK, joinAnd, legislation, note, ohsProvider, ol, p, pm,
  projectPlanTerm, qhse, recordsSection, relatedSection, sec, sections, sheScope, sign, small, standardsList, sup,
  sysShort, systemName, table, ul, vca, vca2,
} from '../helpers';

export const leadershipDocs: DocTemplate[] = [
  {
    id: 'POL-01',
    title: 'QHSE Policy Statement',
    type: 'policy',
    category: 'Leadership & Policy',
    summary: 'Top-management commitment to quality, health & safety and environment, signed and communicated to all staff.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-5.2', '9001-5.1'],
      iso14001: ['14001-5.2', '14001-5.1'],
      iso45001: ['45001-5.2', '45001-5.1'],
      vca: ['vca-1.1'],
    },
    build: (pr) => {
      const q = pr.targets.iso9001;
      const s = sheScope(pr);
      const e = envScope(pr);
      return sections(
        sec('intro', 'Our commitment',
          p(`${company(pr)} ${pr.scopeStatement ? `(${pr.scopeStatement.replace(/\.$/, '')})` : 'is a construction contractor'}. We believe that good work is safe, healthy and sustainable work, delivered right the first time. This policy sets out the commitments of the management of ${company(pr)} and applies to all employees, temporary workers, subcontractors and visitors at our offices, yards and project sites.`),
          p(`We have implemented an ${systemName(pr)} that meets the requirements of ${joinAnd(standardsList(pr)) || fill('target standards')}. The ${director(pr)} is ultimately responsible for this policy and for providing the resources to implement it.`),
        ),
        sec('commitments', 'We commit to',
          ul(
            q && '**Satisfying our clients**: understanding their requirements before we commit, delivering projects on time, within budget and to the agreed quality, and handling feedback and complaints promptly.',
            s && '**Providing safe and healthy working conditions** to prevent work-related injury and ill health, for our own people as well as subcontractors, temporary workers, visitors and the public around our sites.',
            s && '**Eliminating hazards and reducing risks** by applying the hierarchy of controls: elimination, substitution, engineering controls, organizational measures and, as a last resort, personal protective equipment.',
            e && '**Protecting the environment and preventing pollution**: minimising waste, noise, dust, emissions and energy use, separating waste at source and handling hazardous substances responsibly. We consider the effects of climate change on our work and the life-cycle impact of the materials and methods we choose.',
            '**Complying with all applicable legal requirements**, client requirements and other obligations we subscribe to.',
            s && '**Consulting and involving our workers** and their representatives in health and safety matters. Everyone has the right and the duty to **stop work** when a situation is unsafe, without fear of reprisal.',
            '**Continually improving** our management system and our performance through measurable objectives, inspections, audits, incident investigation and management review.',
            '**Developing competent people**: training, instructing and supervising everyone so they can do their work well and safely.',
            pr.usesSubcontractors && '**Selecting and managing subcontractors and suppliers** who share our standards, and holding them to the same rules on our sites.',
            q && '**Promoting a culture of quality and ethical behaviour** in which everyone takes ownership of their work and feels free to raise problems.',
          ),
        ),
        s && sec('alcohol', 'Alcohol, drugs and medication',
          p(`Working under the influence of alcohol, drugs or medication that impairs alertness is not permitted at any ${company(pr)} location. The detailed rules, including checks and consequences, are set out in POL-02 Alcohol, Drugs & Medication Policy.`),
        ),
        sec('responsibilities', 'Everyone has a role',
          ul(
            `**Management** sets the example, provides resources, visits sites regularly and reviews performance.`,
            `**${pm(pr)}s and ${sup(pr)}s** plan work safely, give instructions, carry out inspections and address unsafe behaviour.`,
            `**Every employee** follows the rules and instructions, uses the prescribed protective equipment, carries out a Last Minute Risk Analysis before starting, reports incidents and unsafe situations, and stops work when it is unsafe.`,
            pr.usesSubcontractors && `**Subcontractors and temporary workers** comply with this policy and our site rules.`,
          ),
        ),
        sec('objectives', 'Objectives and review',
          p(`We translate this policy into measurable ${sysShort(pr)} objectives every year (see PR-04 Objectives, Targets & Annual Action Plan). Progress is monitored throughout the year and reviewed in the management review.`),
          p(`This policy is communicated during induction${vca(pr) ? ' and toolbox meetings' : ''}, is displayed at our offices${pr.hasWorkshopOrYard ? ', yard' : ''} and project sites, and is available to interested parties on request${pr.website ? ` and on ${pr.website}` : ''}. It is reviewed at least once a year, and sooner if circumstances change.`),
        ),
        sec('signature', 'Approval',
          sign(`${pr.directorName || fill('Name')}, ${director(pr)}`),
          isNL(pr) && vca(pr)
            ? note('VCA tip: auditors interview employees about the main points of this policy. Make sure it is discussed during induction and in at least one toolbox meeting a year.')
            : note('Tip: auditors check that the policy is signed and dated, is no more than one year old, and that employees can explain its main points.'),
        ),
      );
    },
  },
  /* ================================================================ */
  /* MAN-01 Integrated Management System Manual                        */
  /* ================================================================ */
  {
    id: 'MAN-01',
    title: 'Management System Manual',
    type: 'manual',
    category: 'Leadership & Policy',
    summary: 'Top-level description of the management system: scope, processes, how each requirement is met and the document structure.',
    owner: (pr) => qhse(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-4.3', '9001-4.4', '9001-7.5'],
      iso14001: ['14001-4.3', '14001-4.4', '14001-7.5'],
      iso45001: ['45001-4.3', '45001-4.4', '45001-7.5'],
      vca: ['vca-1.2'],
    },
    build: (pr) => {
      const q = pr.targets.iso9001;
      const s = sheScope(pr);
      const e = envScope(pr);
      const activityList = pr.activities.map((a) => labelOf(ACTIVITIES, a));
      const clientList = pr.clientTypes.map((c) => labelOf(CLIENT_TYPES, c));
      const exclusions: string[][] = [];
      if (q && !pr.doesDesign) {
        exclusions.push([
          'ISO 9001 – 8.3 Design and development',
          `${company(pr)} builds to designs, specifications and drawings supplied by the client or the client's architect/engineer. We do not carry design responsibility. Work-preparation activities such as shop drawings and method statements are controlled under PR-13. If a contract includes design responsibility, this exclusion is reassessed under PR-06.`,
        ]);
      }
      const clauseRows: string[][] = [
        ['4 Context of the organization', 'Annual context analysis, register of interested parties and a defined scope for the management system.', 'PR-01, F-01, MAN-01 §3'],
        ['5 Leadership', `The ${director(pr)} signs the policy, assigns roles, chairs the management review${s ? ' and visits sites regularly' : ''}.${s ? ' Workers are consulted through toolbox and SHE meetings.' : ''}`, `POL-01, PR-05, F-05${s ? ', PR-08, PL-01' : ''}`],
        ['6 Planning', `Risks and opportunities, ${e ? 'environmental aspects, ' : ''}${s ? 'hazards, ' : ''}legal requirements and annual objectives with an action plan.`, `PR-02, PR-03, PR-04${s ? ', PR-19' : ''}${e ? ', PR-25' : ''}, PR-06`],
        ['7 Support', 'Resources, competence and training, awareness, communication and control of documents and records.', `PR-07, PR-08, PR-09, PR-10${s ? ', PR-11' : ''}`],
        ['8 Operation', `Project processes from ${q ? 'tender' : 'work preparation'} to handover, purchasing and subcontracting${s ? ', high-risk work, emergency preparedness' : ''}${e ? ', environmental controls' : ''}.`,
          [q && 'PR-12', 'PR-13', q && pr.doesDesign && 'PR-14', 'PR-15', q && 'PR-16', q && 'PR-17', s && 'PR-18', s && 'PR-22', s && 'PR-23', s && 'PR-24', e && 'PR-26', (vca2(pr) || pr.targets.iso45001) && 'PL-02', q && 'PL-03'].filter(Boolean).join(', ')],
        ['9 Performance evaluation', `KPIs, ${s ? 'workplace inspections, ' : ''}${q ? 'customer satisfaction, ' : ''}compliance evaluation, internal audit and management review.`, `PR-27${s ? ', PR-20' : ''}${q ? ', PR-31' : ''}, PR-03, PR-28, PR-29`],
        ['10 Improvement', `${s ? 'Incident investigation, ' : ''}nonconformity, corrective action and continual improvement.`, `PR-30${s ? ', PR-21' : ''}`],
      ];
      const vcaRows: string[][] = vca(pr) ? [
        ['1 SHE policy, organization & leadership', 'POL-01, POL-02, PR-05, PR-03, PR-28, PR-29, PR-04, PL-01'],
        ['2 SHE risk management', 'PR-19, F-06, F-07, F-08'],
        ['3 Training, information & instruction', 'PR-07, F-09, F-10'],
        ['4 SHE awareness & behaviour', 'PR-08, F-11, POL-03, PL-01'],
        vca2(pr) ? ['5 Project SHE plan', 'PL-02'] : ['5 Project SHE plan', 'Not applicable to VCA* (no subcontracting of work); see PL-02 if the level changes'],
        ['6 Environmental care', 'PR-25, PR-26, PR-24, F-21, F-23'],
        ['7 Emergency preparedness', 'PR-22, F-24'],
        ['8 SHE inspections', 'PR-20, F-12, F-13'],
        ['9 Occupational health', 'PR-23'],
        ['10 Purchase & inspection of materials and equipment', 'PR-10, PR-11, F-17, F-18'],
        vca2(pr) ? ['11 Procurement of services', 'PR-15, F-19, F-20'] : ['11 Procurement of services', pr.usesTempWorkers ? 'PR-15 (temporary workers from VCU-certified agencies)' : 'Not applicable to VCA* unless temporary workers are hired; see PR-15'],
        ['12 Reporting & investigating incidents', 'PR-21, F-14, F-15, F-16'],
      ] : [];
      return sections(
        sec('about', '1. About this manual',
          p(`This manual describes the ${systemName(pr)} of ${company(pr)}. It explains how the organization is set up, which processes we use, and how we meet the requirements of ${joinAnd(standardsList(pr)) || fill('target standards')}. It is the entry point to all other policies, procedures, plans, forms and registers.`),
          p(`The manual is maintained by the ${qhse(pr)} and approved by the ${director(pr)}. It is reviewed at least once a year as part of the management review (PR-29). The electronic version is the controlled copy; printed copies are uncontrolled unless stamped "controlled copy".`),
        ),
        sec('profile', '2. Company profile',
          table(['Item', 'Details'], [
            ['Legal name', company(pr)],
            ['Address', [pr.address, pr.city].filter(Boolean).join(', ') || fill('Address')],
            ['Registration number', pr.registrationNo || fill('Chamber of Commerce / company registration number')],
            ['Website', pr.website || fill('Website')],
            ['Number of employees', pr.employees ? String(pr.employees) : fill('Number of employees')],
            ['Management', `${pr.directorName || fill('Name')} (${director(pr)})`],
            ['Management system coordinator', `${pr.qhseName || fill('Name')} (${qhse(pr)})`],
            ['Main activities', activityList.length ? activityList.join('; ') : fill('Main activities')],
            ['Typical clients', clientList.length ? clientList.join('; ') : fill('Typical clients')],
            ['Use of subcontractors', pr.usesSubcontractors ? 'Yes: specialist trades are subcontracted under PR-15' : 'No: all work is carried out by our own employees'],
            ['Use of temporary workers', pr.usesTempWorkers ? 'Yes: hired through agencies under PR-15' : 'No'],
          ], [30, 70]),
        ),
        sec('scope', '3. Scope of the management system',
          p(`**Scope statement:** ${pr.scopeStatement || fill('e.g. "General building contracting, renovation and maintenance of residential and commercial buildings"')}, carried out from our office in ${pr.city || fill('city')}${pr.hasWorkshopOrYard ? ', our yard/workshop' : ''} and on temporary project sites ${isNL(pr) ? 'in the Netherlands' : isBE(pr) ? 'in Belgium' : isUK(pr) ? 'in the United Kingdom' : fill('region / countries')}.`),
          p(`The management system covers all employees, temporary workers${pr.usesSubcontractors ? ', subcontractors working under our control' : ''} and visitors. When setting the scope we took into account the issues identified in the context analysis (PR-01), the requirements of interested parties (F-01) and the activities and services listed above.`),
          q && h('Requirements that do not apply'),
          q && (exclusions.length
            ? table(['Requirement', 'Justification'], exclusions, [30, 70])
            : p('All requirements of ISO 9001 apply to our activities, including design and development (PR-14).')),
          (pr.targets.iso14001 || pr.targets.iso45001) && note('ISO 14001 and ISO 45001 do not allow requirements to be excluded. All their clauses apply in full within the defined scope.'),
          vca(pr) && p(`**VCA level:** ${pr.targets.vca === 'vca1' ? 'VCA* is for companies that carry out work themselves without subcontracting it. If we start subcontracting work, we must move to VCA**.' : pr.targets.vca === 'vca2' ? 'VCA** is for main contractors and companies that subcontract work; chapters 5 and 11 apply in full.' : 'VCA Petrochemie is for contractors working in the (petro)chemical industry; all chapters apply, including the additional petrochemical requirements.'}`),
        ),
        sec('context', '4. Context and interested parties',
          p('Management analyses the internal and external issues and the needs of interested parties at least once a year, and whenever significant changes occur. The method is described in PR-01. The results are recorded in the context analysis and in the Interested Parties Register (F-01). They feed into the Risk & Opportunity Register (F-02) and the annual objectives (PR-04).'),
        ),
        sec('processes', '5. Process map',
          p('Our work is organized as a set of interacting processes. Management processes steer the organization, primary processes deliver projects to our clients, and support processes make the primary processes possible. Each process has an owner and a governing document.'),
          table(['Type', 'Process', 'Owner', 'Governing documents'], [
            ['Management', 'Context, strategy, risks & opportunities', director(pr), 'PR-01, PR-02'],
            ['Management', 'Policy, objectives & planning', director(pr), 'POL-01, PR-04'],
            ['Management', 'Performance monitoring, internal audit & management review', qhse(pr), 'PR-27, PR-28, PR-29'],
            ['Management', 'Improvement & corrective action', qhse(pr), 'PR-30, PR-06'],
            q && ['Primary', 'Acquisition, tendering & contract review', director(pr), 'PR-12, F-32'],
            q && pr.doesDesign && ['Primary', 'Design & engineering', fill('Design lead'), 'PR-14'],
            ['Primary', 'Work preparation & project planning', pm(pr), `PR-13${q ? ', PL-03' : ''}${(vca2(pr) || pr.targets.iso45001) ? ', PL-02' : ''}`],
            ['Primary', 'Purchasing & subcontracting', pr.usesSubcontractors ? pm(pr) : director(pr), 'PR-15'],
            ['Primary', 'Execution on site', sup(pr), `PR-13${s ? ', PR-18, PR-19' : ''}`],
            q && ['Primary', 'Inspection, testing & handover', pm(pr), 'PR-16, PR-17'],
            q && ['Primary', 'Aftercare, warranty & customer feedback', pm(pr), 'PR-13, PR-31'],
            ['Support', 'People, competence & induction', director(pr), 'PR-07'],
            ['Support', 'Communication & consultation', qhse(pr), 'PR-08'],
            ['Support', 'Documents & records', qhse(pr), 'PR-09'],
            ['Support', 'Equipment, plant & measuring instruments', fill('Equipment manager'), `PR-10${s ? ', PR-11' : ''}`],
            s && ['Support', 'Health & safety risk management', qhse(pr), 'PR-19 to PR-24'],
            e && ['Support', 'Environmental management', qhse(pr), 'PR-25, PR-26'],
            ['Support', 'Legal compliance', qhse(pr), 'PR-03'],
          ], [14, 40, 20, 26]),
          p('The main sequence of the primary process is: enquiry → tender & contract review → work preparation → purchasing → execution → inspection & handover → aftercare. Management processes set the direction and check the results, and the feedback goes back into planning (Plan-Do-Check-Act).'),
        ),
        sec('requirements', '6. How we meet the requirements',
          p(`The table below shows, for each clause of the harmonized structure shared by ${joinAnd(standardsList(pr).filter((x) => x.startsWith('ISO'))) || 'the ISO standards'}, how ${company(pr)} meets the requirements and where the detail is documented.`),
          table(['Clause', 'How we meet it', 'Documents'], clauseRows, [22, 50, 28]),
          vca(pr) && h('VCA chapters'),
          vca(pr) && table(['VCA chapter', 'Documents'], vcaRows, [40, 60]),
          vca(pr) && note('The VCA chapter structure shown here follows VCA 2026/6.1. Check the question numbers and the must-questions against the official SSVV checklist for your level.'),
        ),
        sec('hierarchy', '7. Document structure',
          table(['Level', 'Document type', 'Purpose', 'Examples'], [
            ['1', 'Manual & policies', 'Why and what: direction and commitments', 'MAN-01, POL-01, POL-02, POL-03'],
            ['2', 'Procedures & plans', 'Who does what, when and how', 'PR-01 to PR-31, PL-01 to PL-03'],
            ['3', 'Forms, registers, checklists & work instructions', 'Templates used to carry out and record the work', 'F-01 to F-34'],
            ['4', 'Records', 'Evidence that the work was done', 'Completed forms, certificates, reports, minutes'],
          ], [8, 26, 34, 32]),
          p('Documents are numbered, versioned, approved and listed in the Document Master List (F-31). How documents and records are created, changed, approved, distributed, retained and disposed of is described in PR-09.'),
        ),
        sec('approval', 'Approval',
          sign(`${pr.directorName || fill('Name')}, ${director(pr)}`, `${pr.qhseName || fill('Name')}, ${qhse(pr)}`),
        ),
      );
    },
  },

  /* ================================================================ */
  /* POL-02 Alcohol, Drugs & Medication Policy                         */
  /* ================================================================ */
  {
    id: 'POL-02',
    title: 'Alcohol, Drugs & Medication Policy',
    type: 'policy',
    category: 'Leadership & Policy',
    summary: 'Rules on alcohol, drugs and medication, the fitness-for-work check by supervisors, support and consequences.',
    owner: (pr) => director(pr),
    mandatory: true,
    appliesTo: (pr) => sheScope(pr),
    refs: { iso45001: ['45001-5.2', '45001-8.1'], vca: ['vca-1.1'] },
    build: (pr) => sections(
      sec('purpose', 'Purpose',
        p(`Construction work involves machinery, heights, traffic and heavy loads. Being under the influence of alcohol, drugs or certain medication greatly increases the risk of accidents, for the person concerned and for colleagues and the public. This policy sets out the rules of ${company(pr)} and how we enforce them, and the support available to employees who have a problem.`),
      ),
      sec('scope', 'Scope',
        p(`This policy applies to all employees, temporary workers${pr.usesSubcontractors ? ', subcontractors' : ''} and visitors at all ${company(pr)} locations: offices${pr.hasWorkshopOrYard ? ', yard and workshop' : ''}, project sites and company vehicles. It also applies during breaks, during on-call duty and while travelling for work.`),
      ),
      sec('rules', 'Rules',
        ol(
          'It is forbidden to be at work under the influence of alcohol or drugs, or to possess, use, sell or hand out alcohol or drugs during working hours, including breaks.',
          `It is forbidden to drive a company vehicle or operate machinery or equipment under the influence. ${isNL(pr) ? 'The legal limit for driving does not apply at work: our rule is **zero**.' : 'Our rule is **zero**, regardless of the legal limit for driving.'}`,
          'Do not drink alcohol in the hours before starting work in such quantities that it is still present at the start of the shift (as a rule of thumb, the body takes at least one hour to break down one standard drink).',
          `If you use medication that may affect alertness or reaction speed${isNL(pr) ? ' (in the Netherlands, medication with a yellow warning label)' : ''}, ask your doctor or pharmacist whether it is safe to work, and report this to your ${sup(pr)} before starting work. You do not have to say which medication it is. Your supervisor decides, if necessary together with the occupational physician, whether you can do your normal tasks, need adjusted tasks or must not work.`,
          'Alcohol may only be served at company events outside working hours, with the written permission of management, and never to people who will then drive or work.',
          'Anyone who sees a colleague who appears to be under the influence must tell the supervisor straight away. Reporting is a matter of safety, not of betrayal.',
        ),
      ),
      sec('fitness', 'Fitness-for-work check by supervisors',
        p(`Every ${sup(pr)} checks at the start of work whether everyone is fit to work. Signs of impairment include the smell of alcohol, slurred speech, unsteady walking, red or glassy eyes, unusual behaviour and repeated late arrival.`),
        ol(
          'If you suspect that someone is under the influence, stop the person from working immediately and take them to a safe place.',
          'Talk to the person in private, with a second person present if possible. Describe what you observed, without judging.',
          'Do not let the person drive. Arrange safe transport home (a colleague, family member or taxi) at the expense of the company. In serious cases, call medical help.',
          `Inform the ${director(pr)} the same day and record the facts (date, time, observations, witnesses, actions taken). Keep this record confidential.`,
          'Hold a follow-up conversation before the person returns to work. Agree on any conditions and point out the support available.',
        ),
      ),
      sec('testing', 'Testing',
        isNL(pr) && p('Under Dutch privacy law, employers may in general not test employees for alcohol or drugs on their own initiative, except where a specific law allows it. We therefore rely on the fitness-for-work check by supervisors. When our employees work on client sites with a testing regime (for example in the petrochemical industry), they must cooperate with the client\'s rules. Refusing to cooperate means that you cannot work on that site.'),
        isBE(pr) && p('In line with collective labour agreement no. 100 (CAO/CCT 100), testing is only used as part of this preventive policy and under its conditions. It is never used for repression alone, and the employee has the right to a second test. The work rules (arbeidsreglement) set out which tests may be used, for which positions, and the procedure.'),
        isUK(pr) && p('Testing for cause (after an incident or reasonable suspicion) and random testing for safety-critical roles may be carried out where employees have consented in their contract of employment. Testing is carried out by a qualified provider. A refusal is treated as a positive result.'),
        !isNL(pr) && !isBE(pr) && !isUK(pr) && p(`Testing is only carried out where national law allows it, with the employee's consent, by a qualified provider. ${fill('Describe the local testing rules, if any')}. On client sites with a testing regime, employees cooperate with the client's rules.`),
      ),
      sec('support', 'Help and support',
        p(`${company(pr)} would rather help than punish. An employee who has a problem with alcohol, drugs or medication and asks for help **before** an incident occurs will be supported, for example through the occupational physician of ${ohsProvider(pr)}, their general practitioner or an addiction care service. Agreements on treatment and adjusted work are recorded confidentially. Medical information is never stored in the personnel file.`),
        p(`Employees can also raise the subject confidentially with ${fill('confidential counsellor (vertrouwenspersoon) or HR contact')}.`),
      ),
      sec('consequences', 'Consequences of violations',
        table(['Situation', 'Consequence'], [
          ['First violation (under the influence, no incident)', 'Removed from work for the rest of the day without pay; written warning; follow-up conversation'],
          ['Repeated violation', 'Final written warning; possible suspension'],
          ['Violation causing danger or an incident, dealing or handing out drugs at work', 'Immediate suspension; possible summary dismissal'],
          ['Temporary worker or subcontractor', 'Immediately removed from the site; possible permanent refusal of access; agency or employer informed'],
        ], [45, 55]),
        p('Sanctions are applied in line with the employment contract, the work rules and applicable law.'),
      ),
      sec('communication', 'Communication',
        p(`This policy is explained during induction (F-10)${vca(pr) ? ', discussed in a toolbox meeting at least once a year (F-11)' : ''} and posted on notice boards. Supervisors receive instruction on recognising signs of impairment and on how to hold the conversation.`),
      ),
      sec('approval', 'Approval', sign(`${pr.directorName || fill('Name')}, ${director(pr)}`)),
    ),
  },

  /* ================================================================ */
  /* POL-03 Golden Rules & Stop-Work Authority                         */
  /* ================================================================ */
  {
    id: 'POL-03',
    title: 'Safety Golden Rules & Stop-Work Authority',
    type: 'policy',
    category: 'Leadership & Policy',
    summary: 'A short set of non-negotiable life-saving rules tailored to your high-risk activities, plus everyone\'s right and duty to stop unsafe work.',
    owner: (pr) => director(pr),
    appliesTo: (pr) => sheScope(pr),
    refs: { iso45001: ['45001-5.1', '45001-8.1.2', '45001-5.4'], vca: ['vca-4.2', 'vca-2.3'] },
    build: (pr) => {
      const fallHeight = isNL(pr) ? '2.5 m' : isUK(pr) ? 'any height at which a fall could cause injury' : '2 m';
      const trench = isUK(pr) ? '1.2 m' : '1.25 m';
      const rules: [string, string][] = [
        ['Take 2 minutes: do an LMRA', 'Do a Last Minute Risk Analysis before every task and whenever the situation changes. If you are in doubt, do not start.'],
        ['Stop when it is unsafe', 'Everyone may and must stop unsafe work, whatever their position. Nobody will be blamed for stopping work in good faith.'],
        ['Wear your PPE', 'Wear the personal protective equipment required for the site and the task: at least a helmet, safety shoes and high-visibility clothing, plus task-specific PPE.'],
        ['Fit for work', 'Never work under the influence of alcohol, drugs or impairing medication (POL-02).'],
        ['Report it', 'Report every accident, near miss and unsafe situation to your supervisor the same day.'],
        ['Never bypass safety devices', 'Do not remove guards, barriers, edge protection or interlocks unless you have a permit and alternative protection is in place.'],
        ['Use approved equipment only', 'Only use equipment that is inspected (label or register), that you are trained for and authorised to use.'],
      ];
      if (has(pr, 'height')) rules.push(['Protect against falls', `Use edge protection, scaffolds or MEWPs. Where collective protection is not possible, wear a harness and stay clipped on. Fall protection is required from ${fallHeight}. Never use a ladder as a workplace when a better solution is possible, and never enter an unprotected roof edge or opening.`]);
      if (has(pr, 'excavation')) rules.push(['Dig safely', `Never dig without the cable and pipe information (${isNL(pr) ? 'KLIC notification' : 'utility drawings'}) on site and a cable locator check. Dig by hand near services. Never enter an unsupported trench deeper than ${trench}.`]);
      if (has(pr, 'lifting')) rules.push(['Never under a suspended load', 'Stay out of the area under and around loads being lifted. Lifts are only made with inspected lifting gear, by a certified operator and slinger/banksman, according to the lifting plan.']);
      if (has(pr, 'hotwork')) rules.push(['Hot work only with a permit', 'Welding, cutting, grinding and torch-on work require a hot work permit, a fire extinguisher at hand and a fire watch after the work stops, for the period stated on the permit.']);
      if (has(pr, 'confined')) rules.push(['Confined spaces: permit, gas test, standby', 'Never enter a confined space without a permit, a gas measurement and a trained standby person outside.']);
      if (has(pr, 'electrical')) rules.push(['Isolate, lock, test', 'Work dead. Isolate and lock out energy sources, and test before touching. Live work only by authorised persons with a specific permit.']);
      if (has(pr, 'substances')) rules.push(['Know your substances', 'Read the label and the safety instructions before use, use the prescribed controls and PPE, and never decant into unlabelled containers.']);
      if (has(pr, 'dust')) rules.push(['Control dust at source', 'Never dry-cut, dry-drill or dry-sweep stone, concrete or brick. Use water suppression or on-tool extraction and the right respiratory protection.']);
      if (has(pr, 'asbestos')) rules.push(['Suspect asbestos? Stop!', 'If you find material that may contain asbestos and that is not in the asbestos inventory, stop work immediately, keep others away and inform your supervisor.']);
      if (has(pr, 'plant')) rules.push(['Keep clear of moving plant', 'Make eye contact with the operator before approaching, stay out of the swing radius, and use walkways. Plant operators wear seatbelts and only drive with a valid certificate.']);
      if (has(pr, 'demolition')) rules.push(['Follow the demolition plan', 'Only demolish according to the approved demolition plan and sequence. Never weaken a structure without checking its stability.']);
      if (has(pr, 'water')) rules.push(['Near water: wear a life jacket', 'Wear an automatic life jacket within 2 m of open water and make sure rescue equipment is present.']);
      return sections(
        sec('purpose', 'Purpose',
          p(`Most serious accidents in construction come from a small number of activities. The Golden Rules below are the non-negotiable rules of ${company(pr)} for those activities. They apply to everyone on our sites: employees, temporary workers${pr.usesSubcontractors ? ', subcontractors' : ''} and visitors.`),
        ),
        sec('rules', 'Our Golden Rules',
          table(['#', 'Rule', 'What it means'], rules.map(([r, d], i) => [String(i + 1), `**${r}**`, d]), [6, 28, 66]),
        ),
        sec('stopwork', 'Stop-Work Authority',
          p('Every person on our sites has the **right and the duty** to stop work that is unsafe or may harm people or the environment. Nobody will be disciplined or disadvantaged for stopping work in good faith, even if it later turns out that the work could safely have continued.'),
          h('How to stop work'),
          ol(
            'Say "STOP" clearly, and make sure the people involved and the operators of any machinery hear you.',
            'Make the situation safe if you can do so without danger to yourself (for example, switch off, put up a barrier or keep people away).',
            `Inform the ${sup(pr)} immediately.`,
            'Discuss the problem together with the people involved. Agree on the measures needed, and update the task risk analysis if necessary.',
            `Restart only when the ${sup(pr)} confirms that the situation is safe and everyone understands the measures.`,
            'Record the stop as an unsafe situation (F-14) so that we can learn from it. Management will thank the person who stopped the work.',
          ),
        ),
        sec('enforcement', 'Consequences of breaking a Golden Rule',
          p('We make a distinction between honest mistakes, which we learn from, and conscious violations. Breaking a Golden Rule on purpose, or knowingly allowing someone else to do so, is a serious matter. Depending on the circumstances it can lead to removal from the site, a written warning, or dismissal. For temporary workers and subcontractors it can lead to permanent refusal of site access. Supervisors who tolerate violations are held accountable as well.'),
        ),
        sec('communication', 'Communication',
          p(`The Golden Rules are explained during every induction (F-10), are on the back of the LMRA card (F-08), are posted in site offices and canteens, and are discussed in toolbox meetings (F-11). ${vca(pr) ? 'VCA auditors may ask employees on site about the Golden Rules and the Stop-Work Authority.' : ''}`),
        ),
        sec('approval', 'Approval', sign(`${pr.directorName || fill('Name')}, ${director(pr)}`)),
      );
    },
  },

  /* ================================================================ */
  /* PR-01 Context & Interested Parties                                */
  /* ================================================================ */
  {
    id: 'PR-01',
    title: 'Context of the Organization & Interested Parties',
    type: 'procedure',
    category: 'Context & Planning',
    summary: 'How management analyses internal and external issues (including climate change) and the needs of interested parties, and sets the scope.',
    owner: (pr) => director(pr),
    refs: {
      iso9001: ['9001-4.1', '9001-4.2', '9001-4.3'],
      iso14001: ['14001-4.1', '14001-4.2', '14001-4.3'],
      iso45001: ['45001-4.1', '45001-4.2', '45001-4.3'],
    },
    build: (pr) => {
      const e14 = pr.targets.iso14001;
      const s = sheScope(pr);
      return sections(
        sec('purpose', 'Purpose',
          p(`This procedure describes how ${company(pr)} identifies the internal and external issues that affect the results of its management system, and the needs and expectations of its interested parties. The results are used to determine the scope of the management system (MAN-01 §3), the risks and opportunities (PR-02) and the objectives (PR-04).`),
        ),
        sec('scope', 'Scope',
          p(`This procedure applies to the whole organization and to all processes within the scope of the ${systemName(pr)}.`),
        ),
        sec('resp', 'Responsibilities',
          table(['Role', 'Responsibility'], [
            [director(pr), 'Leads the annual context analysis, approves the results and decides on the scope.'],
            [qhse(pr), 'Prepares and facilitates the analysis, maintains the Interested Parties Register (F-01) and links the results to PR-02.'],
            [`${pm(pr)}s / ${sup(pr)}s`, 'Provide input from projects, clients and the site (e.g. new requirements, complaints from neighbours).'],
            s && ['Employees / employee representatives', 'Are consulted on issues and needs related to health and safety.'],
          ], [30, 70]),
        ),
        sec('procedure', 'Procedure',
          h('1. Analyse internal and external issues (at least once a year)'),
          ol(
            `The ${qhse(pr)} prepares a context workshop with the management team, normally in the quarter before the management review.`,
            'Use a structured method: SWOT (strengths, weaknesses, opportunities, threats) or PESTLE (political, economic, social, technological, legal, environmental).',
            'Record each issue with a short description and whether it has a positive or negative effect on our ability to achieve the intended results.',
            '**Climate change:** explicitly decide and record whether climate change is a relevant issue for us. Typical effects in construction are heat stress for workers, extreme rainfall and flooding of excavations and sites, storm damage, drought affecting groundwater and foundations, changing client demand for sustainable and energy-neutral buildings, and CO₂ reporting requirements in tenders.',
            e14 && '**Environmental conditions:** also record the environmental conditions that affect us or that we affect, such as local air quality and noise sensitivity around sites, soil and groundwater contamination, scarcity of raw materials (sand, gravel, timber), biodiversity and protected species on or near sites, and nitrogen deposition rules.',
            'Transfer issues that require action to the Risk & Opportunity Register (F-02).',
          ),
          table(['Category', 'Typical issues in construction (examples to consider)'], [
            ['External – market & economy', 'Order book and tender pipeline; price changes for materials and energy; payment behaviour of clients; competition'],
            ['External – labour market', 'Shortage of skilled workers; dependency on temporary workers and labour migrants; ageing workforce'],
            ['External – legislation', `Changes in building, environmental and OH&S legislation${isNL(pr) ? ' (e.g. Omgevingswet, Wkb, nitrogen rules)' : ''}; client SHE requirements; certification requirements in tenders`],
            ['External – technology', 'BIM, digital site management, prefabrication and modular building, electric plant'],
            ['External – environment & climate', 'Extreme weather, flooding, heat; circular building; CO₂ reduction demands'],
            ['Internal – people', 'Competence, workload, safety culture, absenteeism, succession of key persons'],
            ['Internal – organization', 'Dependence on a few clients or subcontractors; cash flow; equipment condition; IT systems'],
          ], [28, 72]),
          h('2. Identify interested parties and their requirements'),
          ol(
            'List the interested parties that are relevant to the management system, using the table below as a starting point.',
            'For each party, record their relevant needs and expectations, including climate-related ones, and decide which of these we accept as a **compliance obligation** (legal requirements always; voluntary commitments where we decide so).',
            'Record how we monitor each party (e.g. contract meetings, surveys, permits, inspections).',
            'Record the results in the Interested Parties Register (F-01). Compliance obligations are added to the Legal Register (F-03).',
          ),
          table(['Interested party', 'Typical needs and expectations'], [
            ['Clients', 'Quality, price, time, safety on site, certificates (ISO/VCA), sustainability, communication'],
            ['Employees', 'Safe and healthy work, fair pay, training, respect, job security'],
            pr.usesTempWorkers && ['Temporary workers & agencies', 'Clear instructions, induction, the same protection as our own staff'],
            pr.usesSubcontractors && ['Subcontractors', 'Clear scope and planning, payment on time, coordination on site'],
            ['Suppliers & equipment hire companies', 'Clear orders, payment on time, proper use of equipment'],
            ['Authorities (permits, labour inspectorate, environment)', 'Compliance with permits and legislation, reporting of serious accidents'],
            ['Neighbours & the public', 'Limited noise, dust, vibration and traffic nuisance; safety around the site; information'],
            ['Utility owners (cables & pipes)', 'Safe excavation, notification before digging'],
            ['Certification body', 'An effective management system that meets the standards'],
            ['Insurers & banks', 'Risk control, continuity'],
            ['Occupational health service', 'Cooperation on health risks and absenteeism'],
          ], [30, 70]),
          h('3. Determine and review the scope'),
          ol(
            'Based on steps 1 and 2 and on our activities, sites and services, the management confirms the scope of the management system.',
            'The scope and any requirements that do not apply (with a justification) are documented in MAN-01 §3.',
            'The scope is reviewed when activities, locations or certification requirements change.',
          ),
          h('4. Monitor and review'),
          p('The context analysis and F-01 are reviewed at least once a year in the management review (PR-29), and in between when significant changes occur (e.g. a new type of client, a new activity, new legislation, an acquisition). Changes are managed through PR-06.'),
        ),
        recordsSection([
          ['Context analysis (SWOT/PESTLE)', director(pr), 'Management system folder', '3 years'],
          ['Interested Parties Register (F-01)', qhse(pr), 'Management system folder', 'Current + previous version'],
          ['Management review minutes (F-29)', director(pr), 'Management system folder', '5 years'],
        ]),
        relatedSection(['MAN-01 Management System Manual', 'PR-02 Risk & Opportunity Management', 'PR-03 Legal & Other Requirements', 'PR-04 Objectives & Annual Action Plan', 'PR-29 Management Review', 'F-01 Interested Parties Register', 'F-02 Risk & Opportunity Register']),
      );
    },
  },

  /* ================================================================ */
  /* PR-02 Risk & Opportunity Management                               */
  /* ================================================================ */
  {
    id: 'PR-02',
    title: 'Risk & Opportunity Management',
    type: 'procedure',
    category: 'Context & Planning',
    summary: 'Method for identifying, scoring and treating business, quality, SHE and environmental risks and opportunities, including a 5×5 matrix.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-6.1'],
      iso14001: ['14001-6.1'],
      iso45001: ['45001-6.1'],
      vca: ['vca-1.8'],
    },
    build: (pr) => {
      const s = sheScope(pr);
      const e = envScope(pr);
      return sections(
        sec('purpose', 'Purpose',
          p(`This procedure describes how ${company(pr)} determines, assesses and addresses the risks and opportunities that can affect the management system and its intended results: satisfied clients${s ? ', no injuries or ill health' : ''}${e ? ', no harm to the environment' : ''}, legal compliance and continual improvement.`),
        ),
        sec('scope', 'Scope',
          p(`This procedure covers organization-level risks and opportunities that come from the context analysis, the interested parties and compliance obligations. ${s ? 'Hazards and OH&S risks of work activities are assessed in more detail with the method in PR-19. ' : ''}${e ? 'Environmental aspects are assessed with PR-25. ' : ''}Project-specific risks are assessed during tendering (PR-12) and work preparation (PR-13), using the same scoring method.`),
        ),
        sec('definitions', 'Definitions',
          table(['Term', 'Meaning'], [
            ['Risk', 'The effect of uncertainty: something that may happen and would have a negative effect on our objectives.'],
            ['Opportunity', 'A situation or change that may have a positive effect and that we can choose to pursue.'],
            ['Likelihood (L)', 'How likely it is that the risk will occur within the next year (scale 1–5).'],
            ['Impact (I)', 'How serious the consequences would be (scale 1–5).'],
            ['Risk score', 'L × I (1–25).'],
          ], [25, 75]),
        ),
        sec('resp', 'Responsibilities',
          table(['Role', 'Responsibility'], [
            [director(pr), 'Owns the risk & opportunity process; approves the register and the resources for actions.'],
            [qhse(pr), 'Maintains the Risk & Opportunity Register (F-02), facilitates assessments and monitors actions.'],
            ['Risk owners', 'Carry out the agreed actions and report on their effectiveness.'],
            [`${pm(pr)}s`, 'Identify and manage project risks and pass on recurring risks to the company register.'],
          ], [30, 70]),
        ),
        sec('procedure', 'Procedure',
          h('1. Identify'),
          ol(
            'Once a year, after the context analysis (PR-01), the management team identifies risks and opportunities. Sources: internal and external issues, needs of interested parties, compliance obligations (F-03), ' + [s && 'the company risk inventory (F-06)', e && 'significant environmental aspects (F-22)', 'incidents, complaints, audit results and nonconformities'].filter(Boolean).join(', ') + '.',
            'Risks and opportunities are also identified during the year, for example when a change is planned (PR-06), after a serious incident or a lost tender, or when new legislation is published.',
            'Record each item in F-02 with a description, cause and possible consequences.',
          ),
          h('2. Assess'),
          p('Score each risk for likelihood and impact using the scales below, then calculate the risk score.'),
          table(['Score', 'Likelihood', 'Impact'], [
            ['1', 'Very unlikely (less than once in 10 years)', 'Negligible: no injury, cost < €1,000, no client effect'],
            ['2', 'Unlikely (once in 5–10 years)', 'Minor: first-aid injury, cost €1,000–10,000, minor complaint'],
            ['3', 'Possible (once in 1–5 years)', 'Moderate: lost-time injury, cost €10,000–50,000, formal complaint, local environmental damage'],
            ['4', 'Likely (about once a year)', 'Major: permanent injury, cost €50,000–250,000, loss of a client, notice from an authority'],
            ['5', 'Almost certain (several times a year)', 'Critical: fatality, cost > €250,000, loss of certificate or licence, serious environmental damage'],
          ], [10, 40, 50]),
          table(['Likelihood ↓ / Impact →', '1', '2', '3', '4', '5'], [
            ['5', '5 M', '10 H', '15 H', '20 VH', '25 VH'],
            ['4', '4 L', '8 M', '12 H', '16 H', '20 VH'],
            ['3', '3 L', '6 M', '9 M', '12 H', '15 H'],
            ['2', '2 L', '4 L', '6 M', '8 M', '10 H'],
            ['1', '1 L', '2 L', '3 L', '4 L', '5 M'],
          ]),
          table(['Score', 'Level', 'Required response'], [
            ['1–4', 'Low (L)', 'Accept; monitor at the annual review.'],
            ['5–9', 'Medium (M)', 'Reduce where reasonably practicable; action owner and deadline within 6 months.'],
            ['10–16', 'High (H)', 'Action required; plan approved by management within 1 month; report progress at every management meeting.'],
            ['20–25', 'Very high (VH)', 'Not acceptable. Immediate action; if it concerns an activity, it must not start or continue until the risk is reduced.'],
          ], [12, 20, 68]),
          p('**Opportunities** are assessed on expected benefit (1–5) and feasibility (1–5). Opportunities with a total of 6 or more are considered for the annual action plan.'),
          h('3. Plan actions'),
          ol(
            'For each risk with a medium score or higher, and each selected opportunity, decide on the action: avoid, reduce, transfer (e.g. insurance or contract), accept, or pursue (for opportunities).',
            s ? 'For OH&S risks, always apply the hierarchy of controls (elimination, substitution, engineering, administrative, PPE), see PR-19.' : '',
            'Record the action, owner, resources and deadline in F-02. Larger actions are included in the annual action plan (PR-04 / F-04).',
            'Make sure that actions are built into our processes and documents (e.g. a new check in a procedure or form), not handled as one-off fixes.',
            'Re-score the residual risk after the action has been carried out.',
          ),
          h('4. Evaluate effectiveness'),
          ol(
            `The ${qhse(pr)} reviews the status of all actions every quarter.`,
            'Once a year, during the management review (PR-29), management evaluates whether the actions were effective (did the score go down, did the risk occur?) and updates the register.',
          ),
        ),
        recordsSection([
          ['Risk & Opportunity Register (F-02)', qhse(pr), 'Management system folder', 'Current + 3 years history'],
          ['Project risk registers', pm(pr), 'Project file', '7 years after completion'],
          ['Management review minutes (F-29)', director(pr), 'Management system folder', '5 years'],
        ]),
        relatedSection(['PR-01 Context & Interested Parties', 'PR-04 Objectives & Annual Action Plan', 'PR-06 Management of Change', s && 'PR-19 Hazard Identification & Risk Assessment', e && 'PR-25 Environmental Aspects & Impacts', 'F-02 Risk & Opportunity Register'].filter(Boolean) as string[]),
      );
    },
  },

  /* ================================================================ */
  /* PR-03 Legal & Other Requirements                                  */
  /* ================================================================ */
  {
    id: 'PR-03',
    title: 'Legal & Other Requirements and Compliance Evaluation',
    type: 'procedure',
    category: 'Context & Planning',
    summary: 'How legal and other requirements are identified, kept up to date, communicated and evaluated for compliance, with a starter list of legislation for your country.',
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
      const sources = isNL(pr)
        ? 'wetten.overheid.nl, arboportaal.nl, the Arbocatalogus for construction (Volandis), iplo.nl (environment), the newsletters of the trade association and of the certification body'
        : isBE(pr)
          ? 'ejustice.just.fgov.be, werk.belgie.be (Codex), the regional environment agencies, the newsletters of the trade association (e.g. Embuild) and of the certification body'
          : isUK(pr)
            ? 'legislation.gov.uk, hse.gov.uk, gov.uk (Environment Agency / SEPA / NRW), trade association updates and the certification body newsletter'
            : fill('official legislation websites, trade association and certification body newsletters');
      return sections(
        sec('purpose', 'Purpose',
          p(`To make sure that ${company(pr)} knows which legal requirements and other requirements apply to its activities, keeps this knowledge up to date, puts the requirements into practice and checks regularly whether it complies.`),
        ),
        sec('scope', 'Scope',
          p(`This procedure covers legislation on ${joinAnd([sheScope(pr) && 'health and safety', envScope(pr) && 'the environment', pr.targets.iso9001 && 'products and building quality', 'employment'].filter(Boolean) as string[])}, permits, and "other requirements" that we have to or choose to comply with, such as client requirements, industry guidelines, certification schemes and insurance conditions.`),
        ),
        sec('resp', 'Responsibilities',
          table(['Role', 'Responsibility'], [
            [qhse(pr), 'Maintains the Legal Register (F-03), monitors changes, communicates them and coordinates the annual compliance evaluation.'],
            [director(pr), 'Ensures resources for compliance and approves the compliance evaluation.'],
            [pm(pr), 'Identifies project-specific requirements (permits, client rules, contract specifications) and makes sure they are met on the project.'],
            [sup(pr), 'Applies the requirements on site and reports any non-compliance.'],
            vca(pr) && ['SHE expert', 'Advises on the interpretation of SHE legislation.'],
          ], [30, 70]),
        ),
        sec('procedure', 'Procedure',
          h('1. Identify requirements'),
          ol(
            `The ${qhse(pr)} identifies applicable legislation using sources such as ${sources}.`,
            'Other requirements are identified from contracts and client SHE rules, industry guidelines and codes of practice' + (isNL(pr) ? ' (e.g. Arbocatalogus, CROW publications)' : '') + ', the certification schemes we follow' + (vca(pr) ? ' (including the VCA checklist)' : '') + ', insurance conditions and voluntary commitments.',
            'For each requirement, the register records: the title, what it means for us in practice (the key duties), which activities or processes it affects, who is responsible, and how compliance is demonstrated.',
          ),
          h('2. Keep up to date'),
          ol(
            `At least **every quarter** the ${qhse(pr)} checks the sources for new or changed requirements and records the date of the check in F-03.`,
            'Changes are assessed for their effect on our activities. Where needed, a change is managed through PR-06 (e.g. new equipment, training or an updated procedure).',
            'Relevant changes are communicated to the people concerned through the management meeting, toolbox meetings (F-11) or a work instruction.',
          ),
          h('3. Project-specific requirements'),
          ol(
            `During work preparation the ${pm(pr)} lists the permits, notifications and client requirements for the project (e.g. building permit, notification to the labour inspectorate where required, road closure permit, ${projectPlanTerm(pr)}, client site rules).`,
            'Permits and their conditions are kept in the project file, and the conditions are communicated to the site team.',
          ),
          h('4. Evaluate compliance'),
          ol(
            `At least **once a year** the ${qhse(pr)} evaluates compliance with every requirement in F-03 and records for each one: compliant / not compliant / partially compliant, the evidence (e.g. inspection reports, certificates, waste documents, permits, training records) and any action needed.`,
            'Information for the evaluation comes from workplace inspections, internal audits, inspection certificates, permits, measurement results and contacts with authorities.',
            'Non-compliance is treated as a nonconformity and handled under PR-30, with priority according to the risk.',
            'The results of the compliance evaluation are an input to the management review (PR-29).',
          ),
        ),
        sec('register', 'Starter list of applicable legislation',
          p(`Based on your company profile (${pr.country === 'OTHER' ? 'international' : pr.country}), the following legislation is likely to apply. Copy it into the Legal Register (F-03), complete it and check it with your SHE expert or legal adviser.`),
          table(['Area', 'Legislation', 'Relevance for us'], legal.map((l) => [l.area, l.title, l.relevance]), [16, 42, 42]),
          note('This list is a starting point, not legal advice. Legislation changes regularly, so always check the current version at the official source.'),
        ),
        recordsSection([
          ['Legal Register & compliance evaluation (F-03)', qhse(pr), 'Management system folder', 'Current + 3 years'],
          ['Permits and licences', pm(pr), 'Project file / company file', 'Validity + 7 years'],
          ['Correspondence with authorities', director(pr), 'Company file', '7 years'],
        ]),
        relatedSection(['PR-01 Context & Interested Parties', 'PR-06 Management of Change', 'PR-28 Internal Audit', 'PR-29 Management Review', 'PR-30 Nonconformity & Corrective Action', 'F-03 Legal Register & Compliance Evaluation']),
      );
    },
  },

  /* ================================================================ */
  /* PR-04 Objectives & Annual Action Plan                             */
  /* ================================================================ */
  {
    id: 'PR-04',
    title: 'Objectives, Targets & Annual Action Plan',
    type: 'procedure',
    category: 'Context & Planning',
    summary: 'How measurable objectives are set, planned, monitored and reviewed each year, with suggested construction KPIs.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-6.2'],
      iso14001: ['14001-6.2'],
      iso45001: ['45001-6.2'],
      vca: ['vca-1.8'],
    },
    build: (pr) => {
      const q = pr.targets.iso9001;
      const s = sheScope(pr);
      const e = envScope(pr);
      return sections(
        sec('purpose', 'Purpose',
          p(`To translate the ${sysShort(pr)} policy (POL-01) into measurable objectives, and to plan, monitor and review the actions needed to achieve them.`),
        ),
        sec('scope', 'Scope',
          p('This procedure applies to the company-wide objectives and the annual action plan. Project-specific targets can be set in the project plans (PL-02 / PL-03) in the same way.'),
        ),
        sec('resp', 'Responsibilities',
          table(['Role', 'Responsibility'], [
            [director(pr), 'Sets the objectives in the management review, provides resources and approves the annual action plan.'],
            [qhse(pr), 'Prepares proposals, maintains F-04, collects KPI data and reports progress every quarter.'],
            ['Action owners', 'Carry out the actions assigned to them and report progress.'],
            s && ['Employees', 'Are consulted on the SHE objectives (toolbox / SHE meeting) and contribute to achieving them.'],
          ], [30, 70]),
        ),
        sec('procedure', 'Procedure',
          h('1. Set objectives'),
          ol(
            `Every year, during the management review (PR-29), management sets objectives for the coming year. Inputs: the policy, the results of the past year, risks and opportunities (F-02), ${[s && 'the company risk inventory', e && 'significant environmental aspects'].filter(Boolean).join(' and ') || 'customer feedback'}, compliance obligations and the views of employees and other interested parties.`,
            'Objectives are SMART: specific, measurable, achievable, relevant and time-bound. Each objective has a KPI, a target value and a deadline.',
            s ? 'Draft SHE objectives are discussed with employees or their representatives before being approved.' : '',
          ),
          h('2. Plan how to achieve them'),
          p('For each objective, the annual action plan (F-04) records:'),
          ul('what will be done (actions)', 'what resources are needed (budget, time, external support)', 'who is responsible', 'when it will be completed', 'how the results will be evaluated (KPI and measurement method)'),
          vca(pr) && p('The annual action plan also serves as the **SHE action plan** required by VCA. It includes actions from the RI&E plan of action, incident investigations, inspections and the previous audit.'),
          h('3. Communicate'),
          p('The objectives are communicated to employees through the management meeting, toolbox meetings, notice boards and, where relevant, project start-up meetings.'),
          h('4. Monitor and review'),
          ol(
            `The ${qhse(pr)} reports the KPIs and the status of actions to management every quarter (see PR-27).`,
            'If an objective is at risk, management decides on additional measures.',
            'At the end of the year the results are evaluated in the management review, and the objectives for the next year are set.',
          ),
        ),
        sec('kpis', 'Suggested objectives and KPIs',
          p('Choose the KPIs that are relevant to you and set realistic targets based on your own figures from the past year. The values below are only examples.'),
          table(['Area', 'KPI', 'Example target'], [
            q && ['Quality', 'Average client satisfaction score (end-of-project evaluation)', '≥ 7.5 / 10'],
            q && ['Quality', 'Projects handed over on the agreed date', '≥ 90%'],
            q && ['Quality', 'Defects at handover (snags per project)', `≤ ${fill('number')}`],
            q && ['Quality', 'Nonconformities closed within the agreed time', '≥ 90%'],
            s && ['Safety', 'LTI frequency (LTIs × 1,000,000 / hours worked)', `< ${fill('target, e.g. 5')}`],
            s && ['Safety', 'Near miss and unsafe situation reports', `≥ ${fill('number')} per year (more reports = better reporting culture)`],
            s && ['Safety', 'Toolbox meetings held', vca(pr) ? '≥ 10 per employee per year, attendance ≥ 90%' : '≥ 10 per year, attendance ≥ 90%'],
            s && ['Safety', 'Workplace inspections carried out according to plan', '100%'],
            s && ['Safety', 'Management site visits', `≥ ${fill('number')} per month`],
            vca(pr) && ['Safety', 'Operational staff with a valid B-VCA / VOL-VCA', '100%'],
            s && ['Health', 'Sickness absence rate', `≤ ${fill('%')}`],
            e && ['Environment', 'Share of construction waste separated at source', `≥ ${fill('%')}`],
            e && ['Environment', 'Fuel consumption / CO₂ emissions per € million turnover', `−${fill('%')} compared with the previous year`],
            e && ['Environment', 'Environmental incidents (spills, complaints)', '0 significant incidents'],
            ['Compliance', 'Legal requirements met in the annual compliance evaluation', '100%'],
          ], [16, 54, 30]),
        ),
        recordsSection([
          ['Objectives & Annual Action Plan (F-04)', qhse(pr), 'Management system folder', '5 years'],
          ['Quarterly KPI reports', qhse(pr), 'Management system folder', '5 years'],
        ]),
        relatedSection(['POL-01 QHSE Policy', 'PR-02 Risk & Opportunity Management', 'PR-27 Monitoring, Measurement & KPIs', 'PR-29 Management Review', 'F-04 Objectives & Action Plan']),
      );
    },
  },

  /* ================================================================ */
  /* PR-05 Organization, Roles & Responsibilities                      */
  /* ================================================================ */
  {
    id: 'PR-05',
    title: 'Organization, Roles, Responsibilities & Authorities',
    type: 'procedure',
    category: 'Leadership & Policy',
    summary: 'The organization chart and the responsibilities and authorities of each role, including the SHE expert and prevention officer.',
    owner: (pr) => director(pr),
    mandatory: true,
    refs: {
      iso9001: ['9001-5.3', '9001-5.1'],
      iso14001: ['14001-5.3'],
      iso45001: ['45001-5.3'],
      vca: ['vca-1.2', 'vca-1.3'],
    },
    build: (pr) => {
      const q = pr.targets.iso9001;
      const s = sheScope(pr);
      const e = envScope(pr);
      const sm = small(pr);
      const rows: (string[] | false)[] = [
        [director(pr), pr.directorName || fill('Name'),
          `Has final responsibility for the company and the ${systemName(pr)}. Sets the policy and objectives, provides resources, chairs the management review${s ? ', visits sites regularly and sets the example on safety' : ''}. Appoints the people in the roles below.`,
          'Approves policy, manual and procedures; approves budgets; can stop any activity.'],
        [qhse(pr), pr.qhseName || fill('Name'),
          `Coordinates the management system: documents, registers, internal audits, KPI reporting, legal register, contacts with the certification body. Reports on system performance to the ${director(pr)}.${s ? ' Supports projects with risk assessments, inspections and incident investigations.' : ''}`,
          'Approves procedures and forms (level 2–3); can stop unsafe work; access to all information needed for the system.'],
        [`${pm(pr)}`, pr.names?.projectManagers || fill('Names'),
          `Responsible for the project result: ${q ? 'contract requirements, planning, budget and quality, ' : ''}${s ? 'project SHE plan, safe work methods, ' : ''}purchasing and subcontractor coordination, communication with the client, handover.`,
          'Places orders within the budget; approves work methods and project plans; can stop work.'],
        [`${sup(pr)}`, pr.names?.supervisors || fill('Names'),
          `Leads the work on site: daily planning, instructions to workers${s ? ', task risk analyses, start-of-work meeting, toolbox meetings, workplace inspections, enforcing site rules and PPE' : ''}${q ? ', quality checks according to the inspection & test plan' : ''}${e ? ', waste separation and site tidiness' : ''}. Reports incidents and deviations.`,
          'Instructs workers and subcontractors on site; refuses or removes people and equipment that are unsafe; stops work.'],
        ['Employees (operational)', '—',
          `Do their work according to instructions${s ? ', carry out an LMRA, use PPE, follow the Golden Rules, report incidents and unsafe situations, take part in toolbox meetings' : ''}${q ? ', check their own work' : ''}.`,
          s ? 'Stop work that is unsafe (POL-03).' : 'Report problems and suggestions.'],
        s && ['SHE expert', pr.names?.sheExpert || (vca(pr) ? fill('Name + qualification (internal or external adviser)') : fill('Name')),
          `Advises management and the organization on SHE matters, helps with the risk inventory, legislation and incident investigations${vca(pr) ? '. VCA requires access to a qualified SHE expert, for example a safety professional with an intermediate-level (MVK) qualification or higher. Check the required level in the VCA checklist.' : ''}.`,
          'Advisory; has direct access to the director.'],
        s && isNL(pr) && ['Prevention officer (preventiemedewerker)', pr.names?.preventionOfficer || fill('Name'),
          `Required by the Dutch Working Conditions Act (art. 13). Helps carry out the RI&E and the plan of action, advises the works council / employee representatives and works with the occupational health service. ${pr.employees <= 25 ? 'In companies with 25 employees or fewer the director may perform this role.' : ''}`,
          'Advisory; protected position.'],
        s && ['Emergency response officers / first aiders', pr.names?.firstAiders || fill('Names'),
          `Provide first aid and organize evacuation at the office${pr.hasWorkshopOrYard ? ', yard' : ''} and on projects (PR-22).`,
          'Give instructions to everyone during an emergency.'],
        ['Purchasing / office', pr.names?.purchasing || fill('Name'),
          `Orders materials, equipment and services according to PR-15, maintains the approved supplier list${s ? ', keeps the equipment inspection register up to date' : ''}.`,
          'Places orders within the authority limits.'],
        ['Internal auditor', pr.names?.internalAuditor || fill('Name or external auditor'),
          'Carries out internal audits according to PR-28. Does not audit his or her own work.',
          'Access to all locations, documents and people needed for the audit.'],
        s && ['Employee representation', isNL(pr) ? (pr.employees >= 50 ? 'Works council (OR)' : pr.employees >= 10 ? 'Employee representative body (PVT) or staff meeting' : 'Staff meeting') : fill('Representative / safety committee'),
          'Is consulted on SHE policy, the risk inventory, objectives and important changes.',
          'Rights as laid down in legislation.'],
      ];
      return sections(
        sec('purpose', 'Purpose',
          p(`To make clear who is responsible for what within ${company(pr)}, and which authorities each role has, so that the management system works in practice and everyone knows their tasks.`),
        ),
        sec('scope', 'Scope',
          p('This procedure applies to all roles within the company. Responsibilities for individual projects are recorded in the project plans (PL-02 / PL-03).'),
        ),
        sec('chart', 'Organization chart',
          p(`${company(pr)} has ${pr.employees || fill('number')} employees. The organization is structured as follows:`),
          table(['Level', 'Position', 'Reports to'], [
            ['1', director(pr), '—'],
            ['2', qhse(pr), director(pr)],
            ['2', `${pm(pr)}(s)`, director(pr)],
            ['3', `${sup(pr)}(s)`, pm(pr)],
            ['4', 'Operational employees' + (pr.usesTempWorkers ? ' and temporary workers' : ''), sup(pr)],
            pr.usesSubcontractors && ['—', 'Subcontractors', `${pm(pr)} (contract) / ${sup(pr)} (on site)`],
          ], [10, 50, 40]),
          note('Replace this table with your actual organization chart (with names), and keep it up to date when people join or leave.'),
          sm && p(`**Small company:** with fewer than 25 employees, several roles are combined. For example, the ${director(pr)} may also act as ${pm(pr)}${s && isNL(pr) ? ' and prevention officer' : ''}, and the ${qhse(pr)} role may be part-time or supported by an external adviser. This is acceptable as long as the responsibilities are assigned and carried out, and nobody audits his or her own work.`),
        ),
        sec('roles', 'Roles, responsibilities and authorities',
          table(['Role', 'Name(s)', 'Responsibilities', 'Authorities'], rows, [18, 16, 44, 22]),
        ),
        sec('arrangements', 'Arrangements',
          ol(
            'Each employee receives a description of his or her role (job description or this table) when starting in the role. Its content is covered during induction (F-10).',
            `The detailed split of tasks per process is recorded in the Responsibility Matrix (F-05).`,
            'For every key role a deputy is appointed for times of absence.',
            'When roles or people change, the organization chart, F-05 and the Document Master List (F-31) are updated, and the change is announced.',
            `The ${qhse(pr)} reports on the performance of the management system to the ${director(pr)} at least every quarter${s ? '; serious incidents are reported immediately' : ''}.`,
          ),
        ),
        recordsSection([
          ['Organization chart', director(pr), 'Management system folder', 'Current + previous'],
          ['Responsibility Matrix (F-05)', qhse(pr), 'Management system folder', 'Current + previous'],
          ['Letters of appointment (e.g. prevention officer, emergency response)', director(pr), 'Personnel file', 'Duration of employment + 2 years'],
        ]),
        relatedSection(['POL-01 QHSE Policy', 'MAN-01 Management System Manual', 'PR-07 Competence, Training & Induction', 'F-05 Responsibility Matrix']),
      );
    },
  },

  /* ================================================================ */
  /* PR-06 Management of Change                                        */
  /* ================================================================ */
  {
    id: 'PR-06',
    title: 'Management of Change',
    type: 'procedure',
    category: 'Context & Planning',
    summary: 'How planned and temporary changes to the organization, methods, equipment and requirements are assessed and implemented in a controlled way.',
    owner: (pr) => qhse(pr),
    refs: {
      iso9001: ['9001-6.3'],
      iso14001: ['14001-6.3'],
      iso45001: ['45001-8.1.3'],
    },
    build: (pr) => {
      const s = sheScope(pr);
      const e = envScope(pr);
      return sections(
        sec('purpose', 'Purpose',
          p(`Changes are a common cause of accidents, errors and failures. This procedure makes sure that changes at ${company(pr)} are planned and that their effects on quality${s ? ', health and safety' : ''}${e ? ', the environment' : ''} and legal compliance are assessed before they are made.`),
        ),
        sec('scope', 'Scope',
          p('This procedure applies to planned permanent or temporary changes, such as:'),
          ul(
            'new activities, services, markets or types of client',
            'new or changed work methods, materials, substances or equipment',
            'new or changed locations, offices, yards or workshops',
            'changes in the organization, key personnel or responsibilities',
            'changes in legal requirements, permits or certification requirements',
            'changes to the management system itself (e.g. new software, a merged procedure)',
          ),
          p('Changes within a project (design changes, extra work, changed methods on site) are handled through the project change process in PR-13. The same risk check applies.'),
        ),
        sec('resp', 'Responsibilities',
          table(['Role', 'Responsibility'], [
            ['Initiator (anyone)', 'Proposes the change using the Change Request form (F-33).'],
            [qhse(pr), 'Coordinates the assessment, records changes and checks that they have been implemented.'],
            [director(pr), 'Approves or rejects changes, and provides resources.'],
            s && ['Employees affected', 'Are consulted about changes that affect their health and safety.'],
          ], [30, 70]),
        ),
        sec('procedure', 'Procedure',
          h('1. Request'),
          p('The initiator describes the change, its purpose and the planned timing on the Change Request form (F-33).'),
          h('2. Assess'),
          p(`The ${qhse(pr)}, together with the people involved, assesses the consequences of the change for:`),
          ul(
            'quality of work and client requirements',
            s && 'hazards and OH&S risks (update the risk inventory or TRA, see PR-19)',
            e && 'environmental aspects (PR-25)',
            'legal requirements and permits (PR-03)',
            'competence and training needs (PR-07)',
            'documents, forms and instructions that must be changed (PR-09)',
            'resources: budget, people, equipment and time',
            'the integrity of the management system (does everything still fit together?)',
          ),
          h('3. Consult'),
          p(s ? 'Employees who are affected are consulted before the decision, for example in a toolbox or SHE meeting.' : 'The people affected are informed and asked for their input.'),
          h('4. Approve'),
          p(`The ${director(pr)} approves the change, with any conditions, or rejects it. The decision is recorded on F-33.`),
          h('5. Implement'),
          p('Carry out the change according to plan: update documents, train people, buy equipment, and inform interested parties.'),
          h('6. Verify'),
          p('After implementation (normally within 3 months), check whether the change achieved its purpose and whether there were unexpected side effects. Record the result on F-33.'),
          h('Temporary and urgent changes'),
          p('Temporary changes (e.g. a replacement machine, a temporary method because of weather) are assessed in the same way but may be approved by the ' + pm(pr) + ' or ' + sup(pr) + ' on site. They are recorded in the daily report or a TRA. If an urgent change has to be made immediately for safety reasons, it is recorded and assessed afterwards within one week.'),
          h('Unintended changes'),
          p('If a change happened without being planned (for example, a method that has gradually changed in practice), it is assessed when it is discovered, and action is taken to reduce any adverse effects.'),
        ),
        recordsSection([
          ['Change requests (F-33)', qhse(pr), 'Management system folder', '5 years'],
          ['Updated risk assessments and documents', qhse(pr), 'Management system folder', 'See PR-09'],
        ]),
        relatedSection(['PR-02 Risk & Opportunity Management', 'PR-03 Legal & Other Requirements', 'PR-07 Competence, Training & Induction', 'PR-09 Control of Documented Information', 'PR-13 Project Planning, Execution & Handover', s && 'PR-19 Hazard Identification & Risk Assessment', 'F-33 Change Request (MoC) Form'].filter(Boolean) as string[]),
      );
    },
  },

  /* ================================================================ */
  /* PL-01 Safety Culture & Leadership Programme                       */
  /* ================================================================ */
  {
    id: 'PL-01',
    title: 'Safety Culture & Leadership Programme',
    type: 'plan',
    category: 'Leadership & Policy',
    summary: 'Annual programme for visible leadership, safe behaviour, recognition and supervisor leadership skills, in line with the emphasis in VCA 2026/6.1.',
    owner: (pr) => director(pr),
    appliesTo: (pr) => sheScope(pr),
    refs: { iso45001: ['45001-5.1', '45001-5.4', '45001-7.3'], vca: ['vca-1.4', 'vca-4.2'] },
    build: (pr) => {
      const visits = small(pr) ? 'at least once a month' : 'at least twice a month, spread over the projects';
      return sections(
        sec('purpose', 'Purpose and ambition',
          p(`Rules and procedures are not enough. People work safely when their leaders show that safety matters, when safe behaviour is noticed and appreciated, and when unsafe behaviour is addressed in a respectful way. This programme describes how the management and supervisors of ${company(pr)} build that culture.`),
          vca(pr) && p('VCA 2026/6.1 puts more emphasis than before on **leadership, safety culture and behaviour**. Auditors look at how managers and supervisors actually contribute to safe work, not only at whether the system is in place. An optional Behaviour Module, aligned with the Safety Culture Ladder, is available for companies that want to show a higher level.'),
          p(`**Our ambition:** ${fill('e.g. "Within two years, everyone at our company reports unsafe situations by themselves and addresses each other on unsafe behaviour, as a matter of course"')}.`),
        ),
        sec('leadership', 'Visible leadership',
          table(['Who', 'Commitment'], [
            [director(pr), `Visits project sites ${visits}, talks with workers about safety (not only about progress), and records the visit on F-13. Opens at least one toolbox meeting per quarter. Starts every management meeting with safety.`],
            [qhse(pr), 'Supports supervisors, analyses observations and incidents, and reports trends to management every quarter.'],
            [pm(pr), 'Discusses safety at every project meeting and subcontractor meeting; visits the site at least every two weeks with an explicit safety focus.'],
            [sup(pr), 'Holds a daily start-of-work talk, carries out the weekly workplace inspection, gives positive feedback and addresses unsafe behaviour immediately.'],
          ], [25, 75]),
        ),
        sec('behaviour', 'Safe behaviour',
          h('Recognising good behaviour'),
          ul(
            'Supervisors and managers give specific, immediate positive feedback when they see safe behaviour or a good idea.',
            `Every quarter, management chooses a "safety contribution of the quarter" (e.g. a good near-miss report, a smart solution, a justified stop) and recognises it publicly: ${fill('describe the form, e.g. mention at the staff meeting, a small reward')}.`,
          ),
          h('Addressing unsafe behaviour'),
          p('Everyone is expected to address unsafe behaviour, regardless of position. We use a simple conversation model:'),
          ol(
            '**Stop** the person if there is immediate danger.',
            '**Describe** what you saw, without judging ("I see you are working at the edge without a harness").',
            '**Ask** why ("What is stopping you from clipping on?"). There is often a practical cause.',
            '**Agree** on the safe way to work and solve the cause together.',
            '**Thank** the person, and report the cause if it is structural (e.g. missing anchor points) so that it can be fixed.',
          ),
          h('Just culture'),
          p('We distinguish between honest mistakes (learn from them), at-risk behaviour (coach and remove the cause) and reckless violations (sanction). People who report their own mistakes are not punished. This is essential so that problems come to light.'),
          h('Stop-work and reporting'),
          p('The Stop-Work Authority (POL-03) and the reporting of near misses and unsafe situations (PR-21) are actively encouraged. Management responds to every report, and the reporter receives feedback on what was done.'),
        ),
        sec('skills', 'Leadership skills for supervisors',
          ul(
            `All ${sup(pr)}s hold a valid VOL-VCA diploma${vca(pr) ? ' (VCA requirement)' : ''} and additionally follow a practical leadership training course on safety conversations, giving feedback and running a good toolbox meeting${vca(pr) ? ' (e.g. the SSVV VCA-LEI leadership programme or equivalent)' : ''}.`,
            'New supervisors are coached by an experienced supervisor or the ' + qhse(pr) + ' during their first three months.',
            'Once a year, supervisors evaluate their own leadership in a team session and agree on one point of improvement each.',
          ),
        ),
        sec('measure', 'Measuring progress',
          table(['Indicator', 'Target', 'Source'], [
            ['Management site visits carried out', '100% of plan', 'F-13'],
            ['Behaviour observations / safety conversations recorded', `≥ ${fill('number')} per month`, 'F-12 / F-13'],
            ['Reports of near misses and unsafe situations', `≥ ${fill('number')} per year`, 'F-14 / F-16'],
            ['Stop-work actions recorded', 'Recorded and recognised', 'F-14'],
            ['Safety culture survey (short questionnaire for all staff)', 'Score improves year on year', 'Annual survey'],
          ], [50, 25, 25]),
          p('The results are reviewed in the management review (PR-29) and used to update this programme.'),
        ),
        sec('calendar', 'Annual calendar',
          table(['Month', 'Activity'], [
            ['January', 'Kick-off: management presents the SHE results and objectives for the year to all staff'],
            ['February', 'Toolbox: Golden Rules and Stop-Work Authority (POL-03)'],
            ['March', 'Leadership training / refresher session for supervisors'],
            ['April', 'Management safety walk on all active projects (director + supervisors)'],
            ['May', 'Toolbox: addressing each other on behaviour, with role play'],
            ['June', 'Safety week / day with a theme (e.g. work at height); recognition of the quarter'],
            ['July', 'Toolbox: heat stress and summer working'],
            ['August', 'Analysis of incidents and near misses of the first half year, shared with all staff'],
            ['September', 'Safety culture survey'],
            ['October', 'Feedback on the survey results; workshops on improvement actions'],
            ['November', 'Toolbox: winter working, slips and trips, lighting'],
            ['December', 'Evaluation of the programme; input for the management review and next year\'s plan'],
          ], [18, 82]),
        ),
        recordsSection([
          ['Management site-visit reports (F-13)', director(pr), 'Management system folder', '3 years'],
          ['Training records of supervisors (F-09)', qhse(pr), 'Personnel files / training matrix', 'Duration of employment + 2 years'],
          ['Safety culture survey results', qhse(pr), 'Management system folder', '5 years'],
        ]),
        relatedSection(['POL-01 QHSE Policy', 'POL-03 Golden Rules & Stop-Work Authority', 'PR-08 Communication, Consultation & Participation', 'PR-20 Workplace Inspections & Management Site Visits', 'PR-21 Incident Reporting & Investigation', 'F-13 Management Site Visit Report']),
      );
    },
  },
];
