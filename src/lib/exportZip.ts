import JSZip from 'jszip';
import { saveFile } from './save';
import type { AppState, DocTemplate } from '../types';
import { applicableDocs } from '../content/registry';
import { blocksToMd, plain } from './markdown';
import { docMeta, fmtDate, resolveSections, STATUS_LABEL } from './resolve';
import { combinedDocxBlob, docxBlob } from './exportDocx';
import { coverage, roadmapProgress } from './readiness';
import { defaultDocState } from './store';
import { standardsList } from '../content/helpers';

const FOLDER: Record<DocTemplate['type'], string> = {
  manual: '01 Manual & Policies',
  policy: '01 Manual & Policies',
  procedure: '02 Procedures',
  plan: '03 Plans & Templates',
  register: '04 Registers',
  form: '05 Forms',
};

export const safeName = (s: string) => s.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
export const docFileName = (d: DocTemplate, ext: string) => safeName(`${d.id} ${d.title}`) + '.' + ext;

export const docMarkdown = (doc: DocTemplate, state: AppState) => {
  const ds = state.docs[doc.id] ?? defaultDocState();
  const m = docMeta(doc, state.profile, ds);
  const head = [
    `# ${doc.id} ${doc.title}`,
    '',
    `**${state.profile.companyName || 'Company'}** · ${m.type} · Rev. ${m.revision} · ${m.status} · Owner: ${m.owner} · Issued ${fmtDate(m.date)}`,
    '',
  ];
  const body = resolveSections(doc, state).map((s, i) => `## ${i + 1}. ${s.title}\n\n${blocksToMd(s.blocks)}`);
  return [...head, ...body].join('\n') + '\n';
};

const csvCell = (s: string) => `"${plain(s).replace(/"/g, '""')}"`;

export const matrixCsv = (state: AppState) => {
  const rows = [['Standard', 'Clause / chapter', 'Requirement', 'Covered by', 'Readiness %', 'Evidence auditors look for']];
  coverage(state).forEach(({ std, items }) =>
    items.forEach((it) =>
      rows.push([
        std.edition,
        it.req.clause,
        it.req.title,
        it.docs.map((d) => d.id).join(', ') || 'GAP',
        String(Math.round(it.score * 100)),
        it.req.evidence.join('; '),
      ]),
    ),
  );
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
};

export const roadmapMarkdown = (state: AppState) => {
  const { phases } = roadmapProgress(state);
  return [
    `# Certification roadmap – ${state.profile.companyName || 'Company'}`,
    '',
    `Targets: ${standardsList(state.profile).join(', ')}`,
    '',
    ...phases.flatMap((ph) => [
      `## ${ph.title} (${ph.weeks})`,
      '',
      `_${ph.goal}_`,
      '',
      ...ph.tasks.map((t) => `- [${state.tasks[t.id] ? 'x' : ' '}] **${t.title}**: ${t.detail}${t.docs ? ` (see ${t.docs.join(', ')})` : ''}`),
      '',
    ]),
  ].join('\n');
};

export const downloadDocx = async (doc: DocTemplate, state: AppState) => {
  await saveFile(await docxBlob(doc, state), docFileName(doc, 'docx'));
};

export const downloadMarkdown = (doc: DocTemplate, state: AppState) =>
  saveFile(new Blob([docMarkdown(doc, state)], { type: 'text/markdown;charset=utf-8' }), docFileName(doc, 'md'));

export const downloadCombined = async (state: AppState) => {
  const docs = applicableDocs(state.profile);
  const name = safeName(`${state.profile.companyName || 'Company'} - Management System Documentation`);
  await saveFile(await combinedDocxBlob(docs, state, 'Management System Documentation'), `${name}.docx`);
};

export const downloadZip = async (state: AppState, opts: { markdown: boolean }, onProgress?: (n: number, total: number) => void) => {
  const zip = new JSZip();
  const docs = applicableDocs(state.profile);
  const root = zip.folder(safeName(`${state.profile.companyName || 'Company'} - Certification Kit`))!;
  let n = 0;
  for (const d of docs) {
    const folder = root.folder(FOLDER[d.type])!;
    folder.file(docFileName(d, 'docx'), await docxBlob(d, state));
    if (opts.markdown) root.folder('Markdown')!.file(docFileName(d, 'md'), docMarkdown(d, state));
    onProgress?.(++n, docs.length);
  }
  root.file('Compliance matrix.csv', '\ufeff' + matrixCsv(state));
  root.file('Certification roadmap.md', roadmapMarkdown(state));
  root.file(
    'README.txt',
    [
      `Certification kit for ${state.profile.companyName || 'your company'}`,
      `Generated ${fmtDate(new Date().toISOString())} for: ${standardsList(state.profile).join(', ')}`,
      '',
      'Contents',
      '  01 Manual & Policies   - top-level commitments (sign the policies)',
      '  02 Procedures          - how the work is controlled',
      '  03 Plans & Templates   - project-level plans to copy for every project',
      '  04 Registers           - living lists you keep up to date',
      '  05 Forms               - blank forms that become your records',
      '  Compliance matrix.csv  - which document covers which clause / VCA chapter',
      '  Certification roadmap  - step-by-step plan to the certification audit',
      '',
      'Highlighted [fields] still need to be completed. Review every document with the people who do the work:',
      'auditors check that what is written is what really happens.',
      '',
      'Document status at export:',
      ...docs.map((d) => `  ${d.id.padEnd(7)} ${STATUS_LABEL[(state.docs[d.id] ?? defaultDocState()).status].padEnd(12)} ${d.title}`),
    ].join('\r\n'),
  );
  const blob = await zip.generateAsync({ type: 'blob' });
  await saveFile(blob, safeName(`${state.profile.companyName || 'Company'} - Certification Kit`) + '.zip');
};
