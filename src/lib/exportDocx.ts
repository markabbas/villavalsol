import {
  AlignmentType, BorderStyle, Tab, TabStopType, Document, Footer, Header, ImageRun, LevelFormat, Packer, PageBreak, PageNumber,
  Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType, type ISectionOptions,
} from 'docx';
import type { AppState, Block, DocTemplate, Section } from '../types';
import { inlineRuns } from './markdown';
import { docMeta, fmtDate, resolveSections } from './resolve';
import { defaultDocState } from './store';
import { getPublisher, publisherPng } from '../branding/publisher';

/** Text width of an A4 page with the margins used below, for right-aligned tab stops. */
const TEXT_WIDTH = 11906 - 2 * 1100;

const pubRun = (bytes: Uint8Array | null, height: number) => {
  const pub = getPublisher();
  if (!pub || !bytes) return null;
  return new ImageRun({ type: 'png', data: bytes, transformation: { width: Math.round(height * pub.ratio), height }, altText: { name: pub.name, title: pub.name, description: `${pub.name} logo` } });
};

const FONT = 'Calibri';
const hex = (c: string) => (c || '#262563').replace('#', '').toUpperCase();

const runs = (text: string, opts: { size?: number; color?: string; bold?: boolean } = {}) =>
  inlineRuns(text).map(
    (r) =>
      new TextRun({
        text: r.text,
        bold: opts.bold || r.bold,
        font: FONT,
        size: opts.size ?? 21,
        color: r.fill ? '9A3412' : opts.color,
        highlight: r.fill ? 'yellow' : undefined,
      }),
  );

const thin = { style: BorderStyle.SINGLE, size: 4, color: 'BFC5CD' };
const borders = { top: thin, bottom: thin, left: thin, right: thin };

const cell = (text: string, o: { head?: boolean; brand: string; width?: number; shade?: string }) =>
  new TableCell({
    borders,
    width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
    shading: o.head ? { type: ShadingType.CLEAR, color: 'auto', fill: o.brand } : o.shade ? { type: ShadingType.CLEAR, color: 'auto', fill: o.shade } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: [new Paragraph({ children: runs(text, { size: 18, bold: o.head, color: o.head ? 'FFFFFF' : undefined }) })],
  });

let listInstance = 1;

const blockToDocx = (b: Block, brand: string): (Paragraph | Table)[] => {
  switch (b.t) {
    case 'p':
      return [new Paragraph({ spacing: { after: 120 }, children: runs(b.text) })];
    case 'h':
      return [new Paragraph({ spacing: { before: 200, after: 80 }, children: runs(b.text, { size: 23, bold: true, color: brand }) })];
    case 'ul':
      return b.items.map((it) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: runs(it) }));
    case 'ol': {
      const inst = listInstance++;
      return b.items.map((it) => new Paragraph({ numbering: { reference: 'steps', level: 0, instance: inst }, spacing: { after: 60 }, children: runs(it) }));
    }
    case 'note':
      return [
        new Paragraph({
          spacing: { before: 80, after: 120 },
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'EBF4F7' },
          border: { left: { style: BorderStyle.SINGLE, size: 18, color: '1BC3FF', space: 8 } },
          children: runs(b.text, { size: 19 }),
        }),
      ];
    case 'sign':
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: ['Name / role', 'Signature', 'Date'].map((t) => cell(t, { head: true, brand, width: t === 'Name / role' ? 50 : 25 })) }),
            ...b.roles.map((r) => new TableRow({ height: { value: 700, rule: 'atLeast' }, children: [cell(r, { brand }), cell('', { brand }), cell('', { brand })] })),
          ],
        }),
        new Paragraph({ text: '' }),
      ];
    case 'table': {
      const n = b.head.length;
      const widths = b.widths ?? Array(n).fill(Math.floor(100 / n));
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ tableHeader: true, children: b.head.map((h, k) => cell(h, { head: true, brand, width: widths[k] })) }),
            ...b.rows.map(
              (r, ri) =>
                new TableRow({
                  height: r.every((c) => !c) ? { value: 380, rule: 'atLeast' } : undefined,
                  children: r.map((c, k) => cell(c, { brand, width: widths[k], shade: ri % 2 ? 'F6F8FA' : undefined })),
                }),
            ),
          ],
        }),
        new Paragraph({ text: '', spacing: { after: 80 } }),
      ];
    }
  }
};

const dataUrlToImage = (dataUrl: string) => {
  const m = /^data:image\/(png|jpe?g|gif|bmp);base64,(.*)$/.exec(dataUrl);
  if (!m) return null;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const type = (m[1] === 'jpeg' ? 'jpg' : m[1]) as 'png' | 'jpg' | 'gif' | 'bmp';
  return { bytes, type };
};

const controlTable = (doc: DocTemplate, state: AppState, brand: string) => {
  const ds = state.docs[doc.id] ?? defaultDocState();
  const m = docMeta(doc, state.profile, ds);
  const pairs: [string, string][][] = [
    [['Document no.', m.number], ['Revision', String(m.revision)]],
    [['Document type', m.type], ['Status', m.status]],
    [['Owner', m.owner], ['Issue date', fmtDate(m.date)]],
    [['Approved by', m.approvedBy || '—'], ['Next review', fmtDate(m.nextReview)]],
  ];
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: pairs.map(
      (row) =>
        new TableRow({
          children: row.flatMap(([k, v]) => [cell(k, { brand, width: 18, shade: 'EEF2F6' }), cell(v, { brand, width: 32 })]),
        }),
    ),
  });
};

