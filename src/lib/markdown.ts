import type { Block } from '../types';

/**
 * Lightweight conversion between our block model and an editable markdown-like
 * text, so users can edit any section in a plain textarea.
 *
 *   ### Sub heading
 *   Paragraph text with **bold** and {{fields to fill}}
 *   - bullet
 *   1. numbered step
 *   | Table | Header |
 *   | --- | --- |
 *   | cell | cell |
 *   > Note / tip
 *   [signatures: Role A; Role B]
 */

const esc = (s: string) => s.replace(/\|/g, '\\|');

export const blocksToMd = (blocks: Block[]): string =>
  blocks
    .map((b) => {
      switch (b.t) {
        case 'p':
          return b.text;
        case 'h':
          return `### ${b.text}`;
        case 'ul':
          return b.items.map((i) => `- ${i}`).join('\n');
        case 'ol':
          return b.items.map((i, n) => `${n + 1}. ${i}`).join('\n');
        case 'note':
          return `> ${b.text}`;
        case 'sign':
          return `[signatures: ${b.roles.join('; ')}]`;
        case 'table': {
          const row = (cells: string[]) => `| ${cells.map((c) => esc(c) || ' ').join(' | ')} |`;
          return [row(b.head), `| ${b.head.map(() => '---').join(' | ')} |`, ...b.rows.map(row)].join('\n');
        }
      }
    })
    .join('\n\n');

const splitRow = (line: string) => {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (s[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += s[i];
  }
  cells.push(cur.trim());
  return cells;
};

export const mdToBlocks = (md: string): Block[] => {
  const lines = md.replace(/\r/g, '').split('\n');
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const tr = line.trim();
    if (!tr) {
      i++;
      continue;
    }
    if (tr.startsWith('### ') || tr.startsWith('## ') || tr.startsWith('# ')) {
      out.push({ t: 'h', text: tr.replace(/^#+\s*/, '') });
      i++;
    } else if (/^[-*]\s+/.test(tr)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^[-*]\s+/, ''));
      out.push({ t: 'ul', items });
    } else if (/^\d+[.)]\s+/.test(tr)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^\d+[.)]\s+/, ''));
      out.push({ t: 'ol', items });
    } else if (tr.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const r = lines[i++].trim();
        if (/^\|?\s*:?-{2,}/.test(r)) continue; // separator
        rows.push(splitRow(r));
      }
      const [head, ...body] = rows;
      const n = head.length;
      out.push({ t: 'table', head, rows: body.map((r) => Array.from({ length: n }, (_, k) => r[k] ?? '')) });
    } else if (tr.startsWith('>')) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) parts.push(lines[i++].trim().replace(/^>\s?/, ''));
      out.push({ t: 'note', text: parts.join(' ') });
    } else if (/^\[signatures:/i.test(tr)) {
      const inner = tr.replace(/^\[signatures:\s*/i, '').replace(/\]$/, '');
      out.push({ t: 'sign', roles: inner.split(';').map((s) => s.trim()).filter(Boolean) });
      i++;
    } else {
      const parts: string[] = [];
      while (i < lines.length) {
        const l = lines[i].trim();
        if (!l || /^(#|[-*]\s|\d+[.)]\s|\||>|\[signatures:)/i.test(l)) break;
        parts.push(l);
        i++;
      }
      out.push({ t: 'p', text: parts.join(' ') });
    }
  }
  return out;
};

/** Split inline text into plain / bold / fill-in runs. */
export type Run = { text: string; bold?: boolean; fill?: boolean };

export const inlineRuns = (text: string): Run[] => {
  const runs: Run[] = [];
  const re = /(\*\*[^*]+\*\*|\{\{[^}]+\}\})/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) runs.push({ text: text.slice(last, idx) });
    const tok = m[0];
    if (tok.startsWith('**')) runs.push({ text: tok.slice(2, -2), bold: true });
    else runs.push({ text: `[${tok.slice(2, -2)}]`, fill: true });
    last = idx + tok.length;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs;
};

export const plain = (text: string) => inlineRuns(text).map((r) => r.text).join('');
