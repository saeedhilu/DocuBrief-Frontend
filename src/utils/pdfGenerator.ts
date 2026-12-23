import { DocumentItem } from '../types/document';
import { DocumentSummary } from '../types/summary';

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
