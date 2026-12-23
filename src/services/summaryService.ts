import { SummaryStyle } from '../types/document';
import { DocumentSummary } from '../types/summary';
import { apiRequest } from './api';

export const summaryService = {
  async getSummary(documentId: string): Promise<DocumentSummary> {
    return apiRequest<DocumentSummary>(`/summaries/${documentId}/`);
  },

  async regenerateSummary(
    documentId: string,
    style: SummaryStyle,
  ): Promise<DocumentSummary> {
    return apiRequest<DocumentSummary>(`/summaries/${documentId}/regenerate/`, {
      method: 'POST',
      body: { summary_style: style },
    });
  },
};
