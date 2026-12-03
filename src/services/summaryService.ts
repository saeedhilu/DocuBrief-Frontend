import { SummaryStyle } from '../types/document';
import { DocumentSummary } from '../types/summary';
import { USE_MOCK_API } from '../utils/constants';
import { apiRequest } from './api';
import { mockStore } from './mockStore';

export const summaryService = {
  async getSummary(documentId: string): Promise<DocumentSummary> {
    if (USE_MOCK_API) {
      return mockStore.getSummary(documentId);
    }
    return apiRequest<DocumentSummary>(`/summaries/${documentId}/`);
  },

  async regenerateSummary(
    documentId: string,
    style: SummaryStyle,
  ): Promise<DocumentSummary> {
    if (USE_MOCK_API) {
      return mockStore.regenerateSummary(documentId, style);
    }
    return apiRequest<DocumentSummary>(`/summaries/${documentId}/regenerate/`, {
      method: 'POST',
      body: { summary_style: style },
    });
  },
};
