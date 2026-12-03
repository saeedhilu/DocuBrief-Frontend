import { DocumentItem } from '../types/document';
import { DocumentSummary } from '../types/summary';

function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapLine(text: string, maxChars = 76): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Builds a standards-compliant PDF 1.4 Blob for sample/mock documents so that
 * browser preview and PDF download produce a real, readable PDF file.
 */
export function createSamplePdfBlob(doc: DocumentItem, summary?: DocumentSummary): Blob {
  const lines: { text: string; size: number; bold?: boolean }[] = [
    { text: 'DocuBrief Document Preview', size: 18, bold: true },
    { text: doc.title, size: 14, bold: true },
    { text: `File: ${doc.fileName} | Pages: ${doc.pageCount} | Status: ${doc.status}`, size: 10 },
    { text: '---------------------------------------------------------------------------', size: 10 },
  ];

  const bodyParagraphs = summary
    ? [
        summary.executiveSummary,
        ...summary.keyTakeaways.map((item, idx) => `${idx + 1}. ${item}`),
      ]
    : [
        'This sample PDF was generated locally by the DocuBrief frontend preview layer.',
        'When connected to the Django REST backend, this action streams the original stored PDF.',
      ];

  for (const paragraph of bodyParagraphs) {
    for (const wrapped of wrapLine(paragraph)) {
      lines.push({ text: wrapped, size: 11 });
    }
    lines.push({ text: '', size: 11 });
  }

  const streamOps: string[] = ['BT'];
  let y = 750;
  for (const line of lines) {
    if (y < 60) break;
    if (line.text) {
      const font = line.bold ? '/F2' : '/F1';
      streamOps.push(`${font} ${line.size} Tf`);
      streamOps.push(`1 0 0 1 50 ${y} Tm`);
      streamOps.push(`(${escapePdfText(line.text)}) Tj`);
    }
    y -= line.size + 6;
  }
  streamOps.push('ET');
  const streamContent = streamOps.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSummaryAsMarkdown(doc: DocumentItem, summary: DocumentSummary): void {
  const lines = [
    `# ${doc.title}`,
    '',
    `- **File:** ${doc.fileName}`,
    `- **Pages:** ${doc.pageCount}`,
    `- **Model:** ${summary.modelUsed}`,
    `- **Tokens Used:** ${summary.tokensUsed.toLocaleString()}`,
    `- **Generated:** ${new Date(summary.generatedAt).toLocaleString()}`,
    '',
    '## Executive Summary',
    summary.executiveSummary,
    '',
    '## Key Takeaways',
    ...summary.keyTakeaways.map((item) => `- ${item}`),
    '',
    '## Section Breakdown',
    ...summary.sections.flatMap((section) => [
      `### ${section.heading} (${section.pageRange})`,
      section.content,
      '',
    ]),
    '## Action Items',
    ...summary.actionItems.map((item) => `- [ ] ${item}`),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const baseName = doc.fileName.replace(/\.pdf$/i, '');
  triggerBlobDownload(blob, `${baseName}-summary.md`);
}