const docSection = (doc: DocTemplate, sections: Section[], state: AppState, pubBytes: Uint8Array | null): ISectionOptions => {
  const p = state.profile;
  const brand = hex(p.brandColor);
  const logo = p.logoDataUrl ? dataUrlToImage(p.logoDataUrl) : null;
  const ds = state.docs[doc.id] ?? defaultDocState();

  const children: (Paragraph | Table)[] = [
    new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: p.companyName || 'Company name', font: FONT, size: 20, color: '6B7280' })] }),
    new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: `${doc.id}  ${doc.title}`, font: FONT, size: 36, bold: true, color: brand })] }),
    controlTable(doc, state, brand),
    new Paragraph({ text: '', spacing: { after: 120 } }),
  ];

  sections.forEach((s, i) => {
    children.push(
      new Paragraph({
        spacing: { before: 240, after: 100 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: brand, space: 2 } },
        children: [new TextRun({ text: `${i + 1}. ${s.title}`, font: FONT, size: 26, bold: true, color: brand })],
      }),
    );
    s.blocks.forEach((b) => children.push(...blockToDocx(b, brand)));
  });

  // Revision history
  children.push(
    new Paragraph({
      spacing: { before: 300, after: 100 },
      children: [new TextRun({ text: 'Revision history', font: FONT, size: 22, bold: true, color: brand })],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ children: ['Rev.', 'Date', 'Description of change', 'Approved by'].map((h, k) => cell(h, { head: true, brand, width: [10, 18, 52, 20][k] })) }),
        new TableRow({ children: [String(ds.revision), fmtDate(ds.approvedOn || p.issueDate), ds.revision === 0 ? 'First issue' : ds.notes || 'Revised', ds.approvedBy || ''].map((t) => cell(t, { brand })) }),
        ...[0, 1].map(() => new TableRow({ children: [0, 1, 2, 3].map(() => cell('', { brand })) })),
      ],
    }),
  );

  return {
    properties: { page: { margin: { top: 1100, bottom: 1000, left: 1100, right: 1100 } } },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            tabStops: [{ type: TabStopType.RIGHT, position: TEXT_WIDTH }],
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB', space: 4 } },
            children: [
              ...(logo ? [new ImageRun({ type: logo.type, data: logo.bytes, transformation: { width: 90, height: 30 } }), new TextRun({ text: '   ' })] : []),
              new TextRun({ text: `${p.companyName || ''}  |  ${doc.id} ${doc.title}  |  Rev. ${ds.revision}`, font: FONT, size: 16, color: '6B7280' }),
              ...(pubRun(pubBytes, 16) ? [new TextRun({ children: [new Tab()] }), pubRun(pubBytes, 16)!] : []),
            ],
          }),
        ],
      }),
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: 'Uncontrolled when printed – check the master list for the current revision.   Page ', font: FONT, size: 16, color: '6B7280' }),
              new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '6B7280' }),
              new TextRun({ text: ' of ', font: FONT, size: 16, color: '6B7280' }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '6B7280' }),
            ],
          }),
        ],
      }),
    },
    children,
  };
};

const makeDocument = (sections: ISectionOptions[], title: string) =>
  new Document({
    creator: 'Certification Document Builder',
    title,
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    numbering: {
      config: [
        {
          reference: 'steps',
          levels: [
            { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 500, hanging: 320 } } } },
          ],
        },
      ],
    },
    sections,
  });

export const docxBlob = async (doc: DocTemplate, state: AppState) => {
  listInstance = 1;
  const pubBytes = await publisherPng();
  const d = makeDocument([docSection(doc, resolveSections(doc, state), state, pubBytes)], `${doc.id} ${doc.title}`);
  return Packer.toBlob(d);
};

/** One combined Word file with every document, each starting on a new page. */
export const combinedDocxBlob = async (docs: DocTemplate[], state: AppState, title: string) => {
  listInstance = 1;
  const p = state.profile;
  const brand = hex(p.brandColor);
  const pubBytes = await publisherPng();
  const coverLogo = pubRun(pubBytes, 40);
  const cover: ISectionOptions = {
    children: [
      ...(coverLogo ? [new Paragraph({ alignment: AlignmentType.RIGHT, children: [coverLogo] })] : []),
      new Paragraph({ spacing: { before: 3000 }, children: [new TextRun({ text: p.companyName || 'Company name', font: FONT, size: 48, bold: true, color: brand })] }),
      new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: title, font: FONT, size: 32, color: '374151' })] }),
      new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: `Issued ${fmtDate(p.issueDate)}`, font: FONT, size: 22, color: '6B7280' })] }),
      new Paragraph({ spacing: { before: 600 }, children: [new TextRun({ text: 'Contents', font: FONT, size: 26, bold: true, color: brand })] }),
      ...docs.map((d) => new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: `${d.id}   ${d.title}`, font: FONT, size: 20 })] })),
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };
  const d = makeDocument([cover, ...docs.map((doc) => docSection(doc, resolveSections(doc, state), state, pubBytes))], title);
  return Packer.toBlob(d);
};
